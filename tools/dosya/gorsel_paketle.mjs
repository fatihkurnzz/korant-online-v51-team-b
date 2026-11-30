// Dosya sınırı (docs/fable/DOSYA_SINIRI.md): aynı ekranda birlikte gösterilen küçük görsel takımlarını, baytları DEĞİŞMEDEN
// (yeniden kodlama yok, atlas yok) tek ES modülüne toplar: js/gp-<takım>.js → { "<eski yol>": "data:image/webp;base64,<özgün bayt>" }.
// Görseller yalnız JS'ten <img> ile çizilir (CSS'te geçmezler). js/gorsel-paket.js (bu araç üretir) gp(yol) yardımcısını verir:
// takım modülü yüklüyse src="data:…", değilse modülü indirir ve data-gp="yol" yazar; modül inince bekleyen <img>'ler doldurulur.
// Kaynak görseller oyun-son/_tasarim/arsiv/ altındadır (yayımlanmaz). Kullanım: node tools/dosya/gorsel_paketle.mjs [oyun-son]
import fs from 'node:fs'; import path from 'node:path';
const OY = path.resolve(process.argv[2] || 'oyun-son'), AR = path.join(OY, '_tasarim/arsiv');
export const TAKIMLAR = {
  'p27-yakut': { neden: 'Yakut mağazası: 6 paket görseli + aylık kart arması aynı sayfada (ui-odeme.js)',
    dosyalar: ['yakut_1_avuc', 'yakut_2_kese', 'yakut_3_sandik', 'yakut_4_kupu', 'yakut_5_hazine', 'yakut_6_hakan', 'yakut_karti_arma'].map(x => `img/p27/${x}.webp`) },
  'silah': { neden: 'İlk Alım Paketi: 4 başlangıç silahı kartı (insan/ork; ui-odeme.js wpnImg)',
    dosyalar: ['asa', 'hancer', 'kalkan', 'tirpan'].flatMap(x => [`img/silah/${x}-insan.webp`, `img/silah/${x}-ork.webp`]) },
  'p28-han': { neden: 'Han: hancı + 4 içecek simgesi (ui-han.js; yollar shared/han.js verisinde aynen kalır)',
    dosyalar: ['han_hanci', 'han_icecek_enerji', 'han_icecek_exp', 'han_icecek_saldiri', 'han_icecek_savunma'].map(x => `img/p28/${x}.webp`) },
  'p28-ahir': { neden: 'Ahır: 6 binek portresi (ui-ahir.js; yollar shared/ahir.js verisinde aynen kalır)',
    dosyalar: ['elentha_at', 'elentha_sahin', 'elentha_aslan', 'kragmir_kurt', 'kragmir_domuz', 'kragmir_ejder'].map(x => `img/p28/pet_${x}.webp`) },
  'p28-anit': { neden: 'Zafer Anıtı: iki halk sancağı + zafer sandığı (ui-zafer.js)',
    dosyalar: ['anit_bayrak_elentha', 'anit_bayrak_kragmir', 'anit_zafer_sandigi'].map(x => `img/p28/${x}.webp`) },
};
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };
const harita = {}; const ozet = {};
for (const [ad, T] of Object.entries(TAKIMLAR)) {
  const sat = T.dosyalar.map(y => { const b = fs.readFileSync(path.join(AR, y)); harita[y] = ad;
    return JSON.stringify(y) + ':' + JSON.stringify(`data:${MIME[y.split('.').pop()]};base64,` + b.toString('base64')); });
  fs.writeFileSync(path.join(OY, `js/gp-${ad}.js`), `// DOSYA-PAKETI (tools/dosya/gorsel_paketle.mjs; OTOMATİK ÜRETİLİR, elle düzenleme). ${T.neden}.\n// Anahtar = eski dosya yolu; değer = özgün dosyanın baytları (data: URI). js/gorsel-paket.js gp() ile okunur.\nexport default {\n${sat.join(',\n')}\n};\n`);
  ozet[ad] = T.dosyalar.length; }
fs.writeFileSync(path.join(OY, 'js/gorsel-paket.js'), `// OTOMATİK ÜRETİLİR (tools/dosya/gorsel_paketle.mjs) — elle düzenleme. Dosya sınırı (docs/fable/DOSYA_SINIRI.md):
// birlikte gösterilen küçük görsel takımları js/gp-<takım>.js modüllerindedir (baytlar aynı, data: URI).
// gp(yol): <img> için öznitelik dizesi. Takım modülü yüklüyse src="data:…"; yüklü değilse indirmeyi başlatır ve data-gp="yol" döner,
// modül inince belgede bekleyen img[data-gp] öğelerine src yazılır. Takımda olmayan yol için src="yol" (eski davranış).
const TAKIM = ${JSON.stringify(harita)};
const MOD = {}, YUK = {};
const doldur = () => { if (typeof document === 'undefined') return;
  for (const im of document.querySelectorAll('img[data-gp]')) { const y = im.getAttribute('data-gp'), m = MOD[TAKIM[y]]; if (m && m[y]) { im.src = m[y]; im.removeAttribute('data-gp'); } } };
const yukle = t => (YUK[t] ||= import(\`./gp-\${t}.js\`).then(m => { MOD[t] = m.default; doldur(); }, () => { YUK[t] = null; }));
/** Takım görselini önceden indirir (isteğe bağlı). */
export const gpYukle = yol => TAKIM[yol] ? yukle(TAKIM[yol]) : Promise.resolve();
/** <img> öznitelik dizesi: src="…" ya da (takım henüz inmediyse) data-gp="…". */
export const gp = yol => { const t = TAKIM[yol]; if (!t) return \`src="\${yol}"\`; const m = MOD[t]; if (m && m[yol]) return \`src="\${m[yol]}"\`; yukle(t); return \`data-gp="\${yol}"\`; };
`);
console.log(JSON.stringify(ozet));
