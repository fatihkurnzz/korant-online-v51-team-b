// Belirlenimci rastgele sayı üreteci (mulberry32). Savaş motoru yalnızca bunu kullanır:
// aynı tohum + aynı hamleler = istemcide ve sunucuda bit bit aynı savaş.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const pickFrom = (rand, arr) => arr[Math.floor(rand() * arr.length)];
// Ağırlıklı seçim: [[değer, ağırlık], ...]
export function weighted(rand, pairs) {
  let total = 0;
  for (const p of pairs) total += p[1];
  let r = rand() * total;
  for (const p of pairs) { r -= p[1]; if (r < 0) return p[0]; }
  return pairs[pairs.length - 1][0];
}

// P8 A2-05: kural kimliklerinin sıralaması yerel ayardan bağımsızdır. Seçeneksiz localeCompare oyuncunun diline göre değişir
// (tr'de 'I' ı'nın büyüğüdür: 'Ia' 'ia'dan önce değil sonra gelir) → yapay rakip kuşamı, nöbet/ortak savaş sırası cihaza göre
// değişebilirdi. Yazdırılabilir ASCII'de ICU kök harmanlamanın birebiri (en-US Node/tarayıcı sonucu ile aynı; Unity
// YerelAyarEsdegeri.AsciiSirasi ile aynı tablo): birincil sıra tabloda, eşitse kısa önce, sonra küçük harf büyükten önce.
// ASCII dışı kimlikte (kurallarda yok) önceki davranış korunur.
const KIMLIK_SIRA = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789aAbBcCdDeEfFgGhHiIjJkKlLmMnNoOpPqQrRsStTuUvVwWxXyYzZ";
const KS_BIR = new Int32Array(128).fill(-1), KS_UC = new Int32Array(128);
{ let w = 0; for (let i = 0; i < KIMLIK_SIRA.length; i++) { const c = KIMLIK_SIRA.charCodeAt(i); if (c >= 65 && c <= 90) { KS_BIR[c] = KS_BIR[c + 32]; KS_UC[c] = 1; } else KS_BIR[c] = w++; } }
const ksAscii = s => { for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c < 32 || c > 126) return false; } return true; };
export function kimlikSira(a, b) {
  a = String(a); b = String(b);
  if (!ksAscii(a) || !ksAscii(b)) return a.localeCompare(b);
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) { const x = KS_BIR[a.charCodeAt(i)], y = KS_BIR[b.charCodeAt(i)]; if (x !== y) return x < y ? -1 : 1; }
  if (a.length !== b.length) return a.length < b.length ? -1 : 1;
  for (let i = 0; i < n; i++) { const x = KS_UC[a.charCodeAt(i)], y = KS_UC[b.charCodeAt(i)]; if (x !== y) return x < y ? -1 : 1; }
  return 0;
}
