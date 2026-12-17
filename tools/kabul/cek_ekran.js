// Kullanıcı kabul paketi: GÜNCEL oyundan ekran çekimi (P35 ekran listesi + etkinlik/mod ekranları), iki boyut.
// Kullanım: PORT=8811 NODE_PATH=/opt/npm-tools/node_modules node tools/kabul/cek_ekran.js <sancak|ocak> <ham_dizin>
// Temel: docs/fable/kanit/p35/araclar/p35_cek.js (aynı yol ve deneme komutları; kural değişmez, yalnız yerel deneme kaydı).
// Devam ettirilebilir: dosyası (her boyutta) zaten olan ekran yeniden çekilmez (gezinme yine yapılır). Tek tarayıcı örneği.
const { chromium } = require('playwright'); const fs = require('fs');
const race = process.argv[2] || 'sancak', OUT = process.argv[3] || './ham';
const SIZES = (process.env.BOYUT || '880x406,667x375').split(',').map(s => s.split('x').map(Number));
const PORT = process.env.PORT || 8811, BEKLE = +(process.env.BEKLE || 2000);
fs.mkdirSync(OUT, { recursive: true });
const dosya = (ad, W, H) => `${OUT}/${ad}_${race}_${W}x${H}.jpg`;
const var_ = ad => SIZES.every(([W, H]) => fs.existsSync(dosya(ad, W, H)));
// Önceki tam çekim kaydı varsa ve listelediği bütün dosyalar duruyorsa tarayıcı hiç açılmaz (yeniden çekmek için: uret.mjs --taze-cekim)
{ const kf = `${OUT}/cekim_${race}.json`; if (fs.existsSync(kf)) { try { const j = JSON.parse(fs.readFileSync(kf, 'utf8')); const l = [...(j.cekilen || []), ...(j.atlanan || [])];
  if (l.length >= 60 && !(j.err || []).length && l.every(var_)) { console.log('tam çekim önbellekte (' + l.length + ' ekran), atlandı'); process.exit(0); } } catch { } } }
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: SIZES[0][0], height: SIZES[0][1] }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000); const err = []; let cur = 'acilis';
  p.on('pageerror', e => err.push(cur + ' JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push(cur + ' C: ' + m.text().slice(0, 200)); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) err.push(cur + ' HTTP ' + r.status() + ' ' + r.url().slice(-80)); });
  const rap = { race, tarih: new Date().toISOString(), cekilen: [], atlanan: [], sonuc: {} };
  const cek = async (ad, hazir) => {
    if (var_(ad)) { rap.atlanan.push(ad); return; } cur = ad;
    for (const [W, H] of SIZES) {
      await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(BEKLE);
      if (hazir) await hazir().catch(() => {});
      await p.screenshot({ path: dosya(ad, W, H), type: 'jpeg', quality: 90 }).catch(x => err.push('çekim ' + x.message));
    }
    rap.cekilen.push(ad); await p.setViewportSize({ width: SIZES[0][0], height: SIZES[0][1] }); await p.waitForTimeout(600);
  };
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const C = (fn, arg) => p.evaluate(async ([fn, arg]) => { const C = await import('/js/ui-core.js'); try { const r = await (new Function('C', 'arg', 'return (' + fn + ')(C, arg)'))(C, arg); return r === undefined ? 'ok' : r; } catch (x) { return 'istisna: ' + x.message; } }, [fn, arg]);
  const kapat = async () => { await C(`async C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } if (document.querySelector('#p28bina')) C.ACT.binaKapat?.(); C.closeWin(true); C.hooks.hud?.(); }`); await p.waitForTimeout(500); };
  const hubaDon = async () => { const y = await p.evaluate(() => document.documentElement.dataset.place || ''); if (y && y !== 'baskent' && y !== 'capital') { await C(`C => C.ACT.hub()`); await p.waitForTimeout(3500); } };
  // ---- açılış akışı ----
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(6000);
  await p.waitForSelector('.ld-go', { timeout: 90000 }).catch(() => {});
  await cek('Ortak_Yukleme');
  await tk('.ld-go', 30000); await p.waitForTimeout(2500);
  await cek('Ortak_Sunucu_Secimi');
  await tk('.sv-go', 10000); await p.waitForTimeout(2000);
  await p.waitForSelector('[data-o="race"]', { timeout: 90000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race); await p.waitForTimeout(2500);
  await p.fill('#olzname', race === 'ocak' ? 'Thrak' : 'Ardanver');
  await cek('Karakter_Olusturma');
  await tk('#olzgo'); await p.waitForTimeout(3500);
  await p.waitForSelector('#tkenter', { timeout: 30000 }).catch(() => {});
  await cek('Karakter_Secme');
  await tk('#tkenter', 30000); await p.waitForTimeout(7000);
  await cek('Ogretici_Orman');
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
  await kapat(); await p.waitForTimeout(5000);
  // ---- kayıt hazırlığı (yerel deneme komutları; kurallar değişmez) ----
  rap.hazirlik = await C(`async C => { const out = []; for (const [t, a] of [['dev.level', { lvl: 53 }], ['dev.give'], ['dev.gear'], ['dev.unlock']]) out.push(t + ':' + (await C.run(t, a || {}) ? 'ok' : 'yok')); localStorage.setItem('dd_starter_' + (document.querySelector('.s2-nm')?.textContent.trim()), '1'); return out.join(' '); }`);
  await p.waitForTimeout(2000); await kapat(); await C(`C => C.ACT.hub()`); await p.waitForTimeout(5000); await kapat();
  await cek('Baskent_Ana_Ekran_HUD');
  const EK = [ // P35 listesi (docs/fable/P35_KARSILASTIRMA.json) + etkinlik/mod ekranları (test/tarayici/kapanis.js dil evresi)
    ['Menu_Cekmecesi', 'drawer'], ['Ahir_Ic_Mekan', 'ahir'], ['Ansiklopedi_Rehber', 'rehber'], ['Arkadaslar', 'friends'], ['Ayarlar_Grafik_Onizleme', 'settings', { tab: 'gfx' }],
    ['Bagimsiz_Canta', 'bag'], ['Balik_Tut', 'balik'], ['Basarimlar_Koleksiyon', 'achs'], ['Bildirimler', 'notifs'], ['Buyuk_Ors', 'anvil'], ['Cevrimici_Oduller', 'onlineOpen'],
    ['Diyar_Haritasi', 'diyarMap'], ['Diyarin_Hali', 'worldInfo'], ['Duyurular', 'news'], ['Han', 'han'], ['Iksirci_Maelis', 'iksir'], ['Kader_Carki', 'wheel'], ['Karaborsa', 'karaborsa'],
    ['Karakter_Ustalik', 'party', { tab: 'eq' }], ['Yetenekler_Agac', 'party', { tab: 'skill' }], ['Klan', 'clan'], ['Kral_Otagi', 'otag'], ['Kristal_Nobeti', 'nobet'], ['Maden', 'mine'],
    ['Meydan_Dovus', 'meydan', { tab: 'fight' }], ['Meydan_Marketi', 'meydan', { tab: 'shop' }], ['Meydan_San_Divani', 'meydan', { tab: 'san' }], ['Meydan_Sezonu', 'season'],
    ['Oyuncu_Pazari', 'pazar'], ['PVE_Bolgeler', 'gate', { tab: 'zones' }], ['PVE_Zindanlar', 'gate', { tab: 'dungeons' }], ['PVE_Dunya_Baskini', 'gate', { tab: 'events' }],
    ['Posta', 'mail'], ['Premium', 'premium'], ['Profil', 'profile'], ['Promosyon_Kodu', 'promoMenu'], ['Saman_Yashka_Diyalogu', 'yashka'], ['Siralama', 'rank'], ['Sohbet', 'chatOpen'],
    ['Takvim_Yedi_Gun', 'calendar', { tab: 'n7' }], ['Tas_Yemini', 'monument'], ['Tuccar_Halvor', 'tuccar'], ['Vahran_Destani', 'destan'], ['Yakut_Al', 'yakutMenu'],
    // ek: etkinlikler / modlar / raporlar
    ['Ek_Sancak_Savasi', 'mode', { m: 'banner' }], ['Ek_Anit_Savasi', 'anit'], ['Ek_Hisar_Kusatmasi', 'mode', { m: 'siege' }], ['Ek_Kul_Kulesi', 'mode', { m: 'kule' }],
    ['Ek_Gok_Yarigi', 'mode', { m: 'rift' }], ['Ek_Avci_Seferi', 'mode', { m: 'well' }], ['Ek_Dunya_Baskini', 'baskin'], ['Ek_Raporlar', 'reports'],
  ];
  for (const [ad, act, arg] of EK) {
    if (var_(ad)) { rap.atlanan.push(ad); continue; }
    cur = ad; const r = await C(`async (C, a) => { if (!C.ACT[a[0]]) return 'tanımsız'; await C.ACT[a[0]](a[1] || {}); }`, [act, arg]);
    await p.waitForTimeout(2800); rap.sonuc[ad] = r; await cek(ad); await kapat(); await hubaDon();
  }
  if (!var_('Yemin_Pazari_HUD')) { cur = 'Yemin_Pazari_HUD'; await C(`C => C.ACT.goCarsi()`); await p.waitForTimeout(7000); await kapat(); await cek('Yemin_Pazari_HUD'); await C(`C => C.ACT.hub()`); await p.waitForTimeout(5000); await kapat(); }
  if (!var_('Klan_Obasi_HUD')) { cur = 'Klan_Obasi_HUD'; rap.klan = await C(`async C => { const r = await C.run('clan.create', { name: '${race === 'ocak' ? 'Kara Ocak' : 'Ak Sancak'}' }); return r ? 'kuruldu' : 'kurulamadı'; }`); await kapat(); await C(`C => C.ACT.goKlan()`); await p.waitForTimeout(7000); await kapat(); await cek('Klan_Obasi_HUD'); await C(`C => C.ACT.hub()`); await p.waitForTimeout(4000); }
  if (!['Savas_Oncesi_VS', 'Savas_Ici_Minimum_HUD', 'Savas_Sonucu_Zafer'].every(var_)) {
    await p.evaluate(() => localStorage.setItem('dd_oto', '1')); cur = 'Savas_Oncesi_VS';
    await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`); await p.waitForTimeout(3500); await cek('Savas_Oncesi_VS');
    await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(4500); cur = 'Savas_Ici_Minimum_HUD';
    for (const [W, H] of SIZES) { await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(1500); await p.screenshot({ path: dosya('Savas_Ici_Minimum_HUD', W, H), type: 'jpeg', quality: 90 }); }
    await p.setViewportSize({ width: SIZES[0][0], height: SIZES[0][1] });
    let son = false; for (let i = 0; i < 200 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
    rap.savasSonucu = son; await p.waitForTimeout(3000); await cek('Savas_Sonucu_Zafer');
  }
  rap.err = err; fs.writeFileSync(`${OUT}/cekim_${race}.json`, JSON.stringify(rap, null, 1));
  console.log('çekilen', rap.cekilen.length, 'atlanan', rap.atlanan.length, 'HATA', err.length); await b.close();
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
