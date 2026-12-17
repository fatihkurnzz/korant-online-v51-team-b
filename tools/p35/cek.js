// B3 geliştirici çekim aracı (Playwright, Chromium). Kabul ölçümü DEĞİL; hızlı görsel yineleme içindir.
//   node tools/p35/cek.js hazirla <sancak|ocak> <durum.json>          → karakter oluşturur, öğreticiyi geçer, depolama durumunu kaydeder
//   node tools/p35/cek.js cek <durum.json> <çıktı dizini> <ekran,ekran|@dosya.js> [W=880] [H=406] [dpr=2] [lang=tr]
// Ekran adı ACT anahtarıdır (bag, anvil, rank …); "hub" başkenti çeker. PORT (varsayılan 8765) oyun-son'u (kaynak modüller) sunmalı.
const { chromium } = require('playwright'); const fs = require('fs');
const [, , kip, a1, a2, a3, W = '880', H = '406', DPR = '2', LANG = 'tr'] = process.argv; const URL0 = 'http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.SAYFA || 'kaynak.html');
const bekle = (p, ms) => p.waitForTimeout(ms);
async function gir(p) {
  await p.goto(URL0); await bekle(p, 2500);
  for (let i = 0; i < 60; i++) { const d = await p.evaluate(() => { const g = s => { const e = document.querySelector(s); return e && e.offsetParent !== null; };
      return g('.ld-go') ? 'ld' : g('.sv-go') ? 'sv' : document.querySelector('[data-o="race"]') ? 'olz' : g('#tkenter') ? 'tk' : (document.documentElement.dataset.hub2d || g('#hud')) ? 'hub' : '?'; });
    if (d === 'hub') return true; if (d === 'ld') await p.evaluate(() => document.querySelector('.ld-go').click()); if (d === 'sv') await p.evaluate(() => document.querySelector('.sv-go').click());
    if (d === 'tk') await p.evaluate(() => document.querySelector('#tkenter').click()); if (d === 'olz') return false; await bekle(p, 800); }
  return false;
}
(async () => {
  const b = await chromium.launch();
  if (kip === 'hazirla') {
    const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }), p = await ctx.newPage(); p.on('pageerror', e => console.error('JS', e.message));
    await gir(p); await p.waitForSelector('[data-o="race"]', { timeout: 60000, state: 'attached' });
    await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), a1); await bekle(p, 500);
    await p.fill('#olzname', a1 === 'ocak' ? 'Gorvak' : 'Ardanver'); await p.evaluate(() => document.querySelector('#olzgo').click()); await bekle(p, 2500);
    await p.waitForSelector('#tkenter', { timeout: 30000, state: 'attached' }).then(() => p.evaluate(() => document.querySelector('#tkenter').click())).catch(() => {}); await bekle(p, 2000);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await bekle(p, 1500);
    await p.evaluate(() => document.querySelector('.tskip')?.click()); await bekle(p, 1000);
    for (let i = 0; i < 5; i++) { await p.evaluate(() => { for (const x of document.querySelectorAll('button')) if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } document.querySelector('.p26o-x')?.click(); }); await bekle(p, 1500); }
    await bekle(p, 3000);
    // geliştirici kaydı: içerikli ekranlar için kaynak ve eşya (yalnız yerel kip dev eylemleri)
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (const k of ['devLvl', 'devLvl', 'devLvl', 'devRes', 'devItems', 'devItems', 'devStages']) { try { await C.ACT[k]?.({}); } catch { } } }).catch(() => {}); await bekle(p, 1500);
    await ctx.storageState({ path: a2 }); console.log('durum kaydedildi', a2, await p.evaluate(() => !!document.querySelector('#hud')));
  } else {
    const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +DPR, storageState: a1, hasTouch: true }), p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 160)));
    if (process.env.GFX) await ctx.addInitScript(g => { try { localStorage.setItem('dd_gfx', g); } catch { } }, process.env.GFX); // grafik kademesi (başsız tarayıcı 'low' seçer → şerit efekti yok)
    if (LANG !== 'tr') await ctx.addInitScript(l => { try { localStorage.setItem('dd_lang', l); } catch { } }, LANG);
    const ok = await gir(p); if (!ok) { console.error('başkente girilemedi'); process.exit(1); } await bekle(p, +(process.env.BEKLE || 3500));
    await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); document.querySelector('.p26o-x')?.click(); });
    fs.mkdirSync(a2, { recursive: true }); const fac = await p.evaluate(() => document.documentElement.dataset.faction);
    const liste = a3.startsWith('@') ? require(require('path').resolve(a3.slice(1))) : a3.split(',').map(e => ({ ad: e, act: e }));
    const olcum = {};
    for (const e of liste) {
      if (!e.kapatma) { await p.evaluate(async () => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } const C = await import('/js/ui-core.js'); try { C.closeWin(true); } catch { } }); await bekle(p, 250); }  // kapatma:true → önceki ekranın üstünde devam (savaş akışı)
      if (e.act && e.act !== 'hub') await p.evaluate(async e => { const C = await import('/js/ui-core.js'); try { await C.ACT[e.act](e.arg || {}); } catch (x) { console.error(x); } }, e);
      if (e.js) await p.evaluate(e.js).catch(x => err.push('js ' + x.message.slice(0, 100)));
      await bekle(p, e.bekle || 900); if (!process.env.CEKME) await p.screenshot({ path: `${a2}/${fac}_${W}x${H}_${e.ad}.png` });
      if (process.env.OLCE) olcum[e.ad] = await p.evaluate(process.env.OLCE).catch(x => 'hata ' + x.message.slice(0, 80)); // her ekranda ölçüm
    }
    if (process.env.OLCE) fs.writeFileSync(`${a2}/${fac}_${W}x${H}_olcum.json`, JSON.stringify(olcum));
    if (process.env.OLC) console.log(JSON.stringify(await p.evaluate(process.env.OLC)));
    if (err.length) console.error('HATALAR', err);
  }
  await b.close();
})();
