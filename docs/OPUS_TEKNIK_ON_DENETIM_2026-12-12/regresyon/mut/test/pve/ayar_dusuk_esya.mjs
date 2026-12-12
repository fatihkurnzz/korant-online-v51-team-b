// pve4 A2: Gök Yarığı / Avcı Seferi (standart rota) düşük eşya dayanıklılık payı ayarı. SOLO.lowGear bellekte ayarlanır (kaynak
// dosya değişmez); savaşlar olc.mjs ile aynı kurulumla gerçek dispatch'ten geçer. Çıktı: satır başına (mod, Sv, yol, F) zafer oranı.
//   node --experimental-default-type=module test/pve/ayar_dusuk_esya.mjs <oyun-son> <çıktı.jsonl>   ortam: FS="0.85,1,1.2,1.45", N, OFF, GEAR
import { appendFileSync } from 'node:fs';
import { yukle, oyuncu, savas, PATHS8, HAFTASONU, arg, list, wilson } from './ortak.mjs';
const [root, outPath] = process.argv.slice(2);
const M = await yukle(root), N = +arg('N', 24), OFF = +arg('OFF', 7700000);
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const CELLS = [['rift', 50], ['rift', 65], ['well', 30], ['well', 50], ['well', 65]];
for (const F of list('FS', '1').map(Number)) for (const [mode, L] of CELLS) for (const gear of list('GEAR', 'standard4')) {
  // REL=1: F, kaynaktaki tablonun o seviyedeki değerine çarpılır (ikinci tur inceltme); yoksa F mutlak
  const lerp = (pts, x) => { if (!pts?.length) return 1; if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (x - a) / (b - a); } return pts.at(-1)[1]; };
  const save = M.SOLO.lowGear[mode]; M.SOLO.lowGear[mode] = Object.fromEntries(PATHS8.map(p => [p, [[L, process.env.REL === '1' ? +(lerp(save[p], L) * F).toFixed(4) : F]]]));
  const line = [];
  for (const path of PATHS8) {
    let w = 0;
    for (let k = 0; k < N; k++) {
      // olc.mjs ile aynı tohum ve kurulum (well: std rota, route = [k>>1&1, k>>2&1, 0])
      const sub = mode === 'well' ? 'std' : '', seed = hash(mode, L, gear, path, sub, k);
      const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, k % 2 ? 'ocak' : 'sancak');
      const args = mode === 'well' ? { mode, route: [k >> 1 & 1, k >> 2 & 1, 0] } : { mode };
      const r = savas(M, p, args, HAFTASONU, seed);
      w += r.sum.winner === 'A';
    }
    appendFileSync(outPath, JSON.stringify({ mode, L, gear, path, F, rel: process.env.REL === '1' ? 1 : 0, Fabs: M.SOLO.lowGear[mode][path][0][1], N, OFF, win: +(100 * w / N).toFixed(1), ci: wilson(w, N) }) + '\n');
    line.push(`${path}:${(100 * w / N).toFixed(0)}`);
  }
  M.SOLO.lowGear[mode] = save;
  console.log(`${mode} ${L} ${gear} F=${F} ${line.join(' ')}`);
}
