// Keşif (pasif sefer) ve Hızlı Av: saf kurallar ve kilit yardımcıları (FABLE nihai uygulama, 09.12.2026).
// İşlemler kesifops.js'tedir; bu dosya modes.js tarafından da okunur (savaş kilidi), o yüzden savaş modüllerini içe almaz.
// Zaman her yerde env.now'dır: sunucuda sunucu saati (istemci saati kullanılmaz).
const DK = 60000, SA = 60 * DK;
export const KESIF = {
  // Süreler. w: süre ağırlığı = saatlik verim çarpanı. KULLANICI KARARI (10.12.2026): oyuna sık giren, daha çok çevrimiçi olan oyuncu
  // ödüllendirilir → kısa keşfin SAATLİK verimi daha yüksektir (15 dk > 1 sa > 4 sa > 8 sa > 24 sa). Toplam ödül süreyle yine artar.
  // Etkin oyun her durumda daha verimli kalır: en yüksek oran 15 dk Premium = 1,6 × pay × 2 < 1 (akçe: share, deneyim: xpShare).
  durs: { k15: { ms: 15 * DK, w: 1.6 }, k1: { ms: SA, w: 1.3 }, k4: { ms: 4 * SA, w: 1 }, k8: { ms: 8 * SA, w: 0.8 }, k24: { ms: 24 * SA, w: 0.6, prem: 1 } },
  // Verim: aynı sürede doğal enerji yenilenmesiyle oynanabilecek olağan aşama tekrarının bu kadarı (yalnız deneyim ve akçe;
  // yeni ödül kaynağı, Köz ya da eşya yok). Akçe payı (share) ve deneyim payı (xpShare) AYRIDIR (entegratör kararı 10.12.2026):
  // keşif enerji ve günlük sefer hakkı harcamadığı için deneyimi etkin oyunun ÜSTÜNE eklenir; xpShare, keşfi yoğun kullanan
  // oyuncuda da onaylı Sv65 süre bandı (40/36/32/28 gün ±1) korunacak biçimde kalibre edilir
  // (kalan/kesif_pay/SONUC_2.md: 0,03; R23 XP eğrisiyle k4x4 kademe 2 bandın 0,36 gün dışına çıktı → ön kayıt adım 6 alt sınırı 0,02;
  // kullanıcı kararı 11.12.2026: keşif XP versin ama az → 0,02 korunur, k4x4 kademe 2 aşımı 0,05 gün kabul:
  // docs/B_KOORDINASYON/kanit_fable/v51k/b2/xp_r23/ON_KAYIT_3.md). Açık geliştirici ölçümü: canlı kabul sayılmaz.
  share: 0.25,
  xpShare: 0.02,
  premMult: 2, // Premium 2×: başlangıç anındaki üyeliğe göre sabitlenir
  lockMsg: 'Şu an keşiftesin. Başka bir yerde savaşamazsın.',
};
export const KESIF_KEYS = Object.keys(KESIF.durs);
// Etkin (süresi dolmamış) keşif savaş girişlerini kilitler; süre dolunca kilit kendiliğinden kalkar (ödül alınmayı bekler).
export const kesifActive = (p, now) => !!p.kesif && now < p.kesif.end;
export const kesifDone = (p, now) => !!p.kesif && now >= p.kesif.end;

// Hızlı Av: başarılı avdan sonra olağan sefer savaşı ve Hızlı Av için ortak bekleme.
export const HAV = { cdMs: 300000, premFree: 3, probes: 5 };
export const havCd = (p, now) => Math.max(0, (p.hav?.until || 0) - now);
export const havFreeLeft = (p, tier) => (tier > 0 ? Math.max(0, HAV.premFree - (p.daily?.havFree || 0)) : 0);
