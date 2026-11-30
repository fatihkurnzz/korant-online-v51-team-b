// node click.js <race> <W>x<H> <out.json> — her HUD denetimine GERÇEK fare tıklaması (elemanın görünen merkezine), açılan pencere/modal/toast kaydı
const { boot } = require('./boot.js'); const fs = require('fs');
(async () => {
  const [race, sz, out] = process.argv.slice(2); const [W, H] = sz.split('x').map(Number);
  const { b, p, err } = await boot(race, W, H);
  await p.evaluate(async () => { localStorage.setItem('dd_starter_' + document.querySelector('.s2-nm').textContent.trim(), '1'); const C = await import('/js/ui-core.js'); C.hooks.hud(); });
  await p.waitForTimeout(1500);
  if (process.env.CEK) await p.screenshot({ path: process.env.CEK + `/${race}_${W}x${H}_dogrudan.png` });
  const list = await p.evaluate(() => {
    const sel = [...document.querySelectorAll('#hud .s2hud button, #hud > .srail button, #hud #blabels .blabel.s2y')];
    return sel.map((e, i) => { e.dataset.h21k = i; const label = (e.getAttribute('aria-label') || e.title || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40); return { k: i, a: e.dataset.a, id: e.dataset.id || '', cls: e.className.split(' ').filter(c => /^(s2-|lbtn|ph-|blabel)/.test(c)).join('.'), label }; });
  });
  list.sort((a, b) => (a.a === 'starterOpen') - (b.a === 'starterOpen'));
  const res = [];
  for (const it of list) {
    const r = await p.evaluate(k => { const e = document.querySelector(`[data-h21k="${k}"]`); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width, h: q.height, vis: !!e.getClientRects().length }; }, it.k);
    if (!r || !r.vis) { res.push({ ...it, sonuc: 'görünmüyor' }); continue; }
    const top = await p.evaluate(([x, y, k]) => { const t = document.elementFromPoint(x, y); const e = document.querySelector(`[data-h21k="${k}"]`); return t === e || e.contains(t) ? 'ok' : (t ? t.tagName + '.' + (t.className?.baseVal ?? t.className) : 'yok'); }, [r.x, r.y, it.k]);
    const once = err.length;
    await p.evaluate(() => { const t = document.getElementById('toastAlt'); if (t) { t.textContent = ''; t.classList.remove('on'); } });
    await p.mouse.click(r.x, r.y); await p.waitForTimeout(2600);
    const gor = await p.evaluate(() => {
      const w = document.querySelector('#win:not([hidden])'), m = document.querySelector('#modal:not([hidden])'), t = document.getElementById('toastAlt');
      const kb = document.querySelector('#p28bina'); if (kb) return 'bina katmanı: ' + kb.getAttribute('aria-label');
      if (w) return 'pencere: ' + ((w.querySelector('header h2, header b, .frame > header')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50)) + (w.dataset.scr ? ' [' + w.dataset.scr + ']' : '');
      if (m) return 'modal: ' + ((m.querySelector('h2, h3, b')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50)) + ' [' + (m.querySelector('.box')?.className || '') + ']';
      if (document.querySelector('.s2-hv.open')) return 'hava ipucu açıldı (.s2-hv.open)';
      if (t && t.classList.contains('on') && t.textContent) return 'toast: ' + t.textContent.slice(0, 60);
      return 'görünür değişiklik yok';
    });
    res.push({ ...it, w: Math.round(r.w), h: Math.round(r.h), ustteki: top, sonuc: gor, yeniHata: err.slice(once) });
    // kapat
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); if (document.querySelector('#p28bina')) C.ACT.binaKapat?.(); const m = document.querySelector('#modal'); if (m && !m.hidden) { m.querySelector('[data-a="closeModal"]')?.click(); } C.closeWin(true); if (document.querySelector('.s2-hv.open')) C.ACT.p23Hava(); C.hooks.hud(); });
    await p.waitForTimeout(1200);
    // ekrandan çıkıldıysa (ör. Işınlanma) başkente dön
    const hub = await p.evaluate(() => !!document.querySelector('#hud .s2hud') && getComputedStyle(document.querySelector('#hud .s2hud')).display !== 'none');
    if (!hub) { await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.hub(); }); await p.waitForTimeout(2500); await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.hooks.hud(); }); await p.waitForTimeout(800); }
    const nl = await p.evaluate(() => { const sel = [...document.querySelectorAll('#hud .s2hud button, #hud > .srail button, #hud #blabels .blabel.s2y')]; sel.forEach((e, i) => e.dataset.h21k = i); return sel.length; });
  }
  // gerçek savaş sonrası başkent (XP dolgusu görünsün)
  if (process.env.CEK) { try {
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); localStorage.setItem('dd_oto', '1'); await C.ACT.stage({ id: '1-1' }); });
    await p.waitForTimeout(2000); await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
    let son = false; for (let i = 0; i < 120 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.hub(); }); await p.waitForTimeout(6000);
    await p.screenshot({ path: process.env.CEK + `/${race}_${W}x${H}_savas_sonrasi.png` }); console.log('savaş sonucu', son);
  } catch (x) { console.log('savaş adımı', x.message); } }
  fs.writeFileSync(out, JSON.stringify({ race, W, H, err, res }, null, 1));
  for (const x of res) console.log([x.a, x.id, x.label, x.w + 'x' + x.h, x.ustteki, x.sonuc, (x.yeniHata || []).length].join(' | '));
  console.log('ERR', JSON.stringify(err)); await b.close();
})();
