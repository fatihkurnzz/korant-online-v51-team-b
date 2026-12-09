// V51 HUD v11 — ortak giriş: yerel kipte taze karakter açar, başkente kadar gelir. Kullanım: const { gir } = require('./gir.js')
const { chromium } = require('playwright');
exports.gir = async ({ race = 'sancak', W = 667, H = 375, dpr = 2, port = process.env.PORT || 8765, sorgu = '', dil = 'tr', ad } = {}) => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, hasTouch: true, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 300)); });
  p.on('requestfailed', r => { if (!/favicon/.test(r.url()) && !(/\/audio\//.test(r.url()))) err.push('AĞ: ' + r.url().slice(-120)); });
  if (dil !== 'tr') await ctx.addInitScript(d => { try { localStorage.setItem('dd_lang', d); } catch {} }, dil);
  await p.goto(`http://localhost:${port}/${sorgu}`); 
  const tk = async (sel, ms = 15000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  await tk('.ld-go', 60000); await tk('.sv-go', 6000);
  await p.waitForSelector('[data-o="race"]', { timeout: 30000 });
  for (let i = 0; i < 40; i++) { const ok = await p.evaluate(r => { const x = [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0]; if (!x) return false; x.click(); return true; }, race); if (ok) break; await p.waitForTimeout(250); }
  await p.waitForTimeout(600); await p.fill('#olzname', ad || (race === 'ocak' ? 'Balmung' : 'İnay')); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tk('#tkenter', 30000); await p.waitForTimeout(2000);
  for (let i = 0; i < 6; i++) { await p.evaluate(() => { for (const x of document.querySelectorAll('button')) { if (/^(Geç|Skip|Atla|Evet|Yes|Tamam|OK|Onayla|Evet, atla|Yes, skip|Öğreticiyi atla|Skip tutorial)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } } document.querySelector('.tskip')?.click(); document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(700); }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.waitForFunction(() => document.documentElement.dataset.hub2d, null, { timeout: 60000 }); await p.waitForTimeout(3500);
  return { b, ctx, p, err };
};

// Referans 2737/2739'daki SABİT DEMO DURUMU: yalnız ölçüm sayfasında DOM'a yazılır; oyun kodu ve yayın paketi bu değerleri içermez.
exports.demo = (p, race, avUrl = '') => p.evaluate(({ race, avUrl }) => {
      for (let i = 1; i < 100000; i++) { clearInterval(i); clearTimeout(i); }
      const D = race === 'ocak' ? { lv: 64, guc: '368.720', akce: '17.25M', en: '85/100', yakut: '310', sure: 'AL' } : { lv: 33, guc: '312.840', akce: '27.900', en: '179/120', yakut: '30', sure: '14:28' };
      const q = s => document.querySelector(s), yaz = (s, t) => { const e = q(s); if (e) e.textContent = t; };
      yaz('.k11-lv', D.lv); yaz('.k11-guc', D.guc); yaz('.k11-avn', 4); yaz('.k11-akcet', D.akce); yaz('.k11-enerjit', D.en); yaz('.k11-yakutt', D.yakut); yaz('.k11-suret', D.sure);
      yaz('.k11-saat', '18:34'); yaz('.k11-havat', 'Sis'); q('.k11-ay')?.classList.remove('k11-hvi-gun'); q('.k11-prem')?.classList.remove('t0');
      const pd = q('#k11posta'); if (pd) pd.hidden = false; document.querySelectorAll('.k11-nk, .k11-rz').forEach(e => e.remove());
      const rz = (k, t) => q('.k11-navt-' + k)?.insertAdjacentHTML('afterend', `<span class="k11-rz k11-rz-${k} a-br"><i class="k11p k11-rozet"></i><b>${t}</b></span>`); rz('karakter', '9+'); rz('gorev', '2');
      const m = q('#chatbar .cb-msgs'); if (m) m.innerHTML = '<div class="cl"><b style="color:#e8452f">KızılBilek:</b> Su verilmiş kılıç farkını arenada...</div>';
      document.querySelectorAll('#chatbar .cb-tabs button').forEach((x, i) => x.classList.toggle('on', i === 0));
      if (avUrl) { const h = q('.k11-av'); if (h) h.innerHTML = `<img src="${avUrl}" alt="" style="object-position:50% 50%">`; }
      document.querySelectorAll('#toast, #annbar, .qtrack, #tut, #blabels .dot').forEach(e => { e.style.display = 'none'; });
    }, { race, avUrl });
