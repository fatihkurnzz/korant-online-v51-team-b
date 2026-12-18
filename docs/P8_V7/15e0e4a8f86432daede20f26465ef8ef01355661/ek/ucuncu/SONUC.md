# Üçüncü tur · SONUÇ (her teslimde güncellenir)

Web tabanı `15e0e4a8…` değiştirilmedi. Unity `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (salt okunur). Ürün dallarına yazılmadı.
Tüm sonuçlar geliştirici kanıtıdır; bağımsız kabul değildir. Editör/Play Mode bu ortamda yok.

## Teslimler

| # | Dizin | Yama (sıra) | Kritik bulgu | Test | Olumsuz kontrol | Açık kalan (Astra) |
|---|---|---|---|---|---|---|
| 1 | `1_savas_hud/` | `UT1_savas_hud_testleri.patch` (bağımsız) | yok | 116 → 134 geçti, çıkış 0 | 3 düşüş, çıkış 1 | Play Mode: 667/800/1280 + çentik ekranları |
| 2 | `2_canta_kayit_ogretici/` | `UT2_cantaKayitOgretici_test.patch` (bağımsız) | Unity'de yok. Web kural gözlemleri (ürün kararı): G1 119 eşyalı savaşçı atlamada silahsız kalır; G2 açık Dev Solucan savaşında atlama + zafer fazladan miğfer verir (Unity'de arayüzden ulaşılamaz); G3 içe alımda 120 eşya sınırı yok; G5 atlamada başlangıç silahı yalnız savaşçıya | 2921 kontrol, çıkış 0 (Fable temiz kopyada yeniden) | 6/6 düşüş | 6 Play Mode adımı |
| 3 | `3_ileri_oyun/` | yama yok (araç + kanıt) | yok. S12 Yaman duvarı koşucu eksiği (Ahır/Han/haftalık kullanılmamış); EK-3 ile Yaman 100/100 | sınırlar 4/4, çıkış 0 | mutasyonla 0/4, çıkış 1 | sonsöz ve Yaman öncesi Ahır/Han görünürlüğü Play Mode |
| 6 | `6_ticaret/` | `UT6_ticaret_testleri.patch` (bağımsız) | yok. Not G-1: Unity posta ekranında eksiz posta silme yok; 30'dan fazla postada eski "Satıldı" görünmez (para kaybolmaz) | 915 denetim, çıkış 0 (Fable temiz kopyada yeniden) | 5/5 düşüş | 6 Play Mode adımı (`6_ticaret/TESLIM.md`) |

## Birleşik uygulama
Tüm işler bitince denenecek (şimdilik 1 ve 6 yeni dosya/proje ekler, dosya çakışması yok).
