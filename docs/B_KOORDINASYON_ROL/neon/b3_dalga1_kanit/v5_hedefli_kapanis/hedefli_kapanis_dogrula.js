const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const IL = require('/tmp/b3_hedefli_kapanis/test/tarayici/ilerleme.js');

const PORT = process.env.PORT || 8776;
const URL = `http://127.0.0.1:${PORT}/`;
const OUT = process.argv[2];

async function setupHero(p, race, name) {
  const tk = async (sel, ms = 12000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s)?.click(), sel); return true; } catch { return false; } };
  const w = ms => p.waitForTimeout(ms);
  await p.goto(URL); await w(1400);
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await w(500);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', name);
  await tk('#olzgo'); await w(1400);
  await tk('#tkenter', 12000); await w(1100);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await w(500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await w(400);
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => {
      for (const x of document.querySelectorAll('button')) {
        if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Anladım)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; }
      }
      document.querySelector('.p26o-x')?.click();
    });
    await w(500);
  }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) (m.querySelector('[data-a="closeModal"], .mx, button') || {}).click?.(); });
  await w(400);
}

async function setLang(p, lang) {
  await p.evaluate(async (l) => {
    const I = await import('/js/i18n.js');
    await (I.setLang || I.setLanguage)(l);
  }, lang);
  await p.waitForTimeout(350);
}

async function measureBagStrict(p, expectedActCount) {
  return await p.evaluate((expCount) => {
    const rect = el => el ? { left: el.getBoundingClientRect().left, top: el.getBoundingClientRect().top, right: el.getBoundingClientRect().right, bottom: el.getBoundingClientRect().bottom, width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height } : null;
    const area = (a, b) => (!a || !b) ? null : Math.round(Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)));
    const growEl = document.querySelector('#win .ivbag .ivhead .grow');
    const bodyEl = document.querySelector('#win .ivbag .ivbody');
    const actsEl = document.querySelector('#win .ivbag .ivacts');
    const acts = [...document.querySelectorAll('#win .ivbag .ivacts .btn')];
    const actDetails = acts.map(b => {
      const r = rect(b);
      return { t: b.textContent.trim(), sw: b.scrollWidth, cw: b.clientWidth, w: Math.round(r.width), h: Math.round(r.height), over: b.scrollWidth > b.clientWidth + 2 };
    });
    const growActsOverlap = area(rect(growEl), rect(actsEl));
    const bodyActsOverlap = area(rect(bodyEl), rect(actsEl));
    let bodyScroll = null;
    if (bodyEl) {
      const ovY = getComputedStyle(bodyEl).overflowY;
      const sh = bodyEl.scrollHeight, ch = bodyEl.clientHeight;
      const before = bodyEl.scrollTop;
      bodyEl.scrollTop = 999;
      const after = bodyEl.scrollTop;
      bodyEl.scrollTop = 0;
      bodyScroll = { overflowY: ovY, scrollHeight: sh, clientHeight: ch, needsScroll: sh > ch + 1, scrolled: after > before, maxScrollTop: after, ok: (sh <= ch + 1) || ((ovY === 'auto' || ovY === 'scroll') && after > before) };
    }
    const ok = !!growEl && !!bodyEl && !!actsEl
      && acts.length === expCount
      && growActsOverlap === 0
      && bodyActsOverlap === 0
      && !actDetails.some(d => d.over)
      && actDetails.every(d => Math.min(d.w, d.h) >= 44)
      && !!bodyScroll?.ok;
    return {
      ok,
      domFound: { grow: !!growEl, body: !!bodyEl, acts: !!actsEl },
      expectedActCount: expCount,
      actualActCount: acts.length,
      growActsOverlap,
      bodyActsOverlap,
      actOverflow: actDetails.some(d => d.over),
      actDetails,
      bodyScroll,
    };
  }, expectedActCount);
}

async function runStage(p, I, stageId, label) {
  await p.evaluate(async (id) => {
    localStorage.setItem('dd_oto', '1');
    localStorage.setItem('dd_speed', '3');
    const C = await import('/js/ui-core.js');
    await C.ACT.stage({ id });
  }, stageId);
  await p.waitForTimeout(800);
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
  await IL.savasSonu(p, I, { ad: label });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const runnerFile = __filename;
  const runnerSha256 = crypto.createHash('sha256').update(fs.readFileSync(runnerFile)).digest('hex');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const report = {
    tarih: new Date().toISOString(),
    runner: { path: path.basename(runnerFile), sha256: runnerSha256 },
    m1_m2_canta: {},
    m3_canli_serit_ve_temizlik: {},
    m4_en_ors_maliyet: {},
    m5_en_yenilgi: {},
    m6_devam_ve_dokum: {},
    allOk: true,
  };

  // --- Context A (667x375 Sancak): M1, M2, M3, M6, M4(sancak) ---
  {
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true });
    const p = await ctx.newPage();
    const I = IL.kur(p); await I.hazir;
    const errs = [];
    p.on('pageerror', e => errs.push('JS: ' + e.message));
    await setupHero(p, 'sancak', 'HKA667S');

    // M1 & M2: Bound (4 buttons) + Unbound (5 buttons) + real tap + .ivbody scrollability
    await p.evaluate(async () => {
      const C = await import('/js/ui-core.js');
      const api = await import('/js/api.js');
      const { equippedIds } = await import('/shared/hero.js');
      const eq0 = equippedIds(api.S);
      const freeItem = api.S.items.find(x => !eq0.has(x.id));
      freeItem.nt = true;
      C.ACT.bag();
      await new Promise(r => setTimeout(r, 300));
      C.ACT.bagPick({ id: freeItem.id });
    });
    await p.waitForSelector('#win[data-scr="canta"] .ivbag .ivacts .btn', { timeout: 10000 });
    await p.evaluate(() => { const m = document.querySelector('#modal:not([hidden])'); if (m) (m.querySelector('[data-a="closeModal"], .mx, button') || {}).click?.(); });
    await p.waitForTimeout(250);
    const bound4 = await measureBagStrict(p, 4);

    await p.evaluate(async () => {
      const C = await import('/js/ui-core.js');
      const api = await import('/js/api.js');
      const { equippedIds } = await import('/shared/hero.js');
      const eq0 = equippedIds(api.S);
      const freeItem = api.S.items.find(x => !eq0.has(x.id));
      freeItem.nt = false;
      freeItem.p = 7;
      C.ACT.bagPick({ id: freeItem.id });
    });
    await p.waitForTimeout(300);
    const unbound5 = await measureBagStrict(p, 5);
    await p.screenshot({ path: path.join(OUT, 'm1_m2_canta_unbound5_667x375_tr.png') });

    await p.locator('#win[data-scr="canta"] .sub.ivf button').nth(1).tap();
    await p.waitForTimeout(200);
    const tabActivated = await p.evaluate(() => document.querySelectorAll('#win[data-scr="canta"] .sub.ivf button')[1]?.classList.contains('on'));
    await p.locator('#win[data-scr="canta"] .sub.ivf button').nth(0).tap();
    await p.waitForTimeout(200);
    await p.locator('#win[data-scr="canta"] .ivacts button[data-to="anvil"]').tap();
    await p.waitForSelector('#win:not([hidden]) .ors-wrap', { timeout: 8000 });
    const tappedToAnvil = await p.evaluate(() => !!document.querySelector('#win:not([hidden]) .ors-wrap'));
    await p.locator('#win .x').tap();
    await p.waitForTimeout(250);
    report.m1_m2_canta = { ok: errs.length === 0 && bound4.ok && unbound5.ok && tabActivated && tappedToAnvil, errs: [...errs], bound4, unbound5, realTap: { tabActivated, tappedToAnvil } };

    // M3a: Real 1-1 Victory -> wait immediately for LIVE .p33-serit.basarim -> open Bag WHILE ribbon is still visible!
    await runStage(p, I, '1-1', 'm3a_victory_ach');
    await p.waitForSelector('.p33-serit.basarim', { timeout: 4000 });
    const liveAchOnVictory = true;
    await p.evaluate(async () => {
      const C = await import('/js/ui-core.js');
      C.ACT.hub();
      C.ACT.bag();
    });
    await p.waitForSelector('#win[data-scr="canta"] .ivbag .ivhead .grow', { timeout: 5000 });
    const liveBagSerit = await p.evaluate(() => {
      const rect = el => el ? { left: Math.round(el.getBoundingClientRect().left), top: Math.round(el.getBoundingClientRect().top), right: Math.round(el.getBoundingClientRect().right), bottom: Math.round(el.getBoundingClientRect().bottom) } : null;
      const area = (a, b) => (!a || !b) ? null : Math.round(Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)));
      const seritEl = document.querySelector('.p33-serit');
      const xEl = document.querySelector('#win .x');
      const growEl = document.querySelector('#win .ivbag .ivhead .grow');
      const sr = rect(seritEl), xr = rect(xEl), gr = rect(growEl);
      return {
        seritVisibleInBag: !!seritEl,
        seritCls: seritEl?.className || '',
        seritText: seritEl?.textContent?.trim() || '',
        seritRect: sr,
        seritCloseOverlap: area(sr, xr),
        seritGrowOverlap: area(sr, gr),
        bagOpen: document.querySelector('#win:not([hidden])')?.dataset?.scr === 'canta',
      };
    });
    await p.screenshot({ path: path.join(OUT, 'm3_canta_canli_serit_667x375_tr.png') });

    // M3b: Active ribbon + scheduled level-up timer + REAL character switch cleanup!
    const switchCleanup = await p.evaluate(async () => {
      const api = await import('/js/api.js');
      const origId = api.ACC?.cur || api.ACC?.chars?.[0]?.id;
      // 1) Trigger first dev.level and wait 220ms so its .p33-serit.seviye is LIVE in DOM
      await api.act('dev.level', { lvl: (api.S.lvl || 1) + 1 });
      await new Promise(r => setTimeout(r, 220));
      // 2) Trigger second dev.level -> schedules another 150ms timer while first is active
      await api.act('dev.level', { lvl: (api.S.lvl || 1) + 1 });
      await new Promise(r => setTimeout(r, 30));
      const activeBeforeSwitch = document.querySelectorAll('.p33-serit').length;
      // 3) Real character switch via char.create
      await api.act('char.create', { name: 'IkinciH', race: 'ocak', cls: 'warrior', gender: 'm' });
      const immediateAfterSwitch = document.querySelectorAll('.p33-serit').length;
      const newName = api.S?.name || '';
      await new Promise(r => setTimeout(r, 1500));
      const afterScheduledWindow = document.querySelectorAll('.p33-serit').length;
      if (origId) await api.act('char.select', { id: origId });
      return {
        activeBeforeSwitch,
        switchedToName: newName,
        immediateAfterSwitch,
        afterScheduledWindow,
        ok: activeBeforeSwitch >= 1 && newName === 'IkinciH' && immediateAfterSwitch === 0 && afterScheduledWindow === 0,
      };
    });
    await p.evaluate(() => { const x = document.querySelector('#win .x'); if (x) x.click(); });
    await p.waitForTimeout(250);
    report.m3_canli_serit_ve_temizlik = {
      ok: liveAchOnVictory && liveBagSerit.seritVisibleInBag && liveBagSerit.bagOpen && liveBagSerit.seritCloseOverlap === 0 && liveBagSerit.seritGrowOverlap === 0 && switchCleanup.ok,
      liveAchOnVictory,
      liveBagSerit,
      switchCleanup,
    };

    // M6a: Real 1-1 Victory -> "Savaş dökümü" (Battle breakdown) real tap
    await runStage(p, I, '1-1', 'm6a_breakdown');
    await p.waitForTimeout(400);
    const repBtnVisible = await p.locator('#modal .p25bres [data-a="repLog"]').isVisible();
    await p.locator('#modal .p25bres [data-a="repLog"]').tap();
    await p.waitForTimeout(400);
    const breakdownCheck = await p.evaluate(() => {
      const m = document.querySelector('#modal:not([hidden])');
      const txt = m?.textContent || '';
      return { opened: /Savaş dökümü|Verilen hasar|Hasar|Tur/i.test(txt) && !document.querySelector('#modal .p25bres'), title: m?.querySelector('h2, .p25r-t, .rz-t')?.textContent?.trim() || '' };
    });
    await p.screenshot({ path: path.join(OUT, 'm6_savas_dokumu_667x375_tr.png') });
    await p.locator('#modal .mx').tap();
    await p.waitForTimeout(400);

    // M6b: Real 1-1 Victory -> "Devam" (Continue) real tap -> opens 1-2 VS/battle cleanly!
    await runStage(p, I, '1-1', 'm6b_continue');
    await p.waitForTimeout(400);
    const continueBtnVisible = await p.locator('#modal .p25bres [data-a="next"]').isVisible();
    await p.locator('#modal .p25bres [data-a="next"]').tap();
    await p.waitForTimeout(800);
    const continueCheck = await p.evaluate(() => {
      const vs = document.querySelector('.vs-wrap, #vsBox, [data-a="vsStart"]');
      const inBattle = document.getElementById('battleUI')?.hidden === false;
      const txt = document.body.textContent || '';
      return {
        clicked: true,
        openedNextStage: !!vs || inBattle,
        hasStage2Text: /1-2|Vahran Ovası 2/i.test(txt),
      };
    });
    await p.screenshot({ path: path.join(OUT, 'm6_devam_sonrasi_667x375_tr.png') });
    report.m6_devam_ve_dokum = {
      ok: repBtnVisible && breakdownCheck.opened && continueBtnVisible && continueCheck.openedNextStage && continueCheck.hasStage2Text,
      repBtnVisible,
      breakdownCheck,
      continueBtnVisible,
      continueCheck,
    };

    // Return to hub for M4 (Sancak EN Anvil cost)
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.hub(); });
    await p.waitForTimeout(400);
    await setLang(p, 'en');
    await p.evaluate(async () => {
      const api = await import('/js/api.js');
      const C = await import('/js/ui-core.js');
      api.S.akce = 5051500;
      api.S.stones = [230, 230, 230];
      if (api.S.items[0]) { api.S.items[0].p = 7; api.S.items[0].r = 'essiz'; }
      C.ACT.building({ id: 'anvil' });
    });
    await p.waitForSelector('#win:not([hidden]) .ors-wrap .ors-cost', { timeout: 10000 });
    await p.waitForTimeout(350);
    const orsSancakEN = await p.evaluate(() => {
      const cost = document.querySelector('#win .ors-cost');
      const wrap = document.querySelector('#win .ors-l');
      const txt = cost?.textContent?.trim() || '';
      const cr = cost?.getBoundingClientRect();
      const wr = wrap?.getBoundingClientRect();
      const scrollY = wrap ? (wrap.scrollHeight - wrap.clientHeight) : 999;
      const scrollX = wrap ? (wrap.scrollWidth - wrap.clientWidth) : 999;
      return {
        text: txt,
        hasGold: /\bGold\b/.test(txt),
        hasAkce: /akçe|akç/i.test(txt),
        costScrollW: cost?.scrollWidth, costClientW: cost?.clientWidth,
        costOverflow: cost ? cost.scrollWidth > cost.clientWidth + 1 : true,
        rightClip: (cr && wr) ? cr.right > wr.right + 1 : true,
        wrapOverflowY: scrollY > 1,
        wrapOverflowX: scrollX > 1,
        ok: /\bGold\b/.test(txt) && !/akçe|akç/i.test(txt) && cost.scrollWidth <= cost.clientWidth + 1 && cr.right <= wr.right + 1 && scrollY <= 1 && scrollX <= 1,
      };
    });
    await p.screenshot({ path: path.join(OUT, 'm4_ors_en_667x375_sancak.png') });
    report.m4_en_ors_maliyet.sancak = orsSancakEN;
    await ctx.close();
  }

  // --- Context B (667x375 Fresh Lv 1 Sancak EN): M5 Real 1-25 Defeat ---
  {
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true });
    const p = await ctx.newPage();
    const I = IL.kur(p); await I.hazir;
    await setupHero(p, 'sancak', 'HKD667S');
    await setLang(p, 'en');
    await p.evaluate(async () => {
      const api = await import('/js/api.js');
      await api.act('dev.unlock');
    });
    await p.waitForTimeout(300);
    await runStage(p, I, '1-25', 'm5_defeat_en');
    await p.waitForTimeout(500);
    const defeatEN = await p.evaluate(() => {
      const box = document.querySelector('#modal .box.p25bres.yenilgi');
      const ek = box?.querySelector('.p25r-ek');
      const btns = box?.querySelector('.mbtns');
      const txt = ek?.textContent?.trim() || '';
      const ps = [...(ek?.querySelectorAll('p') || [])].map(el => ({
        text: el.textContent.trim(),
        clipped: el.scrollHeight > el.clientHeight + 1,
      }));
      const er = ek?.getBoundingClientRect();
      const br = btns?.getBoundingClientRect();
      const ekBtnsOverlap = (er && br) ? Math.round(Math.max(0, Math.min(er.right, br.right) - Math.max(er.left, br.left)) * Math.max(0, Math.min(er.bottom, br.bottom) - Math.max(er.top, br.top))) : null;
      const ekClipped = ek ? (ek.scrollHeight > ek.clientHeight + 1) : true;
      const hasZoneLine = /Zone control:/i.test(txt);
      const hasGoldZone = !hasZoneLine || /Zone control:\s*Gold \+15%/i.test(txt);
      const hasAkce = /akçe/i.test(txt);
      return {
        isDefeat: !!box,
        ekText: txt,
        hasZoneLine,
        hasGoldZone,
        hasAkce,
        ekClipped,
        ekScrollH: ek?.scrollHeight,
        ekClientH: ek?.clientHeight,
        ekBtnsOverlap,
        paragraphs: ps,
        ok: !!box && hasGoldZone && !hasAkce && !ekClipped && ekBtnsOverlap === 0 && ps.length >= 1 && !ps.some(x => x.clipped),
      };
    });
    await p.screenshot({ path: path.join(OUT, 'm5_yenilgi_en_667x375_sancak.png') });
    report.m5_en_yenilgi = defeatEN;
    await ctx.close();
  }

  // --- Context C (667x375 Ocak EN): M4(ocak) ---
  {
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true });
    const p = await ctx.newPage();
    await setupHero(p, 'ocak', 'HKA667O');
    await setLang(p, 'en');
    await p.evaluate(async () => {
      const api = await import('/js/api.js');
      const C = await import('/js/ui-core.js');
      api.S.akce = 5051500;
      api.S.stones = [230, 230, 230];
      if (api.S.items[0]) { api.S.items[0].p = 7; api.S.items[0].r = 'essiz'; }
      C.ACT.building({ id: 'anvil' });
    });
    await p.waitForSelector('#win:not([hidden]) .ors-wrap .ors-cost', { timeout: 10000 });
    await p.waitForTimeout(350);
    const orsOcakEN = await p.evaluate(() => {
      const cost = document.querySelector('#win .ors-cost');
      const wrap = document.querySelector('#win .ors-l');
      const txt = cost?.textContent?.trim() || '';
      const cr = cost?.getBoundingClientRect();
      const wr = wrap?.getBoundingClientRect();
      const scrollY = wrap ? (wrap.scrollHeight - wrap.clientHeight) : 999;
      const scrollX = wrap ? (wrap.scrollWidth - wrap.clientWidth) : 999;
      return {
        text: txt,
        hasGold: /\bGold\b/.test(txt),
        hasAkce: /akçe|akç/i.test(txt),
        costScrollW: cost?.scrollWidth, costClientW: cost?.clientWidth,
        costOverflow: cost ? cost.scrollWidth > cost.clientWidth + 1 : true,
        rightClip: (cr && wr) ? cr.right > wr.right + 1 : true,
        wrapOverflowY: scrollY > 1,
        wrapOverflowX: scrollX > 1,
        ok: /\bGold\b/.test(txt) && !/akçe|akç/i.test(txt) && cost.scrollWidth <= cost.clientWidth + 1 && cr.right <= wr.right + 1 && scrollY <= 1 && scrollX <= 1,
      };
    });
    await p.screenshot({ path: path.join(OUT, 'm4_ors_en_667x375_ocak.png') });
    report.m4_en_ors_maliyet.ocak = orsOcakEN;
    report.m4_en_ors_maliyet.ok = report.m4_en_ors_maliyet.sancak.ok && orsOcakEN.ok;
    await ctx.close();
  }

  await browser.close();
  report.allOk = report.m1_m2_canta.ok && report.m3_canli_serit_ve_temizlik.ok && report.m4_en_ors_maliyet.ok && report.m5_en_yenilgi.ok && report.m6_devam_ve_dokum.ok;
  fs.writeFileSync(path.join(OUT, 'hedefli_kapanis_sonuc.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    allOk: report.allOk,
    m1_m2: report.m1_m2_canta.ok,
    m3: report.m3_canli_serit_ve_temizlik.ok,
    m4: report.m4_en_ors_maliyet.ok,
    m5: report.m5_en_yenilgi.ok,
    m6: report.m6_devam_ve_dokum.ok,
  }, null, 2));
  process.exit(report.allOk ? 0 : 1);
})();
