// V51 Savaş menüsü / Keşif / Hızlı Av / Sefer haritası / Avantajlar — gerçek tarayıcı doğrulaması (geliştirici ölçümü; bağımsız kabul DEĞİLDİR).
//   PORT=8765 node tools/v51k/dogrula.js <sancak_durum.json> <ocak_durum.json> <cikti_dizini> [sayfa=index.html]
// Her (halk × ölçü × dil) için akış: Savaş menüsü → Keşif seçimi → Keşfe çık → kilitli savaş hazırlığı → Erken dön (onay) →
// Sefer haritası → savaş hazırlığı (Hızlı Av) → Hızlı Av koşusu → ortak bekleme → Avantajlar.
// Denetimler: JS hatası 0; görünür dokunma hedefi ≥ 44×44 (mantıksal ölçek); yeni öğeler pencere/kip kutusundan taşmaz;
// 1×4 menü tek satır; harita geçerli aşamaya odaklı; kilit metni; bekleme sayacı; EN'de Türkçe harfli yeni dizgi yok.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [, , SANCAK, OCAK, CIKTI, SAYFA = 'index.html'] = process.argv; const PORT = process.env.PORT || 8765;
if (!SANCAK || !OCAK || !CIKTI) { console.error('kullanım: dogrula.js <sancak.json> <ocak.json> <çıktı> [sayfa]'); process.exit(2); }
fs.mkdirSync(CIKTI, { recursive: true });
const OLCU = [[880, 406], [667, 375], [412, 915]], DIL = ['tr', 'en'], HALK = [['sancak', SANCAK], ['ocak', OCAK]];
const bekle = (p, ms) => p.waitForTimeout(ms);
const eylem = (p, a, d = {}) => p.evaluate(({ a, d }) => { const b = document.createElement('button'); b.dataset.a = a; for (const k in d) b.dataset[k] = d[k]; b.style.display = 'none'; document.querySelector('#hud').appendChild(b); b.click(); b.remove(); }, { a, d });
// Görünür dokunma hedefleri ve taşma: ölçüler mantıksal pikseldir (gövde ölçeği / dönüşü geri alınır).
const olc = (p, kok) => p.evaluate(kok => {
  const K = document.querySelector(kok); if (!K || K.hidden) return { yok: true };
  const cs = getComputedStyle(document.documentElement), s = parseFloat(cs.getPropertyValue('--s')) || 1, rot = document.documentElement.classList.contains('rot');
  const kr = K.getBoundingClientRect(), kucuk = [], tasan = [];
  const gor = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  for (const e of K.querySelectorAll('button, [data-a], a[href], input, select')) {
    if (!gor(e) || e.closest('[hidden]')) continue; const r = e.getBoundingClientRect();
    let w = r.width / s, h = r.height / s; if (rot) [w, h] = [h, w];
    // dokunma alanını büyüten ::after payı (mevcut kit deseni) hesaba katılır
    const a = getComputedStyle(e, '::after'); let ew = 0, eh = 0;
    if (a.content !== 'none' && a.position === 'absolute') { const t = parseFloat(a.top) || 0, b = parseFloat(a.bottom) || 0, l = parseFloat(a.left) || 0, rr = parseFloat(a.right) || 0; eh = Math.max(0, -t) + Math.max(0, -b); ew = Math.max(0, -l) + Math.max(0, -rr); }
    if (w + ew < 43.5 || h + eh < 43.5) kucuk.push([e.dataset.a || e.tagName, (e.className || '').toString().slice(0, 40), Math.round(w + ew), Math.round(h + eh)]);
    if (e.closest('.sf-gor')) continue; // kaydırılan haritada görünmeyen düğüm taşma değildir (odak ayrıca denetlenir)
    if (r.right < kr.left - 1 || r.left > kr.right + 1 || r.bottom < kr.top - 1 || r.top > kr.bottom + 1) tasan.push([e.dataset.a || e.tagName, 'kutunun dışında']);
  }
  return { kucuk, tasan, metin: K.innerText.replace(/\s+/g, ' ').slice(0, 1200) };
}, kok);
const TR_HARF = /[çğıöşüÇĞİÖŞÜ]/;
// EN'de korunan terimler (docs/fable/ICERIK_KAPANIS.md §2) ve özel adlar Türkçe kalır.
const KORUNAN = /Akçe|Köz|Şan|Kragmir|Elentha|Vahran|Kül Geçidi|Kızıl Bahar|Sisli Çukur|Yaşka|Yashka|Örs|Küçük|Azılı|Bileği|Yağmur|Güneş|Kılıç|Kadem|Çarkı|Otağı|Edran|Volgar|Anıtı|Işınlanma|Taş Yemini|İksir|Parşömen|Ahır|Çanta|Görevler|Karakter|Yetenek/;
(async () => {
  const b = await chromium.launch(); const rapor = [], hatalar = [];
  for (const [halk, durum] of HALK) for (const [W, H] of OLCU) for (const dil of DIL) {
    const ad = `${halk}_${W}x${H}_${dil}`, bul = [];
    const ctx = await b.newContext({ viewport: { width: W, height: H }, storageState: durum, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript(l => { try { localStorage.setItem('dd_lang', l); } catch { } }, dil);
    const p = await ctx.newPage(); const js = []; p.on('pageerror', e => js.push(String(e).slice(0, 240))); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|Failed to load resource/.test(m.text())) js.push('C:' + m.text().slice(0, 200)); });
    await p.goto(`http://localhost:${PORT}/${SAYFA}`); await bekle(p, 2500);
    let hub = false;
    for (let i = 0; i < 90 && !hub; i++) { const d = await p.evaluate(() => { const g = s => { const e = document.querySelector(s); return e && e.offsetParent !== null; }; return g('.ld-go') ? '.ld-go' : g('.sv-go') ? '.sv-go' : g('#tkenter') ? '#tkenter' : (document.querySelector('#hud') && !document.querySelector('#hud').hidden) ? 'hub' : ''; });
      if (d === 'hub') hub = true; else { if (d) await p.evaluate(q => document.querySelector(q).click(), d); await bekle(p, 800); } }
    if (!hub) { hatalar.push(`${ad}: başkente ulaşılamadı`); await ctx.close(); continue; }
    await bekle(p, 2500); await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); document.querySelector('.p26o-x')?.click(); });
    const cek = async n => p.screenshot({ path: path.join(CIKTI, `${ad}_${n}.jpg`), type: 'jpeg', quality: 72 });
    const denet = async (n, kok, ek = () => []) => { const o = await olc(p, kok); if (o.yok) { bul.push(`${n}: ${kok} açılmadı`); return o; }
      for (const k of o.kucuk) bul.push(`${n}: 44 px altı ${JSON.stringify(k)}`); for (const t of o.tasan) bul.push(`${n}: ${JSON.stringify(t)}`);
      if (dil === 'en') { const kalan = o.metin.split(/[·:|\n]| {2,}/).map(x => x.trim()).filter(x => TR_HARF.test(x) && !KORUNAN.test(x)); if (kalan.length) bul.push(`${n}: EN'de Türkçe kaldı ${JSON.stringify(kalan.slice(0, 4))}`); }
      for (const e of await ek(o)) bul.push(`${n}: ${e}`); await cek(n); return o; };

    // HUD: Avantajlar erişimi var, görünür "Ares / Yeni Sunucu" etiketi yok
    const hud = await p.evaluate(() => ({ av: !!document.querySelector('#hud .ph-av'), ares: /Ares|Yeni Sunucu|New Server/.test(document.querySelector('#hud').innerText) }));
    if (!hud.av) bul.push('hud: Avantajlar düğmesi yok'); if (hud.ares) bul.push('hud: görünür sunucu adı etiketi'); await cek('00_hud');
    // 1) Savaş menüsü 1×4
    await eylem(p, 'savas'); await bekle(p, 1400);
    await denet('01_savas_menu', '#modal', async () => { const r = await p.evaluate(() => { const rot = document.documentElement.classList.contains('rot'); const k = [...document.querySelectorAll('#modal .k4-kart')].map(e => e.getBoundingClientRect()); return { n: k.length, tek: k.every(x => Math.abs((rot ? x.left : x.top) - (rot ? k[0].left : k[0].top)) < 2), alt: ['svDivan', 'svCzPk', 'svEtkinlik'].every(a => document.querySelector(`#modal [data-a="${a}"]`)) }; });
      return [r.n === 4 ? '' : `kart sayısı ${r.n}`, r.tek ? '' : 'kartlar tek sırada değil (2×2?)', r.alt ? '' : 'Şan Divanı / CZ-PK / Etkinlik erişimi eksik'].filter(Boolean); });
    await eylem(p, 'closeModal'); await bekle(p, 400);
    // 2) Keşif: seçim → çık → etkin
    await eylem(p, 'kesif'); await bekle(p, 2200);
    await denet('02_kesif_secim', '#win', async () => { const n = await p.evaluate(() => document.querySelectorAll('#win .kf-sure').length); return n === 5 ? [] : [`süre kartı ${n}`]; });
    await eylem(p, 'kesifSure', { d: 'k15' }); await bekle(p, 500); await eylem(p, 'kesifCik'); await bekle(p, 1500);
    await denet('03_kesif_etkin', '#win', async () => { const r = await p.evaluate(() => ({ s: document.querySelector('#win [data-ks]')?.textContent || '', d: !!document.querySelector('#win [data-a="kesifDon"]') })); return [/\d\d:\d\d/.test(r.s) ? '' : 'sayaç yok', r.d ? '' : 'Erken Dön yok'].filter(Boolean); });
    await eylem(p, 'closeWin'); await bekle(p, 500);
    // 3) Keşifteyken savaş hazırlığı: kilit metni, Başla kapalı
    await eylem(p, 'stage', { id: '1-1' }); await bekle(p, 3000);
    await denet('04_kilitli_hazirlik', '#win', async () => { const r = await p.evaluate(() => ({ k: !!document.querySelector('#win .hv-not.kilit'), b: document.querySelector('#win [data-a="vsStart"]')?.disabled })); return [r.k ? '' : 'kilit notu yok', r.b ? '' : 'Başla açık kaldı'].filter(Boolean); });
    await eylem(p, 'closeWin'); await bekle(p, 500);
    // 4) Erken dönüş: onay ister, ödül vermez
    await eylem(p, 'kesif'); await bekle(p, 1500); await eylem(p, 'kesifDon'); await bekle(p, 900);
    await denet('05_erken_don_onay', '#modal');
    await p.evaluate(() => document.querySelector('#modal [data-a="yes"]')?.click()); await bekle(p, 1500);
    const don = await p.evaluate(() => !!document.querySelector('#win .kf-sure')); if (!don) bul.push('erken dönüş: seçim ekranına dönülmedi');
    await eylem(p, 'closeWin'); await bekle(p, 500);
    // 5) Sefer haritası
    await eylem(p, 'gate', { tab: 'zones' }); await bekle(p, 3200);
    await denet('06_sefer_harita', '#win', async () => { const r = await p.evaluate(() => { const g = document.querySelector('#win .sf-gor'), d = g?.querySelector('.sf-d.simdi'); if (!g || !d) return { yok: 1 }; const a = g.getBoundingClientRect(), c = d.getBoundingClientRect(); return { n: g.querySelectorAll('.sf-d').length, ic: c.left >= a.left - 1 && c.right <= a.right + 1 && c.top >= a.top - 1 && c.bottom <= a.bottom + 1, diyar: !!document.querySelector('#win [data-a="diyarMap"]'), bg: getComputedStyle(g.querySelector('.sf-tuval')).backgroundImage.includes('sefer_') }; });
      return r.yok ? ['harita/geçerli düğüm yok'] : [r.n === 25 ? '' : `düğüm ${r.n}`, r.ic ? '' : 'geçerli aşama görünür alanda değil', r.diyar ? '' : 'Diyar Haritası dönüşü yok', r.bg ? '' : 'panorama yok'].filter(Boolean); });
    // 6) Savaş hazırlığı + Hızlı Av
    await eylem(p, 'stage', { id: '1-1' }); await bekle(p, 2500);
    for (let i = 0; i < 20 && !await p.evaluate(() => { const h = document.querySelector('#win [data-a="havKos"]'); return h && !h.disabled; }); i++) await bekle(p, 500); // uygunluk sunucudan sorulur
    const hz = await denet('07_hazirlik_hizli_av', '#win', async () => { const r = await p.evaluate(() => { const h = document.querySelector('#win [data-a="havKos"]'), s = document.querySelector('#win [data-a="vsStart"]'); return { h: !!h, acik: h && !h.disabled, yan: h && s && (document.documentElement.classList.contains('rot') ? Math.abs(h.getBoundingClientRect().left - s.getBoundingClientRect().left) : Math.abs(h.getBoundingClientRect().top - s.getBoundingClientRect().top)) < 30 }; }); return [r.h ? '' : 'Hızlı Av düğmesi yok', r.acik ? '' : 'Hızlı Av uygun değil (seviye 3, 1-1)', r.yan ? '' : 'Hızlı Av Başla\'nın yanında değil'].filter(Boolean); });
    if (!hz.yok) { await eylem(p, 'havKos'); await bekle(p, 6000);
      await denet('08_hizli_av_sonuc', '#modal'); await eylem(p, 'closeModal'); await bekle(p, 600); await eylem(p, 'closeWin'); await bekle(p, 500);
      await eylem(p, 'stage', { id: '1-1' }); await bekle(p, 3000);
      await denet('09_ortak_bekleme', '#win', async () => { const r = await p.evaluate(() => ({ s: document.querySelector('#win [data-hc]')?.textContent || '', b: document.querySelector('#win [data-a="vsStart"]')?.disabled, at: !!document.querySelector('#win [data-a="havAtla"]') })); return [/0[34]:\d\d/.test(r.s) ? '' : `bekleme sayacı "${r.s}"`, r.b ? '' : 'Başla beklemede açık', r.at ? '' : 'kaldırma düğmesi yok'].filter(Boolean); }); }
    await eylem(p, 'closeWin'); await bekle(p, 500);
    // 7) Avantajlar
    await eylem(p, 'avantaj'); await bekle(p, 1400); await denet('10_avantajlar', '#modal'); await eylem(p, 'closeModal');
    for (const e of js) bul.push('JS: ' + e);
    rapor.push({ ad, bulgu: bul }); console.log(ad, bul.length ? 'BULGU ' + bul.length : 'TEMİZ'); await ctx.close();
  }
  await b.close();
  const ozet = { tarih: new Date().toISOString(), sayfa: SAYFA, kosu: rapor.length, temiz: rapor.filter(r => !r.bulgu.length).length, hatalar, rapor, not: 'Geliştirici ölçümü; bağımsız kabul değildir (independent_acceptance=false).' };
  fs.writeFileSync(path.join(CIKTI, 'dogrula.json'), JSON.stringify(ozet, null, 1));
  console.log(JSON.stringify({ kosu: ozet.kosu, temiz: ozet.temiz, hatalar }));
  process.exit(ozet.kosu === 12 && ozet.temiz === 12 && !hatalar.length ? 0 : 1);
})();
