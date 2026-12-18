// P8 NEON-V3-01 kök neden sınaması: efekt ışığı imleci (fx.js flashLight) kademe yüksek → orta inince (2 → 1 ışık) dizinin
// dışında kalıyordu → "Cannot read properties of undefined (reading 'position')" ve beklenen efekt sözü çözülmez (savaş kilidi).
// Kaynak modüller doğrudan yüklenir (paket değil): yüksek kademede iki parlama (imleç 0 → 1 → 0) + bir parlama (imleç 1),
// sonra orta kademe ve yeni parlama. Geliştirici kanıtıdır.  PORT=8765 node test/tarayici/p8_isik.js <çıktı.json>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , out = 'p8_isik.json'] = process.argv; const PORT = process.env.PORT || 8765;
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 667, height: 375 } })).newPage(); const err = [];
  p.on('pageerror', e => err.push(String(e.message).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/fonts/OFL.txt`);
  const R = await p.evaluate(async () => {
    for (const id of ['game', 'stage']) { const g = document.createElement('div'); g.id = id; document.body.appendChild(g); }
    const G = await import('/js/gfx.js'); G.setGfx('high');
    const FX = await import('/js/fx.js'); const E = await import('/js/engine3d.js'); const v = new E.THREE.Vector3(0, 1, 0);
    const r = { kademe: [], hata: null };
    try { FX.elementCast(v, 'fire'); FX.elementCast(v, 'fire'); FX.elementCast(v, 'fire'); r.kademe.push(G.getGfx().tier);
      G.setGfx('mid'); r.kademe.push(G.getGfx().tier); FX.elementCast(v, 'fire'); FX.elementCast(v, 'fire');
      G.setGfx('low'); FX.elementCast(v, 'fire'); G.setGfx('high'); FX.elementCast(v, 'fire'); FX.elementCast(v, 'fire'); r.kademe.push(G.getGfx().tier);
    } catch (e) { r.hata = String(e.message).slice(0, 200); }
    return r;
  });
  R.err = err; R.ok = !R.hata && err.length === 0 && R.kademe[0] === 'high' && R.kademe[1] === 'mid';
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); process.exit(R.ok ? 0 : 1);
})().catch(e => { console.error('BETİK HATASI', e); process.exit(2); });
