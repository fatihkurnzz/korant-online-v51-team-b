const { chromium, fs, serve, boot } = require('./lib.cjs');
(async () => {
  const { srv, port } = await serve(process.argv[2]);
  const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  const { p, dismiss } = await boot(browser, port, { race: 'sancak', W: 880, H: 406, lang: 'tr' });
  const tapv = async s => { const l = p.locator(s + ':visible').first(); await l.waitFor({ state: 'visible', timeout: 8000 }); await l.tap({ timeout: 5000 }); await p.waitForTimeout(1200); };
  const st = async tag => console.log(tag, JSON.stringify(await p.evaluate(() => ({ modal: document.querySelector('#modal:not([hidden])')?.innerText.replace(/\s+/g,' ').slice(0, 160), win: document.querySelector('#win:not([hidden])')?.innerText.replace(/\s+/g,' ').slice(0, 120), stages: document.querySelectorAll('[data-a="stage"]').length, svgo: [...document.querySelectorAll('[data-a="svGo"]')].map(b => b.innerText.slice(0,30) + '|' + b.offsetParent) }))));
  await st('boot');
  await tapv('[data-a="savas"]'); await st('after savas');
  await tapv('#modal [data-a="svGo"]'); await st('after svGo');
  await p.screenshot({ path: '/home/antigravity/b3-scratch/out/dbg.png' });
  await browser.close(); srv.close();
})().catch(e => { console.log('HATA', e.message.slice(0, 300)); process.exit(1); });
