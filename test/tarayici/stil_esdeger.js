// Paketli stil eşdeğerliği (docs/fable/PERFORMANS.md): kaynak.html'in yüklediği BÜTÜN stiller (satır içi <style> + 45 dosya) ile
// index.html'in paketleri (css/pk-stil-*.css + ertelenen css/pk-karakter-*.css ve css/pk-gorsel-*.css) tarayıcının CSSOM'unda kural kural AYNI mı?
// Karşılaştırma tarayıcının ayrıştırdığı hâl üzerinden yapılır (cssText): boşluk/yorum farkı yok sayılır, sıra (basamaklama) birebir
// denetlenir. Paket tarafında: var(--ddg-N) → pk-gorsel'deki asıl data: URI geri konur ve kural yeniden ayrıştırılır; url() yolları
// mutlak yapılır ve ?v=<karma> sürüm eki atılır. JS engellenir (yalnız stiller).
// Kullanım: PORT=8802 NODE_PATH=/opt/npm-tools/node_modules node test/tarayici/stil_esdeger.js [çıktı.json]   (çıkış 0 = aynı)
const { chromium } = require('playwright'); const fs = require('fs');
const PORT = process.env.PORT || 8802, URL = `http://localhost:${PORT}/`, OUT = process.argv[2];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ serviceWorkers: 'block' });
  const kurallar = async (sayfa, gorselEkle) => {
    const p = await ctx.newPage(); await p.route(/\.js(\?|$)/, r => r.abort());
    // yükleme ilerleme tabanlı (DUZELTME.md): sabit 30 sn gezinme sınırı yok; 30 sn hiçbir istek bitmezse kaldı
    let son = Date.now(); p.on('requestfinished', () => { son = Date.now(); }); p.on('requestfailed', () => { son = Date.now(); });
    let iz; await Promise.race([p.goto(URL + sayfa, { waitUntil: 'load', timeout: 0 }), new Promise((_, no) => { iz = setInterval(() => { if (Date.now() - son > 30000) no(new Error(`ASKI: ${sayfa} yüklenirken 30 sn hiçbir istek bitmedi`)); }, 1000); })]).finally(() => clearInterval(iz));
    const R = await p.evaluate(async paket => {
      const sonuc = []; let degiskenSayisi = 0;
      // paket: pk-stil metnindeki var(--ddg-N) → pk-gorsel'deki asıl url(data:…); tarayıcı bu metni pk-stil adresini taban alarak ayrıştırır
      const ayristir = async href => {
        let metin = await (await fetch(href)).text();
        if (paket) {
          const gorsel = {}; for (const g of [...(window.DD_PAKET?.css || []), ...(window.DD_PAKET?.cssOn || [])]) { /* 2. tur: karakter ekranı görselleri ayrı (pk-karakter) */ const t = await (await fetch(g)).text(); for (const m of t.matchAll(/(--ddg-\d+):(url\("(?:[^"\\]|\\.)*"\))/g)) gorsel[m[1]] = m[2]; }
          degiskenSayisi = Object.keys(gorsel).length;
          metin = metin.replace(/var\((--ddg-\d+)\)/g, (m, ad) => gorsel[ad] || m);
        }
        const t = new CSSStyleSheet({ baseURL: new URL(href, document.baseURI).href }); t.replaceSync(metin); return t;
      };
      for (const s of document.styleSheets) {
        const taban = s.href || document.baseURI;
        const kaynakSayfa = paket && s.href && /pk-stil-/.test(s.href) ? await ayristir(s.href) : s;
        for (const r of kaynakSayfa.cssRules) {
          let t = r.cssText.replace(/url\('([^']*)'\)/g, 'url("$1")').replace(/url\(([^"')\s][^)\s]*)\)/g, 'url("$1")');
          t = t.replace(/url\("([^"]*)"\)/g, (m, u) => { if (/^data:/i.test(u)) return m; let a; try { a = new URL(u, taban).href; } catch { a = u; } return `url("${a.replace(/\?v=[0-9a-f]{10}/, '')}")`; });
          // var()/env() içeren bildirimleri tarayıcı ayrıştırmadan (ham belirteçlerle) saklar: küçültücünün attığı virgül/ayraç çevresi
          // boşlukları, tek/çift tırnak ve url(…)/url("…") yazımı anlamsızdır; iki tarafta da aynı biçimde sadeleştirilir.
          t = t.replace(/url\(([^"')\s][^)\s]*)\)/g, 'url("$1")').replace(/'([^'"\\]*)'/g, '"$1"').replace(/\s*([,/()])\s*/g, '$1').replace(/\s+/g, ' ');
          sonuc.push(t);
        }
      }
      return { kurallar: sonuc, sayfa: document.styleSheets.length, degisken: degiskenSayisi };
    }, gorselEkle);
    await p.close(); return R;
  };
  const K = await kurallar('kaynak.html', false), P = await kurallar('index.html', true);
  const fark = []; const n = Math.max(K.kurallar.length, P.kurallar.length);
  for (let i = 0; i < n && fark.length < 20; i++) if (K.kurallar[i] !== P.kurallar[i]) { const a = K.kurallar[i] || '', c = P.kurallar[i] || ''; let j = 0; while (j < a.length && a[j] === c[j]) j++; fark.push({ i, konum: j, kaynak: a.slice(Math.max(0, j - 120), j + 160), paket: c.slice(Math.max(0, j - 120), j + 160) }); }
  const sonuc = { kaynak_kural: K.kurallar.length, paket_kural: P.kurallar.length, kaynak_sayfa: K.sayfa, paket_sayfa: P.sayfa, gorsel_degisken: P.degisken, fark_sayisi: fark.length, fark, ayni: fark.length === 0 && K.kurallar.length === P.kurallar.length };
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(sonuc, null, 1));
  console.log(JSON.stringify({ ...sonuc, fark: fark.slice(0, 3) }, null, 1));
  await b.close(); process.exit(sonuc.ayni ? 0 : 1);
})().catch(e => { console.error('BETİK HATASI', e); process.exit(2); });
