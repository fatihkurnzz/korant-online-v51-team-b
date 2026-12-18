// İş 9 tarayıcı kontrolü (salt okunur): web oyununu yerel sunucuda TR ve EN, 667×375 açar; başkent ve birkaç ekranda
// taşan/kesilen metin öğelerini ve U+FFFD/mojibake'yi sayar, küçük JPG ekran görüntüsü alır. Akış test/tarayici/dil.js'ten uyarlandı.
// Kullanım: NODE_PATH=/opt/node-tools/node_modules node tarayici_dil.js <tr|en> <çıktı dizini> <ekranlar virgüllü> [port]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [, , dil = 'tr', out = '.', ekranlar = 'karakter', port = '8899'] = process.argv;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 160)));
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  await p.addInitScript(l => { try { localStorage.setItem('dd_lang', l); } catch { } }, dil);
  await p.goto('http://localhost:' + port + '/'); await p.waitForTimeout(2500);
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(() => document.querySelectorAll('[data-o="race"]')[0].click());
  await p.fill('#olzname', dil === 'en' ? 'Dilen' : 'Dilşen'); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^(Geç|Skip)$/.test(b.textContent.trim()))?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /^(Evet, atla|Yes, skip)/.test(x.textContent.trim())) || document.querySelector('.p26o-x'); b?.click(); }); await p.waitForTimeout(700); }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.waitForTimeout(4000);
  // Taşma: görünür, metinli, overflow hidden/clip ya da ellipsis olan ve içeriği kutusundan taşan öğeler; ayrıca U+FFFD / mojibake.
  const olc = () => p.evaluate(() => {
    const kok = document.querySelector('#win:not([hidden]) .frame, #modal:not([hidden]) .box') || document.body, tasan = [], bozuk = [];
    for (const el of kok.querySelectorAll('*')) {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
      const t = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim(); if (!t) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      const kesik = (el.scrollWidth > el.clientWidth + 1 && /hidden|clip/.test(cs.overflowX + cs.overflow)) || (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1);
      if (kesik) tasan.push({ t: t.slice(0, 60), w: el.clientWidth, sw: el.scrollWidth, cls: (el.className?.baseVal ?? el.className ?? '').toString().slice(0, 40) });
      if (/\uFFFD|Ã[\u0080-\u00bf]|Ä[±°Ÿ]|Å[Ÿž]|â€/.test(t)) bozuk.push(t.slice(0, 60));
    }
    return { tasan, bozuk, enKucukYazi: Math.min(...[...kok.querySelectorAll('*')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getBoundingClientRect().width).map(e => parseFloat(getComputedStyle(e).fontSize))) };
  });
  const hud = await p.evaluate(() => { const h = document.querySelector('#hud'); if (!h) return false; const r = h.getBoundingClientRect(); return !h.hidden && r.width > 0 && r.height > 0 && getComputedStyle(h).display !== 'none'; });
  const sonuc = { dil, hud, lang: await p.evaluate(() => document.documentElement.lang), hub: await olc(), ekran: {} };
  await p.screenshot({ path: path.join(out, `web_${dil}_667_baskent.jpg`), type: 'jpeg', quality: 55 });
  for (const e of ekranlar.split(',').filter(Boolean)) {
    const r = await p.evaluate(async e => { const C = await import('/js/ui-core.js'); if (!C.ACT[e]) return 'tanımsız'; try { await C.ACT[e]({}); return 'ok'; } catch (x) { return 'istisna ' + String(x).slice(0, 80); } }, e);
    await p.waitForTimeout(900);
    sonuc.ekran[e] = { acilis: r, ...(await olc()) };
    await p.screenshot({ path: path.join(out, `web_${dil}_667_${e}.jpg`), type: 'jpeg', quality: 55 });
    await p.evaluate(() => import('/js/ui-core.js').then(C => C.closeWin?.(true)).catch(() => { })); await p.waitForTimeout(400);
  }
  sonuc.jsHata = err;
  fs.writeFileSync(path.join(out, `web_${dil}_667.json`), JSON.stringify(sonuc, null, 1));
  console.log(JSON.stringify({ dil, hud: sonuc.hud, lang: sonuc.lang, hubTasan: sonuc.hub.tasan.length, hubBozuk: sonuc.hub.bozuk.length, ekran: Object.fromEntries(Object.entries(sonuc.ekran).map(([k, v]) => [k, { acilis: v.acilis, tasan: v.tasan.length, bozuk: v.bozuk.length, enKucukYazi: v.enKucukYazi }])), jsHata: err.length }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
