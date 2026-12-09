// V51 HUD v11 — yerleşim denetimi: 3 yatay profil × 2 halk × TR/EN. Kullanım: node tools/hud11/denetim.js <çıktı.json> [--sayfa kaynak.html] [--cekim <dizin>]
// Ölçütler: dokunma hedefi >= 44×44 CSS px, ekranın içinde; hedefler birbirini örtmüyor; HUD yazıları birbirine/ekran dışına taşmıyor;
// kırık görsel 0; JS/konsol/ağ hatası 0; yatay kaydırma yok. Yer: başkent (demo durumu YOK; gerçek yeni oyuncu durumu).
const fs = require('fs'); const { gir } = require('./gir.js');
const a = process.argv.slice(2), deg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const out = a[0], sayfa = deg('--sayfa', ''), cek = deg('--cekim', '');
const PROFIL = [[667, 375, 2], [880, 406, 2.66], [915, 412, 2.625]];
(async () => {
  const R = []; let kotu = 0;
  const fI = deg('--irk', ''), fD = deg('--dil', ''), fW = +deg('--en', 0); // süzgeç (isteğe bağlı): --irk sancak --dil en --en 667
  for (const race of ['sancak', 'ocak']) for (const dil of ['tr', 'en']) for (const [W, H, dpr] of PROFIL) {
    if ((fI && fI !== race) || (fD && fD !== dil) || (fW && fW !== W)) continue;
    const { b, p, err } = await gir({ race, W, H, dpr, sorgu: sayfa, dil });
    await p.waitForFunction(() => document.documentElement.classList.contains('k11') && document.querySelector('.k11hud'), null, { timeout: 30000 }).catch(() => err.push('k11 kurulmadı'));
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => {
      const W = innerWidth, H = innerHeight, gor = e => { const c = getComputedStyle(e); return e.getClientRects().length && c.visibility !== 'hidden' && c.pointerEvents !== 'none' && !e.hidden && !e.disabled; };
      const ad = e => (e.dataset.a || e.tagName) + (e.dataset.id ? ':' + e.dataset.id : '') + (e.dataset.k ? ':' + e.dataset.k : '') + (e.dataset.tab ? ':' + e.dataset.tab : '') + '.' + [...e.classList].filter(c => /k11h-|s2-|cb-|k11-ku/.test(c)).join('.');
      const hed = [...document.querySelectorAll('#hud button, #hud [data-a], #chatbar button, #chatbar [data-a]')].filter(gor).filter(e => !e.closest('.k11-tip'));
      const kut = hed.map(e => { const q = e.getBoundingClientRect(); return { ad: ad(e), x: +q.x.toFixed(1), y: +q.y.toFixed(1), w: +q.width.toFixed(1), h: +q.height.toFixed(1) }; });
      const kucuk = kut.filter(k => k.w < 43.5 || k.h < 43.5), disari = kut.filter(k => k.x < -.5 || k.y < -.5 || k.x + k.w > W + .5 || k.y + k.h > H + .5), ortusen = [];
      // iç içe (ata-çocuk) hedefler örtüşme sayılmaz; aynı eylemi taşıyan üst üste kutular da
      for (let i = 0; i < hed.length; i++) for (let j = i + 1; j < hed.length; j++) { if (hed[i].contains(hed[j]) || hed[j].contains(hed[i])) continue; const A = kut[i], B = kut[j], ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y); if (ox > 1 && oy > 1) ortusen.push([A.ad, B.ad, +ox.toFixed(1), +oy.toFixed(1)]); }
      const yz = [...document.querySelectorAll('.k11hud .k11t, #chatbar .cb-tabs button, #blabels .blabel.s2y .s2n')].filter(e => e.getClientRects().length && e.textContent.trim() && getComputedStyle(e).opacity !== '0' && getComputedStyle(e.closest('.blabel') || e).opacity !== '0').map(e => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return { ad: [...e.classList].join('.') || e.textContent, t: e.textContent.trim(), x: q.x, y: q.y, w: q.width, h: q.height, px: parseFloat(getComputedStyle(e).fontSize) * (e.closest('.k11g, #chatbar') ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kun')) : 1) }; });
      const yzOrt = [], yzDis = yz.filter(k => k.x < -.5 || k.y < -.5 || k.x + k.w > W + .5 || k.y + k.h > H + .5).map(k => k.ad);
      for (let i = 0; i < yz.length; i++) for (let j = i + 1; j < yz.length; j++) { const A = yz[i], B = yz[j], ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y); if (ox > .75 && oy > 1.5) yzOrt.push([A.t, B.t, +ox.toFixed(1)]); }
      // sohbet mesajı kendi çerçevesinde kırpılır (taşma değil); ad alanı üç nokta ile kısalır
      const kirik = [...document.images].filter(i => i.complete && !i.naturalWidth && i.getClientRects().length).map(i => i.src.slice(-60));
      return { hedef: kut.length, kucuk, disari, ortusen, yazi: yz.length, yzOrt, yzDis, enKucukYazi: +Math.min(...yz.map(k => k.px)).toFixed(2), kirik, yatayTasma: document.documentElement.scrollWidth > W + 1 || document.body.scrollWidth > W + 1, k11: document.documentElement.classList.contains('k11'), dil: document.documentElement.lang || '', metinler: yz.map(k => k.t) };
    });
    r.hata = err; r.kosul = { race, dil, W, H, dpr };
    r.gecti = r.k11 && !r.kucuk.length && !r.disari.length && !r.ortusen.length && !r.yzOrt.length && !r.yzDis.length && !r.kirik.length && !r.yatayTasma && !err.length; if (!r.gecti) kotu++;
    if (cek) { fs.mkdirSync(cek, { recursive: true }); await p.screenshot({ path: `${cek}/${race}_${dil}_${W}x${H}.png` }); }
    if (!r.gecti) console.log(JSON.stringify({ kucuk: r.kucuk, ortusen: r.ortusen, yzOrt: r.yzOrt, yzDis: r.yzDis, hata: err }));
    console.log(`${r.gecti ? 'GEÇTİ' : 'KALDI'} ${race} ${dil} ${W}x${H}: hedef ${r.hedef}, küçük ${r.kucuk.length}, dışarı ${r.disari.length}, örtüşen ${r.ortusen.length}, yazı çakışması ${r.yzOrt.length}, yazı dışarı ${r.yzDis.length}, kırık ${r.kirik.length}, hata ${err.length}, en küçük yazı ${r.enKucukYazi}px`);
    R.push(r); await b.close();
  }
  if (out) fs.writeFileSync(out, JSON.stringify({ tarih: new Date().toISOString(), toplam: R.length, kalan: kotu, kosular: R }, null, 1));
  process.exit(kotu ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
