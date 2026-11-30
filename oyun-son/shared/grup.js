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
export const GRUP = {
  // Hisar: yalnız oyuncunun kahramanı (muhafız dalgaları değişmez); hedef her yolun skoru = seviyenin taban ortalaması (a32/siege_r.mjs)
  // pve2 (2026-11-30): motorun v91 Yorgunluk kuralıyla rahip↔rahip kilitlenmesi kalktı; eski tablo kilitlenmeyi telafi ediyordu
  // (Otacı Sv 65 ×1,548). Yeniden ayar (Yorgunluk + grup Can Artışı/kutsama kurallarıyla): test/pve/ayar_siege.mjs (OFF 7400000,
  // N=40 × 2 eşya, [1,2,1] yumuşatma). Önceki tablo git geçmişinde.
  siege: { sur: [[40, 0.86], [45, 0.898], [50, 0.948], [55, 0.961], [60, 0.917], [65, 0.84]], yaran: [[40, 0.8], [45, 0.842], [50, 0.921], [55, 0.956], [60, 0.899], [65, 0.803]], agu: [[40, 1.107], [45, 1.118], [50, 1.154], [55, 1.138], [60, 1.1], [65, 1.129]], nisanci: [[40, 1.196], [45, 1.192], [50, 1.171], [55, 1.156], [60, 1.145], [65, 1.133]], otaci: [[40, 1.298], [45, 1.312], [50, 1.14], [55, 0.944], [60, 0.967], [65, 1.081]], bozan: [[40, 1.306], [45, 1.225], [50, 1.03], [55, 0.898], [60, 0.927], [65, 1.026]], alaz: [[40, 0.814], [45, 0.838], [50, 0.922], [55, 1.023], [60, 1.067], [65, 1.058]], boran: [[40, 0.725], [45, 0.783], [50, 0.876], [55, 0.997], [60, 1.05], [65, 0.979]] },
  banner: { agu: [[40, 1.01], [45, 1.005], [50, 1.009], [55, 1.009], [60, 1.045], [65, 1.174]], nisanci: [[40, 0.991], [45, 0.995], [50, 0.991], [55, 0.99], [60, 0.957], [65, 0.852]], alaz: [[40, 1.126], [45, 1.118], [50, 1.088], [55, 1.04], [60, 1.006], [65, 0.947]], boran: [[40, 0.888], [45, 0.894], [50, 0.919], [55, 0.961], [60, 0.994], [65, 1.055]], sur: [[40, 1.293], [45, 1.253], [50, 1.198], [55, 1.17], [60, 1.173], [65, 1.218]], yaran: [[40, 0.773], [45, 0.798], [50, 0.835], [55, 0.854], [60, 0.852], [65, 0.821]] },
  anit: { agu: [[20, 0.98], [25, 1.026], [30, 1.096], [35, 1.122], [40, 1.047], [45, 1.01], [50, 0.997], [55, 0.965], [60, 0.983], [65, 1.059]], nisanci: [[20, 1.021], [25, 0.975], [30, 0.912], [35, 0.892], [40, 0.955], [45, 0.99], [50, 1.003], [55, 1.037], [60, 1.018], [65, 0.944]], alaz: [[20, 0.824], [25, 0.774], [30, 0.785], [35, 0.807], [40, 0.823], [45, 0.822], [50, 0.819], [55, 0.818], [60, 0.835], [65, 0.863]], boran: [[20, 1.213], [25, 1.292], [30, 1.273], [35, 1.238], [40, 1.214], [45, 1.216], [50, 1.221], [55, 1.222], [60, 1.197], [65, 1.16]], sur: [[20, 1.046], [25, 0.969], [30, 1.041], [35, 1.2], [40, 1.203], [45, 1.14], [50, 1.071], [55, 1.029], [60, 1.052], [65, 1.181]], yaran: [[20, 0.956], [25, 1.032], [30, 0.962], [35, 0.833], [40, 0.831], [45, 0.877], [50, 0.934], [55, 0.973], [60, 0.951], [65, 0.847]] },
};
export const grupFactor = (mode, path, lvl) => { const t = GRUP[mode]?.[path]; return t && t.length ? lerp(t, lvl || 1) : 1; };
export function grupUnit(u, mode, path = unitPath(u)) {
  if (!u?.cls || u.mon) return u;
  const f = grupFactor(mode, PATHS[path]?.cls === u.cls ? path : null, u.lvl);
  if (f === 1) return u;
  const r = Math.round;
  return { ...u, maxHp: Math.max(1, r(u.maxHp * f)), atk: r(u.atk * f), mag: r((u.mag || 0) * f) };
}
