// Sonnet B3 bağımsız denetim — ortak yardımcılar (kaynağı DEĞİŞTİRMEZ; aday çalışma ağacı yalnız okunur)
const { chromium } = require('playwright');
const fs = require('fs'), http = require('http'), path = require('path');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
function serve(rootDir) {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || '/').split('?')[0]);
    const fp = path.join(rootDir, u === '/' ? 'index.html' : u);
    if (!fp.startsWith(rootDir) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r({ srv, port: srv.address().port })));
}
async function boot(browser, port, { race, W, H, lang }) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.addInitScript(l => { try { localStorage.setItem('dd_lang', l); } catch {} }, lang);
  await p.goto(`http://127.0.0.1:${port}/?dev=1` + (lang === 'en' ? '&lang=en' : ''));
  await p.waitForTimeout(2000);
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(q => document.querySelector(q)?.click(), s); return true; } catch { return false; } };
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(800);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'S' + race[0] + W); await tk('#olzgo'); await p.waitForTimeout(2000);
  await tk('#tkenter', 12000); await p.waitForTimeout(1500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^(Geç|Skip)$/.test(b.textContent.trim()))?.click());
  await p.waitForTimeout(1000);
  await p.evaluate(() => document.querySelector('.tskip')?.click());
  await p.waitForTimeout(800);
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => {
      for (const b of document.querySelectorAll('button')) if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Skip|Yes, skip)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; }
      document.querySelector('.p26o-x')?.click();
    });
    await p.waitForTimeout(700);
  }
  const dismiss = async () => { for (let i = 0; i < 4; i++) { const b = p.locator('#modal:not([hidden]) button').filter({ hasText: /^(Anladım|Got it|Understood|Tamam|OK)$/ }).first(); if (await b.count()) { await b.tap({ timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500); } else break; } };
  await dismiss();
  return { ctx, p, errs, tk, dismiss };
}
module.exports = { chromium, fs, path, serve, boot };
