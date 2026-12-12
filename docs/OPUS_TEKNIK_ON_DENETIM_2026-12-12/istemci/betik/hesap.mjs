// IST denetimi: yasak kapsamı (hesap mı karakter mi), oturum kilidi, şifre/çıkış, yanıt başlıkları. Gerçek sunucu süreci (PORT 8812).
// Yasak ön koşulu depo dosyasında p.guard.until ile verilir (sunucu durur → yazılır → açılır); saldırının kendisi HTTP.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const KANIT = path.join(KOK, '_opus_denetim', 'kanit'); fs.mkdirSync(KANIT, { recursive: true });
const PORT = +(process.env.PORT || 8812), base = `http://127.0.0.1:${PORT}`;
const DOSYA = path.join(KOK, '_opus_denetim', 'veri2', 'hesap-dunya.json'); fs.rmSync(path.dirname(DOSYA), { recursive: true, force: true }); fs.mkdirSync(path.dirname(DOSYA), { recursive: true });
const { FileStore } = await import(path.join(KOK, 'sunucu/store-file.mjs'));
const { charCurrent, acctGet } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
const R = { sha: 'd80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a', adim: {} };
let cocuk = null;
const baslat = async () => { cocuk = spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, PORT: String(PORT), DD_FILE: DOSYA, DD_BOTS: '0', DD_API_RPS: '0', DD_SWEEP_MS: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sunucu açılmadı')), 30000); cocuk.stdout.on('data', d => { if (/http:\/\/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); cocuk.on('exit', c => no(new Error('sunucu çıktı ' + c))); }); };
const durdur = async () => { if (!cocuk) return; const c = cocuk; cocuk = null; c.kill('SIGTERM'); await new Promise(ok => { c.on('exit', ok); setTimeout(ok, 5000); }); };
const call = async (p, body, tok, hdr = {}) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body || {}) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { } return { status: r.status, ok: j.ok, code: j.code || null, msg: j.message || null, block: j.block?.kind || j.result?.block?.kind || null, j }; };
const kisa = r => ({ status: r.status, ok: r.ok, code: r.code, block: r.block, msg: r.msg });
const yaz = (k, r) => { R.adim[k] = kisa(r); return r; };
const yama = async fn => { await durdur(); const st = await new FileStore(DOSYA).init(); await fn(st); st.flush(); await baslat(); };
const yamaP = (st, pid, f) => st.byId(pid).then(async r => { f(r.state); if (!(await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }]))) throw new Error('yama'); });

await baslat();
try {
  // ---- 1) Yasak kapsamı ----
  const reg = await call('/api/auth/register', { user: 'yasakli', pass: 'gizli1234' }); const T = reg.j.token; const H = { 'X-DD-Session': 'sy1' };
  yaz('ban_char1_create', await call('/api/char', { type: 'char.create', name: 'Hileci', race: 'sancak', cls: 'warrior', gender: 'm' }, T, H));
  yaz('ban_char2_create_onceden', await call('/api/char', { type: 'char.create', name: 'Yedekci', race: 'ocak', cls: 'mage', gender: 'm' }, T, H));
  let ids;
  await yama(async st => { const A = await acctGet(st, 'u:yasakli'); ids = A.doc.chars.map(String); R.karakterler = ids;
    for (const id of ids) await yamaP(st, +id, s => { s.lvl = 10; s.createdAt -= 3 * 86400000; });
    await yamaP(st, +ids[0], s => { s.guard = { ...(s.guard || {}), until: Date.now() + 2 * 86400000, perm: false, why: 'cheat', score: 100, at: Date.now() }; });
    // hesabın seçili karakteri yasaklı olan olsun
    const A2 = await st.get('acct', 'u:yasakli'); await st.commit([{ t: 'put', coll: 'acct', id: 'u:yasakli', doc: { ...A2.doc, cur: +ids[0] }, ver: A2.ver, k1: 'u:yasakli', n1: 0 }]); });
  yaz('ban_me_yasakli_karakter', await call('/api/me', {}, T, H));
  yaz('ban_act_chat_yasakli', await call('/api/act', { type: 'daily.gift' }, T, H));
  // a) aynı hesapta diğer (önceden açılmış) karaktere geç
  yaz('ban_char_select_diger', await call('/api/char', { type: 'char.select', id: ids[1] }, T, H));
  yaz('ban_diger_karakter_act', await call('/api/act', { type: 'daily.gift' }, T, H));
  yaz('ban_diger_karakter_chat', await call('/api/act', { type: 'chat.send', ch: 'g', text: 'yasaktan sonra hâlâ yazıyorum' }, T, H));
  // b) yasaklı karaktere geri dön, sonra YENİ karakter aç
  yaz('ban_char_select_geri', await call('/api/char', { type: 'char.select', id: ids[0] }, T, H));
  yaz('ban_char3_create_yasakliyken', await call('/api/char', { type: 'char.create', name: 'Yenici', race: 'sancak', cls: 'priest', gender: 'f' }, T, H));
  yaz('ban_yeni_karakter_act', await call('/api/act', { type: 'battle.start', stage: '1-1' }, T, H));
  yaz('ban_yeni_karakter_list', await call('/api/char', { type: 'char.list' }, T, H));
  // c) yasaklı karakterin kaydı hâlâ yasaklı mı (kontrol)
  yaz('ban_char_select_geri2', await call('/api/char', { type: 'char.select', id: ids[0] }, T, H));
  yaz('ban_yasakli_tekrar_act', await call('/api/act', { type: 'daily.gift' }, T, H));

  // ---- 2) Oturum kilidi (tek oturum) ----
  const r2 = await call('/api/auth/register', { user: 'oturumcu', pass: 'gizli1234' }); const T2 = r2.j.token;
  yaz('ses_create', await call('/api/char', { type: 'char.create', name: 'Oturumcu', race: 'sancak', cls: 'warrior', gender: 'm' }, T2, { 'X-DD-Session': 'cihazA' }));
  yaz('ses_me_cihazB_devralir', await call('/api/me', {}, T2, { 'X-DD-Session': 'cihazB' }));
  yaz('ses_cihazA_act', await call('/api/act', { type: 'ping' }, T2, { 'X-DD-Session': 'cihazA' }));
  yaz('ses_baslik_yok_act', await call('/api/act', { type: 'daily.gift' }, T2, {}));
  yaz('ses_bos_baslik_act', await call('/api/act', { type: 'ping' }, T2, { 'X-DD-Session': '' }));
  yaz('ses_eski_derleme_basliksiz', await call('/api/act', { type: 'ping' }, T2, { 'X-DD-Session': 'cihazB' }));
  yaz('ses_eski_derleme_yanlis', await call('/api/act', { type: 'ping' }, T2, { 'X-DD-Session': 'cihazB', 'X-DD-Build': 'eskisurum' }));

  // ---- 3) Şifre ve çıkış ----
  const r3 = await call('/api/auth/register', { user: 'sifreci', pass: 'gizli1234' }); const T3 = r3.j.token;
  const l2 = await call('/api/auth/login', { user: 'sifreci', pass: 'gizli1234' }); const T3b = l2.j.token;
  yaz('pw_yanlis_eski', await call('/api/auth/password', { old: 'yanlis1234', pass: 'yeni12345' }, T3));
  yaz('pw_zayif_yeni', await call('/api/auth/password', { old: 'gizli1234', pass: 'abc' }, T3));
  const pw = yaz('pw_degis', await call('/api/auth/password', { old: 'gizli1234', pass: 'yeni12345' }, T3)); const T3n = pw.j.token;
  yaz('pw_eski_jeton_ayni_cihaz', await call('/api/me', {}, T3));
  yaz('pw_eski_jeton_diger_cihaz', await call('/api/me', {}, T3b));
  yaz('pw_yeni_jeton', await call('/api/me', {}, T3n));
  yaz('pw_eski_sifre_login', await call('/api/auth/login', { user: 'sifreci', pass: 'gizli1234' }));
  yaz('logout', await call('/api/auth/logout', {}, T3n));
  yaz('logout_sonra_me', await call('/api/me', {}, T3n));
  yaz('logout_jetonsuz', await call('/api/auth/logout', {}, null));

  // ---- 4) Yanıt başlıkları ----
  const hdrOf = async (p, m = 'GET') => { const r = await fetch(base + p, { method: m, headers: m === 'POST' ? { 'Content-Type': 'application/json' } : {}, body: m === 'POST' ? '{}' : undefined }); return { status: r.status, h: Object.fromEntries([...r.headers].filter(([k]) => /content-security|x-frame|x-content|referrer|strict-transport|cross-origin|permissions-policy|cache-control|set-cookie/i.test(k))) }; };
  R.basliklar = { index: await hdrOf('/'), js: await hdrOf('/sw.js'), api_me: await hdrOf('/api/me', 'POST'), api_get: await hdrOf('/api/me', 'GET') };
} catch (e) { R.istisna = String(e?.stack || e).slice(0, 600); }
finally { await durdur(); }
fs.writeFileSync(path.join(KANIT, 'hesap.json'), JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1));
