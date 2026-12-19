# Üçüncü tur · SONUÇ (her teslimde güncellenir)

Web tabanı `15e0e4a8…` değiştirilmedi. Unity `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (salt okunur). Ürün dallarına yazılmadı.
Tüm sonuçlar geliştirici kanıtıdır; bağımsız kabul değildir. Editör/Play Mode bu ortamda yok.

## Teslimler

| # | Dizin | Yama (sıra) | Kritik bulgu | Test | Olumsuz kontrol | Açık kalan (Astra) |
|---|---|---|---|---|---|---|
| 1 | `1_savas_hud/` | `UT1_savas_hud_testleri.patch` (bağımsız) | yok | 116 → 134 geçti, çıkış 0 | 3 düşüş, çıkış 1 | Play Mode: 667/800/1280 + çentik ekranları |
| 2 | `2_canta_kayit_ogretici/` | `UT2_cantaKayitOgretici_test.patch` (bağımsız) | Unity'de yok. Web kural gözlemleri (ürün kararı): G1 119 eşyalı savaşçı atlamada silahsız kalır; G2 açık Dev Solucan savaşında atlama + zafer fazladan miğfer verir (Unity'de arayüzden ulaşılamaz); G3 içe alımda 120 eşya sınırı yok; G5 atlamada başlangıç silahı yalnız savaşçıya | 2921 kontrol, çıkış 0 (Fable temiz kopyada yeniden) | 6/6 düşüş | 6 Play Mode adımı |
| 3 | `3_ileri_oyun/` | yama yok (araç + kanıt) | yok. S12 Yaman duvarı koşucu eksiği (Ahır/Han/haftalık kullanılmamış); EK-3 ile Yaman 100/100 | sınırlar 4/4, çıkış 0 | mutasyonla 0/4, çıkış 1 | sonsöz ve Yaman öncesi Ahır/Han görünürlüğü Play Mode |
| 4 | `4_sehir_menu/` | 1 `UT4_taslak` → 2 `UT4_kral_otagi` → 3 `UT4_test_sehir` → 4 `UT4_test_taslak` (4, 1'e bağlı; 2 ayrı seçilebilir) | **Orta:** reddedilen klan adı taslağı siliniyordu (`YerelGiris.Defter.cs:847`); **Orta:** Kral Otağı levhası Destan açıyordu, web Otağ açar (`YerelGiris.Harita.cs:136` ↔ `ui-hub.js:52`). Düşük gözlemler: 500×300 altı levha 42,8 px, Diyar dönüşünde HUD anlık bayat, dış dokunma taslağı kapatır | önce 3/4 (U4-1 düşer), sonra 4/4, çıkış 0 (Fable temiz kopyada) | N0–N4 düştü | Sahne/ Unity derlemesi + P4-1…P4-5 |
| 5 | `5_gorev_profil/` | 1 `UT5_test_gorevProfil` → 2 `UT5_duzeltme_klan_kur` | **Düşük, düzeltildi:** m15 "Oba Ateşi" Git düğmesi `klan` sayfasını açıyor ama "Klan kur" yalnız `sosyal`'da (`DunyaMotoru.Diyar.cs:88`, `Topluluk.cs:432`). Ortak kural gözlemi (karar gerekli): kayıtta kazanılmamış unvan `world.js:441 faceOf` ile Sıralama'da görünür | önce 1, sonra 0; tam koşu 0 (29 İş 3 kaydı); MotorTest 12 bayrak 0 (Fable temiz kopyada yeniden) | 7/7 | Play Mode m15 kurma, Git hedefleri, dolu yuva, unvan |
| 6 | `6_ticaret/` | `UT6_ticaret_testleri.patch` (bağımsız) | yok. Not G-1: Unity posta ekranında eksiz posta silme yok; 30'dan fazla postada eski "Satıldı" görünmez (para kaybolmaz) | 915 denetim, çıkış 0 (Fable temiz kopyada yeniden) | 5/5 düşüş | 6 Play Mode adımı (`6_ticaret/TESLIM.md`) |

| 7 | `7_sosyal_klan/` | `UT7_test_topluluk.patch` (bağımsız) | Unity'de yok. Web kural gözlemleri: engellenen oyuncu engelleyene klan daveti gönderebilir (`clanrules.js:460`); iki lider aynı başvuranı eşitlenmeden kabul edebilir (ilk girişte kendiliğinden düzelir) | 16/16, 170 retle depo değişmez, çıkış 0 (Fable) | N7a/N7b düştü | P7-1…P7-3 |
| 8 | `8_takvim_etkinlik/` | 1 `UT8_test_takvim_etkinlik` → 2 `UT8_duzeltme_kesif` → 3 `UT8_duzeltme_hisar_kilit` → 4 `UT8_test_hizliav_uyum` (2 ve 3 bağımsız; 4, 2 ile birlikte gerekli) | **Orta, düzeltildi:** `DunyaMotoru.Sefer.cs:34` `kesif.cancel` kimliksiz; web `ui-kesif.js:140` kimlik gönderir, kural `kesifops.js:45` yalnız kimlikle eskiyi reddeder → eski/çift "Erken dön" onayı yeni keşfi ödülsüz bitirir (hak/ödül kaybı). **Düşük, düzeltildi:** Hisar ve Oba Avı savaş/nöbet/keşif sürerken "Savaş" sunar (kural reddeder, kayıp yok) + `Takvim.cs` k_av yenileme anı | önce 64/8 kaldı çıkış 1, sonra 72/0 çıkış 0; `--hizli-av` 134 → uyum yamasıyla 0 (Fable temiz kopyada) | 6/6 | Play Mode §7: eski onay, çift ödül dokunuşu, Oba Avı kilidi, gece yarısı, ay geçişi |
| 9 | `9_dil/` | `UT9_metin_denetle.patch` (bağımsız; yeni araç) | yok. B9-1 düşük, doğrulanmadı: "→" Roboto-Medium/SourceSerif4-Bold'da yok, `metaops.js:203` → `DunyaMotoru.Topluluk.cs:332` bildirimi. Web öneri: `en-ui.js` 44 yinelenen anahtar (12'si farklı değer, ör. "Prenses Lira"), terim birliği; uygulanmadı | taban 0 kritik/30 uyarı, çıkış 2; MotorTest okuma/erişim/uyum 0; ArayuzTest 231/231; tarayıcı TR/EN 667×375 0 taşma (Fable temiz kopyada araç yeniden) | 4/4 bozuk kopya yakalandı; web denetleyici 5/5 | B9-1 Play Mode; EN 562 bekleyen açık |
| 10 | `10_kaynak/` | `UT10_kaynak_esleme_denetle.patch` (bağımsız; yeni araç) | yok. 2 uyarı (korumasız `Resources.Load`, kusur değil). `paket_dogrula`'nın görmediği ofset kaymasını yakalar | 0 hata, 702/702 kimlik, 14 paket, çıkış 2 (Fable yeniden) | 6/6 bozulma yakalandı | D1 üretilmiş çıktı yok; geç yükleme Play Mode; `EKRANLAR.md` 37 ekran, S2/S3 durumlu 19 satır sentetik kayıt üreticisi yok → açık |

## Birleşik uygulama
1–10 birlikte denendi: 16 yama uygulandı, birleşik ağaçta 21 test komutunun hepsi beklenen çıkışla bitti (`BIRLESIK.md`).

## Astra için öncelik (Fable önerisi)
1. **UT8 keşif "Erken dön" kimliği (orta, hak/ödül kaybı):** `8_takvim_etkinlik/` yama 2 + 4; Play Mode §7.1 (eski onay yeni keşfi bitirmemeli).
2. **UT4 şehir ve menü (orta):** reddedilen klan adı taslağı silinmesi ve Kral Otağı levhasının Destan açması; `4_sehir_menu/` yama 1–4, P4-1…P4-5.
3. **Görünür kilit ve yönlendirme (düşük):** UT8 Hisar/Oba Avı kilidi (yama 3) ve UT5 m15 "Klan kur" yönlendirmesi; ardından birleşik ağaçta
   Play Mode turu (`BIRLESIK.md`), 667×375/800×480/1280×720 HUD (UT1) ve "→" glifi (B9-1).
Web kural gözlemleri (UT2 G1–G5, UT7 engel/davet, UT5 kazanılmamış unvan Sıralama'da) ürün kararıdır; Unity yaması bunlara bağlı değil.
