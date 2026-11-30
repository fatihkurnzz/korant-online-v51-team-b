// Dosya sınırı (docs/fable/DOSYA_SINIRI.md): yayımlanan model dosyalarını bayt kaybı olmadan paketler.
//   1) models/characters/paket.json : 7 iskeletli karakter glTF'i; dokular (WebP) glTF içinde data:image/webp;base64 — baytlar aynen.
//   2) models/anims/paket.json      : 11 animasyon glTF'i (zaten tek parça; yalnız tek dosyada toplanır).
//   3) models/glb-paket.js          : 13 eşya + 1 mızrak GLB'si; değerler eski .glb.js modüllerindeki base64 dizelerin aynısı.
//   4) models/models.json "paket"   : manifest yolu → paket dosyası (js/skinned.js okur).
// Kaynaklar oyun-son/_tasarim/arsiv/models/ altındadır (yayımlanmaz). Kullanım: node tools/dosya/model_paketle.mjs [oyun-son]
import fs from 'node:fs'; import path from 'node:path';
const OY = path.resolve(process.argv[2] || 'oyun-son'), AR = path.join(OY, '_tasarim/arsiv/models'), MD = path.join(OY, 'models');
const oku = p => fs.readFileSync(p, 'utf8');
const paket = {}; const ozet = [];
for (const alt of ['characters', 'anims']) {
  const P = {};
  for (const f of fs.readdirSync(path.join(AR, alt)).filter(x => x.endsWith('.json')).sort()) {
    const g = JSON.parse(oku(path.join(AR, alt, f)));
    for (const im of g.images || []) if (im.uri && !im.uri.startsWith('data:')) {
      const b = fs.readFileSync(path.join(AR, alt, im.uri)); const mime = im.mimeType || 'image/webp';
      ozet.push({ doku: `${alt}/${im.uri}`, bayt: b.length }); im.uri = `data:${mime};base64,` + b.toString('base64'); }
    P[`${alt}/${f}`] = g; paket[`${alt}/${f}`] = `${alt}/paket.json`;
  }
  fs.mkdirSync(path.join(MD, alt), { recursive: true });
  fs.writeFileSync(path.join(MD, alt, 'paket.json'), JSON.stringify(P));
}
const man = JSON.parse(oku(path.join(MD, 'models.json'))); man.paket = paket; // yerindeki manifest; yalnız "paket" anahtarı yazılır
fs.writeFileSync(path.join(MD, 'models.json'), JSON.stringify(man, null, 1) + '\n');
const G = {};
for (const [alt, ad] of [['weapons', 'lance'], ...fs.readdirSync(path.join(AR, 'items')).filter(x => x.endsWith('.glb.js')).sort().map(x => ['items', x.slice(0, -7)])]) {
  const s = oku(path.join(AR, alt, ad + '.glb.js')); const m = s.match(/export default "([A-Za-z0-9+/=]+)";\s*$/); if (!m) throw new Error('beklenmeyen biçim ' + ad);
  G[`models/${alt}/${ad}.glb`] = m[1]; }
fs.writeFileSync(path.join(MD, 'glb-paket.js'), '// DOSYA-PAKETI — OTOMATİK ÜRETİLİR (tools/dosya/model_paketle.mjs): hazır silah/eşya GLB\'leri (base64; eski models/{items,weapons}/*.glb.js\n' +
  '// modüllerindeki dizelerin aynısı). js/models.js glbYukle() hepsini aynı anda ister; anahtar = eski yol (.js soneksiz).\nexport default {\n' + Object.entries(G).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n};\n');
console.log(JSON.stringify({ gltf: Object.keys(paket).length, doku: ozet.length, glb: Object.keys(G).length }));
