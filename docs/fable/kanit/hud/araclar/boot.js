// HUD V2.1 doğrulama betikleri: NODE_PATH=/opt/npm-tools/node_modules PORT=8773 node <betik> … (önce: python3 -m http.server 8773 -d oyun-son)
const { chromium } = require('playwright');
exports.boot = async (race, W, H, opts = {}) => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: !!opts.touch, isMobile: false });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  p.on('requestfailed', r => { if (!/favicon/.test(r.url())) err.push('AĞ: ' + r.url().slice(-80) + ' ' + (r.failure()?.errorText || '')); });
  p.on('response', r => { if (r.status() >= 400) err.push('HTTP ' + r.status() + ' ' + r.url().slice(-80)); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  await p.goto('http://localhost:' + (process.env.PORT || 8773) + '/' + (opts.q || '')); await p.waitForTimeout(2500);
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]', { timeout: 30000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', race === 'ocak' ? 'Thrak' : 'Ardanver'); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.waitForTimeout(opts.wait || 5000);
  return { b, ctx, p, err };
};
