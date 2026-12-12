// unity/kabul/gomulu/*.svg (CSS'e gömülü data: görselleri, jeton_cikar.js çıkarır) → aynı adla 128×128 PNG (Unity SVG içe aktaramaz).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 128, height: 128 } }); const dz = path.join(__dirname, 'gomulu');
  for (const f of fs.readdirSync(dz).filter(f => f.endsWith('.svg'))) {
    await p.setContent(`<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${fs.readFileSync(path.join(dz, f)).toString('base64')}" width="128" height="128"></body></html>`);
    await p.screenshot({ path: path.join(dz, f.replace(/\.svg$/, '.png')), omitBackground: true, clip: { x: 0, y: 0, width: 128, height: 128 } }); console.log(f);
  } await b.close(); })();
