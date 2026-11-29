// Meydan / Canlı Meydan eşleşme dengesi (motor v90+; yalnız bire bir kahraman düellosu — Battle.soloPvp()).
// PvE, grup kipleri ve v90 öncesi başlamış savaşların tekrarları bu tablodan hiç etkilenmez.
//
// Neden: bire bir düelloda sonuç, iki uzmanlığın eşit bütçeli kurulumları arasındaki küçük sistematik hasar farkına çok
// duyarlı (ölçüm: tipik fark ~%10, sonucu döndüren gürültü ~%15). Uzmanlık başına tek çarpan (v57–v80 katmanları) eşleşme
// bazlı üstünlükleri kapatamıyor. Bu tablo her seviye için 28 eşleşmenin her birine tek bir düzeltme verir.
//
// Biçim: T[seviye] = 28 sayılık dizi; sıra PAIRS ile aynı (PATH_KEYS sırasında i<j). Değer x = ln(h): eşleşmedeki ilk
// uzmanlığın hasar avantajı. Uygulama simetriktir: ilk → ikinci hasarı × exp(x/2), ikinci → ilk hasarı × exp(-x/2).
// Seviye iki dövüşçünün seviye ortalamasıdır (yuvarlanır, 12–65 aralığına sıkıştırılır). 12 altı: düzeltme yok.
// Tablo araçla üretilir (tools/denge/meydan_kalibre.mjs); elle düzenlenmez. Kaynak tohumları kalibrasyon kaydındadır.
export const DENGE_PATHS = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran'];
export const PAIRS = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) PAIRS.push([DENGE_PATHS[i], DENGE_PATHS[j]]);
const IDX = new Map(PAIRS.map(([a, b], k) => [a + '>' + b, k]));
export const MEYDAN_DENGE = { lim: 0.55, T: {} }; // lim: |x| üst sınırı (aşırı düzeltme koruması)
export const setMeydanDenge = t => { MEYDAN_DENGE.T = t || {}; };
// a uzmanlığının b uzmanlığına verdiği hasarın çarpanı
export function duelMult(a, b, lvl) {
  if (!a || !b || a === b) return 1;
  const row = MEYDAN_DENGE.T[Math.max(12, Math.min(65, Math.round(lvl)))]; if (!row) return 1;
  let k = IDX.get(a + '>' + b), s = 1; if (k === undefined) { k = IDX.get(b + '>' + a); s = -1; } if (k === undefined) return 1;
  const x = Math.max(-MEYDAN_DENGE.lim, Math.min(MEYDAN_DENGE.lim, row[k] || 0));
  return Math.exp(s * x / 2);
}
