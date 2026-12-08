// B4 performans PROVASI (resmî kabul DEĞİL). tools/perf/acilis_olc.js yönteminden uyarlandı; paketli index.html.
// Kullanım: node b4_prova.js <URL> <çıktı.json> [tekrar=3]
// Koşul: 667×375 dpr1, CDP Emulation.setCPUThrottlingRate 4, Network.emulateNetworkConditions iniş 200000 B/sn (1,6 Mbit/sn),
// çıkış 93750 B/sn (750 kbit/sn), gecikme 150 ms; servis çalışanı engelli (yalnız HTTP önbelleği).
// Oyuncu: hazırlık bağlamında (kısıtsız) karakter açılır; localStorage ölçüm bağlamına aktarılır (dönen oyuncu).
// SOĞUK: yeni bağlam (boş HTTP önbelleği). SICAK: aynı bağlamda about:blank → yeniden açılış (dolu HTTP önbelleği).
// Kullanıcı en hızlı davranır: .sv-go görünür/etkin olunca gerçek tıklama; #tkenter görününce gerçek tıklama.
// "OYNANABİLİR AN" (birincil ölçüt): gezinme başından, şu koşulların İLK birlikte doğru olduğu an:
//   (a) #hud var ve hidden değil, (b) #tksel (karakter seçimi) DOM'da yok, (c) html[data-hub2d] ya da html[data-place] dolu,
//   (d) ana iş parçacığı yanıt veriyor (koşul p.evaluate ile okunur; ardından rAF+setTimeout dönüşü beklenir),
//   (e) çizim boşta: görüntü/stil/betik/yazı tipi türünde bekleyen istek yok ve görünür <img>'ler complete, ≥150 ms sürekli.
// Ayrıca "hud_dom_ms" = yalnız (a)–(c) ilk doğru olduğu an (çizim boşta beklenmeden) raporlanır.
const { chromium } = require('playwright'); const fs = require('fs'); const os = require('os');
const [, , URL0 = 'http://127.0.0.1:8791/', OUT = 'b4.json', TEKRAR = '3'] = process.argv;
const VW = { width: 667, height: 375 }; const CPU = 4;
const NET = { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 };
const CIZIM = new Set(['Image', 'Stylesheet', 'Script', 'Font']);
const med = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };

async function hazirla(b) {
  const c0 = await b.newContext({ viewport: VW, serviceWorkers: 'block' }); const p0 = await c0.newPage();
  await p0.goto(URL0, { timeout: 120000 });
  for (let i = 0; i < 120 && !(await p0.$('[data-o="race"]')); i++) { await p0.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p0.waitForTimeout(1000); }
  await p0.fill('#olzname', 'Olcer'); await p0.evaluate(() => document.querySelector('#olzgo')?.click()); await p0.waitForTimeout(3000);
  for (let i = 0; i < 60 && !(await p0.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p0.evaluate(() => document.querySelector('#tkenter')?.click()); await p0.waitForTimeout(500); }
  await p0.waitForTimeout(3000);
  for (let i = 0; i < 5; i++) { await p0.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam|Geç|Öğreticiyi atla)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p0.waitForTimeout(1200); }
  await p0.waitForTimeout(2000);
  const ok = await p0.evaluate(() => !!document.querySelector('#hud:not([hidden])'));
  const d = await c0.storageState(); await c0.close(); return { d, ok };
}

async function tekAcilis(p, cdp, etiket) {
  const R = { etiket }; const istek = new Map(); let t0w = null, olc = true;
  cdp.on('Network.requestWillBeSent', e => { if (!olc) return; if (t0w == null) t0w = e.timestamp; if (/^(data|blob):/.test(e.request.url)) return;
    istek.set(e.requestId, { u: e.request.url.replace(/^https?:\/\/[^/]+\//, '').slice(0, 140), bas: e.timestamp, tur: e.type }); });
  cdp.on('Network.responseReceived', e => { const r = istek.get(e.requestId); if (r) { r.durum = e.response.status; r.onbellek = !!(e.response.fromDiskCache || e.response.fromMemoryCache); r.tur = e.type || r.tur; r.kod = e.response.headers['content-encoding'] || e.response.headers['Content-Encoding'] || ''; } });
  cdp.on('Network.requestServedFromCache', e => { const r = istek.get(e.requestId); if (r) r.onbellek = true; });
  cdp.on('Network.loadingFinished', e => { const r = istek.get(e.requestId); if (r) { r.son = e.timestamp; r.bayt = e.encodedDataLength; } });
  cdp.on('Network.loadingFailed', e => { const r = istek.get(e.requestId); if (r) { r.son = e.timestamp; r.hata = e.errorText; } });
  const err = []; const pe = e => err.push('js: ' + String(e.message).slice(0, 200)); p.on('pageerror', pe);
  const ce = m => { if (m.type() === 'error') err.push('konsol: ' + m.text().slice(0, 200)); }; p.on('console', ce);
  const bekleyen = () => [...istek.values()].filter(r => r.son == null && CIZIM.has(r.tur)).length;
  const gorselTamam = () => p.evaluate(() => [...document.querySelectorAll('img')].every(i => !i.offsetParent || i.complete)).catch(() => true);
  const t0 = Date.now(); const rel = () => Date.now() - t0;
  await p.goto(URL0, { timeout: 300000, waitUntil: 'commit' });
  const gor = s => p.evaluate(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && !e.disabled && getComputedStyle(e).visibility !== 'hidden'); }, s).catch(() => false);
  for (let i = 0; i < 6000; i++) { if (await gor('.sv-go') || await gor('.ld-go')) break; await p.waitForTimeout(50); }
  R.ilk_ekran_ms = rel();
  await p.click('.sv-go, .ld-go', { timeout: 5000 }).catch(() => {});
  for (let i = 0; i < 6000 && !(await p.$('#tkenter')); i++) { await p.evaluate(() => { const g = document.querySelector('.ld-go'), s = document.querySelector('.sv-go'); if (g?.offsetParent) g.click(); if (s?.offsetParent && !s.disabled) s.click(); }).catch(() => 0); await p.waitForTimeout(50); }
  R.karakter_ms = rel();
  await p.click('#tkenter', { timeout: 5000 }).catch(() => p.evaluate(() => document.querySelector('#tkenter')?.click()).catch(() => {}));
  const hudKosul = () => { const h = document.querySelector('#hud'); return !!h && !h.hidden && !document.querySelector('#tksel') && !!(document.documentElement.dataset.hub2d || document.documentElement.dataset.place); };
  let dom = null, bos = null; const tb = Date.now();
  while (Date.now() - tb < 240000) {
    const ok = await p.evaluate(hudKosul).catch(() => false);
    if (!ok) await p.evaluate(() => document.querySelector('#tkenter')?.click()).catch(() => {});
    if (ok) { dom ??= rel(); if (!bekleyen() && await gorselTamam()) { bos ??= rel(); if (rel() - bos >= 150) break; } else bos = null; } else bos = null;
    await p.waitForTimeout(50);
  }
  await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))).catch(() => {});
  R.hud_dom_ms = dom; R.oynanabilir_ms = bos; R.zaman_asimi = bos == null; R.oynanabilir_olcum_bitti_ms = rel();
  const anOyn = bos;
  const pp = await p.evaluate(() => { const fcp = performance.getEntriesByName('first-contentful-paint')[0]; const fp = performance.getEntriesByName('first-paint')[0]; const n = performance.getEntriesByType('navigation')[0];
    return { fp: fp ? Math.round(fp.startTime) : null, fcp: fcp ? Math.round(fcp.startTime) : null, lcp: window.__lcp ? Math.round(window.__lcp.t) : null, lcp_el: window.__lcp?.el || null, dcl: n ? Math.round(n.domContentLoadedEventEnd) : null, load: n ? Math.round(n.loadEventEnd) || null : null,
      js_yigin_mb: performance.memory ? +(performance.memory.usedJSHeapSize / 1e6).toFixed(1) : null }; }).catch(() => ({}));
  Object.assign(R, pp);
  await p.waitForTimeout(3000); olc = false; p.off('pageerror', pe); p.off('console', ce);
  const L = [...istek.values()].map(r => ({ u: r.u, tur: r.tur, bas: Math.round((r.bas - t0w) * 1000), son: r.son ? Math.round((r.son - t0w) * 1000) : null, bayt: r.bayt || 0, onbellek: !!r.onbellek, durum: r.durum, kod: r.kod || '', hata: r.hata }));
  const top = f => { const s = L.filter(f); return { istek: s.length, bayt: s.reduce((a, r) => a + r.bayt, 0), onbellek: s.filter(r => r.onbellek).length, n304: s.filter(r => r.durum === 304).length }; };
  R.oynanabilire_dek = top(r => anOyn != null && r.bas <= anOyn); R.toplam_3sn_sonra = top(() => true);
  R.tur_ozet = {}; for (const r of L) { const t = (R.tur_ozet[r.tur] ||= { istek: 0, bayt: 0 }); t.istek++; t.bayt += r.bayt; }
  R.en_buyuk = [...L].sort((a, b) => b.bayt - a.bayt).slice(0, 10).map(r => ({ u: r.u, bayt: r.bayt, tur: r.tur, bas: r.bas, son: r.son }));
  R.kodlama = [...new Set(L.map(r => r.kod).filter(Boolean))];
  R.selale = L; R.hata = err; return R;
}

(async () => {
  const b = await chromium.launch();
  const S = { url: URL0, kosul: { ag: { ...NET, iniş_kbit_sn: 1600, cikis_kbit_sn: 750, gecikme_ms: 150 }, cpu_yavaslatma: CPU, ekran: VW, dpr: 1, servis_calisani: 'engelli', tarayici: 'Chromium (Playwright, başsız)', cekirdek: os.cpus().length, loadavg: os.loadavg() }, basla: new Date().toISOString(), kosular: [] };
  const { d: durum, ok } = await hazirla(b); S.hazirlik_hud = ok;
  for (let k = 0; k < +TEKRAR; k++) {
    const ctx = await b.newContext({ viewport: VW, storageState: durum, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = { t: e.startTime, el: (e.element?.tagName || '') + (e.element?.id ? '#' + e.element.id : '') + (e.element?.className && typeof e.element.className === 'string' ? '.' + e.element.className.split(' ')[0] : '') + (e.url ? ' ' + e.url.slice(-60) : '') }; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch { } });
    const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU }); await cdp.send('Network.emulateNetworkConditions', NET);
    const kos = {}; kos.soguk = await tekAcilis(p, cdp, 'soguk');
    await p.goto('about:blank'); await p.waitForTimeout(500); cdp.removeAllListeners();
    kos.sicak = await tekAcilis(p, cdp, 'sicak');
    S.kosular.push(kos); await ctx.close();
    for (const r of Object.values(kos)) console.log(`#${k + 1} ${r.etiket}: ilk ekran ${r.ilk_ekran_ms} ms, karakter ${r.karakter_ms}, HUD DOM ${r.hud_dom_ms}, OYNANABİLİR ${r.oynanabilir_ms}${r.zaman_asimi ? ' (ZAMAN AŞIMI)' : ''}; FCP ${r.fcp} LCP ${r.lcp}; oynanabilire dek ${r.oynanabilire_dek.istek} istek / ${(r.oynanabilire_dek.bayt / 1e6).toFixed(2)} MB (önbellek ${r.oynanabilire_dek.onbellek}, 304 ${r.oynanabilire_dek.n304}); hata ${r.hata.length}`);
  }
  S.medyan = {}; for (const t of ['soguk', 'sicak']) { S.medyan[t] = {}; for (const a of ['ilk_ekran_ms', 'karakter_ms', 'hud_dom_ms', 'oynanabilir_ms', 'fp', 'fcp', 'lcp']) S.medyan[t][a] = med(S.kosular.map(k => k[t][a]));
    S.medyan[t].oynanabilire_dek_bayt = med(S.kosular.map(k => k[t].oynanabilire_dek.bayt)); S.medyan[t].oynanabilire_dek_istek = med(S.kosular.map(k => k[t].oynanabilire_dek.istek)); }
  S.bitir = new Date().toISOString(); await b.close(); fs.writeFileSync(OUT, JSON.stringify(S));
  console.log('MEDYAN', JSON.stringify(S.medyan));
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
