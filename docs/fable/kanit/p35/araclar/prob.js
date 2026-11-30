// node prob.js <race> <adimlar.js> — başkente kadar açar, sonra adımlar dosyasındaki async (p, C, shot, ev) fonksiyonunu çalıştırır
const { chromium } = require('playwright'); const fs = require('fs');
const [race, adimF] = process.argv.slice(2); const PORT = process.env.PORT || 8781; const OUT = process.env.OUT || '/home/claude/p35_is/prob';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(5000);
  await tk('.ld-go', 30000); await p.waitForTimeout(2000); await tk('.sv-go', 6000); await p.waitForTimeout(2000);
  await p.waitForSelector('[data-o="race"]', { timeout: 40000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race); await p.waitForTimeout(1500);
  await p.fill('#olzname', race === 'ocak' ? 'Thrak' : 'Ardanver');
  if (process.env.SECME) { await tk('#olzgo'); await p.waitForTimeout(3500); }
  else {
    await tk('#olzgo'); await p.waitForTimeout(3500); await tk('#tkenter', 12000); await p.waitForTimeout(5000);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); for (const [t, a] of [['dev.level', { lvl: 53 }], ['dev.give'], ['dev.gear'], ['dev.unlock']]) await C.run(t, a || {}); localStorage.setItem('dd_starter_' + (document.querySelector('.s2-nm')?.textContent.trim()), '1'); C.ACT.hub(); });
    await p.waitForTimeout(5000);
  }
  const C = (src, arg) => p.evaluate(async ([src, arg]) => { const C = await import('/js/ui-core.js'); return await (new Function('C', 'arg', 'return (' + src + ')(C, arg)'))(C, arg); }, [src, arg]);
  const shot = (ad) => p.screenshot({ path: `${OUT}/${ad}.jpg`, type: 'jpeg', quality: 75 });
  const adim = eval(fs.readFileSync(adimF, 'utf8'));
  try { await adim(p, C, shot, err); } catch (x) { console.log('ADIM HATASI', x.message); }
  console.log('ERR', JSON.stringify(err)); await b.close();
})();
