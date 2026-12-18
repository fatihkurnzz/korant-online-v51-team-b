// Mobil açılış ölçümü (docs/fable/PERFORMANS.md "Ölçüm koşulları"). Tarayıcı EMÜLASYONUDUR; gerçek telefon ölçümü değildir.
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node tools/perf/acilis_olc.js <URL> <çıktı.json> [tekrar=3]
//   Ortam: AG=yavas4g|yok  CPU=4  VW=667x375  ETIKET=...  GERCEK_TIK=1 (ilk ekran düğmesine gerçek fare tıklaması)
// Koşullar (AG=yavas4g): iniş 1,6 Mbit/sn (200 000 B/sn), çıkış 750 kbit/sn (93 750 B/sn), istek başına gecikme 150 ms (CDP
// Network.emulateNetworkConditions; Lighthouse "yavaş 4G" ile aynı değerler), CPU 4× yavaşlatma (Emulation.setCPUThrottlingRate),
// 667×375 görüntü alanı, dpr 1. Servis çalışanı engelli (HTTP önbelleği ölçülür). Her tekrar YENİ bağlamda: soğuk açılış (boş HTTP
// önbelleği) → başkente kadar; ardından aynı bağlamda sayfa yeniden açılır: sıcak açılış (dolu HTTP önbelleği) → başkente kadar.
// Kayıtlı oyuncu: hazırlık bağlamında (kısıtsız) karakter açılır, localStorage ölçüm bağlamına aktarılır.
// Ölçülen anlar (gezinme başından, ms): ilk boyama (FCP), ilk etkileşimli ekran (sunucu seçimi düğmesi .sv-go/.ld-go görünür ve
// tıklanabilir), karakter seçimi (#tkenter; .sv-go görünür görünmez tıklanır = en hızlı kullanıcı), başkent (HUD + yer kimliği, ana iş
// parçacığı yanıt veriyor). Ağ: her istek için başlangıç/bitiş/aktarılan bayt/tür (şelale), ilk ekrana dek ve başkente dek toplamlar.
const { chromium } = require('playwright'); const fs = require('fs'); const os = require('os');
const [, , URL0, OUT = 'acilis.json', TEKRAR = '3'] = process.argv;
const AG = process.env.AG || 'yavas4g', CPU = +(process.env.CPU || 4), [VW_W, VW_H] = (process.env.VW || '667x375').split('x').map(Number);
const VW = { width: VW_W, height: VW_H }; const IRK = +(process.env.IRK || 0);
const NET = AG === 'yavas4g' ? { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 } : null;
const la = () => os.loadavg().map(x => +x.toFixed(2));
const med = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };

async function hazirla(b) { // karakter aç, kayıt (localStorage) döndür
  const c0 = await b.newContext({ viewport: VW, serviceWorkers: 'block' }); const p0 = await c0.newPage();
  await p0.goto(URL0, { timeout: 120000 });
  for (let i = 0; i < 120 && !(await p0.$('[data-o="race"]')); i++) { await p0.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p0.waitForTimeout(1000); }
  await p0.evaluate(i => document.querySelectorAll('[data-o="race"]')[i]?.click(), IRK); await p0.waitForTimeout(500);
  await p0.fill('#olzname', 'Olcer'); await p0.evaluate(() => document.querySelector('#olzgo')?.click()); await p0.waitForTimeout(3000);
  for (let i = 0; i < 60 && !(await p0.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p0.evaluate(() => document.querySelector('#tkenter')?.click()); await p0.waitForTimeout(500); }
  await p0.waitForTimeout(3000);
  for (let i = 0; i < 4; i++) { await p0.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam)\s*›?$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p0.waitForTimeout(1200); }
  await p0.waitForTimeout(2000);
  const d = await c0.storageState(); await c0.close(); return d;
}

async function tekAcilis(ctx, p, cdp, etiket) {
  const R = { etiket, loadavg_bas: la() };
  const istek = new Map(); let t0w = null, olc = true;
  const on = (ev, f) => cdp.on(ev, f);
  on('Network.requestWillBeSent', e => { if (!olc) return; if (t0w == null) t0w = e.timestamp; istek.set(e.requestId, { u: e.request.url.replace(/^https?:\/\/[^/]+\//, '').slice(0, 120), bas: e.timestamp, tur: e.type }); });
  on('Network.responseReceived', e => { const r = istek.get(e.requestId); if (r) { r.durum = e.response.status; r.onbellek = !!(e.response.fromDiskCache || e.response.fromMemoryCache); r.kod = e.response.headers['content-encoding'] || e.response.headers['Content-Encoding'] || ''; } });
  on('Network.requestServedFromCache', e => { const r = istek.get(e.requestId); if (r) r.onbellek = true; });
  on('Network.loadingFinished', e => { const r = istek.get(e.requestId); if (r) { r.son = e.timestamp; r.bayt = e.encodedDataLength; } });
  on('Network.loadingFailed', e => { const r = istek.get(e.requestId); if (r) { r.son = e.timestamp; r.hata = e.errorText; } });
  const err = []; const pe = e => err.push(String(e.message).slice(0, 200)); p.on('pageerror', pe);
  const ce = m => { if (m.type() === 'error') err.push('konsol: ' + m.text().slice(0, 200)); }; p.on('console', ce);
  const t0 = Date.now();
  await p.goto(URL0, { timeout: 300000, waitUntil: 'commit' });
  // ilk etkileşimli ekran: .sv-go / .ld-go görünür (offsetParent) ve disabled değil
  const gor = s => p.evaluate(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && !e.disabled && getComputedStyle(e).visibility !== 'hidden'); }, s).catch(() => false);
  for (let i = 0; i < 6000; i++) { if (await gor('.sv-go') || await gor('.ld-go')) break; await p.waitForTimeout(50); }
  R.ilk_ekran_ms = Date.now() - t0;
  const pnav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = performance.getEntriesByName('first-contentful-paint')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) || null, fcp: fcp ? Math.round(fcp.startTime) : null, simdi: Math.round(performance.now()) }; });
  R.fcp_ms = pnav.fcp; R.dcl_ms = pnav.dcl; R.ilk_ekran_perf_ms = pnav.simdi; // perf.now() saatiyle (gezinme başından)
  const ilkEkranW = t0w + (Date.now() - t0) / 1000; // yaklaşık (duvar saati) — şelalede ilk ekran çizgisi
  const anIlk = await p.evaluate(() => performance.now());
  // GERCEK_TIK=1: sunucu seçimi düğmesine gerçek fare tıklaması (kullanıcı etkinleşmesi doğar: navigator.userActivation, ses kilidi);
  // varsayılan: betikle .click() (önceki ölçümlerle aynı yöntem)
  if (process.env.GERCEK_TIK === '1') await p.click('.sv-go, .ld-go', { timeout: 5000 }).catch(() => {});
  else await p.evaluate(() => { document.querySelector('.sv-go')?.click(); document.querySelector('.ld-go')?.click(); });
  // V7 (17.12): eski koşul `#tkenter, #hud` idi; #hud index.html'de durağan olduğundan döngü ilk turda çıkıyor, karakter_ms ilk ekran + ~0,2 sn
  // okunuyordu (gerçek karakter ekranı oyun modülü inmeden görünemez). Artık GÖRÜNÜR karakter seçimi, oluşturulmuş karakter ya da başkent beklenir.
  const karHazir = () => p.evaluate(() => { const t = document.querySelector('#tkenter'); return !!(t && t.offsetParent) || !!document.documentElement.dataset.hub2d; }).catch(() => false);
  for (let i = 0; i < 6000 && !R.karakter_olusturuldu && !(await karHazir()); i++) { await p.evaluate(() => { const g = document.querySelector('.ld-go'), s = document.querySelector('.sv-go'); if (g?.offsetParent) g.click(); if (s?.offsetParent && !s.disabled) s.click(); }).catch(() => 0);
    // V7: yeni oyuncu (boş kayıt) önce karakter oluşturmaya düşer; #tkenter beklemek sayaç dolana dek boşa sayıyordu. Form betikle anında doldurulur.
    if (await p.evaluate(IRKG => { const n = document.querySelector('#olzname'); if (!n || !n.offsetParent) return false; const r = document.querySelectorAll('[data-o="race"]')[IRKG]; r?.click(); n.value = 'Olcum'; n.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#olzgo')?.click(); return true; }, IRK).catch(() => false)) R.karakter_olusturuldu = true;
    await p.waitForTimeout(50); }
  R.karakter_ms = Date.now() - t0;
  const t1 = Date.now();
  for (let i = 0; i < 12000; i++) { await p.evaluate(() => { document.querySelector('#tkenter')?.click(); /* V7: öğretici/karşılama atla (duman.js ile aynı) */ [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç' && b.offsetParent)?.click(); document.querySelector('.tskip')?.click(); for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }).catch(() => null); const ok = await p.evaluate(() => !document.querySelector('#tksel') && !!(document.documentElement.dataset.hub2d || document.documentElement.dataset.place) && !!document.querySelector('#hud')).catch(() => false); if (ok) break; await p.waitForTimeout(100); }
  R.baskent_durum = await p.evaluate(() => ({ tksel: !!document.querySelector('#tksel'), hub2d: document.documentElement.dataset.hub2d || null, place: document.documentElement.dataset.place || null, hud: !!document.querySelector('#hud'), olz: !!document.querySelector('#olzname')?.offsetParent, modal: (document.querySelector('#modal:not([hidden])')?.innerText || '').slice(0, 80), metin: document.body.innerText.slice(0, 120) })).catch(() => null); // V7: başkente varılamadıysa neden görünsün
  await p.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))));
  R.baskente_varildi = !!R.baskent_durum?.hub2d && R.baskent_durum.hud && !R.baskent_durum.tksel; // V7: varılmadıysa süre ölçüm değil, tavan
  R.baskent_ms = Date.now() - t0; R.oyuna_gir_baskent_ms = Date.now() - t1;
  const anBaskent = await p.evaluate(() => performance.now());
  // B4 ikinci tur: sonraki menü beklemesi. (a) ertelenen paketler (astra-e/kit-e/karşı halk eki) bitene dek başkentten geçen süre
  // (ürün/E0'da ertelenen yok → 0); (b) başkentte hemen bir pencere açılır (karakter/çanta düğmesi), penceredeki <img> ve CSS
  // arka plan görselleri yüklenene dek süre.
  const tM = Date.now();
  await p.evaluate(() => { const b = [...document.querySelectorAll('#hud button, #hud [data-act], .dock button')].find(x => /Karakter|Çanta|Kahraman/i.test(x.textContent || x.title || x.getAttribute('aria-label') || '')); (b || document.querySelector('.dock button'))?.click(); }).catch(() => 0);
  let menuOk = false;
  for (let i = 0; i < 1200 && !menuOk; i++) { menuOk = await p.evaluate(async () => { const w = document.querySelector('#win:not([hidden])'); if (!w) return false;
      const imgs = [...w.querySelectorAll('img')]; if (imgs.some(i => !i.complete)) return false;
      const urls = new Set(); for (const e of [w, ...w.querySelectorAll('*')]) { const bg = getComputedStyle(e).backgroundImage; for (const m of bg.matchAll(/url\("?([^")]+)"?\)/g)) urls.add(m[1]); }
      const bos = [...w.querySelectorAll('*')].some(e => /var\(--(a|r)-/.test(e.style?.cssText || '') && getComputedStyle(e).backgroundImage === 'none');
      await Promise.all([...urls].map(u => new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = u; })));
      return !bos; }).catch(() => false); if (!menuOk) await p.waitForTimeout(100); }
  R.menu_ms = Date.now() - tM; R.menu_hazir = menuOk;
  for (let i = 0; i < 1800; i++) { const e = await p.evaluate(() => { const d = window.DD_R4?.durum?.() || { paketler: [], hazir: [] }; const b4 = ['astraErt', 'kitErt', 'astraS', 'astraO', 'kitS', 'kitO'].filter(x => d.paketler.includes(x));
      return { h: window.__b4Halk || null, var: b4.length > 0, ert: b4.length > 0 && b4.every(x => d.hazir.includes(x)), eksik: b4.filter(x => !d.hazir.includes(x)) }; }).catch(() => ({})); R.b4 = e; if (e.ert || !e.var) break; await p.waitForTimeout(100); }
  R.ertelenen_bitis_ms = R.b4?.ert ? Date.now() - tM : (R.b4?.var ? null : 0); // olc3: DD_R4.durum ile (E1 dahil)
  await p.waitForTimeout(3000); olc = false;
  p.off('pageerror', pe); p.off('console', ce);
  // şelale: gezinmeye göre ms (CDP zaman damgası saniye)
  const L = [...istek.values()].map(r => ({ u: r.u, tur: r.tur, bas: Math.round((r.bas - t0w) * 1000), son: r.son ? Math.round((r.son - t0w) * 1000) : null, bayt: r.bayt || 0, onbellek: !!r.onbellek, kod: r.kod || '', durum: r.durum, hata: r.hata }));
  const ilkMs = R.ilk_ekran_perf_ms; // CDP t0 ≈ gezinme başı
  const top = f => { const s = L.filter(f); return { istek: s.length, bayt: s.reduce((a, r) => a + r.bayt, 0) }; };
  R.ilk_ekrana_dek = top(r => r.bas <= ilkMs); R.baskente_dek = top(r => r.bas <= anBaskent); R.toplam_3sn_sonra = top(() => true);
  R.onbellekten = L.filter(r => r.onbellek).length;
  R.tur_ozet = {}; for (const r of L) { const t = (R.tur_ozet[r.tur] ||= { istek: 0, bayt: 0 }); t.istek++; t.bayt += r.bayt; }
  R.en_buyuk = [...L].sort((a, b) => b.bayt - a.bayt).slice(0, 15).map(r => [r.u, r.bayt, r.bas, r.son]);
  R.selale = L; R.hata = err; R.loadavg_son = la();
  return R;
}

(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu'] });
  const S = { url: URL0, kosul: { ag: NET ? { ...NET, ad: 'yavas4g', iniş_kbit_sn: 1600, cikis_kbit_sn: 750, gecikme_ms: 150 } : 'kısıtsız', cpu_yavaslatma: CPU, ekran: VW, dpr: 1, servis_calisani: 'engelli', tarayici: 'Chromium (Playwright, başsız, GPU yok)', baglam: process.env.KALICI === '1' ? 'kalıcı profil (disk önbelleği)' : 'geçici bağlam (bellek önbelleği)', cekirdek: os.cpus().length }, etiket: process.env.ETIKET || '', basla: new Date().toISOString(), kosular: [] };
  const durum = await hazirla(b);
  S.kosul.irk = IRK ? 'Kragmir' : 'Elentha'; S.kosul.yol = process.env.YENI === '1' && process.env.KALICI === '1' ? 'soğuk: kayıtsız yeni oyuncu (oluşturma + öğretici atlama dahil); sıcak: dönen oyuncu' : 'dönen oyuncu (karakter hazırlık adımında açıldı; oluşturma ve öğretici ölçülen yolda yok)';
  for (let k = 0; k < +TEKRAR; k++) {
    // KALICI=1 (V7): disk önbellekli kalıcı profil (her tekrarda yeni, boş dizin = soğuk). Geçici bağlamın bellek önbelleği büyük
    // dosyaları (astra.bin 9,7 MB, kit.bin 7,6 MB) saklamıyor; gerçek tarayıcıda disk önbelleği saklar. Kayıt, önbelleğe değmeyen
    // yönlendirilmiş boş bir sayfada localStorage'a yazılır.
    let ctx, p;
    if (process.env.KALICI === '1') {
      ctx = await chromium.launchPersistentContext(fs.mkdtempSync(require('path').join(os.tmpdir(), 'b4-')), { viewport: VW, serviceWorkers: 'block' }); p = ctx.pages()[0] || await ctx.newPage();
      const o = new URL(URL0).origin, kayit = process.env.YENI === '1' ? [] /* YENI=1: kayıtsız gerçek yeni oyuncu (oluşturma + öğretici atlama ölçülen yolda) */ : (durum.origins || []).find(x => x.origin === o)?.localStorage || [];
      await ctx.route(o + '/__b4_durum', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>b4</title>' }));
      await p.goto(o + '/__b4_durum'); await p.evaluate(l => { for (const { name, value } of l) localStorage.setItem(name, value); }, kayit); await ctx.unroute(o + '/__b4_durum'); await p.goto('about:blank');
    } else { ctx = await b.newContext({ viewport: VW, storageState: durum, serviceWorkers: 'block' }); p = await ctx.newPage(); }
    const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Performance.enable');
    if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    if (NET) await cdp.send('Network.emulateNetworkConditions', NET);
    const soguk = await tekAcilis(ctx, p, cdp, 'soguk');
    await p.goto('about:blank'); await p.waitForTimeout(500);
    const cdp2 = cdp; cdp2.removeAllListeners();
    const sicak = await tekAcilis(ctx, p, cdp2, 'sicak');
    S.kosular.push({ soguk, sicak }); await ctx.close();
    const oz = r => `${r.etiket}: ilk ekran ${r.ilk_ekran_ms} ms, karakter ${r.karakter_ms}, başkent ${r.baskent_ms}, ilk ekrana ${r.ilk_ekrana_dek.istek} istek/${(r.ilk_ekrana_dek.bayt / 1e6).toFixed(2)} MB, başkente ${r.baskente_dek.istek}/${(r.baskente_dek.bayt / 1e6).toFixed(2)} MB, menü ${r.menu_ms}${r.menu_hazir?'':'(!)'} ert ${r.ertelenen_bitis_ms} halk ${r.b4?.h}, hata ${r.hata.length}, yük ${r.loadavg_bas[0]}`;
    console.log(`#${k + 1}`, oz(soguk)); console.log(`#${k + 1}`, oz(sicak));
  }
  const alan = ['fcp_ms', 'dcl_ms', 'ilk_ekran_ms', 'karakter_ms', 'baskent_ms', 'oyuna_gir_baskent_ms', 'menu_ms', 'ertelenen_bitis_ms'];
  S.medyan = {}; for (const t of ['soguk', 'sicak']) { S.medyan[t] = {}; for (const a of alan) S.medyan[t][a] = med(S.kosular.map(k => k[t][a]));
    for (const a of ['ilk_ekrana_dek', 'baskente_dek']) S.medyan[t][a] = { istek: med(S.kosular.map(k => k[t][a].istek)), bayt: med(S.kosular.map(k => k[t][a].bayt)) }; }
  S.bitir = new Date().toISOString(); await b.close();
  fs.writeFileSync(OUT, JSON.stringify(S));
  console.log('MEDYAN', JSON.stringify(S.medyan));
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
