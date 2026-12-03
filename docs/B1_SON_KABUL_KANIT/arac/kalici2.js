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
  // === Kragmir EN: GERÇEK dokunma ile kuşan + yükselt, sonra yenile ve değerleri BİREBİR karşılaştır ===
  const full = () => p.evaluate(async () => {
    const { S } = await import('/js/api.js'); const { equippedIds } = await import('/shared/hero.js');
    const o = JSON.parse(JSON.stringify({ lvl: S.lvl, akce: S.akce, stones: S.stones, charms: S.charms, embers: S.embers, items: S.items, heroes: S.heroes, stats: S.stats, faction: S.faction }));
    o.eqIds = [...equippedIds(S)].sort((a, b) => a - b);
    return o;
  });
  const infoMetni = id => p.evaluate(async id => { const C = await import('/js/ui-core.js'); C.ACT.bag(); await new Promise(r => setTimeout(r, 500)); const c = document.querySelector(`#win .ivc[data-id="${id}"]`); c?.click(); await new Promise(r => setTimeout(r, 300)); const t = document.querySelector('#win .ivinfo')?.innerText || null; const l = document.documentElement.className.match(/lang-\w+/)?.[0]; C.closeWin(true); return { t, l }; }, id);
  const R2 = { adimlar: [], err: R.err };
  await ACT('devGive'); await ACT('devGear'); await p.waitForTimeout(500);
  const s0 = await full(); R2.s0 = { eqIds: s0.eqIds, akce: s0.akce, stones: s0.stones, n: s0.items.length };
  // 1+2) Çanta → Equip → Karakter → kart → Equip (hepsi gerçek dokunma); kuşanılabilen eşya bulunana dek aday dene
  const ids = await p.evaluate(async () => { const { S } = await import('/js/api.js'); return S.items.filter(i => !/^u:/.test(i.b) || true).map(i => i.id); });
  R2.denemeler = []; let s2 = s0, hedefId = null;
  for (const id of ids.slice(0, 40)) {
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.closeWin(true); }); await p.waitForTimeout(200);
    await ACT('bag'); await p.waitForTimeout(700);
    const c = await p.$(`#win .ivbag .ivc[data-id="${id}"]`); if (!c) continue;
    await c.tap({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(200);
    const k = await p.evaluateHandle(() => [...document.querySelectorAll('#win .ivacts .btn')].find(b => /^Equip$/.test(b.textContent.trim()) && !b.disabled));
    if (!k.asElement()) { R2.denemeler.push({ id, equipDugmesi: false }); continue; }
    await k.asElement().tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(700);
    if (await p.evaluate(() => document.querySelector('#win')?.dataset?.scr) !== 'karakter') { R2.denemeler.push({ id, karakterAcilmadi: true }); continue; }
    const h = await p.$(`#win [data-a="kxPick"][data-id="${id}"], #win .ivc[data-id="${id}"]`); if (h) { await h.tap({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(400); }
    const eqB = await p.$('#win [data-a="kxEquip"]:not([disabled]), #modal [data-a="kxEquip"]:not([disabled])');
    if (!eqB) { R2.denemeler.push({ id, kxEquip: false }); continue; }
    const box = await eqB.evaluate(e => ({ t: e.textContent.trim(), w: Math.round(e.getBoundingClientRect().width * 10) / 10, h: Math.round(e.getBoundingClientRect().height * 10) / 10 }));
    const once = await full(); await eqB.tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(800); const sonra = await full();
    const toast = await p.evaluate(() => document.querySelector('#toast, .toast')?.textContent?.trim() || null);
    R2.denemeler.push({ id, box, once: once.eqIds.length, sonra: sonra.eqIds.length, toast });
    if (sonra.eqIds.length > once.eqIds.length) { hedefId = String(id); s2 = sonra; R2.eqBtn = box; break; }
  }
  R2.hedefId = hedefId; R2.kusan = { sonra: s2.eqIds, hedefKusanildi: !!hedefId };
  await p.screenshot({ path: `${OUT}/k2_kusandi.png` });
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.closeWin(true); }); await p.waitForTimeout(300);
  // 3) Örs: gerçek dokunma ile 3 yükseltme
  await ACT('anvil'); await p.waitForTimeout(1000);
  const sekme = await p.evaluateHandle(() => [...document.querySelectorAll('#win [data-a="tab"]')].find(b => /Upgrade|Enhance|Press|Forge|Bas/i.test(b.textContent)));
  if (sekme.asElement()) { await sekme.asElement().tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(600); }
  R2.orsTabs = await p.$$eval('#win [data-a="tab"]', b => b.map(x => x.textContent.trim()));
  R2.yuk = [];
  for (let i = 0; i < 3; i++) {
    const a = await full();
    // eşya seç: kilitsiz ilk hücre
    const cells = await p.$$('#win .ors-r .ivc'); let secildi = false;
    for (const c of cells.slice(0, 20)) { const kil = await c.evaluate(e => e.classList.contains('lock') || !!e.querySelector('.lk, .lock')); if (kil) continue; await c.tap({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(250); const dis = await p.$eval('#win [data-a="upgrade"]', e => e.disabled).catch(() => true); if (!dis) { secildi = true; break; } }
    const up = await p.$('#win [data-a="upgrade"]:not([disabled])');
    if (!up) { R2.yuk.push({ i, up: false, secildi }); break; }
    await up.tap({ timeout: 4000 }); await p.waitForTimeout(3200);
    const b2 = await full(); const sonuc = await p.$eval('#win .ares', e => e.textContent.trim()).catch(() => null);
    R2.yuk.push({ i, sonuc, stones: [a.stones, b2.stones], akce: [a.akce, b2.akce], pSum: [a.items.reduce((x, y) => x + y.p, 0), b2.items.reduce((x, y) => x + y.p, 0)] });
  }
  await p.screenshot({ path: `${OUT}/k2_ors.png` });
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.closeWin(true); }); await p.waitForTimeout(300);
  const SA = await full(); const infoA = await infoMetni(hedefId);
  const ls = await p.evaluate(() => { const k = Object.keys(localStorage).filter(k => k.startsWith('dd_')); return { n: k.length, keys: k, world: (localStorage.getItem('dd_local_world_v2') || '').length }; });
  R2.lsOnce = ls;
  // 4) YENİLE
  await p.reload(); await p.waitForTimeout(2500); await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(3000);
  R2.sonrasiDom = await p.evaluate(() => ({ btns: [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => (b.id || b.dataset.a || b.className).toString().slice(0, 20) + ':' + b.textContent.trim().slice(0, 14)).slice(0, 14), S: !!document.querySelector('#hud:not([hidden])') }));
  if (!R2.sonrasiDom.S) { await tk('#tkenter', 8000); await p.waitForTimeout(2500); for (let i = 0; i < 3; i++) { await p.evaluate(() => { document.querySelector('.tskip, .p26o-x')?.click(); }); await p.waitForTimeout(700); } }
  await p.screenshot({ path: `${OUT}/k2_yenilendi.png` });
  await p.waitForFunction(async () => { try { const { S } = await import('/js/api.js'); return !!(S && S.items && S.items.length); } catch { return false; } }, { timeout: 30000 }).catch(() => R.err.push('yenileme sonrasi S yok'));
  await p.waitForTimeout(1500);
  const SB = await full(); const infoB = await infoMetni(hedefId);
  const eslesme = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const alanlar = ['lvl', 'akce', 'stones', 'charms', 'embers', 'items', 'heroes', 'stats', 'faction', 'eqIds'];
  R2.birebir = Object.fromEntries(alanlar.map(k => [k, eslesme(SA[k], SB[k])]));
  R2.farklar = alanlar.filter(k => !eslesme(SA[k], SB[k])).map(k => ({ k, A: JSON.stringify(SA[k]).slice(0, 300), B: JSON.stringify(SB[k]).slice(0, 300) }));
  R2.itemSayisi = [SA.items.length, SB.items.length]; R2.eqIds = [SA.eqIds, SB.eqIds];
  R2.degerler = SA.items.filter(i => i.id === +hedefId).map(i => ({ id: i.id, p: i.p, b: i.b, g: i.g }));
  R2.infoAyni = infoA.t === infoB.t; R2.info = { A: (infoA.t || '').slice(0, 200), B: (infoB.t || '').slice(0, 200), langA: infoA.l, langB: infoB.l };
  R2.hedefDegisimi = { eq_once_kusanilan: s2.eqIds.length - s0.eqIds.length, pToplamS0: s0.items.reduce((x, y) => x + y.p, 0), pToplamA: SA.items.reduce((x, y) => x + y.p, 0) };
  R2.lsSonra = await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('dd_')).length);
  R2.tumuAyni = Object.values(R2.birebir).every(Boolean) && R2.infoAyni;
  fs.writeFileSync(`${OUT}/k2_${race}_${W}_${lang}.json`, JSON.stringify(R2, null, 1));
  console.log(JSON.stringify({ kusan: R2.kusan, yuk: R2.yuk, birebir: R2.birebir, infoAyni: R2.infoAyni, langA: infoA.l, langB: infoB.l, tumuAyni: R2.tumuAyni, err: R.err }));
  await b.close();
})().catch(e => { console.error('SURUCU', e); process.exit(2); });
