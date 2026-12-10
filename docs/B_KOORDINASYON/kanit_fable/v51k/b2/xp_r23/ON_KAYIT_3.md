# Keşif XP payı — ayar turu 1/2 (R23 adayı) — ön kayıt (10.12.2026; ölçümden ÖNCE yazıldı)

Kip: açık geliştirici ölçümü; gizli holdout yok; `independent_acceptance` / `p8_ready` false.
Dayanak: `../../kalan/kesif_pay/ON_KAYIT_2.md` adım 5 (tam set KALIRSA doğrusal düzeltme, 0,01 adım, en çok 2 tur; 0/2 kullanılmıştı) ve adım 6
(gereken değer < 0,02 ise 0,02 uygulanır, "keşif XP vermez" seçeneği yalnız önerilir). Ölçüt, rotalar, örneklem, tohumlar değişmez.

## Hesap (R23 tam set, xpShare 0,03; `SONUC.md`)
Bağlayıcı hücre k4x4 kademe 2: izin = H1 31,6406 − 31 = 0,6406 gün; |Δ| = 1,00 gün.
Doğrusal düzeltme: 0,03 × 0,6406 ÷ 1,00 = 0,0192 → 0,01 adımla aşağı = 0,01 < 0,02 ⇒ **adım 6: xpShare = 0,02 uygulanır**.
Doğrusal tahmin (Δ × 2/3), k4x4: 39,33 / 35,79 / **30,97** / 27,40. Kademe 2 tahmini sınırın 0,03 gün altında (gün tamsayı, tahmin belirsiz).

## Yöntem
1. Ürün: yalnız `oyun-son/shared/kesif.js` `xpShare: 0.03 → 0.02` (+ yorum) ve paket yeniden üretimi. Akçe payı `share` 0,25, süre ağırlıkları değişmez.
2. Bu değer XP eğrisini, H1 `aktif` rotasını, ekonomi defterini ve K1/K2'yi etkilemez (bu koşucular keşif başlatmaz; G2 denetimi `aktif` = H1 eşliğini yeniden doğrular).
3. Tam set (`isler2_tam.txt`, 640 koşu) yeni ürün commit'inin temiz klonunda; özet R23 `tam/analiz.json` tabanıyla.
4. Hüküm: Ö3' 12/12 ⇒ GEÇTİ. KALIRSA: adım 6 gereği 0,02'nin altına inilmez, ikinci tur kullanılmaz; sonuç KALDI olarak kaydedilir,
   kalan hücre ve "keşif XP vermez, yalnız akçe" seçeneği sayısal gerekçeyle kullanıcıya önerilir (uygulanmaz). Ürün 0,02'de kalır (0,03'ten bandına daha yakın).
