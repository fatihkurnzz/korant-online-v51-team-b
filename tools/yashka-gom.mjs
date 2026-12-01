// Şaman Yashka yeni görsellerini (KULLANICI GÖRSEL ONAYINDAN SONRA) tek komutla oyuna gömer. Şartname: docs/fable/YASHKA_GORSEL_SARTNAME.md
//
//   NODE_PATH=/opt/npm-tools/node_modules node tools/yashka-gom.mjs pazar <klasör> --onay "<kullanıcı onay notu/tarihi>" [--dene]
//       klasörde: yashka_pazar_1.png, yashka_pazar_2.png (512×512 ya da 256×256)  → js/p23-npc-png.js 'npc-yashka-pazar_{1,2,golge}'
//   NODE_PATH=/opt/npm-tools/node_modules node tools/yashka-gom.mjs savas <klasör> --onay "<…>" [--dene]
//       klasörde: yashka_savas_<poz>.png × 7 (768×1024 ya da 384×512; poz: bekleme, saldiri-hazirlik, saldiri-vurus, buyu, vurulma,
//       yere-dusus, zafer)  → js/b2d-ocak.js 'yashka-saman'
//
// Adımlar: (1) her PNG'yi şartnamenin teknik kabul ölçütleriyle denetler (biçim, ölçü, sRGB, 8 bit, alfa, saydam kenar, taban çizgisi,
// sınır kutusu, hale/arka plan); bir ölçüt bile tutmazsa HİÇBİR dosyaya yazmaz. (2) 2× ana görseli oyundaki tuvale Lanczos ile indirir,
// WebP (kalite 95, alfa kalitesi 100) kodlar. (3) modüle anahtarı ekler/değiştirir (kod değişmez: hub2d S2_CARSI_FIGUR ve
// savas-birim2d KIMLIK_SAVAS bu anahtarları önceliklidir; yoksa ara çözüme düşer). (4) onaylı ana PNG'leri oyun-son/_tasarim/yashka-onayli/
// altına kopyalar (yayına girmez). (5) test/icerik/yashka_varlik.json onaylı kümesine karmalarıyla ekler. (6) paketleri yeniden üretir ve
// test/icerik/yashka_kimlik.mjs'i koşturur. --dene: yalnız denetim (yazmaz).
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let sharp; try { sharp = require('sharp'); } catch { console.error('sharp yok: NODE_PATH=/opt/npm-tools/node_modules ile çalıştırın'); process.exit(2); }

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OYUN = path.join(KOK, 'oyun-son'), JS = path.join(OYUN, 'js');
const argv = process.argv.slice(2), tur = argv[0], dizin = argv[1];
const bayrak = ad => { const i = argv.indexOf(ad); return i < 0 ? null : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
const DENE = !!bayrak('--dene'), ONAY = bayrak('--onay');
if (!['pazar', 'savas'].includes(tur) || !dizin) { console.error('Kullanım: node tools/yashka-gom.mjs <pazar|savas> <klasör> --onay "<not>" [--dene]'); process.exit(2); }
if (!DENE && (typeof ONAY !== 'string' || ONAY.length < 4)) { console.error('Kullanıcının görsel onayı olmadan gömülmez: --onay "<onay notu ve tarihi>" verin (ya da --dene).'); process.exit(2); }

const POZ = ['bekleme', 'saldiri-hazirlik', 'saldiri-vurus', 'buyu', 'vurulma', 'yere-dusus', 'zafer'];
// Ölçüler eş türdeki mevcut varlıklardan ölçüldü (şartname §2.3, §3.3). taban = ayak tabanının y'si (tuval pikseli, oyundaki ölçek).
const KURAL = {
  pazar: { dosyalar: ['yashka_pazar_1', 'yashka_pazar_2'], hedef: [256, 256], kabul: [[512, 512], [256, 256]],
    taban: [248, 253], ust: 3, genMax: 200, ortaX: [118, 138] },
  savas: { dosyalar: POZ.map(p => 'yashka_savas_' + p), hedef: [384, 512], kabul: [[768, 1024], [384, 512]],
    taban: [486, 494], ust: 60, genMax: 384, ortaX: null },
};
const K = KURAL[tur];
const sha = b => createHash('sha256').update(b).digest('hex');
const hatalar = [], rapor = [];

async function denetle(ad) {
  const dosya = path.join(dizin, ad + '.png'), H = m => hatalar.push(`${ad}.png: ${m}`);
  if (!fs.existsSync(dosya)) { H('yok'); return null; }
  const ham = fs.readFileSync(dosya);
  if (ham.subarray(1, 4).toString() !== 'PNG') { H('PNG değil'); return null; }
  const im = sharp(ham), md = await im.metadata();
  if (md.format !== 'png') H('biçim ' + md.format);
  if (md.depth !== 'uchar') H(`bit derinliği ${md.depth} (8 bit/kanal olmalı)`);
  if (md.space !== 'srgb') H(`renk uzayı ${md.space} (sRGB olmalı)`);
  if (md.icc) { const icc = md.icc.toString('latin1'); if (!/sRGB|IEC61966/i.test(icc)) H('gömülü ICC profili sRGB değil'); }
  if (!md.hasAlpha || md.channels !== 4) H('alfa kanalı yok (RGBA olmalı)');
  const olcu = [md.width, md.height];
  if (!K.kabul.some(([w, h]) => w === md.width && h === md.height)) H(`ölçü ${olcu.join('×')} (kabul: ${K.kabul.map(x => x.join('×')).join(' ya da ')})`);
  if (hatalar.some(h => h.startsWith(ad))) return null;
  // hedef ölçekte alfa analizi
  const k = md.width / K.hedef[0];
  const { data, info } = await sharp(ham).resize(K.hedef[0], K.hedef[1], { kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, Hh = info.height, A = (x, y) => data[(y * W + x) * 4 + 3];
  let x0 = W, y0 = Hh, x1 = -1, y1 = -1, yari = 0, sis = 0, dolu = 0, kenar = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const a = A(x, y);
    if (a > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; dolu++; }
    if (a > 0 && a < 250) yari++; if (a > 0 && a <= 64) sis++;
    if ((x === 0 || y === 0 || x === W - 1 || y === Hh - 1) && a > 8) kenar++; }
  const ham0 = await sharp(ham).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const kose = [[0, 0], [md.width - 1, 0], [0, md.height - 1], [md.width - 1, md.height - 1]].map(([x, y]) => ham0.data[(y * md.width + x) * 4 + 3]);
  if (kose.some(a => a !== 0)) H(`köşeler saydam değil (alfa ${kose.join(',')}): arka plan kaldırılmamış`);
  if (kenar) H(`${kenar} kenar pikseli dolu: karakter tuvalden taşıyor ya da kırpılmış`);
  if (!dolu) { H('tamamen saydam'); return null; }
  if (y1 < K.taban[0] || y1 > K.taban[1]) H(`ayak tabanı y=${y1} (hedef ölçekte ${K.taban.join('–')} olmalı)`);
  if (y0 < K.ust) H(`üst boşluk ${y0} px (en az ${K.ust})`);
  if (x1 - x0 + 1 > K.genMax) H(`genişlik ${x1 - x0 + 1} px (en çok ${K.genMax})`);
  if (K.ortaX) { const o = (x0 + x1) / 2; if (o < K.ortaX[0] || o > K.ortaX[1]) H(`yatay merkez ${o} (hedef ${K.ortaX.join('–')}; ayak noktası tuval ortasında)`); }
  const hale = sis / Math.max(1, dolu); if (hale > 0.14) H(`düşük alfalı (1–64) piksel oranı %${(hale * 100).toFixed(1)} > %14 (onaylı varlıklarda en çok %11,8): hale/sis/yarı saydam arka plan`);
  if (yari / Math.max(1, dolu) > 0.35) H(`yarı saydam piksel oranı %${(100 * yari / dolu).toFixed(1)} > %35`);
  rapor.push({ dosya: ad + '.png', olcu: olcu.join('x'), olcek: k, kutu: [x0, y0, x1, y1], taban: y1, sha256: sha(ham) });
  return ham;
}

const hamlar = {}; for (const ad of K.dosyalar) hamlar[ad] = await denetle(ad);
if (hatalar.length) { console.log(JSON.stringify({ gecti: false, hatalar, rapor }, null, 1)); process.exit(1); }
if (DENE) { console.log(JSON.stringify({ gecti: true, dene: true, rapor }, null, 1)); process.exit(0); }

const webp = async ham => sharp(ham).resize(K.hedef[0], K.hedef[1], { kernel: 'lanczos3' }).webp({ quality: 95, alphaQuality: 100, effort: 6, smartSubsample: true }).toBuffer();
const b64 = b => b.toString('base64');
const yeni = {}; // anahtar → base64
if (tur === 'pazar') {
  const NB = (await import(path.join(JS, 'p23-npc-png.js'))).default;
  yeni['npc-yashka-pazar_1'] = b64(await webp(hamlar.yashka_pazar_1));
  yeni['npc-yashka-pazar_2'] = b64(await webp(hamlar.yashka_pazar_2));
  yeni['npc-yashka-pazar_golge'] = NB['npc-yashka_golge']; // ortak onaylı zemin gölgesi (bütün P23 figürlerinde aynı)
  const f = path.join(JS, 'p23-npc-png.js'), t = fs.readFileSync(f, 'utf8');
  const m = t.match(/export default (\{.*\});?\s*$/s); if (!m) throw new Error('p23-npc-png.js biçimi tanınmadı');
  const o = JSON.parse(m[1]); Object.assign(o, yeni);
  fs.writeFileSync(f, t.slice(0, m.index) + 'export default ' + JSON.stringify(o) + ';\n');
} else {
  const P = {}; for (const p of POZ) P[p] = b64(await webp(hamlar['yashka_savas_' + p]));
  const f = path.join(JS, 'b2d-ocak.js'), t = fs.readFileSync(f, 'utf8');
  const m = t.match(/export const B = (\{.*\});?\s*$/s); if (!m) throw new Error('b2d-ocak.js biçimi tanınmadı');
  const o = JSON.parse(m[1]); o['yashka-saman'] = P;
  fs.writeFileSync(f, t.slice(0, m.index) + 'export const B = ' + JSON.stringify(o) + ';\n');
  for (const p of POZ) yeni['yashka-saman/' + p] = P[p];
}
// onaylı ana PNG'ler (yayın dışı arşiv)
const ARS = path.join(OYUN, '_tasarim/yashka-onayli'); fs.mkdirSync(ARS, { recursive: true });
for (const ad of K.dosyalar) fs.writeFileSync(path.join(ARS, ad + '.png'), hamlar[ad]);
// onaylı küme
const VY = path.join(KOK, 'test/icerik/yashka_varlik.json'), V = JSON.parse(fs.readFileSync(VY, 'utf8'));
const modul = tur === 'pazar' ? 'js/p23-npc-png.js' : 'js/b2d-ocak.js', tarih = new Date().toISOString().slice(0, 10);
for (const [anahtar, s] of Object.entries(yeni)) {
  const kayit = { modul, anahtar, tur: tur === 'pazar' ? 'Yemin Pazarı fotoğraf figürü (yeni, onaylı)' + (anahtar.endsWith('_golge') ? ' — ortak gölge' : '') : 'Destan VII savaş yoldaşı Yashka (yeni, onaylı)',
    olcu: anahtar.endsWith('_golge') ? '128x128 RGBA' : K.hedef.join('x') + ' RGBA', sha256: sha(Buffer.from(s, 'base64')), onay: ONAY, gomulme: tarih,
    kaynak_png: rapor.find(r => anahtar.includes(r.dosya.replace('yashka_pazar', '').replace('yashka_savas_', '').replace('.png', '')))?.sha256 };
  V.onayli = V.onayli.filter(x => !(x.modul === modul && x.anahtar === anahtar)); V.onayli.push(kayit);
}
fs.writeFileSync(VY, JSON.stringify(V, null, 1) + '\n');
// paketler + kimlik testi
execFileSync(process.execPath, [path.join(KOK, 'tools/paket/paketle.mjs')], { stdio: 'inherit', env: process.env });
let test = 'GECTI'; try { execFileSync(process.execPath, [path.join(KOK, 'test/icerik/yashka_kimlik.mjs')], { stdio: 'inherit' }); } catch { test = 'KALDI'; }
console.log(JSON.stringify({ gecti: test === 'GECTI', tur, anahtarlar: Object.keys(yeni), rapor, test }, null, 1));
process.exit(test === 'GECTI' ? 0 : 1);
