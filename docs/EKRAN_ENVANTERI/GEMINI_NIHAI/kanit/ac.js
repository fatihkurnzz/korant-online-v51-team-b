const { chromium } = require('playwright'); const fs = require('fs');
const [, , race, out, list] = process.argv; const ACTS = fs.readFileSync(list, 'utf8').trim().split(',');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 880, height: 406 } });
  const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 150)));
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), s); } catch { } };
  await p.goto('http://localhost:8799/?local=1&gfx=low'); await p.waitForTimeout(3000);
  await tk('.ld-go', 5000); await tk('.sv-go', 8000); await p.waitForTimeout(1500);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Denetci'); await tk('#olzgo'); await p.waitForTimeout(3000);
  await tk('#tkenter', 10000); await p.waitForTimeout(2500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.p26o-x,.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 3; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam|Evet)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } }); await p.waitForTimeout(1200); }
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (let i = 0; i < 10; i++) { try { await C.ACT.devLevel(); } catch { } } for (const k of ['devGive', 'devGear', 'devUnlock', 'devEnergy']) { try { await C.ACT[k](); } catch { } } });
  await p.waitForTimeout(2500);
  const kapat = () => p.evaluate(async () => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } const C = await import('/js/ui-core.js'); try { C.closeWin(true); } catch { } });
  await kapat(); const res = [];
  for (const a of ACTS) {
    const r = await p.evaluate(async a => { const C = await import('/js/ui-core.js'); if (!C.ACT[a]) return 'ACT-yok'; try { await Promise.race([C.ACT[a]({}), new Promise(r => setTimeout(r, 2500))]); return 'ok'; } catch (x) { return 'hata:' + String(x.message || x).slice(0, 80); } }, a);
    await p.waitForTimeout(900);
    const m = await p.evaluate(() => { const w = document.querySelector('#win:not([hidden])'), mo = document.querySelector('#modal:not([hidden])');
      return { win: w ? (w.querySelector('h2')?.textContent.trim() || '?') : null, tabs: w ? [...w.querySelectorAll('nav.tabs button')].map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)) : [], modal: mo ? (mo.querySelector('h2')?.textContent.trim() || mo.textContent.trim().slice(0, 50)) : null,
        tam: [...document.querySelectorAll('body > div, #game > div')].filter(e => e.offsetParent && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > 600 && !['win', 'modal', 'hud'].includes(e.id)).map(e => (e.id || e.className).toString().slice(0, 30)).slice(0, 3) }; });
    res.push({ act: a, sonuc: r, ...m }); if (m.win || m.modal) await p.screenshot({ path: `${out}/${race}_${a}.jpg`, quality: 60 });
    await kapat(); await p.waitForTimeout(300);
  }
  fs.writeFileSync(`${out}/${race}.json`, JSON.stringify({ err: [...new Set(err)], res }, null, 1)); console.log(race, res.length, 'açılan', res.filter(r => r.win || r.modal).length); await b.close();
})();
