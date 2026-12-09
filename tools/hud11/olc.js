// V51 HUD v11 — canlı oyun çekimi. Kullanım: node tools/hud11/olc.js <sancak|ocak> <çıktı.png> [W H dpr] [--demo] [--avatar <png>] [--sayfa kaynak.html] [--dil en]
// --demo: referans 2737/2739'daki SABİT DEMO DURUMU yalnız bu ölçüm sayfasında DOM'a yazılır (ad, seviye, güç, kaynaklar, saat/hava, sandık,
// sohbet satırı, rozetler). Oyun kodu ve yayın paketi bu değerleri içermez. --avatar: demo portresi (referanstaki oyuncu portresi) ölçüm sabiti.
const fs = require('fs'); const { gir, demo } = require('./gir.js');
const a = process.argv.slice(2), bay = k => a.includes(k), deg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const poz = a.filter((x, i) => !x.startsWith('--') && !(i > 0 && ['--avatar', '--sayfa', '--dil', '--kutular'].includes(a[i - 1])));
const race = poz[0] || 'sancak', out = poz[1] || `/tmp/k11_${race}.png`, W = +(poz[2] || 667), H = +(poz[3] || 375), dpr = +(poz[4] || 2);
(async () => {
  const sayfa = deg('--sayfa', ''), dil = deg('--dil', 'tr');
  const { b, p, err } = await gir({ race, W, H, dpr, sorgu: `${sayfa}?dev=1`, dil });
  await p.waitForFunction(() => document.documentElement.classList.contains('k11') && document.querySelector('.k11hud'), null, { timeout: 30000 }).catch(() => err.push('k11 kurulmadı'));
  await p.waitForTimeout(1500);
  if (bay('--demo')) {
    const av = deg('--avatar', ''); const avUrl = av ? 'data:image/png;base64,' + fs.readFileSync(av).toString('base64') : '';
    await demo(p, race, avUrl);
    await p.waitForTimeout(500);
  }
  await p.screenshot({ path: out });
  const kut = deg('--kutular', '');
  if (kut) fs.writeFileSync(kut, JSON.stringify(await p.evaluate(d => [...document.querySelectorAll('.k11hud .k11p, .k11hud .k11t, .k11hud .k11-rz b, .k11hud .k11-av, #chatbar .cb-tabs button, #chatbar .cb-msgs, #chatbar .cb-msgs > :last-child, #blabels .blabel.s2y .s2n')].filter(e => e.getClientRects().length && !e.hidden).map(e => { let r = e.getBoundingClientRect(); if (e.matches('.k11t, .cl, .s2n, b')) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); } return { ad: (e.closest('.blabel')?.dataset.id ? 'et-' + e.closest('.blabel').dataset.id : '') || [...e.classList].filter(c => c.startsWith('k11-')).join('.') || (e.closest('.k11-rz') ? 'rzt-' + [...e.closest('.k11-rz').classList].pop() : e.parentElement.className + ':' + [...e.parentElement.children].indexOf(e)), x: r.x * d, y: r.y * d, w: r.width * d, h: r.height * d, yazi: e.matches('.k11t, .cl, .s2n, button, b') }; }), dpr)));
  console.log(JSON.stringify({ race, W, H, dpr, out, hata: err }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
