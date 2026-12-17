// Yapıt (Claude Artifact) derlemesi üreticisi — docs/fable/YAPIT_DERLEMESI.md.
// Kullanım: node tools/yapit/uret.mjs [oyun-son] [çıktı=yapit_cikti]
// Girdi: ana yayın kümesi (tools/paket/yayin.mjs = oyun-son − _tasarim − kaynak_yalniz; paketler taze olmalı: test/statik/paket_taze.mjs).
// Çıktı (git'e girmez, .gitignore): yapit_cikti/ = index.html (ortam betiği satır içi gömülü) + göreli dosyalar + MANIFEST_SHA256.json;
//   kimlik.json yalnız yerel işaretçidir (yayımlanmaz, manifestte yok; aynı kimlik MANIFEST_SHA256.json içinde). 08.12: yayın kümesi 498'e
//   çıkınca yapıt 513 dosyaya ulaştı (> 511); ortam betiği index.html'e gömüldü ve kimlik.json yayından çıkarıldı (−2 dosya).
// Ana yayından farklar (YALNIZ çıktıda; oyun-son'a dokunulmaz, bayt bayt aynı kalır):
//   1) index.html: servis çalışanı kayıt bloğu çıkar; <head> başına yapit/ortam.js (derleme sabiti, güvenli depo, kimlik, panel);
//      import haritasındaki data:text/javascript köprü modülleri js/yk/<ad>.js dosyalarına (script-src data: izni gerekmesin).
//   2) sw.js çıkarılır.
//   3) Metin dosyalarındaki (html/js/css/json) kaynak URL'si sürüm sorguları `?v=<10 onaltılı>` atılır (yapıt query string'e güvenmez).
//   İkili varlıklar (görsel/ses/model) yeniden kodlanmaz: aynı bayt kopyalanır.
// Çıktı yeniden üretilebilir: aynı kaynak (aynı commit, aynı dosyalar) → bayt bayt aynı çıktı (tarih/saat gömülmez).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { yayinDosyalari } from '../../test/statik/referans.mjs';
import * as VERI from './ozellikler.mjs';
import { belgeGuncelle } from './belge.mjs';

const ARAC = path.dirname(fileURLToPath(import.meta.url)), DEPO = path.resolve(ARAC, '../..');
const KOK = path.resolve(process.argv[2] || path.join(DEPO, 'oyun-son'));
const CIK = path.resolve(process.argv[3] || path.join(DEPO, 'yapit_cikti'));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const hata = m => { console.error('YAPIT ÜRETİMİ DURDU: ' + m); process.exit(1); };

// 0) Paketler kaynağın son hâli mi (bayat paketten yapıt üretilmez)
try { execFileSync(process.execPath, [path.join(DEPO, 'test/statik/paket_taze.mjs'), KOK], { stdio: 'pipe' }); }
catch (e) { hata('paketler bayat (node test/statik/paket_taze.mjs): önce NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs\n' + String(e.stdout || '').slice(0, 600)); }

// 1) Yayın kümesi ve kaynak kimliği
const DISARIDA = new Set(['sw.js']); // yapıtta yok (servis çalışanı reddedilir)
const liste = yayinDosyalari(KOK);
for (const r of liste) if (/^sunucu\//.test(r) || r.startsWith('_tasarim/')) hata('yayın kümesinde sunucu/_tasarim dosyası: ' + r);
const kaynakSatir = liste.map(r => r + '\0' + sha(fs.readFileSync(path.join(KOK, r)))).join('\n');
const kaynakSha = sha(kaynakSatir);
const git = a => { try { return execFileSync('git', a, { cwd: DEPO, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
// Derlemeyi belirleyen son commit: yapıtın girdilerine (oyun-son, tools/yapit, tools/paket, test/statik) dokunan son commit — yalnız belge
// commit'leri derleme kimliğini (ve çıktıyı) değiştirmez.
const commitTam = git(['log', '-1', '--format=%H', '--', 'oyun-son', 'tools/yapit', 'tools/paket', 'test/statik']) || git(['rev-parse', 'HEAD']) || 'git-yok';
const kirli = !!git(['status', '--porcelain', '--', 'oyun-son', 'tools/yapit', 'tools/paket', 'test/statik']);
const battle = fs.readFileSync(path.join(KOK, 'shared/battle.js'), 'utf8'); const motor = (battle.match(/export const ENGINE_V = (\d+)/) || [])[1] || '?';
const kimlik = {
  tur: 'Yapıt derlemesi', surum: `V51 · motor ${motor}`, commit: commitTam.slice(0, 7) + (kirli ? '+değişik' : ''), commit_tam: commitTam + (kirli ? ' (işlenmemiş değişiklik var)' : ''),
  kaynak_sha256: kaynakSha, kaynak_kisa: kaynakSha.slice(0, 12), kaynak_dosya: liste.length,
};

// 2) Çıktı dizinini temizle (yalnız kendi çıktımız: kimlik.json işaretçisi ya da boş dizin)
if (fs.existsSync(CIK)) {
  const ici = fs.readdirSync(CIK);
  if (ici.length && !ici.includes('kimlik.json')) hata(`${CIK} boş değil ve bir yapıt çıktısı değil (kimlik.json yok); silmiyorum.`);
  fs.rmSync(CIK, { recursive: true, force: true });
}
fs.mkdirSync(CIK, { recursive: true });

const METIN = /\.(html|js|mjs|css|json)$/i;
const SURUM_SORGU = /\?v=[0-9a-f]{10}(?![0-9a-f])/g;
// Çalışma anında kurulan sürüm sorgusu (rev04 kit: 'img/r4/kit.bin?v='+KIT.h.slice(0,10)) → sorgusuz literal.
const DINAMIK_SORGU = /\?v=(["'])\s*\+\s*[\w$.]+\.h\.slice\(\s*0\s*,\s*10\s*\)/g;
const yaz = (r, b) => { const d = path.join(CIK, r); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, b); };
const say = { kopya: 0, sorgu_atilan_dosya: 0, sorgu_atilan: 0 };

// 3) index.html dönüşümü
let html = fs.readFileSync(path.join(KOK, 'index.html'), 'utf8');
const swBas = html.indexOf('// Servis çalışanı (sw.js)');
if (swBas < 0) hata('index.html: servis çalışanı bloğu bulunamadı (paketle.mjs/kaynak.html değişti mi?)');
const scrBas = html.lastIndexOf('<script>', swBas), scrSon = html.indexOf('</script>', swBas) + '</script>'.length;
if (scrBas < 0 || scrSon < swBas) hata('index.html: servis çalışanı betik sınırları bulunamadı');
html = html.slice(0, scrBas) + '<!-- Yapıt derlemesi: servis çalışanı kaydı çıkarıldı (Artifact ortamı reddeder; tools/yapit/uret.mjs) -->' + html.slice(scrSon);
if (/serviceWorker|sw\.js/.test(html)) hata('index.html: servis çalışanı izi kaldı');
// import haritası: data: köprü modülleri → js/yk/<ad>.js
const imBas = html.indexOf('<script type="importmap">'), imSon = html.indexOf('</script>', imBas);
if (imBas < 0) hata('index.html: import haritası yok');
const im = JSON.parse(html.slice(imBas + '<script type="importmap">'.length, imSon));
const kopru = [];
for (const [k, v] of Object.entries(im.imports)) {
  if (!v.startsWith('data:')) continue;
  const m = v.match(/^data:text\/javascript,(.*)$/s); if (!m) hata('beklenmeyen data: biçimi: ' + k);
  const ad = 'js/yk/' + k.replace(/^\.\//, '').replace(/[^A-Za-z0-9.]+/g, '_');
  const icerik = '// Yapıt derlemesi: ana yayının import haritasındaki data: köprü modülünün dosya hâli (içerik aynı; tools/yapit/uret.mjs)\n' + decodeURIComponent(m[1]) + '\n';
  yaz(ad, icerik); kopru.push({ anahtar: k, dosya: ad }); im.imports[k] = './' + ad;
}
html = html.slice(0, imBas) + '<script type="importmap">' + JSON.stringify(im) + html.slice(imSon);
if (html.includes('data:text/javascript')) hata('index.html: data: modül kaldı');
// Yapıt arama açıklaması (platform kuralı: <title>'dan hemen sonra; ana yayına girmez)
const ARAMA = '<meta name="claude:search" content="Korant Online, telefonda yatay oynanan Türkçe bir fantastik rol yapma oyunudur. Oyuncu Kragmir orkları ya da Elentha insanlarından birini seçer, sıra tabanlı savaşlarda kahramanını geliştirir, Örs’te eşya güçlendirir ve başkentte görev alır. Boyalı sahneler ve koyu, altın tonlu arayüzle mobil RPG’lere benzer.">';
{ const t = html.indexOf('</title>'); if (t < 0) hata('index.html: <title> yok'); if (!html.includes('name="claude:search"')) html = html.slice(0, t + 8) + ARAMA + html.slice(t + 8); }
// ortam betiği: ilk <meta charset> sonrasına (bütün satır içi betiklerden ve modüllerden önce)
const ms = html.indexOf('<meta charset'); const msSon = html.indexOf('>', ms) + 1;
if (ms < 0 || ms > 400) hata('index.html: başta <meta charset> yok');
const ORTAM_YER = '<script data-yapit="ortam">/*__YAPIT_ORTAM__*/</script>';
html = html.slice(0, msSon) + ORTAM_YER + html.slice(msSon);

// 4) Dosyaları yaz
const islenen = new Map([['index.html', html]]);
for (const r of liste) {
  if (DISARIDA.has(r)) continue;
  let b = islenen.has(r) ? Buffer.from(islenen.get(r)) : fs.readFileSync(path.join(KOK, r));
  if (METIN.test(r)) {
    const s = b.toString('utf8'); const n = (s.match(SURUM_SORGU) || []).length + (s.match(DINAMIK_SORGU) || []).length;
    if (n) { b = Buffer.from(s.replace(SURUM_SORGU, '').replace(DINAMIK_SORGU, '$1')); say.sorgu_atilan_dosya++; say.sorgu_atilan += n; }
  }
  yaz(r, b); say.kopya++;
}
// js/yk köprüleri de sorgusuz olmalı
for (const k of kopru) { const s = fs.readFileSync(path.join(CIK, k.dosya), 'utf8'); if (SURUM_SORGU.test(s)) yaz(k.dosya, s.replace(SURUM_SORGU, '')); }

// 5) Ortam betiği (veri gömülü)
const veri = { kimlik, sinif: VERI.SINIF, ozellikler: VERI.OZELLIKLER, pencere_notlari: VERI.PENCERE_NOTLARI, haric: VERI.HARIC, farklar: VERI.FARKLAR, farklar_en: VERI.FARKLAR_EN || null };
const ortamKaynak = fs.readFileSync(path.join(ARAC, 'ortam.js'), 'utf8');
if (!ortamKaynak.includes('/*__YAPIT_VERI__*/ null')) hata('ortam.js yer tutucusu yok');
const ortamMetin = ortamKaynak.replace('/*__YAPIT_VERI__*/ null', JSON.stringify(veri).replace(/</g, '\\u003c'));
if (/<\/script/i.test(ortamMetin)) hata('ortam betiği satır içine gömülemez (</script> içeriyor)');
{ const ih = fs.readFileSync(path.join(CIK, 'index.html'), 'utf8'); if (ih.split(ORTAM_YER).length !== 2) hata('index.html ortam yer tutucusu bulunamadı');
  yaz('index.html', ih.replace(ORTAM_YER, () => '<script data-yapit="ortam">' + ortamMetin + '</script>')); }

// 5b) Uzantı/biçim uyarlaması (H-4; manifestten ÖNCE): Yapıt sunucusu .m4a/.bin sunmaz; herkese açık paylaşım incelemesi yalnız
//     JPEG/PNG/GIF/WebP görsel, MP4/WebM video ve MP3/WAV ses kabul eder (09.12.2026: AAC'li .mp4 ses ve .ogg incelenemedi).
//     Ses: her taban için TEK .mp3 (varsa özgün .mp3 aynen; yoksa .m4a/.ogg'den ffmpeg ile, 128 kb/s, bitexact) — .ogg/.m4a kopyaları
//     yapıta girmez; kaynak dosyalar değişmez. Görsel/efekt paketleri (*.bin, WebP baytları art arda; ilk bayt RIFF…WEBP) → *.webp,
//     içerik bayt bayt aynı. Metin dosyalarında ".ogg"/".m4a"/".mp4" ses uzantı dizgeleri ".mp3", ".bin" → ".webp".
//     YAPIT_UZANTI=0 ile kapatılır (yalnız yerel karşılaştırma için).
const uz = { ses_mp3: 0, ses_atilan: 0, bin: 0, metin: 0 };
if (process.env.YAPIT_UZANTI !== '0') {
  const hepsi = []; const gez2 = d => { for (const e of fs.readdirSync(path.join(CIK, d), { withFileTypes: true })) { const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) gez2(r); else hepsi.push(r); } }; gez2('');
  const kok = {}; for (const r of hepsi) { const m = /^(audio\/.+)\.(mp3|ogg|m4a)$/.exec(r); if (m) (kok[m[1]] ||= {})[m[2]] = r; }
  for (const [k, v] of Object.entries(kok).sort()) {
    if (!v.mp3) { const kay = path.join(CIK, v.ogg || v.m4a), hed = path.join(CIK, k + '.mp3');
      const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', kay, '-map', '0:a:0', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'libmp3lame', '-b:a', '128k', hed], { stdio: ['ignore', 'inherit', 'inherit'] });
      if (r.status !== 0 || !fs.existsSync(hed)) hata('ffmpeg mp3 dönüşümü başarısız: ' + k); uz.ses_mp3++; }
    for (const u of ['ogg', 'm4a']) if (v[u]) { fs.unlinkSync(path.join(CIK, v[u])); uz.ses_atilan++; }
  }
  for (const r of hepsi) { if (!/\.bin$/.test(r)) continue; const d = path.join(CIK, r), b = fs.readFileSync(d);
    if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') hata('WebP ile başlamayan ikili paket: ' + r);
    const y = d.replace(/\.bin$/, '.webp'); if (fs.existsSync(y)) hata('ad çakışması: ' + y); fs.renameSync(d, y); uz.bin++; }
  for (const r of hepsi) { if (!/\.(js|html|css|json)$/.test(r) || /^parti_\d+\.json$/.test(r) || !fs.existsSync(path.join(CIK, r))) continue; const d = path.join(CIK, r), a = fs.readFileSync(d, 'utf8');
    const b = a.replace(/(["'`])\.(ogg|m4a|mp4)\1/g, '$1.mp3$1').replace(/(audio\/[^"'`\s]*?)\.(ogg|m4a)\b/g, '$1.mp3').replace(/\.m4a\b/g, '.mp3').replace(/\.bin(?=["'`?\\)])/g, '.webp');
    if (a !== b) { fs.writeFileSync(d, b); uz.metin++; } }
}

// 5c) CSS görsel taşıyıcıları (V7 §7; YALNIZ yapıt çıktısı): ana yayın 630+ dosyayla platformun 511 sürüm sınırını aşar. Yalnız CSS
//     url() ile başvurulan küçük arayüz görselleri (img/ortak, img/muhur) bayt bayt aynı biçimde birkaç taşıyıcı dosyada art arda
//     yazılır (yapit/t-<tür>-NN.<png|webp>); CSS'teki url(...) → var(--ykp-N). Ortam betiği taşıyıcıları açılışta (eşzamansız) indirir,
//     her girdiyi aynı MIME ile Blob URL'ye çevirir ve :root'a --ykp-N:url(blob:…) yazar. Yeniden kodlama/kırpma yok; eşleme
//     (kaynak yolu → taşıyıcı → başlangıç/boyut → sha256) ortam verisine ve kimlik.json'a yazılır, dogrula.mjs geri okuyup denetler.
//     Başka bir metin türünde (JS/HTML) ya da url() dışında anılan dosya taşınmaz (ayrı dosya kalır). YAPIT_TASIYICI=0 kapatır.
const TAS_DIZIN = ['img/ortak/', 'img/muhur/', 'img/p35/'], TAS_SINIR = 4 * 1048576;
const tasiyici = { dosyalar: [], girdiler: {} };
if (process.env.YAPIT_TASIYICI !== '0') {
  const hepsi = []; const gez3 = d => { for (const e of fs.readdirSync(path.join(CIK, d), { withFileTypes: true })) { const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) gez3(r); else hepsi.push(r); } }; gez3('');
  const metinler = hepsi.filter(r => /\.(html|js|mjs|css|json)$/.test(r) && r !== 'MANIFEST_SHA256.json' && !/^parti_\d+\.json$/.test(r));
  const icerik = Object.fromEntries(metinler.map(r => [r, fs.readFileSync(path.join(CIK, r), 'utf8')]));
  const URLRE = /url\(\s*(["']?)((?:\.\.\/)*)((?:img\/(?:ortak|muhur|p35))\/[^"')\s?#]+)\1\s*\)/g;
  const adaylar = hepsi.filter(r => TAS_DIZIN.some(d => r.startsWith(d)) && /\.(png|webp)$/.test(r)).sort();
  const cssSay = {}, topSay = {};
  for (const [r, s] of Object.entries(icerik)) {
    for (const a of adaylar) { let i = -1, n = 0; while ((i = s.indexOf(a, i + 1)) >= 0) n++; if (n) topSay[a] = (topSay[a] || 0) + n; }
    if (r.endsWith('.css')) for (const m of s.matchAll(URLRE)) cssSay[m[3]] = (cssSay[m[3]] || 0) + 1;
  }
  const secilen = adaylar.filter(a => cssSay[a] && cssSay[a] === topSay[a]);
  const disarida = adaylar.filter(a => !secilen.includes(a));
  // Taşıyıcılara dağıt (tür başına, sıra belirlenimci, ~4 MiB)
  const tur = r => r.endsWith('.png') ? 'png' : 'webp';
  const grup = { png: [], webp: [] }; for (const r of secilen) grup[tur(r)].push(r);
  let id = 0;
  for (const [t, L] of Object.entries(grup)) {
    let cur = null, no = 0;
    for (const r of L) {
      const b = fs.readFileSync(path.join(CIK, r));
      if (!cur || (cur.bayt + b.length > TAS_SINIR && cur.parca.length)) { no++; cur = { dosya: `yapit/t-${t}-${String(no).padStart(2, '0')}.${t}`, parca: [], bayt: 0 }; tasiyici.dosyalar.push(cur); }
      tasiyici.girdiler[r] = { v: 'ykp-' + (++id), t: tasiyici.dosyalar.length - 1, o: cur.bayt, n: b.length, m: t === 'png' ? 'image/png' : 'image/webp', s: sha(b) };
      cur.parca.push(b); cur.bayt += b.length;
    }
  }
  t5cKontrol(tasiyici);
  for (const d of tasiyici.dosyalar) { yaz(d.dosya, Buffer.concat(d.parca)); delete d.parca; }
  for (const [r, s] of Object.entries(icerik)) {
    if (!r.endsWith('.css')) continue;
    const y = s.replace(URLRE, (tam, q, ust, yol) => tasiyici.girdiler[yol] ? `var(--${tasiyici.girdiler[yol].v})` : tam);
    if (y !== s) fs.writeFileSync(path.join(CIK, r), y);
  }
  for (const r of secilen) fs.unlinkSync(path.join(CIK, r));
  // Artık hiçbir metin taşınan bir dosyayı adıyla anmamalı
  for (const r of metinler) { const s = fs.readFileSync(path.join(CIK, r), 'utf8'); for (const a of secilen) if (s.includes(a)) hata(`taşınan görsel hâlâ anılıyor: ${a} (${r})`); }
  tasiyici.ozet = { tasinan: secilen.length, tasiyici: tasiyici.dosyalar.length, ayri_kalan: disarida };
}
function t5cKontrol(T) { for (const [r, g] of Object.entries(T.girdiler)) if (!(g.n > 0) || g.o < 0) hata('taşıyıcı girdisi bozuk: ' + r); return true; }
{ const ih = fs.readFileSync(path.join(CIK, 'index.html'), 'utf8'); const YER = '"__YAPIT_TASIYICI__"';
  if (ih.split(YER).length !== 2) hata('ortam betiğinde taşıyıcı yer tutucusu yok');
  const tv = JSON.stringify({ dosyalar: tasiyici.dosyalar.map(d => d.dosya), girdiler: Object.fromEntries(Object.values(tasiyici.girdiler).map(g => [g.v, [g.t, g.o, g.n, g.m]])) });
  yaz('index.html', ih.replace(YER, () => tv)); }

// 6) Kimlik + manifest (manifest kendisini içermez; kimlik.json yerel işaretçidir, manifestte ve yayında yok)
yaz('kimlik.json', JSON.stringify({ ...kimlik, uretici: 'tools/yapit/uret.mjs', kaynak_kume: 'tools/paket/yayin.mjs liste (sw.js hariç)', kopru_moduller: kopru, sorgu: say, uzanti_uyarlama: uz, tasiyici: { ozet: tasiyici.ozet || null, dosyalar: tasiyici.dosyalar.map(d => ({ dosya: d.dosya, bayt: d.bayt })), girdiler: tasiyici.girdiler } }, null, 1) + '\n');
const tum = []; const gez = d => { for (const e of fs.readdirSync(path.join(CIK, d), { withFileTypes: true })) { const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) gez(r); else tum.push(r); } };
gez(''); tum.sort();
const dosyalar = {}; let bayt = 0;
for (const r of tum) { if (r === 'MANIFEST_SHA256.json' || r === 'kimlik.json' || /^parti_\d+\.json$/.test(r)) continue; const b = fs.readFileSync(path.join(CIK, r)); dosyalar[r] = { sha256: sha(b), boyut: b.length }; bayt += b.length; }
const n = Object.keys(dosyalar).length + 1; // + manifestin kendisi
const manifest = { aciklama: 'Korant Online yapıt derlemesi: yol → sha256, boyut. Bu dosyanın kendisi listede yok; özeti oyun içi "Bu derleme hakkında" panelinde tarayıcıda hesaplanır.', kimlik, toplam: { dosya: n, bayt_manifest_haric: bayt }, dosyalar };
yaz('MANIFEST_SHA256.json', JSON.stringify(manifest, null, 1) + '\n');
const manB = fs.readFileSync(path.join(CIK, 'MANIFEST_SHA256.json'));
const ozet = { cikti: CIK, dosya: n, bayt: bayt + manB.length, MiB: +((bayt + manB.length) / 1048576).toFixed(2), en_buyuk: Object.entries(dosyalar).sort((a, b) => b[1].boyut - a[1].boyut).slice(0, 5).map(([r, d]) => [r, +(d.boyut / 1048576).toFixed(2)]),
  manifest_sha256: sha(manB), kimlik, kopru: kopru.length, ...say, tasiyici: tasiyici.ozet || null };
ozet.belge = belgeGuncelle(path.join(DEPO, 'docs/fable/YAPIT_DERLEMESI.md')) ? 'docs/fable/YAPIT_DERLEMESI.md tabloları güncellendi' : 'belge işaretleri yok (atlandı)';
console.log(JSON.stringify(ozet, null, 1));
