// V51 HUD v11 — eylem bağları duman testi: her görünür HUD dokunma kutusuna basar, bir pencere/diyalog/çekmece açıldığını ve JS hatası olmadığını denetler.
// node tools/hud11/tikla.js <çıktı.json> [--sayfa kaynak.html]
const fs = require('fs'); const { gir } = require('./gir.js');
const a = process.argv.slice(2), sayfa = a.includes('--sayfa') ? a[a.indexOf('--sayfa') + 1] : '';
(async () => {
  const R = []; let kotu = 0;
  for (const race of ['sancak', 'ocak']) {
    const { b, p, err } = await gir({ race, W: 880, H: 406, dpr: 1, sorgu: sayfa });
    const n = await p.evaluate(() => document.querySelectorAll('.k11hud .k11h, #chatbar .k11-kutu, #chatbar .cb-tabs button').length);
    for (let i = 0; i < n; i++) {
      const r = await p.evaluate(async i => {
        const kapat = () => { document.querySelector('#modal:not([hidden]) [data-a="closeModal"]')?.click(); document.querySelector('#win:not([hidden]) [data-a="closeWin"], #win:not([hidden]) .wx')?.click(); document.querySelectorAll('.k11-tip').forEach(e => e.remove()); };
        const e = [...document.querySelectorAll('.k11hud .k11h, #chatbar .k11-kutu, #chatbar .cb-tabs button')][i]; if (!e || !e.getClientRects().length || getComputedStyle(e).pointerEvents === 'none' || e.hidden) return null;
        const ad = (e.dataset.a || 'düğme') + (e.dataset.k ? ':' + e.dataset.k : '') + (e.dataset.tab ? ':' + e.dataset.tab : '') + '.' + [...e.classList].filter(c => /k11h-|k11-ku/.test(c)).join('.') + (e.closest('.cb-tabs') ? 'sekme:' + e.textContent.trim() : '');
        const iz = () => [document.querySelector('#win:not([hidden])') ? 'win:' + (document.querySelector('#win')?.dataset.scr || '') : '', document.querySelector('#modal:not([hidden])') ? 'modal' : '', document.querySelector('.k11-tip') ? 'ipucu' : '', document.querySelector('.drawer.on, #drawer:not([hidden]), .cek.on') ? 'çekmece' : '', document.documentElement.dataset.sehir2 || '', document.querySelector('#chatbar .cb-tabs button.on')?.textContent.trim() || '', document.body.className, [...document.querySelectorAll('body > *:not([hidden])')].length].join('|');
        const once = iz(); e.click(); await new Promise(r => setTimeout(r, 900)); const sonra = iz(); const acildi = once !== sonra || !!e.closest('.cb-tabs'); kapat(); await new Promise(r => setTimeout(r, 500));
        if (document.querySelector('#win:not([hidden])')) { history.length; document.querySelector('#win [data-a="closeWin"]')?.click(); await new Promise(r => setTimeout(r, 400)); }
        return { ad, acildi, sonra };
      }, i);
      if (!r) continue; R.push({ race, ...r }); if (!r.acildi) { kotu++; console.log('TEPKİSİZ', race, r.ad); }
      if (!(await p.evaluate(() => !!document.querySelector('.k11hud')))) { await p.evaluate(() => { document.querySelector('#win [data-a="closeWin"]')?.click(); }); await p.waitForTimeout(800); }
    }
    if (err.length) { kotu += err.length; console.log('HATA', race, err.slice(0, 5)); }
    R.push({ race, hata: err }); await b.close();
  }
  if (a[0]) fs.writeFileSync(a[0], JSON.stringify(R, null, 1)); console.log(`${kotu ? 'KALDI' : 'GEÇTİ'}: ${R.filter(x => x.ad).length} eylem, tepkisiz/hata ${kotu}`); process.exit(kotu ? 1 : 0);
})();
