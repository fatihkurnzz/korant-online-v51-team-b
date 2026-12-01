// Savaş dengesi ısı haritası verisi (R28 + R29) → kullanici_kabul/veri/denge_veri.js (window.KABUL_DENGE = {...})
// Kullanım: node tools/kabul/denge_veri.mjs [--r28 <json>] [--r29 <json>] [--r28ozet <txt>] [--r29ozet <txt>] [--cikti <js>]
// Varsayılan girdiler docs/fable/denge/ altındadır. Nihai kabul koşusu güncellenince yalnız bu betiği (ya da uret.mjs'yi) yeniden çalıştırın.
// Girdi biçimi: seviyeler → { "a|b|katman": [a zaferi, beraberlik, savaş] }  (R29'da seviyeler[L].eslesme; secim de okunur)
// Değer = a'nın puanı = (zafer + beraberlik/2) / savaş × 100  (nihai_r28_ozet.txt'teki uzmanlık ortalamasıyla aynı tanım)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (ad, vars) => { const i = process.argv.indexOf('--' + ad); return i > 0 ? path.resolve(process.argv[i + 1]) : path.join(KOK, vars); };
const G = {
  r28: arg('r28', 'docs/fable/denge/NIHAI_R28_HAM_OZET.json'), r29: arg('r29', 'docs/fable/denge/NIHAI_R29_HAM_OZET.json'),
  r28ozet: arg('r28ozet', 'docs/fable/denge/nihai_r28_ozet.txt'), r29ozet: arg('r29ozet', 'docs/fable/denge/nihai_r29_ozet.txt'),
  cikti: arg('cikti', 'kullanici_kabul/veri/denge_veri.js'),
};
const UZ = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran'];
const UZAD = { sur: 'Sur Bekçisi', yaran: 'Zırh Yaran', agu: 'Ağu', nisanci: 'Nişancı', otaci: 'Otacı', bozan: 'Büyübozan', alaz: 'Alazcı', boran: 'Boran' };
const KATAD = { standard4: 'Standart +4', rare7: 'Nadir +7' };
const r1 = x => Math.round(x * 10) / 10;
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const sayac = new Map(); // ! işaretli uzmanlık noktaları (özet metninden): "L12": {nisanci: true}
const isaretOku = f => { const o = {}; if (!fs.existsSync(f)) return null; let L = null;
  for (const s of fs.readFileSync(f, 'utf8').split('\n')) { const m = s.match(/^L(\d+):/); if (m) { L = m[1]; continue; }
    if (L && /^\s+sur:/.test(s)) for (const x of s.matchAll(/(\w+):([\d.]+)!/g)) (o[L] ||= {})[x[1]] = +x[2]; }
  return o; };
function isle(dosya, ad, ozetDosya) {
  const J = JSON.parse(fs.readFileSync(dosya, 'utf8')); const S = J.seviyeler; const seviye = Object.keys(S).map(Number).sort((a, b) => a - b);
  const ciftler = []; for (let i = 0; i < UZ.length; i++) for (let j = i + 1; j < UZ.length; j++) ciftler.push([UZ[i], UZ[j]]);
  const katmanlar = new Set(); for (const L of seviye) for (const k of Object.keys(S[L].eslesme || S[L])) katmanlar.add(k.split('|')[2]);
  const kat = [...katmanlar].sort((a, b) => (a === 'standard4' ? -1 : b === 'standard4' ? 1 : a.localeCompare(b)));
  const deger = {}, ber = {}, uzman = {}, uzmanKat = {}; let disari = 0, toplam = 0, eksik = 0, enKotu = [];
  for (const k of kat) { deger[k] = []; ber[k] = []; uzmanKat[k] = Object.fromEntries(UZ.map(u => [u, []])); }
  for (const u of UZ) uzman[u] = [];
  for (const L of seviye) {
    const E = S[L].eslesme || S[L]; const top = Object.fromEntries(UZ.map(u => [u, [0, 0]]));
    for (const k of kat) {
      const satir = [], bsatir = []; const kt = Object.fromEntries(UZ.map(u => [u, [0, 0]]));
      for (const [a, b] of ciftler) {
        let v = E[`${a}|${b}|${k}`], ters = false; if (!v) { v = E[`${b}|${a}|${k}`]; ters = true; }
        if (!v) { satir.push(null); bsatir.push(null); eksik++; continue; }
        const [w, d, n] = v; let pa = (w + d / 2) / n * 100; if (ters) pa = 100 - pa;
        satir.push(r1(pa)); bsatir.push(r1(d / n * 100)); toplam++; if (pa < 25 || pa > 75) { disari++; enKotu.push({ L, k, a, b, v: r1(pa) }); }
        for (const [u, p] of [[a, pa], [b, 100 - pa]]) { top[u][0] += p; top[u][1]++; kt[u][0] += p; kt[u][1]++; }
      }
      deger[k].push(satir); ber[k].push(bsatir); for (const u of UZ) uzmanKat[k][u].push(kt[u][1] ? r1(kt[u][0] / kt[u][1]) : null);
    }
    for (const u of UZ) uzman[u].push(top[u][1] ? r1(top[u][0] / top[u][1]) : null);
  }
  enKotu.sort((x, y) => Math.abs(y.v - 50) - Math.abs(x.v - 50));
  return { ad, dosya: path.relative(KOK, dosya), sha256: sha(dosya), aciklama: J.aciklama || '', komut: J.komut || '', kaynak_commit: J.kaynak_commit || null,
    shared_sha256: J.shared_sha256 || null, seviye, katman: kat, katman_ad: kat.map(k => KATAD[k] || k), ciftler, deger, beraberlik: ber, uzman, uzmanKat,
    secim: seviye.some(L => S[L].secim) ? Object.fromEntries(seviye.map(L => [L, S[L].secim || null])) : null,
    isaret: isaretOku(ozetDosya), ozet_dosya: fs.existsSync(ozetDosya) ? path.relative(KOK, ozetDosya) : null,
    sayim: { hucre: toplam, disari_25_75: disari, eksik }, en_uc: enKotu.slice(0, 12) };
}
const out = { uretim: new Date().toISOString(), uzmanlik: UZ, uzmanlik_ad: UZAD, bant: [25, 75],
  tanim: 'Hücre = satırdaki (a) uzmanlığın sütundaki (b) uzmanlığa karşı puanı: (zafer + beraberlik/2) / savaş, %. 200 tohum × 4 savaş = 800 savaş/hücre.',
  r28: isle(G.r28, 'R28 (özgün ölçüt, olağan kurulumlar)', G.r28ozet), r29: isle(G.r29, 'R29 (en iyi yanıt kurulumları)', G.r29ozet) };
if (!out.r29.kaynak_commit) out.r29.kaynak_commit_not = 'R29 dosyası kaynak commit taşımıyor; R28 ile aynı kabul kaynağında ölçüldüğü FABLE_DENETIM_DURUMU.json "kaynak" alanında yazılı.';
fs.mkdirSync(path.dirname(G.cikti), { recursive: true });
fs.writeFileSync(G.cikti, '// OTOMATİK: node tools/kabul/denge_veri.mjs — elle düzenlemeyin.\nwindow.KABUL_DENGE = ' + JSON.stringify(out) + ';\n');
console.log(JSON.stringify({ cikti: path.relative(KOK, G.cikti), bayt: fs.statSync(G.cikti).size, r28: out.r28.sayim, r29: out.r29.sayim }));
