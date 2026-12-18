// Üçüncü tur · iş 3: S12 (Kragmir savaşçı) ilerlemesinin DEVAMI. ikinci/ilerleme.mjs'in aynısı; farklar:
//  (1) yeni karakter yerine S12'nin son kaydı (kayit_045_son.json, sha ab5086e7…) yüklenir; saat kaydın son anından ileri akar;
//  (2) cephe savaşlarında (Çetin/Yaman/Olağan ilk geçiş) "elle karar" politikası: her hamlede yasal adaylar (yetenek×hedef, iksir)
//      bağımsız bir zar akışıyla K kez ileri oynatılır, en iyisi seçilir; sunucu zarını önceden görmez, geri sarma yok;
//  (3) tekrar/farm savaşları ve Destan yeniden girişleri ilerleme.mjs gibi OTO.
// Kayıt alanı düzenleme, dev.*, bedava kaynak, kural değişikliği, kayda geri dönme YOK. Tek yönlü test saati (oturum 08/12/18/22 TSİ).
// devam2 = devam + EK-3 (YONTEM_EK3.md): Ahır yoldaşı, Han savunma içkisi cephe öncesi, haftalık ödüller.
// Kullanım: node devam2.mjs <oyun-son> <ocak> <warrior> <çıktı dizini> <başlangıç kaydı> [gün sınırı]
import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [ROOT, RACE, CLS, OUT, BASKAYIT, GUN_SINIR = '60'] = process.argv.slice(2);
const K_MC = +(process.env.K || 8), DER = +(process.env.DER || 40);
const EK1_ORS = process.env.EK1 !== '0'; // yöntem eki EK-1 (YONTEM_ILERLEME_EK1.md)
const R = resolve(ROOT), imp = n => import(pathToFileURL(resolve(R, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['memstore', 'account', 'world', 'battle', 'modes', 'rng', 'zones', 'hero', 'paths', 'items',
  'content', 'calc', 'mana', 'meta', 'anagorev', 'destan', 'npc', 'daily', 'roster', 'ahir', 'han'].map(imp)));
const api = readFileSync(resolve(R, 'js/api.js'), 'utf8');
const SAVE_V = Number(/export const SAVE_V = (\d+)/.exec(api)?.[1]);
if (!SAVE_V || !api.includes('JSON.stringify({ v: SAVE_V, dump: store.dump() })')) { console.error('web dışa aktarım yolu değişti'); process.exit(3); }
mkdirSync(OUT, { recursive: true });

// ---- Saat (test saati): 2026-12-01 08:00 TSİ; oturumlar 08/12/18/22; her komut +3 sn ----
const T0 = Date.parse('2026-12-01T08:00:00+03:00'), GUN = 86400000, OTURUM = [8, 12, 18, 22];
let now = T0; Date.now = () => now;
const gunNo = () => Math.floor((now - Date.parse('2026-12-01T00:00:00+03:00')) / GUN);
// ---- Rastgelelik: tek sabit akış (yeniden kurulmaz) ----
const HALK = { ocak: 0, sancak: 1 }[RACE], SINIF = ['warrior', 'rogue', 'priest', 'mage'].indexOf(CLS);
if (HALK === undefined || SINIF < 0) { console.error('halk/sınıf'); process.exit(2); }
const TOHUM = 20261218 + 1000 * HALK + 100 * SINIF + 7 /* devam akışı */, RAND = M.rng(TOHUM), NZ = M.rng((TOHUM ^ 0x5bd1e995) >>> 0);
const ortam = () => ({ now, rand: RAND, nonce: () => Math.floor(NZ() * 4294967296), acct: 'local', kor: true, localRunes: true, bots: true, dev: false });

const s = new M.MemoryStore();
const LOG = resolve(OUT, 'komutlar.jsonl'), OLAY = resolve(OUT, 'olaylar.jsonl');
writeFileSync(LOG, ''); writeFileSync(OLAY, '');
let komutNo = 0, kusurSayisi = 0;
const olay = (tur, veri) => appendFileSync(OLAY, JSON.stringify({ k: komutNo, t: now, gun: gunNo(), tur, ...veri }) + '\n');
async function cagir(tip, govde, fn) {
  const t = now; komutNo++; now += 3000;
  try { const r = await fn(); appendFileSync(LOG, JSON.stringify({ k: komutNo, t, tip, g: govde, ok: 1 }) + '\n'); return { ok: true, r }; }
  catch (e) {
    const kod = e?.code || null, beklenen = !!kod && e?.name !== 'TypeError';
    appendFileSync(LOG, JSON.stringify({ k: komutNo, t, tip, g: govde, ok: 0, kod, msg: String(e?.message || e).slice(0, 160) }) + '\n');
    if (!beklenen) { kusurSayisi++; olay('KUSUR_ADAYI', { tip, govde, hata: String(e?.stack || e).slice(0, 600) }); }
    return { ok: false, kod, msg: String(e?.message || e) };
  }
}
const hesap = (tip, arg = {}) => cagir('hesap', { tip, arg }, () => M.charOp(s, 'local', tip, arg, ortam()));
let PID = 0;
const yap = eylem => cagir('dunya', eylem, async () => (await M.dispatch(s, PID, eylem, ortam())).result);
const durum = async () => (await s.byId(PID)).state;

// ---- Kanıt: web dışa aktarım biçiminde anlık kayıt ----
const anlik = [], onceAlindi = new Set();
const once = ad => { if (onceAlindi.has(ad)) return; onceAlindi.add(ad); kaydet('once_' + ad); };
function kaydet(ad) {
  const raw = JSON.stringify({ v: SAVE_V, dump: s.dump() });
  const sha = createHash('sha256').update(raw).digest('hex'), dosya = `kayit_${String(anlik.length).padStart(3, '0')}_${ad}.json`;
  writeFileSync(resolve(OUT, dosya), raw); anlik.push({ ad, dosya, sha, k: komutNo, t: now, gun: gunNo() }); olay('ANLIK', { ad, dosya, sha });
}

// ---- Savaş: arayüzle aynı (battle.act her hamle, battle.finish seçimlerle) ----
let savasSay = 0, zafer = 0;
// ---- Elle karar politikası (yalnız oyuncu tarafı; bağımsız zar akışı ELR, sunucu nonce'u bilinmez) ----
const ELR = M.rng(((TOHUM * 31) ^ 0x2c1b3c6d) >>> 0);
function elleSec(m, setup, acts, nzs, varsayilan) {
  const u = m.pending, A = [];
  for (const id of m.usable(u)) for (const t of m.targetsFor(u, id)) A.push([id, t]);
  for (const k of ['hp', 'mp']) if (m.canDrink?.(u, k)) A.push(['@' + k, 0]);
  if (A.length < 2) return varsayilan;
  let best = varsayilan, bv = -Infinity;
  for (const a of A) { let v = 0;
    for (let k = 0; k < K_MC; k++) { try {
      const x = new M.Battle(setup); let r = x.advance(); for (let i = 0; i < acts.length; i++) r = x.advance(acts[i], nzs[i]);
      r = x.advance(a, Math.floor(ELR() * 4294967296));
      for (let s2 = 0; s2 < DER && !r.over; s2++) r = x.advance(x.autoChoice(), Math.floor(ELR() * 4294967296));
      v += r.over ? (r.over === 'A' || x.over === 'A' ? 100 : -100) : x.worth(x, x.units.find(y => y.side === 'A'));
    } catch { v = -Infinity; break; } }
    if (v > bv) { bv = v; best = a; } }
  return best;
}
async function savas(args, etiket) {
  const elle = !!args.__elle; const st = await yap({ type: 'battle.start', ...Object.fromEntries(Object.entries(args).filter(([k]) => k !== '__elle')) });
  if (!st.ok) return { basladi: false, kod: st.kod, msg: st.msg };
  const b = st.r.battle; savasSay++;
  const setup = M.setupOf(b), m = new M.Battle(setup); let r0 = m.advance();
  const actions = [], nzs = [], ELLE = elle;
  while (!r0.over && actions.length < 3000) {
    let c = m.autoChoice(); let nz;
    if (ELLE && m.pending?.side === 'A') c = elleSec(m, setup, actions, nzs, c);
    if (b.kor) {
      const a = await yap({ type: 'battle.act', id: b.id, i: actions.length, c });
      if (!a.ok) { olay('SAVAS_HAMLE_RED', { etiket, i: actions.length, kod: a.kod, msg: a.msg }); break; }
      nz = a.r?.nz;
    }
    actions.push(c); nzs.push(nz); r0 = m.advance(c, nz);
  }
  const f = await yap({ type: 'battle.finish', id: b.id, actions });
  const win = !!(f.ok && f.r?.win);
  if (win) zafer++;
  return { basladi: true, win, kazanan: r0.over, f, mode: b.mode, ref: b.ref };
}

// ---- Gelişim ----
const STAT = { warrior: ['str', 'str', 'vit'], rogue: ['dex', 'dex', 'vit'], priest: ['int', 'vit', 'str'], mage: ['mp', 'mp', 'int'] }[CLS];
const YOL = { warrior: 'sur', rogue: 'agu', priest: 'otaci', mage: 'alaz' }[CLS];
const esImza = p => JSON.stringify(p.heroes.h0.eq);
async function gelis() {
  let p = await durum(); const h = p.heroes.h0;
  const free = M.statPointsFree(p, 'h0');
  for (let i = 0; i < 3; i++) { const n = Math.floor(free / 3) + (i < free % 3 ? 1 : 0); if (n) await yap({ type: 'stat.add', stat: STAT[i], n }); }
  p = await durum();
  if (p.lvl >= 10 && !p.heroes.h0.path) { const r = await yap({ type: 'path.choose', path: YOL }); if (r.ok) olay('YOL', { yol: YOL, lvl: p.lvl }); }
  p = await durum();
  if (p.heroes.h0.path) { let f = M.skillPointsFree(p, 'h0'); for (const tree of [...M.specTrees(CLS, p.heroes.h0.path)].reverse()) { const k = Math.min(f, M.TREE_MAX - (p.heroes.h0.tree[tree] || 0)); if (k > 0) { await yap({ type: 'skill.add', tree, n: k }); f -= k; } } }
  // kuşanma: gereksinimi karşılayan ve puanı daha yüksek eşya
  for (let tur = 0; tur < 3; tur++) {
    p = await durum(); const H = p.heroes.h0; let degisti = false;
    for (const it of [...p.items].sort((a, b) => M.itemScore(b) - M.itemScore(a))) {
      if (Object.values(H.eq).includes(it.id) || !M.meetsRq(it, M.statTotals(p, 'h0'))) continue;
      for (const slot of M.equipSlots(it, CLS, p.lvl)) {
        if (slot === 'wl' && M.itemBase(p.items.find(i => i.id === H.eq.wr)?.b || '')?.hands === 2) continue;
        const old = p.items.find(i => i.id === H.eq[slot]);
        if (!old || M.itemScore(it) > M.itemScore(old)) { const r = await yap({ type: 'item.equip', id: it.id, slot }); if (r.ok) { degisti = true; break; } }
      }
      if (degisti) break;
    }
    if (!degisti) break;
  }
  // EK-1 Örs: kuşanılı silah önce, sonra öbür kuşanılı eşyalar; +7'ye kadar; bileği taşı ve akçe (5.000 yedek) yettikçe; +6 ve üstünde muska varsa kullanılır
  if (EK1_ORS && p.lvl >= M.UNLOCK.anvil) {
    for (let deneme = 0; deneme < 10; deneme++) {
      const q = await durum(), H = q.heroes.h0, sira = ['wr', ...Object.keys(H.eq).filter(k => k !== 'wr')];
      const it = sira.map(k => q.items.find(i => i.id === H.eq[k])).find(i => i && i.p < Math.min(7, M.maxPlusOf(i)) && q.stones[M.stoneGrade(i)] >= M.UP_STONES[i.p] && q.akce >= M.upFee(i, q) + 5000);
      if (!it) break;
      const r = await yap({ type: 'anvil.upgrade', id: it.id, charm: it.p >= 6 && q.charms > 0 });
      if (!r.ok) break; if (r.r?.plus >= 7 && r.r?.from < 7) olay('ORS_7', { id: it.id, b: it.b });
    }
  }
  // Örs: ana görev m05 için kuşanılı silahta bir deneme (taş varsa); sonra kuşanılmamışları sat
  p = await durum();
  if (!p.mq?.done?.m05 && (p.stones?.[0] || 0) > 0 && p.heroes.h0.eq.wr) await yap({ type: 'anvil.upgrade', id: p.heroes.h0.eq.wr });
  p = await durum();
  const eq = new Set(Object.values(p.heroes.h0.eq)), sat = p.items.filter(i => !eq.has(i.id) && !i.nt && !i.lk).map(i => i.id);
  if (sat.length && !(p.tut && !p.tut.end)) await yap({ type: 'item.sell', ids: sat });
  p = await durum();
  for (const k of ['hp', 'mp']) if ((p.pots?.[k] || 0) < 2 && p.akce >= M.potPrice(k, p.lvl) + 100) await yap({ type: 'npc.pot', k, n: 1 });
}

// ---- Günlükler ve ana görev ödülleri ----
let sonHediyeGun = -1;
async function gunluk() {
  let p = await durum();
  if (sonHediyeGun !== gunNo()) { sonHediyeGun = gunNo(); await yap({ type: 'daily.gift' }); await yap({ type: 'mine.collect' }); }
  p = await durum();
  for (const q of M.QUESTS) if (M.questProgress(p, q) >= q.need && !p.daily?.qdone?.[q.id]) await yap({ type: 'quest.claim', id: q.id });
  p = await durum();
  if (M.periodBonusReady(p, 'daily') && !p.daily?.qdone?.all) await yap({ type: 'quest.bonus' });
  for (let i = 0; i < 70; i++) {
    p = await durum(); const n = M.MQ.find(x => M.mqState(p, x) === 'ready'); if (!n) break;
    if (n.id === 'm56') once('m56_odul');
    const r = await yap({ type: 'mq.claim', id: n.id }); if (r.ok) { olay('ANA_GOREV', { id: n.id, ad: n.ad, lvl: p.lvl }); sonIlerleme = gunNo(); } else break;
  }
}

// ---- Öğretici: adımlar sırayla, atlama yok ----
async function ogretici() {
  for (let guard = 0; guard < 80; guard++) {
    const p = await durum(); const T = p.tut; if (!T || T.end) return true;
    const ad = M.TUT_STEPS[T.s];
    if (ad === 'battle' || ad === 'bar' || ad === 'hunt') {
      const need = M.TUT_NEED[ad];
      if (!need.ok(p)) { const r = await savas({ stage: '1-1', tut: 1 }, 'ogretici-' + ad); olay('OGRETICI_SAVAS', { adim: ad, win: r.win, kod: r.kod || null }); continue; }
    } else if (ad === 'merchant' && !T.f.buy) { const r = await yap({ type: 'npc.buy', id: CLS }); olay('ILK_SILAH', { ok: r.ok, kod: r.kod || null }); if (!r.ok) return false; continue; }
    else if (ad === 'equip' && M.tutItemHeld(p) && !Object.values(p.heroes.h0.eq).includes(T.f.buyId)) { const r = await yap({ type: 'item.equip', id: T.f.buyId, slot: 'wr' }); olay('KUSANMA', { ok: r.ok, kod: r.kod || null }); if (!r.ok) return false; continue; }
    else if (ad === 'worm' && !T.f.worm) { const r = await savas({ mode: 'worm' }, 'solucan'); olay('DEV_SOLUCAN', { win: r.win, kod: r.kod || null }); if (!r.basladi) return false; continue; }
    else if (ad === 'quests' && !T.f.q) { await yap({ type: 'daily.gift' }); sonHediyeGun = gunNo(); continue; }
    const r = await yap({ type: 'tut.next', s: T.s + 1 });
    olay('OGRETICI_ADIM', { adim: ad, s: T.s + 1, ok: r.ok, kod: r.kod || null });
    if (!r.ok) { if (r.kod === 'not-done') { await gelis(); continue; } return false; }
    if (ad === 'rescue') kaydet('bran_kurtarildi');
  }
  return false;
}

async function ek3Oturum() {
  let p = await durum();
  for (const id of ['kragmir_ejder', 'kragmir_domuz', 'kragmir_kurt', 'elentha_aslan', 'elentha_sahin', 'elentha_at']) {
    const C = M.COMPANIONS[id]; if (C.faction !== p.faction || C.lvReq > p.lvl) continue;
    if (!p.ahir?.own?.[id] && p.akce >= (C.cost.akce || 0) + 5000 && p.yakut >= (C.cost.yakut || 0)) { const r = await yap({ type: 'ahir.unlock', id }); olay('EK3_AHIR_AC', { id, ok: r.ok, kod: r.kod || null }); }
    p = await durum(); if (p.ahir?.own?.[id]) { if (p.ahir.active !== id) { const r = await yap({ type: 'ahir.equip', id }); olay('EK3_AHIR_KUSAN', { id, ok: r.ok, kod: r.kod || null }); } break; }
  }
  p = await durum();
  if (p.ahir?.active) for (let i = 0; i < M.FEEDS_PER_DAY; i++) { p = await durum(); const lv = p.ahir.own[p.ahir.active]?.lv || 1; if (lv >= M.MAX_LV || p.akce < M.feedCost(lv) + 5000) break; const r = await yap({ type: 'ahir.feed', id: p.ahir.active }); if (!r.ok) break; }
  p = await durum();
  for (const q of M.WEEKLY) if (M.weeklyProgress(p, q) >= q.need && !p.weekly?.done?.[q.id]) { const r = await yap({ type: 'weekly.claim', id: q.id }); if (r.ok) olay('EK3_HAFTALIK', { id: q.id }); }
  p = await durum(); if (M.periodBonusReady(p, 'weekly') && !p.weekly?.done?.all) { const r = await yap({ type: 'weekly.bonus' }); if (r.ok) olay('EK3_HAFTALIK', { id: 'all' }); }
}
async function ek3Han() { const p = await durum(); if (M.tavernBuff(p, now)) return; if (p.akce < M.DRINKS.savunma.cost + 5000) return; const r = await yap({ type: 'han.drink', id: 'savunma', confirm: true }); if (!r.ok) olay('EK3_HAN_RED', { kod: r.kod }); }
// ---- Sefer, Meydan, Destan ----
const ASAMALAR = []; for (let z = 1; z <= 4; z++) for (let i = 1; i <= M.STAGES_PER_ZONE; i++) ASAMALAR.push(`${z}-${i}`);
const KADEME = ['Olağan', 'Çetin', 'Yaman'];
const yildiz = (p, t) => (t ? p.tstages?.[t] : p.stages) || {};
const ileri = p => ASAMALAR.find(id => !(p.stages?.[id] > 0)); // Olağan cephesi
// Genel cephe: önce Olağan; bitince açık olan üst kademe (Çetin 1, Yaman 2; oyunda 65. seviyede açılır)
function cephe(p) {
  for (let t = 0; t < 3; t++) { const id = ASAMALAR.find(x => !(yildiz(p, t)[x] > 0)); if (id) return M.stageOpen(p, id, t) ? { id, t } : { id, t, kapali: true }; }
  return null;
}
let ileriKilit = null; // kayıptan sonra: { id, lvl, eq }
let sonIlerleme = 0;
async function destan() {
  for (const C of M.DESTAN) {
    const p = await durum(); if (M.chapterDone(p, C.id) || !M.chapterOpen(p, C.id)) continue;
    once('destan_' + C.roman);
    if (C.puzzle && !p.destan?.pz?.[C.id]) {
      const picks = C.puzzle.map(q => q.a); // istemcinin gösterdiği soruların doğru seçenekleri (DESTAN[i].puzzle)
      const r = await yap({ type: 'destan.solve', id: C.id, picks }); olay('DESTAN_BULMACA', { id: C.id, ok: r.ok, kod: r.kod || null });
      if (!r.ok) continue;
    }
    if (M.needsBattle(C)) { const r = await savas({ mode: 'destan', ch: C.id }, 'destan-' + C.id); olay('DESTAN_SAVAS', { id: C.id, win: r.win, kod: r.kod || null, lvl: p.lvl }); if (!r.win) continue; }
    const q = await durum(); if (M.chapterDone(q, C.id)) { olay('DESTAN_BITTI', { id: C.id, ad: C.name, lvl: q.lvl }); kaydet('destan_' + C.roman); sonIlerleme = gunNo(); }
  }
}
async function meydan() {
  const p = await durum(); if (p.lvl < M.UNLOCK.arena) return;
  const gerekli = !p.mq?.done?.m13 || !p.mq?.done?.m17;
  const qa = M.QUESTS.find(q => q.id === 'arena');
  const gunluk2 = qa && M.questProgress(p, qa) < qa.need;
  if (!gerekli && !gunluk2) return;
  if (gerekli) once('meydan_' + (!p.mq?.done?.m13 ? 'm13' : 'm17'));
  const l = await yap({ type: 'arena.list' }); if (!l.ok) { olay('MEYDAN_LISTE_RED', { kod: l.kod, msg: l.msg }); return; }
  const r = await savas({ mode: 'arena', opp: 0 }, 'meydan'); olay('MEYDAN', { win: r.win, kod: r.kod || null, msg: r.basladi ? null : r.msg });
}
async function sefer() {
  for (let n = 0; n < 60; n++) {
    let p = await durum(); const c = cephe(p);
    if (!c) return 'bitti';
    const st = M.stageDef(c.id, c.t), hedef = c.t ? `${KADEME[c.t]} ${c.id}` : c.id;
    const tavan = p.lvl >= M.GAME.maxLevel, kilitli = c.kapali || (ileriKilit && ileriKilit.id === hedef && ileriKilit.lvl === p.lvl && ileriKilit.eq === esImza(p) && !(tavan && gunNo() > ileriKilit.gun));
    if (!kilitli && p.energy >= st.energy) {
      if (c.id.endsWith('-25') || (c.t && c.id === '1-1')) once('sefer_' + hedef.replace(/\s/g, '_'));
      await ek3Han();
      const r = await savas(c.t ? { stage: c.id, tier: c.t, __elle: 1 } : { stage: c.id, __elle: 1 }, 'sefer');
      if (!r.basladi) { olay('SEFER_RED', { id: hedef, kod: r.kod, msg: r.msg, lvl: p.lvl }); if (r.kod === 'farm-daily-cap') return 'red'; if (r.kod !== 'energy') { ileriKilit = { id: hedef, lvl: p.lvl, eq: esImza(p), gun: gunNo() }; } }
      else {
        olay('SEFER', { id: hedef, win: r.win, lvl: p.lvl });
        if (r.win) { ileriKilit = null; sonIlerleme = gunNo(); if (c.id.endsWith('-25') || c.id === '1-5' || (c.t && c.id === '1-1')) kaydet('sefer_' + hedef.replace(/\s/g, '_')); }
        else ileriKilit = { id: hedef, lvl: p.lvl, eq: esImza(p), gun: gunNo() };
      }
      await gelis(); await gunluk(); await destan(); continue;
    }
    // tekrar: en iyi XP/enerji açık Olağan aşaması (yalnız Olağan tekrarı XP verir: modes.js repeatStageXp)
    p = await durum(); let en = null, puan = -1;
    for (const id of ASAMALAR) { if (!(p.stages?.[id] > 0)) break; const d = M.stageDef(id); if (d.kind !== 'mob') continue; const sc = M.repeatStageXp(d) / d.energy * ([0, .5, .78, .95][p.stages[id]] || .5); if (sc > puan) { puan = sc; en = d; } }
    if (!en || p.energy < en.energy) return 'enerji';
    const r = await savas({ stage: en.id }, 'tekrar'); olay('TEKRAR', { id: en.id, win: r.win, lvl: p.lvl, kod: r.kod || null });
    if (!r.basladi) return 'red';
    await gelis(); await gunluk(); await destan();
  }
  return 'oturum';
}

// ---- Koşu ----
const bas = JSON.parse(readFileSync(BASKAYIT, 'utf8'));
if (bas.v !== SAVE_V) { console.error('kayıt sürümü', bas.v, SAVE_V); process.exit(5); }
const BAS_SHA = createHash('sha256').update(readFileSync(BASKAYIT)).digest('hex');
s.load(bas.dump); PID = 1;
{ const q = await durum(); if (q.faction !== RACE || q.heroes.h0.cls !== CLS) { console.error('kayıt halk/sınıf uyuşmuyor', q.faction, q.heroes?.h0?.cls); process.exit(6); } }
// Saat: kaydın son anından sonraki günün ilk oturumu (S12 son olayı 1800472269000, gün 50)
const G0 = Math.floor((+(process.env.T_SON || 1800472269000) - Date.parse('2026-12-01T00:00:00+03:00')) / GUN) + 1;
now = Date.parse('2026-12-01T00:00:00+03:00') + G0 * GUN + 8 * 3600000;
olay('DEVAM_BASLA', { kayit: BASKAYIT.split('/').pop(), sha: BAS_SHA, gun: G0, K: K_MC, DER });
kaydet('devam_baslangic');
let sonYaman = Object.keys(((await durum()).tstages?.[2]) || {}).length;
const sinir = +GUN_SINIR;
let sonuc = 'sınır', sonLvl = 0;
gunler: for (let g = G0; g < G0 + sinir; g++) {
  for (const saat of OTURUM) {
    const t = Date.parse('2026-12-01T00:00:00+03:00') + g * GUN + saat * 3600000; if (t > now) now = t;
    await yap({ type: 'ping' });
    await gunluk(); await ek3Oturum(); await gelis(); await meydan(); await destan();
    const r = await sefer();
    const p = await durum();
    if (!cephe(p)) { sonuc = 'hedef'; break gunler; }
    if (r === 'red') olay('OTURUM_RED', {});
  }
  const p = await durum();
  if (p.lvl > sonLvl) { sonLvl = p.lvl; sonIlerleme = g; }
  { const y = Object.keys(p.tstages?.[2] || {}).length; if (y > sonYaman) { sonYaman = y; sonIlerleme = g; } }
  if (g === G0) sonIlerleme = Math.max(sonIlerleme, G0);
  olay('GUN', { lvl: p.lvl, ileri: ileri(p) || null, cephe: cephe(p), cetin: Object.keys(yildiz(p,1)).length, yaman: Object.keys(yildiz(p,2)).length, enerji: p.energy, akce: p.akce, yakut: p.yakut, destan: Object.keys(p.destan?.done || {}).length, mq: Object.keys(p.mq?.done || {}).length, savas: savasSay, zafer });
  if (g - sonIlerleme >= 10) { sonuc = 'durgun'; break; }
}
kaydet('son');
const p = await durum();
const ozet = { ek: 'EK-3', baslangic: { kayit: BASKAYIT.split('/').pop(), sha: BAS_SHA, gun: G0 }, K: K_MC, DER, cephe: cephe(p), cetin: Object.keys(yildiz(p,1)).length, yaman: Object.keys(yildiz(p,2)).length, halk: RACE, sinif: CLS, tohum: TOHUM, sonuc, gun: gunNo(), lvl: p.lvl, ileri: ileri(p) || null, yol: p.heroes.h0.path, destan: p.destan?.done || {}, mq: Object.keys(p.mq?.done || {}).sort(), savas: savasSay, zafer, komut: komutNo, kusurAdayi: kusurSayisi, anlik };
writeFileSync(resolve(OUT, 'ozet.json'), JSON.stringify(ozet, null, 1));
console.log(JSON.stringify({ sonuc, gun: ozet.gun, lvl: ozet.lvl, ileri: ozet.ileri, destan: Object.keys(ozet.destan).length, mq: ozet.mq.length, savas: savasSay, zafer, kusurAdayi: kusurSayisi }));
