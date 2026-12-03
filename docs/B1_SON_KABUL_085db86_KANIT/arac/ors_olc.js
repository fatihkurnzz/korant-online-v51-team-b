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
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (let i = 0; i < 3; i++) await C.ACT.devLevel({}).catch(() => {}); await C.ACT.devGive({}); await C.ACT.devGear({}); await C.ACT.anvil({}); });
  await p.waitForTimeout(900);
  // eslik: bir esya secili degilse listeden dokun
  const sel0 = await p.evaluate(() => ({ abtnDis: document.querySelector('#anv [data-a="upgrade"]')?.disabled, tgt: !!document.querySelector('#anv .ors-tgt .ivc, #anv .ors-tgt img'), line: document.querySelector('#anv .ors-line')?.textContent.trim() }));
  const olc = await p.evaluate(() => {
    const rot = document.documentElement.classList.contains('rot');
    const vw = innerWidth, vh = innerHeight;
    const anv = document.querySelector('#win #anv'), panel = document.querySelector('#win .ors-l');
    const rr = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    // olcek: viewport/mantiksal. mantiksal boyut = rot ? (h,w) : (w,h)
    const sc = e => { const r = e.getBoundingClientRect(); const ow = e.offsetWidth || 1, oh = e.offsetHeight || 1; return rot ? r.height / ow : r.width / ow; };
    // mantiksal boyut
    const lg = e => { const r = e.getBoundingClientRect(); return { w: rot ? r.height : r.width, h: rot ? r.width : r.height }; };
    // kirpan atalar (overflow != visible), viewport rect (padding box merkez-tabanli)
    const kirpanlar = e => { const o = []; for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') o.push(a); } return o; };
    const pad = a => { const r = a.getBoundingClientRect(); const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; const k = rot ? r.height / (a.offsetWidth || 1) : r.width / (a.offsetWidth || 1); const cw = a.clientWidth * k, ch = a.clientHeight * k; const hw = rot ? ch / 2 : cw / 2, hh = rot ? cw / 2 : ch / 2; return { l: cx - hw, r: cx + hw, t: cy - hh, b: cy + hh }; };
    // mantiksal eksen esleme: rot ise (CSS yatay = viewport dikey)
    const tasma = (r, c) => { const L = Math.max(0, c.l - r.l), R = Math.max(0, r.r - c.r), T = Math.max(0, c.t - r.t), B = Math.max(0, r.b - c.b); return rot ? { yatay: Math.max(T, B), dikey: Math.max(L, R) } : { yatay: Math.max(L, R), dikey: Math.max(T, B) }; };
    const olcEl = (e, ad) => {
      const r = rr(e), o = { ad, t: (e.textContent || '').trim().slice(0, 24), cls: (e.className || '').toString().slice(0, 30), w: +lg(e).w.toFixed(1), h: +lg(e).h.toFixed(1), fs: parseFloat(getComputedStyle(e).fontSize) * sc(e) };
      o.fs = +parseFloat(getComputedStyle(e).fontSize).toFixed(2);
      let my = 0, mx = 0, kim = '';
      for (const a of kirpanlar(e)) { const t = tasma(r, pad(a)); if (t.dikey > my) { my = t.dikey; kim = a.className || a.id || a.tagName; } if (t.yatay > mx) { mx = t.yatay; kim = a.className || a.id || a.tagName; } }
      const vt = tasma(r, { l: 0, t: 0, r: vw, b: vh });
      o.kirpDikey = +my.toFixed(1); o.kirpYatay = +mx.toFixed(1); o.kirpAta = kim; o.vpDikey = +vt.dikey.toFixed(1); o.vpYatay = +vt.yatay.toFixed(1);
      const cx = (r.l + r.r) / 2, cy = (r.t + r.b) / 2; const hit = document.elementFromPoint(cx, cy);
      o.tiklanabilir = !!hit && (hit === e || e.contains(hit)); o.hit = hit ? (hit.className || hit.tagName).toString().slice(0, 30) : null;
      { const rg = document.createRange(); rg.selectNodeContents(e); const q = rg.getBoundingClientRect(); const er = e.getBoundingClientRect(); const dx = Math.max(0, er.left - q.left, q.right - er.right), dy = Math.max(0, er.top - q.top, q.bottom - er.bottom); o.icerikTasma = +Math.max(dx, dy).toFixed(1); o.metinKesik = o.icerikTasma > 0.6 && !!(e.textContent||'').trim(); o.sw = [e.scrollWidth, e.clientWidth, e.scrollHeight, e.clientHeight]; }
      return o;
    };
    const btns = [...anv.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0 && !e.closest('.ors-r'));
    const txt = [...anv.querySelectorAll('.ors-line, .ors-cost, .arisk, .ares, .ors-top, .ors-tgt, .ors-prv, .ors-grid')].filter(e => e.getBoundingClientRect().width > 0);
    const B = btns.map(e => olcEl(e, 'btn')), T = txt.map(e => olcEl(e, 'txt'));
    const inter = [];
    for (const t of txt.filter(e => /ors-line|ors-cost|arisk|ares/.test(e.className))) for (const b of btns) { const a = t.getBoundingClientRect(), c = b.getBoundingClientRect(); const al = Math.max(0, Math.min(a.right, c.right) - Math.max(a.left, c.left)) * Math.max(0, Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top)); if (al > 0) inter.push({ t: t.className, b: b.textContent.trim().slice(0, 12), alan: +al.toFixed(1) }); }
    const pc = getComputedStyle(panel);
    // header kapat dugmesi
    const hx = document.querySelector('#win header .x'); 
    return { rot, vw, vh, panel: { scrollTop: panel.scrollTop, scrollHeight: panel.scrollHeight, clientHeight: panel.clientHeight, scrollWidth: panel.scrollWidth, clientWidth: panel.clientWidth, overflowY: pc.overflowY, kaydirmaGerekli: panel.scrollHeight > panel.clientHeight + 1 || panel.scrollWidth > panel.clientWidth + 1 }, btns: B, txt: T, inter, kapat: hx ? olcEl(hx, 'x') : null, btnSayisi: btns.length };
  });
  const png = `${OUT}/ors_${race}_${W}_${lang}.png`; await p.screenshot({ path: png });
  const B = olc.btns, ok = olc.panel.scrollTop === 0 && !olc.panel.kaydirmaGerekli && B.length >= 3 &&
    B.every(x => x.w >= 44 && x.h >= 44 && x.kirpDikey <= 0.5 && x.kirpYatay <= 0.5 && x.vpDikey <= 0.5 && x.vpYatay <= 0.5 && x.tiklanabilir && !x.metinKesik) &&
    olc.txt.filter(x => /ors-line|ors-cost|arisk|ares/.test(x.cls)).every(x => x.kirpDikey <= 0.5 && x.kirpYatay <= 0.5 && x.vpDikey <= 0.5 && x.vpYatay <= 0.5) && olc.inter.length === 0 && errs.length === 0;
  const res = { race, W, H, lang, ok, sel0, olc, errs };
  fs.writeFileSync(`${OUT}/ors_${race}_${W}_${lang}.json`, JSON.stringify(res, null, 1));
  const mx = k => Math.max(0, ...B.map(x => x[k]));
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${race} ${W}x${H} ${lang} rot=${olc.rot} btn=${B.length} scrollH=${olc.panel.scrollHeight}/${olc.panel.clientHeight} kaydirma=${olc.panel.kaydirmaGerekli} kirpD=${mx('kirpDikey')} kirpY=${mx('kirpYatay')} vpD=${mx('vpDikey')} vpY=${mx('vpYatay')} minW=${Math.min(...B.map(x=>x.w))} minH=${Math.min(...B.map(x=>x.h))} inter=${olc.inter.length} tik=${B.every(x=>x.tiklanabilir)} sel=${JSON.stringify(sel0.abtnDis)} err=${errs.length}`);
  await ctx.close(); return res;
}
(async () => {
  const b = await chromium.launch(); const out = [];
  const cases = fr ? [{ race: fr, W: +fW, H: +fH, lang: fl }] : [];
  if (!fr) for (const race of ['sancak', 'ocak']) for (const [W, H] of [[880, 406], [667, 375], [412, 915]]) for (const lang of ['tr', 'en']) cases.push({ race, W, H, lang });
  for (const c of cases) out.push(await bir(b, c));
  await b.close();
  if (!fr) { fs.writeFileSync(`${OUT}/ozet.json`, JSON.stringify({ gecen: out.filter(x => x.ok).length, toplam: out.length, ok: out.map(x => [x.race, x.W, x.lang, x.ok]) }, null, 1)); console.log('TOPLAM', out.filter(x => x.ok).length + '/' + out.length); }
})();
