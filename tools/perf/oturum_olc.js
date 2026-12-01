// Kare hızı + uzun oturum bellek ölçümü (docs/fable/PERFORMANS.md). Tarayıcı EMÜLASYONUDUR (başsız Chromium, GPU yok: WebGL
// yazılımla çizilir — SwiftShader); gerçek telefon ölçümü DEĞİLDİR.
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node tools/perf/oturum_olc.js <URL> <çıktı.json>
//   Ortam: KIP=kare|bellek|ikisi (varsayılan ikisi)  DAKIKA=30  CPU=4 (kare ölçümü)  VW=667x375  KARE_SN=30
// kare: başkentte ve 1-1 savaşında (OTO) KARE_SN saniye requestAnimationFrame aralıkları → ort./p50/p95/en kötü, >50 ms kare sayısı.
// bellek: DAKIKA dakika boyunca otomatik döngü: başkent → savaş (1-1, OTO, sonuç ekranına dek ya da 75 sn) → menü (çanta, mağaza,
//   görevler, ayarlar pencereleri sırayla açılıp kapanır) → başkent. Her 60 sn: JS yığını (kullanılan/toplam), DOM düğümü,
//   olay dinleyicisi, belge sayısı (CDP Performance.getMetrics). Her döngü sonunda zorunlu GC'den sonra yığın. Eğilim: GC sonrası
//   yığının zamana göre doğrusal eğimi (MB/dk) ve ilk/son çeyrek ortalamaları.
const { chromium } = require('playwright'); const fs = require('fs'); const os = require('os');
const [, , URL0, OUT = 'oturum.json'] = process.argv;
const KIP = process.env.KIP || 'ikisi', DAKIKA = +(process.env.DAKIKA || 30), CPU = +(process.env.CPU || 4), KARE_SN = +(process.env.KARE_SN || 30);
const [W, H] = (process.env.VW || '667x375').split('x').map(Number);
const la = () => os.loadavg().map(x => +x.toFixed(2));
(async () => {
  const b = await chromium.launch(); const R = { url: URL0, kosul: { ekran: { W, H }, cpu_kare: CPU, cpu_bellek: 1, tarayici: 'Chromium başsız, GPU yok (WebGL yazılımla: SwiftShader)', cekirdek: os.cpus().length, not: 'emülasyon; gerçek telefonda yapılmadı' }, basla: new Date().toISOString(), loadavg_bas: la() };
  const ctx = await b.newContext({ viewport: { width: W, height: H }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable');
  const err = []; p.on('pageerror', e => err.push(String(e.message).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('konsol: ' + m.text().slice(0, 200)); });
  const metr = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics, g = n => m.find(x => x.name === n)?.value;
    return { yigin_MB: +(g('JSHeapUsedSize') / 1048576).toFixed(1), yigin_toplam_MB: +(g('JSHeapTotalSize') / 1048576).toFixed(1), dugum: g('Nodes'), dinleyici: g('JSEventListeners'), belge: g('Documents') }; };
  const gc = async () => { await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(500); return (await metr()).yigin_MB; };
  const C = (kod) => p.evaluate(`(async () => { const C = await import('/js/ui-core.js'); ${kod} })()`);
  // açılış: karakter oluştur, başkente gir
  await p.goto(URL0, { timeout: 180000 });
  for (let i = 0; i < 120 && !(await p.$('[data-o="race"]')); i++) { await p.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p.waitForTimeout(1000); }
  await p.fill('#olzname', 'Olcer'); await p.evaluate(() => document.querySelector('#olzgo')?.click()); await p.waitForTimeout(3000);
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p.evaluate(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(500); }
  await p.waitForTimeout(3000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p.waitForTimeout(1200); }
  await C('C.closeWin(true); C.ACT.hub();'); await p.waitForTimeout(3000);
  await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
  const baskent = async () => { await C('try { C.closeModal?.(); } catch {} C.closeWin(true); C.ACT.hub();'); await p.waitForTimeout(2500); };
  const savas = async (azami = 75) => { await C("await C.ACT.stage({ id: '1-1' });"); await p.waitForTimeout(2000); await C('C.ACT.vsStart();');
    for (let i = 0; i < azami; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => !!document.querySelector('.p25bres'))) return i + 1; } return null; };
  const kare = async ad => {
    await p.evaluate(() => { globalThis.__F = []; let t = performance.now(); const f = n => { globalThis.__F.push(n - t); t = n; if (!globalThis.__FDUR) requestAnimationFrame(f); }; globalThis.__FDUR = false; requestAnimationFrame(f); });
    await p.waitForTimeout(KARE_SN * 1000);
    const F = await p.evaluate(() => { globalThis.__FDUR = true; return globalThis.__F.slice(1); });
    const s = [...F].sort((a, b) => a - b), ort = F.reduce((a, b) => a + b, 0) / (F.length || 1), q = k => +(s[Math.floor(s.length * k)] || 0).toFixed(1);
    return { ad, n: F.length, ort_ms: +ort.toFixed(1), fps: +(1000 / ort).toFixed(1), p50_ms: q(0.5), p95_ms: q(0.95), en_kotu_ms: +(s.at(-1) || 0).toFixed(1), uzun_50ms: F.filter(x => x > 50).length, loadavg: la() };
  };
  if (KIP !== 'bellek') {
    if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    R.kare = [];
    for (let k = 0; k < 3; k++) { // 3 tekrar: başkent + savaş
      await baskent(); await p.waitForTimeout(2000); R.kare.push(await kare('baskent'));
      await C("await C.ACT.stage({ id: '1-1' });"); await p.waitForTimeout(2500); await C('C.ACT.vsStart();'); await p.waitForTimeout(4000);
      const acik = await p.evaluate(() => !!document.querySelector('#battleUI:not([hidden])') && !document.querySelector('.p25bres'));
      R.kare.push({ ...(await kare('savas')), savas_acikti: acik });
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await baskent();
  }
  if (KIP !== 'kare') {
    R.bellek = { ornek: [], dongu: [] }; const t0 = Date.now(); let sonOrnek = -1;
    const ornekle = async () => { const dk = Math.floor((Date.now() - t0) / 60000); if (dk > sonOrnek) { sonOrnek = dk; R.bellek.ornek.push({ dk, t_sn: Math.round((Date.now() - t0) / 1000), ...(await metr()), loadavg: la()[0] }); } };
    await ornekle(); R.bellek.gc_bas_MB = await gc();
    let n = 0;
    while (Date.now() - t0 < DAKIKA * 60000) {
      n++; const d = { n, t_sn: Math.round((Date.now() - t0) / 1000) };
      await baskent(); await ornekle();
      d.savas_sn = await savas(); await ornekle();
      for (const e of ['bag', 'shop', 'quests', 'settings']) { await C(`try { await C.ACT[${JSON.stringify(e)}]?.({}); } catch {}`).catch(() => {}); await p.waitForTimeout(1500); await C('C.closeWin(true);').catch(() => {}); await p.waitForTimeout(500); await ornekle(); }
      await baskent(); d.gc_MB = await gc(); d.metr = await metr(); R.bellek.dongu.push(d); await ornekle();
      if (n % 5 === 0) console.log(`döngü ${n}, ${Math.round((Date.now() - t0) / 60000)} dk, GC sonrası ${d.gc_MB} MB, düğüm ${d.metr.dugum}, yük ${la()[0]}`);
    }
    // eğilim: GC sonrası yığının zamana göre eğimi (en küçük kareler) ve çeyrek ortalamaları
    const D = R.bellek.dongu, x = D.map(d => d.t_sn / 60), y = D.map(d => d.gc_MB), N = D.length;
    const mx = x.reduce((a, b) => a + b, 0) / N, my = y.reduce((a, b) => a + b, 0) / N;
    const egim = x.reduce((a, xi, i) => a + (xi - mx) * (y[i] - my), 0) / (x.reduce((a, xi) => a + (xi - mx) ** 2, 0) || 1);
    const ceyrek = Math.max(1, Math.floor(N / 4)), ort = a => +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2);
    R.bellek.ozet = { dongu: N, sure_dk: +((Date.now() - t0) / 60000).toFixed(1), gc_egim_MB_dk: +egim.toFixed(3), gc_ilk_ceyrek_MB: ort(y.slice(0, ceyrek)), gc_son_ceyrek_MB: ort(y.slice(-ceyrek)),
      gc_en_az: Math.min(...y), gc_en_cok: Math.max(...y), dugum_ilk: D[0]?.metr.dugum, dugum_son: D.at(-1)?.metr.dugum, dinleyici_ilk: D[0]?.metr.dinleyici, dinleyici_son: D.at(-1)?.metr.dinleyici,
      savas_bitmeyen: D.filter(d => d.savas_sn == null).length };
  }
  R.hata = [...new Set(err)]; R.loadavg_son = la(); R.bitir = new Date().toISOString();
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); await b.close();
  console.log(JSON.stringify({ kare: R.kare?.map(k => `${k.ad} ${k.fps} fps p95 ${k.p95_ms}`), bellek: R.bellek?.ozet, hata: R.hata.length }, null, 1));
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
