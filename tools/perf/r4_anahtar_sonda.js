// Açılıştan başkente kadar ekranda GERÇEKTEN kullanılan REV04 (astra/kit/…) anahtarları: hesaplanmış stiller + img src → DD_R4.anahtar
const { chromium } = require('playwright'); const fs = require('fs');
const URL0 = process.argv[2], HALK = +process.argv[3] || 0, OUT = process.argv[4];
const topla = () => { const A = window.DD_R4; const s = new Set(); const ek = v => { if (!v) return; for (const m of String(v).matchAll(/blob:[^"')\s]+/g)) { const k = A.anahtar(m[0]); if (k) s.add(k); } };
  for (const el of document.querySelectorAll('*')) { if (el.tagName === 'IMG' || el.tagName === 'SOURCE') ek(el.currentSrc || el.src); for (const ps of [null, '::before', '::after']) { const c = getComputedStyle(el, ps); ek(c.backgroundImage); ek(c.maskImage || c.webkitMaskImage); ek(c.borderImageSource); ek(c.listStyleImage); ek(c.content); } }
  return [...s]; };
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 667, height: 375 }, serviceWorkers: 'block', hasTouch: true, isMobile: true }); const p = await c.newPage();
  const an = {}; const al = async ad => { an[ad] = await p.evaluate(topla); };
  await p.goto(URL0, { timeout: 120000 });
  for (let i = 0; i < 120 && !(await p.$('[data-o="race"]')); i++) { await p.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p.waitForTimeout(1000); if (i === 0) await al('ilk_ekran'); }
  await p.waitForTimeout(1500); await p.evaluate(h => document.querySelectorAll('[data-o="race"]')[h]?.click(), HALK); await p.waitForTimeout(1500); await al('olustur');
  await p.fill('#olzname', 'Olcer'); await p.evaluate(() => document.querySelector('#olzgo')?.click()); await p.waitForTimeout(3000);
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p.evaluate(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(500); }
  await p.waitForTimeout(3000); await al('ogretici');
  for (let i = 0; i < 240; i++) { await p.evaluate(() => { [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç' && b.offsetParent)?.click(); document.querySelector('.tskip')?.click(); for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }).catch(() => null); if (await p.evaluate(() => !!document.documentElement.dataset.hub2d && !!document.querySelector('#hud')).catch(() => false)) break; await p.waitForTimeout(250); }
  await p.waitForTimeout(4000); await al('baskent');
  // kayıtlı oyuncu yeniden açılış: karakter seç → başkent
  await p.reload({ timeout: 120000 }); for (let i = 0; i < 60 && !(await p.$('#tkenter')); i++) { await p.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p.waitForTimeout(1000); }
  await p.waitForTimeout(1500); await al('karakter_sec'); await p.evaluate(() => document.querySelector('#tkenter')?.click());
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.documentElement.dataset.hub2d)); i++) await p.waitForTimeout(500);
  await p.waitForTimeout(4000); await al('baskent2');
  const durum = await p.evaluate(() => ({ hub2d: document.documentElement.dataset.hub2d || null, r4: window.DD_R4.durum().hazir }));
  fs.writeFileSync(OUT, JSON.stringify({ halk: HALK, durum, an }, null, 1)); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
