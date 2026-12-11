// battle.js'in içe aktarma kapanışını (import closure) oyun-son/shared'den Unity StreamingAssets'e kopyalar.
// Kullanım (depo kökünden): node unity/tools/js_esitle.mjs
// Çıktı: unity/KorantKesit/Assets/StreamingAssets/js/shared/<dosyalar> + js/liste.json (shared'e göre göreli adlar).
// Android'de StreamingAssets APK içindedir, dizin listelenemez; Unity liste.json'u okuyup dosyaları tek tek yükler.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname, relative, posix, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = resolve(ROOT, 'oyun-son', 'shared');
const OUT = resolve(ROOT, 'unity', 'KorantKesit', 'Assets', 'StreamingAssets', 'js');
const GIRIS = ['battle.js'];

// Yorumları (dizgiler/şablonlar korunarak) boşlukla değiştirir; böylece yorum içindeki "import" eşleşmez.
function yorumsuz(src) {
  let out = '', i = 0, n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2), j = e < 0 ? n : e + 2; out += src.slice(i, j).replace(/[^\n]/g, ' '); i = j; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; } // şablon içi ${} kaba geçilir; içe aktarma bildirimleri için yeterli
      out += src.slice(i, j + 1); i = j + 1; continue;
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
  for (const sp of set) if (!sp.startsWith('./') && !sp.startsWith('../')) throw new Error(`${dosya}: paket içe aktarma desteklenmiyor: ${sp}`);
  return set;
}

const gorulen = new Set(), kuyruk = [...GIRIS];
while (kuyruk.length) {
  const rel = kuyruk.shift();
  if (gorulen.has(rel)) continue;
  const tam = resolve(SRC, rel);
  if (!tam.startsWith(SRC + sep)) throw new Error(`shared dışına içe aktarma: ${rel}`);
  if (!existsSync(tam)) throw new Error(`bulunamadı: ${rel}`);
  gorulen.add(rel);
  for (const sp of bagimliliklar(rel, readFileSync(tam, 'utf8'))) kuyruk.push(posix.normalize(posix.join(posix.dirname(rel), sp)));
}

const liste = [...gorulen].sort();
rmSync(resolve(OUT, 'shared'), { recursive: true, force: true });
for (const rel of liste) {
  const hedef = resolve(OUT, 'shared', rel);
  mkdirSync(dirname(hedef), { recursive: true });
  writeFileSync(hedef, readFileSync(resolve(SRC, rel)));
}
writeFileSync(resolve(OUT, 'liste.json'), JSON.stringify(liste, null, 1) + '\n');
console.log(`${liste.length} dosya → ${relative(ROOT, OUT)}: ${liste.join(', ')}`);
