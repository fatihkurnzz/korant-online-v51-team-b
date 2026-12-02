// son2 (SON_DUZELTMELER.md 4): eşya simgesi ikili paketleri kaynak base64 modüllerle bayt bayt aynı mı (yeniden kodlama yok)?
// node test/statik/esya_ikili.mjs [oyun-son]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'); const imp = f => import(pathToFileURL(path.join(K, f)).href);
const D = await imp('js/ikili-dizin.js'); let n = 0, hata = [];
for (const [ad, kaynak] of [['ESYA2', 'js/esya2.js'], ['ESYA', 'js/esya-png-veri.js']]) {
  const src = (await imp(kaynak)).default, T = D[ad], buf = {};
  if (Object.keys(src).length !== Object.keys(T.dizin).length) hata.push(`${ad}: anahtar sayısı ${Object.keys(src).length} ≠ ${Object.keys(T.dizin).length}`);
  for (const [k, b64] of Object.entries(src)) { const e = T.dizin[k]; if (!e) { hata.push(`${ad}: ${k} dizinde yok`); continue; }
    const f = T.paket[e[0]].split('?')[0]; buf[f] ||= fs.readFileSync(path.join(K, f));
    if (!buf[f].subarray(e[1], e[1] + e[2]).equals(Buffer.from(b64, 'base64'))) hata.push(`${ad}: ${k} baytlar farklı`); else n++; }
}
console.log(JSON.stringify({ ayni: n, hata: hata.slice(0, 20) })); process.exit(hata.length ? 1 : 0);
