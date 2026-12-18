// B4 deneyi: ertelenen paket (astra-e.bin / kit-e.bin) inemezse REV04 tümüyle geri alınmamalı, başkente varılmalı.
// Kullanım: node hata_sina.js <url> <çıktı.png> [engelle=astra-e,kit-e]
const { chromium } = require('playwright');
const [, , URL0, PNG, ENG = 'astra-e,kit-e'] = process.argv;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 667, height: 375 }, serviceWorkers: 'block' }); const p = await c.newPage();
  const hatalar = []; p.on('pageerror', e => hatalar.push(String(e))); p.on('console', m => { if (m.type() === 'error') hatalar.push(m.text().slice(0, 160)); });
  for (const ad of ENG.split(',').filter(Boolean)) await p.route('**/img/r4/' + ad + '.bin*', r => r.abort());
  await p.goto(URL0);
  for (let i = 0; i < 240 && !(await p.evaluate(() => !!document.documentElement.dataset.hub2d)); i++) {
    await p.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); const n = document.querySelector('#olzname'); if (n?.offsetParent) { document.querySelector('[data-o="race"]')?.click(); n.value = 'Deney'; n.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#olzgo')?.click(); } document.querySelector('#tkenter')?.click(); document.querySelector('.p26o-x')?.click(); const bt = [...document.querySelectorAll('button')].filter(x => x.offsetParent); (bt.find(x => /Evet, atla/.test(x.textContent)) || bt.find(x => /^\s*(Atla|Geç)/.test(x.textContent)))?.click(); document.querySelector('.tskip')?.click(); });
    await p.waitForTimeout(500);
  }
  await p.waitForTimeout(4000);
  const d = await p.evaluate(() => ({ hub2d: document.documentElement.dataset.hub2d || null, r4: window.DD_R4?.durum(), r4sinif: document.documentElement.classList.contains('r4') }));
  await p.screenshot({ path: PNG });
  const ok = !!d.hub2d && d.r4 && !d.r4.geri && d.r4.hazir.includes('astra') && d.r4.hazir.includes('kit');
  console.log(JSON.stringify({ engellenen: ENG, ...d, hatalar: hatalar.slice(0, 8), sonuc: ok ? 'GECTI' : 'KALDI' }));
  await b.close(); process.exit(ok ? 0 : 1);
})();
