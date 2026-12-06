// B2 Ö1 · v93 kapsam ayrımı: kayıtlı gerçek kurulumlar (test/uyum/kayitlar, en yeni motor dosyası) v92 ve v93 ile autoPlay edilir.
// Beklenen: solo PvP dışındaki (PvE, grup, anıt, sancak, kule, kuyu, derinlik …) bütün kurulumlarda olay akışı ve özet BAYT BAYT aynı;
// solo PvP'de fark yalnız son karşılık ([A65-V43]) yaşanan savaşlarda olabilir. Ayrıca A/B/C/D anahtarlarının tek tek etkisi sayılır.
//   node --experimental-default-type=module tools/denge/v93_ayrim.mjs <oyun-son> [kayıt.json.gz] > ayrim.json
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { kanon, sha } from '../../test/uyum/kayit_ortak.mjs';
const kok = resolve(process.argv[2] || 'oyun-son');
const dosya = resolve(process.argv[3] || 'test/uyum/kayitlar/v90.json.gz');
const B = await import(pathToFileURL(resolve(kok, 'shared', 'battle.js')));
const D = JSON.parse(zlib.gunzipSync(fs.readFileSync(dosya)).toString('utf8'));

function oyna(setup, v, anahtar) {
  const eski = { ...B.LS93 };
  Object.assign(B.LS93, anahtar);
  try {
    const s = structuredClone(setup); s.v = v;
    const b = new B.Battle(s), olaylar = [];
    let ls = 0;
    const r = B.autoPlay(s);
    // olay akışı: autoPlay'in hamleleriyle replay (sink ile)
    const h = [];
    const rr = B.replay(structuredClone(s), r.actions, (bb, ev) => { for (const e of ev) { if (e.t === 'lastStand') ls++; } h.push(kanon(ev)); });
    void b; void olaylar;
    return { ozet: sha(kanon(r.summary)), olay: sha(h.join('\n')), ls, ok: rr.ok, kazanan: r.summary.winner };
  } finally { Object.assign(B.LS93, eski); }
}
const sonuc = { dosya: dosya.split('/').at(-1), kayit: D.kayitlar.length, kip: {}, solo: { toplam: 0, son_karsilik: 0, fark: 0, fark_son_karsiliksiz: 0, kazanan_degisti: 0 },
  diger: { toplam: 0, fark: 0 }, anahtar: {} };
const ANAHTARLAR = { A: { B: false, C: false, D: false }, B: { A: false, C: false, D: false }, C: { A: false, B: false, D: false }, D: { A: false, B: false, C: false } };
for (const ad of Object.keys(ANAHTARLAR)) sonuc.anahtar[ad] = { fark: 0, kazanan_degisti: 0 };
for (const k of D.kayitlar) {
  const solo = new B.Battle(structuredClone({ ...k.setup, v: 93 })).soloPvp();
  sonuc.kip[k.mode] = sonuc.kip[k.mode] || { n: 0, fark: 0 };
  sonuc.kip[k.mode].n++;
  const a = oyna(k.setup, 92, {}), b = oyna(k.setup, 93, {});
  const fark = a.ozet !== b.ozet || a.olay !== b.olay;
  if (fark) sonuc.kip[k.mode].fark++;
  if (solo) {
    sonuc.solo.toplam++;
    if (a.ls || b.ls) sonuc.solo.son_karsilik++;
    if (fark) sonuc.solo.fark++;
    if (fark && !a.ls && !b.ls) sonuc.solo.fark_son_karsiliksiz++;
    if (a.kazanan !== b.kazanan) sonuc.solo.kazanan_degisti++;
    for (const [ad, an] of Object.entries(ANAHTARLAR)) {
      const c = oyna(k.setup, 93, an);
      if (c.ozet !== a.ozet || c.olay !== a.olay) sonuc.anahtar[ad].fark++;
      if (c.kazanan !== a.kazanan) sonuc.anahtar[ad].kazanan_degisti++;
    }
  } else {
    sonuc.diger.toplam++;
    if (fark) sonuc.diger.fark++;
  }
}
sonuc.gecti = sonuc.diger.fark === 0 && sonuc.solo.fark_son_karsiliksiz === 0;
console.log(JSON.stringify(sonuc, null, 1));
process.exit(sonuc.gecti ? 0 : 1);
