// Yapıt çıktısının doğrulaması. docs/fable/YAPIT_DERLEMESI.md "Doğrulama".
// Kullanım: node tools/yapit/dogrula.mjs [yapit_cikti] [--tarayici] [--hizli]
//   Statik (her zaman, ~10 sn): manifest ↔ dosyalar (sha256, boyut), dosya sayısı ≤ 511, dosya ≤ 32 MiB, partiler (≤250 dosya, ≤60 MiB,
//   index.html ilk partide, her dosya tam bir partide), index.html (ortam betiği modüllerden önce, servis çalışanı yok, data: modül yok,
//   import haritası hedefleri var), sürüm sorgusu (?v=) yok, kök-mutlak varlık yolu yok, dış ana makine adresi yok (izinli: SVG xmlns,
//   lisans yorumları), çalışma zamanı başvuru taraması (test/statik/referans.mjs: eksik başvuru yok, bilinçli istisna: Mini Dizi videoları),
//   gizli bilgi taraması (anahtar/parola/jeton/e-posta/kişisel yol/iç adres; sunucu/ dosyası yok), yeniden üretilebilirlik (ikinci üretim
//   geçici dizine, manifest aynı mı; --hizli atlar).
//   --tarayici: tools/yapit/sandbox_sun.mjs'i açar ve tools/yapit/sandbox_test.js'i iki halk × üç boyut + depo kapalı varyantla koşturur
//   (Playwright: NODE_PATH=/opt/npm-tools/node_modules). Sonuçlar ve ekran görüntüleri docs/fable/kanit/yapit/.
// Çıkış 0 = geçti. Özet: yapit_cikti/../docs/fable/kanit/yapit/dogrulama_statik.json (ve tarayıcı: dogrulama_tarayici.json).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import os from 'node:os';
import { execFileSync, spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { tara } from '../../test/statik/referans.mjs';
const ARAC = path.dirname(fileURLToPath(import.meta.url)), DEPO = path.resolve(ARAC, '../..');
const arg = process.argv.slice(2), bayrak = new Set(arg.filter(a => a.startsWith('--')));
const CIK = path.resolve(arg.find(a => !a.startsWith('--')) || path.join(DEPO, 'yapit_cikti'));
const KANIT = path.join(DEPO, 'docs/fable/kanit/yapit'); fs.mkdirSync(KANIT, { recursive: true });
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const H = [], B = {}; const hata = m => H.push(m);

// ---- 1) manifest ↔ dosyalar ----
const man = JSON.parse(fs.readFileSync(path.join(CIK, 'MANIFEST_SHA256.json'), 'utf8'));
const tum = []; const gez = d => { for (const e of fs.readdirSync(path.join(CIK, d), { withFileTypes: true })) { const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) gez(r); else tum.push(r); } };
gez(''); tum.sort();
const yayin = tum.filter(r => !/^parti_\d+\.json$/.test(r) && r !== 'kimlik.json'); // parti listeleri ve kimlik.json işaretçisi yayımlanmaz
let bayt = 0, enBuyuk = ['', 0];
for (const r of yayin) {
  const b = fs.readFileSync(path.join(CIK, r)); bayt += b.length; if (b.length > enBuyuk[1]) enBuyuk = [r, b.length];
  if (b.length > 32 * 1048576) hata(`32 MiB'ı aşan dosya: ${r} (${b.length})`);
  if (r === 'MANIFEST_SHA256.json') continue;
  const m = man.dosyalar[r]; if (!m) { hata('manifestte yok: ' + r); continue; }
  if (m.sha256 !== sha(b) || m.boyut !== b.length) hata('manifest uyuşmuyor: ' + r);
}
for (const r of Object.keys(man.dosyalar)) if (!yayin.includes(r)) hata('manifestteki dosya yok: ' + r);
if (man.toplam.dosya !== yayin.length) hata(`manifest toplamı ${man.toplam.dosya} ≠ ${yayin.length}`);
if (yayin.length > 511) hata(`dosya sayısı ${yayin.length} > 511`);
B.dosya = yayin.length; B.bayt = bayt; B.MiB = +(bayt / 1048576).toFixed(2); B.en_buyuk = [enBuyuk[0], +(enBuyuk[1] / 1048576).toFixed(2)];
B.manifest_sha256 = sha(fs.readFileSync(path.join(CIK, 'MANIFEST_SHA256.json'))); B.kimlik = man.kimlik;
B.tur = {}; for (const r of yayin) { const u = (r.match(/\.([a-z0-9]+)$/i) || [, '?'])[1].toLowerCase(); const t = (B.tur[u] ||= { dosya: 0, MiB: 0 }); t.dosya++; t.MiB = +(t.MiB + fs.statSync(path.join(CIK, r)).size / 1048576).toFixed(2); }
const ses = yayin.filter(r => /^audio\//.test(r)); const sesKok = {}; for (const r of ses) { const k = r.replace(/\.(mp3|ogg|m4a|mp4)$/, ''); (sesKok[k] ||= []).push(r.split('.').pop()); }
B.ses = { dosya: ses.length, tek_bicimli: Object.entries(sesKok).filter(([, v]) => v.length < 2).map(([k, v]) => k + '.' + v.join('/')) };

// ---- 2) partiler ----
const partiler = tum.filter(r => /^parti_\d+\.json$/.test(r)).sort((a, b) => +a.match(/\d+/) - +b.match(/\d+/));
if (!partiler.length) hata('parti dosyası yok (node tools/yapit/partiler.mjs)');
const gorulen = new Map(); B.partiler = [];
partiler.forEach((pf, i) => {
  const L = JSON.parse(fs.readFileSync(path.join(CIK, pf), 'utf8')); let pb = 0;
  if (L.length > 250) hata(`${pf}: ${L.length} > 250 dosya`);
  for (const x of L) { if (!x.as || !x.path || path.resolve(CIK, x.as) !== x.path) hata(`${pf}: yol uyuşmuyor ${x.as}`); if (gorulen.has(x.as)) hata(`${x.as} iki partide`); gorulen.set(x.as, pf); try { pb += fs.statSync(x.path).size; } catch { hata(`${pf}: dosya yok ${x.path}`); } }
  if (pb > 60 * 1048576) hata(`${pf}: ${(pb / 1048576).toFixed(1)} MiB > 60`);
  if (i === 0 && L[0]?.as !== 'index.html') hata('index.html ilk partinin ilk dosyası değil');
  B.partiler.push({ parti: pf, dosya: L.length, MiB: +(pb / 1048576).toFixed(2) });
});
for (const r of yayin) if (!gorulen.has(r)) hata('hiçbir partide değil: ' + r);

// ---- 3) index.html ----
const html = fs.readFileSync(path.join(CIK, 'index.html'), 'utf8');
if (!/^<!doctype html>/i.test(html)) hata('index.html <!DOCTYPE html> ile başlamıyor');
const iOrtam = html.indexOf('<script data-yapit="ortam">'), iIlkBetik = html.search(/<script(?![^>]*data-yapit="ortam")/);
if (iOrtam < 0 || iOrtam > iIlkBetik) hata('satır içi ortam betiği ilk betik değil');
if (/<script src="yapit\/ortam\.js"/.test(html)) hata('eski ortam.js bağlantısı kaldı');
const htmlOrtamsiz = html.replace(/<script data-yapit="ortam">[\s\S]*?<\/script>/, ''); // ortam bloğu yalnız bilgi metninde sw.js adını anar
if (/serviceWorker|sw\.js/.test(htmlOrtamsiz)) hata('index.html servis çalışanı içeriyor');
if (/navigator\.serviceWorker|\.register\(/.test(html)) hata('index.html servis çalışanı kaydı içeriyor');
if (html.includes('data:text/javascript')) hata('index.html data: modülü içeriyor');
if (/DD_LOCAL\s*=\s*true/.test(html) !== true) hata('index.html yerel kip sabiti (window.DD_LOCAL = true) yok');
const im = JSON.parse(html.slice(html.indexOf('<script type="importmap">') + 25, html.indexOf('</script>', html.indexOf('<script type="importmap">'))));
let imEksik = 0; for (const v of Object.values(im.imports)) { if (/^data:/.test(v)) continue; const f = v.replace(/#.*$/, '').replace(/^\.\//, ''); if (/#paketli-yayinda-yok$/.test(v)) continue; if (!fs.existsSync(path.join(CIK, f))) { imEksik++; hata('import haritası hedefi yok: ' + v); } }
B.import_haritasi = { giris: Object.keys(im.imports).length, eksik: imEksik };
if (fs.existsSync(path.join(CIK, 'sw.js'))) hata('sw.js yapıtta');

// ---- 4) metin taramaları: sürüm sorgusu, kök-mutlak yol, dış adres ----
const METIN = yayin.filter(r => /\.(html|js|mjs|css|json)$/i.test(r));
const KOK_YOL = /["'`(]\/(js|audio|img|css|fonts|models|sahneler|interiors|vendor|shared|video)\//g;
const DIS_IZIN = [/^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink|1999\/xhtml)/, /^https:\/\/discourse\.threejs\.org\/t\/updates-to-lighting-in-three-js-r155\//, /^https:\/\/(101arrowz\.github\.io\/fflate|github\.com\/101arrowz\/fflate\/blob\/master\/LICENSE)/, /^https:\/\/creativecommons\.org\/licenses\/by\/3\.0/];
const dis = {}, kokYol = {}; let sorgu = 0, api = 0;
for (const r of METIN) {
  const s = fs.readFileSync(path.join(CIK, r), 'utf8');
  sorgu += (s.match(/\?v=[0-9a-f]{10}(?![0-9a-f])/g) || []).length;
  sorgu += (s.match(/\?v=["'`]\s*\+|\?v=\$\{/g) || []).length; // çalışma anında kurulan sürüm sorgusu (uret.mjs DINAMIK_SORGU)
  for (const m of s.matchAll(KOK_YOL)) (kokYol[r] ||= []).push(s.slice(m.index, m.index + 40));
  api += (s.match(/["'`]\/api\//g) || []).length;
  for (const m of s.matchAll(/https?:\/\/[A-Za-z0-9.-]+[^\s"'`)<>]*/g)) if (!DIS_IZIN.some(re => re.test(m[0]))) (dis[r] ||= []).push(m[0].slice(0, 80));
}
if (sorgu) hata(`?v= sürüm sorgusu kaldı: ${sorgu}`);
if (Object.keys(kokYol).length) hata('kök-mutlak varlık yolu: ' + JSON.stringify(kokYol).slice(0, 400));
if (Object.keys(dis).length) hata('izinsiz dış adres: ' + JSON.stringify(dis).slice(0, 400));
B.metin = { dosya: METIN.length, surum_sorgusu: sorgu, kok_mutlak: Object.keys(kokYol).length, dis_adres: Object.keys(dis).length, api_dizesi: api, api_not: '/api/* yalnız sunucu arka ucunun (js/api.js remote) dizeleri; yerel kipte çağrılmaz (backend = local)' };

// ---- 5) çalışma zamanı başvuru taraması ----
// referans.mjs paketlerin başvurularını içlerine giren KAYNAK modüllerden okur (yapıtta kaynak modül yok): tarama ana yayın kümesinde
// (oyun-son) yapılır ve yapıtın o kümeyi eksiksiz taşıdığı (sw.js hariç) ayrıca denetlenir; yapıta özgü dosyalar (js/yk, yapit/) yukarıda.
try {
  const OY = path.join(DEPO, 'oyun-son'); const t = tara(OY, { girisler: ['index.html'] });
  const eksik = t.eksik.filter(e => !/^video\/bolum-\*\.mp4$/.test(e.ref));
  for (const e of eksik) hata(`EKSİK başvuru: ${e.kaynak} → ${e.ref}`);
  const yayinSet = new Set(yayin); const uzAd = r => r.replace(/^(audio\/.+)\.(ogg|m4a)$/, '$1.mp3').replace(/\.bin$/, '.webp'); /* uret.mjs 5b uzantı uyarlaması */ const tasinmayan = t.dosyalar.filter(r => r !== 'sw.js' && !yayinSet.has(r) && !yayinSet.has(uzAd(r)));
  for (const r of yayin) if (/\.(m4a|bin|ogg|wasm)$/.test(r) || /^audio\/.+\.mp4$/.test(r)) hata('Yapıt sunucusunun sunmadığı / paylaşım incelemesinin kabul etmediği uzantı: ' + r);
  // uret.mjs 5c: CSS görsel taşıyıcısına alınan dosyalar ayrı dosya olarak yoktur; her biri taşıyıcıdan geri okunup kaynakla eşlenir.
  let KIM = {}; try { KIM = JSON.parse(fs.readFileSync(path.join(CIK, 'kimlik.json'), 'utf8')); } catch { hata('kimlik.json okunamadı'); }
  const TG = KIM.tasiyici?.girdiler || {}, TD = KIM.tasiyici?.dosyalar || [];
  const html2 = fs.readFileSync(path.join(CIK, 'index.html'), 'utf8');
  const tasB = {}; let tasOk = 0;
  for (const [r, g] of Object.entries(TG)) {
    const td = TD[g.t]; if (!td) { hata('taşıyıcı dizini bozuk: ' + r); continue; }
    const tb = (tasB[td.dosya] ||= (() => { try { return fs.readFileSync(path.join(CIK, td.dosya)); } catch { hata('taşıyıcı dosyası yok: ' + td.dosya); return Buffer.alloc(0); } })());
    const dil = tb.subarray(g.o, g.o + g.n); const kay = (() => { try { return fs.readFileSync(path.join(DEPO, 'oyun-son', r)); } catch { return null; } })();
    if (dil.length !== g.n || sha(dil) !== g.s) { hata('taşıyıcı dilimi bozuk: ' + r + ' ← ' + td.dosya); continue; }
    if (!kay || sha(kay) !== g.s) { hata('taşıyıcı dilimi kaynakla aynı değil: ' + r); continue; }
    if (!html2.includes('"' + g.v + '":[' + g.t + ',' + g.o + ',' + g.n + ',')) { hata('ortam betiğinde taşıyıcı girdisi yok/uyuşmuyor: ' + r); continue; }
    tasOk++;
  }
  for (const td of TD) { const b = tasB[td.dosya]; if (b && b.length !== td.bayt) hata('taşıyıcı boyutu uyuşmuyor: ' + td.dosya); }
  const cssMetin = yayin.filter(r => r.endsWith('.css')).map(r => fs.readFileSync(path.join(CIK, r), 'utf8')).join('\n');
  const kullanilanVar = new Set([...cssMetin.matchAll(/var\(--(ykp-\d+)\)/g)].map(m => m[1])); const tanimliVar = new Set(Object.values(TG).map(g => g.v));
  for (const v of kullanilanVar) if (!tanimliVar.has(v)) hata('CSS tanımsız taşıyıcı değişkeni anıyor: --' + v);
  B.tasiyici = { dosya: TD.length, girdi: Object.keys(TG).length, dogrulanan: tasOk, css_degisken: kullanilanVar.size };
  for (const r of tasinmayan) if (!TG[r]) hata('ana yayın dosyası yapıtta yok: ' + r);
  const uzSet = new Set(t.dosyalar.map(uzAd)); const ekstra = yayin.filter(r => !t.dosyalar.includes(r) && !uzSet.has(r));
  B.basvuru = { ana_yayin_dosya: t.dosyalar.length, eksik: eksik.length, bilincli_istisna: t.eksik.length - eksik.length, yapitta_olmayan_ana_yayin_dosyasi: tasinmayan, yapita_ozgu: ekstra };
  if (ekstra.some(r => !/^(js\/yk\/|yapit\/|MANIFEST_SHA256\.json$|kimlik\.json$)/.test(r))) hata('beklenmeyen yapıta özgü dosya: ' + ekstra.join(', '));
} catch (e) { hata('başvuru taraması çalışmadı: ' + e.message); }

// ---- 6) gizli bilgi taraması ----
const DESEN = [
  ['özel anahtar', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g], ['AWS anahtarı', /\bAKIA[0-9A-Z]{16}\b/g], ['GitHub jetonu', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g],
  ['Slack jetonu', /\bxox[abprs]-[A-Za-z0-9-]{10,}/g], ['OpenAI/Anthropic anahtarı', /\bsk-(ant-)?[A-Za-z0-9_-]{20,}/g], ['Google API anahtarı', /\bAIza[0-9A-Za-z_-]{35}\b/g],
  ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g], ['parola ataması', /\b(pass(word)?|parola|sifre|şifre|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'\s]{6,}["']/gi],
  ['bağlantı dizesi', /\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis):\/\/[^\s"'`]+/g], ['DATABASE_URL', /DATABASE_URL\s*=\s*\S+/g],
  ['e-posta', /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/g], ['kişisel yol', /(\/home\/[a-z_][\w-]*|\/root\/|\/Users\/[\w.-]+|[A-Z]:\\\\Users\\\\)/g],
  ['iç ağ adresi', /\b(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/g], ['localhost adresi', /\b(localhost|127\.0\.0\.1):\d{2,5}\b/g],
];
// Bilinen, gerekçeli zararsız eşleşmeler (dosya + eşleşme kalıbı): yanlış pozitif sayılır ve raporda ayrıca listelenir
const ZARARSIZ = [
  { tur: 'iç ağ adresi', re: /^10\.\d+\.\d+\.\d+$/, neden: 'sürüm/nokta-ayrımlı sayı dizileri (ör. SVG yol verisi ya da sürüm numarası), ağ adresi değil' },
];
const gizli = [], zararsiz = [];
for (const r of yayin) {
  if (/^sunucu\//.test(r) || /(^|\/)\.env/.test(r) || /\.(pem|key|p12)$/.test(r)) gizli.push({ dosya: r, tur: 'yasak dosya' });
  if (!/\.(html|js|mjs|css|json|txt)$/i.test(r)) continue;
  const s = fs.readFileSync(path.join(CIK, r), 'utf8');
  for (const [tur, re] of DESEN) for (const m of s.matchAll(re)) {
    const kayit = { dosya: r, tur, eslesme: m[0].slice(0, 60), baglam: s.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).replace(/\s+/g, ' ') };
    const z = ZARARSIZ.find(z => z.tur === tur && z.re.test(m[0])); if (z) zararsiz.push({ ...kayit, neden: z.neden }); else gizli.push(kayit);
  }
}
for (const g of gizli) hata(`GİZLİ BİLGİ ŞÜPHESİ (${g.tur}): ${g.dosya} → ${g.eslesme || ''}`);
B.gizli = { taranan_metin: yayin.filter(r => /\.(html|js|mjs|css|json|txt)$/i.test(r)).length, desen: DESEN.map(d => d[0]), bulgu: gizli.length, zararsiz: zararsiz.slice(0, 30), zararsiz_sayi: zararsiz.length, sunucu_dosyasi: yayin.filter(r => /^sunucu\//.test(r)).length };

// ---- 7) yeniden üretilebilirlik ----
if (!bayrak.has('--hizli')) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yapit-tekrar-'));
  const r = spawnSync(process.execPath, [path.join(ARAC, 'uret.mjs'), path.join(DEPO, 'oyun-son'), path.join(tmp, 'c')], { encoding: 'utf8' });
  if (r.status !== 0) hata('ikinci üretim başarısız: ' + (r.stderr || '').slice(0, 300));
  else { const m2 = JSON.parse(fs.readFileSync(path.join(tmp, 'c/MANIFEST_SHA256.json'), 'utf8')); const fark = Object.keys({ ...m2.dosyalar, ...man.dosyalar }).filter(k => m2.dosyalar[k]?.sha256 !== man.dosyalar[k]?.sha256);
    B.yeniden_uretim = { ayni: fark.length === 0, fark: fark.slice(0, 10) }; if (fark.length) hata('yeniden üretim farklı (kaynak değişti mi? önce uret.mjs): ' + fark.slice(0, 5).join(', ')); }
  fs.rmSync(tmp, { recursive: true, force: true });
}
B.hata = H; B.gecti = H.length === 0;
fs.writeFileSync(path.join(KANIT, 'dogrulama_statik.json'), JSON.stringify(B, null, 1) + '\n');
console.log(JSON.stringify({ statik: B.gecti ? 'GEÇTİ' : 'KALDI', dosya: B.dosya, MiB: B.MiB, parti: B.partiler.length, partiler: B.partiler, en_buyuk: B.en_buyuk, gizli_bilgi: B.gizli.bulgu, zararsiz: B.gizli.zararsiz_sayi, basvuru_eksik: B.basvuru?.eksik, yeniden_uretim: B.yeniden_uretim, manifest_sha256: B.manifest_sha256, hata: H.slice(0, 20) }, null, 1));

// ---- 8) tarayıcı (isteğe bağlı) ----
if (!bayrak.has('--tarayici')) process.exit(B.gecti ? 0 : 1);
const PORT = +(process.env.YAPIT_PORT || 8881);
const srv = spawn(process.execPath, [path.join(ARAC, 'sandbox_sun.mjs'), CIK, String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise(r => srv.stdout.once('data', r));
const env = { ...process.env, NODE_PATH: process.env.NODE_PATH || '/opt/npm-tools/node_modules', YAPIT_PORT: String(PORT) };
const MATRIS = (process.env.YAPIT_MATRIS || 'sancak:1280x800:normal,ocak:1280x800:normal,sancak:667x375:normal,ocak:667x375:normal,sancak:390x844:normal,ocak:390x844:normal,ocak:667x375:kati').split(',');
const T = [];
for (const m of MATRIS) {
  const [race, boy, kip] = m.split(':'); const out = path.join(KANIT, `sandbox_${race}_${boy}_${kip}.json`);
  const r = spawnSync(process.execPath, [path.join(ARAC, 'sandbox_test.js'), race, boy, kip, out, path.join(KANIT, 'ekran')], { env, encoding: 'utf8', timeout: 0 } /* N1: duvar saati tavanı yok; sandbox_test.js kendi durgunluk bekçisini (test/tarayici/ilerleme.js) kullanır */);
  let j = null; try { j = JSON.parse(fs.readFileSync(out, 'utf8')); } catch { }
  T.push({ race, boyut: boy, kip, gecti: r.status === 0, sure_sn: j?.sure_sn, pve: j?.savas?.pve?.sonuc, meydan: j?.savas?.meydan?.sonuc, hata: j && Object.fromEntries(Object.entries(j.hata).map(([k, v]) => [k, v.length])), istisna: j?.istisna?.slice(0, 200) });
  console.log(JSON.stringify(T[T.length - 1]));
}
srv.kill();
// YAPIT_MATRIS ile kısmi koşu: aynı derlemenin (manifest özeti aynı) önceki sonuçlarıyla birleştirilir (anahtar: halk+boyut+kip)
const TJ = path.join(KANIT, 'dogrulama_tarayici.json'); let onceki = null; try { onceki = JSON.parse(fs.readFileSync(TJ, 'utf8')); } catch { }
const anahtar = x => `${x.race}:${x.boyut}:${x.kip}`;
const birlesik = onceki && onceki.manifest_sha256 === B.manifest_sha256 ? [...onceki.sonuc.filter(x => !T.some(y => anahtar(y) === anahtar(x))), ...T] : T;
fs.writeFileSync(TJ, JSON.stringify({ kimlik: man.kimlik, manifest_sha256: B.manifest_sha256, sonuc: birlesik }, null, 1) + '\n');
const tg = T.every(x => x.gecti); console.log(JSON.stringify({ tarayici: tg ? 'GEÇTİ' : 'KALDI', kosu: T.length, gecen: T.filter(x => x.gecti).length }));
process.exit(B.gecti && tg ? 0 : 1);
