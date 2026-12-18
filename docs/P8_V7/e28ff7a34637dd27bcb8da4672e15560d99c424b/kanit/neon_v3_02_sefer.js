// NEON-V3-02: öğretici 4/13 ('hunt') adımında, 667×375, gerçek Sefer penceresi; ✕ merkezindeki üst katman + gerçek dokunuş
const { chromium } = require('playwright'); const IL = require('/home/user/korant-online-v51-team-b/test/tarayici/ilerleme.js');
const [, , port = '8765', race = 'sancak'] = process.argv; const iz = m => console.error(new Date().toISOString().slice(11, 19), m);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage(); const I = IL.kur(p); await I.hazir; const err = []; const R = { race };
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 300)));
  await p.goto(`http://localhost:${port}/`); await p.waitForTimeout(2500);
  await IL.secici(p, I, ['.ld-go', '.sv-go', '[data-o="race"]'], { durgunSn: 30 }); await p.evaluate(() => document.querySelector('.ld-go')?.click()); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('.sv-go')?.click()); await IL.secici(p, I, '[data-o="race"]', { durgunSn: 30 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race); await p.waitForTimeout(500);
  await p.fill('#olzname', 'Sefer' + (race === 'ocak' ? 'O' : 'S')); await p.evaluate(() => document.querySelector('#olzgo').click()); await p.waitForTimeout(3000);
  iz('olustu');
  R.tutOnce = await p.evaluate(() => { const w = JSON.parse(localStorage.getItem('dd_local_world_v2') || 'null'); return w?.dump?.players?.map(r => r.state?.tut) ?? null; });
  iz('tut ' + JSON.stringify(R.tutOnce));
  await p.addInitScript(() => { if (sessionStorage.getItem('p8tut')) return; sessionStorage.setItem('p8tut', '1'); const k = 'dd_local_world_v2', w = JSON.parse(localStorage.getItem(k) || 'null'); if (!w) return;
    for (const r of w.dump?.players || []) { const s = r.state; if (!s?.tut) continue; s.tut.s = 3; s.lvl = Math.max(s.lvl || 1, 2); } localStorage.setItem(k, JSON.stringify(w)); });
  await p.reload(); await p.waitForTimeout(3000);
  await IL.secici(p, I, ['.ld-go', '.sv-go'], { durgunSn: 30 }); await p.evaluate(() => document.querySelector('.ld-go, .sv-go')?.click()); await p.waitForTimeout(1500);
  await IL.secici(p, I, ['#tkenter', '#hud'], { durgunSn: 30 }); await p.evaluate(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(2500);
  R.tutSonra = await p.evaluate(() => { const w = JSON.parse(localStorage.getItem('dd_local_world_v2') || 'null'); return w?.dump?.players?.map(r => r.state?.tut) ?? null; });
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(2000);
  const bub = () => p.evaluate(() => { const L = document.getElementById('tut'); return L && !L.hidden ? (L.querySelector('.tbub')?.innerText || '').replace(/\s+/g, ' ').slice(0, 160) : null; });
  R.adimBaskent = await bub(); iz('baskent ' + R.adimBaskent);
  // Öğreticinin istediği gibi: SAVAŞ → Sefer
  await p.evaluate(() => document.querySelector('.k11h-savas, .s2-savas')?.click()); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.sv-card[data-k="sefer"], [data-a="gate"], .svm-sefer')?.click()); await p.waitForTimeout(400);
  if (!(await p.evaluate(() => !!document.querySelector('#win:not([hidden])')))) await p.evaluate(async () => { const C = await import('/js/ui-core.js'); document.querySelector('#modal [data-a="closeModal"]')?.click(); C.ACT.gate(); });
  await p.waitForTimeout(2000);
  R.adimSefer = await bub(); iz('sefer ' + R.adimSefer);
  R.olcum = await p.evaluate(() => {
    const L = document.getElementById('tut'); const win = document.querySelector('#win'); const x = win?.querySelector('header [data-a="closeWin"]');
    if (!x) return { x: null };
    const r = x.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; const st = document.elementsFromPoint(cx, cy).slice(0, 4);
    const ad = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + (e.classList.length ? '.' + [...e.classList].join('.') : '');
    const h = L?.querySelector('.thole:not([hidden])')?.getBoundingClientRect();
    return { pencere: win.dataset.scr || null, baslik: win.querySelector('header')?.innerText.trim().slice(0, 30), x: [Math.round(cx), Math.round(cy)], yigin: st.map(ad), ustKatmanMi: !!L?.contains(st[0]), delik: h ? [h.left, h.top, h.width, h.height].map(Math.round) : null };
  });
  iz('olcum ' + JSON.stringify(R.olcum));
  await p.screenshot({ path: `/tmp/claude-0/s/333146627877/scratchpad/sefer_${race}.png` });
  if (R.olcum.x) { await p.touchscreen.tap(R.olcum.x[0], R.olcum.x[1]); await p.waitForTimeout(1200); }
  R.kapandi = await p.evaluate(() => { const w = document.querySelector('#win'); return !w || w.hidden || !w.getClientRects().length; });
  R.adimSonra = await bub(); R.err = err; console.log(JSON.stringify(R, null, 1)); await b.close();
})().catch(e => { console.log('ISTISNA', e.message); process.exit(2); });
