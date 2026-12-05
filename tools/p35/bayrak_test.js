const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const out = {};
  for (const [ad, q, ls] of [['normal','',{}],['v13q','?v13=0',{}],['p35q','?p35=0',{}],['v13ls','',{dd_v13:'0'}],['p35ls','',{dd_p35:'0'}]]) {
    const st = JSON.parse(require('fs').readFileSync(process.argv[2])); for (const o of st.origins) for (const [k, v] of Object.entries(ls)) o.localStorage.push({ name: k, value: v });
    const c = await b.newContext({ storageState: st, viewport: { width: 880, height: 406 }, serviceWorkers: 'block' }); const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(String(e).slice(0, 80)));
    await p.goto('http://localhost:8765/index.html' + q); for (let i = 0; i < 40; i++) { await p.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); document.querySelector('#tkenter')?.click(); }); await p.waitForTimeout(700); if (await p.evaluate(() => !!document.documentElement.dataset.hub2d)) break; }
    await p.waitForTimeout(6000);
    out[ad] = await p.evaluate(async () => { const c = document.documentElement.classList; const m = await import('./js/p35-fx.js').catch(() => null); return { p35: c.contains('p35'), v13: c.contains('v13'), v13ek: c.contains('v13ek'), fxui: c.contains('fxui') }; }); out[ad].hata = err.length; await c.close(); }
  console.log(JSON.stringify(out)); await b.close(); })();
