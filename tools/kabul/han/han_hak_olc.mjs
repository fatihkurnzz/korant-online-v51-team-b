// V7 K-03 Han günlük hak ölçümü (açık geliştirici ölçümü; kabul kanıtı DEĞİL). tools/kabul/kesif/kesif_pay_olc.mjs kopyası + yalnız HAN_HAK eki:
//   HAN_HAK=0 (varsayılan): Han kullanılmaz; akış kesif_pay_olc ile aynıdır. HAN_HAK=N (2..4): DRINKS.exp.perDay bellekte N yapılır (kaynak dosya değişmez);
//   oyuncu her bölge savaşından önce Baharatlı Dem etkin değilse ve günlük hakkı varsa içer (günün ilk N×5 bölge savaşı %15 XP/Akçe alır; en yüksek yarar).
//   node --experimental-default-type=module tools/kabul/han/han_hak_olc.mjs <oyun-son kökü>     (öbür ortam değişkenleri aşağıdaki özgün açıklamadaki gibi)
// --- özgün açıklama ---
// Keşif ödül payı ölçümü (açık geliştirici ölçümü; kabul kanıtı DEĞİL).
// test/pve/XP_POLICY.mjs politikasının (TUR46; değiştirilmedi) birebir kopyası + yalnız KESIF_ROTA eki ve defterde 'cxp'
// (eğriye göre birikimli kazanılmış XP; EKONOMI_65.mjs ile aynı tanım). XP_POLICY'deki yalnız denetim amaçlı ikinci replay çağrısı yok
// (sunucu battle.finish aynı tekrarı yapar; oyun durumu etkilenmez). KESIF_ROTA=aktif iken oyun akışı XP_POLICY ile aynıdır.
//   node --experimental-default-type=module tools/kabul/kesif/kesif_pay_olc.mjs <oyun-son kökü>
// Ortam: PATHS, TIERS, SWAP_FACTION, SEED_OFFSET, POLICY_CAP, DAYS, STOP_AT_65 (XP_POLICY ile aynı), KESIF_ROTA = aktif | k4x1 | k4x4 | k4k1k1 | k15x4 | k1x4 | k15x16 | k15s
// Zaman modeli: günde 4 oturum (t0 = gün başı + 0/6/12/18 sa); bir oturumun bütün işlemleri t0 anında yapılır, sonraki oturum 6 sa sonradır.
//   k15x4 / k1x4 : her oturumun sonunda bir 15 dk / 1 sa keşif; ödül sonraki oturumun başında alınır (günde 4 keşif).
//   k15x16       : her oturumun sonunda 15 dk keşif; t0+15, +30, +45 dk'da kısa giriş (yalnız keşif al/başlat) → oturum başına 4, günde 16 keşif;
//                  sonuncusunun ödülü sonraki oturumun başında alınır (gerçekçi tavan).
//   k15s         : üst sınır: 6 saatlik aralığın tamamı art arda 15 dk keşifle dolar (oturum başına 24, günde 96; her 15 dk'da al/başlat).
// 10.12.2026: kaldırılan çevrimdışı sandık (ofc.claim) çağrısı ve 'offline_chest' defter satırı bu koşucudan çıkarıldı (hayalet ödül yok); politikanın geri kalanı değişmedi.
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2]), load = n => import(pathToFileURL(resolve(root, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['state', 'game', 'content', 'modes', 'battle', 'rng', 'zones', 'meta', 'pay', 'items', 'mana', 'npc', 'calc', 'hero', 'paths', 'kesif', 'han'].map(load)));
const ROTA = process.env.KESIF_ROTA || 'aktif'; assert(['aktif', 'k4x1', 'k4x4', 'k4k1k1', 'k15x4', 'k1x4', 'k15x16', 'k15s'].includes(ROTA));
const HAN_HAK = Number(process.env.HAN_HAK || 0); assert([0, 2, 3, 4].includes(HAN_HAK)); if (HAN_HAK) M.DRINKS.exp.perDay = HAN_HAK;
const policyCap = Number(process.env.POLICY_CAP || 100); assert(Number.isInteger(policyCap) && policyCap >= 1 && policyCap <= 100);
const seedOffset = Number(process.env.SEED_OFFSET || 0); const start = Date.parse('2026-12-01T00:00:00+03:00'), D = 86400000, H = 3600000;
let checks = 0; const ok = x => { assert(x); checks++; };
const stages = Array.from({ length: 100 }, (_, i) => M.stageDef(`${Math.floor(i / 25) + 1}-${i % 25 + 1}`)), rows = [];
const cumXp = p => { let t = p.xp; for (let l = 1; l < p.lvl; l++) t += M.xpNeed(l); return t; };
const wallet = p => ({ cxp: cumXp(p), akce: p.akce, yakut: p.yakut, ore: p.ore, energy: p.energy, xp: p.xp, lvl: p.lvl, stone0: p.stones[0], stone1: p.stones[1], stone2: p.stones[2], hp: p.pots.hp, mp: p.pots.mp });
for (const [path, defaultRace] of [['sur', 'sancak'], ['agu', 'ocak'], ['otaci', 'ocak'], ['alaz', 'sancak'], ['yaran', 'ocak'], ['nisanci', 'sancak'], ['bozan', 'sancak'], ['boran', 'ocak']].filter(x => !process.env.PATHS || process.env.PATHS.split(',').includes(x[0]))) for (const tier of (process.env.TIERS || '0,1,2,3').split(',').map(Number)) {
  const race = process.env.SWAP_FACTION === '1' ? (defaultRace === 'ocak' ? 'sancak' : 'ocak') : defaultRace;
  const cls = M.PATHS[path].cls, p = M.newPlayer({ name: 'Test Kahraman', faction: race, cls }, start), h = p.heroes.h0, env = { now: start, rand: M.rng(712 + seedOffset), dev: false }, begin = wallet(p), ledger = {}, days = [];
  let fights = 0, wins = 0, paid = 0, bronzeDays = 0, first65 = null; const farmHistory = new Map(), farmStats = {};
  const kesif = { start: 0, claim: 0, red: [], prem2: 0, sure: {}, asama: {} };
  const han = { ic: 0, red: [], savas: 0 };
  const hanIc = () => { if (!HAN_HAK) return; if (M.tavernBuff(p, env.now)) { han.savas++; return; } const H = M.hanOf(p, env.now); if ((H.buffs?.exp || 0) >= HAN_HAK || p.akce < M.DRINKS.exp.cost + 1000) return; try { const b = wallet(p); M.HAN_HANDLERS['han.drink'](p, { id: 'exp', confirm: true }, env); record('han_drink', b); han.ic++; han.savas++; } catch (e) { han.red.push({ code: e.code, at: env.now }); } };
  function pickRepeat() { let best = null, bestScore = -1; for (const st of stages) { if (st.kind !== 'mob' || !p.stages[st.id]) continue; const h = farmHistory.get(st.id) || []; const prior = [0, .5, .78, .95][p.stages[st.id]]; const chance = (prior * 4 + h.reduce((a, b) => a + b, 0)) / (4 + h.length); const score = M.repeatStageXp(st) / st.energy * chance; if (score > bestScore) { bestScore = score; best = st; } } return best; }
  const record = (k, b) => { const a = wallet(p), l = ledger[k] ??= Object.fromEntries(Object.keys(b).map(k => [k, 0])); for (const f of Object.keys(b)) l[f] += a[f] - b[f]; };
  const run = (k, a) => { let b = wallet(p); let r = M.apply(p, a, env); record(k, b); return r; };
  const sync = now => { env.now = now; let b = wallet(p); M.tick(p, now); record('clock', b); };
  const buy = () => { const P = M.PRODUCTS.find(x => x.sku === 'prem' + tier), b = wallet(p); M.applyPurchase(p, P, env.now); record('premium', b); paid += P.price.TRY / 100; };
  // --- Keşif eki (yalnız KESIF_ROTA ≠ aktif iken çağrılır) ---
  const kAl = () => { if (!p.kesif) return; if (!M.kesifDone(p, env.now)) { kesif.red.push({ op: 'claim-erken', at: env.now }); return; } try { run('kesif_claim', { type: 'kesif.claim', id: p.kesif.id }); kesif.claim++; } catch (e) { kesif.red.push({ op: 'claim', code: e.code, at: env.now }); } };
  const kBasla = dur => { try { const r = run('kesif_start', { type: 'kesif.start', dur }); kesif.start++; kesif.sure[dur] = (kesif.sure[dur] || 0) + 1; kesif.asama[r.kesif.stage] = (kesif.asama[r.kesif.stage] || 0) + 1; if (r.kesif.mult === 2) kesif.prem2++; } catch (e) { kesif.red.push({ op: 'start', code: e.code, at: env.now }); } };
  run('tutorial', { type: 'tut.skip' }); if (tier > 1) buy(); if (tier === 1 && process.env.FUNDED_BRONZE === '1') { p.yakut += 500; ledger.fixture = { ...Object.fromEntries(Object.keys(begin).map(k => [k, 0])), yakut: 500 }; run('premium', { type: 'premium.buy', tier: 1 }); }
  const stats = { warrior: ['str', 'str', 'vit'], rogue: ['dex', 'dex', 'vit'], priest: ['int', 'vit', 'str'], mage: ['mp', 'mp', 'int'] }[cls];
  function develop() { const free = M.statPointsFree(p, 'h0'); for (let i = 0; i < 3; i++) { let n = Math.floor(free / 3) + (i < free % 3 ? 1 : 0); if (n) run('stat', { type: 'stat.add', stat: stats[i], n }); } if (p.lvl >= 10 && !h.path) run('path', { type: 'path.choose', path }); if (h.path) { let f = M.skillPointsFree(p, 'h0'); for (const tree of [...M.specTrees(cls, path)].reverse()) { let n = Math.min(f, M.TREE_MAX - (h.tree[tree] || 0)); if (n > 0) { run('skill', { type: 'skill.add', tree, n }); f -= n; } } } for (const it of [...p.items].sort((a, b) => M.itemScore(b) - M.itemScore(a))) { if (Object.values(h.eq).includes(it.id) || !M.meetsRq(it, M.statTotals(p, 'h0'))) continue; for (const slot of M.equipSlots(it, cls, p.lvl)) { if (slot === 'wl' && M.itemBase(p.items.find(i => i.id === h.eq.wr)?.b || '')?.hands === 2) continue; const old = p.items.find(i => i.id === h.eq[slot]); if (!old || M.itemScore(it) > M.itemScore(old)) { run('equip', { type: 'item.equip', id: it.id, slot }); break; } } } const eq = new Set(Object.values(h.eq)), sell = p.items.filter(i => !eq.has(i.id) && !i.nt).map(i => i.id); if (sell.length) run('sell', { type: 'item.sell', ids: sell }); }
  function fight(mode, args, seed) { for (const k of ['hp', 'mp']) if (p.pots[k] < 2 && p.akce >= M.potPrice(k, p.lvl) + 100) run('pot', { type: 'npc.pot', k, n: 1 }); env.rand = M.rng(seed + seedOffset); const b = run('start_' + mode, { type: 'battle.start', mode, ...args }).battle, setup = M.setupOf(b), sim = M.autoPlay(setup); env.rand = M.rng(seed + 100003 + seedOffset); run('finish_' + mode, { type: 'battle.finish', id: b.id, actions: sim.actions }); ok(!p.battle); fights++; wins += sim.summary.winner === 'A'; return sim.summary.winner === 'A'; }
  function claim() { for (const q of M.QUESTS) if (M.questProgress(p, q) >= q.need && !p.daily.qdone[q.id]) run('daily_reward', { type: 'quest.claim', id: q.id }); if (M.periodBonusReady(p, 'daily') && !p.daily.qdone.all) run('daily_bonus', { type: 'quest.bonus' }); for (const [k, defs] of [['weekly', M.WEEKLY], ['monthly', M.MONTHLY]]) { for (const q of defs) if ((p[k].q?.[q.key] || 0) >= q.need && !p[k].done?.[q.id]) run(k + '_reward', { type: k + '.claim', id: q.id }); if (M.periodBonusReady(p, k) && !p[k].done?.all) run(k + '_bonus', { type: k + '.bonus' }); } }
  for (let d = 0; d < Number(process.env.DAYS || 40); d++) {
    for (let v = 0; v < 4; v++) {
      const t0 = start + d * D + v * 6 * H;
      sync(t0);
      if (ROTA !== 'aktif') kAl(); // biten keşfin ödülü savaşlardan önce alınır (etkin keşif savaş girişini kilitler)
      if (!v) { run('gift', { type: 'daily.gift' }); if (tier > 1 && !M.premTier(p, env.now)) buy(); }
      if (tier === 1 && p.yakut >= 500 && !M.premTier(p, env.now)) run('premium', { type: 'premium.buy', tier: 1 });
      if (M.mineStock(p, env.now) > 0) { run('mine_collect', { type: 'mine.collect' }); run('mine_trade', { type: 'mine.trade', k: 'akce', n: p.ore }); }
      develop();
      if (!v && p.mine.lvl < M.MINE.max && p.lvl >= p.mine.lvl * 6 && p.akce >= M.MINE.upCost(p.mine.lvl) + 1000) run('mine_upgrade', { type: 'mine.upgrade' });
      let failed = false;
      for (let i = 0; i < 100; i++) { const frontier = stages.find(x => !p.stages[x.id] && M.stageOpen(p, x.id)), repeat = pickRepeat(), st = (!failed && frontier) || repeat; if (!st || p.energy < st.energy || M.farmRuns(p) >= Math.min(policyCap, M.ENERGY.dailyBattleCap)) break; hanIc(); const win = fight('stage', { stage: st.id }, 100000 + d * 1000 + v * 100 + i); if (!win) failed = true; if (st.kind === 'mob') { const h = farmHistory.get(st.id) || []; h.push(Number(win)); if (h.length > 12) h.shift(); farmHistory.set(st.id, h); const stat = farmStats[st.id] ??= { wins: 0, fights: 0 }; stat.fights++; stat.wins += Number(win); } develop(); }
      if (p.lvl >= M.UNLOCK.well && !v && M.farmRuns(p) < policyCap) { fight('well', { route: [d >> 2 & 1, d >> 1 & 1, d & 1] }, 200000 + d); develop(); }
      let it = p.items.find(i => i.id === h.eq.wr); if (it && it.p < Math.min(5, M.maxPlusOf(it)) && p.stones[M.stoneGrade(it)] >= M.UP_STONES[it.p] && p.akce >= M.upFee(it, p) + 1000) { env.rand = M.rng(300000 + d * 4 + v + seedOffset); run('anvil', { type: 'anvil.upgrade', id: it.id }); }
      claim();
      // --- Keşif eki: oturum sonu ---
      if (ROTA === 'k4x4' || (ROTA === 'k4x1' && v === 3)) kBasla('k4');
      else if (ROTA === 'k4k1k1') { kBasla('k4'); sync(t0 + 4 * H); kAl(); kBasla('k1'); sync(t0 + 5 * H); kAl(); kBasla('k1'); }
      else if (ROTA === 'k15x4') kBasla('k15');
      else if (ROTA === 'k1x4') kBasla('k1');
      else if (ROTA === 'k15x16' || ROTA === 'k15s') { kBasla('k15'); for (let j = 1; j < (ROTA === 'k15s' ? 24 : 4); j++) { sync(t0 + j * H / 4); kAl(); kBasla('k15'); } }
    }
    if (M.premTier(p, env.now) === 1) bronzeDays++; if (p.lvl === 65 && first65 === null) first65 = d + 1;
    const w = wallet(p); for (const k of Object.keys(w)) ok(w[k] >= 0);
    days.push({ day: d + 1, cxp: w.cxp, lvl: w.lvl, akce: w.akce, energy: w.energy, kcxp: ledger.kesif_claim?.cxp || 0, kakce: ledger.kesif_claim?.akce || 0, fights });
    if (first65 !== null && process.env.STOP_AT_65 === '1') break;
  }
  const end = wallet(p); for (const k of Object.keys(end)) ok(end[k] - begin[k] === Object.values(ledger).reduce((s, l) => s + l[k], 0));
  rows.push({ rota: ROTA, path, race, tier, begin, end, ledger, days, first65, paid, bronzeDays, fights, wins, kesif, han });
  console.error(ROTA, path, race, tier, p.lvl, Object.keys(p.stages).length, p.akce, fights, checks, first65, kesif.start, kesif.claim, kesif.red.length);
}
console.log(JSON.stringify({ rows, checks, seedOffset, policyCap, rota: ROTA, hanHak: HAN_HAK, kural: { share: M.KESIF.share, xpShare: M.KESIF.xpShare ?? null, w: Object.fromEntries(Object.entries(M.KESIF.durs).map(([k, v]) => [k, v.w])), premMult: M.KESIF.premMult, bronzXp: M.PREMIUM[1].xp }, scope: 'XP_POLICY (TUR46) politikası + KESIF_ROTA eki; açık geliştirici ölçümü, kabul kanıtı değil.' }));
