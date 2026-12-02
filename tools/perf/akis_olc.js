// Oyun akışı yükleme ölçümü (docs/fable/PERFORMANS.md "2. tur"). Tarayıcı EMÜLASYONUDUR; gerçek telefon ölçümü değildir.
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node tools/perf/akis_olc.js <URL> <çıktı.json> [tekrar=3]
//   Ortam: AG=yavas4g|yok  CPU=4  VW=667x375  ETIKET=…  SICAK=1|0 (aynı bağlamda ikinci açılış; varsayılan 1)  EKRANLAR=bag,diyarMap,…
// Koşullar (AG=yavas4g; 1. turla aynı): iniş 1,6 Mbit/sn (200 000 B/sn), çıkış 750 kbit/sn, istek başına 150 ms gecikme (CDP), CPU 4×,
// 667×375, dpr 1, servis çalışanı engelli. Her tekrar YENİ bağlam (soğuk = boş HTTP önbelleği); ardından aynı bağlamda yeniden açılış (sıcak).
// Kayıtlı oyuncu: hazırlık bağlamında (kısıtsız) karakter açılır, seviye 30 + kilitler açık + klan (pazar/klan/Meydan ekranları gerçek
// içerikle açılsın), localStorage ölçüm bağlamına aktarılır. Kullanıcı en hızlı davranır: her düğmeye görünür olur olmaz basar.
// Adımlar ve "hazır" tanımı (gezinme başından ya da adımın tıklamasından, ms):
//   ilk ekran   .sv-go görünür ve etkin (1. turla aynı tanım)
//   karakter    #tkenter var (karakter_dom: 1. tur tanımı) + ÇİZİM BOŞTA: görünür <img>'ler tamam ve görüntü/stil/betik/yazı tipi
//               türünde bekleyen istek yok (data:/blob: hariç; arka plan ön indirmeleri fetch türündedir, sayılmaz) en az 150 ms
//   başkent     #tkenter'e gerçek tıklama → karakter ekranı kapandı, HUD + yer kimliği, ana iş parçacığı yanıt veriyor + çizim boşta
//   savaş       başkentte ACT.stage(1-1) → VS ekranı (.vs2) çizim boşta → hemen ACT.vsStart → #battleUI görünür + çizim boşta
//   dönüş       #bexit → "Çekil" → başkent (HUD) çizim boşta
//   ekranlar    ACT.<ekran>() → #win / #modal görünür + çizim boşta; kapat; aynı tur ikinci kez (önbellekli geçiş)
const { chromium } = require('playwright'); const fs = require('fs'); const os = require('os');
const [, , URL0, OUT = 'akis.json', TEKRAR = '3'] = process.argv;
const AG = process.env.AG || 'yavas4g', CPU = +(process.env.CPU || 4), [VW_W, VW_H] = (process.env.VW || '667x375').split('x').map(Number);
const VW = { width: VW_W, height: VW_H }, SICAK = process.env.SICAK !== '0';
const EKRANLAR = (process.env.EKRANLAR || 'bag,diyarMap,pazar,clan,meydan').split(',').filter(Boolean);
const NET = AG === 'yavas4g' ? { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 } : null;
const la = () => os.loadavg().map(x => +x.toFixed(2));
const med = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const CIZIM = new Set(['Image', 'Stylesheet', 'Script', 'Font']);
// son2 (SON_DUZELTMELER.md 4): eşya simgesi ikili paketleri fetch ile iner ama ekranda görüntüdür → çizim isteği sayılır (çanta 'hazır'
// olmadan önce simgeler gerçekten gelmiş olmalı; önceki ölçümde aynı veri Script türündeki esya2.js idi).
const CIZIM_FETCH = /img\/ik\/esya/; const cizimMi = r => CIZIM.has(r.tur) || (r.tur === 'Fetch' && CIZIM_FETCH.test(r.u));

async function hazirla(b) {
  const c0 = await b.newContext({ viewport: VW, serviceWorkers: 'block' }); const p0 = await c0.newPage();
  await p0.goto(URL0, { timeout: 120000 });
  for (let i = 0; i < 400 && !(await p0.$('[data-o="race"]')); i++) { await p0.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await p0.waitForTimeout(1000); }
  await p0.fill('#olzname', 'Olcer', { timeout: 120000 }); await p0.evaluate(() => document.querySelector('#olzgo')?.click()); await p0.waitForTimeout(3000);
  for (let i = 0; i < 60 && !(await p0.evaluate(() => !!document.documentElement.dataset.hub2d || !!document.querySelector('.p26o-x, .tskip'))); i++) { await p0.evaluate(() => document.querySelector('#tkenter')?.click()); await p0.waitForTimeout(500); }
  await p0.waitForTimeout(3000);
  for (let i = 0; i < 5; i++) { await p0.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam|Geç|Öğreticiyi atla)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p0.waitForTimeout(1200); }
  const dev = await p0.evaluate(async () => { const C = await import('/js/ui-core.js'); const r = {};
    for (const [t, a] of [['dev.level', { lvl: 30 }], ['dev.unlock'], ['dev.energy'], ['clan.create', { name: 'Olcu Obasi' }]]) { try { r[t] = !!(await C.run(t, a)); } catch (e) { r[t] = 'hata ' + e.message; } }
    return r; });
  await p0.evaluate(() => { localStorage.setItem('dd_oto', '1'); });
  await p0.waitForTimeout(2000);
  const d = await c0.storageState(); await c0.close(); return { d, dev };
}

async function tekAcilis(ctx, p, cdp, etiket) {
  const R = { etiket, loadavg_bas: la(), adim: {} };
  const istek = new Map(); let t0w = null, olc = true;
  cdp.on('Network.requestWillBeSent', e => { if (!olc) return; if (t0w == null) t0w = e.timestamp; if (/^(data|blob):/.test(e.request.url)) return;
    istek.set(e.requestId, { u: e.request.url.replace(/^https?:\/\/[^/]+\//, '').slice(0, 120), bas: e.timestamp, tur: e.type, oncelik: e.request.initialPriority }); });
  cdp.on('Network.responseReceived', e => { const r = istek.get(e.requestId); if (r) { r.durum = e.response.status; r.onbellek = !!(e.response.fromDiskCache || e.response.fromMemoryCache); r.tur = e.type || r.tur; } });
  cdp.on('Network.requestServedFromCache', e => { const r = istek.get(e.requestId); if (r) r.onbellek = true; });
  cdp.on('Network.loadingFinished', e => { const r = istek.get(e.requestId); if (r) { r.son = e.timestamp; r.bayt = e.encodedDataLength; } });
  cdp.on('Network.loadingFailed', e => { const r = istek.get(e.requestId); if (r) { r.son = e.timestamp; r.hata = e.errorText; } });
  const err = []; const pe = e => err.push(String(e.message).slice(0, 200)); p.on('pageerror', pe);
  const ce = m => { if (m.type() === 'error') err.push('konsol: ' + m.text().slice(0, 200)); }; p.on('console', ce);
  const bekleyen = () => [...istek.values()].filter(r => r.son == null && cizimMi(r)).length;
  const gorselTamam = () => p.evaluate(() => [...document.querySelectorAll('img')].every(i => !i.offsetParent || i.complete)).catch(() => true);
  /** koşul doğru + çizim boşta (≥150 ms bekleyen çizim isteği yok, görünür img'ler tamam) — en çok ms */
  const hazirBekle = async (kosul, ms = +(process.env.AZAMI_MS || 240000)) => {
    const t = Date.now(); let bos = null, dom = null;
    while (Date.now() - t < ms) {
      const ok = await p.evaluate(kosul).catch(() => false);
      if (ok) { dom ??= Date.now(); if (!bekleyen() && await gorselTamam()) { bos ??= Date.now(); if (Date.now() - bos >= 150) break; } else bos = null; } else bos = null;
      await p.waitForTimeout(50);
    }
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))).catch(() => {});
    return { dom, hazir: bos ?? Date.now(), zaman_asimi: Date.now() - t >= ms };
  };
  const t0 = Date.now(); const rel = x => x - t0;
  const adim = (ad, bas, h) => { if (process.env.IZ) console.error(etiket, ad, h.hazir - bas, h.zaman_asimi ? 'ZAMAN AŞIMI bekleyen: ' + [...istek.values()].filter(r => r.son == null && CIZIM.has(r.tur)).map(r => r.u).join(' ') : ''); R.adim[ad] = { bas: rel(bas), dom: h.dom ? h.dom - bas : null, sure: h.hazir - bas, an: rel(h.hazir), zaman_asimi: h.zaman_asimi || undefined }; };
  await p.goto(URL0, { timeout: 300000, waitUntil: 'commit' });
  const gor = s => p.evaluate(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && !e.disabled && getComputedStyle(e).visibility !== 'hidden'); }, s).catch(() => false);
  for (let i = 0; i < 6000; i++) { if (await gor('.sv-go') || await gor('.ld-go')) break; await p.waitForTimeout(50); }
  const tIlk = Date.now(); R.adim.ilk_ekran = { bas: 0, sure: rel(tIlk), an: rel(tIlk) };
  const pnav = await p.evaluate(() => { const fcp = performance.getEntriesByName('first-contentful-paint')[0]; return { fcp: fcp ? Math.round(fcp.startTime) : null }; });
  R.fcp_ms = pnav.fcp;
  // karakter ekranı: gerçek tıklama (kullanıcı etkinleşmesi; ses kilidi) — .ld-go (eski görünüm) ya da .sv-go
  const tTik = Date.now();
  await p.click('.sv-go, .ld-go', { timeout: 5000 }).catch(() => {});
  const muzik = { tik: rel(tTik) };
  const hk = await hazirBekle(() => { const g = document.querySelector('.ld-go'), s = document.querySelector('.sv-go'); if (g?.offsetParent) g.click(); if (s?.offsetParent && !s.disabled) s.click(); return !!document.querySelector('#tkenter'); });
  adim('karakter', tTik, hk);
  // başkent
  const tGir = Date.now();
  await p.click('#tkenter', { timeout: 5000 }).catch(() => p.evaluate(() => document.querySelector('#tkenter')?.click()));
  const hubKosul = () => { document.querySelector('#tkenter')?.click(); return !document.querySelector('#tksel') && !!(document.documentElement.dataset.hub2d || document.documentElement.dataset.place) && !!document.querySelector('#hud') && !document.querySelector('#hud').hidden; };
  adim('baskent', tGir, await hazirBekle(hubKosul));
  R.izler = await p.evaluate(() => performance.getEntriesByType('mark').filter(m => m.name.startsWith('dd:')).map(m => [m.name.slice(3), Math.round(m.startTime)])).catch(() => []); // 2. tur sayfa izleri (main.js)
  // açılış müziği: intro isteğinin başlangıcı (tıklamaya göre)
  { const L = [...istek.values()].filter(r => /audio\/intro\./.test(r.u)).sort((a, b) => a.bas - b.bas)[0]; if (L) muzik.intro_istek_tikten_ms = Math.round((L.bas - t0w) * 1000) - muzik.tik; }
  muzik.oynat = await p.evaluate(() => window.__oynat || []).catch(() => []);
  { const o = muzik.oynat.find(x => /^intro\./.test(x[1])); if (o) muzik.intro_calma_tikten_ms = o[0] - muzik.tik; }
  muzik.ses_durumu = await p.evaluate(async () => { try { const A = await import('/js/audio.js'); return A.audioState?.(); } catch { return null; } }).catch(() => null);
  R.muzik = muzik;
  // ilk savaş: VS ekranı → savaş
  const tSav = Date.now();
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); setTimeout(() => C.ACT.stage({ id: '1-1' }), 0); }).catch(e => err.push('stage ' + e.message));
  const gorunur = `const G = e => !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';`;
  adim('savas_vs', tSav, await hazirBekle(new Function(gorunur + "return G(document.querySelector('#win .vs2'));"), 120000));
  const tVs = Date.now();
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); setTimeout(() => C.ACT.vsStart(), 0); }).catch(e => err.push('vsStart ' + e.message));
  adim('savas_baslat', tVs, await hazirBekle(new Function(gorunur + "return G(document.querySelector('#battleUI'));"), 120000));
  R.adim.savas = { bas: R.adim.savas_vs.bas, sure: R.adim.savas_vs.sure + R.adim.savas_baslat.sure, an: R.adim.savas_baslat.an };
  // savaştan çekil → başkent
  const tCek = Date.now();
  for (let i = 0; i < 6; i++) { // #bexit → onay kutusu "Çekil" (data-a=yes); öğretici iksir kilidi varsa önce iksir
    await p.evaluate(() => document.querySelector('#bexit')?.click()).catch(() => {});
    await p.waitForTimeout(400);
    const ok = await p.evaluate(() => { const y = document.querySelector('#modal:not([hidden]) [data-a="yes"]'); if (y) { y.click(); return true; } document.querySelector('#skills .ypots button, #skills .ypots [data-pot], #skills .ypots > *')?.click(); return false; }).catch(() => false);
    if (ok) break; R.cekil_not = await p.evaluate(() => document.querySelector('#bwho')?.textContent?.slice(0, 120)).catch(() => null); await p.waitForTimeout(800);
  }
  adim('donus', tCek, await hazirBekle(new Function(gorunur + "return !G(document.querySelector('#battleUI')) && G(document.querySelector('#hud'));"), 120000));
  await p.waitForTimeout(500);
  // ekran geçişleri (iki tur: 1. = ilk açılış, 2. = önbellekli)
  const kapat = () => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
  for (const tur of [1, 2]) for (const e of EKRANLAR) {
    const t = Date.now();
    const r = await p.evaluate(async e => { const C = await import('/js/ui-core.js'); if (!C.ACT[e]) return 'tanımsız'; try { const s = C.ACT[e]({}); s?.catch?.(() => {}); await Promise.race([s, new Promise(r => setTimeout(r, 30))]); return 'ok'; } catch (x) { return 'istisna ' + x.message; } }, e).catch(x => 'hata ' + x.message);
    const h = await hazirBekle(new Function(gorunur + "return G(document.querySelector('#win')) || G(document.querySelector('#modal'));"), 60000);
    adim(`ekran${tur}_${e}`, t, h); R.adim[`ekran${tur}_${e}`].r = r;
    R.adim[`ekran${tur}_${e}`].simge = await p.evaluate(() => { const w = document.querySelector('#win:not([hidden])') || document; return { boyali: w.querySelectorAll('img.gpng').length, glif: w.querySelectorAll('svg.gi').length }; }).catch(() => null); // son2: çantada boyalı simge / SVG yedek sayısı
    await kapat(); await p.waitForTimeout(400);
  }
  await p.waitForTimeout(1500); olc = false;
  p.off('pageerror', pe); p.off('console', ce);
  const L = [...istek.values()].map(r => ({ u: r.u, tur: r.tur, on: r.oncelik, bas: Math.round((r.bas - t0w) * 1000), son: r.son ? Math.round((r.son - t0w) * 1000) : null, bayt: r.bayt || 0, onbellek: !!r.onbellek, durum: r.durum, hata: r.hata }));
  const top = (a, b) => { const s = L.filter(r => r.bas >= a && r.bas < b); return { istek: s.length, bayt: s.reduce((x, r) => x + r.bayt, 0) }; };
  const A = R.adim; R.ag = { ilk_ekran: top(-1, A.ilk_ekran.an), karakter: top(A.ilk_ekran.an, A.karakter.an), baskent: top(A.karakter.an, A.baskent.an), savas: top(A.savas_vs.bas, A.savas.an) };
  R.en_buyuk = [...L].sort((a, b) => b.bayt - a.bayt).slice(0, 20).map(r => [r.u, r.bayt, r.bas, r.son]);
  R.selale = L; R.hata = err; R.loadavg_son = la();
  return R;
}

(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu'] });
  const S = { url: URL0, kosul: { ag: NET ? { ...NET, ad: 'yavas4g', iniş_kbit_sn: 1600, cikis_kbit_sn: 750, gecikme_ms: 150 } : 'kısıtsız', cpu_yavaslatma: CPU, ekran: VW, dpr: 1, servis_calisani: 'engelli', tarayici: 'Chromium (Playwright, başsız, GPU yok)', cekirdek: os.cpus().length, ekranlar: EKRANLAR }, etiket: process.env.ETIKET || '', basla: new Date().toISOString(), kosular: [] };
  const { d: durum, dev } = await hazirla(b); S.hazirlik = dev;
  for (let k = 0; k < +TEKRAR; k++) {
    const ctx = await b.newContext({ viewport: VW, storageState: durum, serviceWorkers: 'block' });
    await ctx.addInitScript(() => document.addEventListener('playing', e => (window.__oynat ||= []).push([Math.round(performance.now()), String(e.target.currentSrc || '').replace(/^.*\//, '')]), true));
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
    if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    if (NET) await cdp.send('Network.emulateNetworkConditions', NET);
    const kos = {};
    kos.soguk = await tekAcilis(ctx, p, cdp, 'soguk');
    if (SICAK) { await p.goto('about:blank'); await p.waitForTimeout(500); cdp.removeAllListeners(); kos.sicak = await tekAcilis(ctx, p, cdp, 'sicak'); }
    S.kosular.push(kos); await ctx.close();
    for (const r of Object.values(kos)) console.log(`#${k + 1} ${r.etiket}: ` + Object.entries(r.adim).map(([a, v]) => `${a} ${v.sure}${v.zaman_asimi ? '!' : ''}`).join(', ') + ` | hata ${r.hata.length} yük ${r.loadavg_bas[0]}`);
  }
  S.medyan = {};
  for (const t of ['soguk', 'sicak']) { if (!S.kosular[0][t]) continue; S.medyan[t] = { fcp_ms: med(S.kosular.map(k => k[t].fcp_ms)) };
    for (const a of Object.keys(S.kosular[0][t].adim)) S.medyan[t][a] = { sure: med(S.kosular.map(k => k[t].adim[a]?.sure)), an: med(S.kosular.map(k => k[t].adim[a]?.an)), dom: med(S.kosular.map(k => k[t].adim[a]?.dom)) };
    S.medyan[t].intro_istek_tikten_ms = med(S.kosular.map(k => k[t].muzik?.intro_istek_tikten_ms)); S.medyan[t].intro_calma_tikten_ms = med(S.kosular.map(k => k[t].muzik?.intro_calma_tikten_ms)); }
  S.bitir = new Date().toISOString(); await b.close();
  fs.writeFileSync(OUT, JSON.stringify(S));
  console.log('MEDYAN', JSON.stringify(S.medyan));
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
