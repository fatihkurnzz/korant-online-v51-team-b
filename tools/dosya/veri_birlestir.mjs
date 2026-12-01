// Dosya sınırı (docs/fable/DOSYA_SINIRI.md): AYNI ANDA yüklenen saf veri modüllerini (içe aktarma yok, yan etki yok) birleştirir.
// Girdi: oyun-son/_tasarim/arsiv/js/ altındaki özgün dosyalar (yayımlanmaz); çıktı oyun-son/js/. Veri baytları aynen kopyalanır.
//   svg-veri.js        = emblems.js + item-icons-ozgun.js + karakter-simge.js (hepsi açılışta statik import; adlar çakışmaz)
//   p23-acilis-png.js  = p23-sunucu-png.js (SUNUCU) — ilk dokunulabilir ekran (sunucu seçimi); 1. aşamada iner (PERFORMANS.md)
//   p23-giris-png.js   = p23-giris-png.js (GIRIS) — karakter/giriş ekranı; 2. aşamada iner. (Eskiden ikisi p23-acilis-png.js'te birleşikti;
//                        açılış performansı için ayrıldı: ilk ekran ~95 KB daha az bekler.)
//   amblem-glif-png.js = amblem-png.js (amblem) + glif-png.js (glif) (sahne.js ikisini modül yüklenirken aynı anda ister)
//   hub2d-grafik5-veri.js = hub2d-data.js + grafik5-png.js (ikisi de açılışta statik import; adlar çakışmaz, gövdeler aynen)
// Kullanım: node tools/dosya/veri_birlestir.mjs [oyun-son]
import fs from 'node:fs'; import path from 'node:path';
const OY = path.resolve(process.argv[2] || 'oyun-son'), AR = path.join(OY, '_tasarim/arsiv/js'), oku = f => fs.readFileSync(path.join(AR, f), 'utf8');
const yaz = (ad, s) => fs.writeFileSync(path.join(OY, 'js', ad), s);
const UST = a => `// OTOMATİK ÜRETİLİR (tools/dosya/veri_birlestir.mjs) — elle düzenleme. ${a}\n// Özgün dosyalar: _tasarim/arsiv/js/ (docs/fable/DOSYA_SINIRI.md).\n`;
yaz('svg-veri.js', UST('SVG yol verileri: emblems.js + item-icons-ozgun.js + karakter-simge.js (aynen).') +
  ['emblems.js', 'item-icons-ozgun.js', 'karakter-simge.js'].map(f => `\n// ===== eski js/${f} =====\n` + oku(f)).join(''));
const varsayilan = (f, ad) => { const s = oku(f); if ((s.match(/^export default /gm) || []).length !== 1) throw new Error(f); return s.replace(/^export default /m, `export const ${ad} = `); };
yaz('p23-acilis-png.js', UST('P23 sunucu seçimi ekranı görselleri: SUNUCU (eski p23-sunucu-png.js default).') +
  `\n// ===== eski js/p23-sunucu-png.js =====\n` + varsayilan('p23-sunucu-png.js', 'SUNUCU'));
yaz('p23-giris-png.js', UST('P23 karakter/giriş görselleri: GIRIS (eski p23-giris-png.js default; adlandırılmış dışa aktarım).') +
  `\n// ===== eski js/p23-giris-png.js =====\n` + varsayilan('p23-giris-png.js', 'GIRIS'));
const kapsul = (f, ad) => { const s = oku(f); const ic = s.replace(/^export const (KEYS|has|url) = /gm, 'const $1 = '); if (/^export /m.test(ic)) throw new Error(f);
  return `\n// ===== eski js/${f} (ad alanı: ${ad}) =====\nexport const ${ad} = (() => {\n${ic}\nreturn { KEYS, has, url };\n})();\n`; };
yaz('amblem-glif-png.js', UST('Amblem/logo (amblem) + arayüz glifleri (glif): eski amblem-png.js ve glif-png.js; her biri kendi ad alanında, gövdeler aynen.') +
  kapsul('amblem-png.js', 'amblem') + kapsul('glif-png.js', 'glif'));
yaz('hub2d-grafik5-veri.js', UST('Şehir sahnesi verisi (eski hub2d-data.js: SAHNE, HIT_SCALE) + G5 görselleri (eski grafik5-png.js: url, KEYS); aynen.') +
  ['hub2d-data.js', 'grafik5-png.js'].map(f => `\n// ===== eski js/${f} =====\n` + oku(f)).join(''));
console.log('tamam');
