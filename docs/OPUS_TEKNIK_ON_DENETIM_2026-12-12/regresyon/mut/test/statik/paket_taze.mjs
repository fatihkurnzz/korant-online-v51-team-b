// Paket tazeliği (docs/fable/PERFORMANS.md): yayındaki paketler (js/pk-*.js, css/pk-*.css, index.html) kaynaklardan üretilmiş SON hâl mi?
// esbuild GEREKTİRMEZ. Denetimler:
//   1) kaynak karması: tools/paket/durum.json'daki girdilerin (paketlenen modüller, stiller, kaynak.html, sürümlü veri dosyaları,
//      derleme betikleri) şimdiki içeriğinin özeti = derleme anındaki özet. Bir kaynak değişip paket yeniden üretilmediyse KALIR.
//   2) çıktı karması: her paket dosyası ve index.html derleme anındaki sha256'sıyla aynı (elle düzenlenmemiş); pk-<ad>-<karma> adı
//      içeriğin karmasıyla uyumlu; durum.json'da olmayan artık pk-* dosyası yok.
//   3) sürümlü dış dosyalar: index/paket içinde geçen ?v=<karma> değerleri dosyanın şimdiki içeriğiyle aynı.
//   4) index.html, kaynak.html'den üretilebilir biçimde (stil bölgesi ve giriş modülü yerinde; DD_LOCAL satırı korunmuş).
// Kullanım: node test/statik/paket_taze.mjs [oyun-son]   (çıkış 0 = taze). Bayatsa: NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ARAC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../tools/paket');
const { durumOku, kaynakKarmasi, sha, kisa, stilBolgesi, girisModulleri } = await import(path.join(ARAC, 'ortak.mjs'));
const KOK = path.resolve(process.argv[2] || 'oyun-son');
const hata = [], bilgi = {};
const D = durumOku();
if (!D) { console.log(JSON.stringify({ gecti: false, hata: ['tools/paket/durum.json yok: paket hiç üretilmemiş'] })); process.exit(1); }
// 1) kaynak karması
const simdi = kaynakKarmasi(KOK, D.girdiler);
bilgi.girdi = D.girdiler.length; bilgi.kaynak_karmasi = simdi.slice(0, 16);
if (simdi !== D.kaynak_karmasi) {
  // hangi girdi değişti? (durum.json girdi başına özet tutmaz; yalnız karmaya giren yolları listeleriz, yoksa söyleriz)
  const yok = D.girdiler.filter(g => !fs.existsSync(path.join(KOK, g)));
  hata.push(`PAKET BAYAT: kaynaklar derlemeden sonra değişmiş (kaynak karması ${simdi.slice(0, 12)} ≠ ${D.kaynak_karmasi.slice(0, 12)})${yok.length ? '; silinen girdiler: ' + yok.join(', ') : ''}. Çalıştır: NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs`);
}
// 2) çıktılar
for (const [r, h] of Object.entries(D.ciktilar)) {
  const p = path.join(KOK, r); if (!fs.existsSync(p)) { hata.push(`çıktı yok: ${r}`); continue; }
  const b = fs.readFileSync(p); if (sha(b) !== h) hata.push(`çıktı derlemeden sonra değişmiş (elle düzenleme?): ${r}`);
  const m = /pk-[a-z]+-([0-9a-f]{10})\.(js|css)$/.exec(r); if (m && kisa(b) !== m[1]) hata.push(`ad karması içerikle uyuşmuyor: ${r}`);
}
for (const d of ['js', 'css']) for (const f of fs.readdirSync(path.join(KOK, d))) if (/^pk-/.test(f) && !D.ciktilar[`${d}/${f}`]) hata.push(`artık paket dosyası (durum.json'da yok): ${d}/${f}`);
// 2. tur: ikili görseller (img/ik/, paketle.mjs "İkili görseller") — artık dosya yok; her biri durum.json'daki karmayla aynı (yukarıda)
{ const gez = d => fs.existsSync(path.join(KOK, d)) ? fs.readdirSync(path.join(KOK, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? gez(`${d}/${e.name}`) : [`${d}/${e.name}`]) : [];
  const ik = gez('img/ik'); bilgi.ikili_dosya = ik.length; for (const r of ik) if (!D.ciktilar[r]) hata.push(`artık ikili görsel (durum.json'da yok): ${r}`);
  for (const f of fs.readdirSync(path.join(KOK, 'js'))) if (/^b2d-(sancak|ocak)-(y|k-[a-z-]+)\.js$/.test(f) && !D.ciktilar[`js/${f}`]) hata.push(`artık b2d parçası (durum.json'da yok): js/${f}`); }
// 3) ?v= sürümleri
const index = fs.readFileSync(path.join(KOK, 'index.html'), 'utf8');
let surum = 0;
for (const r of [...Object.keys(D.ciktilar).filter(x => /\.js$/.test(x)), 'index.html']) {
  const s = fs.readFileSync(path.join(KOK, r), 'utf8');
  for (const m of s.matchAll(/["'(]((?:\.\.?\/|js\/|vendor\/|shared\/|img\/)[\w./-]+)\?v=([0-9a-f]{10})["')]/g)) { surum++;
    let y = m[1]; const taban = r === 'index.html' || y.startsWith('img/') ? '' : path.posix.dirname(r); y = path.posix.normalize(path.posix.join(taban, y)); // img/ik: sayfaya göre
    const p = path.join(KOK, y); if (!fs.existsSync(p)) { hata.push(`${r}: ?v= hedefi yok: ${y}`); continue; }
    if (kisa(fs.readFileSync(p)) !== m[2]) hata.push(`${r}: ${y}?v=${m[2]} bayat (dosya değişmiş)`); } }
bilgi.surumlu_basvuru = surum;
// 4) index.html biçimi
try { stilBolgesi(fs.readFileSync(path.join(KOK, 'kaynak.html'), 'utf8')); girisModulleri(fs.readFileSync(path.join(KOK, 'kaynak.html'), 'utf8')); } catch (e) { hata.push('kaynak.html: ' + e.message); }
for (const [ad, r] of Object.entries(D.paketler)) if (ad !== 'oyun' && ad !== 'gorsel' && !index.includes(`"${r}"`)) hata.push(`index.html ${ad} paketine bağlanmıyor: ${r}`);
if (!index.includes(JSON.stringify(D.paketler.oyun))) hata.push('index.html DD_PAKET.oyun paketi göstermiyor');
if (!index.includes('window.DD_LOCAL = true;')) hata.push('index.html: "window.DD_LOCAL = true;" satırı yok (sunucu kipi bunu değiştirir)');
if (/<script type="module">\s*import '\.\/js\/main\.js'/.test(index)) hata.push('index.html kaynak modülleri yüklüyor (paketli değil)');
bilgi.paketler = D.paketler;
console.log(JSON.stringify({ gecti: hata.length === 0, ...bilgi, hata }, null, 1));
process.exit(hata.length ? 1 : 0);
