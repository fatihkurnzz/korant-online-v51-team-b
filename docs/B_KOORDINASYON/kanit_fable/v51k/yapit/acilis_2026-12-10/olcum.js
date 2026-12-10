const { chromium } = require('playwright');
const PROF = { hizli4g: { d: 9e6 / 8, u: 1.5e6 / 8, l: 85 }, yavas4g: { d: 1.6e6 / 8, u: 0.75e6 / 8, l: 150 }, yerel: null };
(async () => { const out = [];
  for (const [ad, pr] of Object.entries(PROF)) { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 2 }); const p = await c.newPage(); const s = await c.newCDPSession(p);
    await s.send('Network.enable'); if (pr) { await s.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: pr.d, uploadThroughput: pr.u, latency: pr.l }); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
    let bayt = 0; s.on('Network.loadingFinished', e => bayt += e.encodedDataLength);
    const olc = async () => { bayt = 0; const t0 = Date.now(); await p.goto('http://localhost:8791/index.html', { waitUntil: 'commit' }); await p.waitForSelector('.sv-go, .ld-go', { state: 'visible', timeout: 120000 }); const t1 = Date.now() - t0; const b1 = bayt; return { giris_hazir_sn: +(t1 / 1000).toFixed(2), bayt: b1 }; };
    const r = { profil: ad }; try { r.soguk = await olc(); r.sicak = await olc(); } catch (e) { await p.screenshot({ path: ad + '.png' }); r.hata = String(e).slice(0, 200); } out.push(r); console.log(JSON.stringify(r)); await b.close(); }
  require('fs').writeFileSync('sonuc.json', JSON.stringify(out, null, 1)); })();
