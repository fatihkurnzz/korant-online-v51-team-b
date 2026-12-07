// Savaş çekimi: node savas.js <race> <stage> <outdir> [W H] — taze oyuncu, dev.unlock + dev.level, VS → savaş, zamanlı çekimler + DOM ölçümü
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
const [, , race = 'sancak', stage = '1-25', out = 'cek', W = '880', H = '406', lvl = '30'] = process.argv;
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  const tk = async (sel, ms = 15000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  await p.addInitScript(() => { try { localStorage.setItem('dd_dev', '1'); localStorage.setItem('dd_speed', '1'); } catch { } });
  await p.goto('http://localhost:8765/' + (process.env.SAYFA || '')); await p.waitForTimeout(2500);
  await tk('.ld-go', 30000); await tk('.sv-go', 5000); await p.waitForTimeout(1000);
  await p.waitForSelector('[data-o="race"]', { timeout: 30000 });
  for (let i = 0; i < 20; i++) { const ok = await p.evaluate(r => { const b = [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0]; if (!b) return false; b.click(); return true; }, race); if (ok) break; await p.waitForTimeout(300); }
  await p.fill('#olzname', 'Cekim' + (race === 'ocak' ? 'O' : 'S')); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tk('#tkenter', 30000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
  await tk('.tskip', 3000); await tk('.p26o-x', 3000); await p.waitForTimeout(500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /Evet, atla/.test(b.textContent))?.click()); await p.waitForTimeout(1000);
  const kur = await p.evaluate(async lv => { const C = await import('/js/ui-core.js'); const a = await C.run('dev.unlock'); const b = await C.run('dev.level', { lvl: +lv }); await C.run('dev.energy'); return [!!a, !!b]; }, lvl);
  await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
  const r = await p.evaluate(async id => { const C = await import('/js/ui-core.js'); try { await C.ACT.stage({ id }); return 'ok'; } catch (x) { return 'istisna ' + x.message; } }, stage);
  await p.waitForSelector('#win .vs2', { timeout: 20000 }).catch(() => null);
  await p.screenshot({ path: `${out}/00_vs.png` });
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
  const t0 = Date.now(), olc = [];
  const olcu = async ad => {
    const d = await p.evaluate(() => {
      const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), gor: !e.hidden && getComputedStyle(e).display !== 'none' && b.width > 0 }; };
      const hud = [...document.querySelectorAll('.hud')].map(e => ({ c: e.className, ...r(e) }));
      const bopen = r(document.querySelector('.bopen')), btgt = r(document.querySelector('#btgt')), bboss = r(document.querySelector('#bboss'));
      return { hud, bopen, btgt, btgtTxt: document.querySelector('#btgt')?.textContent?.slice(0, 60), bboss };
    });
    olc.push({ ad, t: (Date.now() - t0) / 1000, ...d });
  };
  const anlar = [0.2, 0.8, 1.6, 2.4, 3.5, 5, 7];
  if (process.env.SAHNE) { await p.waitForTimeout(3000); const sc = await p.evaluate(async () => { const E = await import('/js/engine3d.js'); const out = []; E.scene.updateMatrixWorld(true); E.scene.traverse(o => { if (o.isMesh && o.geometry?.parameters?.width >= 2.5 && o.material?.transparent && o.renderOrder === 2) { const v = new E.THREE.Vector3(); o.getWorldPosition(v); const s = new E.THREE.Vector3(); o.getWorldScale(s); const pr = v.clone().project(E.camera); out.push({ w: o.geometry.parameters.width, vis: o.visible, rootVis: (() => { let x = o; while (x) { if (!x.visible) return false; x = x.parent; } return true; })(), op: +o.material.opacity.toFixed(2), map: !!o.material.map, img: o.material.map?.image ? [o.material.map.image.width, o.material.map.image.height] : null, pos: [v.x, v.y, v.z].map(n => +n.toFixed(2)), sc: [s.x, s.y].map(n => +n.toFixed(2)), ekran: [Math.round((pr.x + 1) / 2 * innerWidth), Math.round((1 - pr.y) / 2 * innerHeight), +pr.z.toFixed(3)] }); } }); return { cam: E.camera.position.toArray().map(n => +n.toFixed(2)), out }; }); console.log(JSON.stringify(sc)); if (process.env.DT0) { await p.evaluate(async () => { const E = await import('/js/engine3d.js'); E.scene.traverse(o => { if (o.isMesh && o.geometry?.parameters?.width === 4.2 && o.renderOrder === 2) { o.material.depthTest = false; o.material.needsUpdate = true; } }); }); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/depthtest_kapali.png` }); } }
  for (const t of anlar) { const w = t * 1000 - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); await olcu('t' + t); await p.screenshot({ path: `${out}/t${String(t).replace('.', '_')}.png` }); }
  // dalga geçişlerini yakala: btgt gizlenmesini 100 ms aralıkla 60 sn izle
  const iz = [];
  for (let i = 0; i < 600; i++) {
    const s = await p.evaluate(() => { const e = document.querySelector('#btgt'); const sonuc = !!document.querySelector('#modal .p25bres'); const ban = document.querySelector('.banner')?.textContent?.slice(0, 40) || ''; return { gizli: !e || e.hidden, txt: e?.textContent?.slice(0, 40) || '', sonuc, ban, foes: [...document.querySelectorAll('.hud.B')].length }; });
    iz.push({ t: (Date.now() - t0) / 1000, ...s });
    if (/Dalga|Raunt/.test(s.ban) && !iz.some(x => x.cekildi)) { iz.at(-1).cekildi = 1; await p.screenshot({ path: `${out}/dalga.png` }); }
    if (s.sonuc) break; await p.waitForTimeout(100);
  }
  await p.screenshot({ path: `${out}/son.png` });
  fs.writeFileSync(`${out}/olcu.json`, JSON.stringify({ race, stage, W, H, kur, r, err, olc, iz }, null, 1));
  const gizliAnlar = iz.filter(x => x.gizli && !x.sonuc).map(x => x.t.toFixed(1));
  console.log(JSON.stringify({ r, kur, err: err.slice(0, 5), gizliSayisi: gizliAnlar.length, gizliIlk: gizliAnlar.slice(0, 5), sonuc: iz.at(-1) }));
  await b.close();
})();
