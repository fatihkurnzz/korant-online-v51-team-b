// Çevrimiçi sandık "AL" erken gösterim yeniden üretimi: yeni karakter → başkent → sandık "AL" görünür olur olmaz bas → sonuç/uyarı → 10 sn arayla tekrar.
const { chromium } = require('playwright'); const fs = require('fs');
const [, , out = 'cevrimici.json', shot = ''] = process.argv; const TABAN = 'http://127.0.0.1:8791/';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 667, height: 375 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  const R = { iz: [], hata: [] }; p.on('pageerror', e => R.hata.push(e.message)); p.on('console', m => { if (m.type() === 'error') R.hata.push(m.text()); });
  await p.goto(TABAN);
  for (let i = 0; i < 120 && !(await p.$('[data-o="race"]')); i++) { await p.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p.waitForTimeout(1000); }
  await p.fill('#olzname', 'Sayac'); await p.evaluate(() => document.querySelector('#olzgo')?.click());
  const t0 = Date.now(); const sn = () => Math.round((Date.now() - t0) / 1000);
  await p.waitForTimeout(3000);
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p.evaluate(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(500); }
  await p.waitForTimeout(3000);
  for (let i = 0; i < 5; i++) { await p.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam|Geç|Öğreticiyi atla)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p.waitForTimeout(1200); }
  const C = src => p.evaluate(`(async () => { const C = await import('./js/ui-core.js'); const A = await import('./js/api.js'); return await (${src})(C, A); })()`);
  const st = () => C(`(C, A) => ({ akce: A.S.akce, enerji: A.S.energy, online: JSON.stringify(A.S.online) })`);
  let ilkAl = null, basarili = null;
  for (let i = 0; i < 60 && basarili == null; i++) {
    await C(`C => C.ACT.onlineOpen()`); await p.waitForTimeout(400);
    const al = await p.$('#modal:not([hidden]) [data-a="onlineClaim"]');
    if (al) {
      ilkAl ??= sn(); const o = await st(); await al.click(); await p.waitForTimeout(700);
      const toast = await p.evaluate(() => [...document.querySelectorAll('#toast, .toast, .ddtoast, [class*="toast"]')].map(e => e.innerText.trim()).filter(Boolean).join(' | ').slice(0, 160));
      const s = await st(); const ok = s.akce > o.akce;
      R.iz.push({ t_sn: sn(), al_gorunur: true, once: o, sonra: s, toast, ok });
      if (shot && R.iz.length === 1) await p.screenshot({ path: shot, type: 'jpeg', quality: 60 });
      if (ok) basarili = sn();
    } else R.iz.push({ t_sn: sn(), al_gorunur: false, sayac: await p.evaluate(() => document.querySelector('#modal:not([hidden]) .onl-left')?.innerText || null), online: (await st()).online });
    await C(`C => C.closeModal?.()`).catch(() => {}); await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } });
    await p.waitForTimeout(10000);
  }
  R.ozet = { olusturmadan_al_gorunur_sn: ilkAl, olusturmadan_basarili_sn: basarili, reddedilen_tiklama: R.iz.filter(x => x.al_gorunur && !x.ok).length };
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R.ozet), R.iz.filter(x => x.al_gorunur).map(x => `${x.t_sn}s ok=${x.ok} toast=${x.toast}`).join('\n'));
  await b.close();
})();
