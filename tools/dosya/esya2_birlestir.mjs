// Dosya sınırı (docs/fable/DOSYA_SINIRI.md): esya2-silah/taki/zirh.js (js/item-icons.js loadNewPng() üçünü HEP AYNI ANDA ister)
// tek modülde: js/esya2.js. Girdi = arşivdeki özgün üç dosya; anahtar ve base64 dizeleri aynen, sıra silah → taki → zirh.
// Kullanım: node tools/dosya/esya2_birlestir.mjs [oyun-son]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const OY = path.resolve(process.argv[2] || 'oyun-son'), AR = path.join(OY, '_tasarim/arsiv/js');
const satir = []; const say = {};
for (const t of ['silah', 'taki', 'zirh']) { const m = await import(pathToFileURL(path.join(AR, `esya2-${t}.js`)));
  say[t] = Object.keys(m.default).length; for (const [k, v] of Object.entries(m.default)) satir.push(JSON.stringify(k) + ':' + JSON.stringify(v)); }
fs.writeFileSync(path.join(OY, 'js/esya2.js'), `// OTOMATİK ÜRETİLİR (tools/dosya/esya2_birlestir.mjs) — elle düzenleme. ${satir.length} boyalı eşya simgesi (silah ${say.silah}, takı ${say.taki}, zırh ${say.zirh}),\n// 128 px WebP, base64 (ön eksiz). Eski esya2-silah/taki/zirh.js'in birleşimi (aynı anda indirildikleri için tek dosya).\nexport default {\n${satir.join(',\n')}\n};\n`);
console.log(JSON.stringify(say));
