// Tek kahraman dengesi (sürüm 12). Modların kurduğu dalgalar dört kişilik partiye göreydi; savaş başlarken (modes.js:
// startBattle) bu dosyadan geçer:
//   1. Budama: bir dalgada en çok SOLO.max yaratık kalır (öncelik boss > kaptan > azılı > sıradan; dizilişteki sıra korunur).
//      Budanan yaratıkların deneyimi, akçesi ve eşya şansı kalanlara pay edilir (birimin xr alanı; battle.js kesim kaydına
//      yazar, modes.js killRewards çarpar). Böylece savaş başına kazanç eskisine yakın kalır.
//   2. Ölçek: can ve saldırı seviyeye göre çarpılır (sıradan / kaptan / boss ayrı). Savunma ve hız değişmez.
// Etkinlik boss'ları (Oba Avı, Dünya Baskını) süre dolana kadar hasar yarışıdır: canları ve saldırıları ölçeklenir, klana ve
// ortak havuza yazılan hasar SOLO.event.credit ile çarpılır (dört kahramanın hasarına denk). Kuşatma muhafızları (yapay
// kahramanlar) ayrı ölçeklenir. Meydan ve Canlı Meydan zaten tek kişiliktir; Sancak Savaşı yapay müttefiklerle oynanır.
// Sayılar scratchpad/v12/tek/sim.mjs ile ayarlandı (her sınıf, seviye noktaları, ortalama eşya).
const lerp = (pts, x) => { // [[x, y], …] parçalı doğrusal
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (x - a) / (b - a); }
  return pts.at(-1)[1];
};
export const SOLO = {
  max: 3,
  // [seviye, çarpan] düğümleri bölgelerin ortasındadır (tune.mjs: q=0.45 ortalama eşya, hedef zafer oranları raporda)
  // İlk düğümler (Sv 1-6) yeni karakter içindir: puan dağıtılmamış, yalnızca başlangıç silahı (tutsim.mjs: öğretici savaşları
  // ve 1-5 kaptanı her sınıfla %93+). Sonraki [seviye, çarpan] düğümleri: tune.mjs (ortalama eşya = yapay oyuncuların yarısı Standart +2 %55 dolu, yarısı Nadir +3 %64 dolu; hedef zafer oranı Sv 5'te mob %95 / kaptan %92 / boss %85,
  // Sv 80'de %72 / %68 / %60, arası doğrusal). Zikzak, eşya kademelerinin açıldığı seviyelerden gelir.
  // Sürüm 12 (6 yetenek + mana + iksir): scratchpad/v12/yetenek/tune.mjs ile yeniden ayarlandı. Sıradan aşamalar iksirsiz
  // (hedef zafer Sv 5'te %96, Sv 80'de %80): iksir bitmiş oyuncu da ilerler. Kapı kaptanı ve boss'lar 2 Can + 2 Mana iksiriyle
  // (hedef Sv 5'te kaptan %92 / boss %85, Sv 80'de %74 / %66). İksirli ve iksirsiz zafer oranları raporda.
  mob:  { hp: [[1, 0.25], [3, 0.32], [6, 0.55], [9, 0.65], [16, 0.77], [26, 0.47], [36, 0.55], [46, 0.46], [56, 0.62], [66, 0.64], [75, 0.6]],
          atk: [[1, 0.35], [3, 0.42], [6, 0.6], [9, 0.68], [16, 0.74], [26, 0.58], [36, 0.63], [46, 0.57], [56, 0.66], [66, 0.67], [75, 0.65]] },
  cap:  { hp: [[1, 0.25], [4, 0.35], [10, 0.75], [16, 0.8], [26, 0.89]], atk: [[1, 0.4], [4, 0.5], [10, 0.78], [16, 0.82], [26, 0.88]] },
  boss: { hp: [[3, 0.48], [12, 0.28], [18, 0.30], [20, 0.32], [36, 0.35], [46, 0.42], [56, 0.33], [66, 0.46], [76, 0.42]], atk: [[3, 0.44], [12, 0.42], [18, 0.49], [20, 0.57], [36, 0.6], [46, 0.65], [56, 0.59], [66, 0.69], [76, 0.66]] },
  event: { hp: 0.3, atk: 0.55, credit: 1.6 }, // credit: tek kahramanın ham hasarı ×1,6 ≈ eski dört kişilik partinin hasarı (modesim.mjs)
  // Sınıf payı (yalnızca yaratığa karşı savaşlarda; Meydan, Canlı Meydan, Sancak Savaşı ve Kuşatma etkilenmez): tek başına
  // kalabalığı yavaş kesen Şifacı'nın vuruşu, ince Büyücü'nün canı ve savunması artırılır. Sonraki iş (6 yetenek + MP) gelince
  // yeniden ayarlanmalıdır.
  // Sürüm 12: 6 yetenek ve mana ile Şifacı'nın şifa döngüsü (oto seçimde üst üste vurmama sınırı, battle.js calm) ve Büyücü'nün
  // yetenek yükü öne geçti; zone boss'ları her sınıfta %65-85 olacak şekilde seviye düğümleriyle ayarlandı (sim.mjs, N=60, 2+2 iksirle).
  cls: { warrior: { hp: 1.3, atk: [[1, 1.29], [16, 1.26], [40, 1.29], [76, 1.32]], mag: [[1, 1.29], [16, 1.26], [40, 1.29], [76, 1.32]] }, rogue: { hp: [[1, 1.38], [10, 1.3], [20, 1.2]], atk: [[1, 1.19], [16, 1.12], [40, 1.19], [60, 1.3], [76, 1.42]], mag: [[1, 1.19], [16, 1.12], [40, 1.19], [60, 1.3], [76, 1.42]] }, priest: { hp: [[1, 0.74], [16, 0.8], [40, 0.78], [60, 0.76]], atk: [[1, 1.6], [12, 1.3], [20, 1.18], [28, 1.3], [38, 1.24], [48, 1.2], [66, 1.28]], mag: [[1, 1.6], [12, 1.3], [20, 1.18], [28, 1.3], [38, 1.24], [48, 1.2], [66, 1.28]] }, mage: { hp: [[1, 1.95], [10, 1.6], [20, 1.3], [40, 1.37]], atk: [[1, 1.02], [16, 0.95], [40, 1.02], [60, 1.02], [76, 0.97]], mag: [[1, 1.02], [16, 0.95], [40, 1.02], [60, 1.02], [76, 0.97]], def: [[1, 1.5], [20, 1.2]] } },
  guard: { hp: 0.55, atk: 0.6 },
  // uzmanlık payı (soloHero; 20 Kas oyun testi): kapı aşamasında (2 can + 2 mana iksiriyle) her uzmanlık %70 civarına çıkacak en küçük
  // çarpan, komşu seviyelerle yumuşatıldı (atk = mag = can). Tank ve Saldırgan zaten üstündeydi: payları yok. Ölçü: tools/oyun-testi.mjs
  path: {
    agu:     { atk: [[12, 1.1], [15, 1.25], [20, 1.3], [25, 1.4], [30, 1.3], [35, 1.25], [40, 1.2], [45, 1.25], [50, 1.1], [55, 1.0], [60, 1.0], [65, 1.0]], mag: [[12, 1.1], [15, 1.25], [20, 1.3], [25, 1.4], [30, 1.3], [35, 1.25], [40, 1.2], [45, 1.25], [50, 1.1], [55, 1.0], [60, 1.0], [65, 1.0]], hp: [[12, 1.1], [15, 1.25], [20, 1.3], [25, 1.4], [30, 1.3], [35, 1.25], [40, 1.2], [45, 1.25], [50, 1.1], [55, 1.0], [60, 1.0], [65, 1.0]] },
    nisanci: { atk: [[12, 1.0], [15, 1.15], [20, 1.35], [25, 1.3], [30, 1.32], [35, 1.32], [40, 1.4], [45, 1.4], [50, 1.3], [55, 1.25], [60, 1.1], [65, 1.05]], mag: [[12, 1.0], [15, 1.15], [20, 1.35], [25, 1.3], [30, 1.32], [35, 1.32], [40, 1.4], [45, 1.4], [50, 1.3], [55, 1.25], [60, 1.1], [65, 1.05]], hp: [[12, 1.0], [15, 1.15], [20, 1.35], [25, 1.3], [30, 1.3], [35, 1.3], [40, 1.4], [45, 1.4], [50, 1.3], [55, 1.25], [60, 1.1], [65, 1.05]] },
    otaci:   { atk: [[12, 1.62], [15, 1.60], [20, 1.42], [25, 1.25], [30, 1.25], [35, 1.15], [40, 1.15], [45, 1.18], [50, 1.28], [55, 1.30], [60, 1.36], [65, 1.42]], mag: [[12, 1.62], [15, 1.60], [20, 1.42], [25, 1.25], [30, 1.25], [35, 1.15], [40, 1.15], [45, 1.18], [50, 1.28], [55, 1.30], [60, 1.36], [65, 1.42]], hp: [[12, 1.55], [15, 1.58], [20, 1.4], [25, 1.25], [30, 1.25], [35, 1.1], [40, 1.1], [45, 1.1], [50, 1.25], [55, 1.15], [60, 1.1], [65, 1.1]] },
    bozan:   { atk: [[12, 1.52], [15, 1.68], [20, 1.6], [25, 1.6], [30, 1.75], [35, 2.0], [40, 1.95], [45, 1.95], [50, 1.38], [55, 1.28], [60, 1.36], [65, 1.48]], mag: [[12, 1.52], [15, 1.68], [20, 1.6], [25, 1.6], [30, 1.75], [35, 2.0], [40, 1.95], [45, 1.95], [50, 1.38], [55, 1.28], [60, 1.36], [65, 1.48]], hp: [[12, 1.45], [15, 1.65], [20, 1.6], [25, 1.6], [30, 1.75], [35, 2.0], [40, 1.95], [45, 1.95], [50, 1.35], [55, 1.1], [60, 1.1], [65, 1.25]] },
    alaz:    { atk: [[12, 1.3], [15, 1.4], [20, 1.4], [25, 1.5], [30, 1.3], [35, 1.25], [40, 1.12], [45, 1.12], [50, 1.08], [55, 1.02], [60, 1.0], [65, 1.0]], mag: [[12, 1.3], [15, 1.4], [20, 1.4], [25, 1.5], [30, 1.3], [35, 1.25], [40, 1.12], [45, 1.12], [50, 1.08], [55, 1.02], [60, 1.0], [65, 1.0]], hp: [[12, 1.32], [15, 1.42], [20, 1.4], [25, 1.5], [30, 1.32], [35, 1.28], [40, 1.22], [45, 1.24], [50, 1.22], [55, 1.12], [60, 1.08], [65, 1.05]], def: [[12, 1.0], [35, 1.08], [50, 1.18], [65, 1.08]] },
    boran:   { atk: [[12, 1.5], [15, 1.8], [20, 1.7], [25, 1.7], [30, 1.45], [35, 1.25], [40, 1.25], [45, 1.35], [50, 1.15], [55, 1.05], [60, 1.1], [65, 1.25]], mag: [[12, 1.5], [15, 1.8], [20, 1.7], [25, 1.7], [30, 1.45], [35, 1.25], [40, 1.25], [45, 1.35], [50, 1.15], [55, 1.05], [60, 1.1], [65, 1.25]], hp: [[12, 1.52], [15, 1.8], [20, 1.7], [25, 1.7], [30, 1.45], [35, 1.28], [40, 1.28], [45, 1.38], [50, 1.28], [55, 1.12], [60, 1.12], [65, 1.25]], def: [[12, 1.0], [35, 1.08], [50, 1.18], [65, 1.08]] },
    sur:     { atk: [[12, 1.08], [15, 1.08], [20, 1.05], [25, 1.12], [30, 1.18], [35, 1.14], [40, 1.06], [45, 1.0], [50, 1.0], [55, 1.0], [60, 1.0], [65, 1.0]], mag: [[12, 1.08], [15, 1.08], [20, 1.05], [25, 1.12], [30, 1.18], [35, 1.14], [40, 1.06], [45, 1.0], [50, 1.0], [55, 1.0], [60, 1.0], [65, 1.0]], hp: [[12, 1.08], [15, 1.08], [20, 1.05], [25, 1.10], [30, 1.15], [35, 1.12], [40, 1.05], [45, 1.0], [50, 1.0], [55, 1.0], [60, 1.0], [65, 1.0]] },
    yaran:   { atk: [[12, 1.08], [15, 1.08], [20, 1.05], [25, 1.12], [30, 1.18], [35, 1.10], [40, 1.05], [45, 1.1], [50, 1.05], [55, 1.0], [60, 1.0], [65, 1.0]], mag: [[12, 1.08], [15, 1.08], [20, 1.05], [25, 1.12], [30, 1.18], [35, 1.10], [40, 1.05], [45, 1.1], [50, 1.05], [55, 1.0], [60, 1.0], [65, 1.0]], hp: [[12, 1.08], [15, 1.08], [20, 1.05], [25, 1.12], [30, 1.18], [35, 1.10], [40, 1.05], [45, 1.1], [50, 1.05], [55, 1.0], [60, 1.0], [65, 1.0]] },
  },
  // A32 PvE Avcı Seferi (yalnız well modu; PvP/grup/stage etkilenmez): seviye eğrili uzmanlık dayanıklılık ve tempo dengesi.
  wellPath: {
    sur:     { hp: [[25, 1.22], [30, 1.22], [40, 1.06], [50, 0.98], [65, 0.84]], atk: [[25, 1.14], [30, 1.14], [50, 1.0], [65, 0.94]] },
    yaran:   { hp: [[25, 1.22], [30, 1.22], [50, 1.44], [65, 1.10]], def: [[25, 1.10], [50, 1.22], [65, 1.06]], atk: [[25, 1.08], [50, 1.16], [65, 1.04]] },
    agu:     { hp: [[25, 1.54], [30, 1.56], [50, 1.64], [65, 1.84]], def: [[25, 1.22], [50, 1.24], [65, 1.32]], atk: [[25, 1.30], [50, 1.34], [65, 1.46]] },
    nisanci: { hp: [[25, 1.42], [30, 1.44], [50, 1.42], [65, 1.32]], def: [[25, 1.18], [50, 1.18], [65, 1.14]], atk: [[25, 1.16], [50, 1.18], [65, 1.16]] },
    otaci:   { hp: [[25, 0.85], [30, 0.85], [50, 0.78], [65, 0.62]], def: [[25, 0.92], [50, 0.88], [65, 0.78]], atk: [[25, 0.96], [50, 0.92], [65, 0.84]], mag: [[25, 0.96], [50, 0.92], [65, 0.84]] },
    bozan:   { hp: [[25, 1.24], [30, 1.24], [50, 1.22], [65, 0.78]], def: [[25, 1.12], [50, 1.12], [65, 0.86]] },
    alaz:    { hp: [[25, 1.62], [30, 1.64], [50, 1.82], [65, 1.58]], def: [[25, 1.24], [50, 1.34], [65, 1.22]], mag: [[25, 1.22], [50, 1.30], [65, 1.16]], atk: [[25, 1.22], [50, 1.30], [65, 1.16]] },
    boran:   { hp: [[25, 1.72], [30, 1.76], [50, 1.62], [65, 1.18]], def: [[25, 1.30], [50, 1.26], [65, 1.10]], mag: [[25, 1.24], [50, 1.20], [65, 1.05]], atk: [[25, 1.24], [50, 1.20], [65, 1.05]] },
  },
  // Fable PvE (2026-11-30): Avcı Seferi v3 "Derin Av Rotası" (route[2] = 1; avci.js) yalnız bu rotada, wellPath'in üstüne
  // can/savunma/saldırı/büyü çarpanı (modes.js well.build). Önce Otacı derin rotada her seviyede %0–8, Büyübozan Sv 50–65'te
  // %4–29, Sur Sv 50'de %4–8 (Nadir +5), Nişancı Sv 65'te %42–50, Alazcı Sv 30'da %21–25 alıyordu; öbür yollar %40–100.
  // Standart rota değişmez (ilk denemede wellPath'e konan çarpan standart rotada düşük eşyalı Otacı'yı %8'den %100'e
  // çıkardığı için geri alındı). Ayar: test/pve/ayar_avci.mjs (OFF 7400000); doğrulama ayrı tohumlarla (rapor).
  wellDeep: {
    otaci:   [[25, 1.25], [30, 1.25], [50, 1.35], [65, 1.45]],
    bozan:   [[30, 1.0], [50, 1.12], [65, 1.3]],
    sur:     [[30, 1.0], [50, 1.15], [65, 1.0]],
    nisanci: [[50, 1.0], [65, 1.1]],
    alaz:    [[30, 1.15], [50, 1.0]],
  },
  // A32 Etkinlik (yalnız clanboss ve baskin; destek ve tank sınıfları tek kişilik hasar yarışında adil katkı sağlar).
  // Fable PvE (2026-11-30): tek sayı yerine seviye düğümleri. Sabit çarpanla Sv 65'te Sur %51, Boran %149 hasar payı alıyordu
  // (Oba Avı + Dünya Baskını, 8 yolun ortalamasına göre; test/pve/olc.mjs baskin/clanboss). Düğüm = önceki sayı / ölçülen pay.
  // Önceki: otaci 2.38 · bozan 1.72 · sur 1.75 · agu 1.14 · alaz/yaran/nisanci 0.96 · boran 0.76 (her seviyede).
  // pve2 (2026-11-30): Sv 15/20/25 düğümleri (önce Sv < 30'da Sv 30 değeri kullanılıyordu; Sv 15 hasar payı 0,34–1,45).
  // Düğüm = Sv 30 çarpanı / ölçülen pay (Baskın + Oba Avı, q0,3 ve q0,8; ayar OFF 7400000), Sv 15 için ikinci adım (aynı ayar tohumu);
  // doğrulama 9340000 (ilk adım) ve 9350000 (son biçim).
  eventPath: {
    otaci:   { atk: [[15, 1.96], [20, 2.25], [25, 2.28], [30, 2.53], [50, 3.31], [65, 3.26]], mag: [[15, 1.96], [20, 2.25], [25, 2.28], [30, 2.53], [50, 3.31], [65, 3.26]] },
    bozan:   { atk: [[15, 2.44], [20, 1.48], [25, 1.31], [30, 1.19], [50, 2.69], [65, 2.46]], mag: [[15, 2.44], [20, 1.48], [25, 1.31], [30, 1.19], [50, 2.69], [65, 2.46]] },
    sur:     { atk: [[15, 1.23], [20, 1.38], [25, 1.66], [30, 1.72], [50, 2.01], [65, 3.43]], mag: [[15, 1.23], [20, 1.38], [25, 1.66], [30, 1.72], [50, 2.01], [65, 3.43]] },
    agu:     { atk: [[15, 0.9], [20, 1.2], [25, 1.11], [30, 1.18], [50, 1.33], [65, 1.07]], mag: [[15, 0.9], [20, 1.2], [25, 1.11], [30, 1.18], [50, 1.33], [65, 1.07]] },
    alaz:    { atk: [[15, 1.98], [20, 1.06], [25, 0.96], [30, 0.87], [50, 0.83], [65, 0.77]], mag: [[15, 1.98], [20, 1.06], [25, 0.96], [30, 0.87], [50, 0.83], [65, 0.77]] },
    yaran:   { atk: [[15, 1.14], [20, 1.43], [25, 1.35], [30, 1.35], [50, 0.88], [65, 0.79]], mag: [[15, 1.14], [20, 1.43], [25, 1.35], [30, 1.35], [50, 0.88], [65, 0.79]] },
    nisanci: { atk: [[15, 0.94], [20, 0.98], [25, 1.1], [30, 1.12], [50, 0.8], [65, 0.97]], mag: [[15, 0.94], [20, 0.98], [25, 1.1], [30, 1.12], [50, 0.8], [65, 0.97]] },
    boran:   { atk: [[15, 1.74], [20, 0.89], [25, 0.87], [30, 0.83], [50, 0.55], [65, 0.51]], mag: [[15, 1.74], [20, 0.89], [25, 0.87], [30, 0.83], [50, 0.55], [65, 0.51]] },
  },
  // pve3 (2026-12-01) Dünya Baskını hasar payı düzeltmesi (yalnız baskin; eventPath'in üstüne, atk ve büyü gücü). Kök neden: yollar
  // arası hasar farkı (Sv 65 Nadir +7: Sur 0,55, Büyübozan 0,37 boss canı) Köz'ün %50 hasar eşiğinde 0–81 puanlık Köz farkına
  // dönüşüyordu (eşik ve ödül miktarı değişmedi). Oran: Standart +4 ve Nadir +7 ortalama hasar oranlarının geometrik ortası (N=64,
  // ayar tohumu OFF 7610000). Oba Avı ayrı tutuldu: ortak eventPath'e yazılan ilk deneme onda yayılımı artırdı (doğrulama 9500000).
  baskinPath: {
    otaci:   [[25, 1], [30, 0.925], [50, 0.998], [65, 0.989]],
    bozan:   [[25, 1], [30, 1.075], [50, 1.077], [65, 1.101]],
    sur:     [[25, 1], [30, 0.935], [50, 0.94], [65, 0.884]],
    agu:     [[25, 1], [30, 0.946], [50, 0.874], [65, 0.992]],
    alaz:    [[25, 1], [30, 1.159], [50, 1.172], [65, 1.138]],
    yaran:   [[25, 1], [30, 0.949], [50, 0.971], [65, 0.962]],
    nisanci: [[25, 1], [30, 0.927], [50, 0.969], [65, 0.98]],
    boran:   [[25, 1], [30, 1.168], [50, 1.085], [65, 1.034]],
  },

  // Fable PvE (2026-11-30): oyun sonu Haydut payı. Sv 55–65'te eşit bütçeli eşyayla Kül Kulesi, Yeraltı Ocağı kor katları,
  // Çetin/Yaman kademe, Gök Yarığı ve Mühürlü Oda'da Ağu ile Nişancı öbür altı uzmanlığın çok gerisindeydi (ölçüm ve
  // bağımsız doğrulama: test/pve/, docs/fable/PVE_TOPLU_SAVAS.md). Yalnız END_MODES'ta, sınıf/yol payının üstüne çarpılır;
  // Avcı Seferi (wellPath), Kristal Nöbeti (NOBET_ROLE) ve etkinlikler (eventPath) kendi tablolarıyla ayarlı olduğu için hariç.
  endPath: {
    agu:     { hp: [[50, 1.0], [55, 1.12], [60, 1.2], [65, 1.3]], atk: [[50, 1.0], [55, 1.12], [60, 1.2], [65, 1.3]], mag: [[50, 1.0], [55, 1.12], [60, 1.2], [65, 1.3]] },
    nisanci: { hp: [[50, 1.0], [55, 1.0], [60, 1.1], [65, 1.25]], atk: [[50, 1.0], [55, 1.0], [60, 1.1], [65, 1.25]], mag: [[50, 1.0], [55, 1.0], [60, 1.1], [65, 1.25]] },
  },
  // pve2 (2026-11-30) Akın: 12 dalga, arada can dolmayan yıpratma (wellPath ile aynı yapı). Oto kararın yarış disiplininden
  // (battle.js v91, rahiplerin tur sınırı) sonra kalan açık dayanıklılık: Alazcı/Boran ve düşük eşyada Ağu/Nişancı 9–10. dalgada
  // ölüyordu. Yalnız can ve savunma (hasar yarışı değişmez). Ayar: test/pve/ayar_akin.mjs (OFF 7400000); doğrulama ayrı tohum.
  akinPath: {
    agu:     { hp: [[30, 1.3], [50, 1.35], [65, 1.59]], def: [[30, 1.3], [50, 1.35], [65, 1.59]] },
    nisanci: { hp: [[30, 1.32], [50, 1.36], [65, 1.39]], def: [[30, 1.32], [50, 1.36], [65, 1.39]] },
    alaz:    { hp: [[30, 1.6], [50, 1.7], [65, 1.8]], def: [[30, 1.6], [50, 1.7], [65, 1.8]] },
    boran:   { hp: [[30, 1.6], [50, 1.67], [65, 1.68]], def: [[30, 1.6], [50, 1.67], [65, 1.68]] },
  },
  // pve3 (2026-12-01) Kül Kulesi element payı. Kök neden: kulenin yaratık havuzu (Küllerin Tarikatı, 15 aile) 9/15 yıldırıma, 6/15
  // ateşe zayıf (zones.js MOBS.w; zayıflık +%25, battle.js WEAK_MULT); uzmanlık tabloları bölgelerde ayarlandı ve orada yıldırım
  // zayıflığı yaratıkların ~%19'u. Boran kulede vuruşlarının ~%60'ında zayıflık bulur (bölgede ~%19): ortalama hasar payı
  // 1,15 / 1,05 ≈ 1,09 fazla. Yalnız kule, yalnız büyü gücü (zayıflığa giren hasar). Not: Boran merdivende büyü gücüne az duyarlı
  // (×0,72 bile ~14 kat); kalan üstünlük denetimden (sersemletme) geliyor olabilir, açık kayıt (PVE_TOPLU_SAVAS_3.md E).
  kulePath: { boran: { mag: 0.91 } },
  // pve4 (2026-12-01) Gök Yarığı ve Avcı Seferi (standart rota) düşük eşya dayanıklılık payı. Kök neden (PVE_TOPLU_SAVAS_4.md A2):
  // iki mod da arada can dolmayan çok dalgalı yıpratmadır; Nadir +5 ve üstünde her yol %96–100, Standart +4'te ise savaşçılar
  // geçerken düşük canlı/savunmalı yollar (Haydut, Rahip, kimi seviyede Büyücü) dalga 2–3'te ölüyordu (50–83 puan yayılım; teşhis:
  // test/pve/teshis.mjs). Fark eşyaya bağlı olduğundan çarpan yalnız eşya açığında işler: kahramanın Eşya Seviyesi Standart +4
  // düzeyindeyse tam, Nadir +5 düzeyine çıktıkça doğrusal olarak 1'e iner (lowGearIL; test/pve/PLANS_R33 planlarının Eşya Seviyesi).
  // Can ve savunmaya (hasar yarışı değişmez). Ayar: test/pve/ayar_dusuk_esya.mjs (OFF 7700000).
  // Değerler: Standart +4'te hücrenin 8 yol ortalamasını (ortalama zorluk ve ödül korunur) hedefleyen çarpan; F ∈ {0,85; 1; 1,2; 1,45}
  // ölçümünden tekdüze ara değer (ayar OFF 7700000, N=24), ikinci tur ×{0,94; 1; 1,06} göreli inceltme (OFF 7720000, N=48); ölçülen
  // aralığın dışına çıkılmaz (en düşük 0,85). Güçlü yollarda < 1 (savaşçılar Standart +4'te de %80–100 geçiyordu), zayıflarda > 1.
  // kanit/pve4/a2_*.
  // pve5 (2026-12-01) well yeniden ayarı (PVE_TOPLU_SAVAS_5.md A1). 4. turun tablosu N=24 ölçümle kurulmuştu; N=192 (OFF 7800000) gerçek
  // tablo yollar arası farkı Sv 25 / 30 / 40 / 50'de 94 / 35 / 84 / 23 puan gösterdi (Zırh Yaran Sv 30 %26, Sv 40 %10). Yanıt eğrisi
  // (F ∈ {0,6 … 1,8}, N=96, her Sv ayrı; test/pve/ayar_avci5.mjs) dik: 0,9 → 1,05 arası 40–70 puan. Her yol ve Sv için hücrenin eski
  // 8 yol ortalamasını (58 / 46 / 53 / 56; ortalama zorluk ve ödül korunur) veren F logit ara değerle; düğüm Sv 25 (Avcı Seferi'nin
  // açıldığı seviye) ve 40 eklendi, Sv 65 düğümleri 4. turdaki gibi. lowGearIL'e Sv 25 düğümü: önce Sv 25'te Nadir +5 (Eşya Sv 53)
  // 30. seviyenin r5 değerine (70) göre 'düşük eşya' sayılıp payın %94'ünü alıyordu.
  // son2 (2026-12-02) Sv 35 ve 45 düğümleri (docs/fable/SON_DUZELTMELER.md 1). Kademe eşiği arası (35: kademe 3, 45: kademe 4 eşyası)
  // Standart +4'te yollar arası fark 56 / 84 puandı (Sur %0). Yanıt eğrisi (F 0,5–2,2 + tahmin çevresinde ±%6 ince ızgara, N=96, OFF
  // 7850000; test/pve/ayar_avci5.mjs, avci5_uydur.py) ile hücre hedefi Sv 35 %46 (Sv 30 hedefi; eski %20,6 ortalamada 'hiçbir yol
  // < %25' ölçütü sağlanamazdı), Sv 45 %46,4 (eski ortalama). 30/40/50 düğümleri ve Nadir +5/+7 değişmedi.
  lowGear: {
    rift: { sur: [[50, 0.93], [65, 0.85]], yaran: [[50, 0.92], [65, 0.85]], agu: [[50, 1.17], [65, 1.03]], nisanci: [[50, 1], [65, 0.93]], otaci: [[50, 1.02], [65, 0.94]], bozan: [[50, 1.43], [65, 1.13]], alaz: [[50, 0.95], [65, 1.13]], boran: [[50, 1.09], [65, 1.19]] },
    well: { sur: [[25, 0.97], [30, 0.94], [35, 1.18], [40, 0.83], [45, 1.33], [50, 0.95], [65, 0.85]], yaran: [[25, 1.03], [30, 0.93], [35, 1.08], [40, 1.02], [45, 0.94], [50, 0.96], [65, 1]], agu: [[25, 0.86], [30, 0.94], [35, 1.05], [40, 1.04], [45, 1.03], [50, 0.96], [65, 1.06]], nisanci: [[25, 1.07], [30, 1.07], [35, 1.2], [40, 1.08], [45, 1.1], [50, 1.04], [65, 1.1]], otaci: [[25, 1.07], [30, 1.13], [35, 1.42], [40, 1.12], [45, 1.22], [50, 1.05], [65, 0.93]], bozan: [[25, 1.26], [30, 1.04], [35, 1.12], [40, 1.1], [45, 1.08], [50, 1.21], [65, 0.94]], alaz: [[25, 0.88], [30, 0.98], [35, 1], [40, 1], [45, 0.98], [50, 1.02], [65, 1.06]], boran: [[25, 0.91], [30, 1.03], [35, 0.97], [40, 0.97], [45, 0.93], [50, 1.03], [65, 1.08]] },
  },
  lowGearIL: { s4: [[25, 39], [30, 52], [50, 80], [65, 97]], r5: [[25, 53], [30, 70], [50, 106], [65, 128]] },
  // Çok dalgalı, arada can dolmayan modlarda ek çarpan (can ve saldırıya): eski dört kişilik partiyle bu modlar neredeyse
  // hep sonuna kadar gidiyordu; tek kahramanla hedef çoğu dalgayı geçmek (modesim.mjs)
  mode: { well: 0.65, rift: 1.15, akin: 0.6, depth: 1.2, seal: 1, kule: 1.2 }, // sürüm 12: 6 yetenek + iksirle Gök Yarığı ve Yeraltı Ocağı %100e çıktı; yükseltildi
};
// Kahraman birimine sınıf payı (modes.js startBattle: PvE ve etkinlik modlarında)
export function soloHero(u, mode, path) {
  if (PATH_ONLY.has(mode) && u.cls) { const P = path ? SOLO.path[path] : null; if (!P) return u; const o = { ...u }; for (const [k, f] of [['hp', 'maxHp'], ['atk', 'atk'], ['mag', 'mag'], ['def', 'def']]) if (P[k]) o[f] = r(o[f] * lerp(P[k], u.lvl || 1)); return o; }
  const on = (PVE.has(mode) || EVENT.has(mode)) && u.cls, c = on ? SOLO.cls[u.cls] : null;
  if (!c) return u;
  const o = { ...u };
  for (const [k, f] of [['hp', 'maxHp'], ['atk', 'atk'], ['mag', 'mag'], ['def', 'def']]) if (c[k]) o[f] = r(o[f] * (Array.isArray(c[k]) ? lerp(c[k], u.lvl || 1) : c[k])); // sayı ya da [seviye, çarpan] düğümleri
  // 20 Kas: uzmanlık payı (oyun testi tools/oyun-testi.mjs: aynı sınıfın iki yolu PvE'de çok ayrışıyordu); sınıf payının üstüne çarpılır
  const P = path ? SOLO.path[path] : null;
  if (P) for (const [k, f] of [['hp', 'maxHp'], ['atk', 'atk'], ['mag', 'mag'], ['def', 'def']]) if (P[k]) o[f] = r(o[f] * (Array.isArray(P[k]) ? lerp(P[k], u.lvl || 1) : P[k]));
  const E = END_MODES.has(mode) ? SOLO.endPath[path] : null;
  if (E) for (const [k, f] of [['hp', 'maxHp'], ['atk', 'atk'], ['mag', 'mag'], ['def', 'def']]) if (E[k]) o[f] = Math.max(1, r(o[f] * lerp(E[k], u.lvl || 1)));
  const K = mode === 'kule' ? SOLO.kulePath[path] : null; // pve3: Kül Kulesi element payı
  if (K) for (const [k, f] of [['hp', 'maxHp'], ['atk', 'atk'], ['mag', 'mag'], ['def', 'def']]) if (K[k]) o[f] = Math.max(1, r(o[f] * K[k]));
  const M = mode === 'well' ? SOLO.wellPath[path] : mode === 'akin' ? SOLO.akinPath[path] : EVENT.has(mode) ? SOLO.eventPath[path] : null;
  const BP = mode === 'baskin' && SOLO.baskinPath[path]; // pve3: Dünya Baskını hasar payı
  if (BP) { const f = lerp(BP, u.lvl || 1); if (f !== 1) { o.atk = r(o.atk * f); o.mag = r((o.mag || 0) * f); } }
  if (M) for (const [k, f] of [['hp', 'maxHp'], ['atk', 'atk'], ['mag', 'mag'], ['def', 'def']]) if (M[k]) o[f] = Math.max(1, r(o[f] * (Array.isArray(M[k]) ? lerp(M[k], u.lvl || 1) : M[k])));
  return o;
}
// pve3 (2026-12-01) Yaman (kademe 2) boss aşaması uzmanlık payı. Kök neden: Büyübozan'ın hasarı lanet ağacının süren/zayıflatan
// etkilerinden gelir; Yaman boss dalgası (yarış disiplini, 110 tur öfke) iki can süngeri (Kara Ağaç Hayaleti siperle, Kral 44 bin can)
// taşıdığından Büyübozan hem öfkeye kadar bitiremiyor hem de temel vuruşa düşüp (mana) ölüyordu: Nadir +5 eşyada 2-25@2
// zafer %19 (öbür yollar %90–100). Yalnız Yaman boss'u (stage, tier 2, race); can, saldırı ve büyü gücü. Ayar:
// docs/fable/kanit/pve3 (ayar OFF 7600000, N=48; doğrulama OFF 9500000), docs/fable/PVE_TOPLU_SAVAS_3.md.
export const YAMAN_BOSS_PATH = { bozan: 1.15 };
export function yamanBossHero(u, path) {
  const f = path && u?.cls ? YAMAN_BOSS_PATH[path] : null;
  return !f || f === 1 ? u : { ...u, maxHp: Math.max(1, r(u.maxHp * f)), atk: r(u.atk * f), mag: r((u.mag || 0) * f) };
}
// Düşük eşya dayanıklılık payı (SOLO.lowGear; yalnız rift ve well standart rota, modes.js build). il: kahramanın Eşya Seviyesi.
export function lowGearHero(u, mode, path, il) {
  const T = path && u?.cls && il > 0 ? SOLO.lowGear[mode]?.[path] : null;
  if (!T || !T.length) return u;
  const L = u.lvl || 1, s4 = lerp(SOLO.lowGearIL.s4, L), r5 = lerp(SOLO.lowGearIL.r5, L), g = Math.max(0, Math.min(1, (r5 - il) / (r5 - s4)));
  const f = 1 + (lerp(T, L) - 1) * g;
  return f === 1 ? u : { ...u, maxHp: Math.max(1, r(u.maxHp * f)), def: r(u.def * f) };
}
// Avcı Seferi derin rota uzmanlık payı (modes.js well.build; yalnız route[2] = 1). Savaş kaydına yazılır: eski kayıtlar etkilenmez.
export function avciDeepHero(u, path) {
  const T = path && u?.cls ? SOLO.wellDeep[path] : null;
  if (!T) return u;
  const f = lerp(T, u.lvl || 1);
  return f === 1 ? u : { ...u, maxHp: Math.max(1, r(u.maxHp * f)), def: r(u.def * f), atk: r(u.atk * f), mag: r((u.mag || 0) * f) };
}
const PVE = new Set(['stage', 'well', 'depth', 'rift', 'seal', 'worm', 'akin', 'nobet', 'kule']);
const EVENT = new Set(['clanboss', 'baskin']);
// pve2 (2026-11-30): Taş Yemini ve Destan (yapay yoldaşlı grup PvE) yalnız uzmanlık payını alır (sınıf payı tek kahramanlık
// içindi). Önce bu iki mod payı hiç uygulamıyordu: PvE hasarı paya dayanan Büyübozan Sv 40–45'te Taş Yemini'nde %29–42,
// Destan VI'da %25–38 (öbürleri %58–100). Savaş kaydına yazılır; eski kayıtlar etkilenmez.
const PATH_ONLY = new Set(['yemin', 'destan']);
const END_MODES = new Set(['stage', 'depth', 'kule', 'rift', 'seal']); // SOLO.endPath (Fable PvE)
const r = Math.round;
const prio = u => (u.boss ? 3 : u.captain ? 2 : u.elite ? 1 : 0);
const scale = (u, hp, atk) => ({ ...u, maxHp: Math.max(1, r(u.maxHp * hp)), atk: r(u.atk * atk), mag: r(u.mag * atk) });
function trim(w) {
  if (w.length <= SOLO.max) return w;
  const keep = new Set(w.map((u, i) => [u, i]).sort((a, b) => prio(b[0]) - prio(a[0]) || a[1] - b[1]).slice(0, SOLO.max).map(x => x[1]));
  const kept = w.filter((_, i) => keep.has(i)), xr = Math.round(100 * w.length / kept.length) / 100;
  return kept.map(u => ({ ...u, xr }));
}
export function soloMob(u) {
  const T = u.boss ? SOLO.boss : u.captain ? SOLO.cap : SOLO.mob, L = u.lvl || 1;
  return scale(u, lerp(T.hp, L), lerp(T.atk, L));
}
export function soloWaves(waves, mode) {
  if (PVE.has(mode)) { const k = SOLO.mode[mode] || 1; return waves.map(w => trim(w).map(u => (k === 1 ? soloMob(u) : scale(soloMob(u), k, k)))); }
  if (EVENT.has(mode)) return waves.map(w => w.map(u => scale(u, SOLO.event.hp, SOLO.event.atk)));
  if (mode === 'siege') return waves.map(w => w.map(u => scale(u, SOLO.guard.hp, SOLO.guard.atk)));
  return waves; // arena, live, banner
}
