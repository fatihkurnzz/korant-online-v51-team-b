// UZN-2: gerçek ağ kopmaları (sunucu kipi, PG kalıcı). Gerçek sunucu süreci (sunucu-saat.mjs, saat kaydırma yok), gerçek Chromium. Değişmemiş oyun kodu.
// node ag.js <çıktı.json> [senaryolar virgüllü: s1,s2,s3,s4,s5,s6,s7,s8]   (DATABASE_URL, SPORT=8863)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const KOK = path.resolve(__dirname, '..', '..'); const OUT = process.argv[2]; const SEC = (process.argv[3] || 's1,s2,s3,s4,s5,s6,s7,s8').split(',');
const SPORT = +(process.env.SPORT || 8863); const base = `http://127.0.0.1:${SPORT}`;
const T0 = Date.now(); const sn = () => +((Date.now() - T0) / 1000).toFixed(1); const log = (...a) => console.log(sn() + 's', ...a);
const R = { aday_sha: '838032c7fb0c1309d8942c4b77d17b9a8b303c00', depo: 'pg', senaryo: {}, toast: [], hata: [], istek_fail: 0, http: {} };
const yaz = () => fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
let ch = null;
const baslat = (ek = {}) => new Promise((ok, no) => { ch = spawn(process.execPath, [path.join(KOK, '_opus_denetim/betik/sunucu-saat.mjs')], { env: { ...process.env, PORT: String(SPORT), DD_BOTS: '0', DD_SWEEP_MS: '0', ...ek }, stdio: ['ignore', 'pipe', 'pipe'] });
  let e = ''; ch.stderr.on('data', d => { e += d; R.stderr = (R.stderr || '') + String(d).slice(0, 500); }); const t = setTimeout(() => no(new Error('açılmadı ' + e)), 30000);
  ch.stdout.on('data', d => { if (/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); ch.on('exit', c => { clearTimeout(t); no(new Error('çıktı ' + c + e.slice(0, 300))); }); });
const oldur = (sig = 'SIGKILL') => new Promise(ok => { if (!ch) return ok(); const c = ch; ch = null; c.once('exit', ok); c.kill(sig); });
const api = async (p, body, tok) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json().catch(() => null) }; };
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { PgStore } = await import(path.join(KOK, 'sunucu/store-pg.mjs')); const { charCurrent } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
  { const s0 = new PgStore(process.env.DATABASE_URL); await s0.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await s0.init(); await s0.close(); }
  const st = await new PgStore(process.env.DATABASE_URL).init();
  await baslat();
  const reg = await api('/api/auth/register', { user: 'agci', pass: 'gizli12345' }); const tok = reg.j.token;
  await api('/api/char', { type: 'char.create', name: 'Agci', race: 'sancak', cls: 'warrior', gender: 'm' }, tok);
  const pid = await charCurrent(st, 'u:agci');
  for (let k = 0; k < 5; k++) { const x = await st.byId(pid); Object.assign(x.state, { lvl: 30, xp: 0 }); x.state.akce += 1000000; x.state.createdAt -= 10 * 86400000; if (x.state.tut) x.state.tut.end = true; x.state.energy = 3000; if (await st.commit([{ t: 'player', id: pid, state: x.state, ver: x.ver }])) break; }
  const sunucu = async () => { const s = (await st.byId(pid)).state; return { akce: s.akce, hp: s.pots?.hp, energy: s.energy, battle: s.battle ? { id: s.battle.id, n: (s.battle.acts || s.battle.actions || []).length } : null, items: s.items.length, sess: s.sess?.id?.slice(0, 6) }; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 } });
  await ctx.addInitScript(t => { try { localStorage.setItem('dd_token_v1', t); localStorage.setItem('dd_oto', '1'); } catch { }
    window.__toast = []; new MutationObserver(() => { const el = document.getElementById('toastAlt'); const t = el?.textContent; const L = window.__toast[window.__toast.length - 1]; if (t && (!L || L[1] !== t || Date.now() - L[0] > 2500)) window.__toast.push([Date.now(), t]); }).observe(document, { subtree: true, childList: true, characterData: true }); }, tok);
  const p = await ctx.newPage();
  p.on('pageerror', e => R.hata.push([sn(), 'pageerror', e.message.slice(0, 200)]));
  p.on('console', m => { if (m.type() === 'error') R.hata.push([sn(), 'console', m.text().slice(0, 160)]); });
  let apiSay = 0, apiTur = [];
  p.on('request', q => { if (q.url().includes('/api/')) { apiSay++; try { apiTur.push([sn(), JSON.parse(q.postData() || '{}').type || q.url().split('/api/')[1]]); } catch { } } });
  p.on('requestfailed', () => R.istek_fail++);
  p.on('response', s => { if (s.url().includes('/api/')) { const c = s.status(); R.http[c] = (R.http[c] || 0) + 1; } });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const ist = () => p.evaluate(async () => { const A = await import('/js/api.js'); const S = A.S; return { akce: S?.akce, hp: S?.pots?.hp, energy: S?.energy, battle: S?.battle ? { id: S.battle.id } : null, items: S?.items?.length, kilit: A.locked() ? A.locked().kind : null, sonuc: document.querySelector('.p25bres')?.className?.match(/zafer|yenilgi/)?.[0] || null, savasEkrani: !!document.querySelector('#battleUI:not([hidden]), .bt-hud:not([hidden])') }; });
  const run = (t, a) => p.evaluate(async ([t, a]) => { const C = await import('/js/ui-core.js'); try { const r = await Promise.race([C.run(t, a), new Promise(ok => setTimeout(() => ok('__ZAMAN_ASIMI_25s'), 25000))]); return r === '__ZAMAN_ASIMI_25s' ? r : r ? 'ok' : 'null(ret/hata)'; } catch (e) { return 'istisna ' + e.message; } }, [t, a]);
  const toastlar = async (from) => (await p.evaluate(() => window.__toast)).filter(x => x[0] >= from).map(x => x[1]);
  const tutarli = async ad => { const a = await ist(), s = await sunucu(); const esit = a.akce === s.akce && a.hp === s.hp && a.items === s.items && JSON.stringify(a.battle?.id ?? null) === JSON.stringify(s.battle?.id ?? null); return { ad, istemci: a, sunucu: s, akce_hp_esya_savas_esit: esit }; };
  const savasBaslat = () => p.evaluate(async () => { const B = await import('/js/ui-battle.js'); window.__sv = 'bekliyor'; B.startBattle({ stage: '1-1' }, true).then(() => { window.__sv = 'startBattle döndü'; }, e => { window.__sv = 'istisna ' + e.message; }); });
  const savasta = async (ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { const a = await ist(); if (a.battle) return true; await bekle(300); } return false; };
  try {
    await p.goto(base + '/?gfx=low'); await p.waitForTimeout(2500); await tk('.ld-go', 30000); await p.waitForTimeout(1200); await tk('.sv-go', 8000); await tk('#tkenter', 20000); await p.waitForTimeout(6000);
    R.giris = await ist(); log('giriş', JSON.stringify(R.giris)); if (R.giris.akce == null) throw new Error('BLOCKED giriş');
    const S = R.senaryo;
    if (SEC.includes('s1')) { const t = Date.now(), n0 = apiSay; await ctx.setOffline(true); await bekle(5000); await ctx.setOffline(false); await bekle(2000);
      const r = await run('npc.pot', { k: 'hp', n: 1 }); S.s1_cevrimdisi_5sn = { islem_sonra: r, kopukken_api_denemesi: apiSay - n0, toast: await toastlar(t), ...(await tutarli('s1')) }; log('s1', JSON.stringify(S.s1_cevrimdisi_5sn)); yaz(); }
    if (SEC.includes('s2')) { const t = Date.now(); const once = await sunucu(); await ctx.setOffline(true); await bekle(10000);
      const r1 = await run('npc.pot', { k: 'hp', n: 1 }); const k1 = await ist(); await bekle(50000); await ctx.setOffline(false); await bekle(8000);
      const r2 = await run('npc.pot', { k: 'hp', n: 1 }); S.s2_cevrimdisi_60sn = { once_sunucu: once, kopukken_islem: r1, kopukken_istemci: k1, sonra_islem: r2, beklenen_hp_artisi: 1, gercek_hp_artisi: (await sunucu()).hp - once.hp, toast: await toastlar(t), ...(await tutarli('s2')) }; log('s2', JSON.stringify(S.s2_cevrimdisi_60sn)); yaz(); }
    if (SEC.includes('s3')) { const t = Date.now(), f0 = R.istek_fail, h0 = R.hata.length; await ctx.setOffline(true); await bekle(300000); const f1 = R.istek_fail; await ctx.setOffline(false); const n1 = apiSay; await bekle(30000);
      const turler = apiTur.filter(x => x[0] >= sn() - 30).map(x => x[1]);
      S.s3_cevrimdisi_5dk = { kopukken_basarisiz_istek: f1 - f0, kopukken_yeni_hata: R.hata.slice(h0).slice(0, 10), geri_gelince_30sn_api: apiSay - n1, geri_gelince_turler: [...new Set(turler)], toast: await toastlar(t), ...(await tutarli('s3')) };
      const r = await run('npc.pot', { k: 'hp', n: 1 }); S.s3_cevrimdisi_5dk.sonra_islem = r; Object.assign(S.s3_cevrimdisi_5dk, { sonra: await tutarli('s3b') }); log('s3', JSON.stringify(S.s3_cevrimdisi_5dk).slice(0, 600)); yaz(); }
    if (SEC.includes('s4')) { const t = Date.now(); const once = await sunucu(); await oldur('SIGKILL'); await bekle(2000);
      const r1 = await run('npc.pot', { k: 'hp', n: 1 }); await bekle(8000); await baslat(); await bekle(1500);
      const r2 = await run('npc.pot', { k: 'hp', n: 1 }); S.s4_sunucu_olduruldu = { once_sunucu: once, kapaliyken_islem: r1, yeniden_baslatma_sonrasi_islem: r2, beklenen_hp_artisi: 1, gercek_hp_artisi: (await sunucu()).hp - once.hp, toast: await toastlar(t), ...(await tutarli('s4')) }; log('s4', JSON.stringify(S.s4_sunucu_olduruldu)); yaz(); }
    const savasSenaryo = async (ad, kopar, onar, sureMs, sonraBekle = 40000) => {
      const t = Date.now(); const once = await sunucu(); await savasBaslat(); const basla = await savasta();
      await bekle(4000); const ortada = await sunucu(); await kopar(); await bekle(sureMs); await onar(); const izle = [];
      for (let i = 0; i < sonraBekle / 2000; i++) { await bekle(2000); const a = await ist(); izle.push([((Date.now() - t) / 1000).toFixed(0), a.battle?.id ?? null, a.sonuc, a.savasEkrani]); if (a.sonuc) break; }
      const son = await tutarli(ad); const s2 = await sunucu();
      // hub'a dön: açık savaş varsa ui-hub otomatik terk eder mi
      await p.evaluate(async () => { document.querySelector('.p25bres [data-a="hub"]')?.click(); const C = await import('/js/ui-core.js'); try { C.ACT.hub(); } catch { } }); await bekle(3000);
      const hubSonra = await tutarli(ad + '_hub');
      const r = await run('battle.start', { stage: '1-1' }); const yeni = await ist(); if (yeni.battle) await run('battle.abandon', { id: yeni.battle.id });
      return { savas_basladi: basla, once_sunucu: once, kopma_aninda_sunucu: ortada, izleme: izle, sw: await p.evaluate(() => window.__sv), toast: await toastlar(t), son, hub_sonrasi: hubSonra, sonraki_battle_start: r, sunucu_son: s2 };
    };
    if (SEC.includes('s5')) { S.s5_savas_ortasi_60sn_cevrimdisi = await savasSenaryo('s5', () => ctx.setOffline(true), () => ctx.setOffline(false), 60000); log('s5', JSON.stringify(S.s5_savas_ortasi_60sn_cevrimdisi).slice(0, 900)); yaz(); }
    if (SEC.includes('s6')) { S.s6a_savas_ortasi_sunucu_3sn = await savasSenaryo('s6a', () => oldur('SIGKILL'), () => baslat(), 1000); log('s6a', JSON.stringify(S.s6a_savas_ortasi_sunucu_3sn).slice(0, 900)); yaz();
      S.s6b_savas_ortasi_sunucu_20sn = await savasSenaryo('s6b', () => oldur('SIGKILL'), () => baslat(), 20000); log('s6b', JSON.stringify(S.s6b_savas_ortasi_sunucu_20sn).slice(0, 900)); yaz(); }
    if (SEC.includes('s7')) { // 429: aynı adresten komşu istek seli (varsayılan fren 25 rps/80) savaş sırasında
      let sel = false, selci = null; const selBasla = async () => { sel = true; selci = (async () => { let n = 0, k429 = 0; while (sel) { const st = await Promise.all(Array.from({ length: 10 }, () => fetch(base + '/api/nufus', { method: 'POST' }).then(r => r.status).catch(() => 0))); n += st.length; k429 += st.filter(x => x === 429).length; await bekle(150); } return { n, k429 }; })(); };
      const sonuc = await savasSenaryo('s7', selBasla, async () => { sel = false; }, 20000, 30000);
      sonuc.sel_istek = await selci; S.s7_savas_ortasi_429 = sonuc;
      // açık kalan savaş sonradan nasıl kapanıyor: 60 sn boyunca sunucu durumu
      const iz = []; for (let i = 0; i < 6; i++) { iz.push([i * 10, await sunucu()]); await bekle(10000); } S.s7_savas_ortasi_429.sonraki_60sn_sunucu = iz;
      log('s7', JSON.stringify(S.s7_savas_ortasi_429).slice(0, 1200)); yaz(); }
    if (SEC.includes('s8')) { const t = Date.now();
      const me = await api('/api/me', {}, tok); // başka cihaz: /api/me oturumu devralır (X-DD-Session yok → sid boş; devralma olmaz)
      const ctx2 = await b.newContext({ viewport: { width: 880, height: 406 } }); await ctx2.addInitScript(t => { try { localStorage.setItem('dd_token_v1', t); } catch { } }, tok);
      const q = await ctx2.newPage(); await q.goto(base + '/?gfx=low'); await q.waitForTimeout(2500); await q.evaluate(() => document.querySelector('.ld-go')?.click()); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelector('.sv-go')?.click()); await q.waitForTimeout(4000);
      const r1 = await run('npc.pot', { k: 'hp', n: 1 }); await bekle(1000);
      const k1 = await ist(); const ekran = await p.evaluate(() => document.body.innerText.match(/[^\n]*(başka bir cihaz|cihazda|sekmede)[^\n]*/i)?.[0] || null);
      S.s8a_409_oturum_devri = { ilk_sekme_islem: r1, kilit: k1.kilit, ekran, toast: await toastlar(t) };
      await api('/api/auth/logout', {}, tok);
      const r2 = await q.evaluate(async () => { const C = await import('/js/ui-core.js'); const r = await C.run('npc.pot', { k: 'hp', n: 1 }); await new Promise(r => setTimeout(r, 1000)); return { run: r, giris_ekrani: !!document.querySelector('#giris, .giris, form input[type=password]'), jeton: !!localStorage.getItem('dd_token_v1'), toast: window.__toast?.slice(-2) }; });
      S.s8b_401_cikis = r2; log('s8', JSON.stringify([S.s8a_409_oturum_devri, S.s8b_401_cikis])); yaz(); }
  } catch (e) { R.istisna = String(e.stack || e).slice(0, 800); log('HATA', e.message); }
  finally { R.api_tur_son = apiTur.slice(-60); yaz(); await b.close(); await st.close(); await oldur('SIGTERM'); process.exit(0); }
})();
