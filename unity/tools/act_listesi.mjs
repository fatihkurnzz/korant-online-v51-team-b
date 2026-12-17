// Web ACT komut adlarını çıkarır: oyun-son/js/ui-*.js içindeki `ACT.ad =` atamaları → unity/tools/act_listesi.json.
// Unity tarafındaki KomutKapsami (Assets/Scripts/Arayuz/Cekirdek/Saf) bu listeyle komut tablosunu karşılaştırır ve kaç web
// komutunun Unity'de kayıtlı olduğunu raporlar. Yorum satırları ve /* */ blokları sayılmaz; `==`/`===` karşılaştırmaları atlanır.
// node unity/tools/act_listesi.mjs listeyi üretir. --denetle dosyaya yazmadan karşılaştırır.
// Statik adlar, birden çok kipe açılan ACT.mode gibi dinamik yolların veya Unity ekranlarının kabulü değildir.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const burasi = dirname(fileURLToPath(import.meta.url));
const kok = join(burasi, '..', '..');
const jsDizini = join(kok, 'oyun-son', 'js');
const cikti = join(burasi, 'act_listesi.json');

// Yorumları siler; dizgi ve şablon içeriğine dokunmaz (basit durum makinesi: ', ", `, //, /* */).
function yorumsuz(k) {
  let o = '', i = 0, d = null;
  while (i < k.length) {
    const c = k[i], n = k[i + 1];
    if (d) {
      o += c;
      if (c === '\\') { o += n ?? ''; i += 2; continue; }
      if (c === d) d = null;
      i++;
      continue;
    }
    if (c === '/' && n === '/') { while (i < k.length && k[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { const s = k.indexOf('*/', i + 2); i = s < 0 ? k.length : s + 2; o += ' '; continue; }
    if (c === '"' || c === "'" || c === '`') d = c;
    o += c;
    i++;
  }
  return o;
}

const RE = /(?<![\w$.])ACT\.([A-Za-z_$][\w$]*)\s*=(?![=>])/g;
const dosyalar = readdirSync(jsDizini).filter(f => /^ui-.*\.js$/.test(f)).sort();
const adlar = new Map(); // ad → [dosya]
let atama = 0;
const dosyaBasina = {};
for (const f of dosyalar) {
  const metin = yorumsuz(readFileSync(join(jsDizini, f), 'utf8'));
  let n = 0;
  for (const m of metin.matchAll(RE)) {
    n++;
    const a = m[1];
    if (!adlar.has(a)) adlar.set(a, []);
    if (!adlar.get(a).includes(f)) adlar.get(a).push(f);
  }
  if (n) dosyaBasina[f] = n;
  atama += n;
}

const sirali = [...adlar.keys()].sort();
const json = {
  aciklama: 'Web ACT komut adları (oyun-son/js/ui-*.js, `ACT.ad =` atamaları). Üretici: unity/tools/act_listesi.mjs',
  kaynak: relative(kok, jsDizini).split('\\').join('/') + '/ui-*.js',
  dosyaSayisi: dosyalar.length,
  atamaSayisi: atama,
  toplam: sirali.length,
  dosyaBasina,
  adlar: sirali,
  tanimYeri: Object.fromEntries(sirali.map(a => [a, adlar.get(a)])),
};
const beklenen = JSON.stringify(json, null, 1) + '\n';
if (process.argv.includes('--denetle')) {
  const kayit = readFileSync(cikti, 'utf8').replace(/\r\n/g, '\n');
  if (kayit !== beklenen) {
    const eski = new Set(JSON.parse(kayit).adlar);
    const eklenen = sirali.filter(a => !eski.has(a));
    const cikan = [...eski].filter(a => !adlar.has(a));
    throw Error('ACT listesi güncel değil. '+eklenen.length+' yeni ad, '+cikan.length+
      ' çıkarılmış ad. Tanım yerlerini de inceleyip node unity/tools/act_listesi.mjs çalıştır.');
  }
  console.log('ACT · '+sirali.length+' statik ad, '+atama+' atama, '+dosyalar.length+' dosya doğrulandı.');
} else {
  writeFileSync(cikti, beklenen);
  console.log('ACT · '+sirali.length+' statik ad, '+atama+' atama, '+dosyalar.length+' dosya → '+relative(kok,cikti));
}
