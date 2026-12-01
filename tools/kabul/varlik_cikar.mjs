// Oyunun gömülü görsel modüllerinden (js/*-png*.js, gp-*.js, b2d-*.js) görselleri SALT OKUYARAK çıkarır.
// Oyun dosyalarına yazmaz; çıktı: <hedef>/<modül>/<anahtar yolu>.<webp|png|jpg> + <hedef>/dizin.json
// Kullanım: node tools/kabul/varlik_cikar.mjs <oyun-son> <hedef>
import fs from 'node:fs'; import path from 'node:path';
const [, , OYUN = 'oyun-son', HEDEF = 'tools/kabul/.onbellek/varlik'] = process.argv;
const JS = path.join(OYUN, 'js');
const dosyalar = fs.readdirSync(JS).filter(f => /(-png(-veri)?\.js|^gp-.*\.js|^b2d-.*\.js)$/.test(f)).sort();
const uz = b64 => b64.startsWith('UklG') ? 'webp' : b64.startsWith('iVBOR') ? 'png' : 'jpg';
const guvenli = s => s.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '') || 'x';
// Basit belirteç tarayıcı: "anahtar": {  → yığına it;  }  → çek;  "anahtar": "<base64>" → varlık.
const RX = /(?:"([^"\n]{1,120})"|\b([A-Za-z0-9_$]{1,60}))\s*:\s*(\{|"(?:data:image\/\w+;base64,)?((?:UklG|iVBOR|\/9j\/)[A-Za-z0-9+/=]{64,})")|(\{)|(\})/g;
const dizin = [];
for (const f of dosyalar) {
  const t = fs.readFileSync(path.join(JS, f), 'utf8'); const yigin = []; let m; const ad = f.replace(/\.js$/, ''); let n = 0;
  RX.lastIndex = 0;
  while ((m = RX.exec(t))) {
    if (m[6]) { yigin.pop(); continue; }
    if (m[5]) { yigin.push(null); continue; }
    const k = m[1] ?? m[2];
    if (m[3] === '{') { yigin.push(k); continue; }
    const b64 = m[4]; if (!b64) continue;
    const yol = [...yigin.filter(Boolean), k.replace(/\.(webp|png|jpe?g)$/i, '')].map(guvenli).join('/');
    const buf = Buffer.from(b64, 'base64'); const e = uz(b64);
    const hedef = path.join(HEDEF, ad, yol + '.' + e); fs.mkdirSync(path.dirname(hedef), { recursive: true });
    if (!fs.existsSync(hedef) || fs.statSync(hedef).size !== buf.length) fs.writeFileSync(hedef, buf);
    dizin.push({ modul: ad, anahtar: [...yigin.filter(Boolean), k].join('/'), dosya: path.relative(HEDEF, hedef), bayt: buf.length }); n++;
  }
  console.error(f, n);
}
fs.writeFileSync(path.join(HEDEF, 'dizin.json'), JSON.stringify(dizin, null, 0));
console.log(JSON.stringify({ modul: dosyalar.length, varlik: dizin.length }));
