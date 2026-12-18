// B4 deneyi işlev denetimleri (yerel, kısıtsız ağ). Kullanım: NODE_PATH=... node denetim.js <adres> <çıktı.json> [ad...]
// Adlar: halk0 halk1 internetsiz ertelenen_hata kendi_ek_hata eksik_gorsel yukseltme (yukseltme: YUKSELT_ESKI ve YUKSELT_YENI komutları
// aynı portta sırayla sunucu açar; aşağıda). Her denetim YENİ kalıcı profilde.
const { chromium } = require('playwright'); const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const [, , URL0, OUT = 'denetim.json', ...ADLAR] = process.argv;
const VW = { width: 667, height: 375 };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const profil = () => fs.mkdtempSync(path.join(os.tmpdir(), 'b4d-'));

async function ac(sw = false, url = URL0) {
  const ctx = await chromium.launchPersistentContext(profil(), { viewport: VW, serviceWorkers: sw ? 'allow' : 'block' });
  const p = ctx.pages()[0] || await ctx.newPage();
  const hata = []; p.on('pageerror', e => hata.push('js: ' + e.message.slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error') hata.push('konsol: ' + m.text().slice(0, 200)); });
  return { ctx, p, hata, url };
}
async function olustur(p, irk) { // karakter oluştur, başkente var
  for (let i = 0; i < 120 && !(await p.$('[data-o="race"]')); i++) { await p.evaluate(() => { document.querySelector('.ld-go')?.click(); document.querySelector('.sv-go')?.click(); }); await bekle(500); }
  await p.evaluate(i => document.querySelectorAll('[data-o="race"]')[i]?.click(), irk); await bekle(300);
  await p.fill('#olzname', irk ? 'DenO' : 'DenS'); await p.evaluate(() => document.querySelector('#olzgo')?.click());
  return baskente(p);
}
async function baskente(p) {
  for (let i = 0; i < 600; i++) {
    await p.evaluate(() => { document.querySelector('.ld-go')?.click(); const s = document.querySelector('.sv-go'); if (s && !s.disabled) s.click(); document.querySelector('#tkenter')?.click();
      [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç' && b.offsetParent)?.click(); document.querySelector('.tskip')?.click();
      for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } }
      document.querySelector('.p26o-x')?.click(); }).catch(() => 0);
    if (await p.evaluate(() => !document.querySelector('#tksel') && !!document.documentElement.dataset.hub2d && !!document.querySelector('#hud')).catch(() => false)) return true;
    await bekle(200);
  }
  return false;
}
const durum = p => p.evaluate(() => ({ r4: window.DD_R4?.durum?.() || null, halk: window.__b4Halk || null, ertDeneme: window.__b4ErtDeneme ?? null, ertHata: window.__b4ErtHata ?? null,
  faction: document.documentElement.dataset.faction || null, r4astra: document.documentElement.classList.contains('r4-astra'),
  kit: getComputedStyle(document.documentElement).getPropertyValue('--r-ana_cerceve_9slice').slice(0, 30) || null,
  giris: [...document.querySelectorAll('script[type=module]')].map(s => s.src.replace(/^.*\//, '')).join(' ') })).catch(e => ({ hata: String(e) }));
async function ertBekle(p, sn = 120) { for (let i = 0; i < sn * 2; i++) { const d = await durum(p); const b4 = ['astraErt', 'kitErt', 'astraS', 'astraO', 'kitS', 'kitO'].filter(x => d.r4?.paketler.includes(x));
  if (b4.length && b4.every(x => d.r4.hazir.includes(x))) return true; await bekle(500); } return false; }
async function menu(p) { // alt şeritteki ilk pencereyi aç, görsel tanımsız öğe var mı
  await p.evaluate(() => { const b = [...document.querySelectorAll('#hud button, .dock button')].find(x => /Karakter|Çanta|Kahraman/i.test(x.textContent || x.title || x.getAttribute('aria-label') || '')); (b || document.querySelector('.dock button'))?.click(); }).catch(() => 0);
  await bekle(3000);
  return p.evaluate(() => { const w = document.querySelector('#win:not([hidden])'); if (!w) return { acik: false };
    const imgs = [...w.querySelectorAll('img')]; return { acik: true, img: imgs.length, kirik: imgs.filter(i => i.complete && !i.naturalWidth).map(i => i.src.slice(0, 60)).slice(0, 5) }; }).catch(e => ({ hata: String(e) }));
}

const D = {
  async halk0() { const o = await ac(); await o.p.goto(URL0); const R = { baskent: await olustur(o.p, 0) }; R.ert = await ertBekle(o.p); R.menu = await menu(o.p); R.d = await durum(o.p);
    await o.p.reload(); R.donen_baskent = await baskente(o.p); R.donen_ert = await ertBekle(o.p); R.donen = await durum(o.p); R.hata = o.hata; await o.ctx.close(); return R; },
  async halk1() { const o = await ac(); await o.p.goto(URL0); const R = { baskent: await olustur(o.p, 1) }; R.ert = await ertBekle(o.p); R.menu = await menu(o.p); R.d = await durum(o.p);
    await o.p.reload(); R.donen_baskent = await baskente(o.p); R.donen_ert = await ertBekle(o.p); R.donen = await durum(o.p); R.hata = o.hata; await o.ctx.close(); return R; },
  // servis çalışanı açık; çevrimiçi oturum (ertelenen dahil) → internetsiz yeniden açılış
  async internetsiz() { const o = await ac(true); await o.p.goto(URL0); const R = { baskent: await olustur(o.p, 0) }; R.ert = await ertBekle(o.p);
    R.sw = await o.p.evaluate(() => navigator.serviceWorker?.controller ? 'denetliyor' : 'yok'); await bekle(3000);
    await o.ctx.setOffline(true); await o.p.reload().catch(e => R.reload_hata = String(e).slice(0, 120));
    R.cevrimdisi_baskent = await baskente(o.p); R.cevrimdisi_ert = await ertBekle(o.p, 30); R.cevrimdisi = await durum(o.p); R.menu = await menu(o.p); R.hata = o.hata; await o.ctx.close(); return R; },
  // ertelenen + karşı halk eki engellenir → oyun sürer, yeniden deneme sayacı artar; engel kalkınca ('online' olayı ve zamanlayıcı) tamamlanır
  async ertelenen_hata() { const o = await ac(); await o.p.goto(URL0); const R = {}; let engel = true;
    await o.ctx.route(/img\/r4\/(astra|kit)-(e|cs|co)\.bin/, r => engel ? r.abort('failed') : r.continue());
    // dönen tek halklı oyuncu (kayıt önce oluşturulur, sonra engelli yeniden açılış)
    engel = false; R.olustur = await olustur(o.p, 0); await ertBekle(o.p, 60);
    const o2 = await ac(); await o2.p.goto(URL0); await o2.p.evaluate(s => { for (const [k, v] of s) localStorage.setItem(k, v); }, await o.p.evaluate(() => Object.entries(localStorage))); await o.ctx.close();
    engel = true; await o2.ctx.route(/img\/r4\/(astra|kit)-(e|co)\.bin/, r => engel ? r.abort('failed') : r.continue());
    await o2.p.reload(); R.baskent = await baskente(o2.p); await bekle(12000); R.engelli = await durum(o2.p); R.menu = await menu(o2.p);
    engel = false; await o2.ctx.setOffline(true); await bekle(500); await o2.ctx.setOffline(false);
    const t = Date.now(); R.tamam = await ertBekle(o2.p, 90); R.tamam_sn = (Date.now() - t) / 1000; R.son = await durum(o2.p); R.hata = o2.hata; await o2.ctx.close(); return R; },
  // kendi halk eki inmezse: tam REV04 geri alma (çekirdekle aynı kural), oyun eski görsellerle açılır
  async kendi_ek_hata() { const o = await ac(); await o.p.goto(URL0); const R = { olustur: await olustur(o.p, 1) }; await ertBekle(o.p, 60);
    await o.ctx.route(/img\/r4\/(astra|kit)-co\.bin/, r => r.abort('failed')); await o.p.reload(); R.baskent = await baskente(o.p); await bekle(3000);
    R.d = await durum(o.p); R.menu = await menu(o.p); R.hata = o.hata; await o.ctx.close(); return R; },
  // eksik görsel: başkentte kullanılan bir görsel 404 → oyun sürer
  async eksik_gorsel() { const o = await ac(); await o.p.goto(URL0); const R = { olustur: await olustur(o.p, 0) }; await ertBekle(o.p, 60);
    await o.ctx.route(/img\/ortak\/E-U01\.png|img\/r4\/kisi\.bin/, r => r.fulfill({ status: 404, body: '' })); await o.p.reload(); R.baskent = await baskente(o.p);
    R.menu = await menu(o.p); R.d = await durum(o.p); R.hata = o.hata; await o.ctx.close(); return R; },
  // eski önbellekten yükseltme: aynı kökende önce ürün (YUKSELT_ESKI dizini), SW açık, oturum; sonra aynı portta E2b; yeniden açılış
  async yukseltme() { const port = new URL(URL0).port, R = {};
    const sun = d => spawn(process.execPath, ['sunucu/sunucu.mjs'], { cwd: d, env: { ...process.env, DD_YEREL: '1', PORT: port }, stdio: 'ignore' });
    let s = sun(process.env.YUKSELT_ESKI); await bekle(1500);
    const o = await ac(true); await o.p.goto(URL0); R.eski_baskent = await olustur(o.p, 0); await bekle(8000); R.eski = await durum(o.p);
    R.sw = await o.p.evaluate(() => navigator.serviceWorker?.controller ? 'denetliyor' : 'yok'); s.kill(); await bekle(1000);
    s = sun(process.env.YUKSELT_YENI); await bekle(1500);
    await o.p.reload(); R.yeni_baskent = await baskente(o.p); R.yeni_ert = await ertBekle(o.p, 90); R.yeni = await durum(o.p); R.menu = await menu(o.p);
    await o.p.reload(); R.ikinci_baskent = await baskente(o.p); R.ikinci = await durum(o.p); R.hata = o.hata; await o.ctx.close(); s.kill(); return R; },
};
(async () => { const S = { url: URL0, zaman: new Date().toISOString(), sonuc: {} };
  for (const a of ADLAR) { const t = Date.now(); try { S.sonuc[a] = await D[a](); } catch (e) { S.sonuc[a] = { betik_hatasi: String(e).slice(0, 300) }; } S.sonuc[a].sure_sn = (Date.now() - t) / 1000;
    console.log(a, JSON.stringify(S.sonuc[a]).slice(0, 900)); fs.writeFileSync(OUT, JSON.stringify(S, null, 1)); }
})();
