// node audit.js <race> <out.json> — boot once; for each size: overlaps, clipping, touch extents (elementFromPoint), font sizes < 11px
const { boot } = require('./boot.js'); const fs = require('fs');
const SIZES = [[880, 406], [667, 375], [1180, 820]];
(async () => {
  const [race, out] = process.argv.slice(2);
  const { b, p, err } = await boot(race, 880, 406);
  await p.evaluate(async () => { localStorage.setItem('dd_starter_' + document.querySelector('.s2-nm').textContent.trim(), '1'); const C = await import('/js/ui-core.js'); C.hooks.hud(); });
  const rep = {};
  for (const [W, H] of SIZES) {
    await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(3000);
    rep[W + 'x' + H] = await p.evaluate(() => {
      const vw = innerWidth, vh = innerHeight;
      const R = r => [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
      const pseudoRect = (e, pse) => { const c = getComputedStyle(e, pse); if (c.content === 'none' || c.display === 'none') return null; return null; };
      const items = [];
      const add = (name, e, rect) => items.push({ name, r: R(rect || e.getBoundingClientRect()) });
      const S = document.querySelector('#hud .s2hud');
      for (const e of S.querySelectorAll(':scope > button, .s2-lr > button, .s2-caps > button, .s2-hv, .s2-dock > button, .s2-nm, .s2-bar, .s2-exp, .s2-sancak')) add((e.dataset.a || e.className.split(' ')[0]) + (e.dataset.a ? '' : ''), e);
      const dev = document.querySelector('#hud > .dev'); if (dev && dev.getClientRects().length) add('dev', dev);
      const sr = document.querySelector('#hud > .srail'); if (sr && sr.getClientRects().length) add('srail', sr);
      const cb = document.querySelector('#chatbar'); if (cb && cb.getClientRects().length) add('chatbar', cb);
      // plaque visual rect = label box with plaque height around center
      for (const l of document.querySelectorAll('#hud #blabels .blabel.s2y')) { if (!l.getClientRects().length) continue; const r = l.getBoundingClientRect(); const ph = parseFloat(getComputedStyle(l, '::before').height) || r.height; const cy = r.top + r.height / 2; items.push({ name: 'plq:' + l.dataset.id, r: [Math.round(r.left), Math.round(cy - ph / 2), Math.round(r.right), Math.round(cy + ph / 2)] }); }
      const strip = parseFloat(getComputedStyle(S, '::before').height);
      items.push({ name: 'STRIP', r: [0, 0, vw, Math.round(strip)] });
      const ov = [];
      const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      const ignore = (a, b) => { const n = [a.name, b.name].sort().join('|'); // strip intentionally holds the top cluster
        if (a.name === 'STRIP' || b.name === 'STRIP') { const o = a.name === 'STRIP' ? b.name : a.name; return /^(profile|s2-nm|s2-bar|s2-sancak|shop|yakutAl)$/.test(o); }
        return /^(profile\|s2-bar|s2-bar\|s2-bar|s2-nm\|s2-bar|s2-bar\|s2-sancak)$/.test(n) && false; };
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (hit(items[i].r, items[j].r) && !ignore(items[i], items[j])) ov.push(items[i].name + ' × ' + items[j].name);
      const clip = items.filter(x => x.r[0] < 0 || x.r[1] < -3 || x.r[2] > vw || x.r[3] > vh).map(x => x.name + JSON.stringify(x.r));
      // touch extents through center
      const touch = [];
      const ctrls = [...S.querySelectorAll('button'), ...document.querySelectorAll('#hud > .srail button, #hud #blabels .blabel.s2y')].filter(e => e.getClientRects().length);
      for (const e of ctrls) {
        const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const own = (x, y) => { const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)); };
        if (!own(cx, cy)) { touch.push({ c: e.dataset.a + (e.dataset.id ? '#' + e.dataset.id : ''), w: 0, h: 0, not: 'merkez başka öğede: ' + document.elementFromPoint(cx, cy)?.className }); continue; }
        let l = cx, rr = cx, t = cy, bt = cy; while (l > 0 && own(l - 1, cy)) l--; while (rr < vw && own(rr + 1, cy)) rr++; while (t > 0 && own(cx, t - 1)) t--; while (bt < vh && own(cx, bt + 1)) bt++;
        touch.push({ c: e.dataset.a + (e.dataset.id ? '#' + e.dataset.id : '') + (e.className.match(/s2-(cap|m|rb)-\w+/)?.[0] ? ' ' + e.className.match(/s2-(cap|m|rb)-\w+/)[0] : ''), w: Math.round(rr - l + 1), h: Math.round(bt - t + 1) });
      }
      // small fonts in hud
      const small = []; for (const e of [...S.querySelectorAll('*'), ...document.querySelectorAll('#hud #blabels .blabel.s2y *')]) { if (!e.getClientRects().length) continue; const tn = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!tn) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11) small.push(e.className + ':' + fs + ':' + e.textContent.trim().slice(0, 15)); }
      return { overlaps: ov, clipped: clip, touchUnder44: touch.filter(x => x.w < 44 || x.h < 44), touch, small };
    });
  }
  fs.writeFileSync(out, JSON.stringify({ race, err, rep }, null, 1));
  for (const [k, v] of Object.entries(rep)) { console.log('==', race, k); console.log(' overlaps:', v.overlaps.join('; ') || '-'); console.log(' clipped:', v.clipped.join('; ') || '-'); console.log(' touch<44:', JSON.stringify(v.touchUnder44)); console.log(' small font:', v.small.join('; ') || '-'); }
  console.log('ERR', JSON.stringify(err)); await b.close();
})();
