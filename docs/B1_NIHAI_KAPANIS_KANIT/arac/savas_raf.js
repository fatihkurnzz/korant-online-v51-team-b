// Gerçek savaş sonucu: H-5 geometrisi + sonuç ezgisinin erken çıkışta gerçek ÇIKIŞ seviyesi (analizör) ile fade-out ölçümü.
// node savas.js <race> <W> <H> <port> <win|lose> <exit|stay> [exitDelayMs] [stage]
const { chromium } = require('playwright'); const fs = require('fs');
const [, , race = 'sancak', W = '667', H = '375', port = '8801', mod = 'win', cikis = 'exit', gecikme = '500', stage = '1-1'] = process.argv;
const OUT = process.env.OUT || '/tmp'; const R = { race, W, H, mod, cikis, gecikme, stage, err: [] };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', e => R.err.push(e.message.slice(0, 150)));
  await p.addInitScript(() => {
    window.__ev = []; window.__rms = []; const t = () => Math.round(performance.now());
    const ANS = new WeakMap();
    const oc = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (d, ...a) {
      if (d && d.constructor && d.constructor.name === 'AudioDestinationNode' && this.constructor.name !== 'AnalyserNode') {
        const c = this.context; let an = ANS.get(c);
        if (!an) { an = c.createAnalyser(); an.fftSize = 2048; oc.call(an, c.destination); ANS.set(c, an); window.__an = an; }
        return oc.call(this, an, ...a);
      }
      return oc.call(this, d, ...a);
    };
    setInterval(() => { const an = window.__an; if (!an) return; const buf = new Float32Array(an.fftSize); an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; window.__rms.push([t(), +Math.sqrt(s / buf.length).toFixed(5)]); }, 25);
    const S = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__ev.push({ t: t(), k: 'src', dur: this.buffer ? +this.buffer.duration.toFixed(2) : null }); return S.apply(this, a); };
  });
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), s); return true; } catch { return false; } };
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(2500); await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]'); await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Sv' + race[0]); await tk('#olzgo'); await p.waitForTimeout(2500); await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
  await p.evaluate(() => { localStorage.setItem('dd_oto', '1'); localStorage.setItem('dd_speed', '3'); });
  if (process.env.MUTE === '1') await p.evaluate(async () => { const A = await import('/js/audio.js'); A.setAudio({ mute: { ui: true, amb: true, music: true, voice: true, battle: false } }); });
  await p.evaluate(async ([mod, stage, H5]) => { const C = await import('/js/ui-core.js'); if (H5 === '1') { } else if (mod === 'win') { for (let i = 0; i < 2; i++) await C.ACT.devLevel({}); await C.ACT.devGear({}); } else { await C.ACT.devUnlock({}); } await C.ACT.stage({ id: stage }); }, [mod, stage, process.env.H5 || '0']);
  await p.evaluate(() => { window.__serit = []; const k = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const olc = () => { const s = document.querySelector('.p33-serit'); const m = document.querySelector('.p25bres'); if (!s) return; const q = s.getBoundingClientRect(); const kes = m ? [...m.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e.children.length === 0 || /^(H\d|BUTTON)$/.test(e.tagName)) && (e.textContent || '').trim() && k(q, r) > 0; }).map(e => ({ tag: e.tagName, cls: e.className.toString().slice(0, 14), t: (e.textContent || '').trim().slice(0, 18), alan: Math.round(k(q, e.getBoundingClientRect())) })) : null; window.__serit.push({ ms: Math.round(performance.now()), cls: s.className, txt: s.textContent.trim().slice(0, 24), top: Math.round(q.top), bottom: Math.round(q.bottom), left: Math.round(q.left), right: Math.round(q.right), sonucAcik: !!m, kesisen: kes }); };
    new MutationObserver(olc).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); const raf = () => { olc(); requestAnimationFrame(raf); }; requestAnimationFrame(raf); });
  await p.waitForSelector('#win .vs2', { timeout: 30000 }).catch(() => R.err.push('vs yok'));
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
  // savaş izle: zaman aşımı ilerleme tabanlı değil; yalnız sonuç beklenir (en çok 25 dk askı yedeği)
  await p.waitForSelector('.p25bres', { timeout: 1500000 }).catch(() => R.err.push('sonuc yok'));
  const tSon = await p.evaluate(() => Math.round(performance.now()));
  R.sonucSinif = await p.evaluate(() => document.querySelector('.p25bres')?.className);
  R.gercekGalibiyet = /zafer/.test(R.sonucSinif || '');
  await p.waitForTimeout(+gecikme);
  // H-5: şerit/sonuç geometrisi (varsa)
  R.h5 = await p.evaluate(() => { const rect = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; };
    const all = [...document.querySelectorAll('.p25bres *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (e.children.length === 0 || /^(H\d|BUTTON)$/.test(e.tagName)); });
    const s = document.querySelector('.p33-serit'); const sr = s && s.getBoundingClientRect();
    return { serit: s && { cls: s.className, txt: s.textContent.trim(), ...rect(s) }, kesisen: sr ? all.filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.right, sr.right) - Math.max(r.left, sr.left) > 0 && Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top) > 0; }).map(e => ({ tag: e.tagName, t: (e.textContent || '').trim().slice(0, 20), ...rect(e) })) : null, win: rect(document.querySelector('.p25bres')), btns: [...document.querySelectorAll('.p25bres button')].map(e => { const r = e.getBoundingClientRect(); return { a: e.dataset.a || '', t: e.textContent.trim().slice(0, 14), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom) }; }) }; });
  await p.screenshot({ path: `${OUT}/sv_${race}_${W}_${mod}_${cikis}.png` });
  const tCik = await p.evaluate(() => { const t = Math.round(performance.now()); window.__ev.push({ t, k: 'CIKIS_ISARET' }); return t; });
  if (cikis === 'exit') {
    // gerçek dokunma ile çıkış: sonuç düğmelerinden hub'a dönen
    const bt = await p.$('.p25bres [data-a="hub"], .p25bres [data-a="back"], .p25bres [data-a="resClose"]') || (await p.$$('.p25bres button')).pop();
    R.cikisDugmesi = bt ? await bt.evaluate(e => (e.dataset.a || '') + '|' + e.textContent.trim()) : null;
    if (bt) await bt.tap({ timeout: 5000 }).catch(e => R.err.push('cikis tap ' + e.message.slice(0, 100)));
  }
  await p.waitForTimeout(4000);
  const d = await p.evaluate(([tc]) => ({ rms: window.__rms.filter(x => x[0] >= tc - 2500).map(x => [x[0] - tc, x[1]]), ev: window.__ev.filter(e => e.t >= tc - 3000).map(e => ({ ...e, t: e.t - tc })), battleHidden: document.getElementById('battleUI')?.hidden, modal: !!document.querySelector('.p25bres'), scene: window.DD_AUDIO?.scene?.() }), [tCik]);
  R.recent = await p.evaluate(async () => { const A = await import('/js/audio.js'); return A.audioState().recent.slice(-14); }); R.seritGecmis = await p.evaluate(() => window.__serit); R.rms = d.rms; R.ev = d.ev; R.battleHidden = d.battleHidden; R.modalKaldi = d.modal; R.scene = d.scene;
  const avg = (a, b) => { const v = d.rms.filter(x => x[0] >= a && x[0] < b).map(x => x[1]); return v.length ? +(v.reduce((s, x) => s + x, 0) / v.length).toFixed(5) : null; };
  R.ozet = { once: avg(-1000, 0), p0_150: avg(0, 150), p150_400: avg(150, 400), p400_800: avg(400, 800), p800_1500: avg(800, 1500), p1500_3000: avg(1500, 3000) };
  fs.writeFileSync(`${OUT}/sv_${race}_${W}_${mod}_${cikis}_${stage}.json`, JSON.stringify(R));
  console.log(JSON.stringify({ race, W, mod, cikis, sinif: R.sonucSinif, gercekGalibiyet: R.gercekGalibiyet, cikisDugmesi: R.cikisDugmesi, ozet: R.ozet, h5serit: R.h5.serit, seritOlay: (R.seritGecmis||[]).filter(x => x.sonucAcik).map(x => ({ cls: x.cls, txt: x.txt, top: x.top, bottom: x.bottom, kes: (x.kesisen||[]).length })).slice(0,4), seritToplam: (R.seritGecmis||[]).length, kesisen: R.h5.kesisen, modalKaldi: R.modalKaldi, recent: R.recent, err: R.err }));
  await b.close();
})().catch(e => { console.error('SURUCU', e); process.exit(2); });
