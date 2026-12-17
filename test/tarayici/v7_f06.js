// V7 F06 yerel ürün denetimi (tek karakter, yerel kip): oturum sürekliliği (yeniden yükleme), sekme gizlenince kayıt, uzun kullanımda bellek,
// Kristal Nöbeti / Klan (Hisar) / bildirim pencereleri, Yashka diyaloğunda dokunma hedefi. Ölçümdür; bağımsız kabul değildir.
//   PORT=8765 node test/tarayici/v7_f06.js <sancak|ocak> <cikti.json> [W=880] [H=406]
const { chromium } = require('playwright'); const fs = require('fs');
const [, , halk = 'sancak', out = 'v7_f06.json', W = '880', H = '406'] = process.argv;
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
  const dunya = () => ev(() => { const s = localStorage.getItem('dd_local_world_v2') || ''; const al = k => { const m = s.match(new RegExp('"' + k + '":(-?\\d+)')); return m ? +m[1] : null; }; return { boy: s.length, lvl: al('lvl'), akce: al('akce'), xp: al('xp') }; });
  const yigin = async () => { await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(300); await cdp.send('HeapProfiler.collectGarbage'); return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize / 1e5) / 10; };
  await p.addInitScript(h => { window.__h = h; }, halk);
  const iz = m => console.error(new Date().toISOString().slice(11, 19), m);
  await p.goto(URL0); R.adim.baskent = await baskent(); iz('başkent ' + R.adim.baskent);
  if (process.env.CEKIM) { await p.screenshot({ path: process.env.CEKIM }); iz(JSON.stringify(await ev(() => ({ hub2d: document.documentElement.dataset.hub2d || null, tksel: !!document.querySelector('#tksel'), olz: !!document.querySelector('#olzname')?.offsetParent, dugme: [...document.querySelectorAll('button')].filter(x => x.offsetParent).map(x => x.textContent.trim().slice(0, 18)).slice(0, 12) })))); } await p.waitForTimeout(3000); await kapat();
  // ilerleme: deneme araçlarıyla seviye ve kaynak (yalnız bu test kaydı)
  for (let i = 0; i < 8; i++) { await act('devLevel'); await p.waitForTimeout(500); } await act('devGive'); await p.waitForTimeout(400); await act('devGear'); await p.waitForTimeout(400); await act('devUnlock'); await p.waitForTimeout(800);
  // 1) sekme gizlenince kayıt: gizleme olayından hemen sonra depodaki kayıt son durumu taşır
  await ev(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  R.gizle = await dunya(); await ev(() => { delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
  R.adim.gizle_kayit = R.gizle.lvl >= 40 && R.gizle.akce > 0;
  iz('gizle ' + JSON.stringify(R.gizle));
  // 2) pencereler: Nöbet, Klan (Hisar), bildirimler, takvim
  R.pencere = {};
  for (const [ad, a, d] of [['nobet', 'nobet'], ['klan', 'clan'], ['hisar', 'building', { id: 'k_hisar' }], ['bildirim', 'notifs'], ['takvim', 'calendar'], ['gorev', 'quests']]) { await act(a, d || {}); await p.waitForTimeout(1500);
    R.pencere[ad] = await ev(() => { const w = document.querySelector('#win'), m = document.querySelector('#modal'), t = document.querySelector('.toast, #toast'); const g = e => e && !e.hidden && e.offsetParent !== null;
      return { win: g(w) ? (w.dataset.scr || '') + ' | ' + (w.querySelector('.wt, .title, h2')?.textContent || '').trim().slice(0, 40) : null, modal: g(m) ? m.textContent.trim().slice(0, 80) : null, toast: t?.textContent?.trim().slice(0, 80) || null, dugme: g(w) ? [...w.querySelectorAll('[data-a]')].filter(x => x.offsetParent).map(x => x.dataset.a).filter((x, i, A) => A.indexOf(x) === i).slice(0, 14) : [] }; });
    await kapat(); await p.waitForTimeout(500); await kapat(); }
  iz('pencereler');
  // 3) Yashka diyaloğu: ilerletme hedefi ≥ 44 px ve dokununca metin ilerler
  await act('yashka'); await p.waitForTimeout(1500);
  R.yashka = await ev(() => { const s = document.querySelector('#modal .dlg-serit[data-a="dlgNext"]'), t = document.querySelector('#modal .dlg-txt'); if (!s) return null; const r = s.getBoundingClientRect(); const once = t.textContent; s.click(); return { w: Math.round(r.width), h: Math.round(r.height), ilerledi: t.textContent !== once, metinHedef: t.hasAttribute('data-a') }; });
  await kapat(); await p.waitForTimeout(400); await kapat();
  iz('yashka ' + JSON.stringify(R.yashka));
  // 4) uzun kullanım: 3 tur × 18 pencere aç/kapat; turlar arası JS yığını (zorla çöp toplama sonrası)
  const TUR = ['bag', 'karakter', 'quests', 'shop', 'mail', 'settings', 'rank', 'friends', 'notifs', 'calendar', 'codex', 'rehber', 'achs', 'titles', 'premium', 'profile', 'nobet', 'clan']; R.yigin_mb = [await yigin()];
  for (let t = 0; t < 3; t++) { for (const a of TUR) { await act(a); await p.waitForTimeout(350); await kapat(); await p.waitForTimeout(120); await kapat(); } R.yigin_mb.push(await yigin()); }
  R.dom = await ev(() => document.querySelectorAll('*').length);
  iz('yığın ' + R.yigin_mb);
  // 5) oturum sürekliliği: yeniden yükle → aynı karakter, aynı seviye/akçe
  const once = await dunya(); await p.reload(); R.adim.yeniden = await baskent(); await p.waitForTimeout(2500); const sonra = await dunya();
  R.sureklilik = { once, sonra }; R.adim.sureklilik = once.lvl === sonra.lvl && once.akce === sonra.akce && sonra.lvl >= 40;
  R.err = err; const y = R.yigin_mb;
  R.adim.yashka = !!R.yashka && R.yashka.h >= 44 && R.yashka.w >= 44 && R.yashka.ilerledi && !R.yashka.metinHedef;
  R.adim.pencere = !!R.pencere.nobet.win && !!R.pencere.bildirim.win && !!R.pencere.gorev.win && !!(R.pencere.klan.win || R.pencere.klan.modal || R.pencere.klan.toast);
  R.adim.bellek = y[3] - y[1] < Math.max(8, y[1] * 0.15); // 2. ve 3. tur aynı pencereleri yeniden açar: kalıcı büyüme ilk turdaki tembel yüklemeden ayrı ölçülür
  R.adim.hatasiz = err.length === 0; R.ok = Object.values(R.adim).every(Boolean);
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify({ ok: R.ok, adim: R.adim, yigin_mb: y, yashka: R.yashka, err: err.slice(0, 5) })); await b.close(); process.exit(R.ok ? 0 : 1);
})().catch(e => { console.error('BETİK HATASI', e); process.exit(2); });
