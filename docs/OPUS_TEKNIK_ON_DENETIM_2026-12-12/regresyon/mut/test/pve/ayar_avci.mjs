// Avcı Seferi derin rota ayarı (yalnız kalibrasyon; kaynak dosya değişmez): SOLO.wellPath[yol] düğümlerinin üstüne bellekte
// m çarpanı (can, savunma, saldırı, büyü). Derin rota (route[2]=1) zafer oranı, Sv × eşya. Ayar ofseti doğrulamadan ayrıdır.
//   node --experimental-default-type=module test/pve/ayar_avci.mjs <oyun-son>   ortam: PATHS, MS (çarpanlar), LEVELS, N, OFF
import { yukle, oyuncu, savas, T0, list, arg } from './ortak.mjs';
const M = await yukle(process.argv[2]);
const N = +arg('N', 16), OFF = +arg('OFF', 7400000);
for (const path of list('PATHS', 'otaci,bozan')) {
  const base = structuredClone(M.SOLO.wellPath[path] || {});
  for (const m of list('MS', '1,1.15,1.3,1.45').map(Number)) {
    const wp = {}; for (const k of ['hp', 'def', 'atk', 'mag']) wp[k] = (base[k] || [[25, 1]]).map(([l, v]) => [l, +(v * m).toFixed(4)]);
    M.SOLO.wellPath[path] = wp;
    const res = [];
    for (const L of list('LEVELS', '30,50,65').map(Number)) for (const gear of ['rare5', 'rare7']) {
      let w = 0;
      for (let k = 0; k < N; k++) { const p = oyuncu(M, path, L, gear, (OFF + k * 31) % 100000, k % 2 ? 'ocak' : 'sancak'); const r = savas(M, p, { mode: 'well', route: [k >> 1 & 1, k >> 2 & 1, 1] }, T0, (OFF + k * 977 + L) >>> 0); w += r.sum.winner === 'A'; }
      res.push(`${L}${gear === 'rare5' ? 'r5' : 'r7'}:${Math.round(100 * w / N)}`);
    }
    console.log(path, 'm=' + m, res.join(' '));
  }
  M.SOLO.wellPath[path] = base;
}
