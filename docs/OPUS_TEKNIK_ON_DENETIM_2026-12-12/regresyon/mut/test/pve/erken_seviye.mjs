// Erken seviye deneyimi: iki kaynak kökünde (ör. R20 öncesi ve R21) aynı yeni hesap, aynı tohumlarla öğretici atlanıp
// XP_POLICY'nin ilk gün davranışıyla (önce sınır aşaması, sonra en iyi tekrar; gerçek dispatch) oynanır; her seviyeye ulaşılan
// savaş sırası ve o andaki akçe/enerji yazılır. Sv 1–20 eğrisi aynı olduğundan iki kökte Sv 20'ye kadar her şey aynı olmalıdır.
//   node --experimental-default-type=module test/pve/erken_seviye.mjs <kök A> <kök B> [yol=sur,agu,otaci,alaz,yaran,nisanci,bozan,boran]
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const yukle = async r => Object.assign({}, ...await Promise.all(['state', 'game', 'content', 'modes', 'battle', 'rng', 'zones', 'calc', 'paths', 'hero', 'items', 'skills'].map(n => import(pathToFileURL(resolve(r, 'shared', n + '.js'))))));
const [A, B] = [await yukle(process.argv[2]), await yukle(process.argv[3])];
const PATHS = (process.argv[4] || 'sur,agu,otaci,alaz,yaran,nisanci,bozan,boran').split(',');
const start = Date.parse('2026-12-01T00:00:00+03:00');
function oyna(M, path) {
  const cls = M.PATHS[path].cls, p = M.newPlayer({ name: 'Erken Test', faction: 'sancak', cls }, start), env = { now: start, rand: M.rng(712), dev: false };
  M.apply(p, { type: 'tut.skip' }, env);
  const stages = Array.from({ length: 50 }, (_, i) => M.stageDef(`${Math.floor(i / 25) + 1}-${i % 25 + 1}`));
  const h = p.heroes.h0, stats = { warrior: ['str', 'str', 'vit'], rogue: ['dex', 'dex', 'vit'], priest: ['int', 'vit', 'str'], mage: ['mp', 'mp', 'int'] }[cls];
  const develop = () => { // XP_POLICY develop() ile aynı (nitelik, yol, yetenek, kuşanma, satış)
    const free = M.statPointsFree(p, 'h0'); for (let i = 0; i < 3; i++) { const k = Math.floor(free / 3) + (i < free % 3 ? 1 : 0); if (k) M.apply(p, { type: 'stat.add', stat: stats[i], n: k }, env); }
    if (p.lvl >= 10 && !h.path) M.apply(p, { type: 'path.choose', path }, env);
    if (h.path) { let f = M.skillPointsFree(p, 'h0'); for (const tree of [...M.specTrees(cls, path)].reverse()) { const k = Math.min(f, M.TREE_MAX - (h.tree[tree] || 0)); if (k > 0) { M.apply(p, { type: 'skill.add', tree, n: k }, env); f -= k; } } }
    for (const it of [...p.items].sort((a, b) => M.itemScore(b) - M.itemScore(a))) { if (Object.values(h.eq).includes(it.id) || !M.meetsRq(it, M.statTotals(p, 'h0'))) continue; for (const slot of M.equipSlots(it, cls, p.lvl)) { if (slot === 'wl' && M.itemBase(p.items.find(i => i.id === h.eq.wr)?.b || '')?.hands === 2) continue; const old = p.items.find(i => i.id === h.eq[slot]); if (!old || M.itemScore(it) > M.itemScore(old)) { M.apply(p, { type: 'item.equip', id: it.id, slot }, env); break; } } }
    const eq = new Set(Object.values(h.eq)), sell = p.items.filter(i => !eq.has(i.id) && !i.nt).map(i => i.id); if (sell.length) M.apply(p, { type: 'item.sell', ids: sell }, env);
  };
  const iz = [{ lvl: p.lvl, savas: 0, akce: p.akce, xp: p.xp }]; let n = 0, last = p.lvl, failed = false;
  develop();
  for (let i = 0; i < 400 && p.lvl < 22; i++) {
    env.now = start + Math.floor(i / 60) * 86400000 + (i % 60) * 60000; M.tick(p, env.now); if (p.energy < 12) p.energy += 120; // enerji sınırı ayrı ölçülür; burada yalnız XP yolu
    const fr = stages.find(x => !p.stages[x.id] && M.stageOpen(p, x.id)), st = (!failed && fr) || stages.filter(x => p.stages[x.id] && x.kind === 'mob').sort((a, b) => M.repeatStageXp(b) / b.energy - M.repeatStageXp(a) / a.energy)[0];
    env.rand = M.rng(100000 + i); const bt = M.apply(p, { type: 'battle.start', mode: 'stage', stage: st.id }, env).battle, sim = M.autoPlay(M.setupOf(bt));
    env.rand = M.rng(200003 + i); M.apply(p, { type: 'battle.finish', id: bt.id, actions: sim.actions }, env); n++; failed = sim.summary.winner !== 'A' && st === fr; if (i % 20 === 19) failed = false; develop();
    if (p.lvl !== last) { for (let L = last + 1; L <= p.lvl; L++) iz.push({ lvl: L, savas: n, akce: p.akce, xp: p.xp }); last = p.lvl; }
  }
  return iz;
}
const out = {}; let ayni = 0;
for (const path of PATHS) {
  const a = oyna(A, path), b = oyna(B, path); out[path] = { A: a.map(x => [x.lvl, x.savas]), B: b.map(x => [x.lvl, x.savas]) };
  for (const x of a.filter(x => x.lvl <= 20)) { const y = b.find(y => y.lvl === x.lvl); assert.deepEqual(y, x, `${path} Sv ${x.lvl}`); ayni++; }
}
console.log(JSON.stringify({ status: 'PASS', ayniSeviyeNoktasi: ayni, iz: out }));
