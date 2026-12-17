import { yukle, oyuncu, savas, T0, list, arg, PATHS8 } from '../../../test/pve/ortak.mjs';
const M = await yukle(process.argv[2]); const N = +arg('N', 24), OFF = +arg('OFF', 8800000);
for (const path of list('PATHS', PATHS8.join(','))) { const o = [];
  for (const L of list('LEVELS', '30,50,65').map(Number)) for (const gear of list('GEAR', 'standard4,rare5,rare7')) { const c = [0, 0], w = [0, 0];
    for (let k = 0; k < N; k++) for (const dp of [0, 1]) { const p = oyuncu(M, path, L, gear, (OFF + k * 31) % 100000, k % 2 ? 'ocak' : 'sancak'); const r = savas(M, p, { mode: 'well', route: [k >> 1 & 1, k >> 2 & 1, dp] }, T0, (OFF + k * 977 + L) >>> 0); w[dp] += r.sum.winner === 'A'; c[dp] += r.sum.winner === 'A' ? 10 : r.sum.wave; }
    o.push({ L, gear, std: [Math.round(100 * w[0] / N), +(c[0] / N).toFixed(2)], deep: [Math.round(100 * w[1] / N), +(c[1] / N).toFixed(2)] }); }
  console.log(JSON.stringify({ path, o })); }
