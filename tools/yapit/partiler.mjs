// Yapıt çıktısını Artifact yayım partilerine böler: yapit_cikti/parti_1.json, parti_2.json, …
// Her parti: [{"as":"<göreli sunum yolu>","path":"<mutlak dosya yolu>"}, …] — publish_files çağrısının files dizisi olarak verilir.
// Sınırlar (platform: tek çağrıda ≤256 dosya, ≤64 MiB; dosya başına ≤32 MiB; sürüm başına ≤511 dosya) güvenlik payıyla: ≤250 dosya, ≤60 MiB.
// index.html İLK partide (ilk çağrı yapıtı oluşturur; sonrakiler aynı yapıta yama kipinde eklenir). MANIFEST_SHA256.json ve kimlik.json da
// ilk partide (panel ilk sürümden beri okuyabilsin). Diğer dosyalar yol sırasıyla, boyuta göre dolan partilere yerleşir (belirlenimci).
// Kullanım: node tools/yapit/partiler.mjs [yapit_cikti]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ARAC = path.dirname(fileURLToPath(import.meta.url));
const CIK = path.resolve(process.argv[2] || path.join(ARAC, '../../yapit_cikti'));
const MAX_DOSYA = 250, MAX_BAYT = 60 * 1048576, DOSYA_SINIR = 32 * 1048576, SURUM_SINIR = 511;
const hata = m => { console.error('PARTİ HATASI: ' + m); process.exit(1); };
if (!fs.existsSync(path.join(CIK, 'kimlik.json'))) hata(`${CIK}: yapıt çıktısı yok (önce node tools/yapit/uret.mjs)`);
for (const f of fs.readdirSync(CIK)) if (/^parti_\d+\.json$/.test(f)) fs.rmSync(path.join(CIK, f));
const tum = []; const gez = d => { for (const e of fs.readdirSync(path.join(CIK, d), { withFileTypes: true })) { const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) gez(r); else tum.push(r); } };
gez(''); tum.sort(); { const i = tum.indexOf('kimlik.json'); if (i >= 0) tum.splice(i, 1); } // yerel işaretçi, yayımlanmaz
const buyuk = []; const boy = Object.fromEntries(tum.map(r => { const n = fs.statSync(path.join(CIK, r)).size; if (n > DOSYA_SINIR) buyuk.push([r, n]); return [r, n]; }));
if (buyuk.length) hata('32 MiB\'ı aşan dosya: ' + JSON.stringify(buyuk));
if (tum.length > SURUM_SINIR) hata(`dosya sayısı ${tum.length} > ${SURUM_SINIR}`);
const ONCE = ['index.html', 'MANIFEST_SHA256.json'];
const sira = [...ONCE.filter(r => boy[r] != null), ...tum.filter(r => !ONCE.includes(r))];
const partiler = []; let cur = null;
for (const r of sira) {
  if (!cur || cur.dosya.length >= MAX_DOSYA || cur.bayt + boy[r] > MAX_BAYT) partiler.push(cur = { dosya: [], bayt: 0 });
  cur.dosya.push(r); cur.bayt += boy[r];
}
if (partiler[0].dosya[0] !== 'index.html') hata('index.html ilk partide değil');
const ozet = partiler.map((p, i) => {
  const ad = `parti_${i + 1}.json`;
  fs.writeFileSync(path.join(CIK, ad), JSON.stringify(p.dosya.map(r => ({ as: r, path: path.join(CIK, r) })), null, 1) + '\n');
  return { parti: ad, dosya: p.dosya.length, bayt: p.bayt, MiB: +(p.bayt / 1048576).toFixed(2) };
});
const top = tum.reduce((a, r) => a + boy[r], 0);
console.log(JSON.stringify({ cikti: CIK, dosya: tum.length, bayt: top, MiB: +(top / 1048576).toFixed(2), en_buyuk_dosya_MiB: +(Math.max(...Object.values(boy)) / 1048576).toFixed(2), parti: ozet.length, partiler: ozet,
  not: 'parti_*.json yayım listeleridir, yapıtın kendisine gönderilmez (hiçbir partide yer almaz).' }, null, 1));
