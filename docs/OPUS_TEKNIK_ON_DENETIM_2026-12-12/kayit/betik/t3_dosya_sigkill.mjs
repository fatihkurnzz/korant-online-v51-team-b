// KAY: FileStore 200 ms erteleme → onaylanmış işlem sonrası SIGKILL ile kayıp; bozuk dunya.json ve yeniden başlatma davranışı.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const KOK = path.resolve(process.argv[2]); const PORT = +(process.env.SPORT || 18435);
const DIR = fs.mkdtempSync(path.join(process.env.TMPD || os.tmpdir(), 'kay-fs-')); const DOSYA = path.join(DIR, 'dunya.json');
const R = { dosya: DOSYA }; let ch = null; const log = [];
const baslat = () => new Promise((ok, no) => { ch = spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, PORT: String(PORT), DD_FILE: DOSYA, DD_BOTS: '0', DD_STATIC: '0', DD_SWEEP_MS: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let e = ''; ch.stderr.on('data', d => e += d); const t = setTimeout(() => no(new Error('açılmadı ' + e)), 20000);
  ch.stdout.on('data', d => { if (/localhost/.test(String(d))) { clearTimeout(t); ok({ stderr: () => e }); } }); ch.on('exit', c => { clearTimeout(t); no(new Error('çıktı kod=' + c + ' ' + e.slice(0, 400))); }); });
const oldur = sig => new Promise(ok => { const c = ch; ch = null; c.once('exit', (code, s) => ok(s || code)); c.kill(sig); });
const call = async (p, body, tok) => { const r = await fetch(`http://127.0.0.1:${PORT}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Session': 'k1', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json() }; };
try {
  await baslat();
  let r = await call('/api/auth/register', { user: 'kayitci', pass: 'gizli1234' }); const tok = r.j.token;
  r = await call('/api/char', { type: 'char.create', name: 'Kayitci', race: 'ocak', cls: 'mage', gender: 'm' }, tok); R.olustur = r.j.ok;
  await new Promise(r => setTimeout(r, 600)); // ilk yazım dosyaya düşsün
  r = await call('/api/act', { type: 'npc.pot', k: 'hp', n: 10 }, tok); R.onaylanan = { ok: r.j.ok, pots_hp: r.j.state?.pots?.hp, akce: r.j.state?.akce };
  const sinyal = await oldur('SIGKILL'); R.oldurme = { sinyal, onaydan_sonra_ms: '<50' };
  R.dosyadaki_pots = (() => { const d = JSON.parse(fs.readFileSync(DOSYA, 'utf8')); return d.dump.players.map(p => ({ hp: p.state.pots.hp, akce: p.state.akce })); })();
  await baslat(); r = await call('/api/me', {}, tok);
  R.yeniden_acilis = { pots_hp: r.j.state?.pots?.hp, akce: r.j.state?.akce }; R.kayip = R.yeniden_acilis.pots_hp !== R.onaylanan.pots_hp;
  // Ek: SIGTERM ile kapatma (düzgün) → kalıcı mı
  r = await call('/api/act', { type: 'npc.pot', k: 'hp', n: 10 }, tok); const beklenen = r.j.state?.pots?.hp; await oldur('SIGTERM'); await baslat(); r = await call('/api/me', {}, tok); R.sigterm = { beklenen, sonra: r.j.state?.pots?.hp };
  await oldur('SIGTERM');
  // Bozuk dosya: ilk açılış reddeder (dosyayı .bozuk-* yapar); İKİNCİ açılış (ör. systemd/pm2 otomatik yeniden başlatma)?
  fs.writeFileSync(DOSYA, fs.readFileSync(DOSYA, 'utf8').slice(0, 200));
  try { await baslat(); R.bozuk_ilk = 'AÇILDI (beklenmiyor)'; await oldur('SIGTERM'); } catch (e) { R.bozuk_ilk = 'açılmadı: ' + e.message.slice(0, 250); }
  R.dizin_bozuk_sonrasi = fs.readdirSync(DIR);
  try { await baslat(); r = await call('/api/auth/login', { user: 'kayitci', pass: 'gizli1234' }); R.bozuk_ikinci = { acildi: true, login: r.j.code || (r.j.ok ? 'ok' : '?') };
    r = await call('/api/auth/register', { user: 'kayitci', pass: 'baska12345' }); R.bozuk_ikinci.ayni_ad_yeniden_kayit = r.j.ok ? 'ALINDI (eski hesabın adı başkasına geçti)' : r.j.code;
    await new Promise(r => setTimeout(r, 600)); await oldur('SIGTERM'); R.dizin_ikinci_sonrasi = fs.readdirSync(DIR); } catch (e) { R.bozuk_ikinci = 'açılmadı: ' + e.message.slice(0, 200); }
} catch (e) { R.hata = String(e.stack); } finally { if (ch) ch.kill('SIGKILL'); }
console.log(JSON.stringify(R, null, 1)); fs.writeFileSync(process.argv[3] || '/dev/null', JSON.stringify(R, null, 1));
