// Ağ/konsol hata taraması (Playwright, Chromium): iki halk × (açılış → başkent → çok sayıda ekran → savaş kipleri).
// Her başarısız ağ isteği (HTTP ≥ 400, istek düşmesi), konsol hatası ve sayfa istisnası kaydedilir; sıfır olmalı.
// Ek denetimler: kırık <img> (yüklenmiş ama genişliği 0) ve dolmamış paket görseli (img[data-gp]) yok; iskeletli modeller yüklendi.
// Kullanım: python3 -m http.server 8765 -d oyun-son &  ;  NODE_PATH=/opt/npm-tools/node_modules PORT=8765 node test/tarayici/ag_hatalari.js <çıktı.json> [sancak,ocak]
const { chromium } = require('playwright'); const fs = require('fs');
const [, , out = 'ag_hatalari.json', halklar = 'sancak,ocak'] = process.argv;
const PORT = process.env.PORT || 8765, KOK = `http://localhost:${PORT}`;
const EKRANLAR = ['bag', 'karakter', 'party', 'quests', 'shop', 'clan', 'mail', 'market', 'pazar', 'settings', 'rank', 'friends', 'notifs', 'calendar', 'codex', 'rehber', 'achs', 'titles',
  'premium', 'profile', 'server', 'wheel', 'anvil', 'mine', 'iksir', 'monument', 'karaborsa', 'tuccar', 'yashka', 'meydan', 'nobet', 'baskin', 'destan', 'diyarMap', 'gate', 'hall', 'balik',
  'season', 'reports', 'news', 'onlineOpen', 'starterOpen', 'yakutMenu', 'premiumMenu', 'supportMenu', 'han', 'ahir', 'zaferAniti', 'anit', 'otag', 'clanhq', 'erisim', 'questLog'];
const SAVASLAR = [['stage', { stage: '1-1' }], ['arena', { mode: 'arena', opp: 0 }], ['banner', { mode: 'banner' }], ['anit', { mode: 'anit' }], ['depth', { mode: 'depth' }],
  ['kule', { mode: 'kule' }], ['well', { mode: 'well' }], ['siege', { mode: 'siege' }]];
(async () => {
  const sonuc = { port: PORT, halklar: {} }; let toplamHata = 0;
  for (const race of halklar.split(',')) {
    const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const H = { ag: [], konsol: [], istisna: [], istek: 0, paket: new Set() };
    p.on('response', r => { H.istek++; const u = r.url().replace(KOK, ''); if (/glb-paket|characters\/paket|anims\/paket|gp-|addons\.js|esya2\.js|svg-veri|p23-acilis|amblem-glif|hub2d-grafik5/.test(u)) H.paket.add(u.replace(/\?.*$/, ''));
      if (r.status() >= 400) H.ag.push(`${r.status()} ${u}`); });
    p.on('requestfailed', r => H.ag.push(`DÜŞTÜ ${r.url().replace(KOK, '')} ${r.failure()?.errorText || ''}`));
    p.on('console', m => { if (m.type() === 'error') H.konsol.push(m.text().slice(0, 240)); });
    p.on('pageerror', e => H.istisna.push(e.message.slice(0, 240)));
    const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
    const adim = {};
    await p.goto(`${KOK}/?gfx=high`); await p.waitForTimeout(2500);
    adim.giris = await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
    adim.olustur = !!(await p.waitForSelector('[data-o="race"]', { timeout: 20000 }).catch(() => null));
    await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
    await p.fill('#olzname', 'Ag' + (race === 'ocak' ? 'O' : 'S')); await tk('#olzgo'); await p.waitForTimeout(2500);
    await tk('#tkenter', 12000); await p.waitForTimeout(2000);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const x of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
    await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
    await p.waitForTimeout(9000); // iskeletli modeller boşta yüklenir (main.js modelleriErtele)
    adim.hub = await p.evaluate(() => document.documentElement.dataset.hub2d || (document.querySelector('#hud') ? 'hud' : null));
    adim.iskeletli_model = await p.evaluate(() => window.DD_RIGGED ?? null);
    // geliştirici eylemleri (yerel kip): seviye, aşamalar, eşya (3B modelli eşyalar dahil), kaynak, klan (kuşatma için)
    adim.dev = await p.evaluate(async () => { const C = await import('/js/ui-core.js'); const r = {};
      for (const [t, a] of [['dev.level', { lvl: 65 }], ['dev.unlock'], ['dev.give'], ['dev.gear'], ['dev.kit'], ['dev.energy'], ['clan.create', { name: 'Ag Obasi' }]]) r[t] = !!(await C.run(t, a));
      return r; });
    const kapat = () => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
    const gorselDenetim = () => p.evaluate(() => ({ kirik: [...document.querySelectorAll('img')].filter(i => i.complete && i.getAttribute('src') && i.naturalWidth === 0 && i.offsetParent).map(i => i.getAttribute('src').slice(0, 80)),
      bekleyen: [...document.querySelectorAll('img[data-gp]')].map(i => i.getAttribute('data-gp')) }));
    const ekran = [];
    for (const e of EKRANLAR) {
      const once = H.ag.length + H.konsol.length + H.istisna.length;
      const r = await p.evaluate(async e => { const C = await import('/js/ui-core.js'); if (!C.ACT[e]) return 'tanımsız'; try { await C.ACT[e]({}); return 'ok'; } catch (x) { return 'istisna: ' + String(x.message).slice(0, 100); } }, e);
      await p.waitForTimeout(1200);
      const g = await gorselDenetim(); const gor = await p.evaluate(() => document.querySelector('#win:not([hidden])') ? 'pencere' : document.querySelector('#modal:not([hidden])') ? 'modal' : 'yok');
      ekran.push({ e, r, gor, img: await p.evaluate(() => document.querySelectorAll('#win img, #modal img, .p28-full img, [class*="kh-"] img, [class*="ka-"] img').length), kirik: g.kirik, bekleyen: g.bekleyen, yeni: H.ag.length + H.konsol.length + H.istisna.length - once });
      await kapat(); await p.waitForTimeout(300);
    }
    const savas = [];
    await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
    for (const [ad, args] of SAVASLAR) {
      const once = H.ag.length + H.konsol.length + H.istisna.length;
      if (ad === 'arena') await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { await C.ACT.meydan({ tab: 'fight' }); } catch { } }), await p.waitForTimeout(1500), await kapat();
      const bas = await p.evaluate(async a => { const B = await import('/js/ui-battle.js'); try { await B.startBattle(a, true); return document.querySelector('#hud')?.hidden ? 'basladi' : 'baslamadi'; } catch (x) { return 'istisna: ' + x.message; } }, args);
      let son = false; if (bas === 'basladi') for (let i = 0; i < 120 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
      savas.push({ ad, bas, sonuc: son, yeni: H.ag.length + H.konsol.length + H.istisna.length - once });
      await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { C.ACT.hub?.(); } catch { } }); await p.waitForTimeout(1500); await kapat();
    }
    const g = await gorselDenetim();
    const R = { adim, istek: H.istek, paket_dosyalari_indi: [...H.paket].sort(), ag: [...new Set(H.ag)], konsol: [...new Set(H.konsol)], istisna: [...new Set(H.istisna)], son_gorsel: g,
      ekran_sayisi: ekran.length, acilan: ekran.filter(x => x.gor !== 'yok').length, ekran_istisna: ekran.filter(x => x.r !== 'ok' && x.r !== 'tanımsız').map(x => x.e + ': ' + x.r),
      kirik_gorsel: ekran.filter(x => x.kirik.length).map(x => ({ e: x.e, k: x.kirik })), dolmamis_paket_gorseli: ekran.filter(x => x.bekleyen.length).map(x => ({ e: x.e, b: x.bekleyen })), savas, ekran };
    R.hata = R.ag.length + R.konsol.length + R.istisna.length + R.kirik_gorsel.length + R.dolmamis_paket_gorseli.length + R.ekran_istisna.length + (R.adim.iskeletli_model ? 0 : 1);
    toplamHata += R.hata; sonuc.halklar[race] = R;
    console.log(JSON.stringify({ race, adim, istek: R.istek, ag: R.ag.length, konsol: R.konsol.length, istisna: R.istisna.length, kirik: R.kirik_gorsel.length, dolmamis: R.dolmamis_paket_gorseli.length,
      ekran: `${R.acilan}/${R.ekran_sayisi}`, savas: savas.map(s => `${s.ad}:${s.bas}${s.sonuc ? '+son' : ''}`).join(' '), paket: R.paket_dosyalari_indi.length }));
    await b.close();
  }
  sonuc.toplam_hata = toplamHata; fs.writeFileSync(out, JSON.stringify(sonuc, null, 1));
  process.exit(toplamHata ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
