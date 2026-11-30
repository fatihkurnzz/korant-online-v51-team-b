// node shot.js <race> <outdir> [sizes]  — boots once, screenshots at sizes, dumps rects
const { boot } = require('./boot.js'); const fs = require('fs');
const race = process.argv[2] || 'sancak', out = process.argv[3] || './cikti'; fs.mkdirSync(out, { recursive: true });
const SIZES = (process.argv[4] || '880x406,667x375,1180x820').split(',').map(s => s.split('x').map(Number));
(async () => {
  const { b, p, err } = await boot(race, SIZES[0][0], SIZES[0][1]);
  const rep = {};
  if (process.env.SRAIL) await p.evaluate(async () => { localStorage.setItem('dd_starter_' + (document.querySelector('.s2-nm')?.textContent.trim()), '1'); const C = await import('/js/ui-core.js'); C.hooks.hud(); });
  for (const [W, H] of SIZES) {
    await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(3000);
    await p.screenshot({ path: `${out}/${race}_${W}x${H}.png` });
    rep[`${W}x${H}`] = await p.evaluate(() => {
      const R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
      const vis = e => { const s = getComputedStyle(e); return e.getClientRects().length && s.display !== 'none' && s.visibility !== 'hidden'; };
      const o = {};
      for (const e of document.querySelectorAll('#hud .s2hud button, #hud .s2hud .s2-nm, #hud .s2hud .s2-bar, #hud .s2hud .s2-exp, #hud .s2hud .s2-sancak, #hud .s2hud .h21-strip, #hud .s2hud .h21-crest, #hud > .dev, #chatbar, #hud #blabels .blabel')) if (vis(e)) o[(e.className.baseVal ?? e.className).toString().replace(/\s+/g, '.') + (e.dataset.a ? '[' + e.dataset.a + ']' : '') + (e.dataset.id ? '#' + e.dataset.id : '')] = R(e);
      return o;
    });
  }
  fs.writeFileSync(`${out}/${race}_rects.json`, JSON.stringify(rep, null, 1));
  console.log('ERR', JSON.stringify(err));
  await b.close();
})();
