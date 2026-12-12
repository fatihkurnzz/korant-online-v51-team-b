// IST denetimi: depolanmış XSS uçtan uca (gerçek sunucu süreci + gerçek Chromium). Aday SHA d80a31e1.
// Akış: sunucu (node sunucu/sunucu.mjs, dosya deposu, PORT 8811) → A ve B hesabı HTTP ile → [depo yaması: ön koşul] →
// A yükleri HTTP ile yazar (sohbet g/f/c/p, posta, klan postası, klan duyuru/tanıtım, adaylık sözü, destek talebi, şikâyet notu) →
// B tarayıcıda açılır, pencereler açılır, window.__xss / ham etiket / konsol denetlenir.
// Kullanım: node _opus_denetim/betik/xss.mjs  (cwd = k-xss)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const KANIT = path.join(KOK, '_opus_denetim', 'kanit'); fs.mkdirSync(KANIT, { recursive: true });
const PORT = +(process.env.PORT || 8811), base = `http://127.0.0.1:${PORT}`;
const DOSYA = path.join(KOK, '_opus_denetim', 'veri', 'xss-dunya.json'); fs.rmSync(path.dirname(DOSYA), { recursive: true, force: true }); fs.mkdirSync(path.dirname(DOSYA), { recursive: true });
const { FileStore } = await import(path.join(KOK, 'sunucu/store-file.mjs'));
const { charCurrent } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
const R = { sha: 'd80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a', yaz: {}, tarayici: {}, err: [] };
let cocuk = null;
const baslat = async () => { cocuk = spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, PORT: String(PORT), DD_FILE: DOSYA, DD_BOTS: '0', DD_API_RPS: '0', DD_SWEEP_MS: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  cocuk.stderr.on('data', d => { R.stderr = ((R.stderr || '') + d).slice(-2000); });
  await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sunucu açılmadı')), 30000); cocuk.stdout.on('data', d => { if (/http:\/\/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); cocuk.on('exit', c => no(new Error('sunucu çıktı ' + c))); }); };
const durdur = async () => { if (!cocuk) return; const c = cocuk; cocuk = null; c.kill('SIGTERM'); await new Promise(ok => { c.on('exit', ok); setTimeout(ok, 5000); }); };
const call = async (p, body, tok, hdr = {}) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body || {}) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { } return { status: r.status, j }; };
const bekle = ms => new Promise(r => setTimeout(r, ms));

const P = {
  img: '<img src=x onerror="window.__xss=(window.__xss||0)+1">',
  svg: '"><svg onload="window.__xss=(window.__xss||0)+1">',
  js: 'javascript:window.__xss=(window.__xss||0)+1',
  tpl: '{{constructor.constructor(\'window.__xss=1\')()}} ${window.__xss=1} `x`',
  scr: "'><script>window.__xss=(window.__xss||0)+1</script>&amp;&lt;",
};
const HEPSI = Object.values(P);

await baslat();
const hesap = async (user, ad) => {
  const r = await call('/api/auth/register', { user, pass: 'gizli1234' }); if (!r.j.ok) throw new Error('kayıt ' + JSON.stringify(r.j));
  const tok = r.j.token, hdr = { 'X-DD-Session': 's-' + user };
  const c = await call('/api/char', { type: 'char.create', name: ad, race: 'sancak', cls: 'warrior', gender: 'm' }, tok, hdr); if (!c.j.ok) throw new Error('karakter ' + JSON.stringify(c.j));
  return { user, tok, hdr, act: (type, a = {}) => call('/api/act', { type, ...a }, tok, hdr) };
};
const A = await hesap('saldirgan', 'Saldirgan'), B = await hesap('kurban', 'Kurban');
// ön koşul: depo yaması (sunucu durur → dosya yazılır → açılır). Seviye 40, Şan 600, hesap yaşı 10 gün, akçe.
await durdur();
{ const st = await new FileStore(DOSYA).init(); A.pid = await charCurrent(st, 'u:saldirgan'); B.pid = await charCurrent(st, 'u:kurban');
  for (const pid of [A.pid, B.pid]) { const r = await st.byId(pid); Object.assign(r.state, { lvl: 40, xp: 0, san: 600 }); r.state.akce += 1000000; r.state.createdAt -= 10 * 86400000; if (r.state.tut) r.state.tut.end = true; if (!(await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }]))) throw new Error('yama'); }
  st.flush(); }
await baslat();
const kaydet = async (ad, pr) => { const r = await pr; R.yaz[ad] = { status: r.status, ok: r.j.ok, code: r.j.code || null, msg: r.j.message || null }; return r; };
await kaydet('ping_A', A.act('ping')); await kaydet('ping_B', B.act('ping'));
const cc = await kaydet('clan.create', A.act('clan.create', { name: 'Kotuler' }));
const cid = cc.j.result?.id;
await kaydet('clan.settings_open', A.act('clan.settings', { open: true }));
await kaydet('clan.join_B', B.act('clan.join', { id: cid }));
await kaydet('clan.settings_notice_promo', A.act('clan.settings', { notice: HEPSI.join('\n'), promo: HEPSI.join('\n') }));
let i = 0;
for (const ch of ['g', 'f', 'c']) for (const [k, v] of Object.entries(P)) { await bekle(3200); await kaydet(`chat_${ch}_${k}`, A.act('chat.send', { ch, text: v })); i++; }
for (const [k, v] of Object.entries(P)) { await bekle(3200); await kaydet(`chat_p_${k}`, A.act('chat.send', { ch: 'p', to: String(B.pid), text: v })); }
for (const [k, v] of Object.entries(P)) await kaydet(`mail.send_${k}`, A.act('mail.send', { to: String(B.pid), text: v }));
await kaydet('clan.mail', A.act('clan.mail', { text: HEPSI.join(' ') }));
await kaydet('realm.run_slogan', A.act('realm.run', { slogan: P.img }));
await kaydet('support.new', A.act('ticket.open', { cat: 'bug', subject: P.svg.slice(0, 60), text: HEPSI.join(' ') }));
// B kendi destek talebi (öz-XSS yüzeyi; yönetici paneli yok)
await kaydet('support.new_B', B.act('ticket.open', { cat: 'bug', subject: P.img.slice(0, 60), text: HEPSI.join(' ') }));
// depoda ham saklanıyor mu (sunucu kaçışlamaz — istemci kaçışlamalı)
await bekle(800);
{ const raw = fs.readFileSync(DOSYA, 'utf8'); R.depo_ham = { img: raw.includes('<img src=x onerror='), svg: raw.includes('<svg onload='), script: raw.includes('<script>') }; }

// ---- B tarayıcıda ----
const b = await chromium.launch(); const shots = [];
try {
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage();
  await p.addInitScript(([tok]) => {
    if (location.origin !== 'null') { try { localStorage.setItem('dd_token_v1', tok); localStorage.setItem('dd_oto', '1'); } catch { } }
    window.__xss = 0; window.__ham = [];
    const tara = n => { if (!(n instanceof Element)) return; for (const e of [n, ...n.querySelectorAll('*')]) { for (const a of e.getAttributeNames?.() || []) if (/^on/i.test(a) && /__xss/.test(e.getAttribute(a))) window.__ham.push(e.tagName + ' ' + a); if (e.tagName === 'SCRIPT' && /__xss/.test(e.textContent)) window.__ham.push('SCRIPT'); if (e.tagName === 'A' && /^\s*javascript:/i.test(e.getAttribute('href') || '')) window.__ham.push('A href=javascript'); } };
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) tara(n); }).observe(document, { childList: true, subtree: true });
  }, [B.tok]);
  p.on('pageerror', e => R.err.push('JS: ' + e.message.slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error') R.err.push('C: ' + m.text().slice(0, 200)); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const C = (src, arg) => p.evaluate(async ([src, arg]) => { const C = await import('/js/ui-core.js'); const A = await import('/js/api.js'); return await (new Function('C', 'A', 'arg', 'return (' + src + ')(C, A, arg)'))(C, A, arg); }, [src, arg]);
  const ol = async ad => { const v = await p.evaluate(() => ({ xss: window.__xss, ham: window.__ham.slice(), metin: (document.querySelector('#win:not([hidden])')?.innerText || '') + ' ' + (document.querySelector('#modal:not([hidden])')?.innerText || '') + ' ' + (document.querySelector('#chatbar')?.innerText || '') })); const g = HEPSI.filter(x => v.metin.includes(x.slice(0, 18))).length; R.tarayici[ad] = { xss: v.xss, ham_etiket: v.ham.length, yuk_metin_olarak_gorunur: g }; const f = path.join(KANIT, `xss-${ad}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 50 }); shots.push(f); };
  await p.goto(base + '/'); await p.waitForTimeout(2500);
  await tk('.ld-go', 30000); await p.waitForTimeout(1500); await tk('.sv-go', 6000); await tk('#tkenter', 30000); await p.waitForTimeout(6000);
  R.tarayici.giris = await C(`(C, A) => ({ local: window.DD_LOCAL, ad: A.S?.name, pid: A.S?.char?.id })`);
  await C(`C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.ACT.hub?.(); }`); await p.waitForTimeout(3000);
  for (const t of ['g', 'f', 'c', 'p']) { await C(`(C, A, t) => C.ACT.cbTab({ tab: t })`, t); await p.waitForTimeout(2500); await ol('serit_' + t); }
  for (const t of ['g', 'f', 'c']) { await C(`(C, A, t) => C.ACT.chatOpen({ tab: t })`, t); await p.waitForTimeout(4500); await ol('sohbet_' + t);
    if (t === 'g') { R.tarayici.cmore_sayisi = await p.evaluate(() => document.querySelectorAll('.cm .cmore').length);
      await p.evaluate(() => document.querySelector('.cm .cmore')?.click()); await p.waitForTimeout(1200); await ol('g_mesaj_menusu');
      await p.evaluate(() => document.querySelector('#modal [data-a="reportAsk"]')?.click()); await p.waitForTimeout(1200); await ol('g_sikayet_kutusu');
      await p.evaluate(() => { document.querySelector('#modal [data-a="closeModal"]')?.click(); }); await C(`C => C.closeModal()`);
      await C(`(C, A, t) => C.ACT.chatOpen({ tab: t })`, t); await p.waitForTimeout(3000);
      await p.evaluate(() => document.querySelectorAll('.cm .cmore')[1]?.click()); await p.waitForTimeout(1000); await p.evaluate(() => document.querySelector('#modal [data-a="quoteMsg"]')?.click()); await p.waitForTimeout(800);
      R.tarayici.alinti_kutusu = await p.evaluate(() => (document.getElementById('chtext') || document.getElementById('cbtext'))?.value || null); } }
  await C(`(C, A) => C.ACT.chatOpen({ tab: 'p' })`); await p.waitForTimeout(3500); await ol('sohbet_p_liste');
  await C(`(C, A, id) => C.ACT.chConv({ id, name: 'Saldirgan' })`, String(A.pid)); await p.waitForTimeout(4500); await ol('sohbet_p_konusma');
  // mesaj menüsü (alıntı / şikâyet): data-text dataset'ten geri okunup yeniden çiziliyor
  await p.evaluate(() => document.querySelector('.cm .cmore')?.click()); await p.waitForTimeout(1200); await ol('mesaj_menusu');
  await p.evaluate(() => document.querySelector('#modal [data-a="reportAsk"]')?.click()); await p.waitForTimeout(1200); await ol('sikayet_kutusu');
  await C(`C => { C.closeModal(); C.closeWin(true); }`);
  await C(`C => C.ACT.mail()`); await p.waitForTimeout(4000); await ol('posta');
  for (let k = 0; k < 7; k++) { await p.evaluate(k => document.querySelectorAll('.pst-row')[k]?.click(), k); await p.waitForTimeout(600); }
  await ol('posta_hepsi_acildi');
  await C(`C => { C.closeWin(true); C.ACT.clan({ tab: 'info' }); }`); await p.waitForTimeout(4500); await ol('klan');
  await C(`(C, A, id) => { C.closeWin(true); return C.ACT.clanPage({ id }); }`, cid); await p.waitForTimeout(3000); await ol('klan_sayfasi');
  await C(`(C, A, id) => { C.closeModal(); return C.ACT.pcard({ id }); }`, String(A.pid)); await p.waitForTimeout(3000); await ol('oyuncu_karti');
  await C(`C => { C.closeModal(); C.ACT.otag({ tab: 'ruler' }); }`); await p.waitForTimeout(4500); await ol('otag_secim');
  await C(`C => { C.closeWin(true); C.ACT.rankMenu?.(); }`); await p.waitForTimeout(3000); await ol('siralama');
  await C(`C => { C.closeModal(); C.closeWin(true); C.ACT.supportMenu?.(); }`); await p.waitForTimeout(3500); await ol('destek_liste');
  await p.evaluate(() => document.querySelector('[data-a="spOpen"]')?.click()); await p.waitForTimeout(3000); await ol('destek_talep');
  await C(`C => { C.closeModal(); C.closeWin(true); C.ACT.notifs?.(); }`); await p.waitForTimeout(3500); await ol('bildirimler');
  await C(`C => { C.closeModal(); C.closeWin(true); C.ACT.news?.(); }`); await p.waitForTimeout(3500); await ol('duyurular');
  R.tarayici.sw_onbellek = await p.evaluate(async () => { const out = { sw: !!navigator.serviceWorker?.controller, kayit: !!(await navigator.serviceWorker?.getRegistration()), anahtar: [], api: [], toplam: 0 }; for (const k of await caches.keys()) { out.anahtar.push(k); const c = await caches.open(k); for (const q of await c.keys()) { out.toplam++; if (/\/api\//.test(q.url)) out.api.push(q.url); } } return out; });
  R.tarayici.localStorage_jeton = await p.evaluate(() => ({ anahtar: Object.keys(localStorage).filter(k => /token|sess/i.test(k)), jeton_uzunluk: (localStorage.getItem('dd_token_v1') || '').length, cookie: document.cookie }));
  R.tarayici.son = await p.evaluate(() => ({ xss: window.__xss, ham: window.__ham }));
} catch (e) { R.istisna = String(e?.stack || e).slice(0, 600); }
finally { await b.close(); await durdur(); }
R.err = R.err.filter(x => !/favicon/.test(x)); R.ekran = shots.map(f => path.relative(KOK, f));
fs.writeFileSync(path.join(KANIT, 'xss.json'), JSON.stringify(R, null, 1));
console.log(JSON.stringify({ yaz: Object.fromEntries(Object.entries(R.yaz).map(([k, v]) => [k, `${v.status}/${v.ok ? 'ok' : v.code}`])), depo_ham: R.depo_ham, tarayici: R.tarayici, err: R.err.slice(0, 10), istisna: R.istisna }, null, 1));
