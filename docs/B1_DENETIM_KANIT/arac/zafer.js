// Savaş sonucu ezgisi: sonuç ekranından erken çıkışta fade-out. node zafer.js <race> <port>
const { chromium } = require('playwright'); const [, , race = 'sancak', port = '8766'] = process.argv; const R = { err: [] };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, hasTouch: true }); const p = await ctx.newPage();
  p.on('pageerror', e => R.err.push(e.message.slice(0, 150)));
  await p.addInitScript(() => {
    window.__ev = []; const t = () => Math.round(performance.now());
    const S = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__ev.push({ t: t(), k: 'src', dur: this.buffer ? +this.buffer.duration.toFixed(2) : null }); return S.apply(this, a); };
    for (const m of ['linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime']) { const O = AudioParam.prototype[m]; AudioParam.prototype[m] = function (v, ...a) { if (v < 0.01) window.__ev.push({ t: t(), k: 'ramp0:' + m.slice(0, 6), v, tt: a[0] }); return O.call(this, v, ...a); }; }
    const O2 = AudioBufferSourceNode.prototype.stop; AudioBufferSourceNode.prototype.stop = function (...a) { window.__ev.push({ t: t(), k: 'stop' }); return O2.apply(this, a); };
  });
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), s); return true; } catch { return false; } };
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(+(process.env.BEKLE||2500)); await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]'); await p.evaluate(r => document.querySelectorAll('[data-o="race"]')[r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Zf' + race[0]); await tk('#olzgo'); await p.waitForTimeout(2500); await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
  await p.evaluate(() => { localStorage.setItem('dd_oto', '1'); localStorage.setItem('dd_speed', '3'); });
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (let i = 0; i < 2; i++) await C.ACT.devLevel({}); await C.ACT.devGear({}); await C.ACT.stage({ id: '1-1' }); });
  await p.waitForSelector('#win .vs2', { timeout: 30000 }).catch(() => R.err.push('vs yok'));
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
  await p.waitForSelector('.p25bres', { timeout: 120000 }).catch(() => R.err.push('sonuc yok'));
  await p.waitForTimeout(2500);
  R.sonuc = await p.evaluate(() => ({ cls: document.querySelector('.p25bres')?.className, btn: [...document.querySelectorAll('#modal .p25bres button, .p25bres button')].map(x => x.textContent.trim() + '|' + (x.dataset.a || '')) }));
  await p.evaluate(() => { window.__ev.push({ t: Math.round(performance.now()), k: 'ERKEN_CIKIS_BASLA' }); });
  // erken çıkış: sonuç ekranından 'Dön/Devam/Tamam' benzeri düğmeye dokun
  const kapandi = await p.evaluate(() => { const bt = [...document.querySelectorAll('.p25bres button, #modal button')].find(x => false); const bt0 = document.querySelector('.p25bres [data-a="hub"]'); if (bt0) { bt0.click(); return 'hub:'+bt0.textContent.trim(); } if (bt) { bt.click(); return bt.textContent.trim(); } return null; });
  R.kapandi = kapandi; await p.waitForTimeout(2500);
  R.ev = await p.evaluate(() => { const e = window.__ev; const i = e.findIndex(x => x.k === 'ERKEN_CIKIS_BASLA'); return e.slice(i); }); R.battleHidden = await p.evaluate(() => document.getElementById('battleUI')?.hidden);
  console.log(JSON.stringify({ sonuc: R.sonuc, kapandi, battleHidden: R.battleHidden, err: R.err, ev: R.ev.map(e=>e.t-R.ev[0].t+'ms '+e.k+(e.tt?' @'+e.tt.toFixed(2):'')+(e.v!==undefined?' v'+(+e.v).toExponential(1):'')).slice(0,16) }, null, 0)); await b.close();
})().catch(e => { console.error('SURUCU', e); process.exit(2); });
