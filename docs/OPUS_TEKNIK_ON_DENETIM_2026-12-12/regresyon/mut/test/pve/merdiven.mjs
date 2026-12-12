// Kül Kulesi / Yeraltı Ocağı zorluk merdiveni: her uzmanlık için zafer oranının %50'ye düştüğü kat (doğrusal ara değer).
// Ayar için SOLO.endPath bellekte değiştirilebilir (ENDPATH='{"agu":{"hp":[[65,1.2]],...}}'); kaynak dosya değişmez.
//   node --experimental-default-type=module test/pve/merdiven.mjs <oyun-son> <çıktı.json>
//   ortam: MODE=kule|depth, FLOORS, GEAR, PATHS, N, OFF, ENDPATH
import { writeFileSync } from 'node:fs';
import { yukle, oyuncu, savas, T0, PATHS8, arg, list, wilson } from './ortak.mjs';
const [root, outPath] = process.argv.slice(2);
const M = await yukle(root);
if (process.env.ENDPATH) Object.assign(M.SOLO.endPath, JSON.parse(process.env.ENDPATH));
if (process.env.KULEOVR) Object.assign(M.KULE, JSON.parse(process.env.KULEOVR)); // pve3 deney: kat ölçeği bellekte
const MODE = arg('MODE', 'kule'), N = +arg('N', 16), OFF = +arg('OFF', 7400000);
const floors = list('FLOORS', MODE === 'kule' ? '40,50,60,70,80,90,100,110' : '51,52,53,54,55,56,57,58,59,60').map(Number);
const out = [];
for (const gear of list('GEAR', 'rare5,rare7')) for (const path of list('PATHS', PATHS8.join(','))) {
  const pts = [];
  for (const f of floors) {
    let w = 0;
    for (let k = 0; k < N; k++) {
      const fac = k % 2 ? 'ocak' : 'sancak', p = oyuncu(M, path, 65, gear, (OFF + k * 7919 + f) % 100000, fac);
      if (MODE === 'kule') p.kule = f - 1; else { delete p.depthC; p.depth = f - 1; }
      const r = savas(M, p, { mode: MODE }, T0, (OFF * 31 + f * 1009 + k * 104729 + PATHS8.indexOf(path)) >>> 0);
      w += r.sum.winner === 'A';
    }
    pts.push([f, 100 * w / N]);
  }
  // %50 kesişimi: ilk kez 50'nin altına inen noktayla önceki nokta arasında doğrusal
  let f50 = null;
  if (pts[0][1] < 50) f50 = `<${pts[0][0]}`;
  else for (let i = 1; i < pts.length; i++) if (pts[i][1] < 50) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; f50 = +(a + (ya - 50) * (b - a) / (ya - yb)).toFixed(1); break; }
  if (f50 === null) f50 = `>${pts.at(-1)[0]}`;
  out.push({ gear, path, f50, pts });
  console.log(`${MODE} ${gear} ${path.padEnd(8)} %50 kat: ${String(f50).padStart(6)}   ${pts.map(([f, w]) => `${f}:${w.toFixed(0)}`).join(' ')}`);
}
if (outPath) writeFileSync(outPath, JSON.stringify({ MODE, N, OFF, ENDPATH: process.env.ENDPATH || null, out }));
