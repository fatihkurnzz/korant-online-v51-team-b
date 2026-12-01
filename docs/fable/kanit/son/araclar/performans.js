// SON madde 4: istemci performans ölçümü (yerel kip, statik sunucu). Kullanım:
//   python3 -m http.server 8795 -d oyun-son &  ;  NODE_PATH=/opt/npm-tools/node_modules node performans.js <mobil|masaustu> <çıktı.json>
// mobil: 667×375, 4× CPU yavaşlatma, mobil ağ (RTT 150 ms, 1,6 Mbit/sn iniş, 750 kbit/sn çıkış — Lighthouse "yavaş 4G")
// masaustu: 1440×900, kısıtsız. Önce ayrı bağlamda karakter açılır (localStorage saklanır); ölçüm bağlamı boş HTTP önbelleğiyle
// o kayıtla açılır (soğuk yükleme, kayıtlı oyuncu). Ölçülenler: aktarılan bayt / istek sayısı, DOMContentLoaded, load, açılış
// düğmesine (.ld-go) süre, "Oyuna gir"den başkentin etkileşimli olmasına süre; başkentte ve 1-1 savaşında 30'ar sn JS yığını
// (1 sn örnek) ve requestAnimationFrame kare süresi (ort./p95/en kötü, >50 ms kare sayısı).
const { chromium } = require('playwright'); const fs = require('fs'); const os = require('os');
const [, , kip = 'masaustu', out = 'perf.json'] = process.argv; const PORT = process.env.PORT || 8795, URL = `http://localhost:${PORT}/`;
const MOBIL = kip === 'mobil', VW = MOBIL ? { width: 667, height: 375 } : { width: 1440, height: 900 }, SURE = +(process.env.SURE || 30);
(async () => {
  const R = { kip, viewport: VW, loadavg_bas: os.loadavg().map(x => +x.toFixed(2)), cpu: os.cpus().length };
  const b = await chromium.launch();
  const tk = async (p, sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  // 1) hazırlık: karakter aç, kaydı al
  const c0 = await b.newContext({ viewport: VW }); const p0 = await c0.newPage();
  await p0.goto(URL); for (let i = 0; i < 90 && !(await p0.$('[data-o="race"]')); i++) { await p0.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p0.waitForTimeout(1000); } await p0.fill('#olzname', 'Olcer'); await tk(p0, '#olzgo'); await p0.waitForTimeout(3000);
  for (let i = 0; i < 60 && !(await p0.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p0.evaluate(() => document.querySelector('#tkenter')?.click()); await p0.waitForTimeout(500); } await p0.waitForTimeout(3000);
  for (let i = 0; i < 4; i++) { await p0.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p0.waitForTimeout(1200); }
  await p0.evaluate(async () => { const C = await import('/js/ui-core.js'); C.closeWin(true); C.ACT.hub(); }); await p0.waitForTimeout(3000);
  const durum = await c0.storageState(); await c0.close();
  // 2) ölçüm bağlamı: boş önbellek, kayıtlı oyuncu
  const ctx = await b.newContext({ viewport: VW, storageState: durum, serviceWorkers: 'block' }); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Performance.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
  if (MOBIL) { await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); }
  const net = { bayt: 0, istek: 0, enBuyuk: [] }; const url = {}; let olc = true;
  cdp.on('Network.requestWillBeSent', e => { url[e.requestId] = e.request.url.replace(/^https?:\/\/[^/]+/, ''); });
  cdp.on('Network.loadingFinished', e => { if (!olc) return; net.bayt += e.encodedDataLength; net.istek++; net.enBuyuk.push([url[e.requestId], e.encodedDataLength]); });
  const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 160)));
  const t0 = Date.now(); await p.goto(URL, { timeout: 180000 });
  const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
  // açılış ekranı → (varsa "Başla" ve sunucu seçimi düğmeleri basılır) → karakter seçimi
  for (let i = 0; i < 2400 && !(await p.$('#tkenter')); i++) { const d = await p.evaluate(() => { const g = document.querySelector('.ld-go'), s = document.querySelector('.sv-go'); g?.click(); s?.click(); return !!(g || s); }).catch(() => false); if (d && !R.sure_acilis_dugmesi_ms) R.sure_acilis_dugmesi_ms = Date.now() - t0; await p.waitForTimeout(100); }
  R.sure_karakter_secim_ms = Date.now() - t0;
  const t1 = Date.now();
  // etkileşimli başkent: HUD görünür, sahne yer kimliği konmuş ve ana iş parçacığı 200 ms içinde yanıt veriyor
  for (let i = 0; i < 600; i++) { await p.evaluate(() => document.querySelector('#tkenter')?.click()).catch(() => null); const ok = await p.evaluate(() => !document.querySelector('#tksel') && !!(document.documentElement.dataset.hub2d || document.documentElement.dataset.place) && !!document.querySelector('#hud')).catch(() => false); if (ok) break; await p.waitForTimeout(250); }
  await p.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))));
  R.sure_oyuna_gir_baskent_ms = Date.now() - t1; R.sure_toplam_baskent_ms = Date.now() - t0;
  await p.waitForTimeout(3000); olc = false;
  net.enBuyuk = net.enBuyuk.sort((a, b) => b[1] - a[1]).slice(0, 12).map(([u, n]) => [u, +(n / 1048576).toFixed(2)]);
  R.yukleme = { ...nav, MB: +(net.bayt / 1048576).toFixed(2), istek: net.istek, enBuyuk: net.enBuyuk };
  // 3) 30 sn örnekleme: yığın + kare süresi
  const ornek = async ad => {
    await p.evaluate(() => { globalThis.__F = []; let t = performance.now(); const f = n => { globalThis.__F.push(n - t); t = n; if (globalThis.__F.length < 100000 && !globalThis.__FDUR) requestAnimationFrame(f); }; globalThis.__FDUR = false; requestAnimationFrame(f); });
    const yigin = [];
    for (let s = 0; s < SURE; s++) { await p.waitForTimeout(1000); const m = await cdp.send('Performance.getMetrics'); yigin.push(+(m.metrics.find(x => x.name === 'JSHeapUsedSize').value / 1048576).toFixed(1)); }
    const F = await p.evaluate(() => { globalThis.__FDUR = true; return globalThis.__F.slice(1); });
    const s = [...F].sort((a, b) => a - b), ort = F.reduce((a, b) => a + b, 0) / (F.length || 1);
    R[ad] = { yigin_MB: { bas: yigin[0], son: yigin.at(-1), en_cok: Math.max(...yigin), en_az: Math.min(...yigin), seri: yigin }, kare: { n: F.length, ort_ms: +ort.toFixed(1), fps: +(1000 / ort).toFixed(1), p95_ms: +(s[Math.floor(s.length * 0.95)] || 0).toFixed(1), en_kotu_ms: +(s.at(-1) || 0).toFixed(1), uzun_50ms: F.filter(x => x > 50).length } };
  };
  await ornek('baskent');
  await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: '1-1' }); }); await p.waitForTimeout(MOBIL ? 6000 : 2500);
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); }); await p.waitForTimeout(MOBIL ? 8000 : 4000);
  R.savas_acik = await p.evaluate(() => !!document.querySelector('#bauto') && !document.querySelector('#battleUI[hidden], #bui[hidden]'));
  await ornek('savas');
  // sızıntı denetimi: savaştan başkente dön, GC sonrası yığın
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { C.closeModal?.(); } catch { } C.closeWin(true); C.ACT.hub(); }); await p.waitForTimeout(4000);
  await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(1000);
  R.yigin_gc_sonrasi_MB = +((await cdp.send('Performance.getMetrics')).metrics.find(x => x.name === 'JSHeapUsedSize').value / 1048576).toFixed(1);
  // sızıntı denetimi: iki savaş/başkent döngüsü daha; her dönüşte GC sonrası yığın
  R.yigin_gc_dongu_MB = [R.yigin_gc_sonrasi_MB];
  for (let k = 0; k < 2; k++) {
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: '1-1' }); }); await p.waitForTimeout(MOBIL ? 5000 : 2500);
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); }); await p.waitForTimeout(MOBIL ? 15000 : 10000);
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { C.closeModal?.(); } catch { } C.closeWin(true); C.ACT.hub(); }); await p.waitForTimeout(4000);
    await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(1000);
    R.yigin_gc_dongu_MB.push(+((await cdp.send('Performance.getMetrics')).metrics.find(x => x.name === 'JSHeapUsedSize').value / 1048576).toFixed(1));
  }
  R.loadavg_son = os.loadavg().map(x => +x.toFixed(2)); R.err = err;
  await b.close(); fs.writeFileSync(out, JSON.stringify(R, null, 1));
  const { seri: _a, ...yb } = R.baskent.yigin_MB, { seri: _b, ...ys } = R.savas.yigin_MB;
  console.log(JSON.stringify({ ...R, baskent: { yigin_MB: yb, kare: R.baskent.kare }, savas: { yigin_MB: ys, kare: R.savas.kare } }, null, 1));
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
