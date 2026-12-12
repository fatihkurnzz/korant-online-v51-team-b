// Hisar Kuşatması GRUP.siege yeniden ayarı (pve2). Her seviye düğümünde her yol için çarpan ızgarası denenir; hedef: o
// seviyede çarpansız (f=1) 8 yolun ortalama puanı (q0,3 ve q0,8 birlikte). Kaynak dosyayı değiştirmez; çıktı önerilen düğümler.
//   node test/pve/ayar_siege.mjs <oyun-son> [çıktı.json]   ortam: N, OFF (ayar: 7400000), LEVELS, PATHS, FS (ızgara)
import { writeFileSync } from 'node:fs';
import { yukle, oyuncu, savas, PATHS8, T0, arg, list, mean } from './ortak.mjs';
const [root, out] = process.argv.slice(2);
const M = await yukle(root), N = +arg('N', 16), OFF = +arg('OFF', 7400000);
const Ls = list('LEVELS', '40,45,50,55,60,65').map(Number), paths = list('PATHS', PATHS8.join(',')), FS = list('FS', '0.7,0.85,1,1.15,1.3,1.5').map(Number);
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const orig = JSON.parse(JSON.stringify(M.GRUP.siege));
function puan(path, L, f) {
  M.GRUP.siege[path] = [[1, f]];
  const sc = [];
  for (const gear of ['q0.3', 'q0.8']) for (let k = 0; k < N; k++) {
    const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, k % 2 ? 'ocak' : 'sancak'); p.clan = 'fixture';
    const r = savas(M, p, { mode: 'siege' }, T0, hash('siege', L, gear, path, k));
    sc.push(r.res.score);
  }
  M.GRUP.siege[path] = orig[path];
  return mean(sc);
}
const res = {};
for (const L of Ls) {
  const base = {}; for (const path of paths) base[path] = puan(path, L, 1);
  const target = mean(Object.values(base));
  res[L] = { target, paths: {} };
  for (const path of paths) {
    const pts = FS.map(f => [f, f === 1 ? base[path] : puan(path, L, f)]);
    // hedefi kesen ilk aralıkta doğrusal ara değer; yoksa en yakın uç
    let fit = null; const s = [...pts].sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < s.length && fit === null; i++) { const [f0, y0] = s[i - 1], [f1, y1] = s[i]; if ((y0 - target) * (y1 - target) <= 0 && y0 !== y1) fit = f0 + (f1 - f0) * (target - y0) / (y1 - y0); }
    if (fit === null) fit = s.reduce((a, b) => (Math.abs(b[1] - target) < Math.abs(a[1] - target) ? b : a))[0];
    res[L].paths[path] = { pts, fit: +fit.toFixed(3) };
    console.error(`L${L} ${path} hedef ${target.toFixed(0)} ${pts.map(([f, y]) => f + ':' + y.toFixed(0)).join(' ')} → ${fit.toFixed(3)}`);
  }
}
if (out) writeFileSync(out, JSON.stringify({ N, OFF, FS, res }, null, 1));
console.log(JSON.stringify(Object.fromEntries(paths.map(p => [p, Ls.map(L => [L, res[L].paths[p].fit])]))));
