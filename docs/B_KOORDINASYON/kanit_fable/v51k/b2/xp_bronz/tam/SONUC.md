# Bronz XP 36±1 gün — tam koşu sonucu (10.12.2026)

Kip: **açık geliştirici ölçümü** (`h1_kos.py --kip gelistirici`); `kabul_kaniti:false`. Bağımsız kabul değildir; gizli holdout kullanılmadı.
Değişiklik: `oyun-son/shared/content.js` `PREMIUM[1].xp` 0,10 → **0,13** (ön kayıt: `../ON_KAYIT.md`; küçük küme: `../kucuk/`). Başka ürün değeri değişmedi.
Koşu: 16 blok × 64 = 1.024 yörünge, snapshot 64, önceki ölçümle aynı açık geliştirici tohumları (eşli karşılaştırma). 986 yörünge sonrası konteyner yeniden başladı;
koşucu kayıt noktasından sürdürüldü (986 yeniden kullanıldı, 38 koşuldu, geçersiz 0). Koşu ayrı klonda, etkin girdi karmaları `kosu.json` içinde; manifest `aday` alanı
taban commit `26ebce8` + bu tek satır değişikliktir (`agac_temiz:false`), sonuç commit `35d0ead` içeriğiyle aynı `shared/` karmalarına bağlıdır.

| Kademe | Hedef (gün) | Önce | Sonra | ±1 |
|---|---:|---:|---:|---|
| 0 | 40 | 39,71 | **39,71** | GEÇTİ (256/256 ulaştı) |
| 1 | 36 | 37,31 | **36,59** | GEÇTİ (256/256 ulaştı) |
| 2 | 32 | 32,11 | **32,11** | GEÇTİ (256/256 ulaştı) |
| 3 | 28 | 28,45 | **28,45** | GEÇTİ (256/256 ulaştı) |

Kapı 1 (kişisel Köz payı): ortalama 0,3002, %95 GA [0,2985; 0,3020], bant [0,285; 0,315] → **GEÇTİ**.

Kademe 0/2/3 ortalamaları önceki ölçümle aynıdır (bu alanı yalnız kademe 1 okur). Ham yörünge dosyalarının SHA-256 listesi: `yorunge_sha256.txt.gz` (ham veri 275 MB, depoya konmadı).
Keşif kullanan oyuncu için XP süresi ayrıca kısalır (`../../../kalan/kesif_pay/SONUC.md`); bu ölçüm onaylı politika gereği keşifsizdir.
