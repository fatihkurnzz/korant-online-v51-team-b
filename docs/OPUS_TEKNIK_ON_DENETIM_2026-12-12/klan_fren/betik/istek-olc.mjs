// YTK Görev 2a: gerçek istemcinin /api istek hızı (sunucu kipi, gerçek sunucu süreci, Chromium). Aday SHA d80a31e1.
// Kullanım: node istek-olc.mjs  (PORT=8821). Sunucu DD_API_RPS=0 ile açılır (ölçüm frene takılmasın).
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const KANIT = path.join(KOK, '_opus_denetim', 'kanit');
const PORT = +(process.env.PORT || 8821), ETIKET = process.env.ETIKET || '04_istek_olcum', base = `http://127.0.0.1:${PORT}`;
const DOSYA = path.join(KOK, '_opus_denetim', 'veri', 'olc-dunya.json'); fs.rmSync(path.dirname(DOSYA), { recursive: true, force: true }); fs.mkdirSync(path.dirname(DOSYA), { recursive: true });
const { FileStore } = await import(path.join(KOK, 'sunucu/store-file.mjs'));
const { charCurrent } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
let cocuk = null, stderr = '';
const baslat = async () => { cocuk = spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, PORT: String(PORT), DD_FILE: DOSYA, DD_BOTS: '1', DD_API_RPS: process.env.FREN_RPS || '0', DD_API_BURST: process.env.FREN_BURST || '80', DD_SWEEP_MS: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  cocuk.stderr.on('data', d => { stderr = (stderr + d).slice(-3000); });
  await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sunucu açılmadı')), 30000); cocuk.stdout.on('data', d => { if (/http:\/\/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); cocuk.on('exit', c => no(new Error('sunucu çıktı ' + c))); }); };
const durdur = async () => { if (!cocuk) return; const c = cocuk; cocuk = null; c.kill('SIGTERM'); await new Promise(ok => { c.on('exit', ok); setTimeout(ok, 5000); }); };
const call = async (p, body, tok, hdr = {}) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body || {}) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { } return { status: r.status, j }; };
await baslat();
const r = await call('/api/auth/register', { user: 'olcum1', pass: 'gizli1234' }); const tok = r.j.token, hdr = { 'X-DD-Session': 's-olc' };
await call('/api/char', { type: 'char.create', name: 'Olcumcu', race: 'sancak', cls: 'warrior', gender: 'm' }, tok, hdr);
await durdur();
{ const st = await new FileStore(DOSYA).init(); const pid = await charCurrent(st, 'u:olcum1'); const x = await st.byId(pid); Object.assign(x.state, { lvl: 30, xp: 0 }); x.state.akce += 100000; x.state.createdAt -= 10 * 86400000; if (x.state.tut) x.state.tut.end = true; await st.commit([{ t: 'player', id: pid, state: x.state, ver: x.ver }]); st.flush(); }
await baslat();
await call('/api/act', { type: 'clan.create', name: 'Olcumklan' }, tok, hdr);
const REQ = [], R429 = [], TOAST = []; let faz = 'acilis'; const T0 = Date.now(); const FAZ = [];
const fazla = ad => { FAZ.push({ ad: faz, son: Date.now() }); faz = ad; FAZ.at(-1).bas ??= 0; };
const b = await chromium.launch(); const err = [];
try {
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage();
  await p.addInitScript(([tok]) => { try { localStorage.setItem('dd_token_v1', tok); localStorage.setItem('dd_oto', '1'); } catch { } }, [tok]);
  p.on('request', q => { const u = new URL(q.url()); if (!u.pathname.startsWith('/api/')) return; let ty = ''; try { ty = JSON.parse(q.postData() || '{}').type || ''; } catch { } REQ.push({ t: Date.now() - T0, faz, yol: u.pathname, ty }); });
  p.on('response', async q => { if (q.status() === 429) R429.push({ t: Date.now() - T0, faz, u: new URL(q.url()).pathname, ty: (()=>{ try { return JSON.parse(q.request().postData()||'{}').type||'' } catch { return '' } })() }); });
  setInterval(() => p.evaluate(() => [...document.querySelectorAll('.toast, #toast, .tst, [class*=toast]')].map(e => e.innerText).filter(Boolean)).then(v => { for (const x of v) if (!TOAST.includes(x)) TOAST.push(x); }).catch(() => {}), 400);
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 160)));
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const C = (src, arg) => p.evaluate(async ([src, arg]) => { const C = await import('/js/ui-core.js'); return await (new Function('C', 'arg', 'return (' + src + ')(C, arg)'))(C, arg); }, [src, arg]);
  const fz = []; const isaret = ad => { fz.push({ ad, t: Date.now() - T0 }); faz = ad; };
  isaret('acilis');
  await p.goto(base + '/'); await p.waitForTimeout(2500);
  await tk('.ld-go', 30000); await p.waitForTimeout(1500); await tk('.sv-go', 6000); await tk('#tkenter', 30000); await p.waitForTimeout(8000);
  await C(`C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.ACT.hub?.(); }`); await p.waitForTimeout(3000);
  isaret('bosta_anaekran_60s'); await p.waitForTimeout(60000);
  isaret('serit_klan_sekmesi_30s'); await C(`C => C.ACT.cbTab({ tab: 'c' })`); await p.waitForTimeout(30000); await C(`C => C.ACT.cbTab({ tab: 'g' })`);
  isaret('pencere_ac_kapa_40s');
  for (let k = 0; k < 4; k++) { for (const s of [`C => C.ACT.clan({ tab: 'info' })`, `C => C.ACT.mail()`, `C => C.ACT.rankMenu?.()`, `C => C.ACT.notifs?.()`]) { await C(s); await p.waitForTimeout(1800); await C(`C => { C.closeModal?.(); C.closeWin(true); }`); await p.waitForTimeout(700); } }
  isaret('sohbet_penceresi_30s'); await C(`C => C.ACT.chatOpen({ tab: 'g' })`); await p.waitForTimeout(30000); await C(`C => { C.closeWin(true); C.ACT.hub?.(); }`);
  isaret('savas_1-1_oto'); await C(`C => C.ACT.stage({ id: '1-1' })`); await p.waitForTimeout(2500); await tk('[data-a="vsStart"]', 5000);
  for (let k = 0; k < 60; k++) { await p.waitForTimeout(1000); if (REQ.some(x => x.ty === 'battle.finish')) break; }
  await p.waitForTimeout(4000);
  isaret('savas_sonrasi_bosta_20s'); await C(`C => { C.closeModal?.(); C.closeWin(true); C.ACT.hub?.(); }`); await p.waitForTimeout(20000);
  isaret('son');
  const shot = path.join(KANIT, ETIKET + '_son.jpg'); await p.screenshot({ path: shot, type: 'jpeg', quality: 50 });
  // özet
  const ozet = {};
  for (let i = 0; i < fz.length - 1; i++) { const a = fz[i], z = fz[i + 1], rs = REQ.filter(x => x.t >= a.t && x.t < z.t), sn = (z.t - a.t) / 1000;
    const tip = {}; for (const x of rs) { const k = x.ty || x.yol; tip[k] = (tip[k] || 0) + 1; }
    let tepe1 = 0, tepe5 = 0; for (const x of rs) { tepe1 = Math.max(tepe1, rs.filter(y => y.t >= x.t && y.t < x.t + 1000).length); tepe5 = Math.max(tepe5, rs.filter(y => y.t >= x.t && y.t < x.t + 5000).length); }
    ozet[a.ad] = { sure_sn: +sn.toFixed(1), istek: rs.length, ort_rps: +(rs.length / sn).toFixed(3), tepe_1sn: tepe1, tepe_5sn: tepe5, tip }; }
  fs.writeFileSync(path.join(KANIT, ETIKET + '.json'), JSON.stringify({ sha: 'd80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a', ozet, R429, TOAST, REQ, err, stderr }, null, 1));
  console.log(JSON.stringify({ ozet, r429: R429.length, r429tip: R429.reduce((m,x)=>(m[x.ty||x.u]=(m[x.ty||x.u]||0)+1,m),{}), TOAST, err: err.slice(0, 5) }, null, 1));
} finally { await b.close(); await durdur(); }
