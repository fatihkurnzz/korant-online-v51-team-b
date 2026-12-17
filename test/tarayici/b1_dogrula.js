// B1 gerçek tarayıcı doğrulaması (Playwright Chromium):
//  1) H-5: Gerçek 1-1 savaş zaferinde Başarım şeridi (.p33-serit) ile ZAFER başlığı (.p25bres h2) çakışmıyor + ekran görüntüsü.
//  2) Zafer (bt.victory) ve yenilgi (bt.defeat) ezgileri sonuç ekranından erken çıkıldığında temiz fade-out ile duruyor.
//  3) Kragmir (ocak) İngilizce (EN) kipinde kuşanma (Equip) ve Örs yükseltme (+0 -> +1) akışı + kayıt kalıcılığı + ekran görüntüleri.
// Kullanım: NODE_PATH=... PORT=8768 node test/tarayici/b1_dogrula.js <cikti_dizini>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const IL = require('./ilerleme.js');

const OUT_DIR = process.argv[2] || 'docs/B1_DOGRULAMA_KANIT';
const PORT = process.env.PORT || 8768;
const URL = `http://localhost:${PORT}/`;

function overlapArea(a, b) {
  if (!a || !b) return 0;
  const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return Math.round(x * y);
}

async function setupHero(p, race, name) {
  const tk = async (sel, ms = 12000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s)?.click(), sel); return true; } catch { return false; } };
  const w = ms => p.waitForTimeout(ms);
  await p.goto(URL); await w(2000);
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await w(800);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', name);
  await tk('#olzgo'); await w(2000);
  await tk('#tkenter', 12000); await w(1500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await w(1000);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await w(800);
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => {
      for (const x of document.querySelectorAll('button')) {
        if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; }
      }
      document.querySelector('.p26o-x')?.click();
    });
    await w(1000);
  }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.mouse.click(5, 5);
  await w(1000);
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const report = { tarih: new Date().toISOString(), h5_ve_erken_cikis: [], kragmir_en: null, allOk: true };

  // --- 1 & 2: Gerçek savaş sonucu H-5 + Zafer & Yenilgi erken çıkış (iki halk, 667x375) ---
  for (const race of ['sancak', 'ocak']) {
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    const I = IL.kur(p); await I.hazir;
    const errs = [];
    p.on('pageerror', e => errs.push('JS: ' + e.message));
    await setupHero(p, race, 'B1H5' + (race === 'ocak' ? 'O' : 'S'));

    // Preload s01_zafer & s02_yenilgi and install MutationObserver to catch .p33-serit on real battle victory
    await p.evaluate(async () => {
      const A = await import('/js/audio.js');
      A.preloadFiles(['audio/v51/muzik/s01_zafer', 'audio/v51/muzik/s02_yenilgi']);
      window.__b1Serit = [];
      const mo = new MutationObserver(() => {
        const s = document.querySelector('.p33-serit');
        const h = document.querySelector('.p25bres .p25r-t');
        if (s && h) {
          const sr = s.getBoundingClientRect(), hr = h.getBoundingClientRect();
          window.__b1Serit.push({
            cls: s.className,
            text: s.textContent.trim(),
            serit: { left: Math.round(sr.left), top: Math.round(sr.top), right: Math.round(sr.right), bottom: Math.round(sr.bottom) },
            zaferHead: { left: Math.round(hr.left), top: Math.round(hr.top), right: Math.round(hr.right), bottom: Math.round(hr.bottom) },
          });
        }
      });
      mo.observe(document.body, { childList: true });
    });
    await p.waitForTimeout(1000);

    // Real 1-1 stage battle (AUTO, 3x speed)
    await p.evaluate(async () => {
      localStorage.setItem('dd_oto', '1');
      localStorage.setItem('dd_speed', '3');
      const C = await import('/js/ui-core.js');
      await C.ACT.stage({ id: '1-1' });
    });
    await p.waitForTimeout(1000);
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
    const bek = await IL.savasSonu(p, I, { ad: `b1_h5_${race}` });
    await p.waitForTimeout(900); // Allow 600ms achievement serit to appear on real victory screen

    // Capture screenshot while .p25bres.zafer and .p33-serit are visible
    const h5Snap = await p.evaluate(async () => {
      const A = await import('/js/audio.js');
      const s = document.querySelector('.p33-serit');
      const h = document.querySelector('.p25bres .p25r-t');
      const btns = document.querySelector('.p25bres .mbtns');
      const rect = el => { if (!el) return null; const r = el.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) }; };
      return {
        zafer: !!document.querySelector('.p25bres.zafer'),
        seritLive: s ? { cls: s.className, text: s.textContent.trim(), rect: rect(s) } : null,
        seritHistory: window.__b1Serit || [],
        zaferHeadRect: rect(h),
        zaferBtnsRect: rect(btns),
        audioOnVictory: { active: A.audioState().active, recent: A.audioState().recent },
      };
    });
    await p.screenshot({ path: path.join(OUT_DIR, `h5_zafer_${race}_667x375.jpg`), type: 'jpeg', quality: 82 });

    // Early exit from Victory screen -> verify bt.victory stops cleanly
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.hub(); });
    await p.waitForTimeout(600);
    const victoryAfterExit = await p.evaluate(async () => {
      const A = await import('/js/audio.js');
      return { active: A.audioState().active, scene: window.DD_AUDIO?.scene?.() };
    });

    // Early exit from Defeat fanfare (bt.defeat) during battle -> verify bt.defeat stops cleanly on hub return
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: '1-1' }); });
    await p.waitForTimeout(800);
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
    await p.waitForTimeout(1200);
    const defeatOnScreen = await p.evaluate(async () => {
      const A = await import('/js/audio.js');
      A.play('bt.defeat');
      await new Promise(r => setTimeout(r, 200));
      return { active: A.audioState().active, recent: A.audioState().recent };
    });
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.hub(); });
    await p.waitForTimeout(600);
    const defeatAfterExit = await p.evaluate(async () => {
      const A = await import('/js/audio.js');
      return { active: A.audioState().active, scene: window.DD_AUDIO?.scene?.() };
    });

    const seritRect = h5Snap.seritLive?.rect || h5Snap.seritHistory.at(-1)?.serit || null;
    const headRect = h5Snap.zaferHeadRect;
    const btnsRect = h5Snap.zaferBtnsRect;
    const h5OverlapHead = overlapArea(seritRect, headRect);
    const h5OverlapBtns = overlapArea(seritRect, btnsRect);
    const seritCls = h5Snap.seritLive?.cls || h5Snap.seritHistory.at(-1)?.cls || '';
    const ok = errs.length === 0
      && bek.tamam && h5Snap.zafer
      && seritRect !== null && seritCls.includes('savas-altta') && h5OverlapHead === 0 && h5OverlapBtns === 0
      && h5Snap.audioOnVictory.active.includes('bt.victory')
      && !victoryAfterExit.active.includes('bt.victory')
      && defeatOnScreen.active.includes('bt.defeat')
      && !defeatAfterExit.active.includes('bt.defeat');
    if (!ok) report.allOk = false;
    report.h5_ve_erken_cikis.push({
      race, ok, errs,
      savasSureSn: bek.sure_sn,
      h5OverlapHead, h5OverlapBtns, seritCls, seritRect, headRect, btnsRect,
      victoryActiveOnResult: h5Snap.audioOnVictory.active.includes('bt.victory'),
      victoryActiveAfterExit: victoryAfterExit.active.includes('bt.victory'),
      defeatActiveOnResult: defeatOnScreen.active.includes('bt.defeat'),
      defeatActiveAfterExit: defeatAfterExit.active.includes('bt.defeat'),
    });
    await ctx.close();
  }

  // --- 3: Kragmir (ocak) İngilizce (EN) Kuşanma + Yükseltme Akışı (880x406) ---
  {
    const ctx = await browser.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push('JS: ' + e.message));
    await setupHero(p, 'ocak', 'B1KragEN');

    // Switch to English
    const langInfo = await p.evaluate(async () => {
      const I = await import('/js/i18n.js');
      await (I.setLang || I.setLanguage)('en');
      return { lang: I.lang(), htmlCls: document.documentElement.className };
    });
    await p.waitForTimeout(500);

    // Open Bag in EN, find an unequipped item, inspect EN buttons
    const bagStep = await p.evaluate(async () => {
      const C = await import('/js/ui-core.js');
      const api = await import('/js/api.js');
      const { equippedIds } = await import('/shared/hero.js');
      C.ACT.bag();
      await new Promise(r => setTimeout(r, 400));
      const eq0 = equippedIds(api.S);
      const freeItem = api.S.items.find(x => !eq0.has(x.id));
      if (freeItem) { C.ACT.bagPick({ id: freeItem.id }); await new Promise(r => setTimeout(r, 300)); }
      const btns = [...document.querySelectorAll('#win[data-scr="canta"] .ivacts button')].map(b => b.textContent.trim());
      return { freeItemId: freeItem?.id ?? null, freeItemPlus: freeItem?.p ?? null, btns, eqCountBefore: eq0.size };
    });
    await p.screenshot({ path: path.join(OUT_DIR, 'kragmir_en_canta_880x406.jpg'), type: 'jpeg', quality: 82 });

    // Click Equip from Bag -> Character screen -> equip via ACT.kxEquip
    const equipStep = await p.evaluate(async (itemId) => {
      const C = await import('/js/ui-core.js');
      const api = await import('/js/api.js');
      const { equippedIds } = await import('/shared/hero.js');
      document.querySelector('#win[data-scr="canta"] [data-a="bagGo"][data-to="party"]')?.click();
      await new Promise(r => setTimeout(r, 500));
      const eqBefore = equippedIds(api.S).has(itemId);
      await C.ACT.kxEquip({ id: String(itemId) });
      await new Promise(r => setTimeout(r, 400));
      const eqAfter = equippedIds(api.S).has(itemId);
      return { ok: !eqBefore && eqAfter, eqBefore, eqAfter, winTitle: document.querySelector('#win header h2, #win header h1')?.textContent?.trim() || '' };
    }, bagStep.freeItemId);
    await p.screenshot({ path: path.join(OUT_DIR, 'kragmir_en_kusandi_880x406.jpg'), type: 'jpeg', quality: 82 });

    // Open Forge in EN and upgrade a +0/+1 item
    const forgeStep = await p.evaluate(async () => {
      const C = await import('/js/ui-core.js');
      const api = await import('/js/api.js');
      C.ACT.building({ id: 'anvil' });
      await new Promise(r => setTimeout(r, 500));
      const btnText = document.querySelector('#win #anv [data-a="upgrade"]')?.textContent?.trim() || '';
      const enabled = !document.querySelector('#win #anv [data-a="upgrade"]')?.disabled;
      const beforeSum = api.S.items.reduce((a, x) => a + x.p, 0);
      let upgraded = false, resText = '';
      if (enabled) {
        document.querySelector('#win #anv [data-a="upgrade"]').click();
        await new Promise(r => setTimeout(r, 2700));
        const ares = document.querySelector('#win #anv .ares');
        upgraded = !!ares;
        resText = ares?.textContent?.trim() || '';
      }
      const afterSum = api.S.items.reduce((a, x) => a + x.p, 0);
      return { btnText, enabled, upgraded, beforeSum, afterSum, plusIncreased: afterSum > beforeSum, resText };
    });
    await p.screenshot({ path: path.join(OUT_DIR, 'kragmir_en_ors_880x406.jpg'), type: 'jpeg', quality: 82 });

    // Reload and verify EN language & save persistence in localStorage
    await p.reload();
    await p.waitForTimeout(1500);
    const persisted = await p.evaluate(() => {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('dd_'));
      return { lang: localStorage.getItem('dd_lang'), ddKeys: keys.length };
    });

    const ok = errs.length === 0 && langInfo.lang === 'en' && equipStep.ok && forgeStep.enabled && forgeStep.upgraded && forgeStep.plusIncreased && persisted.lang === 'en' && persisted.ddKeys > 0;
    if (!ok) report.allOk = false;
    report.kragmir_en = { ok, errs, langInfo, bagStep, equipStep, forgeStep, persisted };
    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT_DIR, 'b1_dogrula_sonuc.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.allOk ? 0 : 1);
})();
