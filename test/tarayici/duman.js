// Gerçek tarayıcı duman/regresyon testi (Playwright, Chromium).
// Kullanım: python3 -m http.server 8765 -d oyun-son &  ;  node test/tarayici/duman.js <sancak|ocak> <çıktı.json> [W=880] [H=406] [ekranlar virgüllü|hepsi|yok] [gfx=low|med|high, boş=varsayılan]
// Ölçer: başkente kadar ağ aktarımı (bayt, istek), JS yığını, JS hataları, her ekranın açılması, bir gerçek savaş (1-1).
// Taze tarayıcı bağlamı = boş önbellek + boş localStorage (soğuk açılış).
// Beklemeler İLERLEME tabanlı (test/tarayici/ilerleme.js, docs/fable/regresyon/DUZELTME.md): zorunlu öğeler ve savaş sonucu, sayfa/oyun
// ilerledikçe beklenir; ilerleme durursa ASKI (KALDI, kanıtlı). YAPAY_ASKI=1: savaş başında çizim döngüsü dondurulur (testin askıyı yakaladığı gösterilir).
const { chromium } = require('playwright'); const fs = require('fs'); const IL = require('./ilerleme.js');
const [, , race = 'sancak', out = 'duman.json', W = '880', H = '406', only = 'hepsi', gfx = ''] = process.argv;
const HEPSI = ['bag', 'karakter', 'party', 'quests', 'shop', 'clan', 'mail', 'market', 'pazar', 'settings', 'rank', 'friends', 'notifs', 'calendar', 'codex', 'rehber', 'achs', 'titles', 'premium', 'profile', 'server', 'wheel', 'anvil', 'mine', 'iksir', 'monument', 'karaborsa', 'tuccar', 'yashka', 'meydan', 'nobet', 'baskin', 'destan', 'diyarMap', 'gate', 'hall', 'balik', 'savas', 'season', 'reports', 'news', 'onlineOpen', 'starterOpen', 'yakutMenu', 'premiumMenu', 'supportMenu', 'rankMenu', 'titlesMenu', 'friendsMenu', 'gateMenu', 'otag', 'clanhq', 'erisim', 'questLog', 'promoMenu', 'chatOpen', 'drawer', 'otagMenu', 'mnMain', 'czArena', 'czHall', 'czMarket', 'gateZones', 'gatePvp', 'gateEvents', 'gateDestan', 'gateKlan', 'hotbar', 'modInfo', 'worldInfo', 'chatMenu', 'quick'];
const EKRAN = only === 'yok' ? [] : only === 'hepsi' ? HEPSI : only.split(',');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, ...(process.env.SW_ENGEL ? { serviceWorkers: 'block' } : {}) });
  const p = await ctx.newPage(); const I = IL.kur(p); await I.hazir; const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Performance.enable');
  const net = { bayt: 0, istek: 0, tur: {} }, url = {}, boy = {}; let olcuyor = true;
  cdp.on('Network.loadingFinished', e => { if (olcuyor) { net.bayt += e.encodedDataLength; net.istek++; boy[e.requestId] = e.encodedDataLength; } });
  const kim = {}; cdp.on('Network.requestWillBeSent', e => { url[e.requestId] = e.request.url.replace(/^https?:\/\/[^/]+/, ''); const st = e.initiator?.stack; const fr = []; for (let s = st; s && fr.length < 6; s = s.parent) for (const c of s.callFrames || []) if (fr.length < 6) fr.push((c.url || '').replace(/^.*\//, '') + ':' + c.lineNumber + ' ' + c.functionName); kim[e.requestId] = fr.join(' < '); });
  cdp.on('Network.responseReceived', e => { if (olcuyor) { const t = e.type || 'Other'; net.tur[t] = (net.tur[t] || 0) + 1; } });
  const err = []; p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  p.on('response', async r => { if (r.status() >= 400 && /\/api\//.test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 160); } catch { } err.push('API ' + r.status() + ' ' + r.url().replace(/^.*\/api/, '/api') + ' ' + (r.request().postData() || '').slice(0, 80) + ' → ' + b); } });
  p.on('requestfailed', r => { if (/favicon/.test(r.url()) || (/\/audio\//.test(r.url()) && /ERR_ABORTED/.test(r.failure()?.errorText || ''))) return; /* ses akışını oyun bilinçli keser (müzik değişimi): hata değil */ err.push('AĞ: ' + r.url().slice(-80) + ' ' + (r.failure()?.errorText || '')); });
  // akış adımı: hedef öğe YA DA akışın sonraki durumlarından biri gelene dek ilerleme tabanlı bekle; hedef geldiyse tıkla
  const tkI = async (sel, sonraki, durgunSn = 30) => { const r = await IL.secici(p, I, [sel, ...sonraki], { durgunSn }); if (!r.tamam) { (adim.askilar ||= []).push(r); return false; } if (r.deger !== sel) return false; await p.evaluate(s => document.querySelector(s)?.click(), sel); return true; };
  const tk = async (sel, ms = 8000) => { try { /* yalnız İSTEĞE BAĞLI öğe yoklaması (yokluğu ilerlemeyle kanıtlanamaz) */ await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const t0 = Date.now(); const adim = {};
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (gfx ? '?gfx=' + gfx : '')); await p.waitForTimeout(2500);
  adim.giris = await tkI('.ld-go', ['.sv-go', '#giris form', '[data-o="race"]']); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  // Sunucuya bağlı derleme (DD_LOCAL=false): giriş ekranında hesap aç (SUNUCU_KULLANICI ortam değişkeni ya da rastgele)
  if (await p.waitForSelector('#giris form', { timeout: 4000 }).catch(() => null)) {
    const u = process.env.SUNUCU_KULLANICI || ('t' + Date.now().toString(36)).slice(0, 20);
    await p.evaluate(() => document.querySelector('#giris [data-m="register"]').click()); await p.waitForTimeout(300);
    await p.fill('#giris [name=user]', u); await p.fill('#giris [name=pass]', 'gizli1234'); await p.fill('#giris [name=pass2]', 'gizli1234');
    await p.evaluate(() => document.querySelector('#giris .gr-go').click()); await p.waitForTimeout(2000);
    adim.sunucuGiris = !(await p.$('#giris')); await tk('.ld-go', 4000); await tk('.sv-go', 4000);
  }
  adim.olustur = (await IL.secici(p, I, '[data-o="race"]', { durgunSn: 30 })).tamam;
  // ırk düğmesi: ekran yeniden çizilirken bulunamayabilir; tıklama başarılı olana dek ilerleme tabanlı dene
  await IL.bekle({ ad: 'ırk seçimi', kosul: () => p.evaluate(r => { const b = [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0]; if (!b) return false; b.click(); return true; }, race), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } } });
  await p.fill('#olzname', 'Duman' + (race === 'ocak' ? 'O' : 'S')); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tkI('#tkenter', ['#hud', 'html[data-hub2d]']); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.waitForTimeout(+(process.env.BEKLE_MS || 4000)); // başkent sahnesi ve tembel paketler otursun (F-013 uzun ölçüm: BEKLE_MS=30000)
  const hubB = await IL.bekle({ ad: 'başkent', kosul: () => p.evaluate(() => document.documentElement.dataset.hub2d || (document.querySelector('#hud') ? 'hud' : null)), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: () => I.ekran() });
  adim.hub = hubB.tamam ? hubB.deger : null; if (!hubB.tamam) adim.hub_bekleme = hubB;
  olcuyor = false;
  const CEK = process.env.CEKIM_DIZIN; const cek = async ad => { if (CEK) { fs.mkdirSync(CEK, { recursive: true }); await p.screenshot({ path: `${CEK}/${race}_${W}x${H}_${ad}.png` }).catch(() => {}); } }; await cek('00_hub'); // Fable: isteğe bağlı ekran görüntüsü
  const pm = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const hubOlcu = { bayt: net.bayt, MB: +(net.bayt / 1048576).toFixed(2), istek: net.istek, tur: net.tur, jsYigin_MB: +(pm.JSHeapUsedSize / 1048576).toFixed(1), enBuyuk: Object.entries(boy).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, v]) => [url[k], +(v / 1048576).toFixed(2), kim[k] || '']), sure_sn: +((Date.now() - t0) / 1000).toFixed(1) };
  const hubHata = err.length;
  const kapat = () => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
  const ekran = [];
  for (const e of EKRAN) {
    const once = err.length;
    const r = await p.evaluate(async e => { const C = await import('/js/ui-core.js'); if (!C.ACT[e]) return 'tanımsız'; try { await C.ACT[e]({}); return 'ok'; } catch (x) { return 'istisna: ' + String(x.message).slice(0, 100); } }, e);
    await p.waitForTimeout(700);
    const gor = await p.evaluate(() => { const w = document.querySelector('#win:not([hidden])'), m = document.querySelector('#modal:not([hidden])'); return w ? 'pencere' : m ? 'modal' : 'yok'; });
    await cek(e); ekran.push({ e, r, gor, yeniHata: err.slice(once) }); await kapat(); await p.waitForTimeout(300);
  }
  // gerçek savaş: 1-1 aşaması, OTO
  let savas = null, savasVs = null;
  try {
    // dd_speed=3: oyunun kendi hız tercihi (PvE'de clock.scale 3×; combat.js) — savaşın oyun saati ~35 sn → ~12 sn, kare hızına bağımlılık azalır
    await p.evaluate(() => { localStorage.setItem('dd_oto', '1'); localStorage.setItem('dd_speed', '3'); });
    const once = err.length;
    const r = await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { await C.ACT.stage({ id: '1-1' }); return 'ok'; } catch (x) { return 'istisna: ' + x.message; } });
    const vsB = await IL.secici(p, I, '#win .vs2, #win .stage-brief', { ad: 'VS ekranı', durgunSn: 30 });
    const vs = vsB.tamam;
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
    await p.waitForTimeout(1000); const hiz = await p.evaluate(async () => (await import('/js/engine3d.js')).clock.scale).catch(() => null); // savaşta etkin hız (dd_speed)
    if (process.env.YAPAY_ASKI) { await p.waitForTimeout(3000); await IL.yapayAski(p); }
    // savaş sonucu: kare sayacı 30 sn ya da motor saati 60 sn ilerlemezse ASKI; ilerliyorsa sabit toplam tavan olmadan bekle
    const bek = await IL.savasSonu(p, I, { ad: 'savaş 1-1' }); const son = bek.tamam;
    savasVs = vs;
    savas = { r, vs: savasVs, sonuc: son, sure_sn: bek.sure_sn, bekleme: son ? undefined : bek, hiz, zafer: await p.evaluate(() => !!document.querySelector('.p25bres.zafer')), yeniHata: err.slice(once) };
  } catch (x) { savas = { r: 'test istisnası ' + x.message }; }
  const sonuc = { race, W: +W, H: +H, adim, hub: hubOlcu, hubHata, err: [...new Set(err)].slice(0, 60), ekranSayisi: ekran.length, acilan: ekran.filter(x => x.gor !== 'yok').length, istisna: ekran.filter(x => x.r !== 'ok'), hataliEkran: ekran.filter(x => x.yeniHata.length), savas, ekran };
  fs.writeFileSync(out, JSON.stringify(sonuc, null, 1));
  console.log(JSON.stringify({ race, adim, hub: hubOlcu, hubHata, ekran: `${sonuc.acilan}/${sonuc.ekranSayisi}`, istisna: sonuc.istisna.length, hataliEkran: sonuc.hataliEkran.map(x => x.e), savas: savas && { r: savas.r, vs: savas.vs, sonuc: savas.sonuc, sure_sn: savas.sure_sn, hiz: savas.hiz, hukum: savas.bekleme?.hukum, zafer: savas.zafer, hata: savas.yeniHata?.length }, toplamHata: err.length }));
  await b.close();
})();
