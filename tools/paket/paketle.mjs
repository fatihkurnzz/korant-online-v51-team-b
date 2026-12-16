// Paketli yayın derlemesi (docs/fable/PERFORMANS.md). Kaynaklar (oyun-son/kaynak.html, js/, shared/, css/) geliştirme için
// olduğu gibi kalır; bu betik yayında kullanılan paketleri ÜRETİR ve depoya işlenir (sunucuda derleme gerekmez):
//   js/pk-giris-<karma>.js  1. aşama: ilk dokunulabilir ekran (main.js + ui-acilis, i18n, audio, gfx, orient … + v51-neon-ui-hooks)
//   js/pk-oyun-<karma>.js   2. aşama: oyunun geri kalanı (oyun-yukle.js'ten ulaşılan her modül; tembel import()'lar paket içinde tembel)
//   css/pk-stil-<karma>.css kaynak.html'deki bütün stiller (satır içi <style> blokları + 45 dosya) AYNI SIRAYLA, gömülü görseller hariç
//   css/pk-gorsel-<karma>.css ilk ekranda kullanılmayan gömülü (data:) görseller, CSS değişkeni olarak; 2. aşamadan sonra yüklenir
//   index.html              kaynak.html'den üretilir (stil bölgesi → pk-stil, giriş modülü → pk-giris, import haritası, ön yükleme)
//   tools/paket/durum.json  girdiler, kaynak karması, çıktıların sha256'sı, yayından çıkan kaynaklar (kaynak_yalniz)
// Paketlenmeyenler: büyük saf veri modülleri (içe aktarması olmayan, > 20 KB; ör. kd-png.js, three.module.min.js) ayrı dosya kalır ve
// paketten `?v=<içerik karması>` ile istenir; hesaplanan import() aileleri (ortak.mjs AILELER) hiç dokunulmadan kalır.
// Kullanım: NODE_PATH=<arac-dizini>/node_modules node tools/paket/paketle.mjs [oyun-son] (kurulum: KURULUM.md)
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { sha, kisa, AILELER, aileMi, indexUret, stilBolgesi, girisModulleri, DURUM_YOLU, ARAC_DIZIN } from './ortak.mjs';
const require = createRequire(import.meta.url);
const esbuild = require('esbuild'), acorn = require('acorn'), walk = require('acorn-walk');
const KOK = path.resolve(process.argv[2] || path.join(ARAC_DIZIN, '../../oyun-son'));
const rel = p => path.relative(KOK, p).split(path.sep).join('/');
// Bütün üretim/derleme ve metadata hazırlığı bitene kadar geçerli çıktılara yazılmaz.
const HAZIR = new Map(); // oyun-son'a göre yol → yeni çıktı baytları
const baytOku = r => HAZIR.has(r) ? HAZIR.get(r) : fs.readFileSync(path.join(KOK, r));
const oku = r => baytOku(r).toString('utf8');
const hazirla = (r, s) => { const b = Buffer.isBuffer(s) ? s : Buffer.from(s, 'utf8'); HAZIR.set(r, b); return sha(b); };
const BUYUK_VERI = 20 * 1024;
const GIRDI = new Set(); // kaynak karmasına giren dosyalar (oyun-son köküne göre)
const uyar = []; const hata = m => { throw new Error(m); };

// ortak.mjs kaynakKarmasi ile aynı sözleşme; henüz yazılmayan üretilmiş girdiler HAZIR'dan okunur.
function hazirKaynakKarmasi(girdiler) {
  const h = createHash('sha256');
  for (const f of [path.join(ARAC_DIZIN, 'paketle.mjs'), path.join(ARAC_DIZIN, 'ortak.mjs')]) h.update(path.basename(f)).update('\0').update(fs.readFileSync(f)).update('\0');
  for (const g of [...girdiler].sort()) h.update(g).update('\0').update(HAZIR.has(g) || fs.existsSync(path.join(KOK, g)) ? baytOku(g) : 'YOK').update('\0');
  return h.digest('hex');
}

// Önce bütün kardeş geçici dosyalar yazılır; sonra tek tek değiştirilir.
// Derleme/bütçe/yazma hazırlığı hatası eski dosyaları korur; çok dosyalı rename aşaması atomik değildir.
function ciktilariYaz(dosyalar) {
  const geciciler = [];
  try {
    for (const [hedef, b] of dosyalar) {
      // Aynı içeriği yeniden yazmak özellikle grafik paketlerinde gereksiz geçici alan tüketir.
      const onceki = fs.lstatSync(hedef, { throwIfNoEntry: false });
      if (onceki?.isFile() && onceki.size === Buffer.byteLength(b) &&
          fs.readFileSync(hedef).equals(Buffer.isBuffer(b) ? b : Buffer.from(b))) continue;
      fs.mkdirSync(path.dirname(hedef), { recursive: true });
      const gec = path.join(path.dirname(hedef), `.${path.basename(hedef)}.tmp-${process.pid}-${geciciler.length}`);
      const fd = fs.openSync(gec, 'wx'); geciciler.push([gec, hedef]);
      try { fs.writeFileSync(fd, b); } finally { fs.closeSync(fd); }
    }
    for (const [gec, hedef] of geciciler) fs.renameSync(gec, hedef);
  } finally {
    for (const [gec] of geciciler) { try { fs.rmSync(gec, { force: true }); } catch {} }
  }
}

// ---------------- JS: modül çözümleme yardımcıları ----------------
const ayristir = new Map();
function modulBilgi(r) { // { yaprak: içe aktarması yok mu, hesaplanan: [ifade] }
  if (ayristir.has(r)) return ayristir.get(r);
  const src = oku(r); let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }); } catch (e) { hata(`${r}: ayrıştırılamadı (${e.message})`); }
  let yaprak = true, dize = 0; const hes = [];
  walk.full(ast, n => {
    if (n.type === 'Literal' && typeof n.value === 'string') dize += n.end - n.start;
    if (n.type === 'TemplateElement') dize += n.end - n.start;
    if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration' || (n.type === 'ExportNamedDeclaration' && n.source)) yaprak = false;
    if (n.type === 'ImportExpression') { yaprak = false; if (n.source.type !== 'Literal') hes.push({ bas: n.source.start, son: n.source.end, ifade: src.slice(n.source.start, n.source.end) }); }
  });
  const b = { yaprak, hes, boy: Buffer.byteLength(src), dizeOran: dize / Math.max(1, src.length) }; ayristir.set(r, b); return b;
}
// Özel hesaplanan import: main.js 2. aşamayı DD_PAKET.oyun (paketli) ya da ./oyun-yukle.js (kaynak) adından yükler.
const OZEL_IFADE = { 'js/main.js': [/^new URL\(P\.oyun, document\.baseURI\)\.href$/] };
function hesaplananDenetle(r, hes) {
  for (const h of hes) {
    if ((OZEL_IFADE[r] || []).some(re => re.test(h.ifade))) continue;
    if (!AILELER.some(a => a.ifade.test(h.ifade))) hata(`${r}: hesaplanan import(${h.ifade}) hiçbir aileye uymuyor (tools/paket/ortak.mjs AILELER'e ekle)`);
  }
}
const disSurum = new Map(); // paketlenmeyen veri modülü → ?v= karması
const disYol = (hedefRel, cikisDizinRel) => { // paketten (js/ dizini) dış dosyaya göreli yol + sürüm
  let y = path.posix.relative(cikisDizinRel, hedefRel); if (!y.startsWith('.')) y = './' + y;
  if (aileMi(hedefRel)) return y;
  if (!disSurum.has(hedefRel)) { disSurum.set(hedefRel, kisa(baytOku(hedefRel))); GIRDI.add(hedefRel); }
  return y + '?v=' + disSurum.get(hedefRel);
};
// Paketlenmeyen (ayrı dosya kalan) modüller: hesaplanan aileler; içe aktarması olmayan (yaprak) üçüncü taraf kitaplıklar (vendor/:
// sürümler arası önbellekte kalsın); içe aktarması olmayan, > 20 KB ve çoğu dize olan saf VERİ modülleri (base64 görsel paketleri).
// Kit dizini yalnızca konum ve sağlama toplamı taşır. Ham görsel verisi
// kit.bin içinde kalır. Dizin büyüdüğünde ayrı bir istek oluşturma.
const disMi = r => { if (r === 'js/kit-dizin.js') return false; if (!/\.js$/.test(r)) return false; if (aileMi(r)) return true; const b = modulBilgi(r);
  return b.yaprak && (r.startsWith('vendor/') || (b.boy > BUYUK_VERI && b.dizeOran > 0.5)); };

/** esbuild eklentisi. s1: 1. aşamaya girmiş modüller (2. aşamada yeniden paketlenmez, 1. aşama paketinin dışa aktarımından bağlanır). */
function eklenti({ s1 = null, s1Dosya = null, disarida = {}, asama1 = false } = {}) {
  return { name: 'korant', setup(b) {
    b.onResolve({ filter: /.*/ }, a => { if (process.env.PK_IZ) console.error('R', a.kind, a.path, a.importer, a.namespace);
      if (a.namespace === 'dd-s1' || a.path === 'DD-S1-PAKET') return { path: s1Dosya, external: true };
      if (disarida[a.path]) return { path: disarida[a.path], external: true };
      if (!/^\.{1,2}\//.test(a.path)) return a.kind === 'entry-point' ? undefined : hata(`çıplak belirteç: ${a.path} (${a.importer})`);
      const hedef = rel(path.resolve(a.resolveDir, a.path));
      if (hedef.startsWith('..')) hata(`oyun-son dışı import: ${a.path} (${a.importer})`);
      if (disMi(hedef)) return { path: disYol(hedef, 'js'), external: true };
      // main.js'in kaynak kipi dalı: import('./oyun-yukle.js') 1. aşamaya GİRMEZ (paketli yayında DD_PAKET.oyun dalı çalışır)
      if (asama1 && hedef === 'js/oyun-yukle.js') return { path: './oyun-yukle.js', external: true };
      if (s1 && s1.has(hedef)) return { path: hedef, namespace: 'dd-s1' };
      if (HAZIR.has(hedef)) return { path: path.join(KOK, hedef) };
      return undefined;
    });
    b.onLoad({ filter: /.*/, namespace: 'dd-s1' }, a => ({ contents: `export { ${s1.get(a.path).map(([ic, dis]) => `${dis} as ${ic === 'default' ? 'default' : ic}`).join(', ')} } from 'DD-S1-PAKET';`, loader: 'js' }));
    b.onLoad({ filter: /\.js$/, namespace: 'file' }, a => { // hesaplanan import(): esbuild klasör taraması yapmasın (((s) => s)(…) sarmalı; değer aynı)
      const r = rel(a.path); GIRDI.add(r); const bi = modulBilgi(r); let src = oku(r);
      hesaplananDenetle(r, bi.hes);
      for (const h of [...bi.hes].sort((x, y) => y.bas - x.bas)) src = src.slice(0, h.bas) + '((s) => s)(' + src.slice(h.bas, h.son) + ')' + src.slice(h.son);
      return { contents: src, loader: 'js' };
    });
  } };
}
const kimlik = r => r.replace(/\.js$/, '').replace(/[^A-Za-z0-9]/g, '_'); // js/ui-core.js → js_ui_core
/** Bir modülün dışa aktardığı adlar (export * dahil) — esbuild ile tek başına paketlenerek bulunur. */
async function disaAktarimlar(r) {
  const o = await esbuild.build({ entryPoints: [path.join(KOK, r)], bundle: true, format: 'esm', write: false, metafile: true, logLevel: 'silent', outdir: '/tmp/dd-pk-probe',
    plugins: [{ name: 'p', setup(b) { b.onResolve({ filter: /.*/ }, a => {
      if (a.kind === 'dynamic-import') return { path: a.path, external: true };
      const hedef = path.resolve(a.resolveDir, a.path); return HAZIR.has(rel(hedef)) ? { path: hedef } : undefined;
    }); b.onLoad({ filter: /\.js$/ }, a => { const bi = modulBilgi(rel(a.path)); let s = oku(rel(a.path)); for (const h of [...bi.hes].sort((x, y) => y.bas - x.bas)) s = s.slice(0, h.bas) + '((s) => s)(' + s.slice(h.bas, h.son) + ')' + s.slice(h.son); return { contents: s, loader: 'js' }; }); } }] });
  return Object.values(o.metafile.outputs)[0].exports;
}
const ESB = { bundle: true, format: 'esm', target: 'esnext', minify: true, legalComments: 'inline', charset: 'utf8', write: false, metafile: true, logLevel: 'silent', outdir: path.join(KOK, 'js') };
function statikKume(meta, giris) { // metafile'dan yalnız statik import'larla ulaşılan modüller
  const ins = meta.inputs, kume = new Set(), yig = [...giris];
  while (yig.length) { const k = yig.pop(); if (kume.has(k) || !ins[k]) continue; kume.add(k); for (const i of ins[k].imports) if (i.kind === 'import-statement' && !i.external) yig.push(i.path); }
  return new Set([...kume].filter(k => !k.includes('<') && !k.startsWith('dd-s1:')).map(k => rel(path.resolve(k))));
}
const metaGirdiler = meta => Object.keys(meta.inputs).filter(k => !k.includes('<') && !k.startsWith('dd-s1:')).map(k => rel(path.resolve(k)));

// ---------------- CSS ----------------
/** Basit CSS belirteçleyici: yorum, dize, süslü ayraç derinliği. Her bloğun ön metnini (seçici/@kural) yığında tutar.
 *  ziyaret(i, yigin) her `url(` başlangıcında çağrılır. Dönen: dengeli mi. */
function cssTara(s, ziyaret) {
  const yigin = []; let i = 0, bas = 0; const n = s.length;
  while (i < n) { const c = s[i];
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); if (e < 0) return false; i = e + 2; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && s[j] !== c) { if (s[j] === '\\') j++; else if (s[j] === '\n') return false; j++; } if (j >= n) return false; i = j + 1; continue; }
    if (c === '{') { yigin.push(s.slice(bas, i).replace(/\/\*[\s\S]*?\*\//g, '').trim()); bas = i + 1; i++; continue; }
    if (c === '}') { if (!yigin.length) return false; yigin.pop(); bas = i + 1; i++; continue; }
    if (c === ';') { if (!yigin.length) bas = i + 1; i++; continue; }
    if ((c === 'u' || c === 'U') && /^url\(/i.test(s.slice(i, i + 4)) && !/[\w-]/.test(s[i - 1] || '')) { ziyaret?.(i, yigin); i += 4; continue; }
    i++; }
  return yigin.length === 0;
}
/** url(...) belirtecini oku: { son, deger } (tırnaklı ya da tırnaksız). */
function urlOku(s, i) {
  let j = i + 4; while (/\s/.test(s[j])) j++;
  let deger, son;
  if (s[j] === '"' || s[j] === "'") { const q = s[j]; let k = j + 1; while (s[k] !== q) { if (s[k] === '\\') k++; k++; } deger = s.slice(j + 1, k); k++; while (/\s/.test(s[k])) k++; if (s[k] !== ')') hata('url( kapanmıyor'); son = k + 1; }
  else { const k = s.indexOf(')', j); deger = s.slice(j, k).trim(); son = k + 1; }
  return { son, deger };
}
// İlk ekranın (yükleme + sunucu seçimi) seçicileri: bunlardaki gömülü görseller ertelenmez
const ILK_EKRAN = /#loading|\.ld-|\.sv-|p27-fx|giris2/;
const ERTELE_ALT = 2048; // bundan küçük gömülü görseller (ikonlar) yerinde kalır
// 2. tur: karakter seçme/oluşturma ekranının stil dosyası. Bu dosyadaki ertelenen görseller ayrı, küçük bir pakete gider
// (css/pk-karakter-*.css; karakter ekranından ÖNCE beklenir); geri kalanı (css/pk-gorsel-*.css) karakter ekranından sonra arkada iner.
const KARAKTER_CSS = /(^|\/)v33-karakter\.css$/;
function cssIsle(ogeler) {
  const gorsel = new Map(), karGorsel = new Set(); // data: URI → değişken adı; karakter ekranı görselleri
  const parcalar = [], rapor = { gomulu: 0, ertelenen: 0, ertelenen_bayt: 0, ertelenen_bayt_tum: 0, yerinde_ilk_ekran: 0, yerinde_kucuk: 0, yerinde_fontface: 0, url_yeniden_yazilan: 0, secici_ornek: [] };
  for (const o of ogeler) {
    const kaynakDizin = o.tur === 'dosya' ? path.posix.dirname(o.href) : '';
    const css = o.tur === 'dosya' ? (GIRDI.add(o.href), oku(o.href)) : o.css;
    const yer = []; // { bas, son, yeni }
    const dengeli = cssTara(css, (i, yigin) => {
      const { son, deger } = urlOku(css, i);
      if (/^data:/i.test(deger)) {
        rapor.gomulu++;
        const secici = yigin.join(' › ');
        if (yigin.some(p => /^@font-face/i.test(p))) { rapor.yerinde_fontface++; return; }
        if (ILK_EKRAN.test(secici)) { rapor.yerinde_ilk_ekran++; return; }
        if (deger.length < ERTELE_ALT) { rapor.yerinde_kucuk++; return; }
        let ad = gorsel.get(deger); if (!ad) { ad = `--ddg-${gorsel.size}`; gorsel.set(deger, ad); rapor.ertelenen_bayt += deger.length; }
        if (KARAKTER_CSS.test(o.href || '')) karGorsel.add(deger);
        rapor.ertelenen++; rapor.ertelenen_bayt_tum += deger.length; if (rapor.secici_ornek.length < 400) rapor.secici_ornek.push([o.href || 'satır içi', secici.slice(0, 160), ad]);
        yer.push({ bas: i, son, yeni: `var(${ad})` }); return;
      }
      if (/^(https?:|\/\/|\/|#|about:|blob:)/i.test(deger) || !deger) return;
      const temiz = deger.replace(/[?#].*$/, ''), ek = deger.slice(temiz.length);
      const hedef = path.posix.normalize(path.posix.join(kaynakDizin, temiz));
      if (!HAZIR.has(hedef) && !fs.existsSync(path.join(KOK, hedef))) { uyar.push(`CSS url yok: ${hedef} (${o.href || 'satır içi'})`); return; }
      // Yol yalnız css/ dizinine göre yeniden yazılır; ?v= EKLENMEZ: aynı görsel JS'ten ya da <link rel=preload>'dan sürümsüz adla da
      // isteniyor (ör. img/korant-acilis.jpg, sahneler/*.webp) — iki farklı adres aynı dosyayı iki kez indirirdi.
      const yeniYol = path.posix.relative('css', hedef) + ek;
      if (yeniYol === deger) return;
      rapor.url_yeniden_yazilan++;
      yer.push({ bas: i, son, yeni: `url(${JSON.stringify(yeniYol)})` });
    });
    if (!dengeli) hata(`CSS dengesiz (kapanmamış blok/dize/yorum): ${o.href || 'satır içi <style>'}`);
    let out = css; for (const y of yer.sort((a, b) => b.bas - a.bas)) out = out.slice(0, y.bas) + y.yeni + out.slice(y.son);
    parcalar.push(`/* ${o.href || 'kaynak.html <style>'} */\n` + out);
  }
  const kok = liste => `:root{${liste.map(([uri, ad]) => `${ad}:url(${JSON.stringify(uri)})`).join(';')}}`;
  const gorselCss = kok([...gorsel].filter(([u]) => !karGorsel.has(u))), karCss = kok([...gorsel].filter(([u]) => karGorsel.has(u)));
  return { stil: parcalar.join('\n'), gorselCss, karCss, rapor: { ...rapor, benzersiz_ertelenen: gorsel.size, karakter_ekrani: karGorsel.size, karakter_ekrani_bayt: [...karGorsel].reduce((a, u) => a + u.length, 0) } };
}

// ---------------- İkili görseller (2. tur, PERFORMANS.md §2.x) ----------------
// base64 gömülü görsel modülleri (kaynak; _tasarim araçlarının çıktısı) yayında ikili dosyalara çevrilir: baytlar AYNEN (yeniden
// kodlama yok). 'dosya': her görsel ayrı .webp (yalnız ekranda gösterilen iner; <img>/CSS tarayıcıda akışla çözülür). 'paket': grup
// başına tek .bin (görseller art arda; dizin ofset/uzunluk) — çalışma zamanında Blob dilimi → blob: URL.
// Dizin (anahtar → adres?v=karma) js/ikili-dizin.js'e yazılır (üretilmiş; pk-oyun paketine girer).
const IKILI = [
  { kaynak: 'js/savas-arka-png.js', ad: 'SAVAS_ZEMIN', tur: 'dosya', dizin: 'savas' },
  { kaynak: 'js/karakter-png-veri.js', ad: 'KAR', tur: 'dosya', dizin: 'kar' },
  { kaynak: 'js/portre-png.js', ad: 'PORTRE', tur: 'dosya', dizin: 'portre' },
  { kaynak: 'js/kd-png.js', ad: 'KD', tur: 'paket', grup: k => (/-ocak$/.test(k) ? 'ocak' : /-sancak$/.test(k) ? 'sancak' : 'ortak') },
  // G4 NPC portreleri ve G5 sahneler/Mini Dizi kapakları ayrı dosya (adres hemen hazır, yalnız gösterilen iner); G6 yetenek simgeleri
  // aile başına paket (ates1…ates13 → y-ates): bir savaşın/pencerenin gösterdiği yeteneklerin ailesi iner (eskiden hepsi, 4,3 MB tek modül)
  { kaynak: 'js/gorsel-png.js', ad: 'GORSEL', tur: 'karma', dizin: 'gorsel',
    dosyaMi: k => /^(koru-|maden$|dipsiz-|yeralti-|balik-|kristal-|dunya-|minidizi-)/.test(k) || /^(nessa|bran|lira|corin|maelis|halvor|thrak|yashka|edran|volgar)(-yuz)?$/.test(k),
    grup: k => { const a = k.replace(/[0-9]+$/, '').replace(/[._-].*$/, ''); return 'y-' + (/^(ates|buz|hancer|hucum|iz|kutsama|lanet|ofke|sifa|siper|x|yay|yildirim)$/.test(a) ? a : 'temel'); } }, // temel: sınıf/yol temel simgeleri (w_, p_, sur_um… küçük)
  { kaynak: 'js/p24-ekran-png.js', ad: 'P24', tur: 'karma', dizin: 'p24', // kabuk kiti (k_<halk>_*, 30 görsel) halk başına tek paket (yayın dosya sınırı; REV04'e yer)
    dosyaMi: k => !/^k_(ocak|sancak)_/.test(k), grup: k => 'k-' + /^k_(ocak|sancak)_/.exec(k)[1] }, // P24 ekran kiti: iki halkın kabuğu + haritalar/afişler (1,7 MB) — yalnız gösterilen
];
const IKILI_DIZIN = 'img/ik', IKILI_MODUL = 'js/ikili-dizin.js';
/** Kaynak modüldeki veri nesnesi: değerleri dize olan en büyük nesne değişmezi (export default {…} ya da const D = {…}). */
function veriNesnesi(r) {
  const src = oku(r); const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }); let en = null;
  walk.full(ast, n => { if (n.type === 'ObjectExpression' && n.properties.length && n.properties.every(x => x.type === 'Property' && x.value.type === 'Literal' && typeof x.value.value === 'string') && (!en || n.properties.length > en.properties.length)) en = n; });
  if (!en) hata(`${r}: veri nesnesi bulunamadı`);
  return en.properties.map(x => [x.key.type === 'Literal' ? x.key.value : x.key.name, x.value.value]);
}
function ikiliUret() {
  const cikti = {}, dizin = {}, rapor = {};
  for (const T of IKILI) {
    GIRDI.add(T.kaynak); const veri = veriNesnesi(T.kaynak); const D = (dizin[T.ad] = {}); rapor[T.ad] = { kaynak: T.kaynak, gorsel: veri.length, bayt: 0 };
    const imza = b => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP';
    const dosyalar = T.tur === 'dosya' ? veri : T.tur === 'karma' ? veri.filter(([k]) => T.dosyaMi(k)) : [];
    const paketler = T.tur === 'paket' ? veri : T.tur === 'karma' ? veri.filter(([k]) => !T.dosyaMi(k)) : [];
    const Dd = T.tur === 'karma' ? (D.dosya = {}) : D;
    if (dosyalar.length) {
      const adlar = new Set();
      for (const [k, b64] of dosyalar) { const b = Buffer.from(b64, 'base64'); if (!imza(b) || b.toString('base64') !== b64) hata(`${T.kaynak}: ${k} WebP değil ya da base64 bozuk`);
        const ad = String(k).replace(/[^A-Za-z0-9._-]/g, '_'); if (adlar.has(ad)) hata(`${T.kaynak}: dosya adı çakışması ${ad}`); adlar.add(ad);
        const r = `${IKILI_DIZIN}/${T.dizin}/${ad}.webp`; cikti[r] = hazirla(r, b); Dd[k] = `${r}?v=${kisa(b)}`; rapor[T.ad].bayt += b.length; }
    }
    if (paketler.length) {
      const gruplar = {}; for (const [k, b64] of paketler) (gruplar[T.grup(k)] ||= []).push([k, b64]);
      D.paket = {}; D.dizin = {};
      for (const [g, liste] of Object.entries(gruplar).sort()) { const parca = []; let ofs = 0;
        for (const [k, b64] of liste) { const b = Buffer.from(b64, 'base64'); if (!imza(b) || b.toString('base64') !== b64) hata(`${T.kaynak}: ${k} WebP değil ya da base64 bozuk`); D.dizin[k] = [g, ofs, b.length]; parca.push(b); ofs += b.length; }
        const buf = Buffer.concat(parca), r = `${IKILI_DIZIN}/${T.ad.toLowerCase()}-${g}.bin`; cikti[r] = hazirla(r, buf); D.paket[g] = `${r}?v=${kisa(buf)}`; rapor[T.ad].bayt += buf.length; }
    }
  }
  const modul = `// OTOMATİK ÜRETİLİR (tools/paket/paketle.mjs "İkili görseller") — elle düzenleme. Kaynaklar: ${IKILI.map(t => t.kaynak).join(', ')}.\n`
    + `// Adresler oyun-son köküne (sayfaya) göredir; ?v= içerik karmasıdır (sürümlü önbellek). docs/fable/PERFORMANS.md (2. tur).\n`
    + Object.entries(dizin).map(([ad, D]) => `export const ${ad} = ${JSON.stringify(D)};\n`).join('');
  cikti[IKILI_MODUL] = hazirla(IKILI_MODUL, modul);
  return { cikti, rapor };
}

// ---------------- b2d halk paketlerini bölme (2. tur) ----------------
// js/b2d-sancak.js / b2d-ocak.js (KAYNAK; _tasarim/araclar/b2d-gom.py, ~3 MB): 8 kahraman (sınıf × cinsiyet) + halkın yaratıkları.
// Yayında: js/b2d-<halk>-y.js (yaratıklar) + js/b2d-<halk>-k-<kahraman>.js; gövdeler (base64 dizeleri) AYNEN. yaratik2d.js paket(ad, anahtar).
const B2D_BOL = ['sancak', 'ocak'], B2D_KAHRAMAN = /^(savasci|suikastci|buyucu|sifaci)-(kadin|erkek)$/;
async function b2dBol() {
  const cikti = {}, rapor = {};
  for (const h of B2D_BOL) {
    const r = `js/b2d-${h}.js`; GIRDI.add(r);
    const B = (await import(pathToFileURL(path.join(KOK, r)).href + '?t=' + Date.now())).B;
    const bas = `// OTOMATİK ÜRETİLİR (tools/paket/paketle.mjs "b2d bölme") — elle düzenleme. Kaynak: ${r} (gövdeler aynen). PERFORMANS.md 2. tur.\n`;
    const yaz2 = (ad, obj) => { const t = bas + `export const B = ${JSON.stringify(obj)};\n`; cikti[ad] = hazirla(ad, t); };
    const y = {}; rapor[h] = { kahraman: 0, yaratik: 0 };
    for (const [k, v] of Object.entries(B)) { if (B2D_KAHRAMAN.test(k)) { yaz2(`js/b2d-${h}-k-${k}.js`, { [k]: v }); rapor[h].kahraman++; } else { y[k] = v; rapor[h].yaratik++; } }
    yaz2(`js/b2d-${h}-y.js`, y);
  }
  return { cikti, rapor };
}

// V51 HUD V2.1 (js/v51-hud21-png.js KAYNAK: { ortak, sancak, ocak }) yayında halk başına: js/v51-hud21-<halk>.js = { ortak, <halk> }
// (gövdeler aynen; ui-hub.js yalnız oynanan halkınkini ister — öbür halkın ~0,24 MB'ı inmez).
async function hud21Bol() {
  const r = 'js/v51-hud21-png.js'; GIRDI.add(r); const cikti = {};
  const H = (await import(pathToFileURL(path.join(KOK, r)).href + '?t=' + Date.now())).default;
  for (const h of ['sancak', 'ocak']) { const ad = `js/v51-hud21-${h}.js`;
    const t = `// OTOMATİK ÜRETİLİR (tools/paket/paketle.mjs "hud21 bölme") — elle düzenleme. Kaynak: ${r} (gövdeler aynen). PERFORMANS.md 2. tur.\nexport default ${JSON.stringify({ ortak: H.ortak, [h]: H[h] })};\n`;
    cikti[ad] = hazirla(ad, t); }
  return { cikti };
}

// ---------------- ana akış ----------------
const IK = ikiliUret(), B2 = await b2dBol(), H21 = await hud21Bol();
const kaynak = oku('kaynak.html'); GIRDI.add('kaynak.html');
const S = stilBolgesi(kaynak), G = girisModulleri(kaynak);

// 1) CSS
const C = cssIsle(S.ogeler);
const stilMin = (await esbuild.transform(C.stil, { loader: 'css', minifyWhitespace: true, charset: 'utf8', logLevel: 'silent' }));
for (const w of stilMin.warnings) uyar.push('esbuild css: ' + w.text);
const stilAd = `css/pk-stil-${kisa(stilMin.code)}.css`, gorselAd = `css/pk-gorsel-${kisa(C.gorselCss)}.css`, karAd = `css/pk-karakter-${kisa(C.karCss)}.css`;

// 2) JS 1. aşama: giriş modülleri (main.js + hooks) ve statik bağımlılıkları
const girisYollari = G.yollar; // ['js/main.js', 'js/v51-neon-ui-hooks.js']
const kesif1 = await esbuild.build({ ...ESB, minify: false, stdin: { contents: girisYollari.map(y => `import './${y}';`).join('\n'), resolveDir: KOK, sourcefile: '<kesif1>' }, plugins: [eklenti({ asama1: true })] });
const s1Liste = metaGirdiler(kesif1.metafile);
const s1 = new Map(); // modül → [[iç ad, dış (önekli) ad]]
for (const m of s1Liste) s1.set(m, (await disaAktarimlar(m)).map(e => [e, `${kimlik(m)}$${e === 'default' ? 'default' : e}`]));
const s1Giris = girisYollari.map(y => `import './${y}';`).join('\n') + '\n' + [...s1].filter(([, e]) => e.length).map(([m, e]) => `export { ${e.map(([ic, dis]) => `${ic === 'default' ? 'default' : ic} as ${dis}`).join(', ')} } from './${m}';`).join('\n');
const b1 = await esbuild.build({ ...ESB, stdin: { contents: s1Giris, resolveDir: KOK, sourcefile: '<pk-giris>' }, plugins: [eklenti({ asama1: true })] });
const giris = b1.outputFiles[0].text, girisAd = `js/pk-giris-${kisa(giris)}.js`;
if (s1Liste.includes('js/oyun-yukle.js') || s1Liste.includes('js/ui-core.js')) hata('1. aşama paketine oyunun geri kalanı sızdı (oyun-yukle/ui-core): ' + s1Liste.length + ' modül');

// 3) JS 2. aşama: oyun-yukle.js'ten ulaşılan her şey (1. aşamadakiler hariç). Test/geliştirme için dış yüzler (import haritası).
const kesif2 = await esbuild.build({ ...ESB, minify: false, entryPoints: [path.join(KOK, 'js/oyun-yukle.js')], plugins: [eklenti({ s1, s1Dosya: './' + path.posix.basename(girisAd) })] });
const s2Statik = statikKume(kesif2.metafile, [Object.keys(kesif2.metafile.inputs).find(k => k.endsWith('js/oyun-yukle.js'))]);
const s2Tum = metaGirdiler(kesif2.metafile);
// sayfadan import('/js/…') ile modüle erişen test/araçlar (dış yüz gerekir): depoda ara
const yuzIstek = new Set();
const ara = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name);
  if (e.isDirectory()) { if (!['node_modules', 'son-kosu', '.git'].includes(e.name)) ara(p); continue; }
  if (!/\.(m?js|cjs)$/.test(e.name)) continue; const s = fs.readFileSync(p, 'utf8'); for (const m of s.matchAll(/import\(\s*['"`]\/((?:js|shared)\/[\w./-]+\.js)['"`]/g)) yuzIstek.add(m[1]); } };
// Yalnız test/ ve tools/ taranır; docs/ altındaki kanıt/denetim dosyaları ürün paketi hash'ini değiştirmemelidir
for (const d of ['test', 'tools']) if (fs.existsSync(path.join(KOK, '..', d))) ara(path.join(KOK, '..', d));
const yuz2 = [...yuzIstek].filter(m => s2Statik.has(m) && !s1.has(m)).sort();
const yuz1 = [...yuzIstek].filter(m => s1.has(m)).sort();
const yuzYok = [...yuzIstek].filter(m => !s1.has(m) && !s2Statik.has(m)).sort();
const yuz2Ad = {}; for (const m of yuz2) yuz2Ad[m] = (await disaAktarimlar(m)).map(e => [e, `${kimlik(m)}$${e === 'default' ? 'default' : e}`]);
const s2Giris = `export * from './js/oyun-yukle.js';\n` + yuz2.filter(m => yuz2Ad[m].length).map(m => `export { ${yuz2Ad[m].map(([ic, dis]) => `${ic === 'default' ? 'default' : ic} as ${dis}`).join(', ')} } from './${m}';`).join('\n');
const b2 = await esbuild.build({ ...ESB, stdin: { contents: s2Giris, resolveDir: KOK, sourcefile: '<pk-oyun>' }, plugins: [eklenti({ s1, s1Dosya: './' + path.posix.basename(girisAd) })] });
const oyun = b2.outputFiles[0].text, oyunAd = `js/pk-oyun-${kisa(oyun)}.js`;
// 2. aşamada yalnız tembel (dinamik) ulaşılan modüller paketin içinde tembel kalır (esbuild __esm sarmalı)
const s2Tembel = s2Tum.filter(m => !s2Statik.has(m) && !s1.has(m));

// 4) çıktı kümesini ve giriş belgesini bellekte tamamla
hazirla(stilAd, stilMin.code); hazirla(gorselAd, C.gorselCss); hazirla(karAd, C.karCss); hazirla(girisAd, giris); hazirla(oyunAd, oyun);
// import haritası: dd-giris / dd-oyun + test dış yüzleri (data: modülü, canlı bağ) + paketlenmiş diğer kaynaklar → bilinçli 404
const veri = s => 'data:text/javascript,' + encodeURIComponent(s).replace(/%20/g, ' ').replace(/%2C/g, ',').replace(/%7B/g, '{').replace(/%7D/g, '}').replace(/%24/g, '$').replace(/%27/g, "'");
const imap = { imports: { 'dd-giris': './' + girisAd, 'dd-oyun': './' + oyunAd } };
for (const m of yuz1) if (s1.get(m).length) imap.imports['./' + m] = veri(`export{${s1.get(m).map(([ic, dis]) => `${dis} as ${ic}`).join(',')}}from'dd-giris'`);
for (const m of yuz2) if (yuz2Ad[m].length) imap.imports['./' + m] = veri(`export{${yuz2Ad[m].map(([ic, dis]) => `${dis} as ${ic}`).join(',')}}from'dd-oyun'`);
for (const [r, v] of [...disSurum].sort()) imap.imports['./' + r] = `./${r}?v=${v}`; // düz adla istenirse (test/araç) paketle AYNI örnek
const paketlenen = [...new Set([...s1Liste, ...s2Tum])].filter(m => !disMi(m)).sort();
for (const m of paketlenen) if (!imap.imports['./' + m]) imap.imports['./' + m] = './' + m + '#paketli-yayinda-yok';
const onYukle = [girisAd, ...Object.values(b1.metafile.outputs)[0].imports.filter(i => i.external && i.kind === 'import-statement' && i.path.startsWith('./')).map(i => 'js/' + i.path.slice(2))];
const index = indexUret(kaynak, { stil: stilAd, giris: girisAd, onYukle, paket: { oyun: oyunAd, on: [...new Set(Object.values(b2.metafile.outputs)[0].imports.filter(i => i.external && i.kind === 'import-statement' && i.path.includes('?v=')).map(i => path.posix.normalize('js/' + i.path)))].filter(u => !onYukle.includes(u)), css: [gorselAd], cssOn: [karAd] }, importmap: imap });
hazirla('index.html', index);

// 5) durum.json
const cssDosyalari = S.ogeler.filter(o => o.tur === 'dosya').map(o => o.href);
const kaynakYalniz = [...new Set(['kaynak.html', ...paketlenen, ...cssDosyalari, ...IKILI.map(t => t.kaynak), ...B2D_BOL.map(h => `js/b2d-${h}.js`), 'js/v51-hud21-png.js'])].sort(); // ikili görsellerin ve bölünen b2d paketlerinin kaynakları yayına girmez
const girdiler = [...GIRDI].sort();
const ciktilar = {}; Object.assign(ciktilar, IK.cikti, B2.cikti, H21.cikti);
for (const r of [stilAd, gorselAd, karAd, girisAd, oyunAd, 'index.html']) ciktilar[r] = sha(baytOku(r));
const durum = {
  aciklama: 'tools/paket/paketle.mjs çıktısı — elle düzenleme. Bayatlık testi: test/statik/paket_taze.mjs',
  esbuild: esbuild.version, kaynak_karmasi: hazirKaynakKarmasi(girdiler), girdiler, ciktilar,
  paketler: { giris: girisAd, oyun: oyunAd, stil: stilAd, gorsel: gorselAd, karakter: karAd },
  ikili: IK.rapor, b2d_bolme: B2.rapor,
  paket_girdileri: { [girisAd]: [...s1Liste].sort(), [oyunAd]: s2Tum.filter(m => !s1.has(m) && !disMi(m)).sort(), [stilAd]: ['kaynak.html', ...cssDosyalari] },
  asama1_moduller: s1Liste.sort(), asama2_tembel: s2Tembel.sort(), dis_surumlu: Object.fromEntries([...disSurum].sort()),
  yuzler: { giris: yuz1, oyun: yuz2, erisilemez: yuzYok }, kaynak_yalniz: kaynakYalniz,
  oyun_en_buyuk: Object.entries(Object.values(b2.metafile.outputs)[0].inputs).map(([k, v]) => [k.includes('<') ? k : rel(path.resolve(k)), v.bytesInOutput]).sort((a, b) => b[1] - a[1]).slice(0, 25),
  css: C.rapor && { ...C.rapor, secici_ornek: undefined },
};
const durumMetni = JSON.stringify(durum, null, 1) + '\n';
const cssRaporu = JSON.stringify(C.rapor.secici_ornek, null, 0).replace(/\],\[/g, '],\n[');

// Eski dosya listesini de yazmadan önce çıkar. Yalnız bu üreticinin çıktı aileleri temizlenir.
const eskiler = [];
const ikiliEskileri = d => {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) ikiliEskileri(p); else if (!HAZIR.has(rel(p))) eskiler.push(p);
  }
};
ikiliEskileri(path.join(KOK, IKILI_DIZIN));
for (const d of ['js', 'css']) for (const f of fs.readdirSync(path.join(KOK, d))) {
  if (/^pk-[a-z]+-[0-9a-f]{10}\.(js|css)$/.test(f) || (d === 'js' && /^b2d-(sancak|ocak)-(y|k-[a-z-]+)\.js$/.test(f))) {
    const r = `${d}/${f}`; if (!HAZIR.has(r)) eskiler.push(path.join(KOK, r));
  }
}
// Giriş belgesi en son değiştirilir; temizlik ancak bütün yeni dosyalar yazıldıktan sonra yapılır.
ciktilariYaz([
  ...[...HAZIR].filter(([r]) => r !== 'index.html').map(([r, b]) => [path.join(KOK, r), b]),
  [DURUM_YOLU, durumMetni], [path.join(ARAC_DIZIN, 'css-ertelenen.json'), cssRaporu],
  [path.join(KOK, 'index.html'), HAZIR.get('index.html')],
]);
for (const p of eskiler) fs.rmSync(p, { force: true });
const kb = s => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';
console.log(JSON.stringify({ giris: [girisAd, kb(giris), s1Liste.length + ' modül'], oyun: [oyunAd, kb(oyun), s2Tum.length + ' modül (' + s2Tembel.length + ' tembel)'],
  stil: [stilAd, kb(stilMin.code)], gorsel: [gorselAd, kb(C.gorselCss)], karakter: [karAd, kb(C.karCss)], ikili: IK.rapor, index: kb(index), dis_surumlu: disSurum.size, yuzler: { giris: yuz1, oyun: yuz2, erisilemez: yuzYok },
  kaynak_yalniz: kaynakYalniz.length, css: { ...C.rapor, secici_ornek: undefined }, uyari: uyar }, null, 1));
