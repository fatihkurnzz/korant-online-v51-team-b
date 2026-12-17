// Unity'nin Jint köprüsünün ihtiyaç duyduğu oyun-son/shared modüllerinin içe aktarma kapanışını (import closure)
// Unity StreamingAssets'e kopyalar.
// Kullanım (depo kökünden): node unity/tools/js_esitle.mjs [--denetle]
//   --denetle: hiçbir şey yazmaz; kopya güncel değilse çıkış kodu 1 (CI ayrıca `git status --porcelain` ile de bakar).
// Çıktı: unity/KorantKesit/Assets/StreamingAssets/js/shared/<dosyalar> + js/liste.json (shared'e göre göreli adlar, sıralı).
// Android'de StreamingAssets APK içindedir, dizin listelenemez; Unity liste.json'u okuyup dosyaları tek tek yükler.
//
// Girişler:
//  1) Köprülerin doğrudan yüklediği modüller (GIRIS): battle.js (SavasMotoru), world.js + calc.js + account.js + memstore.js
//     (DunyaMotoru: dispatch, hesap işlemleri, bellek deposu, görünüm hesapları).
//  2) Ekranların kullandığı shared modülleri: oyun-son/js altındaki kaynak dosyalarda (paketlenmiş pk-*.js hariç)
//     '../shared/x.js' biçimindeki her içe aktarma otomatik giriş olur. Unity ekranları aynı türetilmiş değerleri Jint'ten alır.
// Kapanış bunlardan göreli import/export-from zinciriyle hesaplanır.
//
// Node'a özgü bağımlılıklar (fs, crypto, process …) Jint'te YOKTUR. Kör kopya yapılmaz:
//  - Bir modül 'node:*', Node yerleşik modül adı ya da başka bir paket adı içe aktarıyorsa → HATA (zincir yazdırılır).
//  - SUNUCU_OZGU listesindeki modül kopyalanmaz ve izlenmez. Ama kapanıştaki başka bir modül onu içe aktarıyorsa → HATA
//    (aksi hâlde Unity'de modül yüklenirken patlardı). Ekran taramasından gelen girişse yalnız atlanır.
//  - Kodda (yorum ve dizgi dışında) Node globali (process, Buffer, require, __dirname, global, setImmediate …) → HATA.
//  - Jint'in sağlamadığı web/Node globalleri (structuredClone, setTimeout, crypto, TextEncoder, Intl, fetch …): köprü bir
//    eşdeğer (shim) sağlıyorsa bilgi, sağlamıyorsa HATA.
// Hata varsa hiçbir dosya yazılmaz.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, relative, posix, sep } from 'node:path';
import { builtinModules } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = resolve(ROOT, 'oyun-son', 'shared');
const EKRAN = resolve(ROOT, 'oyun-son', 'js');
const OUT = resolve(ROOT, 'unity', 'KorantKesit', 'Assets', 'StreamingAssets', 'js');
const DENETLE = process.argv.includes('--denetle');

// Ad üreticisi ekranlardan bağımsızdır. Yalnız shared köküne göre import yolunu düzelt.
// Aynı bağımlılık ve global denetimi bu modül için de geçerli.
const ZAR = 'ad-zar.js';
if (existsSync(resolve(SRC, ZAR))) throw Error('Ad üreticisiyle aynı adlı shared modülü');
const zar = readFileSync(resolve(EKRAN, ZAR), 'utf8');
if (!zar.includes("'../shared/roster.js'")) throw Error('Ad üreticisi bağımlılığı değişti');
const kaynak = rel => rel === ZAR ? Buffer.from(zar.replace("'../shared/roster.js'", "'./roster.js'")) : readFileSync(resolve(SRC, rel));
const GIRIS = [ZAR, 'battle.js', 'world.js', 'calc.js', 'account.js', 'memstore.js'];
// Yalnız sunucuda çalışan, Unity'ye hiç taşınmayacak shared modülleri: ad → neden. Bugün shared/ içinde yok (Node bağımlılığı
// taşıyan bütün sunucu kodu sunucu/ altındadır: auth.mjs, store-*.mjs, sunucu.mjs). Bir tane eklenirse buraya yazılır;
// kapanıştaki hiçbir modülün onu içe aktarmadığı her çalıştırmada doğrulanır.
const SUNUCU_OZGU = new Map([
  // ['ornek-sunucu.js', 'node:crypto ile jeton üretir; yalnız sunucu.mjs kullanır'],
]);
// Köprülerin Jint içinde sağladığı eşdeğerler (DunyaMotoru köprüsü). Buraya ancak shim yazılınca eklenir.
const SHIM = new Map([['structuredClone', 'DunyaMotoru köprüsü: düz veri için yapısal kopya (world.js coop.join anlık görüntüsü)']]);
const NODE_GLOBAL = ['process', 'Buffer', 'require', '__dirname', '__filename', 'global', 'setImmediate', 'module', 'exports'];
const WEB_GLOBAL = ['structuredClone', 'setTimeout', 'setInterval', 'clearTimeout', 'queueMicrotask', 'crypto', 'TextEncoder', 'TextDecoder',
  'Intl', 'fetch', 'performance', 'atob', 'btoa', 'window', 'document', 'localStorage', 'navigator', 'WeakRef', 'SharedArrayBuffer', 'Atomics'];
const NODE_YERLESIK = new Set(builtinModules.flatMap(m => [m, 'node:' + m]));

// Yorumları (dizgiler/şablonlar korunarak) boşlukla değiştirir; böylece yorum içindeki "import" eşleşmez.
// dizgileriDeSil: dizgi/şablon içeriklerini de boşaltır (global kullanım taraması için; şablon içi ${} kaba geçilir).
function yorumsuz(src, dizgileriDeSil = false) {
  let out = '', i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2), j = e < 0 ? n : e + 2; out += src.slice(i, j).replace(/[^\n]/g, ' '); i = j; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; } // içe aktarma bildirimleri için yeterli
      const parca = src.slice(i, j + 1);
      out += dizgileriDeSil ? c + parca.slice(1, -1).replace(/[^\n]/g, ' ') + c : parca;
      i = j + 1; continue;
    }
    out += c; i++;
  }
  return out;
}

function bagimliliklar(dosya, src) {
  const s = yorumsuz(src), set = [];
  const re = [
    /(?:^|[;\n}])\s*(?:import|export)\s+(?:type\s+)?[\w$*{},\s]*?\bfrom\s*(['"])([^'"]+)\1/g, // import x from '…' / export {…} from '…' / export * from '…'
    /(?:^|[;\n}])\s*import\s*(['"])([^'"]+)\1/g, // yan etkili import '…'
  ];
  for (const r of re) for (const m of s.matchAll(r)) set.push(m[2]);
  if (/\bimport\s*\(/.test(s)) throw new Error(`${dosya}: dinamik import() desteklenmiyor`);
  return set;
}

// Kodda geçen global adlar (özellik erişimi "x.process" ve nesne anahtarı "process:" sayılmaz)
function globaller(src, adlar) {
  const s = yorumsuz(src, true), bulunan = new Set();
  for (const ad of adlar) if (new RegExp(`(^|[^\\w$.])${ad}(?![\\w$])(?!\\s*:)`, 'm').test(s)) bulunan.add(ad);
  return bulunan;
}

const hatalar = [], bilgi = [];
const zincir = (rel, ebeveyn) => { const z = [rel]; for (let x = ebeveyn.get(rel); x; x = ebeveyn.get(x)) z.unshift(x); return z.join(' → '); };

// ---- 2) ekran girişleri ----
const ekranGiris = new Set();
for (const f of readdirSync(EKRAN).sort()) {
  if (!f.endsWith('.js') || f.startsWith('pk-')) continue; // pk-*: paketleyicinin ürettiği yayın demeti (kaynak değil)
  const s = yorumsuz(readFileSync(resolve(EKRAN, f), 'utf8'));
  for (const m of s.matchAll(/\bfrom\s*(['"])\.\.\/shared\/([^'"]+)\1|(?:^|[;\n}])\s*import\s*(['"])\.\.\/shared\/([^'"]+)\3/g)) ekranGiris.add(posix.normalize(m[2] ?? m[4]));
}

// ---- kapanış ----
const gorulen = new Set(), ebeveyn = new Map(), kuyruk = [...GIRIS];
for (const g of [...ekranGiris].sort()) {
  if (SUNUCU_OZGU.has(g)) { bilgi.push(`ekran girişi atlandı (sunucuya özgü): ${g}`); continue; }
  kuyruk.push(g);
}
while (kuyruk.length) {
  const rel = kuyruk.shift();
  if (gorulen.has(rel)) continue;
  const tam = resolve(SRC, rel);
  if (!tam.startsWith(SRC + sep)) { hatalar.push(`shared dışına içe aktarma: ${zincir(rel, ebeveyn)}`); continue; }
  if (rel !== ZAR && !existsSync(tam)) { hatalar.push(`bulunamadı: ${zincir(rel, ebeveyn)}`); continue; }
  if (SUNUCU_OZGU.has(rel)) { hatalar.push(`sunucuya özgü modül (${SUNUCU_OZGU.get(rel)}) Unity kapanışından içe aktarılıyor: ${zincir(rel, ebeveyn)}`); continue; }
  gorulen.add(rel);
  const src = kaynak(rel).toString('utf8');
  for (const sp of bagimliliklar(rel, src)) {
    if (!sp.startsWith('./') && !sp.startsWith('../')) {
      hatalar.push(NODE_YERLESIK.has(sp)
        ? `Node'a özgü içe aktarma '${sp}': ${zincir(rel, ebeveyn)} (Jint'te yok; modülü SUNUCU_OZGU'ya ekleyip içe aktaranları ayırın ya da bağımlılığı sunucu/'ya taşıyın)`
        : `paket içe aktarma desteklenmiyor '${sp}': ${zincir(rel, ebeveyn)}`);
      continue;
    }
    const hedef = posix.normalize(posix.join(posix.dirname(rel), sp));
    if (!ebeveyn.has(hedef) && !gorulen.has(hedef) && !GIRIS.includes(hedef)) ebeveyn.set(hedef, rel);
    kuyruk.push(hedef);
  }
  for (const g of globaller(src, NODE_GLOBAL)) hatalar.push(`Node globali '${g}' kullanılıyor: ${zincir(rel, ebeveyn)}`);
  for (const g of globaller(src, WEB_GLOBAL)) {
    if (SHIM.has(g)) bilgi.push(`${rel}: '${g}' → ${SHIM.get(g)}`);
    else hatalar.push(`Jint'te olmayan global '${g}' kullanılıyor (köprüde eşdeğeri yok): ${zincir(rel, ebeveyn)}`);
  }
}

if (hatalar.length) {
  console.error(`js_esitle: ${hatalar.length} sorun, hiçbir şey yazılmadı:\n  - ${hatalar.join('\n  - ')}`);
  process.exit(1);
}

const liste = [...gorulen].sort();
const listeMetni = JSON.stringify(liste, null, 1) + '\n';
for (const b of bilgi) console.log('bilgi: ' + b);
const ekranEk = [...ekranGiris].filter(g => !GIRIS.includes(g)).length;

if (DENETLE) {
  const fark = [];
  const eski = existsSync(resolve(OUT, 'liste.json')) ? readFileSync(resolve(OUT, 'liste.json'), 'utf8') : '';
  if (eski !== listeMetni) fark.push('liste.json');
  for (const rel of liste) {
    const h = resolve(OUT, 'shared', rel);
    if (!existsSync(h) || !readFileSync(h).equals(kaynak(rel))) fark.push('shared/' + rel);
  }
  const fazla = [];
  const tara = (d, on) => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const r = on ? on + '/' + e.name : e.name;
      if (e.isDirectory()) tara(resolve(d, e.name), r);
      else if (!e.name.endsWith('.meta') && !liste.includes(r)) fazla.push('shared/' + r + ' (fazla)');
    }
  };
  tara(resolve(OUT, 'shared'), '');
  if (fark.length || fazla.length) { console.error(`js_esitle --denetle: kopya güncel değil: ${[...fark, ...fazla].join(', ')}\n  Düzeltme: node unity/tools/js_esitle.mjs`); process.exit(1); }
  console.log(`js_esitle --denetle: ${liste.length} dosya güncel`);
  process.exit(0);
}

rmSync(resolve(OUT, 'shared'), { recursive: true, force: true });
for (const rel of liste) {
  const hedef = resolve(OUT, 'shared', rel);
  mkdirSync(dirname(hedef), { recursive: true });
  writeFileSync(hedef, kaynak(rel));
}
writeFileSync(resolve(OUT, 'liste.json'), listeMetni);
console.log(`${liste.length} dosya → ${relative(ROOT, OUT)} (giriş: ${GIRIS.join(', ')} + ${ekranEk} ekran modülü)`);
console.log(liste.join(', '));
