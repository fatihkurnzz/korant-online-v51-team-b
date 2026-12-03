// B0 pilotu bütünlük denetimi: (1) yapit_son manifestindeki her dosya diskte, sha/boyut eşleşir, fazlası yok;
// (2) ham derleme ↔ son: yeniden adlandırma eşlemesi dışında fark yalnız beklenen dosyalarda; (3) platform sınırları;
// (4) metin dosyalarında .m4a/.bin başvurusu kalmadı, .mp4/.wasm başvuruları dosyaya çözülüyor; (5) partiler kümeyi tam ve tekil kapsıyor.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const [HAM, SON] = process.argv.slice(2).map(p => path.resolve(p)); const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const liste = K => { const t = []; const g = d => { for (const e of fs.readdirSync(path.join(K, d), { withFileTypes: true })) { const r = d ? d + '/' + e.name : e.name; e.isDirectory() ? g(r) : t.push(r); } }; g(''); return t.filter(r => !/^parti_\d+\.json$/.test(r)).sort(); };
const R = { hata: [], uyari: [] };
const man = JSON.parse(fs.readFileSync(path.join(SON, 'MANIFEST_SHA256.json'), 'utf8')); const son = liste(SON);
for (const [r, d] of Object.entries(man.dosyalar)) { const f = path.join(SON, r); if (!fs.existsSync(f)) { R.hata.push('manifestte var diskte yok: ' + r); continue; } const b = fs.readFileSync(f); if (b.length !== d.boyut || sha(b) !== d.sha256) R.hata.push('sha/boyut uyuşmaz: ' + r); }
for (const r of son) if (r !== 'MANIFEST_SHA256.json' && !man.dosyalar[r]) R.hata.push('diskte var manifestte yok: ' + r);
R.manifest = { dosya_say: man.toplam.dosya, disk_say: son.length, sha256: sha(fs.readFileSync(path.join(SON, 'MANIFEST_SHA256.json'))) };
// ham ↔ son
const esle = r => r.replace(/\.m4a$/, '.mp4').replace(/\.bin$/, '.wasm'); const ham = liste(HAM); const degisen = [];
for (const r of ham) { const s = esle(r); if (!fs.existsSync(path.join(SON, s))) { R.hata.push('ham dosya sonda yok: ' + r); continue; } if (sha(fs.readFileSync(path.join(HAM, r))) !== sha(fs.readFileSync(path.join(SON, s)))) degisen.push(s); }
R.ham = { dosya: ham.length, yeniden_adlandirilan: ham.filter(r => esle(r) !== r).length, icerik_degisen: degisen };
const BEKLENEN = new Set(['MANIFEST_SHA256.json']); for (const d of degisen) if (!BEKLENEN.has(d) && !/^js\/pk-.*\.js$/.test(d)) R.hata.push('beklenmeyen içerik değişikliği: ' + d);
// sınırlar (Artifact aracı: sürüm ≤511 dosya, ≤256 MB; dosya: metin ≤16 MB, ikili ≤15 MB; tek gönderim ≤255 dosya, ≤64 MB)
const METIN = /\.(html|js|css|json|txt)$/; let top = 0, enb = [0, '']; const buyuk = [];
for (const r of son) { const n = fs.statSync(path.join(SON, r)).size; top += n; if (n > enb[0]) enb = [n, r]; if (n > (METIN.test(r) ? 16e6 : 15e6)) buyuk.push([r, n]); }
R.sinir = { dosya: son.length, dosya_sinir: 511, bayt: top, MB: +(top / 1e6).toFixed(2), MiB: +(top / 1048576).toFixed(2), bayt_sinir: '256 MB', en_buyuk: enb, sinir_asan: buyuk };
if (son.length > 511) R.hata.push('dosya > 511'); if (top > 256e6) R.hata.push('toplam > 256 MB'); if (buyuk.length) R.hata.push('dosya boyu sınırı: ' + JSON.stringify(buyuk));
// uzantılar
const uz = {}; for (const r of son) { const e = path.extname(r).toLowerCase(); uz[e] = (uz[e] || 0) + 1; } R.uzanti = uz;
for (const e of ['.m4a', '.bin']) if (uz[e]) R.hata.push('sunulmayan uzantı kaldı: ' + e);
// metin başvuruları
let kalan = []; const cozulmeyen = new Set();
for (const r of son.filter(r => /\.(js|html|css)$/.test(r))) { const s = fs.readFileSync(path.join(SON, r), 'utf8');
  for (const m of s.matchAll(/["'`(]((?:\.\/)?[A-Za-z0-9_\-\/.]+\.(m4a|bin))(?=["'`)])/g)) kalan.push(r + ': ' + m[1]);
  for (const m of s.matchAll(/["'`(]((?:\.\/)?(?:audio|img|js|models|fonts|css)\/[A-Za-z0-9_\-\/.]+\.(mp4|wasm))(?=["'`)])/g)) { const p = m[1].replace(/^\.\//, ''); if (!fs.existsSync(path.join(SON, p))) cozulmeyen.add(r + ' → ' + p); } }
R.basvuru = { m4a_bin_kalan: kalan.slice(0, 20), mp4_wasm_cozulmeyen: [...cozulmeyen].slice(0, 20) };
if (kalan.length) R.hata.push('.m4a/.bin başvurusu kaldı: ' + kalan.length); if (cozulmeyen.size) R.hata.push('çözülmeyen .mp4/.wasm başvurusu: ' + cozulmeyen.size);
// partiler
const partiler = fs.readdirSync(SON).filter(f => /^parti_\d+\.json$/.test(f)).sort(); const gor = new Map(); R.parti = [];
for (const f of partiler) { const P = JSON.parse(fs.readFileSync(path.join(SON, f), 'utf8')); let b = 0; for (const x of P) { gor.set(x.as, (gor.get(x.as) || 0) + 1); b += fs.statSync(x.path).size; if (path.resolve(x.path) !== path.join(SON, x.as)) R.hata.push('parti yolu uyuşmaz: ' + x.as); }
  R.parti.push({ f, dosya: P.length, MB: +(b / 1e6).toFixed(2), ilk: P[0]?.as }); if (P.length > 255 || b > 64e6) R.hata.push(f + ' tek gönderim sınırını aşar'); }
for (const r of son) if (gor.get(r) !== 1) R.hata.push('partilerde ' + (gor.get(r) || 0) + ' kez: ' + r);
R.gecti = R.hata.length === 0; console.log(JSON.stringify(R, null, 1)); process.exit(R.gecti ? 0 : 1);
