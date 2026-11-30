// Akın SOLO.akinPath ayarı (pve2): kırılgan yollar için can+savunma çarpanı ızgarası; hedef: aynı seviyede öbür dört yolun
// (sur, yaran, otaci, bozan) üç eşya düzeyi ortalaması Köz oranı. Kaynak dosyayı değiştirmez.
//   node test/pve/ayar_akin.mjs <oyun-son> [çıktı.json]   ortam: N, OFF (7400000), LEVELS, PATHS, MS
import { writeFileSync } from 'node:fs';
import { yukle, oyuncu, savas, HAFTASONU, arg, list, mean } from './ortak.mjs';
const [root, out] = process.argv.slice(2);
const M = await yukle(root), N = +arg('N', 16), OFF = +arg('OFF', 7400000);
const Ls = list('LEVELS', '30,50,65').map(Number), paths = list('PATHS', 'agu,nisanci,alaz,boran'), MS = list('MS', '1,1.2,1.4,1.6,1.8').map(Number);
const REF = ['sur', 'yaran', 'otaci', 'bozan'], GEARS = ['standard4', 'rare5', 'rare7'];
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
function koz(path, L, m) {
  const keep = M.SOLO.akinPath[path];
  if (m !== null) M.SOLO.akinPath[path] = { hp: [[1, m]], def: [[1, m]] };
  const e = [];
  for (const gear of GEARS) for (let k = 0; k < N; k++) {
    const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, k % 2 ? 'ocak' : 'sancak');
    const r = savas(M, p, { mode: 'akin' }, HAFTASONU, hash('akin', L, gear, path, k));
    e.push(r.res.score >= M.RULES.akin.emberAt ? 1 : 0);
  }
  M.SOLO.akinPath[path] = keep;
  return mean(e);
}
const res = {};
for (const L of Ls) {
  const target = mean(REF.map(p => koz(p, L, null)));
  res[L] = { target, paths: {} };
  for (const path of paths) {
    const pts = MS.map(m => [m, koz(path, L, m)]);
    let fit = null;
    for (let i = 0; i < pts.length && fit === null; i++) if (pts[i][1] >= target - 1e-9) fit = i === 0 ? pts[0][0] : pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * (target - pts[i - 1][1]) / Math.max(1e-9, pts[i][1] - pts[i - 1][1]);
    if (fit === null) fit = pts.at(-1)[0];
    res[L].paths[path] = { pts, fit: +fit.toFixed(3) };
    console.error(`L${L} ${path} hedef ${(100 * target).toFixed(0)}% ${pts.map(([m, y]) => m + ':' + (100 * y).toFixed(0)).join(' ')} → ${fit.toFixed(3)}`);
  }
}
if (out) writeFileSync(out, JSON.stringify({ N, OFF, MS, res }, null, 1));
console.log(JSON.stringify(Object.fromEntries(paths.map(p => [p, Ls.map(L => [L, res[L].paths[p].fit])]))));
