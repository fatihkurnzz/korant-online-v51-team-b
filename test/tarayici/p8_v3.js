// P8 V3 hedefli yeniden üretme (P9-R için): A2-02 Hurda Ayıkla / Kırık Mızraklar "Göreve git" → Parçala ya da Sat penceresi;
// NEON-V3-03 dar ekranda Çanta ayrıntısı yatay taşmaz; NEON-V3-02 öğretici dokunma engeli × düğmesini örterken × noktasına dokunuş pencereyi kapatır.
// Geliştirici kanıtıdır; bağımsız kabul değildir. Yalnız test kaydı kullanır (yeni karakter).
//   PORT=8765 node test/tarayici/p8_v3.js <sancak|ocak> <cikti.json> [W=667] [H=375]
const { chromium } = require('playwright'); const fs = require('fs');
const [, , halk = 'sancak', out = 'p8_v3.json', W = '667', H = '375'] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--js-flags=--expose-gc'] }); const ctx = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); const err = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) err.push('C: ' + m.text().slice(0, 200)); });
  const URL0 = 'http://localhost:' + (process.env.PORT || 8765) + '/?dev=1', R = { halk, olcu: [+W, +H], adim: {} };
  const ev = (f, a) => p.evaluate(f, a).catch(e => ({ hata: String(e).slice(0, 120) }));
  const baskent = async () => { for (let i = 0; i < 400; i++) { await ev(() => { document.querySelector('.ld-go')?.click(); const sv = document.querySelector('.sv-go'); if (sv?.offsetParent && !sv.disabled) sv.click(); const t = document.querySelector('#tkenter'); if (t?.offsetParent) t.click();
      [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç' && x.offsetParent)?.click(); document.querySelector('.tskip')?.click();
      for (const x of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; }
      document.querySelector('.p26o-x')?.click(); const n = document.querySelector('#olzname'); if (n?.offsetParent && !n.value) { [...document.querySelectorAll('[data-o="race"]')][window.__h === 'ocak' ? 1 : 0]?.click(); n.value = 'Surek'; n.dispatchEvent(new Event('input', { bubbles: true })); setTimeout(() => document.querySelector('#olzgo')?.click(), 600); } });
    if (await ev(() => !!document.documentElement.dataset.hub2d && !!document.querySelector('#hud') && !document.querySelector('#tksel'))) return true; await p.waitForTimeout(500); } return false; };
  const act = (a, d = {}) => ev(([a, d]) => { const h = document.querySelector('#hud'); const x = document.createElement('button'); x.dataset.a = a; Object.assign(x.dataset, d); x.style.cssText = 'position:absolute;left:-99px;width:1px;height:1px'; h.append(x); x.click(); x.remove(); }, [a, d]);
  const kapat = () => ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) (m.querySelector('[data-a="closeModal"], .x') || m).click(); const w = document.querySelector('#win'); if (w && !w.hidden) w.querySelector('[data-a="closeWin"], .wx, .x')?.click(); });
  await p.addInitScript(h => { window.__h = h; }, halk);
  const iz = m => console.error(new Date().toISOString().slice(11, 19), m);
  await p.goto(URL0); 
  R.adim.baskent = await baskent(); iz('başkent ' + R.adim.baskent);
  for (let i = 0; i < 4; i++) { await act('devLevel'); await p.waitForTimeout(400); } await act('devGear'); await p.waitForTimeout(400); await act('devUnlock'); await p.waitForTimeout(800);
  // 1) A2-02: m06 ve m35 dışındaki ana görevler tamam sayılır (yalnız bu test kaydında), sonra her birinin "Göreve git"i
  const MQ = await ev(async () => (await import('/shared/anagorev.js')).MQ.map(n => n.id));
  // kayıt sayfa kapanırken yeniden yazıldığı için değişiklik yeniden yüklemenin başında, oyun kodundan önce uygulanır
  await p.addInitScript(ids => { if (sessionStorage.getItem('p8mq')) return; sessionStorage.setItem('p8mq', '1'); const k = 'dd_local_world_v2', w = JSON.parse(localStorage.getItem(k) || 'null'); if (!w) return;
    for (const r of w.dump?.players || []) { const pl = r.state; if (!pl) continue; pl.lvl = Math.max(pl.lvl, 45); pl.mq = pl.mq || {}; pl.mq.done = Object.fromEntries(ids.filter(x => x !== 'm06' && x !== 'm35').map(x => [x, 1])); } localStorage.setItem(k, JSON.stringify(w)); }, MQ);
  await p.reload(); await baskent(); await p.waitForTimeout(1500);
  R.gorev = {};
  for (const id of ['m06', 'm35']) { await act('mqTrack', { id }); await p.waitForTimeout(1200);
    R.gorev[id] = await ev(() => { const w = document.querySelector('#win'); return w && !w.hidden ? (w.querySelector('header h2, header .wt, .title')?.textContent || w.textContent).trim().slice(0, 40) : null; });
    await kapat(); await p.waitForTimeout(400); }
  R.mqDurum = await ev(() => { const s = localStorage.getItem('dd_local_world_v2') || ''; return { m06: /"m06":1/.test(s), m04: /"m04":1/.test(s) }; });
  R.gorevMetin = await ev(async () => (await import('/shared/anagorev.js')).MQ_BY.m06.desc ?? null);
  R.adim.a2_02 = /Parçala ya da Sat/.test(R.gorev.m06 || '') && /Parçala ya da Sat/.test(R.gorev.m35 || '');
  iz('görev ' + JSON.stringify(R.gorev));
  // 2) NEON-V3-03: Çanta, ilk eşya seçili; ayrıntı bölmesi yatay taşmaz
  await act('bag'); await p.waitForTimeout(1200); await ev(() => document.querySelector('#win .ivcell, #win [data-a="ivSel"], #win .ivgrid > *')?.click()); await p.waitForTimeout(800);
  R.canta = await ev(() => [...document.querySelectorAll('#win .ivinfo, #win .ivbody, #win .ivmeta')].map(e => ({ c: e.className, sw: e.scrollWidth, cw: e.clientWidth })));
  R.adim.neon_v3_03 = Array.isArray(R.canta) && R.canta.length > 0 && R.canta.every(x => x.sw <= x.cw + 1);
  await kapat(); await p.waitForTimeout(400);
  iz('çanta ' + JSON.stringify(R.canta));
  // 3) NEON-V3-02: öğretici katmanının (#tut) dokunma engeli pencerenin × düğmesini örterken × noktasına gerçek dokunuş → pencere kapanır
  await act('quests'); await p.waitForTimeout(1000);
  R.engel = await ev(() => { const x = document.querySelector('#win header [data-a="closeWin"]'), L = document.getElementById('tut'); if (!x || !L) return { x: !!x, tut: !!L };
    const r = x.getBoundingClientRect(); L.hidden = false; const b = document.createElement('div'); b.className = 'tblk p8-test'; b.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483000'; L.appendChild(b);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2; return { cx, cy, ust: document.elementFromPoint(cx, cy)?.className || '' }; });
  if (R.engel?.cx != null) { await p.mouse.click(R.engel.cx, R.engel.cy); await p.waitForTimeout(800); }
  R.engel.kapandi = await ev(() => { const w = document.querySelector('#win'); return !w || w.hidden || w.offsetParent === null; });
  await ev(() => { document.querySelector('#tut .p8-test')?.remove(); const L = document.getElementById('tut'); if (L && !L.children.length) L.hidden = true; });
  R.adim.neon_v3_02 = /tblk/.test(R.engel.ust || '') && R.engel.kapandi === true;
  iz('engel ' + JSON.stringify(R.engel));
  R.err = err; R.adim.hatasiz = err.length === 0; R.ok = Object.values(R.adim).every(Boolean);
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify({ ok: R.ok, adim: R.adim, gorev: R.gorev, err: err.slice(0, 5) })); await b.close(); process.exit(R.ok ? 0 : 1);
})().catch(e => { console.error('BETİK HATASI', e); process.exit(2); });
