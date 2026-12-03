// Örs ses senkronu: tıklama → gerilim sesi → sonuç sesi ↔ görsel sonuç (.ares) zamanı. node ses.js <race> <lang> <port>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , race = 'sancak', lang = 'tr', port = '8766'] = process.argv; const R = { race, lang, deneme: [], err: [] };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, hasTouch: true }); const p = await ctx.newPage();
  p.on('pageerror', e => R.err.push(e.message.slice(0, 150)));
  await p.addInitScript(() => {
    window.__ev = []; const t0 = () => Math.round(performance.now());
    const S = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__ev.push({ t: t0(), k: 'src', dur: this.buffer ? +this.buffer.duration.toFixed(3) : null, when: a[0] ?? 0, loop: !!this.loop }); return S.apply(this, a); };
    const O = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__ev.push({ t: t0(), k: 'media', src: (this.currentSrc || '').split('/').pop() }); return O.apply(this, arguments); };
    new MutationObserver(() => { const a = document.querySelector('#win .ares'); if (a && !window.__ares) { window.__ares = t0(); window.__ev.push({ t: t0(), k: 'GORSEL_SONUC', cls: a.className }); } }).observe(document, { childList: true, subtree: true });
  });
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), s); return true; } catch { return false; } };
  await p.goto(`http://localhost:${port}/?dev=1` + (lang === 'en' ? '&lang=en' : '')); await p.waitForTimeout(2500);
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]'); await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Ses' + race[0]); await tk('#olzgo'); await p.waitForTimeout(2500); await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
  const ACT = (n, a = {}) => p.evaluate(async ([n, a]) => { const C = await import('/js/ui-core.js'); await C.ACT[n](a); }, [n, a]);
  for (let i = 0; i < 3; i++) await ACT('devLevel'); await ACT('devGive'); await ACT('devGear'); await p.waitForTimeout(500);
  await ACT('anvil'); await p.waitForTimeout(1200);
  for (let n = 0; n < 4; n++) {
    await p.evaluate(() => { window.__ev.length = 0; window.__ares = 0; });
    const hedef = await p.evaluate(async () => { const C = await import('/js/ui-core.js'); const { S } = await import('/js/api.js'); return null; });
    const btn = await p.$('#win [data-a="upgrade"]:not([disabled])'); if (!btn) { R.deneme.push({ n, hata: 'Onay kapalı' }); break; }
    const t = Date.now(); const tc = await p.evaluate(() => performance.now());
    await btn.tap({ timeout: 4000 }).catch(e => R.err.push('tap ' + e.message.slice(0, 80)));
    if (n === 2) { await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#win [data-a="upgrade"]')?.click()); } // çift dokunma: ikinci tıklama tek olay korumasına takılmalı
    await p.waitForTimeout(4200);
    const ev = await p.evaluate(() => window.__ev); const tc0 = ev.length ? 0 : 0;
    R.deneme.push({ n, tc: Math.round(tc), ev: ev.map(e => ({ ...e, t: e.t - Math.round(tc) })) });
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.upClear?.(); }); await p.waitForTimeout(500);
  }
  fs.writeFileSync(`${process.env.OUT}/ses_${race}_${lang}.json`, JSON.stringify(R, null, 1));
  for (const d of R.deneme) console.log(d.n, JSON.stringify((d.ev || []).map(e => `${e.t}ms ${e.k}${e.dur ? ' ' + e.dur + 's' : ''}${e.loop ? ' L' : ''}${e.cls ? ' ' + e.cls : ''}${e.src ? ' ' + e.src : ''}`)), d.hata || '');
  console.log('err', R.err); await b.close();
})().catch(e => { console.error('SURUCU', e); process.exit(2); });
