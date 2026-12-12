// İstemci sızıntı eğilimi (Playwright+CDP). node istemci_bellek.js <port> <çıktı.json> [pencereDongu=12] [savas=6]
const { chromium } = require('playwright'); const fs = require('fs');
const PORT = process.argv[2], OUT = process.argv[3], PD = +(process.argv[4] || 12), SV = +(process.argv[5] || 6);
const T0 = Date.now(); const log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
(async () => {
  const b = await chromium.launch({ args: ['--enable-precise-memory-info', '--use-gl=swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'] });
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const R = { port: PORT, adim: {}, hata: [], metrik: [], notlar: [] };
  p.on('pageerror', e => R.hata.push('pageerror: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') R.hata.push('console: ' + m.text().slice(0, 200)); });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable');
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const olc = async (etiket) => {
    await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(300);
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    const gl = await p.evaluate(() => { const T = window.DD_GFX?.info?.() ?? null; let ri = null; try { ri = window.__ddRenderer?.info ?? null; } catch { } return { frame: window.DD_GFX?.frameNo?.() ?? null, ri: ri && { geometries: ri.memory?.geometries, textures: ri.memory?.textures, programs: ri.programs?.length, calls: ri.render?.calls }, dom: document.getElementsByTagName('*').length, canv: document.querySelectorAll('canvas').length, ctxlost: null }; }).catch(() => ({}));
    const o = { etiket, t: +((Date.now() - T0) / 1000).toFixed(0), heap: m.JSHeapUsedSize, heapTotal: m.JSHeapTotalSize, nodes: m.Nodes, listeners: m.JSEventListeners, docs: m.Documents, frames: m.Frames, layoutObjects: m.LayoutObjects, ...gl };
    R.metrik.push(o); log(etiket, 'heap', (o.heap / 1e6).toFixed(1), 'nodes', o.nodes, 'listeners', o.listeners, 'docs', o.docs, 'dom', o.dom, 'canv', o.canv, JSON.stringify(o.ri)); return o;
  };
  try {
    await p.goto(`http://127.0.0.1:${PORT}/?gfx=high`); await p.waitForTimeout(2500);
    R.adim.giris = await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
    R.adim.olustur = !!(await p.waitForSelector('[data-o="race"]', { timeout: 20000 }).catch(() => null));
    await p.evaluate(() => [...document.querySelectorAll('[data-o="race"]')][0].click());
    await p.fill('#olzname', 'Bellek'); R.adim.olzgo = await tk('#olzgo'); await p.waitForTimeout(2500);
    R.adim.tkenter = await tk('#tkenter', 12000); await p.waitForTimeout(2000);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const x of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
    await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
    await p.waitForTimeout(9000);
    R.adim.hub = await p.evaluate(() => document.documentElement.dataset.hub2d || (document.querySelector('#hud') ? 'hud' : null));
    log('giriş adımları', JSON.stringify(R.adim));
    if (!R.adim.hub) throw new Error('BLOCKED: hub görünmedi');
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (const [t, a] of [['dev.level', { lvl: 65 }], ['dev.unlock'], ['dev.give'], ['dev.gear'], ['dev.kit'], ['dev.energy']]) { try { await C.run(t, a); } catch { } } });
    const kapat = () => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
    await olc('baslangic');
    const EK = ['bag', 'karakter', 'party', 'quests', 'shop', 'codex', 'rehber', 'achs', 'settings', 'rank'];
    for (let d = 1; d <= PD; d++) {
      for (const e of EK) { await p.evaluate(async e => { const C = await import('/js/ui-core.js'); try { await C.ACT[e]?.({}); } catch { } }, e); await p.waitForTimeout(250); await kapat(); await p.waitForTimeout(100); }
      if (d % 3 === 0) await olc('pencere_dongu_' + d);
    }
    await olc('pencere_sonu');
    await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
    for (let s = 1; s <= SV; s++) {
      const bas = await p.evaluate(async () => { const B = await import('/js/ui-battle.js'); try { await B.startBattle({ stage: '1-1' }, true); return 'basladi'; } catch (x) { return 'istisna: ' + x.message.slice(0, 80); } });
      let son = false; if (bas === 'basladi') for (let i = 0; i < 90 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
      log('savaş', s, bas, 'sonuç', son); R.notlar.push({ savas: s, bas, son });
      await p.evaluate(() => { document.querySelector('.p25bres [data-a], .p25bres button')?.click(); }); await p.waitForTimeout(1500); await kapat(); await p.waitForTimeout(1500);
      await olc('savas_' + s);
    }
    R.adim.gl = await p.evaluate(() => { const c = document.createElement('canvas'); return null; });
  } catch (e) { R.notlar.push('HATA: ' + String(e.message).slice(0, 200)); log('HATA', e.message); }
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); await b.close(); process.exit(0);
})();
