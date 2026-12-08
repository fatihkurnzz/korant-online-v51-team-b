// Tur 17 regresyon koşucusu (paketli index.html): 2 halk × 2 dil × 3 çözünürlük = 12 koşu, her koşuda 45 ekran.
//   PORT=8765 node tools/p35/tur17_kos.js <durum_sancak.json> <durum_ocak.json> <çıktı dizini> [ekran_al=0|1]
// Her ekranda: JS hatası (pageerror), 44 px dokunma ihlali (tools/p35/olce_44.js), pencerenin açılıp açılmadığı.
// Eylemler paketli sayfada DOM üzerinden (#hud içine geçici data-a düğmesi) tetiklenir.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [, , DS, DO, OUT, EKRAN = '0'] = process.argv; const BASE = `http://localhost:${process.env.PORT || 8765}/index.html`;
const OLCE = fs.readFileSync(path.join(__dirname, 'olce_44.js'), 'utf8');
const EKRANLAR = [['Ahir', 'ahir'], ['Rehber', 'rehber'], ['Arkadaslar', 'friends'], ['Ayarlar', 'settings', { tab: 'gfx' }], ['Canta', 'bag'], ['Balik', 'balik'], ['Basarim', 'achs', { tab: 'collection' }], ['Bildirim', 'notifs'], ['Ors', 'anvil'], ['Cevrimici', 'onlineOpen'], ['Harita', 'diyarMap'], ['DiyarHal', 'worldInfo'], ['Duyuru', 'news'], ['Han', 'han'], ['Iksir', 'iksir'], ['Cark', 'wheel'], ['Karaborsa', 'karaborsa'], ['Karakter', 'party', { tab: 'eq' }], ['Yetenek', 'party', { tab: 'skill' }], ['Klan', 'clan'], ['Otag', 'otag'], ['Nobet', 'nobet'], ['Maden', 'mine'], ['MeydanD', 'meydan', { tab: 'fight' }], ['MeydanM', 'meydan', { tab: 'shop' }], ['MeydanS', 'meydan', { tab: 'san' }], ['Sezon', 'season'], ['Pazar', 'pazar'], ['Bolge', 'gate', { tab: 'zones' }], ['Zindan', 'gate', { tab: 'dungeons' }], ['Baskin', 'gate', { tab: 'events' }], ['Posta', 'mail'], ['Premium', 'premium'], ['Profil', 'profile'], ['Promo', 'promoMenu'], ['Yashka', 'yashka'], ['Siralama', 'rank'], ['Sohbet', 'chatOpen'], ['Takvim', 'calendar', { tab: 'n7' }], ['TasYemini', 'monument'], ['Tuccar', 'tuccar'], ['Destan', 'destan'], ['Yakut', 'yakutMenu'], ['VS', 'stage', { id: '1-1' }], ['Menu', 'drawer']];
const bekle = (p, ms) => p.waitForTimeout(ms);
async function gir(p) {
  await p.goto(BASE); await bekle(p, 2500);
  for (let i = 0; i < 60; i++) {
    const d = await p.evaluate(() => { const g = s => { const e = document.querySelector(s); return e && e.offsetParent !== null; };
      return g('.ld-go') ? 'ld' : g('.sv-go') ? 'sv' : g('#tkenter') ? 'tk' : (document.querySelector('#hud') && !document.querySelector('#hud').hidden) ? 'hub' : '?'; });
    if (d === 'hub') { await bekle(p, 2500); await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); document.querySelector('.p26o-x')?.click(); }); return true; }
    if (d === 'ld') await p.evaluate(() => document.querySelector('.ld-go').click()); if (d === 'sv') await p.evaluate(() => document.querySelector('.sv-go').click());
    if (d === 'tk') await p.evaluate(() => document.querySelector('#tkenter').click()); await bekle(p, 800);
  }
  return false;
}
const act = (p, a, d = {}) => p.evaluate(([a, d]) => { const h = document.querySelector('#hud'); const b = document.createElement('button'); b.dataset.a = a; for (const [k, v] of Object.entries(d)) b.dataset[k] = v; b.style.display = 'none'; h.appendChild(b); b.click(); b.remove(); }, [a, d]);
const temizle = p => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; }
  document.querySelector('#win:not([hidden]) header .x')?.click(); document.querySelector('#p28bina [data-a="binaKapat"], #p28bina .x')?.click(); });
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const ozet = [];
  for (const [halk, durum] of [['sancak', DS], ['ocak', DO]]) for (const lang of ['tr', 'en']) for (const [W, H] of [[880, 406], [667, 375], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, storageState: durum, hasTouch: true });
    await ctx.addInitScript(l => { try { localStorage.setItem('dd_lang', l); localStorage.setItem('dd_dev', '0'); } catch { } }, lang);
    const p = await ctx.newPage(); const hata = []; let ekran = '_giris'; p.on('pageerror', e => hata.push(`${ekran}: ${e.message.slice(0, 140)}`));
    const kosu = `${halk}_${lang}_${W}x${H}`; const ok = await gir(p); const sat = { kosu, giris: ok, ekran: 0, acilmayan: [], dokunma: {}, hata };
    if (ok) for (const [ad, a, d] of EKRANLAR) {
      ekran = ad; await temizle(p); await bekle(p, 300);
      if (a === 'drawer') await p.evaluate(() => [...document.querySelectorAll('[data-a="drawer"]')].find(x => x.getBoundingClientRect().width > 0)?.click()); else await act(p, a, d || {});
      await bekle(p, 1300);
      const acik = await p.evaluate(() => !!(document.querySelector('#win:not([hidden])') || document.querySelector('#modal:not([hidden]) .box') || document.querySelector('#p28bina')));
      if (!acik) sat.acilmayan.push(ad); sat.ekran++;
      const ihlal = await p.evaluate(OLCE).catch(x => ['ölçüm hatası ' + x.message.slice(0, 60)]); if (ihlal.length) sat.dokunma[ad] = ihlal;
      if (EKRAN === '1') await p.screenshot({ path: `${OUT}/${kosu}_${ad}.png` });
    }
    sat.dokunmaIhlalEkran = Object.keys(sat.dokunma).length; sat.dokunmaIhlalToplam = Object.values(sat.dokunma).reduce((t, v) => t + v.length, 0); sat.hataSayisi = hata.length;
    ozet.push(sat); console.log(kosu, 'giriş', ok, 'ekran', sat.ekran, 'açılmayan', sat.acilmayan.length, 'JS hata', hata.length, '44px ihlal', sat.dokunmaIhlalToplam);
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(`${OUT}/tur17_sonuc.json`, JSON.stringify({ tarih: new Date().toISOString(), kosu: ozet.length, ozet }, null, 1));
  const kotu = ozet.filter(s => !s.giris || s.hataSayisi); console.log(`KOŞU ${ozet.length} · girişsiz/hatalı ${kotu.length}`); process.exit(kotu.length ? 1 : 0);
})();
