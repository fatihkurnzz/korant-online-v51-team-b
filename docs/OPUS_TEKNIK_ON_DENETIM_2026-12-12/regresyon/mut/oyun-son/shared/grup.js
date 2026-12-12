// Grup savaşı uzmanlık payı (A32 adayı). Hisar Kuşatması'nda tek kahramanın uzmanlık farkı (destek yolları geride) ayrıca
// moda özgü çarpanla kapatılır (GRUP.siege; yalnız oyuncu kahramanı). Sancak Savaşı ve Anıt Savaşı'nda aynı sınıfın iki uzmanlığı, rakip takımdaki
// karşılığıyla (aynı sınıf, öbür yol) eşleştiğinde %45–55 aralığında kalsın diye kahraman biriminin can, saldırı ve büyü
// gücü moda ve seviyeye göre çarpılır. Savaş kurulurken (modes.js build) uygulanır ve savaş kaydına yazılır: motor ve eski
// kayıtların tekrarı değişmez. Meydan, Canlı Meydan ve PvE etkilenmez (onların katsayıları GPT/Gemini alanında).
// Sancak/Anıt kurulumu kayıtlı uzmanlığı açıkça verir; eski çağıranlar (Hisar) yetenek ağacı çıkarımını korur.
import { SKILLS } from './skills.js';
import { PATHS } from './paths.js';
const TREE = Object.fromEntries(Object.entries(PATHS).map(([k, v]) => [v.tree, k]));
export function unitPath(u) {
  const c = {};
  for (const id of u?.skills || []) { const S = SKILLS[id]; const k = S && (TREE[S.tree] || (Object.hasOwn(PATHS, S.path) ? S.path : null)); if (k && PATHS[k].cls === u.cls) c[k] = (c[k] || 0) + 1; }
  let best = null; for (const k of Object.keys(c)) if (!best || c[k] > c[best]) best = k;
  return best;
}
const lerp = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (x - a) / (b - a); } return pts.at(-1)[1]; };
// GRUP[mod][yol] = [[seviye, çarpan], …] (boşsa 1); düğümler arası doğrusal. Nihai kabul Fable denetiminde.
// A32 kalibrasyonu: a32/pooled_fit.py (bütün kalibrasyon koşuları tek logit modelde, 5 seviyede bir düğüm, [1,2,1] yumuşatma;
// kalibrasyon tohumları OFF 1000–3000 ve 8000; nihai holdout OFF 13000/15000/17000 bağımsız). Rahip çifti (otaci/bozan)
// çarpana duyarsız çıktı (kutsama13 düz +1500 can, sifa4 düz 720 şifa): çarpan verilmedi, ayrı bulgu (GPT/Fable).
// pve2 (2026-11-30): banner/anit tabloları yeni grup kurallarıyla (Yorgunluk, kutsama takım güçlendirmesi payı, Can Artışı dolumu)
// rahip dışı üç çift için yeniden ayarlandı: test/pve/grup_rol.mjs (OFF 7400000, N=48) taban ve ×1,1/÷1,1 eğimi; hedef q0,3 ve q0,8
// ortalaması %50; düzeltme ±%12 ile sınırlı, ara düğümler doğrusal. Eşyaya bağlı kalan (Sv 65 q0,8 Sur) raporda.
// pve3 (2026-12-01): rahip dışı üç çift N=200 çiftle (test/pve/ayar_grup.mjs, ayar tohumu OFF 7600000/7650000; ×1,1/÷1,1 eğimi,
// logit doğrusal; hedef q0,3 ve q0,8 ortalaması %50; düzeltme ±%15 sınırlı, ara düğümler log-doğrusal) yeniden ayarlandı.
// Sancak Sv 40 Ağu/Nişancı düzeltmesi doğrulamada (OFF 9600000) fazla çıktı (q0,8 %51 → %38,5): ayar + iki doğrulama tabanının
// birleşik tahminiyle (%51,9) ×0,974'e indirildi; yeniden doğrulama OFF 9700000.
// Rahip çifti Sv 35 ve üstünde çarpana yine duyarsız (eğim ≈ 0): tabloyla değil, kök nedenle ele alındı (battle.js).
export const GRUP = {
  // Hisar: yalnız oyuncunun kahramanı (muhafız dalgaları değişmez); hedef her yolun skoru = seviyenin taban ortalaması (a32/siege_r.mjs)
  // pve2 (2026-11-30): motorun v91 Yorgunluk kuralıyla rahip↔rahip kilitlenmesi kalktı; eski tablo kilitlenmeyi telafi ediyordu
  // (Otacı Sv 65 ×1,548). Yeniden ayar (Yorgunluk + grup Can Artışı/kutsama kurallarıyla): test/pve/ayar_siege.mjs (OFF 7400000,
  // N=40 × 2 eşya, [1,2,1] yumuşatma). Önceki tablo git geçmişinde.
  siege: { sur: [[40, 0.86], [45, 0.898], [50, 0.948], [55, 0.961], [60, 0.917], [65, 0.84]], yaran: [[40, 0.8], [45, 0.842], [50, 0.921], [55, 0.956], [60, 0.899], [65, 0.803]], agu: [[40, 1.107], [45, 1.118], [50, 1.154], [55, 1.138], [60, 1.1], [65, 1.129]], nisanci: [[40, 1.196], [45, 1.192], [50, 1.171], [55, 1.156], [60, 1.145], [65, 1.133]], otaci: [[40, 1.298], [45, 1.312], [50, 1.14], [55, 0.944], [60, 0.967], [65, 1.081]], bozan: [[40, 1.306], [45, 1.225], [50, 1.03], [55, 0.898], [60, 0.927], [65, 1.026]], alaz: [[40, 0.814], [45, 0.838], [50, 0.922], [55, 1.023], [60, 1.067], [65, 1.058]], boran: [[40, 0.725], [45, 0.783], [50, 0.876], [55, 0.997], [60, 1.05], [65, 0.979]] },
  banner: { agu: [[40, 0.984], [45, 0.989], [50, 1.003], [55, 1.011], [60, 1.056], [65, 1.195]], nisanci: [[40, 1.017], [45, 1.011], [50, 0.997], [55, 0.988], [60, 0.947], [65, 0.837]], alaz: [[40, 1.118], [45, 1.112], [50, 1.084], [55, 1.049], [60, 1.026], [65, 0.978]], boran: [[40, 0.894], [45, 0.899], [50, 0.922], [55, 0.953], [60, 0.974], [65, 1.022]], sur: [[40, 1.316], [45, 1.257], [50, 1.184], [55, 1.168], [60, 1.184], [65, 1.242]], yaran: [[40, 0.759], [45, 0.796], [50, 0.845], [55, 0.855], [60, 0.844], [65, 0.805]] },
  anit: { agu: [[20, 0.992], [25, 1.042], [30, 1.117], [35, 1.147], [40, 1.063], [45, 1.019], [50, 0.999], [55, 0.986], [60, 1.024], [65, 1.125]], nisanci: [[20, 1.008], [25, 0.96], [30, 0.895], [35, 0.873], [40, 0.941], [45, 0.982], [50, 1.001], [55, 1.015], [60, 0.977], [65, 0.889]], alaz: [[20, 0.817], [25, 0.776], [30, 0.797], [35, 0.829], [40, 0.831], [45, 0.816], [50, 0.799], [55, 0.807], [60, 0.834], [65, 0.873]], boran: [[20, 1.224], [25, 1.288], [30, 1.254], [35, 1.205], [40, 1.202], [45, 1.226], [50, 1.252], [55, 1.238], [60, 1.198], [65, 1.147]], sur: [[20, 1.092], [25, 0.98], [30, 1.019], [35, 1.138], [40, 1.166], [45, 1.13], [50, 1.085], [55, 1.023], [60, 1.026], [65, 1.131]], yaran: [[20, 0.916], [25, 1.021], [30, 0.983], [35, 0.879], [40, 0.857], [45, 0.885], [50, 0.922], [55, 0.979], [60, 0.975], [65, 0.885]] },
};
export const grupFactor = (mode, path, lvl) => { const t = GRUP[mode]?.[path]; return t && t.length ? lerp(t, lvl || 1) : 1; };
// pve4 (2026-12-01) Sancak eşya duyarlı payı. Kök neden (docs/fable/PVE_TOPLU_SAVAS_4.md A1): Sur Bekçisi'nin katkısı müttefikleri
// korumaktan gelir (Bağlama/Kışkırtma ile hasarı üstüne çeker, Fedakârlık müttefiğe şifa, kalkan); Sancak müttefikleri ise oyuncunun
// eşyasından bağımsız olarak hep q0,5 grup botudur (modes.js banner.build). Zırh Yaran'ın katkısı kendi hasarıdır ve kendi eşyasıyla
// büyür. Kahramanın eşyası müttefiklerinkinden iyileştikçe Sur geride kalır (Sv 50/65 q0,8 rol %40–41), kötüleştikçe öne geçer (q0,3
// %56–57). Ablasyon (ayar tohumu OFF 7700000, N=40): müttefikler kahramanla aynı kalitede kurulunca Sv 50 q0,3 %36 / q0,8 %50 — eğim
// tersine döner; yani fark müttefik kalitesine göre göreli eşyadan. Pay: kahramanın Eşya Seviyesi / q0,5 grup botunun Eşya Seviyesi
// (GRUP_REF_IL; test/pve/grup_esya_ref.mjs) oranının üssü (GRUP_ESYA, seviye düğümleri), [0,5; 1,6] ile sınırlı. Sv 40'ta Sur'un
// koruma takımı (Kışkırtma Sv 45) henüz tam değil ve eğim yok: üs 0. Yalnız oyuncunun kahramanı (Eşya Seviyesi verilen çağrı).
export const GRUP_REF_IL = [[40, 61], [45, 61], [50, 74], [55, 74], [60, 84], [65, 92]];
// b: üs düğümleri · c: eşya payıyla birlikte gelen merkez düzeltmesi (q0,3 ve q0,8 rolünü birlikte %50'ye çeken çarpan)
export const GRUP_ESYA = { banner: { sur: { b: [[40, 0], [50, 0.445], [65, 0.7]], c: [[40, 1], [50, 1.179], [65, 1.12]] } } };
export function grupGearFactor(mode, path, lvl, il) {
  const t = GRUP_ESYA[mode]?.[path];
  if (!t || !(il > 0)) return 1;
  const L = lvl || 1, b = lerp(t.b, L), c = lerp(t.c, L);
  return c * (b ? Math.max(0.5, Math.min(1.6, il / lerp(GRUP_REF_IL, L))) ** b : 1);
}
export function grupUnit(u, mode, path = unitPath(u), il = 0) { // il: kahramanın Eşya Seviyesi (yalnız oyuncu kahramanı; GRUP_ESYA)
  if (!u?.cls || u.mon) return u;
  const pk = PATHS[path]?.cls === u.cls ? path : null;
  const f = grupFactor(mode, pk, u.lvl) * grupGearFactor(mode, pk, u.lvl, il);
  if (f === 1) return u;
  const r = Math.round;
  return { ...u, maxHp: Math.max(1, r(u.maxHp * f)), atk: r(u.atk * f), mag: r((u.mag || 0) * f) };
}
