// B3 108 ekran kabul çekimi (p35_cek.js türevi; ilk turdaki yanlış durumlar düzeltildi: Yükleme, Öğretici Orman, Yetenekler/Ağaçlar,
// Başarımlar/Koleksiyon, Profil oyuncu görünümü). Kullanım: node tools/p35/b3_cek.js <sancak|ocak> <çıktı_dizini> [boyutlar]
// Her ekranı gerçek oyunda açar, her boyutta JPEG çeker ve DOM denetimi (taşma, kırık resim, küçük yazı, örtülen düğme) yazar.
// Ön koşul: python3 -m http.server 8781 -d oyun-son (PORT ortam değişkeni ile değiştirilebilir).
const { chromium } = require('playwright'); const fs = require('fs');
const race = process.argv[2] || 'sancak', OUT = process.argv[3] || './cikti';
const SIZES = (process.argv[4] || '880x406,667x375,1180x820,1440x900').split(',').map(s => s.split('x').map(Number));
const ONLY = process.env.YALNIZ ? process.env.YALNIZ.split(',') : null;
fs.mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8781;
// İsteğe bağlı: DIL=en → oyunun kendi ?lang= mekanizması (i18n.js pickLang); OLCE=<js ifadesi> → her çekimde ölçüm (cek.js'teki gibi). Varsayılan: TR, ölçüm yok.
const Q = process.env.DIL ? '?lang=' + encodeURIComponent(process.env.DIL) : ''; const olcum = {};
const OLC = async (pg, ad, W, H) => { if (process.env.OLCE) (olcum[ad] ||= {})[W + 'x' + H] = await pg.evaluate(process.env.OLCE).catch(x => 'hata ' + x.message.slice(0, 80)); };
const AUDIT = () => {
  const vw = innerWidth, vh = innerHeight, o = { tasan: [], kirikResim: [], kucukYazi: 0, kucukYaziOrnek: [], ortulu: [], kesik: [], kucukDokunma: [] };
  const vis = e => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
  const root = [...document.querySelectorAll('#win:not([hidden]), #modal:not([hidden]), #p28bina, .p25bres, #hud')].filter(vis);
  const nm = e => (e.dataset?.a ? '[' + e.dataset.a + ']' : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : e.tagName) + ':' + (e.textContent || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const scrollParent = e => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p; } return null; };
  for (const r of root) for (const e of r.querySelectorAll('img')) if (vis(e) && e.complete && e.naturalWidth === 0 && e.getAttribute('src')) o.kirikResim.push(e.getAttribute('src').slice(0, 60));
  for (const r of root) for (const e of r.querySelectorAll('button, [data-a]')) {
    if (!vis(e)) continue; const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    const sp = scrollParent(e); if (sp) { const s = sp.getBoundingClientRect(); if (b.bottom < s.top || b.top > s.bottom || b.right < s.left || b.left > s.right) continue; const cy = (b.top + b.bottom) / 2; if (cy < s.top || cy > s.bottom) continue; }
    if (b.right > vw + 1 || b.bottom > vh + 1 || b.left < -1 || b.top < -1) { o.tasan.push(nm(e) + ' ' + [b.left, b.top, b.right, b.bottom].map(Math.round).join(',')); continue; }
    const cx = Math.min(vw - 1, Math.max(0, (b.left + b.right) / 2)), cy = Math.min(vh - 1, Math.max(0, (b.top + b.bottom) / 2));
    const t = document.elementFromPoint(cx, cy); if (t && t !== e && !e.contains(t) && !t.contains(e)) o.ortulu.push(nm(e) + ' ← ' + (t.className?.baseVal ?? t.className ?? t.tagName).toString().slice(0, 40));
    if (vw < 1000 && (b.width < 30 || b.height < 30) && e.tagName === 'BUTTON') o.kucukDokunma.push(nm(e) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height));
  }
  for (const r of root) for (const e of r.querySelectorAll('*')) {
    if (!vis(e)) continue; const tn = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!tn) continue;
    const s = getComputedStyle(e); const fs = parseFloat(s.fontSize);
    if (vw < 1000 && fs < 11) { o.kucukYazi++; if (o.kucukYaziOrnek.length < 6) o.kucukYaziOrnek.push(fs + 'px ' + nm(e)); }
    if ((s.overflowX === 'hidden' || s.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0) o.kesik.push(nm(e));
  }
  o.kesik = o.kesik.slice(0, 12); o.ortulu = o.ortulu.slice(0, 12); o.tasan = o.tasan.slice(0, 12); o.kucukDokunma = o.kucukDokunma.slice(0, 12);
  const w = document.querySelector('#win:not([hidden])'), m = document.querySelector('#modal:not([hidden])');
  o.baslik = (w ? (w.querySelector('header h2')?.textContent || '') : m ? (m.querySelector('h2,h3')?.textContent || '') : '').replace(/\s+/g, ' ').trim().slice(0, 50);
  o.yer = document.documentElement.dataset.place || ''; return o;
};
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: SIZES[0][0], height: SIZES[0][1] }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const err = []; let cur = 'acilis';
  p.on('pageerror', e => err.push(cur + ' JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push(cur + ' C: ' + m.text().slice(0, 200)); });
  p.on('requestfailed', r => { if (!/favicon/.test(r.url())) err.push(cur + ' AĞ: ' + r.url().slice(-80) + ' ' + (r.failure()?.errorText || '')); });
  p.on('response', r => { if (r.status() >= 400) err.push(cur + ' HTTP ' + r.status() + ' ' + r.url().slice(-80)); });
  const rap = {};
  const cek = async (ad, hazir) => {
    if (ONLY && !ONLY.includes(ad)) return; cur = ad; rap[ad] = {};
    for (const [W, H] of SIZES) {
      await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(+(process.env.BEKLE || 1800));
      if (hazir) await hazir().catch(() => {});
      await p.screenshot({ path: `${OUT}/${ad}_${race}_${W}x${H}.jpg`, type: 'jpeg', quality: 72 }).catch(x => err.push('çekim ' + x.message));
      rap[ad][W + 'x' + H] = await p.evaluate(AUDIT).catch(x => ({ hata: x.message })); await OLC(p, ad, W, H);
    }
    await p.setViewportSize({ width: SIZES[0][0], height: SIZES[0][1] }); await p.waitForTimeout(600);
  };
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const C = (fn, arg) => p.evaluate(async ([fn, arg]) => { const C = await import('/js/ui-core.js'); try { const r = await (new Function('C', 'arg', 'return (' + fn + ')(C, arg)'))(C, arg); return r === undefined ? 'ok' : r; } catch (x) { return 'istisna: ' + x.message; } }, [fn, arg]);
  const kapat = async () => { await C(`async C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } if (document.querySelector('#p28bina')) C.ACT.binaKapat?.(); C.closeWin(true); C.hooks.hud(); }`); await p.waitForTimeout(500); };
  // ---- açılış akışı ----
  // Yükleme ekranı kısa ömürlü: her ölçüde taze sayfada, #loading hazır olmadan ve ilerleme çubuğu görünürken çekilir
  if (!ONLY || ONLY.includes('Ortak_Yukleme')) { cur = 'Ortak_Yukleme'; rap[cur] = {}; for (const [W, H] of SIZES) { const c2 = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const q = await c2.newPage();
      await q.goto(`http://localhost:${PORT}/${Q}`, { waitUntil: 'commit' }); await q.waitForSelector('.ld-bar', { timeout: 15000 }).catch(() => {}); await q.waitForTimeout(+(process.env.YUKLE_MS || 900)); // B3 tur 3 (G4): .ld-bar görünür + 900 ms, .ready'den önce
      await q.screenshot({ path: `${OUT}/Ortak_Yukleme_${race}_${W}x${H}.jpg`, type: 'jpeg', quality: 72 }); rap[cur][W + 'x' + H] = await q.evaluate(AUDIT).catch(x => ({ hata: x.message })); await OLC(q, cur, W, H);
      rap[cur][W + 'x' + H].hazir = await q.evaluate(() => !!document.querySelector('#loading.ready')); await c2.close(); } }
  await p.goto(`http://localhost:${PORT}/${Q}`); await p.waitForTimeout(6000);
  await p.waitForSelector('.ld-go, .sv-go', { timeout: 30000 }).catch(() => {});
  await tk('.ld-go', 15000); await p.waitForTimeout(2500);
  await cek('Ortak_Sunucu_Secimi');
  await tk('.sv-go', 6000); await p.waitForTimeout(2000);
  await p.waitForSelector('[data-o="race"]', { timeout: 40000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race); await p.waitForTimeout(2500);
  await p.fill('#olzname', race === 'ocak' ? 'Thrak' : 'Ardanver');
  await cek('Karakter_Olusturma');
  await tk('#olzgo'); await p.waitForTimeout(3500);
  await p.waitForSelector('#tkenter', { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(+(process.env.KARSEC_MS || 5000)); // B3 tur 4 (G4): logo/bilgi paneli belirme animasyonu; 2500 ms'de yarım soluk yakalanıyordu (≥5000 ms)
  await cek('Karakter_Secme');
  await tk('#tkenter', 12000); await p.waitForTimeout(6000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => [ 'Geç', globalThis.DD_I18N?.t?.('Geç') ].includes(b.textContent.trim()))?.click()); await p.waitForTimeout(3500);
  await p.waitForSelector('.p26o-ileri', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(700); // B3 tur 3 (G4): Yashka 1/4, .p26o-ileri + ≈2500 ms
  await cek('Ogretici_Orman');
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { const S = new Set(['Atla', 'Evet', 'Tamam', 'Onayla', 'Evet, atla', 'Öğreticiyi atla'].map(w => globalThis.DD_I18N?.t?.(w))); for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if ((/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) || S.has(b.textContent.trim())) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
  await kapat(); await p.waitForTimeout(5000);
  // ---- kayıt hazırlığı (yerel deneme komutları; kurallar değişmez) ----
  const hz = await C(`async C => { const out = []; for (const [t, a] of [['dev.level', { lvl: 53 }], ['dev.give'], ['dev.gear'], ['dev.unlock']]) out.push(t + ':' + (await C.run(t, a || {}) ? 'ok' : 'yok')); localStorage.setItem('dd_starter_' + (document.querySelector('.s2-nm')?.textContent.trim()), '1'); return out.join(' '); }`);
  console.log('hazırlık', hz); await p.waitForTimeout(2000); await kapat(); await C(`C => C.ACT.hub()`); await p.waitForTimeout(5000); await kapat();
  await cek('Baskent_Ana_Ekran_HUD');
  const EK = [
    ['Menu_Cekmecesi', 'drawer'], ['Ahir_Ic_Mekan', 'ahir'], ['Ansiklopedi_Rehber', 'rehber'], ['Arkadaslar', 'friends'], ['Ayarlar_Grafik_Onizleme', 'settings', { tab: 'gfx' }],
    ['Bagimsiz_Canta', 'bag'], ['Balik_Tut', 'balik'], ['Basarimlar_Koleksiyon', 'achs', { tab: 'collection' }], ['Bildirimler', 'notifs'], ['Buyuk_Ors', 'anvil'], ['Cevrimici_Oduller', 'onlineOpen'],
    ['Diyar_Haritasi', 'diyarMap'], ['Diyarin_Hali', 'worldInfo'], ['Duyurular', 'news'], ['Han', 'han'], ['Iksirci_Maelis', 'iksir'], ['Kader_Carki', 'wheel'], ['Karaborsa', 'karaborsa'],
    ['Karakter_Ustalik', 'party', { tab: 'eq' }], ['Yetenekler_Agac', 'party', { tab: 'skill' }], ['Klan', 'clan'], ['Kral_Otagi', 'otag'], ['Kristal_Nobeti', 'nobet'], ['Maden', 'mine'],
    ['Meydan_Dovus', 'meydan', { tab: 'fight' }], ['Meydan_Marketi', 'meydan', { tab: 'shop' }], ['Meydan_San_Divani', 'meydan', { tab: 'san' }], ['Meydan_Sezonu', 'season'],
    ['Oyuncu_Pazari', 'market', { sub: 'buy' }], ['PVE_Bolgeler', 'gate', { tab: 'zones' }], ['PVE_Zindanlar', 'gate', { tab: 'dungeons' }], ['PVE_Dunya_Baskini', 'gate', { tab: 'events' }],
    ['Posta', 'mail'], ['Premium', 'premium'], ['Profil', 'profile'], ['Promosyon_Kodu', 'promoMenu'], ['Saman_Yashka_Diyalogu', 'yashka'], ['Siralama', 'rank'], ['Sohbet', 'chatOpen'],
    ['Takvim_Yedi_Gun', 'calendar', { tab: 'n7' }], ['Tas_Yemini', 'monument'], ['Tuccar_Halvor', 'tuccar'], ['Vahran_Destani', 'destan'], ['Yakut_Al', 'yakutMenu'],
  ];
  // B3 tur 3 (G3/G5/G1 çekim notları): iç mekân NPC balonu (ic-mekan.js sozHtml) açılıştan ~6,5 sn sonra söner. Tek açılışla yalnız ilk ölçü
  // balonlu çıkar; bu ekranlar her ölçüde kapatılıp yeniden açılır ve balon görünürken (G3: 1,5–1,8 sn; Örs ≥2,2 sn çizim) çekilir.
  // B3 tur 4 (G1): Oyuncu Pazarı her zaman 'Satın al' sekmesinde açılır (ACT.pazar son alt sekmeyi korur); satır sayısı ölçüye göre, küçültmede yeniden kurulur (ui-town.js resize).
  const BALON = { Klan: 1650, Kral_Otagi: 1650, Diyar_Haritasi: 1650, Han: 1700, Ahir_Ic_Mekan: 1700, Karaborsa: 1800, Buyuk_Ors: 2200 };
  const sonuc = {};
  for (const [ad, act, arg] of EK) {
    if (ONLY && !ONLY.includes(ad)) continue;
    if (ad === 'Profil') await p.evaluate(() => localStorage.setItem('dd_dev', '0')); // oyuncu görünümü: geliştirici test paneli kapalı (api.js devUI)
    cur = ad; const r = await C(`async (C, a) => { if (!C.ACT[a[0]]) return 'tanımsız'; await C.ACT[a[0]](a[1] || {}); }`, [act, arg]);
    if (ad === 'Yetenekler_Agac') await p.evaluate(() => document.querySelector('[data-a="skv"][data-id="tree"]')?.click());
    if (ad === 'Kristal_Nobeti') sonuc.Kristal_Nobeti_dakika = await p.evaluate(() => new Date().getMinutes()); // faz saate bağlı (G2: 0–15 sürüyor, 15–20 kayıt açık)
    const yeniden = BALON[ad] && (async () => { await kapat(); await C(`async (C, a) => { await C.ACT[a[0]](a[1] || {}); }`, [act, arg]); await p.waitForTimeout(BALON[ad]); });
    await p.waitForTimeout(2500); sonuc[ad] = r; await cek(ad, yeniden || undefined); await kapat();
    if (ad === 'Profil') await p.evaluate(() => localStorage.removeItem('dd_dev'));
    const hub = await p.evaluate(() => document.documentElement.dataset.place || ''); if (hub && hub !== 'baskent' && hub !== 'capital') { await C(`C => C.ACT.hub()`); await p.waitForTimeout(3000); }
  }
  // Yemin Pazarı (çarşı) ve Klan Obası
  if (!ONLY || ONLY.includes('Yemin_Pazari_HUD')) { cur = 'Yemin_Pazari_HUD'; await C(`C => C.ACT.goCarsi()`); await p.waitForTimeout(6000); await kapat(); await cek('Yemin_Pazari_HUD'); await C(`C => C.ACT.goCarsi()`); await p.waitForTimeout(5000); }
  if (!ONLY || ONLY.includes('Klan_Obasi_HUD')) { cur = 'Klan_Obasi_HUD'; const k = await C(`async C => { const nm = document.createElement('input'); nm.id = 'cname'; nm.value = '${race === 'ocak' ? 'Kara Ocak' : 'Ak Sancak'}'; nm.hidden = true; document.body.append(nm); const r = await C.run('clan.create', { name: nm.value }); nm.remove(); return r ? 'kuruldu' : 'kurulamadı'; }`); console.log('klan', k); await kapat(); await C(`C => C.ACT.goKlan()`); await p.waitForTimeout(6000); await kapat(); await cek('Klan_Obasi_HUD'); await C(`C => C.ACT.hub()`); await p.waitForTimeout(4000); }
  // Savaş: VS → savaş içi → sonuç
  if (!ONLY || ONLY.some(x => /^Savas_/.test(x))) {
    await p.evaluate(() => localStorage.setItem('dd_oto', '1')); cur = 'Savas_Oncesi_VS';
    await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`); await p.waitForTimeout(3000); await cek('Savas_Oncesi_VS');
    await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(4500); cur = 'Savas_Ici_Minimum_HUD';
    // savaş içinde boyut değiştirmek savaşı bozmaz; tek tek çek (her boyutta kısa bekleme)
    for (const [W, H] of SIZES) { await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/Savas_Ici_Minimum_HUD_${race}_${W}x${H}.jpg`, type: 'jpeg', quality: 72 }); (rap.Savas_Ici_Minimum_HUD ||= {})[W + 'x' + H] = await p.evaluate(AUDIT).catch(x => ({ hata: x.message })); await OLC(p, 'Savas_Ici_Minimum_HUD', W, H); }
    await p.setViewportSize({ width: SIZES[0][0], height: SIZES[0][1] });
    let son = false; for (let i = 0; i < 150 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
    console.log('savaş sonucu', son); await p.waitForTimeout(3000); await cek('Savas_Sonucu_Zafer');
  }
  fs.writeFileSync(`${OUT}/denetim_${race}.json`, JSON.stringify({ race, sonuc, err, rap }, null, 1));
  if (process.env.OLCE) fs.writeFileSync(`${OUT}/olcum_${race}.json`, JSON.stringify(olcum, null, 1));
  console.log('ERR', err.length, JSON.stringify(err.slice(0, 20))); await b.close();
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
