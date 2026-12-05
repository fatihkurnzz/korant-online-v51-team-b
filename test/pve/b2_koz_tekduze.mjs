// TANI (kabul ölçütü DEĞİL): Sv65 Nadir +7/+5 ayrımının hangi aşamada kaybolduğunu gösterir.
// koz_olc.mjs ile aynı savaş yolu ve tohum türetimi; tek fark eşya planındaki artıların TEKDÜZE yazılması (her parça +7 / her parça +5).
// Kabul fikstürü (PLANS_R33 eşit bütçe planı; Nadir +5 = aynı planın 5'e kırpılmışı) değişmez.
//   LEVELS=65 N=256 OFF=1373000001 node --experimental-default-type=module test/pve/b2_koz_tekduze.mjs oyun-son cikti.jsonl
import { appendFileSync, readFileSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { yukle, savas, botOf, PATHS8, HAFTASONU, arg, list } from './ortak.mjs';
const [root, outPath] = process.argv.slice(2); const M = await yukle(root);
const N = +arg('N', 32), OFF = +arg('OFF', 7700000), levels = list('LEVELS', '65').map(Number);
const PLANS = new Map(JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'PLANS_R33.json'), 'utf8')).map(p => [[p.L, p.stratum, p.path].join(':'), p]));
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
function oyuncu(path, L, plus, k, fac) {
  const p = botOf(M, path, L, 1, fac, k);
  const h = p.heroes.h0, plan = PLANS.get([L, 'rare7', path].join(':')); h.eq = {}; p.items = [];
  const arr = plan.items.map(x => ({ slot: x.slot, it: { id: p.nextItem++, b: x.b, g: x.g, p: plus } })); p.items = arr.map(x => x.it);
  const req = {}; for (const { it } of arr) for (const [key, v] of Object.entries(M.rqOf(it) || {})) req[key] = Math.max(req[key] || 0, v);
  for (const { slot, it } of arr.filter(x => !M.rqOf(x.it))) M.apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  const T = M.statTotals(p, 'h0');
  for (const [key, v] of Object.entries(req)) { let need = Math.max(0, v - (T[key] || 0));
    for (const donor of Object.keys(h.pts)) { if (donor === key) continue; const move = Math.min(need, h.pts[donor] || 0, Math.max(0, (T[donor] || 0) - (req[donor] || 0)));
      if (move) { h.pts[donor] -= move; h.pts[key] = (h.pts[key] || 0) + move; T[donor] -= move; T[key] = (T[key] || 0) + move; need -= move; } } }
  for (const { slot, it } of arr.filter(x => M.rqOf(x.it))) M.apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  if (Object.keys(h.eq).length !== arr.length) throw Error(`eşya giyilemedi ${path} ${L} +${plus}`);
  p.pots = { hp: 2, mp: 2 }; p.energy = 500; p.akce = 1000000; p.seals = 5; return p;
}
for (const L of levels) for (const plus of [5, 7]) for (const path of PATHS8) { const lines = [];
  for (let k = 0; k < N; k++) { const fac = k % 2 ? 'ocak' : 'sancak', seed = hash('baskin', L, 'rare' + plus, path, '', k);
    const r = savas(M, oyuncu(path, L, plus, hash('p', L, path, k) % 100000, fac), { mode: 'baskin' }, HAFTASONU, seed, {}), kt = r.res.katki;
    lines.push(JSON.stringify({ L, gear: 'tekduze' + plus, path, k, D: kt.D, H: kt.H, bHp: kt.bHp, sc: kt.sc, pay: kt.pay, payUnits: kt.payUnits, ok: kt.ok ? 1 : 0 })); }
  appendFileSync(outPath, lines.join('\n') + '\n'); }
