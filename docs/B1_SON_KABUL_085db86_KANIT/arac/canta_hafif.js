// B1 son kabul (bagimsiz): Ors 12 kombinasyon, kendi olcum. node ors_olc.js <PORT> <OUTDIR> [race W H lang]
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PORT, OUT, fr, fW, fH, fl] = process.argv;
fs.mkdirSync(OUT, { recursive: true });
async function bir(b, { race, W, H, lang }) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('JS ' + e.message.slice(0, 140)));
  await p.addInitScript(l => { try { localStorage.setItem('dd_lang', l); } catch {} }, lang);
  await p.goto(`http://127.0.0.1:${PORT}/?dev=1` + (lang === 'en' ? '&lang=en' : '')); await p.waitForTimeout(1800);
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(q => document.querySelector(q)?.click(), s); return true; } catch { return false; } };
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(700);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Bd' + race[0] + W); await tk('#olzgo'); await p.waitForTimeout(1800);
  await tk('#tkenter', 12000); await p.waitForTimeout(1400);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^(Geç|Skip)$/.test(b.textContent.trim()))?.click()); await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(700);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Skip|Yes, skip)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(700); }
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (let i = 0; i < 3; i++) await C.ACT.devLevel({}).catch(() => {}); await C.ACT.devGive({}); await C.ACT.devGear({}); await C.ACT.bag({}); });
  await p.waitForTimeout(900);
  const pick = await p.evaluate(() => { const c = document.querySelector('#win .ivbag [data-id], #win .ivg [data-id]'); if (c) { c.click(); return c.dataset.id; } return null; });
  await p.waitForTimeout(700);
  const olc = await p.evaluate(() => {
    const rot = document.documentElement.classList.contains('rot'); const vw = innerWidth, vh = innerHeight;
    const lg = e => { const r = e.getBoundingClientRect(); return { w: +(rot ? r.height : r.width).toFixed(1), h: +(rot ? r.width : r.height).toFixed(1) }; };
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const inVp = e => { const r = e.getBoundingClientRect(); return r.left >= -0.5 && r.top >= -0.5 && r.right <= vw + 0.5 && r.bottom <= vh + 0.5; };
    const hit = e => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return !!h && (h === e || e.contains(h)); };
    const acts = [...document.querySelectorAll('#win .ivacts button, #win .ivacts .btn, #win [data-a="kxEquip"]')].filter(vis).map(e => ({ t: e.textContent.trim().slice(0, 14), ...lg(e), inVp: inVp(e), tik: hit(e) }));
    const x = document.querySelector('#win header .x'); const info = document.querySelector('#win .ivinfo'); const serit = document.querySelector('.p33-serit');
    const ov = (a, b) => { if (!a || !b) return null; const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); return +(Math.max(0, Math.min(A.right, B.right) - Math.max(A.left, B.left)) * Math.max(0, Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top))).toFixed(1); };
    return { rot, acts, x: x && { ...lg(x), inVp: inVp(x) }, infoVisible: info ? vis(info) && inVp(info) : null, infoSeritKesisim: ov(info, serit), seritVar: !!serit };
  });
  const png = `${OUT}/canta_${race}_${W}_${lang}.png`; await p.screenshot({ path: png });
  const ok = olc.x && olc.x.w >= 44 && olc.x.h >= 44 && olc.x.inVp && olc.acts.length > 0 && olc.acts.every(a => a.w >= 44 && a.h >= 44 && a.inVp && a.tik) && !(olc.infoSeritKesisim > 0) && errs.length === 0;
  const res = { race, W, H, lang, ok, pick, olc, errs };
  fs.writeFileSync(`${OUT}/canta_${race}_${W}_${lang}.json`, JSON.stringify(res, null, 1));
  console.log(`${ok ? 'OK  ' : 'FAIL'} canta ${race} ${W}x${H} ${lang} pick=${pick} x=${olc.x && olc.x.w + 'x' + olc.x.h} acts=${olc.acts.map(a => a.t + ':' + a.w + 'x' + a.h + (a.inVp ? '' : '!vp') + (a.tik ? '' : '!tik')).join(',')} infoSerit=${olc.infoSeritKesisim} info=${olc.infoVisible}`);
  await ctx.close(); return res;
}
(async () => { const b = await chromium.launch(); for (const c of [['sancak', 880, 406, 'tr'], ['ocak', 667, 375, 'en'], ['sancak', 412, 915, 'tr']]) await bir(b, { race: c[0], W: c[1], H: c[2], lang: c[3] }); await b.close(); })();
