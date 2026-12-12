// Savaş HUD kabul araçlarının ortak parçası: oyun-son/ statik sunucusu, yerel kip (DD_LOCAL) karakter hazırlığı,
// gerçek bir savaşı başlatma ve belirli anlarda DONDURMA (rAF kuyruğa alınır, CSS animasyonları duraklatılır).
// Kullanan: savas_cek.js (referans PNG + savas_duzeni.json), savas_jeton_cikar.js (jetonlar).
// Yöntem tools/p35/cek.js + unity/kabul/vitrin_cek.js ile aynı: Playwright chromium, deviceScaleFactor 1, dokunmatik.
// Oyun kodu DEĞİŞTİRİLMEZ; yalnız sayfaya şu kancalar eklenir (addInitScript):
//   - Blob kökeni kaydı (vitrin.html ile aynı): blob: adresi → hangi .bin dosyasının hangi baytları (sprite eşlemesi için)
//   - window.__dondur() / __coz(): requestAnimationFrame çağrılarını kuyruğa alır (three.js döngüsü, floatText yükselmesi,
//     baş üstü çubuk konumları durur), document.getAnimations() duraklatılır. __coz() kuyruğu geri verir.
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const KOK = path.resolve(__dirname, '../../..'), OYUN = path.join(KOK, 'oyun-son');
const PORT = +(process.env.PORT || 8793); // sabit kapı: yerel kayıt (localStorage) kökene bağlı, durum dosyası yeniden kullanılır
const DURUM = process.env.DURUM_DIZIN || path.join(os.tmpdir(), 'korant_savas_durum');
const HALKLAR = [['sancak', 'Elentha'], ['ocak', 'Kragmir']];
const BOYUTLAR = (process.env.BOYUT || '880x406,667x375').split(',').map(s => s.split('x').map(Number));
const GFX = process.env.GFX || 'mid'; // telefon varsayılanına yakın kademe (başsız tarayıcı kendiliğinden 'low' seçer: ışın/hale animasyonları kapanır)
const STAGE = process.env.STAGE || '1-1';
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
const bekle = ms => new Promise(r => setTimeout(r, ms));

function sunucu() {
  return new Promise((res, rej) => {
    const s = http.createServer((q, r) => {
      const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
      const dosya = path.join(OYUN, path.normalize(p).replace(/^([/\\])+/, ''));
      if (!dosya.startsWith(OYUN)) { r.writeHead(403); return r.end(); }
      fs.readFile(dosya, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TUR[path.extname(dosya)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); });
    });
    s.on('error', rej);
    const kapat = s.close.bind(s); s.close = () => { s.closeAllConnections?.(); return kapat(); }; // keep-alive bağlantıları süreci asılı tutmasın
    s.listen(PORT, '127.0.0.1', () => res(s));
  });
}
const URL0 = () => `http://127.0.0.1:${PORT}/kaynak.html`;

// Sayfaya eklenen kancalar (oyun kodundan önce çalışır)
const KANCA = () => {
  window.__savas = { blob: {} };
  // Blob kökeni (unity/kabul/vitrin.html:48-55 ile aynı yöntem)
  const tamponKaynak = new WeakMap(), ofetch = window.fetch;
  window.fetch = async (u, o) => { const r = await ofetch(u, o); const ab = r.arrayBuffer.bind(r); r.arrayBuffer = async () => { const b = await ab(); try { tamponKaynak.set(b, new URL(String(u), document.baseURI).pathname); } catch { } return b; }; return r; };
  const OB = window.Blob, blobKaynak = new WeakMap();
  window.Blob = class extends OB { constructor(parts, opt) { super(parts, opt); const p = parts && parts[0]; if (parts && parts.length === 1 && p && p.buffer && tamponKaynak.has(p.buffer)) blobKaynak.set(this, tamponKaynak.get(p.buffer) + '@' + p.byteOffset + '+' + p.byteLength); } };
  const oc = URL.createObjectURL; URL.createObjectURL = b => { const u = oc.call(URL, b); const k = blobKaynak.get(b); if (k) window.__savas.blob[u] = k; return u; };
  // Dondurma
  const oraf = window.requestAnimationFrame.bind(window); let kuyruk = null, durdu = [];
  window.requestAnimationFrame = cb => { if (kuyruk) { kuyruk.push(cb); return 0; } return oraf(cb); };
  window.__dondur = () => { if (kuyruk) return; kuyruk = []; durdu = document.getAnimations().filter(a => a.playState === 'running'); durdu.forEach(a => a.pause()); window.__donmus = performance.now(); };
  window.__coz = () => { if (!kuyruk) return; const q = kuyruk; kuyruk = null; durdu.forEach(a => { try { a.play(); } catch { } }); durdu = []; window.__donmus = 0; q.forEach(cb => oraf(cb)); const t = gec.splice(0); t.forEach(f => { try { f(); } catch (e) { console.error(e); } }); };
  // Donmuşken dolan setTimeout geri çağrıları ertelenir (ör. duyuru bandının 1,5 sn sonra silinmesi ekran görüntüsü ile ölçüm arasında olmasın)
  const ost = window.setTimeout, gec = [];
  window.setTimeout = (f, t, ...a) => ost(() => { const c = () => (typeof f === 'function' ? f(...a) : (0, eval)(f)); if (kuyruk) gec.push(c); else c(); }, t);
  // İlk vuruş sayısı: #overlay'e .float.dmg/.crit eklenince ms sonra dondur (savas_cek.js 'hasar' anı)
  window.__floatDondur = (ms, secici = '.float.dmg, .float.crit') => new Promise(res => {
    const ov = document.getElementById('overlay');
    const mo = new MutationObserver(ml => { for (const m of ml) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches(secici)) { mo.disconnect(); setTimeout(() => { window.__dondur(); res(n.className + ' | ' + n.textContent); }, ms); return; } });
    mo.observe(ov, { childList: true });
  });
};

// Yalnız HUD görünümü: 3B/2B sahne katmanı (#stage tuvali, boyalı arka plan, sahne VFX resimleri) gizlenir, zemin düz.
const YALNIZ_HUD_CSS = `#stage{visibility:hidden!important} html,body{background:#120d09!important;background-image:none!important}
#overlay .p26vfx,#overlay .r4vfx,.flash,#overlay .mvig{display:none!important}`;

async function baglam(tarayici, halk, G, Y, durumDosyasi) {
  const ctx = await tarayici.newContext({ viewport: { width: G, height: Y }, deviceScaleFactor: 1, hasTouch: true, serviceWorkers: 'block', ...(durumDosyasi ? { storageState: durumDosyasi } : {}) });
  await ctx.addInitScript(KANCA);
  await ctx.addInitScript(g => { try { localStorage.setItem('dd_oto', '0'); localStorage.setItem('dd_speed', '1'); localStorage.setItem('dd_gfx', g); localStorage.setItem('dd_oto_hint', '9'); } catch { } }, GFX);
  const p = await ctx.newPage(); const hata = [];
  p.on('pageerror', e => hata.push('JS: ' + e.message.slice(0, 160)));
  p.on('response', r => { if (r.status() >= 400) hata.push('HTTP ' + r.status() + ' ' + r.url().slice(-70)); });
  return { ctx, p, hata };
}

// Karakter oluşturur, öğreticiyi geçer, depolama durumunu kaydeder (tools/p35/cek.js 'hazirla' ile aynı adımlar)
async function hazirla(tarayici, halk) {
  fs.mkdirSync(DURUM, { recursive: true });
  const dosya = path.join(DURUM, `durum_${halk}.json`);
  const { ctx, p } = await baglam(tarayici, halk, 880, 406, null);
  await p.goto(URL0()); await bekle(2500);
  for (let i = 0; i < 60; i++) {
    const d = await p.evaluate(() => { const g = s => { const e = document.querySelector(s); return e && e.offsetParent !== null; }; return g('.ld-go') ? 'ld' : g('.sv-go') ? 'sv' : document.querySelector('[data-o="race"]') ? 'olz' : '?'; });
    if (d === 'olz') break; if (d === 'ld') await p.evaluate(() => document.querySelector('.ld-go').click()); if (d === 'sv') await p.evaluate(() => document.querySelector('.sv-go').click()); await bekle(800);
  }
  await p.waitForSelector('[data-o="race"]', { timeout: 60000, state: 'attached' });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), halk); await bekle(500);
  await p.fill('#olzname', halk === 'ocak' ? 'Gorvak' : 'Ardanver'); await p.evaluate(() => document.querySelector('#olzgo').click()); await bekle(2500);
  await p.waitForSelector('#tkenter', { timeout: 30000, state: 'attached' }).then(() => p.evaluate(() => document.querySelector('#tkenter').click())).catch(() => { }); await bekle(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await bekle(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await bekle(1000);
  for (let i = 0; i < 5; i++) { await p.evaluate(() => { for (const x of document.querySelectorAll('button')) if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } document.querySelector('.p26o-x')?.click(); }); await bekle(1500); }
  await bekle(3000);
  await ctx.storageState({ path: dosya });
  await ctx.close();
  return dosya;
}
const durumYolu = halk => path.join(DURUM, `durum_${halk}.json`);

// Başkente gir (karakter seçimi, yükleme ekranları), açılış kutularını kapat
async function gir(p) {
  await p.goto(URL0());
  for (let i = 0; i < 90; i++) {
    const ok = await p.evaluate(async () => {
      const g = s => { const e = document.querySelector(s); return e && e.offsetParent !== null; };
      for (const s of ['.ld-go', '.sv-go', '.ks-enter', '#tkenter']) if (g(s)) document.querySelector(s).click();
      try { const A = await import('/js/api.js'); return !!(A.S && g('#hud')); } catch { return false; }
    });
    if (ok) break; await bekle(800);
  }
  await bekle(3000);
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); document.querySelector('.p26o-x')?.click(); });
  await bekle(500);
}

// Savaşı başlat (VS ekranı → savaş) ve oyuncunun ilk sırasını bekle (açılış kartı ve perde gitmiş, kamera oturmuş)
async function savasaGir(p) {
  await p.evaluate(async st => { const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: st }); }, STAGE);
  await bekle(1800);
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
  await oyuncuSirasi(p);
}
async function oyuncuSirasi(p, ms = 90000) {
  await p.waitForFunction(() => document.querySelector('#skills [data-skill]:not([disabled])') && !document.querySelector('#overlay .bopen, #overlay .bosscard, #p26perde'), null, { timeout: ms, polling: 100 });
  await bekle(1500); // kamera yerleşimi (KAM.settle) ve çubuk geçişleri
}

module.exports = { KOK, OYUN, PORT, DURUM, HALKLAR, BOYUTLAR, GFX, STAGE, bekle, sunucu, baglam, hazirla, durumYolu, gir, savasaGir, oyuncuSirasi, YALNIZ_HUD_CSS };
