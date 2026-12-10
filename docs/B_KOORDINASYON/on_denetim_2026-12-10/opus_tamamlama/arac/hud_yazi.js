// Hedefli arayüz doğrulaması (toplu çekim DEĞİL): UI-01/02/03/04/06, TECH-05/06, I18N-01, Zafer Anıtı katman şüphesi.
// Paketli yayın (index.html), 880×406. Eylemler oyunun kendi data-a yönlendirmesiyle (geçici düğme + click) tetiklenir.
// node ui_hedefli.js <port> <çıktı dizini> <ırk>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PORT = '8790', DIR = '.', RACE = 'sancak'] = process.argv;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage(); const err = [], ag = [], d404 = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  p.on('response', r => { if (r.status() >= 400) d404.push(r.status() + ' ' + r.url().replace(/^.*?:\d+\//, '')); });
  p.on('requestfinished', async r => { try { const s = await r.sizes(); ag.push({ u: r.url().replace(/^.*?:\d+\//, ''), b: s.responseBodySize, t: Date.now() }); } catch { } });
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const act = (a, data = {}) => ev(([a, data]) => { const x = document.createElement('button'); x.dataset.a = a; for (const [k, v] of Object.entries(data)) x.dataset[k] = v; x.style.cssText = 'position:fixed;left:-50px;top:-50px'; (document.getElementById('hud') || document.body).appendChild(x); x.click(); x.remove(); }, [a, data]);
  const temizle = async () => { for (let i = 0; i < 4; i++) { const v = await ev(() => { const m = document.getElementById('modal'); if (m && !m.hidden) { const t = (m.querySelector('h2,.mt,.ttl')?.textContent || m.innerText).trim().slice(0, 40); (m.querySelector('[data-a="closeModal"]') || m.querySelector('.x, .close, button[aria-label*="Kapat"]'))?.click(); return t; } const wn = document.getElementById('win'); if (wn && !wn.hidden) { const t = (wn.querySelector('h2,.wt')?.textContent || '').trim(); (wn.querySelector('[data-a="closeWin"]') || wn.querySelector('.x'))?.click(); return 'win:' + t; } return null; }); if (!v) break; (R.kapatilan ||= []).push(v); await w(700); } };
  const shot = async n => p.screenshot({ path: `${DIR}/${RACE}_${n}.png` });
  const R = { race: RACE, port: PORT };
  const W0 = +(process.env.VW_W || 880), H0 = +(process.env.VW_H || 406); await p.setViewportSize({ width: W0, height: H0 });
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${PORT}/index.html`); await w(2500);
  // UI-03: açılış ekranında kullanılan görseller (güvercin/güneş/eski açılış)
  const gorseller = () => ev(() => { const s = new Set(); for (const el of document.querySelectorAll('*')) { const cs = getComputedStyle(el); for (const v of [cs.backgroundImage, el.src || '']) for (const m of String(v).matchAll(/url\("?([^")]+)"?\)|^(http[^ ]+)$/g)) { const u = (m[1] || m[2] || ''); if (u && !u.startsWith('data:')) s.add(u.replace(/^.*?:\d+\//, '')); } } return [...s]; });
  R.acilis_gorsel = await gorseller(); R.acilis_metin = await ev(() => document.body.innerText.slice(0, 300));
  await shot('01_acilis');
  await ev(() => document.querySelector('.ld-go')?.click()); await w(800); await ev(() => document.querySelector('.sv-go')?.click());
  await p.waitForSelector('[data-o="race"]', { timeout: 40000 }).catch(() => null); await w(1500);
  await ev(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), RACE); await w(800);
  // UI-04: rastgele ad zarı boyu; UI-03: oluşturma ekranı görselleri
  R.olzdice = await ev(() => { const e = document.querySelector('#olzdice'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
  R.olustur_gorsel = (await gorseller()).filter(u => /amblem|arma|crest|kus|gunes|guvercin|sun|dove|bayrak|ribbon/i.test(u));
  await shot('02_olustur');
  await p.fill('#olzname', 'Ui' + (RACE === 'ocak' ? 'Ork' : 'Ins') + 'x'); await ev(() => document.querySelector('#olzgo')?.click()); await w(2500);
  for (let i = 0; i < 30 && !(await ev(() => !!document.querySelector('#tkenter'))); i++) await w(500);
  await ev(() => document.querySelector('#tkenter')?.click()); await w(2500);
  await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await w(1500);
  await ev(() => document.querySelector('.tskip')?.click()); await w(1000);
  for (let i = 0; i < 4; i++) { await ev(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await w(1500); }
  await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  const tHub = Date.now(); await w(3000); R.hub_acilir_pencere = await ev(() => { const m = document.getElementById('modal'); return m && !m.hidden ? (m.querySelector('h2')?.textContent || m.innerText.slice(0, 60)) : null; }); if (R.hub_acilir_pencere) await shot('02b_hub_acilir'); await temizle();
  // HUD yazı boyu (ölçekli, etkili px): #hud ve #chatbar içindeki görünür metin düğümleri
  R.hud_yazi = await ev(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; if (!el || !el.closest('#hud, #chatbar')) continue; if (el.closest('#win, #modal')) continue;
      const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (!b.width || !b.height || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue; const fs = parseFloat(cs.fontSize); const lh = el.getBoundingClientRect().height, oh = el.offsetHeight || lh; const olcek = oh ? lh / oh : 1;
      out.push({ t: t.slice(0, 24), px: +(fs * olcek).toFixed(1), cls: (el.className || el.tagName).toString().slice(0, 30) }); }
    out.sort((a, b) => a.px - b.px); return { toplam: out.length, alti11: out.filter(x => x.px < 11).length, alti9: out.filter(x => x.px < 9).length, en_kucuk: out.slice(0, 15) }; });
  R.err = err; R.d404 = [...new Set(d404)]; fs.writeFileSync(`${DIR}/ui_hedefli_${RACE}.json`, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 5000)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
