// V7 Ek A: üründeki 50 koruma kaydının bayt ve SHA-256 denetimi (KOR-SAH-037…KOR-SES-086). Diğer 38 kayıt dış referanstır (oyun dosyası değil).
// Kullanım: node tools/v7/ek_a_denetim.mjs [depo kökü]   Çıkış 0 = 50/50 aynı.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const ARAC = path.dirname(fileURLToPath(import.meta.url)), KOK = path.resolve(process.argv[2] || path.join(ARAC, '../..'));
const satir = fs.readFileSync(path.join(ARAC, 'ek_a_urun.txt'), 'utf8').trim().split('\n').map(s => s.split('|').map(x => x.trim()));
const sonuc = satir.map(([id, yol, bayt, sha]) => {
  let b = null; try { b = fs.readFileSync(path.join(KOK, yol)); } catch { }
  const g = b ? crypto.createHash('sha256').update(b).digest('hex') : null;
  return { id, yol, ok: !!b && b.length === +bayt && g === sha, bayt: b ? b.length : null };
});
const bozuk = sonuc.filter(x => !x.ok);
console.log(JSON.stringify({ kayit: sonuc.length, ayni: sonuc.length - bozuk.length, bozuk }, null, 1));
process.exit(bozuk.length || sonuc.length !== 50 ? 1 : 0);
