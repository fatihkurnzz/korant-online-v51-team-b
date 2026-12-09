# H1 16×64 — birleşik V51 adayı, açık geliştirici provası (09.12.2026) — kabul kanıtı DEĞİL

Ön kayıt: `../ON_KAYIT.md` (ölçümden önce). Aday `09cd995` (ürün `oyun-son/shared` = A4 + Keşif/Hızlı Av). Tohumlar ekonomi `610000001 + 2000000·i`
(i = 0..15), baskın `645000001` (artık yanmış). Küçük set: 16/16 yörünge, hata 0, geçersiz 0 → tam koşu başlatıldı.

## Sonuç
- Koşu: 1.024 yörünge koşuldu, 0 yeniden kullanıldı, 0 geçersiz; altyapı geçerli, hata 0. Koşu kimliği `dc2f5bbf…`.
- **Kapı 1: GEÇTİ.** Ortalama 0,300455, blok sd 0,003407, %95 GA [0,298640; 0,302270], bant [0,285; 0,315].
- **XP: KALDI (kademe 1).** Kademe 0/1/2/3 hedef 40/36/32/28 ±1 → ortalama 39,71 / **37,31** / 32,11 / 28,45; her kademede 256/256 ulaştı.
  Kademe 1 bandın 0,31 gün dışında.

## XP sapmasının nedeni (hedefli geliştirici teşhisi; blok 0, kademe 1, 16 yörünge, aynı tohum)
| Değişken | Ortalama gün |
|---|---|
| Aday (levelUpBonus 120, KIT_URUN 1) | 37,25 |
| KIT_URUN 2 | 37,25 (etkisiz) |
| levelUpBonus 30 (eski) | 36,38 |
- Neden: onaylı ürün kararı "seviye atlama +120 enerji, tavana kırpılmaz" (`B6_ARA_DEVIR_SERHLI.md` §13/5; commit `a00c7c4`). Önceki geçen H1 koşusu (07.12)
  bonus 30 iken ölçülmüştü. Keşif/Hızlı Av ve R29 A4 bu farkı üretmiyor.
- Mekanizma: benzetimde günlük savaş sayısı politika tavanında (70) sabit, enerji bağlayıcı değil (gün sonu enerji ~2.000+ birikiyor). Ölçüm politikası tekrar
  aşamasını "enerji başına beklenen XP"ye göre seçiyor; enerji bolken bu ölçüt savaş başına daha az XP veren seçime kayıyor. Savaş sayısı aynı, XP daha düşük.
- Değerlendirme: sapma, onaylı enerji kararıyla dondurulmuş ölçüm politikasının etkileşimidir. Ürün değeri (Bronz XP %10) ya da ölçüm politikası bu koşuyu
  geçirmek için **değiştirilmedi**; ikisi de ürün/ölçüm kararıdır. XP kapısı **AÇIK** raporlanır.

Ham: `ham.tar.gz.part00..01` (yörünge dizinleri), `analiz.json`, `durum.json`, `kosu.json`, `SHA256SUMS`.
