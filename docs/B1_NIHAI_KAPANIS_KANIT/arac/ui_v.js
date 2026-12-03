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
  // ---- ÇANTA ----
  await ACT('bag'); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${OUT}/${race}_${W}_${lang}_01canta.png` });
  const DIK = +H > +W; const boyut = sel => p.evaluate(([sel, DIK]) => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }).map(e => { const r = e.getBoundingClientRect(); return { t: (e.textContent || '').trim().slice(0, 20), w: Math.round((DIK ? r.height : r.width) * 10) / 10, h: Math.round((DIK ? r.width : r.height) * 10) / 10, x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.bottom), r: Math.round(r.right) }; }), [sel, DIK]);
  const vp = { w: +W, h: +H };
  const gorunur = (r) => r.x >= -1 && r.y >= -1 && r.r <= vp.w + 1 && r.b <= vp.h + 1;
  R.canta = { win: await p.evaluate(() => { const w = document.querySelector('#win'); return w && !w.hidden && w.dataset.scr; }) };
  ok('Çanta penceresi açıldı', R.canta.win === 'canta', R.canta.win);
  // eşya seç (ilk gerçek dokunma: ızgaradan)
  const hucre = await p.$$('#win .ivbag .ivc, #win .ivbag [data-a="pick"], #win .ivg [data-id]');
  R.canta.hucre = hucre.length;
  ok('Çantada eşya hücresi var', hucre.length > 0, hucre.length);
  // en az bir kuşanılabilir eşya seç (gerçek dokunma → tap)
  let secildi = 0;
  { const c = await p.$('#win .ivbag [data-id="2"], #win .ivg [data-id="2"]'); if (c) { await c.tap().catch(()=>{}); await p.waitForTimeout(300); R.canta.baslangicKilic = await p.$$eval('#win .ivacts .btn', bs => bs.map(x => x.textContent.trim() + (x.disabled ? '(kapalı)' : ''))); } }
  if (R.canta.baslangicKilic?.some(t => /^Kuşan$/.test(t))) { secildi = 1; R.canta.dugmeler = R.canta.baslangicKilic; }
  else for (const h of hucre.slice(0, 60)) { try { await h.tap({ timeout: 2000 }); await p.waitForTimeout(250); const n = await p.$$eval('#win .ivacts .btn', bs => bs.map(x => x.textContent.trim())); if (n.length) { secildi++; R.canta.dugmeler = n; if (await p.evaluate(() => [...document.querySelectorAll('#win .ivacts .btn')].some(b => /Kuşan|Equip/i.test(b.textContent) && !b.disabled))) break; } } catch (e) { R.err.push('tap ' + String(e.message).slice(0, 80)); } }
  ok('Eşya seçimi eylem düğmesi gösterdi', secildi > 0, R.canta.dugmeler);
  await p.screenshot({ path: `${OUT}/${race}_${W}_${lang}_02canta_secili.png` });
  const act = await boyut('#win[data-scr="canta"] .ivacts .btn, #win[data-scr="canta"] .ivbulk');
  R.canta.act = act;
  ok('Çanta eylem düğmeleri ≥44×44', act.length > 0 && act.every(r => r.w >= 43.5 && r.h >= 43.5), act.filter(r => r.w < 43.5 || r.h < 43.5));
  const actEy = act.filter(r => !/Toplu/.test(r.t)); ok('Çanta eylem düğmeleri (Kuşan/Örs/Sat…) görünür alanda', actEy.length > 0 && actEy.every(gorunur), actEy.filter(r => !gorunur(r)));
  R.canta.kucukHedef = await p.evaluate(DIK => [...document.querySelectorAll('#win button, #win [data-a]')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden'; }).map(e => { const r = e.getBoundingClientRect(); return { c: (e.className || '').toString().slice(0, 24), a: e.dataset.a || '', t: (e.textContent || '').trim().slice(0, 10), w: Math.round((DIK ? r.height : r.width)), h: Math.round((DIK ? r.width : r.height)) }; }).filter(x => x.w < 44 || x.h < 44).slice(0, 25), DIK);
  const kapat = await boyut('#win header .x');
  ok('Kapat düğmesi ≥44×44 ve görünür', kapat.length > 0 && kapat.every(r => r.w >= 43.5 && r.h >= 43.5 && gorunur(r)), kapat);
  R.canta.sayfaKay = await p.evaluate(() => { const d = document.documentElement; return { sw: d.scrollWidth, cw: d.clientWidth }; });
  // kuşan
  const once = await st();
  const kus = await p.evaluateHandle(() => [...document.querySelectorAll('#win .ivacts .btn')].find(b => /Kuşan|Equip/i.test(b.textContent) && !b.disabled));
  if (kus.asElement()) {
    const bx = await kus.asElement().boundingBox(); ok('Kuşan düğmesi dokunulabilir (viewport içinde)', bx && bx.y + bx.height <= vp.h + 1, bx);
    await kus.asElement().tap({ timeout: 4000 }).catch(e => R.err.push('kus tap ' + e.message.slice(0, 80))); await p.waitForTimeout(800);
    R.canta.kusSonrasiPencere = await p.evaluate(() => document.querySelector('#win')?.dataset?.scr);
    let eqBtn = await p.$('#win [data-a="kxEquip"]:not([disabled])');
    if (!eqBtn) {
      const kh = await p.$('#win .ivc[data-id="2"], #win [data-a="kxPick"][data-id="2"]'); R.canta.kxCell = !!kh;
      if (kh) { await kh.tap().catch(() => {}); await p.waitForTimeout(500); eqBtn = await p.$('#modal [data-a="kxEquip"]:not([disabled]), #win [data-a="kxEquip"]:not([disabled])'); }
    }
    if (!eqBtn) {
      const sl = await p.$$('#win [data-a="slot"], #win [data-a="eqSlot"], #win [data-a="pSlot"], #win [data-a="heroSlot"], #win .kx-slot');
      R.canta.slotSayisi = sl.length;
      for (const x of sl) { await x.tap().catch(() => {}); await p.waitForTimeout(400); eqBtn = await p.$('#win [data-a="equip"]:not([disabled]), #modal [data-a="equip"]:not([disabled])'); if (eqBtn) break; }
    }
    R.canta.eqBtnVar = !!eqBtn;
    if (eqBtn) { R.canta.eqBtnBox = await eqBtn.boundingBox(); await eqBtn.tap().catch(e => R.err.push('eq tap ' + e.message.slice(0, 80))); await p.waitForTimeout(800); }
    const sonra = await st(); R.canta.kus = { once: once.eq, sonra: sonra.eq };
    ok('Kuşanma durumu değişti', JSON.stringify(once.eq) !== JSON.stringify(sonra.eq) || JSON.stringify(once.inv) !== JSON.stringify(sonra.inv));
  } else ok('Kuşan düğmesi bulundu', false, R.canta.dugmeler);
  await p.screenshot({ path: `${OUT}/${race}_${W}_${lang}_03kusandi.png` });
  await ACT('closeWin').catch(()=>{}); await p.evaluate(async()=>{const C=await import('/js/ui-core.js');C.closeWin(true)}); await p.waitForTimeout(400);
  // ---- ÖRS ----
  await ACT('anvil'); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${OUT}/${race}_${W}_${lang}_04ors.png` });
  R.ors = { win: await p.evaluate(() => { const w = document.querySelector('#win'); return w && !w.hidden && w.dataset.scr; }), tabs: await p.$$eval('#win [data-a="tab"]', b => b.map(x => x.textContent.trim().slice(0, 14))) };
  // Bas sekmesi
  const sekme = await p.evaluateHandle(() => [...document.querySelectorAll('#win [data-a="tab"]')].find(b => /Bas|Upgrade|Enhance|Artı|Press/i.test(b.textContent)));
  if (sekme.asElement()) { await sekme.asElement().tap({ timeout: 4000 }).catch(()=>{}); await p.waitForTimeout(700); }
  R.ors.anv = !!(await p.$('#anv'));
  ok('Örs "Bas" paneli (#anv) açıldı', R.ors.anv, R.ors.tabs);
  const orsBtn = await boyut('#win #anv .ors-btns .btn, #win #anv .ors-pair .btn');
  ok('Örs düğmeleri ≥44×44', orsBtn.length > 0 && orsBtn.every(r => r.w >= 43.5 && r.h >= 43.5), orsBtn);
  ok('Örs düğmeleri görünür alanda', orsBtn.length > 0 && orsBtn.every(gorunur), orsBtn.filter(r => !gorunur(r)));
  const orsC = await boyut('#win .ors-r .ivc');
  ok('Örs eşya hücreleri ≥44×44', orsC.length > 0 && orsC.every(r => r.w >= 43.5 && r.h >= 43.5), { n: orsC.length, kucuk: orsC.filter(r => r.w < 43.5 || r.h < 43.5).slice(0, 3) });
  const orsKapat = await boyut('#win header .x'); ok('Örs kapat ≥44×44', orsKapat.every(r => r.w >= 43.5 && r.h >= 43.5), orsKapat);
  R.ors.grid = await boyut('#win button.ors-c');
  R.ors.gridKucuk = R.ors.grid.filter(r => r.w < 43.5 || r.h < 43.5).length;
  R.ors.bindirme = await p.evaluate(() => {
    const a = document.querySelector('#anv'); if (!a) return null; const bt = a.querySelector('.ors-btns')?.getBoundingClientRect(); const pn = a.parentElement.getBoundingClientRect(); const out = [];
    for (const sel of ['.ors-line', '.ors-cost', '.arisk', '.ares']) { const e = a.querySelector(sel); if (!e) continue; const r = e.getBoundingClientRect(); const kes = bt && r.height > 0 && r.bottom > bt.top + 2 && r.top < bt.bottom - 2 && r.right > bt.left && r.left < bt.right; const disarda = r.bottom > pn.bottom + 1 || r.top < pn.top - 1; out.push({ sel, top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), btnTop: bt && Math.round(bt.top), kesisir: !!kes, panelDisi: disarda, scrollH: a.scrollHeight, clientH: a.clientHeight }); }
    return out; });
  ok('Örs: başarı/maliyet satırları düğmelerin altında kalmıyor', R.ors.bindirme && R.ors.bindirme.every(x => !x.kesisir && !x.panelDisi), R.ors.bindirme);
  R.ors.kucukHedef = await p.evaluate(DIK => [...document.querySelectorAll('#win button, #win [data-a], #win .icm-goz')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none'; }).map(e => { const r = e.getBoundingClientRect(); return { c: (e.className || '').toString().slice(0, 24), a: e.dataset.a || '', t: (e.textContent || '').trim().slice(0, 10), w: Math.round((DIK ? r.height : r.width)), h: Math.round((DIK ? r.width : r.height)) }; }).filter(x => x.w < 44 || x.h < 44).slice(0, 25), DIK);
  R.ors.kirpilma = await p.evaluate(() => { const bt = [...document.querySelectorAll('#win #anv .ors-btns .btn, #win #anv .ors-pair .btn')].filter(e => e.getBoundingClientRect().width > 0); const sc = document.querySelector('#win .ors-l'); const sr = sc && sc.getBoundingClientRect(); const fr = document.querySelector('#win .frame')?.getBoundingClientRect();
    return bt.map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 14), l: Math.round(r.left), r: Math.round(r.right), pl: sr && Math.round(sr.left), pr: sr && Math.round(sr.right), fr: fr && Math.round(fr.right), metinKesik: e.scrollWidth > e.clientWidth + 1, tp: Math.round(r.top), bt: Math.round(r.bottom), pt: sr && Math.round(sr.top), pb: sr && Math.round(sr.bottom), ovy: sr && getComputedStyle(document.querySelector("#win .ors-l")).overflowY, vk: sr ? r.bottom > sr.bottom + 1 : null, disarda: sr ? (r.right > sr.right + 1 || r.left < sr.left - 1) : null, cerceveDisi: fr ? r.right > fr.right + 1 : null }; }); });
  ok('Örs düğmeleri (Önizleme dahil) kırpılmıyor', R.ors.kirpilma.length >= 3 && R.ors.kirpilma.every(x => !x.metinKesik && !x.disarda && !x.cerceveDisi), R.ors.kirpilma);
  R.ors.risk = await p.$eval('#win .arisk', e => e.textContent.trim()).catch(() => null);
  R.ors.onayDis = await p.$eval('#win [data-a="upgrade"]', e => e.disabled).catch(() => null);
  R.ors.line = await p.$eval('#win .ors-line', e => e.textContent.trim()).catch(() => null);
  const ekT = await p.evaluate(() => [...document.querySelectorAll('#win .ors-r .ivc')].length);
  R.ors.listeN = ekT;
  fs.writeFileSync(`${OUT}/${race}_${W}_${lang}.json`, JSON.stringify(R, null, 1));
  await p.screenshot({ path: `${OUT}/${race}_${W}_${lang}_05ors_bas.png` });
  // örs: gerçek yükseltme akışı
  const dur = [];
  for (let i = 0; i < 6; i++) {
    const s0 = await st();
    const dis = await p.$eval('#win [data-a="upgrade"]', e => e.disabled).catch(() => 'yok');
    if (dis === 'yok') break;
    if (dis) { // Onay kapalı: listeden basılabilen eşya dene (altOk metni)
      dur.push({ i, disabled: true, risk: await p.$eval('#win .arisk', e => e.textContent.trim()).catch(() => null) }); break; }
    const id = await p.evaluate(() => document.querySelector('#win .ors-r .ivc.sel, #win .ors-r .ivc.on')?.dataset?.id || null);
    const tap = await p.evaluateHandle(() => document.querySelector('#win [data-a="upgrade"]'));
    await tap.asElement().tap({ timeout: 4000 }).catch(e => R.err.push('upg tap ' + e.message.slice(0, 120)));
    await p.waitForTimeout(3000);
    const s1 = await st(); dur.push({ i, stones: [s0.stones, s1.stones], akce: [s0.akce, s1.akce], inv0: s0.inv, inv1: s1.inv });
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.upClear?.(); }).catch(()=>{});
    if (i === 0) await p.screenshot({ path: `${OUT}/${race}_${W}_${lang}_06ors_sonuc.png` });
  }
  R.ors.yukselt = dur;
  fs.writeFileSync(`${OUT}/${race}_${W}_${lang}.json`, JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ race, W, lang, checks: R.checks.map(c => `${c.ok ? 'OK ' : 'FAIL'} ${c.ad}`), err: R.err.slice(0, 5) }, null, 1));
  await b.close();
})().catch(e => { console.error('SURUCU', e); process.exit(2); });
