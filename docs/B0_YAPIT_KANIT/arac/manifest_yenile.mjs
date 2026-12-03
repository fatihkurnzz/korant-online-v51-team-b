// B0 pilotu: uzanti_uyarla.py sonrası MANIFEST_SHA256.json'u uret.mjs biçiminde (kimlik + toplam + dosyalar) yeniden yazar.
// Kullanım: node manifest_yenile.mjs <yapit_son>
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const CIK = path.resolve(process.argv[2]); const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const kimlik = JSON.parse(fs.readFileSync(path.join(CIK, 'kimlik.json'), 'utf8'));
const tum = []; const gez = d => { for (const e of fs.readdirSync(path.join(CIK, d), { withFileTypes: true })) { const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) gez(r); else tum.push(r); } };
gez(''); tum.sort();
const dosyalar = {}; let bayt = 0;
for (const r of tum) { if (r === 'MANIFEST_SHA256.json' || /^parti_\d+\.json$/.test(r)) continue; const b = fs.readFileSync(path.join(CIK, r)); dosyalar[r] = { sha256: sha(b), boyut: b.length }; bayt += b.length; }
const { uretici, kaynak_kume, kopru_moduller, sorgu, ...k } = kimlik;
const man = { aciklama: 'Korant Online yapıt derlemesi (B0 özel Yapıt pilotu): yol → sha256, boyut. Bu dosyanın kendisi listede yok. Yayım uyarlaması: tools/yapit/uzanti_uyarla.py (.m4a→.mp4, .bin→.wasm; içerik aynı).',
  kimlik: k, toplam: { dosya: Object.keys(dosyalar).length + 1, bayt_manifest_haric: bayt }, dosyalar };
fs.writeFileSync(path.join(CIK, 'MANIFEST_SHA256.json'), JSON.stringify(man, null, 1) + '\n');
const mb = fs.readFileSync(path.join(CIK, 'MANIFEST_SHA256.json'));
console.log(JSON.stringify({ dosya: man.toplam.dosya, bayt: bayt + mb.length, MiB: +((bayt + mb.length) / 1048576).toFixed(2), manifest_sha256: sha(mb) }));
