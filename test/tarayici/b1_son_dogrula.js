// B1 zorunlu son düzeltmeler ek canlı doğrulama:
// 1) Y3: #win Çanta açıkken Başarım şeridi (.p33-serit.pencere-altta) başlıkla 0 kesişim (880×406, 667×375, 412×915)
// 2) O1: EN dilinde Çanta ("List on Market", "Pazara koy" yok) + Örs yükseltme metninde Türkçe "'ya/'te/'e/'a" eki yok
// Kullanım: NODE_PATH=... node test/tarayici/b1_son_dogrula.js [port]
const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const path = require('path');

const OUT = process.env.OUT || 'docs/B1_FINAL_KANIT/ek';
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

const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

async function runCase(browser, port, { race, W, H, lang }) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 140)));
  await p.addInitScript(l => { try { localStorage.setItem('dd_lang', l); } catch {} }, lang);
  await p.goto(`http://localhost:${port}/?dev=1` + (lang === 'en' ? '&lang=en' : ''));
  await p.waitForTimeout(2000);
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(q => document.querySelector(q)?.click(), s); return true; } catch { return false; } };
  await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(800);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'B1' + race[0] + W); await tk('#olzgo'); await p.waitForTimeout(2000);
  await tk('#tkenter', 12000); await p.waitForTimeout(1500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^(Geç|Skip)$/.test(b.textContent.trim()))?.click());
  await p.waitForTimeout(1000);
  await p.evaluate(() => document.querySelector('.tskip')?.click());
  await p.waitForTimeout(800);
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => {
      for (const b of document.querySelectorAll('button')) {
        if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Skip|Yes, skip)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; }
      }
      document.querySelector('.p26o-x')?.click();
    });
    await p.waitForTimeout(800);
  }
  await p.evaluate(async () => {
    const C = await import('/js/ui-core.js');
    for (let i = 0; i < 3; i++) await C.ACT.devLevel({}).catch(() => {});
    await C.ACT.devGive({});
    await C.ACT.devGear({});
  });
  await p.waitForTimeout(500);

  // Çanta aç ve açıkken gerçek başarım bildirimi tetikle (state notif.list -> p33-canli.js serit)
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.bag({}); });
  await p.waitForTimeout(800);
  const bagBtns = await p.$$eval('#win .ivacts .btn', bs => bs.map(b => b.textContent.trim()));
  const pazarTrKaldi = bagBtns.some(t => /Pazara koy/i.test(t));

  // #win açıkken gerçek seviye şeridi ölçümü (devLevel 150ms sonra serit() tetikler; bag() hemen açılır)
  await p.evaluate(async () => {
    const C = await import('/js/ui-core.js');
    await C.ACT.devLevel({});
    await C.ACT.bag({});
  });
  await p.waitForTimeout(450);
  const seritOlcum = await p.evaluate(() => {
    const s = document.querySelector('.p33-serit');
    const hdr = document.querySelector('#win header');
    const win = document.querySelector('#win');
    if (!s || !hdr) return { found: !!s, hdrFound: !!hdr, winHidden: win?.hidden };
    const sr = s.getBoundingClientRect(), hr = hdr.getBoundingClientRect();
    const k = Math.max(0, Math.min(sr.right, hr.right) - Math.max(sr.left, hr.left)) * Math.max(0, Math.min(sr.bottom, hr.bottom) - Math.max(sr.top, hr.top));
    return { found: true, hdrFound: true, winHidden: win?.hidden, cls: s.className, headerKesisim: Math.round(k), sr: { l: Math.round(sr.left), t: Math.round(sr.top), r: Math.round(sr.right), b: Math.round(sr.bottom) }, hr: { l: Math.round(hr.left), t: Math.round(hr.top), r: Math.round(hr.right), b: Math.round(hr.bottom) } };
  });
  await p.screenshot({ path: `${OUT}/canta_serit_${race}_${W}_${lang}.png` });

  let orsEnCheck = null;
  if (lang === 'en') {
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.anvil({}); });
    await p.waitForTimeout(800);
    const btn = await p.$('#win #anv .abtn:not([disabled])');
    if (btn) {
      await btn.tap({ timeout: 4000 });
      await p.waitForTimeout(2800);
    }
    orsEnCheck = await p.evaluate(() => {
      const metin = document.querySelector('#win #anv')?.textContent || '';
      const toast = document.querySelector('#toast')?.textContent || '';
      const trEkVar = /\+\d+'(?:ya|ye|te|ta|e|a)\b/i.test(metin + ' ' + toast);
      return { ok: !trEkVar && (toast.length > 0 || metin.length > 0), trEkVar, toast: toast.slice(0, 140), anvSample: metin.replace(/\s+/g, ' ').slice(0, 220) };
    });
    await p.screenshot({ path: `${OUT}/ors_en_${race}_${W}.png` });
  }

  await ctx.close();
  const ok = seritOlcum.found && seritOlcum.hdrFound && !seritOlcum.winHidden && seritOlcum.headerKesisim === 0 && (lang !== 'en' || (!pazarTrKaldi && orsEnCheck?.ok)) && errs.length === 0;
  return { race, W, H, lang, ok, bagBtns, pazarTrKaldi, seritOlcum, orsEnCheck, errs };
}

(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const browser = await chromium.launch();
  const cases = [
    { race: 'sancak', W: 880, H: 406, lang: 'tr' },
    { race: 'sancak', W: 667, H: 375, lang: 'tr' },
    { race: 'ocak', W: 412, H: 915, lang: 'tr' },
    { race: 'ocak', W: 880, H: 406, lang: 'en' }
  ];
  const results = [];
  for (const c of cases) results.push(await runCase(browser, port, c));
  await browser.close();
  srv.close();
  const allOk = results.every(r => r.ok);
  const out = { allOk, results };
  fs.writeFileSync(`${OUT}/b1_son_dogrula.json`, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
  process.exit(allOk ? 0 : 1);
})();
