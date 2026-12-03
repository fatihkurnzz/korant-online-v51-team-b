const { chromium } = require('playwright'); const [, , race = 'sancak', port = '8766'] = process.argv; const R = { err: [] };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, hasTouch: true }); const p = await ctx.newPage();
  p.on('pageerror', e => R.err.push(e.message.slice(0, 150)));
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), s); return true; } catch { return false; } };
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(2500); await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]'); await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Kal' + race[0]); await tk('#olzgo'); await p.waitForTimeout(2500); await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
  const ACT = (n, a = {}) => p.evaluate(async ([n, a]) => { const C = await import('/js/ui-core.js'); await C.ACT[n](a); }, [n, a]);
  const snap = () => p.evaluate(async () => { const { S } = await import('/js/api.js'); return JSON.stringify({ it: S.items.map(i => [i.id, i.b, i.p, i.g]), st: S.stones, ak: S.akce, ch: S.charms, up: [S.stats?.upOk, S.stats?.upFail], eq: S.heroes.h0.eq }); });
  for (let i = 0; i < 3; i++) await ACT('devLevel'); await ACT('devGive'); await ACT('devGear'); await p.waitForTimeout(500);
  await ACT('anvil'); await p.waitForTimeout(1000);
  const ids = [];
  for (let i = 0; i < 4; i++) { const btn = await p.$('#win [data-a="upgrade"]:not([disabled])'); if (!btn) break; await btn.tap({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(3000); await ACT('upClear'); await p.waitForTimeout(300); }
  // bir eşya kuşan
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.closeWin(true); });
  const { S0 } = { S0: 0 }; await p.waitForTimeout(800);
  const once = await snap(); const lsOnce = await p.evaluate(() => localStorage.getItem('dd_local_world_v2')?.length);
  await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(4000); await tk('.ld-go', 12000); await tk('.sv-go', 6000); await p.waitForTimeout(2500); await tk('.ks-card:not(.ks-new)', 6000); await tk('#tkenter', 8000); await p.waitForTimeout(4000);
  for (let i = 0; i < 3; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(800); }
  const sonra = await snap().catch(e => 'HATA ' + e.message.slice(0, 80)); const lsSonra = await p.evaluate(() => localStorage.getItem('dd_local_world_v2')?.length);
  R.esit = once === sonra; R.once = once.slice(0, 300); R.sonra = typeof sonra === 'string' ? sonra.slice(0, 300) : sonra; R.ls = [lsOnce, lsSonra];
  console.log(JSON.stringify(R)); await b.close();
})().catch(e => { console.error('SURUCU', e); process.exit(2); });
