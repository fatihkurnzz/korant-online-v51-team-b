// B1 bağımsız denetim: Çanta + Örs. node ui.js <sancak|ocak> <W> <H> <lang tr|en> <port>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , race='sancak', W='880', H='406', lang='tr', port='8766'] = process.argv;
const OUT = process.env.OUT || '/tmp'; const R = { race, W, H, lang, checks: [], err: [] };
const ok = (ad, v, ek) => { R.checks.push({ ad, ok: !!v, ...(ek !== undefined ? { ek } : {}) }); };
(async () => {
  const b = await chromium.launch();
  const mobil = +W < 500;
  const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, hasTouch: true, isMobile: false });
  const p = await ctx.newPage();
  p.on('pageerror', e => R.err.push('JS ' + e.message.slice(0, 160))); p.on('console', m => { if (m.type() === 'error') R.err.push('C ' + m.text().slice(0, 160)); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  await p.addInitScript(l => { try { if (!localStorage.getItem('dd_lang') && l === 'en') localStorage.setItem('dd_lang', 'en'); } catch {} }, lang);
  await p.goto(`http://localhost:${port}/?dev=1` + (lang === 'en' ? '&lang=en' : '')); await p.waitForTimeout(2500);
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Denet' + race[0]); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Skip|Yes, skip)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
  await p.waitForTimeout(3000);
  const ACT = (n, a = {}) => p.evaluate(async ([n, a]) => { const C = await import('/js/ui-core.js'); await C.ACT[n](a); }, [n, a]);
  const A = await import('file:///dev/null').catch(() => 0);
  const st = () => p.evaluate(async () => { const { S } = await import('/js/api.js'); return JSON.parse(JSON.stringify({ lvl: S.lvl, akce: S.akce, stones: S.stones, charms: S.charms, embers: S.embers, inv: S.items.map(i => ({ id: i.id, b: i.b, p: i.p, g: i.g })), eq: JSON.stringify(S.heroes).slice(0, 700), hk: Object.keys(S.heroes) })); });
  // kaynak + eşya ver (dev araçları), seviye yükselt (örs kilidi)
  for (let i = 0; i < 3; i++) await ACT('devLevel').catch(() => {});
  await ACT('devGive'); await ACT('devGear'); await p.waitForTimeout(500);
  R.durum0 = await st();
  await p.screenshot({ path: `${OUT}/${race}_${W}_${lang}_00hub.png` });
  const DIK = +H > +W; const vp = { w: +W, h: +H };
  const OUT2 = {};
  // ÇANTA: gerçek tap ile eşya seç; bilgi alanı ve düğme şeridi
  await ACT('bag'); await p.waitForTimeout(1200);
  const hs = await p.$$('#win .ivbag .ivc, #win .ivg [data-id]');
  let secili = null;
  for (const h of hs.slice(0, 40)) { await h.tap({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(250); const n = await p.$$eval('#win .ivacts .btn', bs => bs.map(x => x.textContent.trim())); if (n.some(t => /Kuşan|Equip/i.test(t))) { secili = n; break; } }
  OUT2.canta_dugmeler = secili;
  OUT2.canta = await p.evaluate(() => {
    const g = s => document.querySelector(s);
    const r = e => { if (!e) return null; const q = e.getBoundingClientRect(); return { top: Math.round(q.top), bottom: Math.round(q.bottom), h: Math.round(q.height), left: Math.round(q.left), right: Math.round(q.right) }; };
    const info = g('#win .ivinfo'), acts = g('#win .ivacts'), side = g('#win .ivside');
    return { info: r(info), infoScroll: info && { sh: info.scrollHeight, ch: info.clientHeight }, acts: r(acts), side: r(side), sideScroll: side && { sh: side.scrollHeight, ch: side.clientHeight }, win: r(g('#win')), header: r(g('#win header')),
      cocuklar: info ? [...info.children].map(c => ({ c: c.className.toString().slice(0, 20), t: (c.textContent || '').trim().slice(0, 24), ...r(c) })) : [] };
  });
  { const o = OUT2.canta;
    o.infoActsKesisim = o.acts && o.info ? Math.max(0, Math.min(o.acts.bottom, o.info.bottom) - Math.max(o.acts.top, o.info.top)) : null;
    o.infoGorunenYuzde = o.info ? Math.round(100 * Math.min(1, o.infoScroll.ch / Math.max(1, o.infoScroll.sh))) : null; }
  await p.screenshot({ path: `${OUT}/u2_${race}_${W}_${lang}_canta.png` });
  OUT2.wclose_var = await p.evaluate(() => document.querySelectorAll('.wclose').length);
  OUT2.kapat_hepsi = await p.evaluate(() => [...document.querySelectorAll('#win header button, #win header [data-a]')].map(e => { const r = e.getBoundingClientRect(); return { a: e.dataset.a || '', cls: e.className.toString(), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; }));
  // Kuşan -> Karakter penceresi, gerçek dokunma
  const kus = await p.evaluateHandle(() => [...document.querySelectorAll('#win .ivacts .btn')].find(b => /Kuşan|Equip/i.test(b.textContent) && !b.disabled));
  if (kus.asElement()) {
    await kus.asElement().tap({ timeout: 4000 }).catch(e => R.err.push('kus tap ' + e.message.slice(0, 80))); await p.waitForTimeout(900);
    OUT2.kus_sonrasi = await p.evaluate(() => document.querySelector('#win')?.dataset?.scr);
    await p.screenshot({ path: `${OUT}/u2_${race}_${W}_${lang}_karakter0.png` });
    let eq = await p.$('#win [data-a="kxEquip"]:not([disabled]), #modal [data-a="kxEquip"]:not([disabled])');
    if (!eq) { const cells = await p.$$('#win [data-a="kxPick"], #win .kx-bag .ivc, #win [data-a="kxItem"]'); OUT2.kx_hucre = cells.length; for (const c of cells.slice(0, 30)) { await c.tap({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(250); eq = await p.$('#win [data-a="kxEquip"]:not([disabled]), #modal [data-a="kxEquip"]:not([disabled])'); if (eq) break; } }
    OUT2.kxEquipVar = !!eq;
    if (eq) {
      OUT2.kxEquipBox = await eq.evaluate((e, DIK) => { const r = e.getBoundingClientRect(); return { w: Math.round((DIK ? r.height : r.width) * 10) / 10, h: Math.round((DIK ? r.width : r.height) * 10) / 10, x: Math.round(r.x), y: Math.round(r.y), r: Math.round(r.right), b: Math.round(r.bottom), cls: e.className.toString(), txt: e.textContent.trim() }; }, DIK);
      await p.screenshot({ path: `${OUT}/u2_${race}_${W}_${lang}_karakter1.png` });
      const once = JSON.stringify((await st()).eq); await eq.tap({ timeout: 4000 }).catch(e => R.err.push('eq tap ' + e.message.slice(0, 80))); await p.waitForTimeout(900); const sonra = JSON.stringify((await st()).eq);
      OUT2.kusanDegisti = once !== sonra;
    }
    OUT2.karakter_kucuk = await p.evaluate(DIK => [...document.querySelectorAll('#win button, #win [data-a], #modal button')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none'; }).map(e => { const r = e.getBoundingClientRect(); return { a: e.dataset.a || '', t: (e.textContent || '').trim().slice(0, 12), w: Math.round((DIK ? r.height : r.width)), h: Math.round((DIK ? r.width : r.height)) }; }).filter(x => x.w < 44 || x.h < 44).slice(0, 30), DIK);
  }
  // Bildirim şeridi Çanta açıkken (gerçek seviye atlama)
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.closeWin(true); }); await p.waitForTimeout(300);
  await ACT('bag'); await p.waitForTimeout(800);
  await p.evaluate(() => {
    window.__seritLog = [];
    new MutationObserver(() => {
      const s = document.querySelector('.p33-serit'); if (!s || s.__k) return; s.__k = 1;
      const q = s.getBoundingClientRect(); const hdr = document.querySelector('#win header')?.getBoundingClientRect();
      const fl = [...document.querySelectorAll('#win .tabs button, #win .ivfil button, #win [data-a="bagTab"], #win [data-a="bagFilt"], #win .ivtop button')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
      const k = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      window.__seritLog.push({ cls: s.className, txt: s.textContent.trim().slice(0, 30), top: Math.round(q.top), bottom: Math.round(q.bottom), left: Math.round(q.left), right: Math.round(q.right), headerKesisim: hdr ? Math.round(k(q, hdr)) : null, filtreKesisim: fl.reduce((a, r) => a + Math.round(k(q, r)), 0) });
    }).observe(document.body, { childList: true });
  });
  await ACT('devLevel').catch(() => {}); await p.waitForTimeout(700);
  OUT2.serit = await p.evaluate(() => window.__seritLog);
  await p.screenshot({ path: `${OUT}/u2_${race}_${W}_${lang}_serit.png` });
  OUT2.err = R.err;
  fs.writeFileSync(`${OUT}/u2_${race}_${W}_${lang}.json`, JSON.stringify(OUT2, null, 1));
  console.log('u2 bitti', race, W, lang); await b.close();
})().catch(e => { console.error('SURUCU', e); process.exit(2); });
