// REV04 grafik katmanı olumsuz testleri (00_BASLA §6): eksik paket, bozuk bayt, kısa (bayat) paket, WebP olmayan parça,
// geçersiz aralık, tam geri alma ve kategori bayrakları. Her durumda beklenen: REV04 parçası verilmez, sayfa hatası yok, eski yol kalır.
// Kullanım: python3 -m http.server 8765 -d oyun-son &  ;  node test/tarayici/rev04_negatif.js <çıktı.json>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2] || 'rev04_negatif.json'; const PORT = process.env.PORT || 8765; const KOK = `http://localhost:${PORT}`; const KKOK = `http://localhost:${process.env.KAYNAK_PORT || PORT}`; // kaynak.html yayın kümesinde yok: ayrı kapıdan
const OYUN = path.join(__dirname, '..', '..', 'oyun-son');
const dizinMetni = fs.readFileSync(path.join(OYUN, 'js', 'rev04-dizin.js'), 'utf8');
const R4 = JSON.parse(dizinMetni.slice(dizinMetni.indexOf('export const R4 = ') + 18).replace(/;\s*$/, ''));
const PAKET = process.env.R4_PAKET || 'esya'; const D = R4.p[PAKET]; const ANAHTAR = D.v[0][0];
const DOSYA = D.u.split('?')[0]; const asil = fs.readFileSync(path.join(OYUN, DOSYA));

(async () => {
  const b = await chromium.launch(); const R = {}; const ayrinti = {};
  // sayfa: 'paket' (index.html) ya da 'kaynak' (kaynak.html; dizin dosyası ayrı indiği için aralık testi burada yapılır)
  const dene = async (ad, { govde, durum = 200, sorgu = '', yerel = null, dizin = null, sayfa = 'paket', bekle }) => {
    const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, serviceWorkers: 'block' }); const p = await ctx.newPage(); const err = [];
    p.on('pageerror', e => err.push(e.message.slice(0, 160)));
    if (govde !== undefined || durum !== 200) await p.route('**/' + DOSYA + '*', r => r.fulfill({ status: durum, body: govde ?? Buffer.alloc(0), contentType: 'application/octet-stream' }));
    if (dizin) await p.route('**/js/rev04-dizin.js*', r => r.fulfill({ status: 200, body: dizin, contentType: 'text/javascript' }));
    if (yerel) await p.addInitScript(o => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, yerel);
    await p.goto(`${sayfa === 'kaynak' ? KKOK + '/kaynak.html' : KOK + '/'}?gfx=low${sorgu}`);
    await p.waitForFunction(() => !!window.DD_R4, null, { timeout: 30000 });
    const s = await p.evaluate(async ([pk, k]) => { const ok = await window.DD_R4.yukle(pk); return { ok, url: window.DD_R4.url(k), var: window.DD_R4.var(k), durum: window.DD_R4.durum(), sinif: document.documentElement.className }; }, [PAKET, ANAHTAR]);
    // oyun yine açılıyor mu: başlık ekranından ilerle
    const acildi = await p.waitForSelector('.ld-go, .sv-go', { timeout: 30000 }).then(() => true).catch(() => false);
    s.sayfaHatasi = err; s.acildi = acildi; ayrinti[ad] = s; R[ad] = !!bekle(s) && !err.length && acildi; await ctx.close();
  };
  const geriBekle = neden => s => s.ok === false && s.url === '' && s.durum.geri === true && !s.durum.hazir.length && !/\br4\b/.test(s.sinif) && s.durum.hatalar.some(h => neden.test(h));

  // 0) olumlu denetim: dokunulmamış paket hazır olur
  await dene('saglam_paket_hazir', { bekle: s => s.ok === true && s.url.startsWith('blob:') && !s.durum.geri && s.durum.hazir.includes(PAKET) });
  // 1) eksik paket (404)
  await dene('eksik_paket_404', { durum: 404, bekle: geriBekle(/HTTP 404/) });
  // 2) tek baytı bozuk paket (aynı boy) → SHA-256
  const bozuk = Buffer.from(asil); bozuk[Math.floor(bozuk.length / 2)] ^= 0xff;
  await dene('bozuk_bayt_sha', { govde: bozuk, bekle: geriBekle(/sha256/) });
  // 3) kısa/bayat paket (boy uyuşmaz)
  await dene('kisa_bayat_paket', { govde: asil.subarray(0, asil.length - 1000), bekle: geriBekle(/len /) });
  // 4) boş gövde
  await dene('bos_govde', { govde: Buffer.alloc(0), bekle: geriBekle(/len /) });
  // 5) geçersiz aralık: dizinde ilk parçanın boyu paketi aşar (paket ve SHA sağlam) — kaynak sayfada
  const kotu = JSON.parse(JSON.stringify(R4)); kotu.p[PAKET].v[0][2] = D.n + 10;
  await dene('gecersiz_aralik', { sayfa: 'kaynak', dizin: `export const R4 = ${JSON.stringify(kotu)};\n`, bekle: geriBekle(/range: /) });
  // 6) WebP olmayan parça: dizinde ilk parçanın başı 4 bayt kaydırılır
  const kayik = JSON.parse(JSON.stringify(R4)); kayik.p[PAKET].v[0][1] += 4;
  await dene('webp_olmayan_parca', { sayfa: 'kaynak', dizin: `export const R4 = ${JSON.stringify(kayik)};\n`, bekle: geriBekle(/webp: /) });
  // 7) yanlış özet: dizindeki SHA başka (bayat dizin ↔ yeni paket)
  const bayat = JSON.parse(JSON.stringify(R4)); bayat.p[PAKET].h = '0'.repeat(64);
  await dene('bayat_dizin_ozeti', { sayfa: 'kaynak', dizin: `export const R4 = ${JSON.stringify(bayat)};\n`, bekle: geriBekle(/sha256/) });
  // 8) tam geri alma bayrakları: sorgu ve yerel ayar
  const kapali = s => s.ok === false && s.url === '' && s.var === false && s.durum.geri === true && !s.durum.hatalar.length;
  await dene('geri_al_sorgu_r4_0', { sorgu: '&r4=0', bekle: kapali });
  await dene('geri_al_yerel_dd_r4_0', { yerel: { dd_r4: '0' }, bekle: kapali });
  // 9) kategori bayrağı: paket iner ama o kategorinin parçası verilmez; REV04'ün kalanı açık
  const kat = ANAHTAR.split(':', 1)[0];
  await dene('kategori_bayragi_sorgu', { sorgu: `&r4_${kat}=0`, bekle: s => s.url === '' && s.var === false && s.durum.geri === false });
  await dene('kategori_bayragi_yerel', { yerel: { ['dd_r4_' + kat]: '0' }, bekle: s => s.url === '' && s.var === false && s.durum.geri === false });
  // 10) oturum içi geri alma çağrısı: hazır parçalar bırakılır
  {
    const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, serviceWorkers: 'block' }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(`${KOK}/?gfx=low`); await p.waitForFunction(() => !!window.DD_R4, null, { timeout: 30000 });
    const s = await p.evaluate(async ([pk, k]) => { await window.DD_R4.yukle(pk); const once = window.DD_R4.url(k); let olay = null; addEventListener('dd-r4-geri', e => { olay = e.detail.neden; }); window.DD_R4.geriAl('test'); return { once, sonra: window.DD_R4.url(k), olay, durum: window.DD_R4.durum(), yeniden: await window.DD_R4.yukle(pk) }; }, [PAKET, ANAHTAR]);
    ayrinti.oturum_ici_geri_al = s; R.oturum_ici_geri_al = s.once.startsWith('blob:') && s.sonra === '' && s.olay === 'test' && s.durum.geri && s.yeniden === false && !err.length; await ctx.close();
  }
  await b.close();
  const kalan = Object.entries(R).filter(([, v]) => !v).map(([k]) => k);
  fs.writeFileSync(out, JSON.stringify({ paket: PAKET, anahtar: ANAHTAR, surum: R4.s, sonuc: R, kalan, ayrinti }, null, 1));
  console.log(JSON.stringify({ gecen: Object.keys(R).length - kalan.length, toplam: Object.keys(R).length, kalan }));
  process.exit(kalan.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
