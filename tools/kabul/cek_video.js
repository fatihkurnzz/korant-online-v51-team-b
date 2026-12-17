// Kullanıcı kabul paketi: savaş animasyonu/efekt videoları (Playwright recordVideo, gerçek tarayıcıda gerçek savaş).
// Kullanım: PORT=8811 NODE_PATH=/opt/npm-tools/node_modules node tools/kabul/cek_video.js <sancak|ocak> <ham_dizin> [senaryo,...]
// Senaryolar: yakin (Savaşçı, 1-1: yakın dövüş + zafer), buyu (Büyücü, 2-10), boss (Şifacı, 4-25 boss aşaması: boss girişi), sifa (Şifacı, 3-25: şifa).
// Her senaryo ayrı bağlamda kaydedilir; zaman damgaları <ad>_zaman.json'a yazılır, kesim medya_uret.mjs'de yapılır.
// Devam ettirilebilir: <halk>_<senaryo>.webm ve zaman dosyası varsa senaryo atlanır.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const race = process.argv[2] || 'sancak', OUT = path.resolve(process.argv[3] || './ham_video');
const PORT = process.env.PORT || 8811; const W = 880, H = 406;
const SEN = { yakin: { cls: 'warrior', asama: '1-1' }, buyu: { cls: 'mage', asama: '2-10' }, boss: { cls: 'priest', asama: '4-25' }, sifa: { cls: 'priest', asama: '3-25' } };
const secili = (process.argv[4] || 'yakin,buyu,boss,sifa').split(',');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const ad of secili) {
    const s = SEN[ad]; const hedef = `${OUT}/${race}_${ad}.webm`, zf = `${OUT}/${race}_${ad}_zaman.json`;
    if (fs.existsSync(hedef) && fs.existsSync(zf)) { console.log('atla', ad); continue; }
    const vdir = `${OUT}/tmp_${race}_${ad}`; fs.rmSync(vdir, { recursive: true, force: true });
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, recordVideo: { dir: vdir, size: { width: W, height: H } } });
    const p = await ctx.newPage(); const t0 = Date.now(); const z = { race, ad, cls: s.cls, asama: s.asama, olay: {}, err: [] }; const T = k => (z.olay[k] = (Date.now() - t0) / 1000);
    p.setDefaultTimeout(60000); p.on('pageerror', e => z.err.push('JS: ' + e.message.slice(0, 160)));
    const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(x => document.querySelector(x).click(), sel); return true; } catch { return false; } };
    const C = (fn, arg) => p.evaluate(async ([fn, arg]) => { const C = await import('/js/ui-core.js'); try { const r = await (new Function('C', 'arg', 'return (' + fn + ')(C, arg)'))(C, arg); return r === undefined ? 'ok' : r; } catch (x) { return 'istisna: ' + x.message; } }, [fn, arg]);
    const kapat = () => C(`async C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.hooks.hud?.(); }`);
    try {
      await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(5000);
      await tk('.ld-go', 90000); await p.waitForTimeout(2000); await tk('.sv-go', 10000); await p.waitForTimeout(1500);
      await p.waitForSelector('[data-o="race"]', { timeout: 90000 });
      await p.evaluate(r => document.querySelector(`[data-o="race"][data-v="${r}"]`)?.click(), race); await p.waitForTimeout(1200);
      await p.evaluate(c => document.querySelector(`[data-o="cls"][data-v="${c}"]`)?.click(), s.cls); await p.waitForTimeout(1200);
      z.secilenSinif = await p.evaluate(() => document.querySelector('[data-o="cls"].on')?.dataset.v || null);
      await p.fill('#olzname', race === 'ocak' ? 'Thrak' : 'Ardanver'); await tk('#olzgo'); await p.waitForTimeout(3000);
      await tk('#tkenter', 30000); await p.waitForTimeout(6000);
      await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
      await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
      for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
      await kapat(); await p.waitForTimeout(2500);
      z.hazirlik = await C(`async C => { const out = []; for (const [t, a] of [['dev.level', { lvl: 53 }], ['dev.give'], ['dev.gear'], ['dev.unlock']]) out.push(t + ':' + (await C.run(t, a || {}) ? 'ok' : 'yok')); return out.join(' '); }`);
      await kapat(); await C(`C => C.ACT.hub()`); await p.waitForTimeout(4000); await kapat();
      await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
      T('vs_ac'); z.stage = await C(`async (C, id) => { await C.ACT.stage({ id }); }`, s.asama); await p.waitForTimeout(3000);
      z.vsMetin = await p.evaluate(() => (document.querySelector('#modal:not([hidden]), #win:not([hidden])')?.innerText || '').replace(/\s+/g, ' ').slice(0, 200));
      T('savas_bas'); await C(`C => C.ACT.vsStart()`);
      let son = false; for (let i = 0; i < 150 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
      if (son) T('sonuc'); z.sonuc = son; z.sonucMetin = await p.evaluate(() => (document.querySelector('.p25bres')?.innerText || '').replace(/\s+/g, ' ').slice(0, 120));
      await p.waitForTimeout(4000); T('bitis');
    } catch (e) { z.err.push('BETİK: ' + e.message.slice(0, 200)); }
    const v = p.video(); await ctx.close(); const vp = await v.path();
    fs.renameSync(vp, hedef); fs.rmSync(vdir, { recursive: true, force: true });
    fs.writeFileSync(zf, JSON.stringify(z, null, 1)); console.log(ad, JSON.stringify(z.olay), z.sonuc, z.err.length);
  }
  await b.close();
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
