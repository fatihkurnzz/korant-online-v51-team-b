// İş 10 · Eşya ve sefer simgesi kaynak eşlemesi denetimi. SALT OKUNUR: görsel üretmez, paket yenilemez, depoya yazmaz
// (--json <yol> verilirse yalnız o rapor dosyasına yazar).
//
// Var olan araçların denetlediği kısım TEKRARLANMAZ, yalnız çağrılır ya da varsayılır:
//   paket_dogrula.mjs (paket SHA-256, ofset sürekliliği, sondaki boşluk, parça SHA-256 varsa),
//   karakter_sahnesi.mjs --denetle (üretilmiş PNG'lerin liste.json ile birebirliği; Karakter/ üretilmemişse ENOENT ile durur),
//   esya_adlari.mjs (702 kimliğin Türkçe adı), varlik_cikar.mjs --paket-sina (26 paketin bozulma sınaması).
// Bu araç yalnız boşlukları kapatır:
//   E1 702 kimlik: tekillik, ":"→"_" dönüşümünün büyük/küçük harf dahil tekilliği (Resources adı çakışması).
//   E2 Kaynak planı (karakter_sahnesi önceliği: NB3 > REV04 > korunan) bellekte kurulur; her kimliğin çalışma zamanındaki
//      Resources adıyla (DunyaMotoru: it.b.replace(/:/g,'_'), kitapResim, 'KorantEsya/'+x.id) BİREBİR (harf duyarlı) eşleşmesi,
//      kaynağı olmayan kimlik, hiç istenmeyen (artık) kaynak, aynı kimliğe iki kaynak (gölgeleme).
//   E3 Korunan 3 kimlik (W041/W042/W046): esya2.js'te tek satır, SHA-256, geçerli görsel, REV04/NB3'te gölgesi yok,
//      W046 (w:staff:0) ile s:asa ayrı kimlik/ayrı Resources adı/ayrı bayt.
//   O1 Ofset: parça SHA'sı OLMAYAN parçalarda (REV04 vb.) sınır kayması ancak içerikten görülür: her parçanın WebP RIFF
//      boyu / PNG IEND / JPEG FFD9 uzunluğu ile birebir tutmalı. Dizin "n" alanı dosya boyuna, adres "?v=" eki SHA önekine eşit.
//   K1 Sefer simgeleri: MOBS uniques ⊆ 702, KorantSefer çalışma zamanı alanı (yaratık, anit_<halk>, stone0..2, seal, gear,
//      ZaferDoku) planda var.
//   K2 Resources.Load çağrıları: sabit yolların LİSTESİ (bilgi; üreticisi ya da dosyası denetlenmez) ve boş dönüşe karşı görünür korumasız çağrı (rapor, sezgisel).
//   D1 Üretilmiş çıktı VARSA (Karakter/liste.json): her girdi için PNG imzası, IHDR boyutu, parça CRC'leri, png SHA-256 ve
//      "kaynak" SHA-256'sının bellekteki plandaki parçayla eşitliği (ofset+karma çapraz denetimi). Yoksa ATLANDI yazılır.
// Kullanım: node unity/tools/kaynak_esleme_denetle.mjs [--kok <depo kökü>] [--json rapor.json]
// Çıkış: 0 temiz · 1 hata · 2 yalnız uyarı.
import { readFileSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { paketDogrula } from './paket_dogrula.mjs';

const arg = (ad, v) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : v; };
const KOK = resolve(arg('--kok', join(dirname(fileURLToPath(import.meta.url)), '..', '..')));
const OYUN = join(KOK, 'oyun-son'), UNITY = join(KOK, 'unity', 'KorantKesit', 'Assets');
const sha = b => createHash('sha256').update(b).digest('hex');
const oku = f => readFileSync(join(OYUN, f));
const hata = [], uyari = [], bilgi = [];
const H = (kod, m) => hata.push(kod + ' ' + m), U = (kod, m) => uyari.push(kod + ' ' + m);

const { allBases, starterBases } = await import(pathToFileURL(join(OYUN, 'shared', 'items.js')).href);
const { MOBS } = await import(pathToFileURL(join(OYUN, 'shared', 'zones.js')).href);
const { STONES } = await import(pathToFileURL(join(OYUN, 'shared', 'items.js')).href);
const { FACTIONS } = await import(pathToFileURL(join(OYUN, 'shared', 'content.js')).href);

// ---------- E1 ----------
const kimlikler = [...allBases(), ...starterBases()];
const resAdi = id => id.replace(/:/g, '_');
const tek = new Set(kimlikler);
if (kimlikler.length !== 702 || tek.size !== 702) H('E1', `kimlik sayısı ${kimlikler.length}, tekil ${tek.size} (beklenen 702)`);
const adHarita = new Map();
for (const id of tek) {
  if (!/^[a-z0-9_:]+$/i.test(id)) H('E1', 'geçersiz kimlik ' + id);
  const k = resAdi(id).toLowerCase();
  if (adHarita.has(k)) H('E1', `Resources adı çakışması: ${adHarita.get(k)} ve ${id} → ${k}`);
  adHarita.set(k, id);
}

// ---------- Dizinler ve paketler (paket_dogrula.mjs çağrılır) ----------
const dizin = (dosya, ad) => JSON.parse(oku('js/' + dosya + '-dizin.js').toString().split('export const ' + ad + ' = ')[1].split(';')[0]);
const kit = dizin('kit', 'KIT'), r4 = dizin('rev04', 'R4').p;
const vahran = JSON.parse(oku('js/rev04.js').toString().split('const vahran = ')[1].split(';')[0]);
const paketler = [['astra', dizin('astra', 'ASTRA')], ...Object.entries(r4).map(([a, p]) => ['r4.' + a, p]), ['sunum.form', dizin('sunum', 'SUNUM').form],
  ['vahran', vahran], ['kit', { u: 'img/r4/kit.bin', h: kit.h, v: kit.parts.map(([k, ...d]) => ['kit:' + k, ...d]) }]]
  .filter(([, p], i, a) => a.findIndex(([, q]) => q.u === p.u) === i);
const parcalar = new Map(); // anahtar → {paket, bayt}
const BICIM = b => b.length >= 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'webp'
  : b.length >= 8 && b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(4) === 0x0d0a1a0a ? 'png'
  : b.length >= 4 && b[0] === 0xff && b[1] === 0xd8 ? 'jpeg' : null;
// O1: parçanın kendi içeriğinden çıkan uzunluk dizindeki uzunlukla tutmalı (komşu parçaya taşma ya da kesik).
function gorselDenetle(ad, b) {
  const t = BICIM(b);
  if (!t) return 'görsel imzası yok (ilk bayt ' + b.subarray(0, 4).toString('hex') + ')';
  if (t === 'webp') { const n = b.readUInt32LE(4) + 8; if (n !== b.length && n + 1 !== b.length) return `WebP RIFF boyu ${n} ≠ parça ${b.length}`; }
  if (t === 'png' && b.subarray(-12).toString('hex') !== '0000000049454e44ae426082') return 'PNG IEND ile bitmiyor';
  if (t === 'jpeg' && !(b[b.length - 2] === 0xff && b[b.length - 1] === 0xd9)) return 'JPEG FFD9 ile bitmiyor';
  return null;
}
let parcaSayisi = 0, karmasiz = 0;
for (const [ad, p] of paketler) {
  const yol = p.u.split('?')[0];
  let veri;
  try { veri = oku(yol); } catch { H('O1', `${ad}: paket dosyası yok ${yol}`); continue; }
  try { paketDogrula(yol, veri, p.h, p.v.map(([anahtar, ofs, len, hash]) => ({ anahtar, ofs, len, hash }))); }
  catch (e) { H('O1', `${ad}: paket_dogrula: ${e.message}`); continue; }
  if (p.n != null && p.n !== veri.length) H('O1', `${ad}: dizin n=${p.n} ≠ dosya ${veri.length} bayt`);
  const v = /[?&]v=([0-9a-f]+)/.exec(p.u)?.[1];
  if (v && !p.h.startsWith(v)) H('O1', `${ad}: adres sürüm eki ?v=${v} paket SHA öneki değil (önbellekte eski paket kalır)`);
  for (const [k, ofs, len, hash] of p.v) {
    parcaSayisi++; if (hash == null) karmasiz++;
    const b = veri.subarray(ofs, ofs + len), sorun = gorselDenetle(k, b);
    if (sorun) H('O1', `${ad} / ${k}: ${sorun}`);
    if (!parcalar.has(k)) parcalar.set(k, { paket: ad, b });
  }
}
bilgi.push(`O1 · ${paketler.length} paket, ${parcaSayisi} parça (${karmasiz} parçada parça SHA'sı yok; içerik uzunluğuyla denetlendi)`);

// ---------- E2 / E3: karakter_sahnesi önceliğiyle plan ----------
const plan = new Map(); // Resources adı (harf duyarlı) → {k, b}
const koy = (ad, k, b) => { if (plan.has(ad)) H('E2', `aynı Resources adına iki kaynak: ${ad} (${plan.get(ad).k} ve ${k})`); else plan.set(ad, { k, b }); };
for (const [k] of r4.esya.v) {
  const ad = k.slice(5).replaceAll(':', '_'), nb = 'kit:nb3_' + ad;
  koy(ad, parcalar.has(nb) ? nb : k, (parcalar.get(parcalar.has(nb) ? nb : k) || {}).b);
}
const esyaAdlari = new Set([...plan.keys()].map(x => x.toLowerCase()));
for (const [k] of kit.parts) if (/^nb3_[awj]_/.test(k) && !esyaAdlari.has(k.slice(4).toLowerCase())) koy(k.slice(4), 'kit:' + k, parcalar.get('kit:' + k).b);
const KORUNAN = [['w:staff:0', 'W046', '3726f125a51a4c20476b339372998b69c81804771828c69b03425ac463ff7981'],
  ['u:kurtcekici', 'W041', '38157e5d15f67d2403b997f25c90677a9f2f75077cf7caa824d145d1e1b04f1f'],
  ['u:bozkurtcekici', 'W042', '144610c6b5a911a4948d43fee5e9d029110434ceefd11e109f6e21f6106630fe']]; // karakter_sahnesi.mjs ile aynı
const esya2 = oku('js/esya2.js').toString().split(/\r?\n/);
for (const [id, kod, beklenen] of KORUNAN) {
  const satir = esya2.filter(x => x.startsWith('"' + id + '":'));
  if (satir.length !== 1) { H('E3', `${kod} ${id}: esya2.js'te ${satir.length} satır`); continue; }
  const b = Buffer.from(satir[0].split('"')[3], 'base64');
  if (sha(b) !== beklenen) H('E3', `${kod} ${id}: SHA-256 ${sha(b).slice(0, 12)}… ≠ ${beklenen.slice(0, 12)}…`);
  const sorun = gorselDenetle(id, b); if (sorun) H('E3', `${kod} ${id}: ${sorun}`);
  if (plan.has(resAdi(id)) || [...plan.keys()].some(a => a.toLowerCase() === resAdi(id).toLowerCase()))
    H('E3', `${kod} ${id}: REV04/NB3 aynı Resources adını üretiyor (korunan görsel gölgelenir)`);
  else plan.set(resAdi(id), { k: 'korunan:' + kod + ':' + id, b });
  if (!tek.has(id)) H('E3', `${kod} ${id}: oyun kimlikleri arasında yok`);
}
const w046 = plan.get('w_staff_0'), asa = plan.get('s_asa');
if (!tek.has('s:asa')) H('E3', 's:asa (Kahraman Asası) oyun kimlikleri arasında yok');
else if (!asa) H('E3', 's:asa için kaynak yok');
else if (w046 && w046.b && asa.b && sha(w046.b) === sha(asa.b)) H('E3', 'W046 w:staff:0 ile s:asa aynı görsel baytları (ayrı kimlik olmalı)');

// Çalışma zamanı adları ile plan (harf duyarlı)
const planKucuk = new Map([...plan.keys()].map(a => [a.toLowerCase(), a]));
let tamEslesen = 0;
for (const id of tek) {
  const ad = resAdi(id);
  if (plan.has(ad)) { tamEslesen++; if (!plan.get(ad).b) H('E2', `${id}: kaynak parça bulunamadı (${plan.get(ad).k})`); }
  else if (planKucuk.has(ad.toLowerCase())) U('E2', `${id}: Resources adı yalnız harf duyarsız eşleşiyor (${planKucuk.get(ad.toLowerCase())}); dosya sistemine göre değişir`);
  else H('E2', `${id}: simge kaynağı yok (KorantEsya/${ad})`);
}
const artik = [...plan.keys()].filter(a => !adHarita.has(a.toLowerCase()));
for (const a of artik) U('E2', `hiçbir kimliğin istemediği simge kaynağı: KorantEsya/${a} (${plan.get(a).k})`);
bilgi.push(`E2 · ${plan.size} plan girdisi, ${tamEslesen}/${tek.size} kimlik harf duyarlı eşleşti, ${artik.length} artık`);

// ---------- K1 ----------
let essiz = 0;
for (const [mid, m] of Object.entries(MOBS)) for (const u of m.uniques || []) { essiz++; if (!tek.has(u)) H('K1', `${mid} eşsiz ganimeti ${u} 702 kimlikte yok (simgesiz)`); }
const sefer = new Set(Object.keys(MOBS));
for (const h of Object.keys(FACTIONS)) sefer.add('anit_' + h);
['stone0', 'stone1', 'stone2', 'seal', 'gear'].forEach(x => sefer.add(x)); // karakter_sahnesi.mjs seferSimgeleri + gear
for (let d = 0; d < STONES.length; d++) if (!sefer.has('stone' + d)) H('K1', `STONES[${d}] için KorantSefer/stone${d} üretilmiyor`);
const csDosyalari = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? csDosyalari(join(d, e.name)) : e.name.endsWith('.cs') ? [join(d, e.name)] : []);
const kaynakCs = csDosyalari(join(UNITY, 'Scripts')).map(y => [relative(KOK, y), readFileSync(y, 'utf8')]);
for (const [y, k] of kaynakCs) {
  for (const m of k.matchAll(/ZaferDoku\s*=\s*\{([^}]*)\}/g)) for (const s of m[1].matchAll(/"([^"]+)"/g)) if (!sefer.has(s[1])) H('K1', `${y}: ZaferDoku "${s[1]}" KorantSefer'de üretilmiyor`);
  for (const m of k.matchAll(/'KorantSefer\/'\+x\.id/g)) bilgi.push(`K1 · ${y}: KorantSefer/x.id alanı stone0..${STONES.length - 1}, seal, gear`);
  for (const m of k.matchAll(/Resources\.Load<(\w+)>\("([^"]+)"\)/g)) bilgi.push(`K2 · sabit yol ${m[2]} (${m[1]}) · ${y}`);
}
bilgi.push(`K1 · ${essiz} eşsiz ganimet başvurusu, ${sefer.size} KorantSefer adı`);

// ---------- K2: Resources.Load boş dönüş koruması (rapor) ----------
for (const [y, k] of kaynakCs) {
  const satirlar = k.split('\n');
  satirlar.forEach((s, i) => {
    if (!/Resources\.Load</.test(s) || /^\s*\/\//.test(s)) return;
    const pencere = satirlar.slice(i, i + 4).join(' ');
    const korumali = /DokuAta\(|\?\?|!=\s*null|==\s*null|\?\.|if\s*\(\s*!?[\w.]+\s*\)|\?\s*[\w.]+\s*:/.test(pencere);
    if (!korumali) U('K2', `${y}:${i + 1} Resources.Load sonucu boş dönüşe karşı görünür korumasız: ${s.trim().slice(0, 110)}`);
  });
}

// ---------- D1: üretilmiş çıktı (varsa) ----------
const listeYolu = join(UNITY, '_Korant', 'Karakter', 'liste.json');
if (!existsSync(listeYolu)) bilgi.push('D1 · ATLANDI: Assets/_Korant/Karakter/ üretilmemiş (.gitignore; karakter_sahnesi.mjs üretir). Kaynak planı bellekte denetlendi.');
else {
  const crcTablo = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = b => { let c = 0xffffffff; for (const x of b) c = crcTablo[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const liste = JSON.parse(readFileSync(listeYolu, 'utf8'));
  let denetlenen = 0;
  for (const g of liste) {
    const f = join(dirname(listeYolu), g.ad + '.png');
    if (!existsSync(f)) { H('D1', `${g.ad}.png yok`); continue; }
    const b = readFileSync(f); denetlenen++;
    if (BICIM(b) !== 'png') { H('D1', `${g.ad}.png PNG değil`); continue; }
    for (let o = 8; o < b.length;) {
      const n = b.readUInt32BE(o); if (o + 12 + n > b.length) { H('D1', `${g.ad}.png parça taşıyor (ofset ${o})`); break; }
      if (crc(b.subarray(o + 4, o + 8 + n)) !== b.readUInt32BE(o + 8 + n)) H('D1', `${g.ad}.png ${b.toString('latin1', o + 4, o + 8)} CRC bozuk`);
      o += 12 + n;
    }
    if (b.readUInt32BE(16) !== g.en || b.readUInt32BE(20) !== g.boy) H('D1', `${g.ad}.png boyut ${b.readUInt32BE(16)}×${b.readUInt32BE(20)} ≠ liste ${g.en}×${g.boy}`);
    if (sha(b) !== g.png) H('D1', `${g.ad}.png SHA-256 liste.json ile tutmuyor`);
    const ad = g.ad.startsWith('Resources/KorantEsya/') ? g.ad.slice(21) : null;
    if (ad && plan.has(ad) && plan.get(ad).b && sha(plan.get(ad).b) !== g.kaynak) H('D1', `${g.ad}: liste "kaynak" SHA'sı bugünkü paketteki ${plan.get(ad).k} parçası değil (eski çıktı ya da kayık ofset)`);
    if (ad && plan.has(ad) && plan.get(ad).k !== g.k) H('D1', `${g.ad}: liste kaynağı ${g.k}, plan ${plan.get(ad).k}`);
  }
  const listeEsya = new Set(liste.filter(g => g.ad.startsWith('Resources/KorantEsya/')).map(g => g.ad.slice(21)));
  for (const a of plan.keys()) if (!listeEsya.has(a)) H('D1', `KorantEsya/${a} üretilmiş listede yok`);
  bilgi.push(`D1 · ${denetlenen}/${liste.length} üretilmiş PNG denetlendi`);
}

const ozet = { kok: KOK, kimlik: tek.size, plan: plan.size, paket: paketler.length, parca: parcaSayisi, hata: hata.length, uyari: uyari.length };
if (arg('--json')) writeFileSync(arg('--json'), JSON.stringify({ ozet, hata, uyari, bilgi }, null, 1) + '\n');
for (const b of bilgi.filter(x => !x.startsWith('K2 · sabit'))) console.log('BİLGİ ' + b);
for (const h of hata.slice(0, 60)) console.log('HATA ' + h);
for (const u of uyari.slice(0, 60)) console.log('UYARI ' + u);
console.log(`Sonuç: ${hata.length} hata, ${uyari.length} uyarı · 702 kimlik, ${plan.size} plan, ${paketler.length} paket, ${parcaSayisi} parça`);
process.exit(hata.length ? 1 : uyari.length ? 2 : 0);
