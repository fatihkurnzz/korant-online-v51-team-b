// Kristal Nöbeti solo NOBET_CLS ayarı (pve2). Her (Sv, evre) için her sınıfın iki yolu (N çift × 2 yol) koşulur; hedef: o hücrede
// çarpansız dört sınıfın ortalaması. Çarpan ızgarası FS; doğrusal ara değer. Kaynak dosyayı değiştirmez. Kurulum nobet_solo.mjs ile aynı
// (MemoryStore + dispatch: nobet.join → battle.start → autoPlay → battle.finish).
//   node test/pve/ayar_nobet.mjs <oyun-son> [çıktı.json]  ortam: N, OFF (7400000), LEVELS, Q, PHASES, FS, CLASSES
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2] || 'oyun-son'), out = process.argv[3];
const M = Object.assign({}, ...await Promise.all(['bots', 'paths', 'content', 'game', 'modes', 'battle', 'rng', 'rules', 'hero', 'nobet', 'items', 'memstore', 'world'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))));
const N = +(process.env.N || 100), OFF = +(process.env.OFF || 7400000), Q = +(process.env.Q || 0.55);
const Ls = (process.env.LEVELS || '46,50,59,60,65').split(',').map(Number), PH = (process.env.PHASES || 'wave,guard,boss').split(',');
const FS = (process.env.FS || '0.7,0.85,1,1.2,1.4,1.7,2').split(',').map(Number);
const CL = { warrior: ['sur', 'yaran'], rogue: ['agu', 'nisanci'], priest: ['otaci', 'bozan'], mage: ['alaz', 'boran'] };
const classes = (process.env.CLASSES || Object.keys(CL).join(',')).split(',');
const start = Date.parse('2026-12-03T12:20:00+03:00');
function mk(p, L, q, f, k) { for (let j = 0; j < 200; j++) { const x = M.botPlayer((k * 400 + j * 4 + M.CLASS_KEYS.indexOf(M.PATHS[p].cls)) >>> 0, L, q, f); if (x.heroes.h0.path !== p) continue; delete x.bot; x.tut.end = 'skip'; x.energy = 200; x.akce = 1e6; x.pots = { hp: 2, mp: 2 }; return x; } throw Error('path'); }
async function one(p, now, seed) {
  const store = new M.MemoryStore(), { id } = await store.create('fixture', p);
  const act = (type, args = {}, at = now, s = seed) => M.dispatch(store, id, { type, ...args }, { now: at, rand: M.rng(s), dev: false, bots: false });
  await act('nobet.join', {}, start - 60000);
  const b = (await act('battle.start', { mode: 'nobet' })).result.battle, r = M.autoPlay(M.setupOf(b));
  return (await act('battle.finish', { id: b.id, actions: r.actions }, now, seed + 1)).result.win;
}
async function rate(cls, L, phase, f) {
  const keep = M.NOBET_CLS.solo[cls]; M.NOBET_CLS.solo[cls] = { ...(keep || {}), [phase]: [[1, f]] };
  const now = start + ({ wave: 1, guard: 6, boss: 12 }[phase]) * 60000; let w = 0;
  for (const path of CL[cls]) for (let i = 0; i < N; i++) { const n = OFF + i, seed = (1712000000 + L * 1000000 + n * 101 + Math.round(Q * 10) * 17 + ({ wave: 1, guard: 2, boss: 3 }[phase]) * 10000) >>> 0; w += await one(mk(path, L, Q, i % 2 ? 'sancak' : 'ocak', n), now, seed) ? 1 : 0; }
  if (keep) M.NOBET_CLS.solo[cls] = keep; else delete M.NOBET_CLS.solo[cls];
  return w / (2 * N);
}
const res = {};
for (const L of Ls) for (const phase of PH) {
  const base = {}; for (const c of Object.keys(CL)) base[c] = await rate(c, L, phase, 1);
  const target = Object.values(base).reduce((a, b) => a + b, 0) / 4, key = `${L}:${phase}`;
  res[key] = { target, base, fit: {} };
  for (const c of classes) {
    if (Object.values(base).every(x => x >= 0.95) || Object.values(base).every(x => x <= 0.05)) { res[key].fit[c] = { fit: 1, doygun: true }; continue; }
    const pts = []; for (const f of FS) pts.push([f, f === 1 ? base[c] : await rate(c, L, phase, f)]);
    let fit = null; for (let i = 1; i < pts.length && fit === null; i++) { const [f0, y0] = pts[i - 1], [f1, y1] = pts[i]; if ((y0 - target) * (y1 - target) <= 0 && y0 !== y1) fit = f0 + (f1 - f0) * (target - y0) / (y1 - y0); }
    if (fit === null) fit = pts.reduce((a, b) => (Math.abs(b[1] - target) < Math.abs(a[1] - target) ? b : a))[0];
    res[key].fit[c] = { pts, fit: +fit.toFixed(3) };
    console.error(`Sv${L} ${phase} ${c} hedef ${(100 * target).toFixed(1)} ${pts.map(([f, y]) => f + ':' + (100 * y).toFixed(0)).join(' ')} → ${fit.toFixed(3)}`);
  }
}
if (out) writeFileSync(out, JSON.stringify({ N, OFF, Q, FS, res }, null, 1));
