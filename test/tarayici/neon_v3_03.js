// NEON-V3-03 doğal akış: yeni karakter, öğretici AÇIK, öğreticinin hedeflerine dokunarak ilerle (kayıt değiştirilmez).
// Her durum değişiminde ölçüm: VS hazırlığında baloncuk ↔ Oto/Sv. çakışması, savaşta Otomatik yazısı kırpılması,
// isimlik (#overlay .hud) çakışmaları, dalga; 4/13 Sefer ✕ dokunuşu. Çıktı JSON + ekran görüntüleri.
// Kullanım: node test/tarayici/neon_v3_03.js [port] [sancak|ocak] [W] [H] [çıktı öneki] [dd_gfx]  (GECIS=1: 1-2 savaşında Yüksek→Orta)
// Çıkış kodu 0 = GECTI, 1 = KALDI. Geliştirici kanıtıdır.
const { chromium } = require('playwright');
const [, , port = process.env.PORT || '8765', race = 'sancak', W = '667', H = '375', out = 'neon_v3_03', gfx = ''] = process.argv;
const iz = m => process.stderr.write(new Date().toISOString().slice(11, 19) + ' ' + m + '\n');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage(); const err = []; const R = { race, W, H, gfx, olcum: [], adimlar: [], err };
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 300)));
  const api = []; p.on('request', r => { const u = new URL(r.url()); if (/^(data|blob):$/.test(u.protocol)) return; if (u.pathname.startsWith('/api') || !/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) api.push(u.host + u.pathname); }); // yerel kip koruması (14.12 kararı)
  await p.addInitScript(() => { try { if (!localStorage.getItem('dd_oto')) localStorage.setItem('dd_oto', '1'); } catch {} });
  if (gfx) await p.addInitScript(g => { try { localStorage.setItem('dd_gfx', g); } catch {} }, gfx);
  await p.goto(`http://localhost:${port}/`);
  const ev = (f, a) => p.evaluate(f, a);
  const bekleSec = async (s, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(s => !!document.querySelector(s), s)) return true; await p.waitForTimeout(300); } return false; };
  await bekleSec('.ld-go, .sv-go'); await ev(() => document.querySelector('.ld-go, .sv-go').click());
  await bekleSec('[data-o="race"]'); await ev(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.waitForTimeout(400); await p.fill('#olzname', 'Dogal' + (race === 'ocak' ? 'O' : 'S')); await ev(() => document.querySelector('#olzgo').click());
  await bekleSec('#tkenter, #hud'); await ev(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(1500);
  await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click());
  iz('oluşturuldu');
  const olc = () => ev(() => {
    const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
    const r = e => { const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; };
    const kes = (a, c) => Math.max(0, Math.min(a[0] + a[2], c[0] + c[2]) - Math.max(a[0], c[0])) * Math.max(0, Math.min(a[1] + a[3], c[1] + c[3]) - Math.max(a[1], c[1]));
    const L = document.getElementById('tut'); const bub = L && !L.hidden ? L.querySelector('.tbub') : null;
    const adim = vis(bub) ? (bub.innerText.match(/Adım\s*(\d+)\s*\/\s*(\d+)/) || [])[1] || '?' : null;
    const o = { adim, bubTxt: vis(bub) ? bub.innerText.replace(/\s+/g, ' ').slice(0, 90) : null, bub: vis(bub) ? r(bub) : null };
    const inB = !document.getElementById('battleUI').hidden; o.savas = inB;
    const vs = document.querySelector('#win .vs2, #win .stage-brief'); o.vs = !!(vs && vis(vs));
    if (o.vs) {
      const oto = [...document.querySelectorAll('#win [data-a="vsAuto"]')].find(vis);
      const sv = [...document.querySelectorAll('#win *')].find(e => vis(e) && e.children.length === 0 && /^Sv\.?\s*\d+/.test(e.textContent.trim()));
      o.oto = oto ? { r: r(oto), txt: oto.textContent.trim(), kirp: oto.scrollWidth > oto.clientWidth + 1 } : null;
      o.sv = sv ? { r: r(sv), txt: sv.textContent.trim() } : null;
      if (o.bub) { o.bubOto = o.oto ? kes(o.bub, o.oto.r) : 0; o.bubSv = o.sv ? kes(o.bub, o.sv.r) : 0; }
      const ust = oto ? document.elementFromPoint(oto.getBoundingClientRect().left + oto.offsetWidth / 2, oto.getBoundingClientRect().top + oto.offsetHeight / 2) : null;
      o.otoUst = ust ? (ust.closest('#tut') ? 'tut:' + ust.className : ust === oto || oto.contains(ust) ? 'oto' : ust.tagName + '.' + ust.className) : null;
    }
    if (inB) {
      const ba = document.getElementById('bauto');
      o.bauto = vis(ba) ? { r: r(ba), txt: ba.textContent.trim(), kirp: ba.scrollWidth > ba.clientWidth + 1, fs: getComputedStyle(ba).fontSize } : null;
      const w = document.getElementById('bwave'); o.dalga = vis(w) ? w.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) : null;
      const huds = [...document.querySelectorAll('#overlay .hud')].filter(vis).map(e => ({ r: r(e), ad: (e.querySelector('.nm,.name,b,span')?.textContent || e.textContent).trim().slice(0, 24), mon: e.classList.contains('mon') || e.classList.contains('foe') || !e.classList.contains('ally') }));
      o.hud = huds.length; let cak = []; for (let i = 0; i < huds.length; i++) for (let j = i + 1; j < huds.length; j++) { const k = kes(huds[i].r, huds[j].r); if (k > 0) cak.push([huds[i].ad, huds[j].ad, k]); }
      o.hudCakisma = cak; o.hudTasma = huds.filter(h => h.r[0] < 0 || h.r[1] < 0 || h.r[0] + h.r[2] > innerWidth || h.r[1] + h.r[3] > innerHeight).map(h => h.ad);
    }
    o.yatayTasma = document.documentElement.scrollWidth > innerWidth + 1;
    return o;
  });
  let son = '', shotN = 0, savasN = 0, dalgaSon = '';
  const shot = async ad => { const f = `${out}_${race}_${W}x${H}_${String(++shotN).padStart(2, '0')}_${ad}.png`; await p.screenshot({ path: f }); return f; };
  for (let t = 0; t < 420; t++) {
    let o = await olc();
    for (let k = 0; k < 8 && o.vs && !o.bub; k++) { await p.waitForTimeout(500); o = await olc(); } // VS'de öğretici balonu gelmeden davranma
    if (process.env.GECIS && o.savas && /Dalga 1/.test(o.dalga || '') && !R.gecis) {
      R.gecis = await ev(async () => { const G = await import('./js/gfx.js'); const once = G.getGfx().tier; G.setGfx('mid'); await new Promise(r => setTimeout(r, 1500)); return { once, sonra: G.getGfx().tier, secim: G.getGfx().choice }; });
      iz('geçiş ' + JSON.stringify(R.gecis)); await shot('gecis-orta'); }
    const sig = JSON.stringify([o.adim, o.vs, o.savas, o.dalga, o.bauto?.txt, o.hudCakisma?.length]);
    if (sig !== son) {
      son = sig; o.t = t; R.olcum.push(o); iz(`t${t} adım=${o.adim} vs=${o.vs} savaş=${o.savas} dalga=${o.dalga || ''} ${o.bubTxt ? o.bubTxt.slice(0, 60) : ''}`);
      if (o.vs && o.bub) o.shot = await shot('vs-adim' + o.adim);
      if (o.savas && o.dalga && o.dalga !== dalgaSon) { dalgaSon = o.dalga; await p.waitForTimeout(1800); const o2 = await olc(); o2.t = t; o2.not = 'dalga-ölçümü'; o2.shot = await shot('savas-' + o.dalga.replace(/\W+/g, '')); R.olcum.push(o2); }
    }
    if (o.adim === '4' && !o.vs && !o.savas && await ev(() => !!document.querySelector('#win[data-scr="sefer"], #win .sefer') )) {
      const x = await ev(() => { const e = document.querySelector('#win header [data-a="closeWin"]'); const q = e.getBoundingClientRect(); const u = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { x: [q.left + q.width / 2, q.top + q.height / 2], ust: u.className }; });
      R.sefer = { once: x, shot: await shot('sefer-4') }; await p.touchscreen.tap(x.x[0], x.x[1]); await p.waitForTimeout(1000);
      R.sefer.kapandi = await ev(() => { const w = document.querySelector('#win'); return !w || w.hidden || !w.getClientRects().length; });
      iz('sefer ✕ ' + JSON.stringify(R.sefer)); R.bitti = 'sefer-4'; break;
    }
    // Eylem: sonuç → devam; savaş → bekle; öğretici düğmesi/hedefi.
    const yap = await ev(() => {
      const vis = e => e && e.getClientRects().length;
      const L0 = document.getElementById('tut'); const h0 = L0 && !L0.hidden ? L0.querySelector('.thole:not([hidden])') : null;
      const inB0 = !document.getElementById('battleUI').hidden, orman0 = /Öğretici/.test(document.getElementById('bwave')?.textContent || '');
      if (h0 && vis(h0) && (!inB0 || orman0)) { const q = h0.getBoundingClientRect(); return 'nokta:' + Math.round(q.left + q.width / 2) + ',' + Math.round(q.top + q.height / 2); }
      if (!document.getElementById('battleUI').hidden) { const ba = document.getElementById('bauto'); if (ba && vis(ba) && !ba.classList.contains('on') && Date.now() - (window.__otoT || 0) > 4000) { window.__otoT = Date.now(); const q = ba.getBoundingClientRect(); return 'nokta:' + Math.round(q.left + q.width / 2) + ',' + Math.round(q.top + q.height / 2); } return 'savaş-bekle'; }
      const res = document.querySelector('#modal [data-a="hub"]'); const L = document.getElementById('tut');
      const h = L && !L.hidden ? L.querySelector('.thole:not([hidden])') : null;
      if (h && vis(h)) { const q = h.getBoundingClientRect(); const el = document.elementsFromPoint(q.left + q.width / 2, q.top + q.height / 2).find(x => !L.contains(x)); if (el) { (el.closest('button,[data-a],[data-id],.blabel,a') || el).click(); return 'hedef:' + ((el.closest('[data-a]')?.dataset.a) || el.className).toString().slice(0, 30); } }
      const nb = L && !L.hidden ? [...L.querySelectorAll('.tbub button')].find(b => vis(b) && !/atla/i.test(b.textContent)) : null; if (nb) { nb.click(); return 'baloncuk:' + nb.textContent.trim().slice(0, 20); }
      if (res && vis(res)) { res.click(); return 'sonuç'; }
      const ileri = [...document.querySelectorAll('button')].filter(b => vis(b) && !b.disabled && b.textContent.trim() && !/Atla|Geri|Kapat|Vazgeç|Çık|Ayrıntılar|Savaş hazırlığı/.test(b.textContent)).pop();
      if (ileri) { ileri.click(); return 'düğme:' + ileri.textContent.trim().slice(0, 20); }
      return 'bos:' + [...document.querySelectorAll('button')].filter(vis).map(b => b.textContent.trim().slice(0, 12)).slice(0, 8).join('|');
    });
    if (t % 20 === 0) iz('t' + t + ' eylem ' + yap + ' ' + JSON.stringify(await ev(() => { const a = document.getElementById('bauto'); const s = document.getElementById('skills'); return { oto: a && a.className + '/' + a.getAttribute('aria-pressed'), prim: document.getElementById('bprim')?.disabled, ipucu: document.querySelector('#battleUI .oto-tip, #battleUI .btip')?.textContent?.slice(0, 60), log: document.getElementById('blog')?.textContent?.slice(-80) }; })) + ' hata=' + err.length + ' ' + (err[err.length - 1] || ''));
    if (yap.startsWith('nokta:')) { const [x, y] = yap.slice(6).split(',').map(Number); await p.mouse.click(x, y); }
    if (yap !== 'savaş-bekle') { R.adimlar.push([t, yap]); if (yap.startsWith('bos') && R.adimlar.filter(a => a[1].startsWith('bos')).length % 15 === 1) { iz('takıldı ' + yap); await shot('takildi'); } if (R.adimlar.filter(a => a[1].startsWith('bos')).length > 60) { R.bitti = 'takildi'; break; } }
    await p.waitForTimeout(yap === 'savaş-bekle' ? 1500 : 900);
  }
  // Karar: VS balonu Oto/Sv. üstüne binmez; Otomatik yazısı ≥ 11 px ve kırpılmaz; yatay taşma yok; 4/13 Sefer ✕ gerçek dokunuşla kapanır; JS hatası yok.
  // İsimlik çakışmaları dalga geçişinde anlık olabildiği için yalnız raporlanır (karar dışı).
  const ihlal = [];
  for (const o of R.olcum) {
    if (o.vs && o.bub && (o.bubOto || o.bubSv)) ihlal.push(`t${o.t} VS balonu Oto=${o.bubOto} Sv=${o.bubSv} px²`);
    if (o.bauto && o.bauto.r[2] > 0 && (parseFloat(o.bauto.fs) < 11 || o.bauto.kirp)) ihlal.push(`t${o.t} Otomatik ${o.bauto.fs}${o.bauto.kirp ? ' kırpık' : ''}`);
    if (o.yatayTasma) ihlal.push(`t${o.t} yatay taşma`);
  }
  if (R.bitti !== 'sefer-4' || !R.sefer?.kapandi) ihlal.push('4/13 Sefer ✕ ile kapanmadı: ' + R.bitti);
  if (!R.olcum.some(o => o.vs && o.bub)) ihlal.push('VS öğretici balonu ölçülemedi');
  if (err.length) ihlal.push('JS hatası: ' + err.join(' | '));
  if (api.length) ihlal.push('yerel kipte sunucu isteği: ' + [...new Set(api)].slice(0, 5).join(', ')); R.sunucuIstegi = api.length;
  R.ihlal = ihlal; R.sonuc = ihlal.length ? 'KALDI' : 'GECTI';
  console.log(JSON.stringify(R, null, 1)); iz(R.sonuc + (ihlal.length ? ': ' + ihlal.join('; ') : '')); await b.close(); process.exit(ihlal.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ istisna: e.message })); process.exit(2); });
