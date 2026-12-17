// Görsel kullanım yoklaması (docs/fable/PERFORMANS.md "2. tur"): hangi ekranda hangi gömülü görsel GERÇEKTEN çiziliyor?
// Kısıtsız ağ; Playwright Chromium. Her adımda çizilen (getClientRects > 0) öğelerin ve ::before/::after sözde öğelerinin hesaplanmış
// stillerindeki url(...) değerleri ve <img> kaynakları toplanır; CSS değişkeni adına (--kdg-*, --ddg-*) ya da Blob boyutuna eşlenir.
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node tools/perf/kullanim_olc.js <URL> <halk sancak|ocak> <çıktı.json>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , URL0, HALK = 'sancak', OUT = 'kullanim.json'] = process.argv;
const ADIM_EKRAN = ['bag', 'diyarMap', 'pazar', 'clan', 'meydan'];

const yokla = () => {
  const M = new Map(), PFX = 400;
  const ekle = (txt, on) => { for (const m of txt.matchAll(/(--(?:kdg|ddg)-[a-z0-9-]+)\s*:\s*url\(\s*["']?((?:data|blob):[^"')]+)/g)) M.set(m[2].slice(0, PFX), (on || '') + m[1]); };
  for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.style) for (let i = 0; i < r.style.length; i++) { const p = r.style[i]; if (/^--(kdg|ddg)-/.test(p)) ekle(`${p}:${r.style.getPropertyValue(p)}`); } } catch { } }
  const kok = document.documentElement.style; for (let i = 0; i < kok.length; i++) { const p = kok[i]; if (/^--(kdg|ddg)-/.test(p)) ekle(`${p}:${kok.getPropertyValue(p)}`); }
  const props = ['background-image', 'border-image-source', 'mask-image', '-webkit-mask-image', 'list-style-image', 'content'];
  const used = new Set(), blob = new Set(), bilinmeyen = new Set();
  const al = v => { for (const m of String(v).matchAll(/url\(\s*"?((?:data|blob):[^")]+)/g)) { const u = m[1]; const k = M.get(u.slice(0, PFX)); if (k) used.add(k); else if (u.startsWith('blob:')) blob.add(u); else bilinmeyen.add(u.slice(0, 60) + '…' + u.length); } };
  for (const el of document.querySelectorAll('*')) {
    if (!el.getClientRects().length) continue;
    for (const ps of [null, '::before', '::after']) { const cs = getComputedStyle(el, ps); if (ps && (cs.content === 'none' || cs.content === 'normal')) continue; for (const p of props) { const v = cs.getPropertyValue(p); if (v && v !== 'none' && v.includes('url(')) al(v); } }
    if (el.tagName === 'IMG' && el.currentSrc) { if (el.currentSrc.startsWith('blob:')) blob.add(el.currentSrc); else if (el.currentSrc.startsWith('data:')) bilinmeyen.add('img ' + el.currentSrc.slice(0, 60) + '…' + el.currentSrc.length); }
  }
  const B = window.__blob || {};
  return { degisken: [...used].sort(), blob: [...blob].map(u => B[u] || -1), bilinmeyen: [...bilinmeyen] };
};

(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { const o = URL.createObjectURL.bind(URL); window.__blob = {}; URL.createObjectURL = x => { const u = o(x); try { window.__blob[u] = x.size; } catch { } return u; }; });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  const ag = []; p.on('requestfinished', r => ag.push(r.url().replace(/^https?:\/\/[^/]+\//, '').slice(0, 90)));
  const S = { url: URL0, halk: HALK, adim: {} };
  const kaydet = async ad => { await p.waitForTimeout(1500); S.adim[ad] = { ...(await p.evaluate(yokla)), ag: ag.splice(0) }; console.log(ad, S.adim[ad].degisken.length, 'değişken', S.adim[ad].blob.length, 'blob'); };
  await p.goto(URL0);
  for (let i = 0; i < 120 && !(await p.$('[data-o="race"]')) && !(await p.$('#tkenter')); i++) { await p.evaluate(() => { document.querySelector('.ld-go')?.click(); const s = document.querySelector('.sv-go'); if (s && !s.disabled) s.click(); }); await p.waitForTimeout(500); }
  await kaydet('olustur_varsayilan');
  if (HALK === 'ocak') { await p.evaluate(() => [...document.querySelectorAll('[data-o="race"]')][1].click()); await kaydet('olustur_ocak'); }
  await p.fill('#olzname', 'Yokla' + HALK[0]); await p.evaluate(() => document.querySelector('#olzgo')?.click());
  await p.waitForSelector('#tkenter', { timeout: 30000 }); await kaydet('secim');
  for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p.evaluate(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(500); }
  await p.waitForTimeout(2000);
  for (let i = 0; i < 5; i++) { await p.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam|Geç|Öğreticiyi atla)\s*›?$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p.waitForTimeout(1000); }
  await kaydet('baskent');
  for (const e of ADIM_EKRAN) {
    await p.evaluate(async e => { const C = await import('/js/ui-core.js'); try { await C.ACT[e]({}); } catch { } }, e);
    await kaydet('ekran_' + e);
    await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
    await p.waitForTimeout(500);
  }
  await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: '1-1' }); });
  await kaydet('savas_vs');
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
  await p.waitForTimeout(3000); await kaydet('savas');
  S.hata = err; fs.writeFileSync(OUT, JSON.stringify(S, null, 1)); await b.close();
  console.log('hata', err.length);
})().catch(e => { console.error(e); process.exit(1); });
