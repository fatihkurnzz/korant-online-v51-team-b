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
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs [oyun-son]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { sha, kisa, AILELER, aileMi, kaynakKarmasi, indexUret, stilBolgesi, girisModulleri, DURUM_YOLU, ARAC_DIZIN } from './ortak.mjs';
const require = createRequire(import.meta.url);
const esbuild = require('esbuild'), acorn = require('acorn'), walk = require('acorn-walk');
const KOK = path.resolve(process.argv[2] || path.join(ARAC_DIZIN, '../../oyun-son'));
const rel = p => path.relative(KOK, p).split(path.sep).join('/');
const oku = r => fs.readFileSync(path.join(KOK, r), 'utf8');
const BUYUK_VERI = 20 * 1024;
const GIRDI = new Set(); // kaynak karmasına giren dosyalar (oyun-son köküne göre)
const uyar = []; const hata = m => { throw new Error(m); };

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
  if (!disSurum.has(hedefRel)) { disSurum.set(hedefRel, kisa(fs.readFileSync(path.join(KOK, hedefRel)))); GIRDI.add(hedefRel); }
  return y + '?v=' + disSurum.get(hedefRel);
};
// Paketlenmeyen (ayrı dosya kalan) modüller: hesaplanan aileler; içe aktarması olmayan (yaprak) üçüncü taraf kitaplıklar (vendor/:
// sürümler arası önbellekte kalsın); içe aktarması olmayan, > 20 KB ve çoğu dize olan saf VERİ modülleri (base64 görsel paketleri).
const disMi = r => { if (!/\.js$/.test(r)) return false; if (aileMi(r)) return true; const b = modulBilgi(r);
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
      return undefined;
    });
    b.onLoad({ filter: /.*/, namespace: 'dd-s1' }, a => ({ contents: `export { ${s1.get(a.path).map(([ic, dis]) => `${dis} as ${ic === 'default' ? 'default' : ic}`).join(', ')} } from 'DD-S1-PAKET';`, loader: 'js' }));
    b.onLoad({ filter: /\.js$/, namespace: 'file' }, a => { // hesaplanan import(): esbuild klasör taraması yapmasın (((s) => s)(…) sarmalı; değer aynı)
      const r = rel(a.path); GIRDI.add(r); const bi = modulBilgi(r); let src = fs.readFileSync(a.path, 'utf8');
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
    plugins: [{ name: 'p', setup(b) { b.onResolve({ filter: /.*/ }, a => (a.kind === 'dynamic-import' ? { path: a.path, external: true } : undefined)); b.onLoad({ filter: /\.js$/ }, a => { const bi = modulBilgi(rel(a.path)); let s = fs.readFileSync(a.path, 'utf8'); for (const h of [...bi.hes].sort((x, y) => y.bas - x.bas)) s = s.slice(0, h.bas) + '((s) => s)(' + s.slice(h.bas, h.son) + ')' + s.slice(h.son); return { contents: s, loader: 'js' }; }); } }] });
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
function cssIsle(ogeler) {
  const gorsel = new Map(); // data: URI → değişken adı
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
        rapor.ertelenen++; rapor.ertelenen_bayt_tum += deger.length; if (rapor.secici_ornek.length < 400) rapor.secici_ornek.push([o.href || 'satır içi', secici.slice(0, 160), ad]);
        yer.push({ bas: i, son, yeni: `var(${ad})` }); return;
      }
      if (/^(https?:|\/\/|\/|#|about:|blob:)/i.test(deger) || !deger) return;
      const temiz = deger.replace(/[?#].*$/, ''), ek = deger.slice(temiz.length);
      const hedef = path.posix.normalize(path.posix.join(kaynakDizin, temiz));
      if (!fs.existsSync(path.join(KOK, hedef))) { uyar.push(`CSS url yok: ${hedef} (${o.href || 'satır içi'})`); return; }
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
  const gorselCss = `:root{${[...gorsel].map(([uri, ad]) => `${ad}:url(${JSON.stringify(uri)})`).join(';')}}`;
  return { stil: parcalar.join('\n'), gorselCss, rapor: { ...rapor, benzersiz_ertelenen: gorsel.size } };
}

// ---------------- ana akış ----------------
const kaynak = oku('kaynak.html'); GIRDI.add('kaynak.html');
const S = stilBolgesi(kaynak), G = girisModulleri(kaynak);
// eski paketleri sil
for (const d of ['js', 'css']) for (const f of fs.readdirSync(path.join(KOK, d))) if (/^pk-[a-z]+-[0-9a-f]{10}\.(js|css)$/.test(f)) fs.unlinkSync(path.join(KOK, d, f));

// 1) CSS
const C = cssIsle(S.ogeler);
const stilMin = (await esbuild.transform(C.stil, { loader: 'css', minifyWhitespace: true, charset: 'utf8', logLevel: 'silent' }));
for (const w of stilMin.warnings) uyar.push('esbuild css: ' + w.text);
const stilAd = `css/pk-stil-${kisa(stilMin.code)}.css`, gorselAd = `css/pk-gorsel-${kisa(C.gorselCss)}.css`;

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
for (const d of ['test', 'tools', 'docs']) if (fs.existsSync(path.join(KOK, '..', d))) ara(path.join(KOK, '..', d));
const yuz2 = [...yuzIstek].filter(m => s2Statik.has(m) && !s1.has(m)).sort();
const yuz1 = [...yuzIstek].filter(m => s1.has(m)).sort();
const yuzYok = [...yuzIstek].filter(m => !s1.has(m) && !s2Statik.has(m)).sort();
const yuz2Ad = {}; for (const m of yuz2) yuz2Ad[m] = (await disaAktarimlar(m)).map(e => [e, `${kimlik(m)}$${e === 'default' ? 'default' : e}`]);
const s2Giris = `export * from './js/oyun-yukle.js';\n` + yuz2.filter(m => yuz2Ad[m].length).map(m => `export { ${yuz2Ad[m].map(([ic, dis]) => `${ic === 'default' ? 'default' : ic} as ${dis}`).join(', ')} } from './${m}';`).join('\n');
const b2 = await esbuild.build({ ...ESB, stdin: { contents: s2Giris, resolveDir: KOK, sourcefile: '<pk-oyun>' }, plugins: [eklenti({ s1, s1Dosya: './' + path.posix.basename(girisAd) })] });
const oyun = b2.outputFiles[0].text, oyunAd = `js/pk-oyun-${kisa(oyun)}.js`;
// 2. aşamada yalnız tembel (dinamik) ulaşılan modüller paketin içinde tembel kalır (esbuild __esm sarmalı)
const s2Tembel = s2Tum.filter(m => !s2Statik.has(m) && !s1.has(m));

// 4) yaz
const yaz = (r, s) => fs.writeFileSync(path.join(KOK, r), s);
yaz(stilAd, stilMin.code); yaz(gorselAd, C.gorselCss); yaz(girisAd, giris); yaz(oyunAd, oyun);
// import haritası: dd-giris / dd-oyun + test dış yüzleri (data: modülü, canlı bağ) + paketlenmiş diğer kaynaklar → bilinçli 404
const veri = s => 'data:text/javascript,' + encodeURIComponent(s).replace(/%20/g, ' ').replace(/%2C/g, ',').replace(/%7B/g, '{').replace(/%7D/g, '}').replace(/%24/g, '$').replace(/%27/g, "'");
const imap = { imports: { 'dd-giris': './' + girisAd, 'dd-oyun': './' + oyunAd } };
for (const m of yuz1) if (s1.get(m).length) imap.imports['./' + m] = veri(`export{${s1.get(m).map(([ic, dis]) => `${dis} as ${ic}`).join(',')}}from'dd-giris'`);
for (const m of yuz2) if (yuz2Ad[m].length) imap.imports['./' + m] = veri(`export{${yuz2Ad[m].map(([ic, dis]) => `${dis} as ${ic}`).join(',')}}from'dd-oyun'`);
for (const [r, v] of [...disSurum].sort()) imap.imports['./' + r] = `./${r}?v=${v}`; // düz adla istenirse (test/araç) paketle AYNI örnek
const paketlenen = [...new Set([...s1Liste, ...s2Tum])].filter(m => !disMi(m)).sort();
for (const m of paketlenen) if (!imap.imports['./' + m]) imap.imports['./' + m] = './' + m + '#paketli-yayinda-yok';
const onYukle = [girisAd, ...Object.values(b1.metafile.outputs)[0].imports.filter(i => i.external && i.kind === 'import-statement' && i.path.startsWith('./')).map(i => 'js/' + i.path.slice(2))];
const index = indexUret(kaynak, { stil: stilAd, giris: girisAd, onYukle, paket: { oyun: oyunAd, on: [...new Set(Object.values(b2.metafile.outputs)[0].imports.filter(i => i.external && i.kind === 'import-statement' && i.path.includes('?v=')).map(i => path.posix.normalize('js/' + i.path)))].filter(u => !onYukle.includes(u)), css: [gorselAd] }, importmap: imap });
yaz('index.html', index);

// 5) durum.json
const cssDosyalari = S.ogeler.filter(o => o.tur === 'dosya').map(o => o.href);
const kaynakYalniz = [...new Set(['kaynak.html', ...paketlenen, ...cssDosyalari])].sort();
const girdiler = [...GIRDI].sort();
const ciktilar = {}; for (const r of [stilAd, gorselAd, girisAd, oyunAd, 'index.html']) ciktilar[r] = sha(fs.readFileSync(path.join(KOK, r)));
const durum = {
  aciklama: 'tools/paket/paketle.mjs çıktısı — elle düzenleme. Bayatlık testi: test/statik/paket_taze.mjs',
  esbuild: esbuild.version, kaynak_karmasi: kaynakKarmasi(KOK, girdiler), girdiler, ciktilar,
  paketler: { giris: girisAd, oyun: oyunAd, stil: stilAd, gorsel: gorselAd },
  paket_girdileri: { [girisAd]: [...s1Liste].sort(), [oyunAd]: s2Tum.filter(m => !s1.has(m) && !disMi(m)).sort(), [stilAd]: ['kaynak.html', ...cssDosyalari] },
  asama1_moduller: s1Liste.sort(), asama2_tembel: s2Tembel.sort(), dis_surumlu: Object.fromEntries([...disSurum].sort()),
  yuzler: { giris: yuz1, oyun: yuz2, erisilemez: yuzYok }, kaynak_yalniz: kaynakYalniz,
  oyun_en_buyuk: Object.entries(Object.values(b2.metafile.outputs)[0].inputs).map(([k, v]) => [k.includes('<') ? k : rel(path.resolve(k)), v.bytesInOutput]).sort((a, b) => b[1] - a[1]).slice(0, 25),
  css: C.rapor && { ...C.rapor, secici_ornek: undefined },
};
fs.writeFileSync(DURUM_YOLU, JSON.stringify(durum, null, 1) + '\n');
fs.writeFileSync(path.join(ARAC_DIZIN, 'css-ertelenen.json'), JSON.stringify(C.rapor.secici_ornek, null, 0).replace(/\],\[/g, '],\n['));
const kb = s => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';
console.log(JSON.stringify({ giris: [girisAd, kb(giris), s1Liste.length + ' modül'], oyun: [oyunAd, kb(oyun), s2Tum.length + ' modül (' + s2Tembel.length + ' tembel)'],
  stil: [stilAd, kb(stilMin.code)], gorsel: [gorselAd, kb(C.gorselCss)], index: kb(index), dis_surumlu: disSurum.size, yuzler: { giris: yuz1, oyun: yuz2, erisilemez: yuzYok },
  kaynak_yalniz: kaynakYalniz.length, css: { ...C.rapor, secici_ornek: undefined }, uyari: uyar }, null, 1));
