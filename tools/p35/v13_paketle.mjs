// V13 arayüz kiti → ikili paketler (yayın dosya sınırı için 86 WebP yerine 4 dosya).
//   node tools/p35/v13_paketle.mjs
// Girdi : oyun-son/_tasarim/p35-v13/kit/*.webp (yayın dışı kaynak; V13 teslim paketinin OPTIMIZE_WEBP dosyaları, bayt aynı)
// Çıktı : oyun-son/img/p35/v13-{sancak,ocak,ortak,ek}.bin + oyun-son/js/p35-v13-dizin.js (ÜRETİLMİŞ, elle düzenleme)
// Anahtar: dosya adından halk öneki, _vNN ve _9slice atılır, _ → -  (Elentha_ana_cerceve_v13_9slice → ana-cerceve)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../oyun-son');
const GIR = path.join(KOK, '_tasarim/p35-v13/kit');
// Açılışta gerekmeyen, yalnız belirli ekranlarda kullanılan büyük parçalar (boşta iner)
const EK = /^(yenilgi-|kader-carki|parsomen|zafer-|destan-kitap|ors-ocak-sahne|savas-vs|odul-sandi|premium-|tas-yemini|sezon-madalya|meydan-rutbe|basarim-rozet|yetenek-dugum|yetenek-baglanti)/;
const HALK_EK = /^(ors-donusum-kaidesi|karakter-karti|odul-plakasi)/;
const P = { sancak: [], ocak: [], ortak: [], ek: [], 'ek-sancak': [], 'ek-ocak': [] };
for (const f of fs.readdirSync(GIR).filter(f => f.endsWith('.webp')).sort()) {
  const m = /^(Elentha|Kragmir|Ortak)_(.+?)\.webp$/.exec(f); if (!m) throw new Error('ad: ' + f);
  const k = m[2].replace(/_v\d+/g, '').replace(/_9slice/g, '').replace(/_/g, '-');
  const h = m[1] === 'Elentha' ? 'sancak' : m[1] === 'Kragmir' ? 'ocak' : null;
  const p = h ? (HALK_EK.test(k) ? 'ek-' + h : h) : EK.test(k) ? 'ek' : 'ortak';
  if (P[p].some(x => x.k === k)) throw new Error('çakışan anahtar: ' + k);
  P[p].push({ k, b: fs.readFileSync(path.join(GIR, f)) });
}
// ek-<halk> parçaları ek pakete girer; anahtarları halk sonekiyle ayrışır, yükleyici etkin halkınkini --v13-<k> olarak bağlar
for (const h of ['sancak', 'ocak']) for (const x of P['ek-' + h]) P.ek.push({ k: x.k + '@' + h, b: x.b });
delete P['ek-sancak']; delete P['ek-ocak'];
const D = {};
for (const [p, l] of Object.entries(P)) {
  const buf = Buffer.concat(l.map(x => x.b)), v = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(KOK, `img/p35/v13-${p}.bin`), buf);
  let o = 0; D[p] = { u: `img/p35/v13-${p}.bin?v=${v}`, v: l.map(x => { const r = [x.k, o, x.b.length]; o += x.b.length; return r; }) };
  console.log(p, l.length, 'parça', buf.length, 'bayt');
}
fs.writeFileSync(path.join(KOK, 'js/p35-v13-dizin.js'),
  '// OTOMATİK ÜRETİLİR (tools/p35/v13_paketle.mjs) — elle düzenleme. [anahtar, ofset, uzunluk]; adresler sayfaya göredir.\nexport const V13 = ' + JSON.stringify(D) + ';\n');
