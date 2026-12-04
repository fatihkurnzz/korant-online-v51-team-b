// Bağımsız görsel/geometri probu: Çanta (P35-009/010) ve Büyük Örs (P35-019/020) canlı DOM ölçümü + ekran görüntüsü
const { chromium, fs, serve, boot } = require('./lib.cjs');
const ROOT = process.argv[2], OUT = process.argv[3];
const [race, W, H, lang] = [process.argv[4], +process.argv[5], +process.argv[6], process.argv[7]];
fs.mkdirSync(OUT, { recursive: true });
const TR_LEAK = /[ğüşıöçĞÜŞİÖÇ]|\b(Saldırı|Savunma|Hız|Akçe|Eşya|Çanta|Örs|Kuşan|Parçala|Sat|Güçlendir|Başarı|Seviye|Yükselt|Bağlı|Pazara|Kritik)\b/;
(async () => {
  const { srv, port } = await serve(ROOT);
  const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  const { p, errs, dismiss } = await boot(browser, port, { race, W, H, lang });
  const out = { race, W, H, lang, errs, screens: {} };
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (let i = 0; i < 3; i++) await C.ACT.devLevel({}).catch(() => {}); await C.ACT.devGive({}); await C.ACT.devGear({}); });
  await p.waitForTimeout(600); await dismiss();
  const measure = async (sel) => p.evaluate(({ sel, TR }) => {
    const root = document.querySelector(sel); if (!root) return { found: false };
    const vw = innerWidth, vh = innerHeight, re = new RegExp(TR);
    const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
    const isAct = el => el.matches('button,[data-a],a,[role=button],input,select,.btn,.abtn,.slot,[data-slot]') ;
    const acts = [...root.querySelectorAll('button,[data-a],.btn,.abtn,[role=button]')].filter(vis);
    const small = acts.map(el => { const r = el.getBoundingClientRect(); return { t: (el.innerText || el.getAttribute('aria-label') || el.dataset.a || el.className).toString().trim().slice(0, 24), a: el.dataset.a || '', w: +r.width.toFixed(1), h: +r.height.toFixed(1), x: Math.round(r.left), y: Math.round(r.top) }; }).filter(o => o.w < 44 || o.h < 44);
    const clipped = [...root.querySelectorAll('*')].filter(vis).map(el => { const r = el.getBoundingClientRect(); return { el, r }; }).filter(({ r }) => r.right > vw + 1 || r.bottom > vh + 1 || r.left < -1 || r.top < -1).slice(0, 8).map(({ el, r }) => ({ c: (el.className || el.tagName).toString().slice(0, 30), l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }));
    // metin kesilmesi: overflow:hidden olup scrollHeight/Width > client olan metin düğümleri
    const txtClip = [...root.querySelectorAll('*')].filter(vis).filter(el => el.children.length === 0 && el.innerText && el.innerText.trim().length > 2).filter(el => { const s = getComputedStyle(el); return (s.overflow !== 'visible' || s.textOverflow === 'ellipsis') && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2); }).slice(0, 8).map(el => ({ t: el.innerText.trim().slice(0, 40), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight }));
    const text = root.innerText.replace(/\s+/g, ' ');
    const leak = lang === 'en' ? (text.match(new RegExp(TR, 'g')) || []).slice(0, 12) : [];
    const rr = root.getBoundingClientRect();
    return { found: true, vw, vh, box: { l: Math.round(rr.left), t: Math.round(rr.top), r: Math.round(rr.right), b: Math.round(rr.bottom) }, actCount: acts.length, smallTargets: small, clippedOutOfViewport: clipped, textClipped: txtClip, leak, text: text.slice(0, 600) };
  }, { sel, TR: TR_LEAK.source });
  const lang_ = lang;
  // --- Çanta
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.bag({}); });
  await p.waitForTimeout(1200); await dismiss();
  await p.screenshot({ path: `${OUT}/canta_${race}_${W}x${H}_${lang}.png` });
  out.screens.canta = await measure('#win');
  // kaydırma: gerçek dokunma kaydırma (gövde)
  out.screens.cantaScroll = await p.evaluate(() => { const b = document.querySelector('#win .ivbody') || document.querySelector('#win .invbody') || document.querySelector('#win [class*=body]'); return b ? { cls: b.className, sh: b.scrollHeight, ch: b.clientHeight, oy: getComputedStyle(b).overflowY } : null; });
  // --- Örs
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.anvil({}); });
  await p.waitForTimeout(1500); await dismiss();
  await p.screenshot({ path: `${OUT}/ors_${race}_${W}x${H}_${lang}.png` });
  out.screens.ors = await measure('#win');
  fs.writeFileSync(`${OUT}/vis_${race}_${W}x${H}_${lang}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ race, W, H, lang, errs, canta: { small: out.screens.canta.smallTargets?.length, clip: out.screens.canta.clippedOutOfViewport?.length, tclip: out.screens.canta.textClipped?.length, leak: out.screens.canta.leak }, ors: { small: out.screens.ors.smallTargets?.length, clip: out.screens.ors.clippedOutOfViewport?.length, tclip: out.screens.ors.textClipped?.length, leak: out.screens.ors.leak } }));
  await browser.close(); srv.close();
})().catch(e => { console.log('HATA', e.message.slice(0, 300)); process.exit(1); });
