// orient.js sürükleme-sonrası tıklama susturucusu: kaydırmadan hemen sonra ✕'e basınca İLK dokunuş pencereyi kapatmalı.
//   node tools/p35/dokunma_test.js <durum.json> [W H]   (gerçek dokunma olayları CDP ile; 412×915 → html.rot)
const { chromium } = require('playwright');
const [, , durum, W = 412, H = 915] = process.argv;
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2, storageState: durum, hasTouch: true, isMobile: true }), p = await ctx.newPage();
  await p.goto(`http://localhost:8765/${process.env.SAYFA || 'kaynak.html'}`);
  for (let i = 0; i < 60; i++) { const s = await p.evaluate(() => { const g = q => { const e = document.querySelector(q); return e && e.offsetParent; }; if (g('#hud')) return 'hub'; for (const q of ['.ld-go', '.sv-go', '#tkenter']) if (g(q)) { document.querySelector(q).click(); return q; } return ''; }); if (s === 'hub') break; await p.waitForTimeout(700); }
  await p.waitForTimeout(3000);
  await p.evaluate(async () => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } document.querySelector('.p26o-x')?.click(); const C = await import('/js/ui-core.js'); await C.ACT.rank({}); });
  await p.waitForTimeout(1200);
  const cdp = await ctx.newCDPSession(p), sonuc = [];
  for (const ms of [0, 60, 150, 300]) {
    if (!await p.evaluate(() => !document.querySelector('#win').hidden)) { await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.rank({}); }); await p.waitForTimeout(900); }
    const g = await p.evaluate(() => { const r = e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }; return { pg: r(document.querySelector('#win #page')), x: r(document.querySelector('#win .frame > header .x')), rot: document.documentElement.classList.contains('rot') }; });
    const [x, y] = g.pg, dx = g.rot ? 60 : 0, dy = g.rot ? 0 : 60;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - dx * i / 6, y: y - dy * i / 6 }] }); await p.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    if (ms) await p.waitForTimeout(ms);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: g.x[0], y: g.x[1] }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.waitForTimeout(500);
    sonuc.push({ ms, rot: g.rot, kapandi: await p.evaluate(() => document.querySelector('#win').hidden) });
  }
  console.log(JSON.stringify(sonuc)); await b.close(); process.exit(sonuc.every(s => s.kapandi) ? 0 : 1);
})();
