// İngilizce sözlüklerde (js/i18n/en-content.js, en-ui.js) Türkçe anahtarı artık kaynakta geçmeyen (bayat) kayıtların RAPORU.
// js/i18n/ başka bir işçiye aittir: bu betik yalnız sayar ve listeler, başarısızlık kodu döndürmez.
// Kullanım: node --experimental-default-type=module test/icerik/en_anahtar.mjs [oyun-son] [taban-oyun-son]
//   taban verilirse, tabanda geçip güncel kaynakta geçmeyen anahtarlar ("bu değişiklikle bayatlayan") ayrıca listelenir.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { OYUN, al, tarayiciTaklidi } from './ortak.mjs';

tarayiciTaklidi();
const TABAN = process.argv[3] ? resolve(process.argv[3]) : null;
const kaynak = kok => ['shared', 'js'].flatMap(d => readdirSync(join(kok, d)).filter(f => f.endsWith('.js') && !/-png\.js$/.test(f) && statSync(join(kok, d, f)).size < 400000).map(f => readFileSync(join(kok, d, f), 'utf8'))).join('\n')
  .replace(/\\'/g, '\'').replace(/\\"/g, '"');
const kac = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Anahtar kaynakta geçiyor mu: {0}… yer tutucuları ${…} parçasına, 'tek satır' biçimli birleştirmeye karşı gevşek eşlenir
const geciyor = (src, k) => {
  if (src.includes(k)) return true;
  if (!/\{\d+\}/.test(k)) return false;
  const parca = k.split(/\{\d+\}/).filter(p => p.length >= 4);
  return parca.length > 0 && parca.every(p => src.includes(p));
};
const { EN_CONTENT } = await al('js/i18n/en-content.js');
const { EN_UI } = await al('js/i18n/en-ui.js').catch(() => ({ EN_UI: {} }));
const guncel = kaynak(OYUN), taban = TABAN ? kaynak(TABAN) : null;
const rapor = {};
for (const [ad, D] of [['en-content', EN_CONTENT], ['en-ui', EN_UI || {}]]) {
  const anahtar = Object.keys(D), bayat = anahtar.filter(k => !geciyor(guncel, k));
  const yeni = taban ? bayat.filter(k => geciyor(taban, k)) : [];
  rapor[ad] = { anahtar: anahtar.length, bayat: bayat.length, buDegisiklikleBayatlayan: yeni };
  for (const k of yeni) console.log(`BAYAT (${ad}, bu değişiklikle):`, JSON.stringify(k).slice(0, 200));
}
console.log(JSON.stringify({ betik: 'en_anahtar', rapor: Object.fromEntries(Object.entries(rapor).map(([k, v]) => [k, { anahtar: v.anahtar, bayat: v.bayat, buDegisiklikleBayatlayan: v.buDegisiklikleBayatlayan.length }])) }));
if (process.env.TUMU) for (const [ad, D] of [['en-content', EN_CONTENT]]) for (const k of Object.keys(D).filter(k => !geciyor(guncel, k))) console.log(`BAYAT (${ad}):`, JSON.stringify(k).slice(0, 200));
