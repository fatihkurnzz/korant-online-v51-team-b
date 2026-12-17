// V7: eski motor sürümü Meydan tablosu kapısı. v verilmezse / v ≥ 93 güncel tablo; v91/v92 kendi tablosu; set* çağrıları eski tabloyu etkilemez.
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), M = await import(pathToFileURL(resolve(kok, 'shared/meydan-denge.js'))), { MEYDAN_ESKI } = await import(pathToFileURL(resolve(kok, 'shared/meydan-denge-eski.js')));
let s = 12345; const r = () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296, P = M.DENGE_PATHS; let n = 0, f91 = 0, f92 = 0;
const girdi = () => [P[r() * 8 | 0], P[r() * 8 | 0], 12 + r() * 53, 11 + r() * 5, 11 + r() * 5, [-2.5 + r() * 2, '', r()], [-2.5 + r() * 2, '', r()]];
const G = []; for (let i = 0; i < 20000; i++) { const a = girdi(), g = M.duelMultSpec(...a); G.push([a, g, M.duelMultSpec(...a, 91), M.duelMultSpec(...a, 92)]);
  assert.equal(M.duelMultSpec(...a, 93), g); assert.equal(M.duelMultSpec(...a, 94), g); assert.equal(M.duelMultSpec(...a, undefined), g); n += 3;
  if (G[i][2] !== g) f91++; if (G[i][3] !== g) f92++; assert.ok(Number.isFinite(G[i][2]) && Number.isFinite(G[i][3])); }
assert.ok(f91 > 1000 && f92 > 100, `eski tablolar güncelden ayrışmalı (${f91}, ${f92})`);
assert.equal(Object.keys(MEYDAN_ESKI).join(), '91,92');
// Kalibrasyon araçları tabloyu değiştirse de eski sürüm sonucu aynı kalır
const S0 = M.MEYDAN_UZMAN.S, K0 = M.MEYDAN_KURULUM.K; M.setMeydanUzman({}); M.setMeydanKurulum({});
for (const [a, , e91, e92] of G.slice(0, 2000)) { assert.equal(M.duelMultSpec(...a, 91), e91); assert.equal(M.duelMultSpec(...a, 92), e92); assert.equal(M.duelMultSpec(...a), 1); n += 3; }
M.setMeydanUzman(S0); M.setMeydanKurulum(K0);
console.log(JSON.stringify({ gecti: true, denetim: n, v91_farkli: f91, v92_farkli: f92 }));
