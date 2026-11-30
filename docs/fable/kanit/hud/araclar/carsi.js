const { boot } = require('./boot.js');
(async () => {
  const [race] = process.argv.slice(2); const { b, p, err } = await boot(race, 667, 375);
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.goCarsi(); }); await p.waitForTimeout(5000);
  await p.screenshot({ path: `${process.env.CIKTI || '.'}/carsi_${race}_667.png` });
  await p.setViewportSize({ width: 880, height: 406 }); await p.waitForTimeout(2500); await p.screenshot({ path: `${process.env.CIKTI || '.'}/carsi_${race}_880.png` });
  const info = await p.evaluate(() => ({ place: document.documentElement.dataset.place, hub2d: document.documentElement.dataset.hub2d, s2hudShown: getComputedStyle(document.querySelector('#hud .s2hud') || document.body).display, strip: getComputedStyle(document.querySelector('#hud'), '::before').content }));
  console.log(JSON.stringify(info));
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.goCarsi(); }); await p.waitForTimeout(4000);
  const back = await p.evaluate(() => ({ place: document.documentElement.dataset.place, s2: getComputedStyle(document.querySelector('#hud .s2hud')).display }));
  console.log(JSON.stringify(back));
  await p.screenshot({ path: `${process.env.CIKTI || '.'}/carsi_back_${race}.png` });
  console.log('ERR', JSON.stringify(err)); await b.close();
})();
