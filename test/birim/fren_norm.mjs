// B2 D-2: kurulumFreniNorm (MEYDAN_KURULUM.norm) birim testi. Çalıştır: node test/birim/fren_norm.mjs [oyun-son]
// 1) norm alanı yokken duelMultSpec, değişiklik öncesi koddaki (859ef66) formülle birebir aynı (örnek: cd7997 tablosu, 200.000 rastgele girdi).
// 2) norm:1 iken: olağan çapada fren 0; p çapasında fren = d_p (+ z) tavana kırpılmış; toplam fren [−cap, 0]; güçlendirme yok.
import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), dir = mkdtempSync(join(tmpdir(), 'frn-'));
const eski = execFileSync('git', ['show', '859ef66:oyun-son/shared/meydan-denge.js'], { cwd: resolve(kok, '..') }).toString();
writeFileSync(join(dir, 'eski.mjs'), eski);
const E = await import(pathToFileURL(join(dir, 'eski.mjs'))), Y = await import(pathToFileURL(resolve(kok, 'shared/meydan-denge.js')));
// aynı veri: eski dosyanın tabloları yeni koda yüklenir
Y.setMeydanUzman(structuredClone(E.MEYDAN_UZMAN.S)); Y.setMeydanKurulum(structuredClone(E.MEYDAN_KURULUM.K)); Y.setMeydanDenge(structuredClone(E.MEYDAN_DENGE.T));
for (const k of ['wq', 'wc', 'ww', 'cap']) Y.MEYDAN_KURULUM[k] = E.MEYDAN_KURULUM[k]; delete Y.MEYDAN_KURULUM.norm;
let r = 12345; const rnd = () => ((r = (r * 1103515245 + 12345) >>> 0) / 2 ** 32), P = E.DENGE_PATHS, W = ['sword', 'mace2', 'staff', 'bow', ''];
let n = 0;
for (let i = 0; i < 200000; i++) {
  const a = P[(rnd() * 8) | 0], b = P[(rnd() * 8) | 0], L = 12 + ((rnd() * 54) | 0), sg = () => [-3 + rnd() * 3, W[(rnd() * 5) | 0], rnd()];
  const ga = 8 + rnd() * 6, gb = 8 + rnd() * 6, sa = sg(), sb = sg();
  assert.equal(Y.duelMultSpec(a, b, L, ga, gb, sa, sb), E.duelMultSpec(a, b, L, ga, gb, sa, sb)); n++;
}
console.log(`GECTI norm yokken eski formülle birebir (${n} girdi)`);
// 2) norm:1 sentetik satır
const S = (q0, q1, q2) => [[q0, q1, q2].map(q => [Array(8).fill(q), Array(8).fill(q), Array(8).fill(0.5), Array(8).fill(0.5), Array(8).fill('')])][0];
const sat = { s: S(-1.2, -1.35, -0.99), d: [[Array(8).fill(-0.15), Array(8).fill(-0.15)], [Array(8).fill(-0.3), Array(8).fill(-0.3)]] };
Y.setMeydanKurulum({ 40: sat }); Y.MEYDAN_KURULUM.norm = 1; Y.MEYDAN_KURULUM.cap = 0.2;
Y.setMeydanUzman({ 40: [Array(8).fill(0), Array(8).fill(0), Array(8).fill(10), Array(8).fill(11), Array(28).fill(0)] });
const m = q => Y.duelMultSpec('sur', 'alaz', 40, 10, 10, [q, '', 0.5], [-1.2, '', 0.5]), ln = q => 2 * Math.log(m(q));
assert.ok(Math.abs(ln(-1.2)) < 1e-12, 'olağan çapada fren 0');
assert.ok(Math.abs(ln(-1.35) - -0.15) < 1e-9, 'alt çapasında fren = d_alt');
assert.ok(Math.abs(ln(-0.99) - -0.2) < 1e-9, 'offense çapasında d=-0,3 → tavan −0,2');
for (let i = 0; i < 2000; i++) { const v = ln(-3 + rnd() * 3); assert.ok(v <= 1e-12 && v >= -0.2 - 1e-12, 'toplam fren [−cap,0]'); }
console.log('GECTI norm:1 çapa / tavan / güçlendirme yasağı');
// 3) z (uzmanlık) ve z2 (rakip kurulum sınıfı): net profil freni min(0, d + z) — pozitif z yalnız d'yi geri alır, artı vermez.
{
  const z = [[Array(64).fill(0), Array(64).fill(0)], [Array(64).fill(0), Array(64).fill(0)]];
  const k = 0, o = 6; z[0][0][k * 8 + o] = 0.1; z[0][1][k * 8 + o] = 0.1; // alt profil, alaz'a karşı +0,1 (d = −0,15 → net −0,05)
  Y.setMeydanKurulum({ 40: { ...sat, z } });
  const lnz = q => 2 * Math.log(Y.duelMultSpec('sur', 'alaz', 40, 10, 10, [q, '', 0.5], [-1.2, '', 0.5]));
  assert.ok(Math.abs(lnz(-1.35) - -0.05) < 1e-9, 'z geri alma: d + z');
  z[0][0][k * 8 + o] = 0.4; z[0][1][k * 8 + o] = 0.4; Y.setMeydanKurulum({ 40: { ...sat, z } });
  assert.ok(Math.abs(lnz(-1.35)) < 1e-12, 'z > |d| artı vermez');
  // z2: rakip sınıfı alaz'ın kendi çapalarına en yakın; alt sınıfına karşı −0,1, olağana karşı 0
  const z2 = [0, 1].map(() => [0, 1, 2].map(() => [Array(64).fill(0), Array(64).fill(0)]));
  z2[0][1][0][k * 8 + o] = -0.1; z2[0][1][1][k * 8 + o] = -0.1;
  Y.setMeydanKurulum({ 40: { ...sat, z2 } });
  const lz2 = qo => 2 * Math.log(Y.duelMultSpec('sur', 'alaz', 40, 10, 10, [-1.35, '', 0.5], [qo, '', 0.5]));
  // sur alt (d −0,15) alaz olağanına karşı −0,15; alaz alt'ına karşı −0,2 (−0,25 tavana); alaz'ın kendi freni de oranlara girer → yalnız sur payı karşılaştırılır
  const surPay = qo => { const yS = lz2(qo); Y.setMeydanKurulum({ 40: { ...sat, z2: [0, 1].map(() => [0, 1, 2].map(() => [Array(64).fill(0), Array(64).fill(0)])) } }); const y0 = lz2(qo); Y.setMeydanKurulum({ 40: { ...sat, z2 } }); return yS - y0; };
  assert.ok(Math.abs(surPay(-1.2)) < 1e-12, 'z2 olağan rakibe uygulanmaz');
  assert.ok(Math.abs(surPay(-1.35) - -0.05) < 1e-9, 'z2 alt sınıfı rakibe uygulanır (tavan −0,2)');
  console.log('GECTI z geri alma / artı yok / z2 rakip kurulum sınıfı');
}
