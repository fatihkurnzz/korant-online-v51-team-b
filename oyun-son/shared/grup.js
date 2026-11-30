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
export const GRUP = {
  // Hisar: yalnız oyuncunun kahramanı (muhafız dalgaları değişmez); hedef her yolun skoru = seviyenin taban ortalaması (a32/siege_r.mjs)
  // pve2 (2026-11-30): motorun v91 Yorgunluk kuralıyla rahip↔rahip kilitlenmesi kalktı; eski tablo kilitlenmeyi telafi ediyordu
  // (Otacı Sv 65 ×1,548). Yeniden ayar (Yorgunluk + grup Can Artışı/kutsama kurallarıyla): test/pve/ayar_siege.mjs (OFF 7400000,
  // N=40 × 2 eşya, [1,2,1] yumuşatma). Önceki tablo git geçmişinde.
  siege: { sur: [[40, 0.86], [45, 0.898], [50, 0.948], [55, 0.961], [60, 0.917], [65, 0.84]], yaran: [[40, 0.8], [45, 0.842], [50, 0.921], [55, 0.956], [60, 0.899], [65, 0.803]], agu: [[40, 1.107], [45, 1.118], [50, 1.154], [55, 1.138], [60, 1.1], [65, 1.129]], nisanci: [[40, 1.196], [45, 1.192], [50, 1.171], [55, 1.156], [60, 1.145], [65, 1.133]], otaci: [[40, 1.298], [45, 1.312], [50, 1.14], [55, 0.944], [60, 0.967], [65, 1.081]], bozan: [[40, 1.306], [45, 1.225], [50, 1.03], [55, 0.898], [60, 0.927], [65, 1.026]], alaz: [[40, 0.814], [45, 0.838], [50, 0.922], [55, 1.023], [60, 1.067], [65, 1.058]], boran: [[40, 0.725], [45, 0.783], [50, 0.876], [55, 0.997], [60, 1.05], [65, 0.979]] },
  banner: { agu: [[40, 0.972], [45, 0.969], [50, 0.975], [55, 0.95], [60, 0.959], [65, 1.05]], nisanci: [[40, 1.029], [45, 1.032], [50, 1.026], [55, 1.052], [60, 1.043], [65, 0.953]], alaz: [[40, 1.141], [45, 1.126], [50, 1.088], [55, 1.074], [60, 1.072], [65, 1.042]], boran: [[40, 0.876], [45, 0.888], [50, 0.919], [55, 0.931], [60, 0.933], [65, 0.959]], sur: [[40, 1.263], [45, 1.244], [50, 1.209], [55, 1.18], [60, 1.182], [65, 1.226]], yaran: [[40, 0.792], [45, 0.804], [50, 0.827], [55, 0.847], [60, 0.846], [65, 0.816]] },
  anit: { agu: [[20, 0.986], [25, 1.008], [30, 1.052], [35, 1.052], [40, 0.986], [45, 0.955], [50, 0.947], [55, 0.92], [60, 0.941], [65, 1.018]], nisanci: [[20, 1.015], [25, 0.992], [30, 0.95], [35, 0.951], [40, 1.014], [45, 1.047], [50, 1.056], [55, 1.087], [60, 1.063], [65, 0.982]], alaz: [[20, 0.807], [25, 0.783], [30, 0.821], [35, 0.872], [40, 0.881], [45, 0.871], [50, 0.859], [55, 0.858], [60, 0.877], [65, 0.906]], boran: [[20, 1.239], [25, 1.277], [30, 1.218], [35, 1.146], [40, 1.135], [45, 1.148], [50, 1.164], [55, 1.165], [60, 1.14], [65, 1.104]], sur: [[20, 1.17], [25, 1.01], [30, 1.011], [35, 1.087], [40, 1.1], [45, 1.053], [50, 0.999], [55, 0.953], [60, 0.968], [65, 1.079]], yaran: [[20, 0.855], [25, 0.99], [30, 0.99], [35, 0.92], [40, 0.909], [45, 0.95], [50, 1.001], [55, 1.05], [60, 1.033], [65, 0.927]] },
};
export const grupFactor = (mode, path, lvl) => { const t = GRUP[mode]?.[path]; return t && t.length ? lerp(t, lvl || 1) : 1; };
export function grupUnit(u, mode, path = unitPath(u)) {
  if (!u?.cls || u.mon) return u;
  const f = grupFactor(mode, PATHS[path]?.cls === u.cls ? path : null, u.lvl);
  if (f === 1) return u;
  const r = Math.round;
  return { ...u, maxHp: Math.max(1, r(u.maxHp * f)), atk: r(u.atk * f), mag: r((u.mag || 0) * f) };
}
