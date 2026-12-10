# B03 — sandık kaldırımı sonrası dört kademe XP kalibrasyonu (R22 eğrisi) — ön kayıt

Yazıldığı an: 10.12.2026, hiçbir aday ölçümü koşulmadan. Kip: **açık geliştirici ölçümü**; kabul kanıtı değildir.
Gizli holdout istenmez/üretilmez/kullanılmaz; `independent_acceptance`/`p8_ready` false kalır. R28 istisnası kapalı (yeni R28 kalibrasyonu yok).

## Dayanak
- `V51_FABLE_BIRINCI_PARTI_2026-12-10.md` B03: Çevrimdışı Sandık (`ofc.claim`) kaldırıldı; CAP70 640 eşli A/B'de sandıksız kol
  aktif 42,55/38,88/33,62/29,43 (dördü bant dışı). Hedef Normal 40 / Bronz 36 / Gümüş 32 / Platin 28 ±1. Sandık yeniden açılmaz;
  dengeyi Fable kurar; XP payı 0,08–0,10 gibi öneriler otomatik uygulanmaz.
- Sandık ödülü kaldırıldı (`0c3a16e` dalında `ofc.claim` → `removed`; koşuculardan hayalet çağrı çıkarıldı).

## Kaldıraç (tek değişiklik)
`oyun-son/shared/content.js` yeni XP eğrisi **R22**: R21'den türetilir; Sv 1–20 ve 65 aynen, Sv 21–64 gereken XP × f (Math.round).
Neden bu kaldıraç: (1) depoda yerleşik eğri göçü (R16→R20→R21; `state.js`, `test/birim/xp_goc.mjs`) vardır, kayıtlar seviye kaybetmeden
oransal göçer; (2) dört kademeye aynı yönde etki eder, Premium oranlarını (Bronz 0,13 dahil), Keşif xpShare 0,03'ü, savaş/ekonomi
ödüllerini değiştirmez; (3) erken oyun (Sv 1–20) temposu korunur. Başka ürün/denge değeri değişmez.

Merdiven (tamamı koşulur, hepsi raporlanır): **f = 0,95 · 0,94 · 0,93 · 0,92 · 0,91 · 0,90**, ayrıca taban (f = 1, sandıksız güncel kaynak).

## Küçük hedefli küme
- Blok 0: 8 uzmanlık × 2 halk takası × 4 kademe = 64 yörünge/aday; ekonomi tohumu `610000001` (önceki H1 blok 0 açık geliştirici tohumu).
- Komut (yörünge başına): `PATHS=<yol> TIERS=<k> SWAP_FACTION=<0|1> SEED_OFFSET=610000001 POLICY_CAP=70 DAYS=70 STOP_AT_65=1 TZ=UTC
  node --experimental-default-type=module test/pve/EKONOMI_65.mjs <kök>`; `<kök>` = aday commit'in `oyun-son` kopyası, yalnız eğri değerleri farklı.
- Taban kontrolü: f = 1 kolunun kademe ortalamaları A/B "sandık yok" sonuçlarıyla aynı yönde (hepsi hedefin üstünde) olmalı; değilse yöntem
  geçersiz sayılır, aday seçilmez, neden aranır.

## Seçim kuralı (sonuçtan önce)
1. Dört kademenin her birinde küçük küme ortalaması ∈ [hedef − 0,6; hedef + 0,6] olan adaylar arasında **en büyük f** (en küçük değişiklik).
2. Yoksa: dört kademenin en büyük |ortalama − hedef| değerini en küçük yapan aday; eşitlikte büyük f. Bu değer 1'i aşarsa eğri tek başına
   yetmez → değişiklik uygulanmaz, iş açık kalır ve raporlanır.
3. 64 yörüngenin tamamı 65'e ulaşmalı; hata 0.
Küçük küme hüküm vermez; yalnız aday seçer.

## Tam koşu (seçilen eğri ürüne yazılıp commit edildikten sonra)
- `tools/kabul/h1/h1_kos.py --kip gelistirici`, 16 × 64 = 1.024 yörünge, snapshot 64; tohumlar önceki H1 ile aynı açık geliştirici tohumları
  (ekonomi `610000001 + 2000000·i`, baskın `645000001`), eşli karşılaştırma için. Seçim blok 0'da yapıldığı için ölçüm örneklem içidir.
- Başarı: dört kademe |ort − hedef| ≤ 1 ve 256/256 ulaşım; Kapı 1 %95 GA ⊂ [0,285; 0,315] (eşik değiştirilmez; düşerse iş açık kalır,
  eğri Kapı 1'i geçirmek için ayarlanmaz); altyapı geçerli, hata 0.
- Sonra etkilenen ölçüler yenilenir: Kapı 3, K1/K2 defteri, Keşif payı, EKONOMI_65 defteri; R29 etkilenip etkilenmediği kaynak farkıyla kaydedilir.
