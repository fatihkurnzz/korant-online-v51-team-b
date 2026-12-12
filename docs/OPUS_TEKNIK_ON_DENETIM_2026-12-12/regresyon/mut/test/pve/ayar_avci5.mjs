// pve5 A1: Avcı Seferi standart rota, Standart +4 düşük eşya payı (SOLO.lowGear.well) büyük N ayarı. Tablo bellekte değiştirilir
// (kaynak dosya değişmez); savaş olc.mjs well/std ile aynı kurulum ve gerçek dispatch. Satır başına (Sv, yol, F) zafer oranı.
//   node --experimental-default-type=module test/pve/ayar_avci5.mjs <oyun-son> <çıktı.jsonl>
//   ortam: LEVELS="25,30,40,50", PATHS, GEAR=standard4, N=96, OFF=7800000,
//          FS="0.85,1,1.2" (her F için tüm yollara sabit çarpan, yanıt eğrisi) | FS boş: kaynaktaki tablo ("cur");
//          TABLO='{"sur":[[30,0.9],...],...}' kaynaktaki well tablosunun yerine (FS boşken). Devam: çıktıda olan (Sv,yol,F) atlanır.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { yukle, oyuncu, savas, PATHS8, HAFTASONU, arg, list, wilson } from './ortak.mjs';
const [root, outPath] = process.argv.slice(2);
const M = await yukle(root), N = +arg('N', 96), OFF = +arg('OFF', 7800000), GEAR = arg('GEAR', 'standard4');
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const done = new Set(existsSync(outPath) ? readFileSync(outPath, 'utf8').split('\n').filter(Boolean).map(l => { const o = JSON.parse(l); return [o.L, o.path, o.F, o.gear, o.N, o.OFF].join('|'); }) : []);
const orig = M.SOLO.lowGear.well;
if (process.env.TABLO) M.SOLO.lowGear.well = JSON.parse(process.env.TABLO);
const FS = list('FS', '');
for (const F of FS.length ? FS.map(Number) : ['cur']) for (const L of list('LEVELS', '25,30,40,50').map(Number)) {
  const line = [];
  for (const path of list('PATHS', PATHS8.join(','))) {
    const key = [L, path, F, GEAR, N, OFF].join('|');
    if (done.has(key)) continue;
    const save = M.SOLO.lowGear.well[path];
    if (F !== 'cur') M.SOLO.lowGear.well[path] = [[L, F]];
    let w = 0, cl = 0;
    for (let k = 0; k < N; k++) {
      const seed = hash('well', L, GEAR, path, 'std', k);
      const p = oyuncu(M, path, L, GEAR, hash('p', L, path, k) % 100000, k % 2 ? 'ocak' : 'sancak');
      const r = savas(M, p, { mode: 'well', route: [k >> 1 & 1, k >> 2 & 1, 0] }, HAFTASONU, seed);
      w += r.sum.winner === 'A'; cl += r.res.cleared;
    }
    M.SOLO.lowGear.well[path] = save;
    appendFileSync(outPath, JSON.stringify({ L, path, F, gear: GEAR, N, OFF, il: M.heroItemLevel(oyuncu(M, path, L, GEAR, 1, 'ocak'), 'h0'), win: +(100 * w / N).toFixed(1), ci: wilson(w, N), cleared: +(cl / N).toFixed(2), tablo: process.env.TABLO ? 1 : 0 }) + '\n');
    line.push(`${path}:${(100 * w / N).toFixed(0)}`);
  }
  console.log(`Sv ${L} ${GEAR} F=${F} ${line.join(' ')}`);
}
M.SOLO.lowGear.well = orig;
