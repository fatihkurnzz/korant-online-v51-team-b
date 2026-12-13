// UZN-3: Başbuğ fermanı (realm.announce) ve ulus postası (mail.nation) — gerçek seçim akışı + canlı XSS + yetki.
// Gerçek sunucu süreci (sunucu-saat.mjs: değişmemiş createServer; saat dosyadan kaydırılır), PG, gerçek Chromium. Değişmemiş oyun kodu.
// Ön koşul yaması YALNIZ seviye/Şan (aday seviye 40 + 500 Şan; seçmen seviye 20). Hesap yaşı, seçim, hafta dönümü kural yoluyla (saat ileri).
// Yönetici yaptırımları (susturma/yasak) depodaki yönetici işlevleriyle (social.adminSocial, guard.adminBan) — sunucuda HTTP yönetici ucu yok.
// node ferman.mjs   (DATABASE_URL, PORT=8862)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const KANIT = path.join(KOK, '_opus_denetim', 'kanit', 'ferman'); fs.mkdirSync(KANIT, { recursive: true });
const PORT = +(process.env.PORT || 8862), base = `http://127.0.0.1:${PORT}`, SAAT = path.join(KOK, '_opus_denetim', 'veri', 'saat8862.txt');
const { PgStore } = await import(path.join(KOK, 'sunucu/store-pg.mjs'));
const { charCurrent } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
const { weekKey, dayKey } = await import(path.join(KOK, 'oyun-son/shared/content.js'));
const { weekStartAt } = await import(path.join(KOK, 'oyun-son/shared/realm.js'));
const { adminSocial } = await import(path.join(KOK, 'oyun-son/shared/social.js'));
const { adminBan, adminUnban } = await import(path.join(KOK, 'oyun-son/shared/guard.js'));
const R = { aday_sha: '838032c7fb0c1309d8942c4b77d17b9a8b303c00', adim: [], yetki: {}, tarayici: {}, err: [] };
const kayit = (ad, v) => { R.adim.push([ad, v]); console.log(ad, JSON.stringify(v).slice(0, 300)); };
let ofs = 0; const saatYaz = t => { ofs = t - Date.now(); fs.writeFileSync(SAAT, String(ofs)); }; const simdi = () => Date.now() + ofs;
fs.writeFileSync(SAAT, '0');
// DB temiz
{ const s0 = new PgStore(process.env.DATABASE_URL); await s0.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await s0.init(); await s0.close(); }
let cocuk = null;
const baslat = async () => { cocuk = spawn(process.execPath, [path.join(KOK, '_opus_denetim/betik/sunucu-saat.mjs')], { env: { ...process.env, PORT: String(PORT), SAAT_DOSYA: SAAT, DD_BOTS: '0', DD_API_RPS: '0', DD_SWEEP_MS: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  cocuk.stderr.on('data', d => { R.stderr = ((R.stderr || '') + d).slice(-3000); });
  await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sunucu açılmadı')), 30000); cocuk.stdout.on('data', d => { if (/http:\/\/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); cocuk.on('exit', c => no(new Error('sunucu çıktı ' + c))); }); };
const durdur = async () => { if (!cocuk) return; const c = cocuk; cocuk = null; c.kill('SIGTERM'); await new Promise(ok => { c.on('exit', ok); setTimeout(ok, 5000); }); };
const call = async (p, body, tok, hdr = {}) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body || {}) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { } return { status: r.status, j }; };
const kisa = r => ({ s: r.status, ok: r.j.ok, code: r.j.code || null, msg: (r.j.message || '').slice(0, 120), result: r.j.result && JSON.stringify(r.j.result).slice(0, 200) });
const P = {
  img: '<img src=x onerror="window.__xss=(window.__xss||0)+1">',
  svg: '"><svg onload="window.__xss=(window.__xss||0)+1">',
  js: 'javascript:window.__xss=(window.__xss||0)+1',
  tpl: '{{constructor.constructor(\'window.__xss=1\')()}} ${window.__xss=1} `x`',
  scr: "'><script>window.__xss=(window.__xss||0)+1</script>&amp;&lt;",
};
await baslat();
const st = await new PgStore(process.env.DATABASE_URL).init();
const env = () => ({ now: simdi(), rand: Math.random });
const hesap = async (user, ad, race = 'sancak') => {
  const r = await call('/api/auth/register', { user, pass: 'gizli1234' }); if (!r.j.ok) throw new Error('kayıt ' + JSON.stringify(r.j));
  const tok = r.j.token, hdr = { 'X-DD-Session': 's-' + user };
  const c = await call('/api/char', { type: 'char.create', name: ad, race, cls: 'warrior', gender: 'm' }, tok, hdr); if (!c.j.ok) throw new Error('karakter ' + JSON.stringify(c.j));
  const pid = await charCurrent(st, 'u:' + user);
  return { user, tok, hdr, pid, actNS: (type, a = {}) => call('/api/act', { type, ...a }, tok, {}), act: (type, a = {}) => call('/api/act', { type, ...a }, tok, hdr), char: (type, a = {}) => call('/api/char', { type, ...a }, tok, hdr) };
};
const yama = async (pid, fn) => { for (let k = 0; k < 8; k++) { const r = await st.byId(pid); fn(r.state); if (await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }])) return; } throw new Error('yama'); };
const b = await chromium.launch(); const shots = [];
try {
  const A = await hesap('basbug', 'Basbug'), B = await hesap('secmen', 'Secmen'), C = await hesap('izleyici', 'Izleyici'), E = await hesap('siradan', 'Siradan'), D = await hesap('orkadam', 'Orkadam', 'ocak');
  await yama(A.pid, s => { s.lvl = 40; s.xp = 0; s.san = 600; s.akce += 100000; if (s.tut) s.tut.end = true; });
  for (const X of [B, E, D]) await yama(X.pid, s => { s.lvl = 25; s.xp = 0; s.san = 600; if (s.tut) s.tut.end = true; });
  await yama(C.pid, s => { s.lvl = 25; s.xp = 0; if (s.tut) s.tut.end = true; });
  // saat: hesap yaşı 7 gün (kural) → iki hafta sonrası Salı 12:00 (UTC+3)
  const W0 = weekKey(Date.now()), T1 = weekStartAt(W0 + 2) + 36 * 3600000; saatYaz(T1); kayit('saat_T1', { T1: new Date(T1).toISOString(), hafta: weekKey(T1) });
  kayit('A_run_yuksuz_erken_engel_yok?', kisa(await E.act('realm.run', { slogan: 'x' })));
  kayit('A_realm.run(slogan=img)', kisa(await A.act('realm.run', { slogan: P.img })));
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage();
  await p.addInitScript(([tok]) => {
    try { localStorage.setItem('dd_token_v1', tok); } catch { }
    window.__xss = 0; window.__ham = [];
    const tara = n => { if (!(n instanceof Element)) return; for (const e of [n, ...n.querySelectorAll('*')]) { for (const a of e.getAttributeNames?.() || []) if (/^on/i.test(a) && /__xss/.test(e.getAttribute(a))) window.__ham.push(e.tagName + ' ' + a); if (e.tagName === 'SCRIPT' && /__xss/.test(e.textContent)) window.__ham.push('SCRIPT'); if (e.tagName === 'A' && /^\s*javascript:/i.test(e.getAttribute('href') || '')) window.__ham.push('A href=javascript'); if (e.tagName === 'svg' && e.getAttribute('onload')) window.__ham.push('svg onload'); } };
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) tara(n); }).observe(document, { childList: true, subtree: true });
  }, [C.tok]);
  p.on('pageerror', e => R.err.push('JS: ' + e.message.slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error') R.err.push('C: ' + m.text().slice(0, 200)); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const U = (src, arg) => p.evaluate(async ([src, arg]) => { const C = await import('/js/ui-core.js'); const A = await import('/js/api.js'); return await (new Function('C', 'A', 'arg', 'return (' + src + ')(C, A, arg)'))(C, A, arg); }, [src, arg]);
  const ol = async ad => { const v = await p.evaluate(() => ({ xss: window.__xss, ham: window.__ham.slice(), pin: document.querySelector('#chpin, .chpin')?.innerText || null, metin: ((document.querySelector('#win:not([hidden])')?.innerText || '') + ' ' + (document.querySelector('#modal:not([hidden])')?.innerText || '')).slice(0, 4000) })); R.tarayici[ad] = { xss: v.xss, ham_etiket: v.ham, pin: v.pin && v.pin.slice(0, 200), yuk_metin: ['<img src=x', '<svg onload', 'javascript:', '${window', '<script>'].filter(x => v.metin.includes(x)) }; const f = path.join(KANIT, `${ad}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 50 }); shots.push(path.relative(KOK, f)); };
  await p.goto(base + '/'); await p.waitForTimeout(2500); await tk('.ld-go', 30000); await p.waitForTimeout(1500); await tk('.sv-go', 6000); await tk('#tkenter', 20000); await p.waitForTimeout(6000);
  R.tarayici.giris = await U(`(C, A) => ({ local: window.DD_LOCAL, ad: A.S?.name, irk: A.S?.faction })`);
  await U(`C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.ACT.hub?.(); }`); await p.waitForTimeout(2000);
  await U(`(C) => { C.closeWin(true); return C.ACT.otag({ tab: 'ruler' }); }`); await p.waitForTimeout(4500); await ol('otag_secim_slogan_haftaW');
  kayit('B_vote_A', kisa(await B.act('realm.vote', { id: String(A.pid) })));
  kayit('C_vote_A', kisa(await C.actNS('realm.vote', { id: String(A.pid) })));
  kayit('D_ork_vote_A (diğer ırk)', kisa(await D.act('realm.vote', { id: String(A.pid) })));
  // hafta dönümü (kural): bir sonraki Pazartesi 00:30
  const T2 = weekStartAt(weekKey(T1) + 1) + 30 * 60000; saatYaz(T2);
  const v = await A.act('realm.view'); kayit('A_realm.view_hafta_donumu', { isRuler: v.j.result?.isRuler, ruler: v.j.result?.ruler, decree: v.j.result?.decree });
  if (!v.j.result?.isRuler) throw new Error('BLOCKED: seçim A\'yı Başbuğ yapmadı');
  // yetki: Başbuğ olmayan / diğer ırk / aynı hesabın diğer karakteri
  R.yetki.E_ayni_irk_baskasi_announce = kisa(await E.act('realm.announce', { text: 'ben de yazayım' }));
  R.yetki.E_ayni_irk_baskasi_mailnation = kisa(await E.act('mail.nation', { text: 'ben de yazayım' }));
  R.yetki.D_diger_irk_announce = kisa(await D.act('realm.announce', { text: 'ork fermanı' }));
  R.yetki.D_diger_irk_mailnation = kisa(await D.act('mail.nation', { text: 'ork postası' }));
  { const c2 = await A.char('char.create', { name: 'Basbugalt', race: 'sancak', cls: 'mage', gender: 'm' }); R.yetki.A_alt_karakter_olustur = kisa(c2);
    R.yetki.A_alt_karakter_announce = kisa(await A.act('realm.announce', { text: 'alt karakterden ferman' }));
    R.yetki.A_alt_karakter_mailnation = kisa(await A.act('mail.nation', { text: 'alt karakterden posta' }));
    R.yetki.A_ana_karaktere_don = kisa(await A.char('char.select', { id: String(A.pid) })); }
  // ferman XSS (3 ferman, 31 dk aralık) + metin süzgeci + raw sızıntısı
  const FER = [P.img + ' ' + P.svg, P.js + ' ' + P.tpl.slice(0, 60), P.scr + ' amk ' ];
  for (let i = 0; i < FER.length; i++) {
    if (i) saatYaz(simdi() + 31 * 60000);
    const r = await A.act('realm.announce', { text: FER[i] }); kayit('A_announce_' + i, kisa(r));
    if (i === 0) kayit('A_announce_hemen_tekrar (decree-wait)', kisa(await A.act('realm.announce', { text: 'ikinci' })));
    const cv = await C.actNS('realm.view'); R['C_realm.view_pin_' + i] = cv.j.result?.pin; R['C_realm.view_ham_raw_var_' + i] = JSON.stringify(cv.j).includes('"raw"');
    const ch = await C.actNS('chat.list', { ch: 'f' }).catch(() => null); R['C_chat_f_pin_' + i] = ch?.j?.result?.pin ?? ch?.j?.code;
    await U(`(C) => { C.closeWin(true); return C.ACT.chatOpen({ tab: 'f' }); }`); await p.waitForTimeout(4500); await ol('irk_sohbeti_ferman_' + i);
    await U(`(C) => { C.closeWin(true); return C.ACT.cbTab?.({ tab: 'f' }); }`); await p.waitForTimeout(2500); await ol('serit_f_ferman_' + i);
    await U(`(C) => { C.closeWin(true); return C.ACT.otag({ tab: 'ruler' }); }`); await p.waitForTimeout(4500); await ol('otag_ruler_' + i);
  }
  // günlük sınır: aynı gün 6 ferman (3 yazıldı) → 3 daha, 7. reddedilmeli
  for (let i = 3; i < 7; i++) { saatYaz(simdi() + 31 * 60000); const r = await A.act('realm.announce', { text: 'sınır denemesi ' + i }); kayit('A_announce_' + i + (dayKey(simdi()) !== dayKey(T2) ? '_GUN_DEGISTI' : ''), kisa(r)); }
  // ulus postası
  const NM = Object.values(P).join(' ');
  kayit('A_mail.nation_xss', kisa(await A.act('mail.nation', { text: NM })));
  kayit('A_mail.nation_ayni_gun_ikinci', kisa(await A.act('mail.nation', { text: 'ikinci posta' })));
  kayit('A_mail.nation_kufur_suzgec', 'ertesi gün');
  kayit('A_mail.who', kisa(await A.act('mail.who')));
  await U(`(C) => { C.closeWin(true); return C.ACT.mail(); }`); await p.waitForTimeout(4500); await ol('posta_liste');
  for (let k = 0; k < 4; k++) { await p.evaluate(k => document.querySelectorAll('.pst-row')[k]?.click(), k); await p.waitForTimeout(700); }
  await ol('posta_acik');
  await U(`(C) => { C.closeModal?.(); C.closeWin(true); return C.ACT.notifs?.(); }`); await p.waitForTimeout(4000); await ol('bildirimler');
  // susturulmuş Başbuğ (yönetici susturması: social.adminSocial 'mute')
  saatYaz(simdi() + 24 * 3600000); // ertesi gün (günlük sınırlar sıfır)
  kayit('admin_mute_A', (await adminSocial(st, 'mute', { id: A.pid, minutes: 120, reason: 'denetim' }, env())).body.ok);
  R.yetki.susturulmus_announce = kisa(await A.act('realm.announce', { text: 'susturulmuşken ferman' }));
  R.yetki.susturulmus_mailnation = kisa(await A.act('mail.nation', { text: 'susturulmuşken ulus postası' }));
  R.yetki.susturulmus_chat_f = kisa(await A.act('chat.send', { ch: 'f', text: 'susturulmuşken sohbet' }));
  await adminSocial(st, 'unmute', { id: A.pid }, env());
  // yasaklı Başbuğ (guard.adminBan)
  saatYaz(simdi() + 31 * 60000);
  await adminBan(st, A.pid, { hours: 2, why: 'conduct', reason: 'denetim' }, env());
  R.yetki.yasakli_announce = kisa(await A.act('realm.announce', { text: 'yasaklıyken ferman' }));
  R.yetki.yasakli_mailnation = kisa(await A.act('mail.nation', { text: 'yasaklıyken posta' }));
  { const cv = await C.actNS('realm.view'); R.yetki.yasakli_hala_basbug_mu = { ruler: cv.j.result?.ruler?.name, pin: cv.j.result?.pin?.text?.slice(0, 60) }; }
  // aynı hesabın diğer karakterine geçip (yasak karakter başına) yazabilir mi
  { const ch = await A.char('char.list'); const alt = (ch.j.result?.chars || []).find(x => x.name === 'Basbugalt'); R.yetki.yasakli_hesap_alt_secim = kisa(await A.char('char.select', { id: String(alt?.id) }));
    R.yetki.yasakli_hesap_alt_announce = kisa(await A.act('realm.announce', { text: 'alt karakterden' })); await A.char('char.select', { id: String(A.pid) }); }
  await adminUnban(st, A.pid, { reason: 'denetim' }, env());
  // metin süzgeci: ferman ve ulus postası küfür
  saatYaz(simdi() + 24 * 3600000); // ertesi gün: ulus postası günlük hakkı yenilensin
  const k1 = await A.act('realm.announce', { text: 'aq bu bir deneme amk' }); kayit('A_announce_kufur', kisa(k1));
  const k2 = await A.act('mail.nation', { text: 'aq bu bir ulus deneme amk' }); kayit('A_mailnation_kufur', kisa(k2));
  { const cv = await C.actNS('realm.view'); R.suzgec_pin = cv.j.result?.pin?.text; R.suzgec_raw_sizinti = JSON.stringify(cv.j).includes('amk');
    const ml = await C.actNS('mail.list'); const n = (ml.j.result?.mail || ml.j.result || []).filter?.(m => m.kind === 'nation') || []; R.suzgec_ulus_postasi = n.map(m => m.text.slice(0, 120)); R.suzgec_ulus_raw_sizinti = JSON.stringify(ml.j).includes('amk'); }
  // uzunluk/tip
  saatYaz(simdi() + 31 * 60000);
  R.yetki.announce_121_karakter = kisa(await A.act('realm.announce', { text: 'a'.repeat(121) }));
  R.yetki.announce_dizi = kisa(await A.act('realm.announce', { text: ['x'] }));
  R.yetki.announce_bosluk = kisa(await A.act('realm.announce', { text: '   \n\t  ' }));
  R.yetki.mailnation_401 = kisa(await A.act('mail.nation', { text: 'b'.repeat(401) }));
  // tarayıcı son tur (küfürlü ferman + ulus postası görünümü)
  await U(`(C) => { C.closeWin(true); return C.ACT.chatOpen({ tab: 'f' }); }`); await p.waitForTimeout(4000); await ol('irk_sohbeti_son');
  await U(`(C) => { C.closeWin(true); return C.ACT.mail(); }`); await p.waitForTimeout(4000); await ol('posta_son');
  R.tarayici.son = await p.evaluate(() => ({ xss: window.__xss, ham: window.__ham }));
  // depoda ham saklama
  { const q = await st.pool.query("SELECT doc::text AS d FROM dd_docs WHERE coll IN ('realm','mailf')"); const t = q.rows.map(r => r.d).join('\n'); R.depo = { img_ham: t.includes('<img src=x onerror'), svg_ham: t.includes('<svg onload'), raw_alani: t.includes('"raw"') }; }
} catch (e) { R.istisna = String(e?.stack || e).slice(0, 800); console.log('İSTİSNA', R.istisna); }
finally { await b.close(); await st.close(); await durdur(); }
R.err = R.err.filter(x => !/favicon/.test(x)); R.ekran = shots;
fs.writeFileSync(path.join(KANIT, 'ferman.json'), JSON.stringify(R, null, 1));
console.log(JSON.stringify({ yetki: R.yetki, tarayici: R.tarayici, err: R.err.slice(0, 10), depo: R.depo, suzgec: [R.suzgec_pin, R.suzgec_raw_sizinti, R.suzgec_ulus_postasi, R.suzgec_ulus_raw_sizinti] }, null, 1));
