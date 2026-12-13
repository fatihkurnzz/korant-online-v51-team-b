// UZN-1: uzun istemci oturumu (gerçek Chromium + CDP). Değişmemiş oyun kodu.
// node uzun.js <kip: sunucu|yerel> <port> <dakika> <çıktı_öneki>
//  sunucu: hesap HTTP ile açılır, karakter char.create; ön koşul yaması PG'de (seviye 30, akçe, enerji, hesap yaşı, öğretici bitti) — DATABASE_URL gerekir
//  yerel : arayüzden karakter oluşturma; dev.* (yerel kipte açık) ile seviye/enerji.
// Döngü: 14 pencere aç/kapa + sohbet mesajı + 1 savaş (dd_oto=1) + pazar/çanta; her 60 sn CDP Performance.getMetrics (GC sonrası ve öncesi), WebGL, istek/hata.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [KIP, PORT, DK, OUT] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5]];
const KOK = path.resolve(__dirname, '..', '..'); const base = `http://127.0.0.1:${PORT}`;
const T0 = Date.now(); const sn = () => +((Date.now() - T0) / 1000).toFixed(1); const log = (...a) => console.log(sn() + 's', ...a);
const R = { kip: KIP, port: PORT, dakika: DK, basla: new Date().toISOString(), adim: {}, metrik: [], olay: [], hata: [], savas: [], sohbet: [], istek: { toplam: 0, api: 0, fail: 0, s4xx: 0, s5xx: 0, s429: 0, kodlar: {}, api_tur: {} } };
const yaz = () => { fs.writeFileSync(OUT + '.json', JSON.stringify(R, null, 1)); const K = ['t', 'etiket', 'dongu', 'heap', 'heapGcOncesi', 'heapTotal', 'nodes', 'listeners', 'docs', 'frames', 'layoutObjects', 'dom', 'canv', 'geometries', 'textures', 'programs', 'textureMB', 'istek', 'api', 'fail', 's4xx', 's5xx', 's429', 'hata', 'savas_ok', 'savas_fail'];
  fs.writeFileSync(OUT + '.csv', K.join(',') + '\n' + R.metrik.map(m => K.map(k => m[k] ?? '').join(',')).join('\n') + '\n'); };
(async () => {
  let tok = null;
  if (KIP === 'sunucu') {
    const call = async (p, b, t) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}), 'X-DD-Session': 'kurulum' }, body: JSON.stringify(b || {}) }); return { status: r.status, j: await r.json().catch(() => null) }; };
    const u = 'uzun' + Date.now().toString(36).slice(-5); const r = await call('/api/auth/register', { user: u, pass: 'gizli12345' }); tok = r.j.token;
    const c = await call('/api/char', { type: 'char.create', name: 'Uzun' + Array.from({ length: 5 }, () => 'abcdefghijklmnoprstuvyz'[Math.floor(Math.random() * 23)]).join(''), race: 'sancak', cls: 'warrior', gender: 'm' }, tok); R.adim.kayit = [r.status, c.status, c.j?.ok];
    const { PgStore } = await import(path.join(KOK, 'sunucu/store-pg.mjs')); const { charCurrent } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
    const st = await new PgStore(process.env.DATABASE_URL).init(); const pid = await charCurrent(st, 'u:' + u); R.pid = pid;
    for (let k = 0; k < 5; k++) { const x = await st.byId(pid); Object.assign(x.state, { lvl: 30, xp: 0 }); x.state.akce += 2000000; x.state.createdAt -= 10 * 86400000; if (x.state.tut) x.state.tut.end = true; if (x.state.energy != null) x.state.energy = 3000; if (await st.commit([{ t: 'player', id: pid, state: x.state, ver: x.ver }])) { R.adim.yama = true; break; } }
    await st.close();
  }
  const b = await chromium.launch({ args: ['--enable-precise-memory-info', '--use-gl=swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'] });
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await ctx.addInitScript(t => { try { if (t) localStorage.setItem('dd_token_v1', t); localStorage.setItem('dd_oto', '1'); } catch { } }, tok);
  let hataSay = 0;
  p.on('pageerror', e => { hataSay++; R.hata.push([sn(), 'pageerror', e.message.slice(0, 220)]); });
  p.on('console', m => { if (m.type() === 'error') { hataSay++; R.hata.push([sn(), 'console', m.text().slice(0, 220)]); } });
  const I = R.istek;
  p.on('request', q => { I.toplam++; if (q.url().includes('/api/')) { I.api++; try { const t = JSON.parse(q.postData() || '{}').type || q.url().split('/api/')[1]; I.api_tur[t] = (I.api_tur[t] || 0) + 1; } catch { } } });
  p.on('requestfailed', q => { I.fail++; if (I.fail < 200) R.olay.push([sn(), 'requestfailed', q.url().slice(-80), q.failure()?.errorText]); });
  p.on('response', s => { const c = s.status(); if (c >= 400) { I.kodlar[c] = (I.kodlar[c] || 0) + 1; if (c >= 500) I.s5xx++; else I.s4xx++; if (c === 429) I.s429++; if (Object.values(I.kodlar).reduce((a, b) => a + b, 0) < 200) R.olay.push([sn(), 'http' + c, s.url().slice(-80)]); } });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable');
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  let dongu = 0, sOk = 0, sFail = 0;
  const olc = async etiket => {
    const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(300);
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    const gl = await p.evaluate(() => { let st = {}; try { const x = window.DD_GFX.stats(); st = { geometries: x.geometries, textures: x.textures, programs: x.programs, textureMB: x.textureMB }; } catch { } return { dom: document.getElementsByTagName('*').length, canv: document.querySelectorAll('canvas').length, ...st }; }).catch(() => ({}));
    const o = { t: sn(), etiket, dongu, heap: m.JSHeapUsedSize, heapGcOncesi: m0.JSHeapUsedSize, heapTotal: m.JSHeapTotalSize, nodes: m.Nodes, listeners: m.JSEventListeners, docs: m.Documents, frames: m.Frames, layoutObjects: m.LayoutObjects, ...gl, istek: I.toplam, api: I.api, fail: I.fail, s4xx: I.s4xx, s5xx: I.s5xx, s429: I.s429, hata: hataSay, savas_ok: sOk, savas_fail: sFail };
    R.metrik.push(o); yaz(); log(etiket, 'heap', (o.heap / 1e6).toFixed(1), 'nodes', o.nodes, 'lst', o.listeners, 'docs', o.docs, 'dom', o.dom, 'gl', o.geometries, o.textures, o.programs, 'api', I.api, 'hata', hataSay); return o;
  };
  try {
    await p.goto(base + '/?gfx=high'); await p.waitForTimeout(2500);
    R.adim.ldgo = await tk('.ld-go', 30000); await p.waitForTimeout(1500);
    if (KIP === 'sunucu') { R.adim.svgo = await tk('.sv-go', 8000); await tk('#tkenter', 20000); await p.waitForTimeout(5000); }
    else {
      await tk('.sv-go', 6000); await p.waitForTimeout(1000);
      R.adim.olustur = !!(await p.waitForSelector('[data-o="race"]', { timeout: 20000 }).catch(() => null));
      await p.evaluate(() => [...document.querySelectorAll('[data-o="race"]')][0].click()); await p.fill('#olzname', 'Uzunyerel'); R.adim.olzgo = await tk('#olzgo'); await p.waitForTimeout(2500);
      R.adim.tkenter = await tk('#tkenter', 12000); await p.waitForTimeout(2000);
    }
    await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const x of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
    await p.waitForTimeout(6000);
    R.adim.giris = await p.evaluate(async () => { const A = await import('/js/api.js'); return { local: window.DD_LOCAL, ad: A.S?.name, lvl: A.S?.lvl, enerji: A.S?.energy, hub: document.documentElement.dataset.hub2d || (document.querySelector('#hud') ? 'hud' : null) }; });
    log('giriş', JSON.stringify(R.adim));
    if (!R.adim.giris?.ad) throw new Error('BLOCKED: oyuncu kaydı yüklenmedi');
    if (KIP === 'yerel') await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (const [t, a] of [['dev.level', { lvl: 30 }], ['dev.give'], ['dev.energy']]) { try { await C.run(t, a); } catch { } } });
    const kapat = () => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
    await olc('baslangic'); let sonOlc = Date.now();
    const EK = [['bag'], ['karakter'], ['party'], ['quests'], ['shop'], ['codex'], ['rehber'], ['achs'], ['settings'], ['rank'], ['pazar'], ['market'], ['mail'], ['otag', { tab: 'ruler' }], ['notifs'], ['chatOpen', { tab: 'g' }], ['chatOpen', { tab: 'f' }]];
    const BITIS = T0 + DK * 60000;
    while (Date.now() < BITIS) {
      dongu++;
      for (const [e, a] of EK) {
        const r = await p.evaluate(async ([e, a]) => { const C = await import('/js/ui-core.js'); try { if (!C.ACT[e]) return 'yok'; await C.ACT[e]({ ...(a || {}) }); return 'ok'; } catch (x) { return 'istisna:' + String(x.message).slice(0, 80); } }, [e, a]).catch(x => 'eval:' + x.message.slice(0, 60));
        if (r !== 'ok' && dongu <= 2) R.olay.push([sn(), 'pencere', e, r]);
        await p.waitForTimeout(e === 'chatOpen' || e === 'mail' || e === 'otag' ? 1200 : 400); await kapat(); await p.waitForTimeout(120);
        if (Date.now() - sonOlc >= 60000) { sonOlc = Date.now(); await olc('dakika'); }
      }
      // sohbet (sunucu kipinde gerçek chat.send; spam sınırı: aynı metin 3 kez değil)
      const ch = await p.evaluate(async n => { const C = await import('/js/ui-core.js'); const A = await import('/js/api.js'); try { await A.act('chat.send', { ch: n % 2 ? 'g' : 'f', text: 'uzun oturum ' + n + ' ' + Math.random().toString(36).slice(2, 6) }); return 'ok'; } catch (x) { return 'ret:' + (x.code || x.message); } }, dongu);
      R.sohbet.push([sn(), ch]);
      // pazar listeleme ve çanta düzeni (salt okur + hafif)
      await p.evaluate(async () => { const A = await import('/js/api.js'); try { await A.act('market.list', {}); } catch { } try { await A.act('ping'); } catch { } });
      // savaş (dd_oto=1)
      const bas = await p.evaluate(async () => { const B = await import('/js/ui-battle.js'); try { await B.startBattle({ stage: '1-1' }, true); return 'basladi'; } catch (x) { return 'istisna: ' + x.message.slice(0, 80); } });
      let son = false; const tb = Date.now(); if (bas === 'basladi') for (let i = 0; i < 120 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); if (Date.now() - sonOlc >= 60000) { sonOlc = Date.now(); await olc('dakika_savas'); } }
      const sdurum = await p.evaluate(async () => { const A = await import('/js/api.js'); return { savas: A.S?.battle ? 'acik' : null, enerji: A.S?.energy, sonuc: document.querySelector('.p25bres')?.className?.match(/zafer|yenilgi/)?.[0] || null }; });
      if (son) sOk++; else sFail++;
      R.savas.push([sn(), bas, son, ((Date.now() - tb) / 1000).toFixed(0), sdurum]);
      await p.evaluate(() => { [...document.querySelectorAll('.p25bres [data-a="hub"]')][0]?.click(); }); await p.waitForTimeout(1200); await kapat(); await p.waitForTimeout(800);
      if (Date.now() - sonOlc >= 60000) { sonOlc = Date.now(); await olc('dakika'); }
    }
    await olc('son');
    R.son_durum = await p.evaluate(async () => { const A = await import('/js/api.js'); return { lvl: A.S?.lvl, akce: A.S?.akce, enerji: A.S?.energy, savas: !!A.S?.battle, kilit: A.locked?.() || null }; });
  } catch (e) { R.istisna = String(e.stack || e).slice(0, 600); log('HATA', e.message); }
  R.bitis = new Date().toISOString(); yaz(); await b.close(); process.exit(0);
})();
