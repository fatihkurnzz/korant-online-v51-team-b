// Keşif (pasif sefer) ve Hızlı Av: saf kurallar ve kilit yardımcıları (FABLE nihai uygulama, 09.12.2026).
// İşlemler kesifops.js'tedir; bu dosya modes.js tarafından da okunur (savaş kilidi), o yüzden savaş modüllerini içe almaz.
// Zaman her yerde env.now'dır: sunucuda sunucu saati (istemci saati kullanılmaz).
const DK = 60000, SA = 60 * DK;
export const KESIF = {
  // Süreler. w: süre ağırlığı = saatlik verim çarpanı. KULLANICI KARARI (10.12.2026): oyuna sık giren, daha çok çevrimiçi olan oyuncu
  // ödüllendirilir → kısa keşfin SAATLİK verimi daha yüksektir (15 dk > 1 sa > 4 sa > 8 sa > 24 sa). Toplam ödül süreyle yine artar.
  // Etkin oyun her durumda daha verimli kalır: en yüksek oran 15 dk Premium = 1,6 × share × 2 = 0,8 < 1. Değerler ölçülmemiş ilk değerdir.
  durs: { k15: { ms: 15 * DK, w: 1.6 }, k1: { ms: SA, w: 1.3 }, k4: { ms: 4 * SA, w: 1 }, k8: { ms: 8 * SA, w: 0.8 }, k24: { ms: 24 * SA, w: 0.6, prem: 1 } },
  // Verim: aynı sürede doğal enerji yenilenmesiyle oynanabilecek olağan aşama tekrarının bu kadarı (yalnız deneyim ve akçe;
  // yeni ödül kaynağı, Köz ya da eşya yok). ÖLÇÜLMEMİŞ geliştirici değeri: canlı kabul sayılmaz (ekonomi ölçümüne girer).
  share: 0.25,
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
