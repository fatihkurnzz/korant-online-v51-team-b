// Kullanıcı kabul paketi otomatik denetimi: node tools/kabul/denetle.mjs [--tarayicisiz] [--ekran <dizin>]
// 1) Statik: HTML/CSS/JS'teki bütün src/href/url() ve veri dosyalarındaki bütün yerel yollar dosyaya çözülüyor mu; dış ağ başvurusu yok;
//    base64 gömülü büyük varlık yok; toplam boyut ≤ 28 MB.
// 2) Tarayıcı (Chromium, Playwright): inceleme.html ve galeri.html, file:// ve http:// ile, 390×844 / 667×375 / 1280×800;
//    konsol/sayfa hatası 0, başarısız istek 0, kırık görsel 0 (tembel görseller zorla yüklenir), ısı haritası dokunma, karar dışa aktarma, galeri kutusu.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), PK = path.join(KOK, 'kullanici_kabul');
const A = process.argv.slice(2); const EKR = A.includes('--ekran') ? path.resolve(A[A.indexOf('--ekran') + 1]) : path.join(KOK, 'tools/kabul/.onbellek/denetim');
const SINIR = 28 * 1024 * 1024; const sonuc = { statik: {}, tarayici: [], hata: [] }; const hata = m => { sonuc.hata.push(m); };
// ---- 1. statik
const dosyalar = []; (function gez(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? gez(p) : dosyalar.push(p); } })(PK);
const toplam = dosyalar.reduce((t, f) => t + fs.statSync(f).size, 0);
sonuc.statik.dosya = dosyalar.length; sonuc.statik.toplam_MB = +(toplam / 1048576).toFixed(2); if (toplam > SINIR) hata(`toplam ${sonuc.statik.toplam_MB} MB > 28 MB`);
const metin = dosyalar.filter(f => /\.(html|js|css)$/.test(f)); const kirik = new Set(); let yol = 0;
const coz = (taban, r) => { if (/^(#|data:|blob:|javascript:|mailto:)/.test(r) || !r) return; if (/^(https?:)?\/\//.test(r)) { hata('dış başvuru: ' + r + ' (' + path.relative(PK, taban) + ')'); return; } yol++;
  const p = path.resolve(path.dirname(taban), decodeURIComponent(r.split(/[?#]/)[0])); if (!fs.existsSync(p)) kirik.add(path.relative(PK, taban) + ' → ' + r); };
for (const f of metin) { const t = fs.readFileSync(f, 'utf8');
  if (/base64,[A-Za-z0-9+/]{200}/.test(t) || /[A-Za-z0-9+/]{4000,}/.test(t)) hata('gömülü base64 olabilir: ' + path.relative(PK, f));
  if (/\bhttps?:\/\/(?!localhost)/.test(t.replace(/http:\/\/&lt;[^"]*/g, ''))) for (const m of t.matchAll(/\bhttps?:\/\/[^\s"'`<)]+/g)) if (!/localhost|&lt;|<bilgisayar/.test(m[0])) hata('dış adres: ' + m[0] + ' (' + path.relative(PK, f) + ')');
  if (f.endsWith('.html')) for (const m of t.matchAll(/\b(?:src|href)="([^"]+)"/g)) { const h = m[1].split('#')[0]; if (h && !h.startsWith('#')) coz(f, h); }
  if (f.endsWith('.css')) for (const m of t.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) coz(f, m[1]); }
// veri dosyalarındaki yollar (inceleme.html'e göre)
global.window = {}; const req = createRequire(import.meta.url);
for (const v of ['kabul_veri', 'medya_veri', 'denge_veri']) { const p = path.join(PK, 'veri', v + '.js'); if (!fs.existsSync(p)) { hata('veri yok: ' + v); continue; } req(p); }
const gez2 = o => { if (typeof o === 'string') { if (/^(gorsel|ses|video)\/[^\s]+\.(webp|jpg|png|m4a|mp3|mp4|ogg)$/.test(o)) coz(path.join(PK, 'inceleme.html'), o); return; } if (o && typeof o === 'object') for (const x of Object.values(o)) gez2(x); };
gez2(window.KABUL_MEDYA);
sonuc.statik.cozulen_yol = yol; sonuc.statik.kirik = [...kirik]; if (kirik.size) hata(`${kirik.size} kırık yerel başvuru`);
const M = window.KABUL_MEDYA || {}; sonuc.statik.ekran = (M.ekranlar || []).length; sonuc.statik.ekran_eksik = (M.ekranlar || []).filter(e => !e.g880 || (e.p35 && !e.g667)).map(e => e.id);
sonuc.statik.ses = Object.keys(M.ses || {}).length; sonuc.statik.video = (M.anim?.videolar || []).length;
// ---- 2. tarayıcı
async function tarayici() {
  const { chromium } = req(path.join(process.env.NODE_PATH || '/opt/npm-tools/node_modules', 'playwright'));
  const srv = http.createServer((q, r) => { const p = path.join(PK, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(PK) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
    const tur = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain' }[path.extname(p)] || 'application/octet-stream';
    r.writeHead(200, { 'content-type': tur }); fs.createReadStream(p).pipe(r); }).listen(0); await new Promise(r => srv.once('listening', r));
  const HTTP = `http://localhost:${srv.address().port}/`, FILE = pathToFileURL(PK).href + '/';
  fs.mkdirSync(EKR, { recursive: true });
  const b = await chromium.launch();
  for (const [taban, tur] of [[FILE, 'file'], [HTTP, 'http']]) for (const [W, H] of [[390, 844], [667, 375], [1280, 800]]) for (const sayfa of ['inceleme.html', 'galeri.html']) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const p = await ctx.newPage(); const k = { tur, W, H, sayfa, hata: [], istek: [], kirikGorsel: [] };
    p.on('pageerror', e => k.hata.push('JS: ' + e.message)); p.on('console', m => { if (m.type() === 'error') k.hata.push('C: ' + m.text().slice(0, 200)); });
    p.on('requestfailed', r => /\.(m4a|mp3|mp4)$/.test(r.url()) && /ERR_ABORTED/.test(r.failure()?.errorText || '') ? null : k.istek.push(r.url().slice(-90) + ' ' + (r.failure()?.errorText || ''))); p.on('response', r => { if (r.status() >= 400) k.istek.push(r.status() + ' ' + r.url().slice(-90)); });
    try {
      await p.goto(taban + sayfa, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(800);
      // bütün bölümleri aç, bütün tembel görselleri zorla yükle (galeride her bölümün ilk sayfası)
      await p.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; d.dispatchEvent(new Event('toggle')); }); });
      await p.waitForTimeout(1500);
      await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; const s = i.src; i.src = ''; i.src = s; }));
      await p.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 60000 }).catch(() => k.hata.push('görseller zamanında yüklenmedi'));
      k.kirikGorsel = await p.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth && i.getAttribute('src')).map(i => i.getAttribute('src')));
      k.gorsel = await p.evaluate(() => document.images.length);
      k.ses = await p.evaluate(() => document.querySelectorAll('audio').length);
      k.tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (sayfa === 'inceleme.html') {
        // ısı haritası: bir hücreye dokun
        const kutu = await p.$('#isikap svg'); if (kutu) { await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); await kutu.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const bb = await kutu.boundingBox(); await p.mouse.click(bb.x + bb.width * 0.5, bb.y + bb.height * 0.6); await p.waitForTimeout(300); k.isi = await p.$eval('#isibilgi', e => e.textContent.slice(0, 160)); if (!/^Sv \d+/.test(k.isi)) k.hata.push('ısı haritası dokunması değer göstermedi'); } else k.hata.push('ısı haritası yok');
        k.isiHucre = await p.evaluate(() => document.querySelectorAll('#isikap rect').length);
        k.cizgi = await p.evaluate(() => document.querySelectorAll('#cizkap path[data-u]').length);
        // karar ver ve dışa aktar
        await p.click('#ic2 .madde [data-d=duzeltme]'); await p.fill('#ic2 .madde textarea', 'deneme açıklaması'); await p.click('#goster'); k.disa = await p.$eval('#disametin', e => e.value);
        if (!/DÜZELTME İSTE/.test(k.disa) || !/deneme açıklaması/.test(k.disa)) k.hata.push('dışa aktarma metni beklenen kararı içermiyor');
        const dl = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), p.click('#indir')]); k.indirme = dl[0] ? dl[0].suggestedFilename() : null; if (!k.indirme) k.hata.push('indirme başlamadı');
        k.kalici = await p.evaluate(() => KABUL.kalici());
        // örnek sesler gerçekten çözülebiliyor mu (her türden biri: müzik kesiti, açılış, ortam, sfx, npc)
        k.sesOrnek = await p.evaluate(async () => { const S = window.KABUL_MEDYA.ses, tur = {}; for (const [id, s] of Object.entries(S)) tur[s.tur] ||= s.dosya; const out = {};
          for (const [t, f] of Object.entries(tur)) out[t] = await new Promise(r => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => r(Math.round(a.duration * 10) / 10); a.onerror = () => r('HATA'); a.src = f; setTimeout(() => r('zaman aşımı'), 15000); }); return out; });
        if (Object.values(k.sesOrnek).some(v => typeof v !== 'number')) k.hata.push('ses çözülemedi: ' + JSON.stringify(k.sesOrnek));
        await p.evaluate(() => KABUL.sil());
        await p.evaluate(() => { window.scrollTo(0, 0); }); await p.screenshot({ path: `${EKR}/inceleme_${tur}_${W}x${H}.png` });
        await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('#b5').scrollIntoView(); }); await p.waitForTimeout(500); await p.screenshot({ path: `${EKR}/denge_${tur}_${W}x${H}.png` });
        k.disa = k.disa.length;
      } else {
        const r = await p.$('#ekranlar button.resim'); if (r) { await r.click(); await p.waitForTimeout(800); k.kutu = await p.evaluate(() => { const i = document.querySelector('#kutu.acik img'); return i ? (i.complete && i.naturalWidth) : 0; }); await p.screenshot({ path: `${EKR}/galeri_kutu_${tur}_${W}x${H}.png` }); await p.keyboard.press('Escape'); }
        await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: `${EKR}/galeri_${tur}_${W}x${H}.png` });
        k.video = await p.evaluate(() => document.querySelectorAll('#animasyon button.resim').length);
        k.videoOrnek = await p.evaluate(async () => Promise.all((window.KABUL_MEDYA.anim.videolar || []).slice(0, 3).map(v => new Promise(r => { const e = document.createElement('video'); e.muted = true; e.preload = 'metadata'; e.onloadedmetadata = () => r(Math.round(e.duration * 10) / 10); e.onerror = () => r('HATA'); e.src = v.dosya; setTimeout(() => r('zaman aşımı'), 15000); }))));
        if (k.videoOrnek.some(v => typeof v !== 'number')) k.hata.push('video çözülemedi: ' + JSON.stringify(k.videoOrnek));
      }
    } catch (e) { k.hata.push('BETİK: ' + e.message.slice(0, 200)); }
    if (k.kirikGorsel.length) hata(`${tur} ${W}x${H} ${sayfa}: ${k.kirikGorsel.length} kırık görsel`); if (k.hata.length) hata(`${tur} ${W}x${H} ${sayfa}: ${k.hata.length} hata (${k.hata[0]})`); if (k.istek.length) hata(`${tur} ${W}x${H} ${sayfa}: ${k.istek.length} başarısız istek (${k.istek[0]})`);
    if (k.tasma > 2) hata(`${tur} ${W}x${H} ${sayfa}: yatay taşma ${k.tasma}px`);
    sonuc.tarayici.push(k); await ctx.close(); console.error(`${tur} ${W}x${H} ${sayfa}: hata ${k.hata.length}, istek ${k.istek.length}, görsel ${k.gorsel} (kırık ${k.kirikGorsel.length}), ses ${k.ses}`);
  }
  await b.close(); srv.close();
}
if (!A.includes('--tarayicisiz')) await tarayici();
fs.mkdirSync(EKR, { recursive: true }); fs.writeFileSync(path.join(EKR, 'denetim.json'), JSON.stringify(sonuc, null, 1));
console.log(JSON.stringify({ statik: { ...sonuc.statik, kirik: sonuc.statik.kirik.slice(0, 10) }, tarayici_kosu: sonuc.tarayici.length, hata: sonuc.hata }, null, 1));
process.exit(sonuc.hata.length ? 1 : 0);
