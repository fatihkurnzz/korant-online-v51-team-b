// Sancak eşya duyarlı payının referansı: q0,5 grup botunun (modes.js groupBot = botPlayer(seed, Sv, 0.5)) ortalama Eşya Seviyesi
// (hero.js heroItemLevel). Sancak müttefikleri bu kaliteyle kurulur; kahramanın Eşya Seviyesi bu referansa oranlanır (grup.js).
//   node --experimental-default-type=module test/pve/grup_esya_ref.mjs <oyun-son>   ortam: N (tohum, 400), LEVELS
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2] || 'oyun-son'), N = +(process.env.N || 400);
const M = Object.assign({}, ...await Promise.all(['bots', 'hero', 'roster'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))));
const out = [];
for (const L of (process.env.LEVELS || '40,45,50,55,60,65').split(',').map(Number)) {
  let s = 0; for (let k = 0; k < N; k++) { const p = M.botPlayer((5100000 + k * 4 + (k % 4)) >>> 0, L, 0.5, k % 2 ? 'ocak' : 'sancak'); s += M.heroItemLevel(p, M.mainId(p)); }
  out.push([L, Math.round(s / N)]);
}
console.log(JSON.stringify(out));
