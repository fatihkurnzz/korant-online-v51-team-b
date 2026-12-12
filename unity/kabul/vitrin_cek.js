// Tasarım sistemi vitrini: web referans görüntüleri + yerleşim (vitrin_duzeni.json).
// Kullanım (depo kökünden): node unity/kabul/vitrin_cek.js
//   → unity/kabul/web/<sahne>_<halk>_<G>x<Y>.png ve unity/kabul/vitrin_duzeni.json
// Yöntem tools/p35/b3_cek.js ile aynı: Playwright chromium, deviceScaleFactor 1, 880×406 ve 667×375, iki halk.
// Fark: oyun akışı yerine unity/kabul/vitrin.html (oyunun kendi CSS'i + ui-core işaretlemesi) açılır; sabit veri, tekrarlanabilir.
// Sunucu bu betiğin içinde: oyun-son/ kökü + /vitrin.html (unity/kabul'dan). Basılı durum CDP CSS.forcePseudoState(':active') ile.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const http = require('http');
const KOK = path.resolve(__dirname, '../..'), OYUN = path.join(KOK, 'oyun-son'), CIKTI = path.join(__dirname, 'web');
const HALKLAR = [['sancak', 'Elentha'], ['ocak', 'Kragmir']], SAHNELER = ['pencere', 'dugmeler', 'modal'];
const BOYUTLAR = (process.env.BOYUT || '880x406,667x375').split(',').map(s => s.split('x').map(Number));
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
function sunucu() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
      const dosya = p === '/vitrin.html' ? path.join(__dirname, 'vitrin.html') : path.join(OYUN, path.normalize(p).replace(/^([/\\])+/, ''));
      if (!dosya.startsWith(OYUN) && dosya !== path.join(__dirname, 'vitrin.html')) { r.writeHead(403); return r.end(); }
      fs.readFile(dosya, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TUR[path.extname(dosya)] || 'application/octet-stream' }); r.end(b); });
    });
    s.listen(0, '127.0.0.1', () => res(s));
  });
}
// Sayfada: her [data-v] öğesinin kutusu (CSS px) ve Unity birimi (1 px = 2 birim; y üstten), görünür metin
const OLC = () => {
  const out = [];
  for (const e of document.querySelectorAll('[data-v]')) {
    const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
    const cs = getComputedStyle(e);
    out.push({ id: e.dataset.v, etiket: e.tagName.toLowerCase(), sinif: typeof e.className === 'string' ? e.className.trim() : '',
      metin: (e.matches('.row, .page, .frame, .box, nav, .in, .vt-izgara') ? '' : e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 60),
      css_px: { x: +b.left.toFixed(1), y: +b.top.toFixed(1), g: +b.width.toFixed(1), yuk: +b.height.toFixed(1) },
      unity: { x: +(b.left * 2).toFixed(1), y: +(b.top * 2).toFixed(1), g: +(b.width * 2).toFixed(1), yuk: +(b.height * 2).toFixed(1) },
      gorunur: cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0, opaklik: +cs.opacity });
  }
  return out;
};
async function ac(tarayici, halk, sahne, G, Y, port) {
  const ctx = await tarayici.newContext({ viewport: { width: G, height: Y }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage(); const hata = [];
  p.on('pageerror', e => hata.push('JS: ' + e.message.slice(0, 160)));
  p.on('response', r => { if (r.status() >= 400) hata.push('HTTP ' + r.status() + ' ' + r.url().slice(-70)); });
  await p.goto(`http://127.0.0.1:${port}/vitrin.html?halk=${halk}&sahne=${sahne}`);
  await p.waitForFunction(() => document.documentElement.dataset.vitrin, null, { timeout: 60000 });
  const durum = await p.evaluate(() => document.documentElement.dataset.vitrin);
  const cdp = await ctx.newCDPSession(p); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-v$="@basili"]' });
  for (const n of nodeIds) await cdp.send('CSS.forcePseudoState', { nodeId: n, forcedPseudoClasses: ['active'] });
  await p.waitForTimeout(700); // animasyon (pop .2s) ve geçişler otursun
  return { ctx, p, cdp, root, hata, durum };
}
module.exports = { sunucu, ac, HALKLAR, SAHNELER, BOYUTLAR };
if (require.main === module) (async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  const s = await sunucu(), port = s.address().port, tarayici = await chromium.launch();
  const duzen = { _aciklama: 'Vitrin yerleşimi (unity/kabul/vitrin.html). css_px: tarayıcı CSS pikseli, sol üst köken. unity: 1 CSS px = 2 birim (referans tuval 1760×812; 667×375 görüntüsü için tuval yüksekliği 750, Match=1 yükseklik), sol üst köken — Unity RectTransform için y ekseni ters çevrilir (anchoredPosition.y = -y). Zemin düz #120d09. id: data-v değeri; "@" sonrası durum. Üretici: unity/kabul/vitrin_cek.js', uretim: new Date().toISOString(), sahneler: {} };
  for (const [halk, ad] of HALKLAR) for (const sahne of SAHNELER) for (const [G, Y] of BOYUTLAR) {
    const { ctx, p, hata, durum } = await ac(tarayici, halk, sahne, G, Y, port);
    const dosya = `${sahne}_${ad.toLowerCase()}_${G}x${Y}.png`;
    await p.screenshot({ path: path.join(CIKTI, dosya) });
    ((duzen.sahneler[sahne] ||= {})[ad] ||= {})[`${G}x${Y}`] = { goruntu: 'web/' + dosya, tuval_unity: [G * 2, Y * 2], durum, hatalar: hata, ogeler: await p.evaluate(OLC) };
    console.log(dosya, durum, hata.length ? hata.join(' | ') : '');
    await ctx.close();
  }
  fs.writeFileSync(path.join(__dirname, 'vitrin_duzeni.json'), JSON.stringify(duzen, null, 1));
  await tarayici.close(); s.close();
})();
