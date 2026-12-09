// V51 HUD v11 — yazı ayarı sunucusu (tools/hud11/ayar.py sürer). Canlı oyunu demo durumunda açık tutar; stdin'den JSON satırı alır:
// {op:'css',css} · {op:'set',v:{anahtar:{--değişken:değer}}} · {op:'cek',out} · {op:'kutu'} · {op:'bitir'}
const fs = require('fs'), rl = require('readline'); const { gir, demo } = require('./gir.js');
const race = process.argv[2] || 'sancak', av = process.argv[3] || '';
const SEC = k => k.startsWith('et-') ? `#blabels .blabel[data-id="${k.slice(3)}"] .s2n` : k === 'sohbet' ? '#chatbar .cb-msgs > :last-child' : k.startsWith('sekme') ? `#chatbar .cb-tabs button:nth-child(${k.slice(5)})` : '.k11hud .k11-' + k;
(async () => {
  const { b, p } = await gir({ race, sorgu: 'kaynak.html?dev=1' });
  await p.waitForFunction(() => document.documentElement.classList.contains('k11') && document.querySelector('.k11hud'), null, { timeout: 30000 }); await p.waitForTimeout(1500);
  await demo(p, race, av ? 'data:image/png;base64,' + fs.readFileSync(av).toString('base64') : ''); await p.waitForTimeout(400);
  console.log('HAZIR');
  for await (const l of rl.createInterface({ input: process.stdin })) {
    const c = JSON.parse(l);
    if (c.op === 'css') { await p.addStyleTag({ content: c.css }); console.log('OK'); }
    else if (c.op === 'set') { await p.evaluate(({ v, S }) => { const sec = new Function('k', 'return (' + S + ')(k)'); for (const [k, o] of Object.entries(v)) { const e = document.querySelector(sec(k)); if (e) for (const [a, d] of Object.entries(o)) d === null ? e.style.removeProperty(a) : e.style.setProperty(a, d); } }, { v: c.v, S: SEC.toString() }); console.log('OK'); }
    else if (c.op === 'cek') { await p.evaluate(() => document.fonts.ready); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await p.screenshot({ path: c.out }); console.log('OK'); }
    else if (c.op === 'kutu') { console.log('K' + JSON.stringify(await p.evaluate(({ ks, S }) => { const sec = new Function('k', 'return (' + S + ')(k)'), o = {}; for (const k of ks) { const e = document.querySelector(sec(k)); if (!e || !e.getClientRects().length) continue; const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), cs = getComputedStyle(e); o[k] = { x: r.x * 2, y: r.y * 2, w: r.width * 2, h: r.height * 2, vx: parseFloat(cs.getPropertyValue('--x')) || 0, vy: parseFloat(cs.getPropertyValue('--y')) || 0, fs: parseFloat(cs.getPropertyValue('--fs')) || 0, fw: parseFloat(cs.fontWeight) }; } return o; }, { ks: c.ks, S: SEC.toString() }))); }
    else if (c.op === 'bitir') break;
  }
  await b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
