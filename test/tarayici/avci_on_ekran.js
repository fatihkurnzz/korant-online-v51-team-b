// son2 (2026-12-02) Avcı Seferi ön ekranı (VS) düzen denetimi: av rotası kutusu kahraman kartlarının üstüne biniyor muydu?
// Her halk × dil × boyut için ekranı açar, çeker ve ölçer: rota kutusu (.hint "Av rotası") ile kahraman kartları/düğmeleri
// (VS kahraman alanı, "Karakter" düğmesi) arasında kesişim, rota düğmelerinin elementFromPoint ile örtülmesi.
// Kullanım: PORT=8893 NODE_PATH=/opt/npm-tools/node_modules node test/tarayici/avci_on_ekran.js <sancak|ocak> <tr|en> <çıktı dizini>
//   BOYUT="667x375,880x406,390x844m" (m: dokunmatik telefon, dik ekranda oyun döndürülür)
const { chromium } = require('playwright'); const fs = require('fs');
const race = process.argv[2] || 'sancak', lang = process.argv[3] || 'tr', OUT = process.argv[4] || '/tmp/avci_cek';
const PORT = process.env.PORT || 8893, LVL = +(process.env.LVL || 30);
const BOYUT = (process.env.BOYUT || '667x375,880x406,390x844m').split(',');
fs.mkdirSync(OUT, { recursive: true });
const OLC = () => {
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const win = document.querySelector('#win:not([hidden])') || document;
  const rota = [...win.querySelectorAll('.hint')].find(h => /Av rotası|Hunt route|Hunting route|route/i.test(h.textContent) && h.querySelector('[data-a="avciRoute"]'));
  if (!rota) return { rota: null };
  const R = rota.getBoundingClientRect();
  const kes = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const ad = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  // rota kutusunun atası olmayan, kutunun içinde olmayan görünür düğmeler ve kartlar
  const adaylar = [...win.querySelectorAll('button, [data-a], .vs-hero, .vsh, .card, .vs2 .hero, img')].filter(e => vis(e) && !rota.contains(e) && !e.contains(rota));
  const cakisan = []; for (const e of adaylar) { const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; const k = kes(R, b); if (k > 4) cakisan.push(`${ad(e)} «${(e.textContent || e.alt || '').trim().slice(0, 30)}» ${Math.round(k)}px²`); }
  // örtülme: rota dışındaki düğmelerin orta noktasında rota kutusu mu var; rota düğmelerinin ortasında başka öğe mi var
  const ortulu = [];
  for (const e of adaylar.filter(e => e.matches('button, [data-a]'))) { const b = e.getBoundingClientRect(); const t = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2); if (t && rota.contains(t)) ortulu.push(`${ad(e)} «${e.textContent.trim().slice(0, 30)}» ← rota`); }
  for (const e of rota.querySelectorAll('button')) { const b = e.getBoundingClientRect(); const t = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2); if (t && t !== e && !e.contains(t)) ortulu.push(`rota düğmesi «${e.textContent.trim().slice(0, 30)}» ← ${ad(t)}`); }
  const zincir = []; for (let e = rota.parentElement; e && e.id !== 'game' && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e), b = e.getBoundingClientRect(); zincir.push(`${ad(e)} h${Math.round(b.height)} sh${e.scrollHeight} oy:${c.overflowY} d:${c.display} fl:${c.flex}`); }
  const alt = win.querySelector('.vs2-alt')?.getBoundingClientRect(), kart = win.querySelector('.vs2')?.getBoundingClientRect();
  const s = getComputedStyle(rota);
  return { rota: [R.left, R.top, R.width, R.height].map(Math.round), vw: innerWidth, vh: innerHeight, opak: s.backgroundColor, zincir, alt: alt && [alt.left, alt.top, alt.width, alt.height].map(Math.round), kart: kart && [kart.left, kart.top, kart.width, kart.height].map(Math.round), cakisan: [...new Set(cakisan)].slice(0, 20), ortulu: [...new Set(ortulu)].slice(0, 20) };
};
(async () => {
  const b = await chromium.launch(); const sonuc = [];
  for (const boy of BOYUT) {
    const mob = boy.endsWith('m'), [W, H] = boy.replace('m', '').split('x').map(Number);
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, ...(mob ? { hasTouch: true, isMobile: true } : {}) });
    const p = await ctx.newPage(); p.setDefaultTimeout(60000); const err = [];
    p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
    const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
    const C = (fn, arg) => p.evaluate(async ([fn, arg]) => { const C = await import('/js/ui-core.js'); try { const r = await (new Function('C', 'arg', 'return (' + fn + ')(C, arg)'))(C, arg); return r === undefined ? 'ok' : r; } catch (x) { return 'istisna: ' + String(x.message).slice(0, 120); } }, [fn, arg]);
    const kapat = async () => { await C(`async C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } if (document.querySelector('#p28bina')) C.ACT.binaKapat?.(); C.closeWin(true); C.hooks.hud?.(); }`); await p.waitForTimeout(500); };
    await p.addInitScript(en => { try { localStorage.setItem('dd_lang', en ? 'en' : 'tr'); } catch { } }, lang === 'en');
    await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(4000);
    await tk('.ld-go', 90000); await p.waitForTimeout(2000); await tk('.sv-go', 15000); await p.waitForTimeout(1500);
    await p.waitForSelector('[data-o="race"]', { timeout: 120000 });
    await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race); await p.waitForTimeout(1500);
    await p.fill('#olzname', race === 'ocak' ? 'Thrak' : 'Ardanver'); await tk('#olzgo'); await p.waitForTimeout(3000);
    await tk('#tkenter', 60000); await p.waitForTimeout(7000);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^(Geç|Skip)$/.test(b.textContent.trim()))?.click()); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Skip|Yes|OK|Confirm|Yes, skip|Skip tutorial)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
    await kapat(); await p.waitForTimeout(2000);
    await C(`async (C, lvl) => { for (const [t, a] of [['dev.level', { lvl }], ['dev.give'], ['dev.gear'], ['dev.unlock']]) await C.run(t, a || {}); }`, LVL);
    await p.waitForTimeout(1500); await kapat(); await C(`C => C.ACT.hub()`); await p.waitForTimeout(4000); await kapat();
    const r = await C(`async C => { await C.ACT.mode({ m: 'well' }); }`); await p.waitForTimeout(3500);
    const o = await p.evaluate(OLC); const ad = `avci_${race}_${lang}_${W}x${H}${mob ? '_dokunmatik' : ''}`;
    await p.screenshot({ path: `${OUT}/${ad}.jpg`, type: 'jpeg', quality: 70 });
    sonuc.push({ ad, r, ...o, err: err.slice(0, 10) }); console.log(JSON.stringify(sonuc.at(-1)));
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/avci_${race}_${lang}.json`, JSON.stringify(sonuc, null, 1)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
