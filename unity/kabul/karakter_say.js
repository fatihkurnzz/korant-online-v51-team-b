// Oyunda görünen ASCII dışı karakterlerin frekansı → unity/tools/karakter_kumesi.txt (YaziTipiUretici.cs okur).
// Taranan: oyun-son/js/**/*.js (pk-* paket kopyaları hariç; i18n dahil) ve oyun-son/shared/*.js — yalnız dize ve şablon dizesi
// belirteçleri (yorumlar sayılmaz; acorn tokenizer); oyun-son/css/*.css (pk-* hariç) content: dizeleri; oyun-son/kaynak.html görünür metni.
// Kullanım (depo kökünden): node unity/kabul/karakter_say.js
const fs = require('fs'); const path = require('path'); const acorn = require('acorn');
const KOK = path.resolve(__dirname, '..', '..'); const OS = path.join(KOK, 'oyun-son');
const say = new Map(); const nerede = new Map(); let dosya = 0, hataliDosya = [];
const ekle = (metin, ad) => { for (const ch of metin) { const c = ch.codePointAt(0); if (c < 0x80) continue; say.set(ch, (say.get(ch) || 0) + 1); if (!nerede.has(ch)) nerede.set(ch, new Set()); if (nerede.get(ch).size < 3) nerede.get(ch).add(ad); } };
const jsDosyalari = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? jsDosyalari(path.join(d, e.name)) : /\.m?js$/.test(e.name) && !/^pk-/.test(e.name) ? [path.join(d, e.name)] : []);
for (const f of [...jsDosyalari(path.join(OS, 'js')), ...jsDosyalari(path.join(OS, 'shared'))]) {
  const src = fs.readFileSync(f, 'utf8'); const ad = path.relative(KOK, f); dosya++;
  try { for (const t of acorn.tokenizer(src, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true })) if (t.type.label === 'string' || t.type.label === 'template') ekle(String(t.value), ad); }
  catch (e) { hataliDosya.push(ad + ': ' + e.message); ekle(src.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, ''), ad); } // ayrıştırılamazsa yorumlar kaba biçimde atılır
}
for (const f of fs.readdirSync(path.join(OS, 'css')).filter(f => f.endsWith('.css') && !/^pk-/.test(f))) {
  const src = fs.readFileSync(path.join(OS, 'css', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); dosya++;
  for (const m of src.matchAll(/content\s*:\s*(["'])((?:\\.|(?!\1).)*)\1/g)) ekle(m[2].replace(/\\([0-9a-fA-F]{1,6})\s?/g, (_, h) => String.fromCodePoint(parseInt(h, 16))), 'oyun-son/css/' + f);
}
{ const h = fs.readFileSync(path.join(OS, 'kaynak.html'), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' '); ekle(h, 'oyun-son/kaynak.html'); dosya++; }

const hex = c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(0x20 + i)).join('');
const latin1 = Array.from({ length: 96 }, (_, i) => String.fromCharCode(0xA0 + i)).join('').replace('­', ''); // yumuşak tire görünmez
const tr = 'ÇçĞğİıÖöŞşÜü';
const temel = new Set([...ascii, ...latin1, ...tr]);
const gorunmez = c => /[\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFE00-\uFE0F\uFEFF]/u.test(c) || /\p{Cc}|\p{Cf}/u.test(c) || c === '\u00A0';
const sirali = [...say].sort((a, b) => b[1] - a[1]);
const oyun = sirali.filter(([c]) => !temel.has(c) && !gorunmez(c) && c.codePointAt(0) <= 0xFFFF).map(([c]) => c);
const emoji = sirali.filter(([c]) => !temel.has(c) && !gorunmez(c) && c.codePointAt(0) > 0xFFFF).map(([c]) => c);
const satir = [
  '# Korant — TextMeshPro statik SDF atlası karakter kümesi. Üretici: unity/kabul/karakter_say.js (elle düzenlemeyin; yeniden üretin).',
  '# Biçim: "#" ile başlayan satırlar yorumdur. Diğer satırlardaki tüm karakterler (satır sonu hariç) kümeye girer; YaziTipiUretici.cs böyle okur.',
  `# Taranan: ${dosya} dosya (oyun-son/js/**, oyun-son/shared/*.js dize/şablon belirteçleri; css content:; kaynak.html metni). Üretim: ${new Date().toISOString()}`,
  ...(hataliDosya.length ? ['# Belirteçlere ayrılamayan (kaba tarandı): ' + hataliDosya.length + ' dosya'] : []),
  '# Küme = ASCII 0x20-0x7E + Latin-1 0xA0-0xFF (yumuşak tire hariç) + Türkçe ÇçĞğİıÖöŞşÜü + oyunda geçen diğer BMP karakterleri (aşağıda frekansıyla).',
  `# BMP dışı (emoji vb., ${emoji.length} adet) statik atlasa ALINMADI — yazı tiplerinde yok; gerekirse ayrı emoji/sembol yedek yazı tipi: ${emoji.slice(0, 40).join(' ')}`,
  '#',
  '# --- ASCII ---', ascii,
  '# --- Latin-1 ---', latin1,
  '# --- Türkçe ---', tr,
  '# --- Oyunda geçen diğer karakterler (frekansa göre) ---', oyun.join(''),
  '#',
  '# Frekans listesi (ASCII dışı, tümü): kod noktası, karakter, adet, örnek dosyalar',
  ...sirali.map(([c, n]) => `# ${hex(c)}\t${gorunmez(c) ? '(görünmez)' : c}\t${n}\t${[...nerede.get(c)].join(', ')}`),
];
const hedef = path.join(KOK, 'unity', 'tools', 'karakter_kumesi.txt');
fs.writeFileSync(hedef, satir.join('\n') + '\n');
console.log('yazıldı', path.relative(KOK, hedef), '— ASCII dışı farklı karakter', say.size, '; kümeye eklenen oyun karakteri', oyun.length, '; BMP dışı', emoji.length, '; ayrıştırılamayan', hataliDosya.length);
if (hataliDosya.length) console.log(hataliDosya.slice(0, 5).join('\n'));
