// B1 Son Kapanış — Y1 Örs 12 kombinasyon (2 halk × 3 ekran × TR/EN) doğrulaması:
// - Kaydırma gerektirmeden (scrollTop=0) yatay ve dikey kırpılma = 0 (412×915 90° döndürülmüş eksen doğru hesaplanır)
// - Tüm .ors-btns ve button.ors-c hedefleri ≥44×44 CSS px
// - .ors-line / .ors-cost / .arisk ↔ .ors-btns 2D çakışması = 0 px²
// - Gerçek dokunma (tap) ile Onayla/Confirm çalışır
// Kullanım: NODE_PATH=/home/antigravity/b0_tools/node_modules node test/tarayici/b1_ors_12.js
const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const path = require('path');

const OUT = process.env.OUT || 'docs/B1_FINAL_KANIT/ors_12';
fs.mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'audio/mp4', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const rootDir = path.resolve('oyun-son');
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent((req.url || '/').split('?')[0]);
  let fp = path.join(rootDir, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

async function runOne(browser, port, { race, W, H, lang }) {
  const DIK = H > W;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('JS: ' + e.message.slice(0, 140)));
  await p.addInitScript(l => { try { localStorage.setItem('dd_lang', l); } catch {} }, lang);
  await p.goto(`http://localhost:${port}/?dev=1` + (lang === 'en' ? '&lang=en' : ''));
  await p.waitForTimeout(1800);
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(q => document.querySelector(q)?.click(), s); return true; } catch { return false; } };
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(700);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Ors' + race[0] + W); await tk('#olzgo'); await p.waitForTimeout(1800);
  await tk('#tkenter', 12000); await p.waitForTimeout(1400);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^(Geç|Skip)$/.test(b.textContent.trim()))?.click());
  await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelector('.tskip')?.click());
  await p.waitForTimeout(700);
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => {
      for (const b of document.querySelectorAll('button')) {
        if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Skip|Yes, skip)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; }
      }
      document.querySelector('.p26o-x')?.click();
    });
    await p.waitForTimeout(700);
  }
  await p.evaluate(async () => {
    const C = await import('/js/ui-core.js');
    for (let i = 0; i < 3; i++) await C.ACT.devLevel({}).catch(() => {});
    await C.ACT.devGive({});
    await C.ACT.devGear({});
    await C.ACT.anvil({});
  });
  await p.waitForTimeout(900);

  const olcum = await p.evaluate(([DIK, W, H]) => {
    const panel = document.querySelector('#win .ors-l');
    const btns = [...document.querySelectorAll('#win #anv .ors-btns button')];
    const cells = [...document.querySelectorAll('#win #anv button.ors-c')];
    const texts = ['.ors-line', '.ors-cost', '.arisk'].map(s => ({ sel: s, el: document.querySelector('#win #anv ' + s) })).filter(x => x.el);
    if (!panel || btns.length < 3 || cells.length < 2 || texts.length < 3) {
      return { found: false, panel: !!panel, btns: btns.length, cells: cells.length, texts: texts.length };
    }
    const pr = panel.getBoundingClientRect();
    const cs = getComputedStyle(panel);
    // Panelin iç görünür kutusu (border çıkarılır; overflow-y:auto içerik kırpma sınırı padding box'tır)
    const bt = parseFloat(cs.borderTopWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0;
    const bl = parseFloat(cs.borderLeftWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0;
    // 412×915'te #app 90° CW döndüğü için:
    // CSS top -> viewport right, CSS bottom -> viewport left, CSS left -> viewport top, CSS right -> viewport bottom
    const pInner = DIK
      ? { top: pr.top + bl, bottom: pr.bottom - br, left: pr.left + bb, right: pr.right - bt }
      : { top: pr.top + bt, bottom: pr.bottom - bb, left: pr.left + bl, right: pr.right - br };

    const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

    const btnRes = btns.map(b => {
      const r = b.getBoundingClientRect();
      const logW = +(DIK ? r.height : r.width).toFixed(1);
      const logH = +(DIK ? r.width : r.height).toFixed(1);
      // Dikey kırpılma (mantıksal üst/alt panel içi) ve yatay kırpılma (mantıksal sol/sağ panel içi)
      const dikeyTasma = DIK
        ? +Math.max(0, pInner.left - r.left, r.right - pInner.right).toFixed(1)
        : +Math.max(0, pInner.top - r.top, r.bottom - pInner.bottom).toFixed(1);
      const yatayTasma = DIK
        ? +Math.max(0, pInner.top - r.top, r.bottom - pInner.bottom).toFixed(1)
        : +Math.max(0, pInner.left - r.left, r.right - pInner.right).toFixed(1);
      const vpDisi = r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5;
      return { t: b.textContent.trim(), w: logW, h: logH, dikeyTasma, yatayTasma, vpDisi, disabled: !!b.disabled };
    });

    const cellRes = cells.map(c => {
      const r = c.getBoundingClientRect();
      return { w: +(DIK ? r.height : r.width).toFixed(1), h: +(DIK ? r.width : r.height).toFixed(1) };
    });

    const metinCakisma = [];
    for (const tx of texts) {
      const tr = tx.el.getBoundingClientRect();
      let maxA = 0;
      for (const b of btns) maxA = Math.max(maxA, area(tr, b.getBoundingClientRect()));
      metinCakisma.push({ sel: tx.sel, maxAlan: Math.round(maxA) });
    }

    return {
      found: true,
      scrollTop: panel.scrollTop,
      scrollH: panel.scrollHeight,
      clientH: panel.clientHeight,
      kaydirmaGerekli: panel.scrollHeight > panel.clientHeight + 1,
      btnRes,
      cellRes,
      metinCakisma
    };
  }, [DIK, W, H]);

  await p.screenshot({ path: `${OUT}/ors_${race}_${W}_${lang}.png` });

  // Gerçek dokunma (kaydırma yapmadan doğrudan Onayla/Confirm tap)
  let tapOk = false, tapErr = null;
  const abtn = await p.$('#win #anv .ors-btns > .btn.abtn:not([disabled])');
  if (abtn) {
    try {
      const onceAkce = await p.evaluate(async () => (await import('/js/api.js')).S.akce);
      await abtn.tap({ timeout: 4000 });
      await p.waitForTimeout(2700);
      const sonraAkce = await p.evaluate(async () => (await import('/js/api.js')).S.akce);
      tapOk = sonraAkce !== onceAkce;
    } catch (e) { tapErr = e.message.slice(0, 120); }
  }

  await ctx.close();
  const ok = !!(
    olcum.found &&
    olcum.scrollTop === 0 &&
    !olcum.kaydirmaGerekli &&
    olcum.btnRes.every(b => b.w >= 44 && b.h >= 44 && b.dikeyTasma === 0 && b.yatayTasma === 0 && !b.vpDisi) &&
    olcum.cellRes.every(c => c.w >= 44 && c.h >= 44) &&
    olcum.metinCakisma.every(m => m.maxAlan === 0) &&
    tapOk &&
    errs.length === 0
  );
  const res = { race, W, H, lang, ok, tapOk, tapErr, olcum, errs };
  fs.writeFileSync(`${OUT}/ors_${race}_${W}_${lang}.json`, JSON.stringify(res, null, 2));
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${race} ${W}x${H} ${lang} | kaydirma=${olcum.kaydirmaGerekli} scrollH=${olcum.scrollH}/${olcum.clientH} maxDikey=${Math.max(...(olcum.btnRes||[]).map(b=>b.dikeyTasma))} maxYatay=${Math.max(...(olcum.btnRes||[]).map(b=>b.yatayTasma))} tap=${tapOk}`);
  return res;
}

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const browser = await chromium.launch();
  const cases = [];
  for (const race of ['sancak', 'ocak'])
    for (const [W, H] of [[880, 406], [667, 375], [412, 915]])
      for (const lang of ['tr', 'en'])
        cases.push({ race, W, H, lang });

  const results = [];
  for (const c of cases) results.push(await runOne(browser, port, c));
  await browser.close();
  srv.close();
  const allOk = results.every(r => r.ok);
  fs.writeFileSync(`${OUT}/ozet_12.json`, JSON.stringify({ allOk, gecen: results.filter(r => r.ok).length, toplam: results.length, results }, null, 2));
  console.log(`TOPLAM: ${results.filter(r => r.ok).length}/${results.length} allOk=${allOk}`);
  process.exit(allOk ? 0 : 1);
})();
