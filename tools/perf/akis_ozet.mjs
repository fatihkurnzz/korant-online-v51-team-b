// akis_olc.js çıktılarından önce/sonra tablosu (docs/fable/PERFORMANS.md "2. tur") ve küçültülmüş kanıt dosyası.
// Kullanım: node tools/perf/akis_ozet.mjs tablo <önce.json> <sonra.json> [soguk|sicak]
//           node tools/perf/akis_ozet.mjs kucult <girdi.json> <çıktı.json>   (şelale yalnız medyan koşuda, ≤ 1 MB kanıt için)
import fs from 'node:fs';
const [, , kip, a, b, t = 'soguk'] = process.argv;
const oku = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const med = x => { const s = x.filter(v => v != null).sort((p, q) => p - q); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const sn = v => (v == null ? '—' : (v / 1000).toFixed(1).replace('.', ','));
const ADIM = [
  ['ilk_ekran', 'İlk etkileşimli ekran (gezinmeden)', 'an'],
  ['karakter', 'Karakter seçimi: "Oyuna gir"den', 'sure'], ['karakter', 'Karakter seçimi: gezinmeden (toplam)', 'an'],
  ['baskent', 'Başkent: karakter ekranında "Oyuna gir"den', 'sure'], ['baskent', 'Başkent: gezinmeden (toplam)', 'an'],
  ['savas_vs', 'İlk savaş: VS ekranı', 'sure'], ['savas_baslat', 'İlk savaş: "Başla" → savaş sahnesi', 'sure'], ['savas', 'İlk savaş: toplam (VS + başlat)', 'sure'],
  ['donus', 'Savaştan çekil → başkent', 'sure'],
];
for (const e of ['bag', 'diyarMap', 'pazar', 'clan', 'meydan']) ADIM.push([`ekran1_${e}`, `Ekran ilk açılış: ${e}`, 'sure']);
for (const e of ['bag', 'diyarMap', 'pazar', 'clan', 'meydan']) ADIM.push([`ekran2_${e}`, `Ekran önbellekli (2.) açılış: ${e}`, 'sure']);
const deger = (S, ad, alan) => med(S.kosular.map(k => k[t]?.adim?.[ad]?.[alan]));
const tekil = (S, ad, alan) => S.kosular.map(k => sn(k[t]?.adim?.[ad]?.[alan])).join(' · ');
if (kip === 'tablo') {
  const A = oku(a), B = oku(b);
  console.log(`| ${t} (3 tekrar medyanı, sn) | önce | sonra | önce tekil | sonra tekil |\n|---|---|---|---|---|`);
  for (const [ad, et, alan] of ADIM) console.log(`| ${et} | ${sn(deger(A, ad, alan))} | ${sn(deger(B, ad, alan))} | ${tekil(A, ad, alan)} | ${tekil(B, ad, alan)} |`);
  const muz = S => med(S.kosular.map(k => k[t]?.muzik?.intro_istek_tikten_ms));
  console.log(`| Açılış müziği isteği: "Oyuna gir"den | ${sn(muz(A))} | ${sn(muz(B))} | ${S_(A)} | ${S_(B)} |`);
  function S_(S) { return S.kosular.map(k => sn(k[t]?.muzik?.intro_istek_tikten_ms)).join(' · '); }
  const ag = (S, adim) => { const v = med(S.kosular.map(k => k[t]?.ag?.[adim]?.bayt)); return v == null ? '—' : (v / 1e6).toFixed(2).replace('.', ',') + ' MB'; };
  for (const adim of ['ilk_ekran', 'karakter', 'baskent', 'savas']) console.log(`| Aktarılan bayt (adım içinde başlayan istekler): ${adim} | ${ag(A, adim)} | ${ag(B, adim)} | | |`);
  const yuk = S => S.kosular.map(k => k[t]?.loadavg_bas?.[0]).join(' / ');
  console.log(`| Yük ortalaması (koşu başı, 1 dk) | ${yuk(A)} | ${yuk(B)} | | |`);
  const hata = S => S.kosular.map(k => k[t]?.hata?.length ?? '—').join(' / ');
  console.log(`| Sayfa/konsol hatası | ${hata(A)} | ${hata(B)} | | |`);
} else if (kip === 'fiziksel') {
  // Kritik bayt: adımın hazır anına dek BİTEN, çizim türündeki (belge/betik/stil/görsel/yazı tipi) ve ses akışı isteklerinin aktarılan
  // baytı (medyan koşu). Alt sınır = bayt / 200 000 B/sn (tanımlı iniş) + sıralı gidiş-dönüş sayısı × 150 ms.
  const S = oku(a), TUR = new Set(['Document', 'Script', 'Stylesheet', 'Image', 'Font', 'Media', 'Fetch']);
  const k = S.kosular.map(x => x[t]); const m = med(k.map(x => x.adim.karakter?.sure)); const K = k.find(x => x.adim.karakter?.sure === m);
  const L = K.selale; const sat = [];
  for (const [ad, rtt] of [['ilk_ekran', 3], ['karakter', 5], ['baskent', 6], ['savas', 8]]) {
    const an = K.adim[ad]?.an; if (an == null) continue;
    const bit = L.filter(r => r.son != null && r.son <= an && TUR.has(r.tur));
    const bayt = bit.reduce((x, r) => x + r.bayt, 0);
    sat.push({ adim: ad, hazir_ms: an, kritik_bayt: bayt, alt_sinir_ms: Math.round(bayt / 200 + rtt * 150), istek: bit.length });
  }
  console.log(JSON.stringify({ kaynak: a, tur: t, koşu_karakter_medyan: m, adimlar: sat }, null, 1));
} else if (kip === 'kucult') {
  const S = oku(a);
  for (const tt of ['soguk', 'sicak']) {
    const k = S.kosular.map(x => x[tt]).filter(Boolean); if (!k.length) continue;
    const m = med(k.map(x => x.adim.karakter?.sure)); const mi = k.findIndex(x => x.adim.karakter?.sure === m);
    k.forEach((x, i) => { if (i !== mi) delete x.selale; else x.selale = x.selale.map(r => [r.u.replace(/\?v=.*/, ''), r.tur, r.bas, r.son, r.bayt, r.onbellek ? 1 : 0]); delete x.en_buyuk; });
  }
  fs.writeFileSync(b, JSON.stringify(S));
  console.log(b, (fs.statSync(b).size / 1024).toFixed(0) + ' KB');
}
