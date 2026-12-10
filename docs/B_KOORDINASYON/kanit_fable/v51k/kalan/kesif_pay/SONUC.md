# Keşif ödül payı (KESIF.share = 0,25) — SONUÇ (09.12.2026; açık geliştirici ölçümü, kabul kanıtı DEĞİL)

Ön kayıt `ON_KAYIT.md` ölçümden önce yazıldı (Değişiklik 1: maliyet nedeniyle örneklem 4 → 2 blok; tam koşudan önce kaydedildi). Girdi: HEAD `26ebce8`
`oyun-son/shared` dondurulmuş kopyası (karma `c44a61b6…cdd2`; **Bronz XP %10** — koşu sırasında başka görevin çalışma ağacında yaptığı `0.10 → 0.13` değişikliği bu ölçümde YOK).
Gizli holdout kullanılmadı. Ürün değeri değiştirilmedi.

**Hüküm: Ö1 GEÇTİ, Ö2 yalnız 1 birimlik yuvarlama farkıyla KALDI, Ö3 KALDI → 0,25 değeri onaylı XP hedefleriyle (40/36/32/28 ±1) bağdaşmıyor.**
Günde tek bir 4 saatlik keşif bile ücretsiz oyuncunun Sv65 süresini ortalama 1,1 gün kısaltıp tahmini 38,6 güne (bant [39; 41] dışı) indiriyor.

## Geçerlilik
- 512/512 koşu rc=0 (defter = cüzdan assert'i, negatif bakiye yok); reddedilen keşif işlemi 0; eksik rota 0.
- G2: `aktif` rotasının first65 değeri 128/128 yörüngede H1 16×64 ham kaydıyla (`b2/h1/ham.tar.gz`) **aynı** → araç XP_POLICY/EKONOMI_65 politikasını birebir yeniden üretiyor.
- Küçük set (32 koşu): geçerli (G2 8/8) → tam koşu başlatıldı. `kucuk_set_ozet.json`.

## Ö1 — statik verim (80 olağan yaratık aşaması; `statik.json`)
Keşif ÷ aynı sürede doğal enerjiyle aynı aşamanın tekrarı: saatlik katsayı 15 dk 0,200 · 1 sa 0,225 · 4/8/24 sa 0,250; Premium 2× ile 0,40 / 0,45 / 0,50.
En yüksek gerçek oran XP 0,50005, akçe 0,50022 (< 1) → **GEÇTİ** (enerji başına aktif oyun daha verimli).
Sınır: bu ölçüt enerji bazlıdır. Keşif enerji harcamadığı için ödülü aktif oyunun **üstüne eklenir**; gerçek etki Ö3/Ö4'tedir.

## Ö2 — kısa spam teşviki
- Ağırlığı küçük sürelerde (15 dk, 1 sa) ihlal **0**: 4×15 dk ≤ 1 sa, 4×1 sa ≤ 4 sa, 16×15 dk ≤ 4 sa, 32×15 dk ≤ 8 sa her aşamada, 1× ve 2×.
- Ön kayıttaki katı ölçüt (yuvarlama dahil) **KALDI: 177 ihlal**, hepsi eşit verimli süreler arasında ve **en çok 1 birim**: 2×4 sa > 8 sa (74 adet, en büyük göreli fark %0,27),
  3×8 sa > 24 sa (103 adet, %0,045). Neden: `Math.round`; tasarım gereği 4/8/24 sa saatlik verimi eşit. Ekonomik anlamı yok; yine de ön kayıt gereği KALDI yazılır.

## Ö3 / Ö4 — dinamik (2 blok × 8 uzmanlık × 4 kademe × 2 takas = 128 yörünge/rota, 32/kademe; eşli, aynı tohum)
Δ = rota − aktif (gün). Tahmin = H1 16×64 kademe ortalaması + Δ. Pay = keşiften gelen ÷ Sv65'e kadar toplam (XP: birikimli; akçe: brüt gelir).

| Rota | Kademe | aktif gün | rota gün | Δ ort [min; max] | H1+Δ | Hedef ±1 | Keşif XP payı | Keşif akçe payı |
|---|---|---|---|---|---|---|---|---|
| k4x1 (günde 1×4 sa) | 0 | 39,62 | 38,50 | −1,12 [−3; +1] | 38,59 | 40 **HAYIR** | %3,6 | %4,0 |
| | 1 | 37,31 | 35,31 | −2,00 [−4; 0] | 35,31 | 36 EVET* | %5,9 | %6,6 |
| | 2 | 31,81 | 30,25 | −1,56 [−3; 0] | 30,55 | 32 **HAYIR** | %5,6 | %6,5 |
| | 3 | 28,06 | 26,81 | −1,25 [−3; 0] | 27,20 | 28 EVET | %4,9 | %6,2 |
| k4x4 (her oturumdan sonra 4 sa; 16 sa/gün) | 0 | 39,62 | 34,75 | −4,88 [−6; −4] | 34,84 | **HAYIR** | %13,0 | %14,2 |
| | 1 | 37,31 | 30,62 | −6,69 [−9; −5] | 30,62 | **HAYIR** | %19,9 | %22,0 |
| | 2 | 31,81 | 26,19 | −5,62 [−6; −4] | 26,48 | **HAYIR** | %19,4 | %21,4 |
| | 3 | 28,06 | 23,75 | −4,31 [−6; −3] | 24,13 | **HAYIR** | %17,4 | %21,3 |
| k4k1k1 (üst sınır, 24 sa/gün) | 0 | 39,62 | 32,94 | −6,69 [−8; −6] | 33,02 | **HAYIR** | %17,8 | %19,9 |
| | 1 | 37,31 | 28,25 | −9,06 [−12; −7] | 28,25 | **HAYIR** | %26,2 | %29,8 |
| | 2 | 31,81 | 24,38 | −7,44 [−8; −6] | 24,67 | **HAYIR** | %25,9 | %29,8 |
| | 3 | 28,06 | 22,31 | −5,75 [−7; −5] | 22,70 | **HAYIR** | %23,4 | %27,9 |

\* Kademe 1 tabanı (37,31) zaten bant dışıydı; keşif onu tesadüfen banda çekiyor. Bronz XP ayrı görevde değiştiriliyor → bu satır yeni Bronz değeriyle yeniden ölçülmeden kullanılmamalı.
Keşif adedi/yörünge: k4x1 ≈ 26–38, k4x4 ≈ 94–138, k4k1k1 ≈ 267–394. Ücretli kademelerde keşiflerin tamamına yakını 2× ile başladı.

## Neden
- Benzetimde aktif oyunu **günlük savaş tavanı** (politika 70) sınırlıyor, enerji değil (H1 teşhisi: gün sonu enerji birikiyor). Keşif ödülü ise enerji yenilenmesine göre
  hesaplanıyor (24 sa ≈ 420 enerji) ve **geçilmiş en ileri aşamanın** tekrar XP'si üzerinden veriliyor; savaş tavanına ve enerjiye sayılmıyor. Sonuç: 0,25 pay, aktif
  gelirin üstüne ücretsizde ≈ %13–18, Premium'da (2×) ≈ %17–26 ek XP.
- XP 40/36/32/28 ölçüm politikası (`XP_POLICY`/`EKONOMI_65`) keşfi hiç çağırmıyor; mevcut "XP GEÇTİ/KALDI" hükümleri keşifsiz oyuncuyu ölçüyor.
- Premium 2× kademe aralıklarını da daraltıyor (k4x4: 34,8 / 30,6 / 26,5 / 24,1).

## Onaylı kural içinde kalan seçenekler (uygulanmadı; karar entegratör/kullanıcıda)
1. **`share` küçültme** (onaylı talimat değeri "kalibre edilir" diyor; ek tavan/yeni bonus gerektirmez). Doğrusal kaba tahmin (ölçülmedi, yalnız Δ ∝ share varsayımı):
   en kötü kademe (0; pay 0,71 gün) için 24 sa/gün rotasında ≈ **0,027**, 16 sa/gün rotasında ≈ 0,036, günde 1×4 sa rotasında ≈ 0,16. Yani XP bandını her kullanımda
   korumak için pay ~0,03'e inmeli; bu değerde keşif XP açısından neredeyse simgesel kalır. Yeni değer aynı araçla yeniden ölçülmeden kabul sayılmaz.
2. **XP ve akçe payını ayırma** (ör. XP payı çok düşük, akçe payı ayrı): yine yalnız mevcut ödül türleri; akçe tarafının 65/180/365 gün defterine etkisi ayrıca ölçülmeli (bu görevde ölçülmedi).
3. **Ölçüm tanımı kararı:** XP 40/36/32/28 hedefi "keşifsiz aktif oyuncu" için mi, "keşif kullanan oyuncu" için mi? İlki seçilirse mevcut XP kanıtı geçerli kalır ve keşif
   bilinçli bir hızlandırıcı olur (en çok −7…−9 gün); bu bir kullanıcı/ürün kararıdır, geliştirici kendi başına varsayamaz.
4. Günlük keşif tavanı talimatta "henüz onaylanmış değil" → seçenek değil.

## Ölçülmeyenler
Blok 2–15; 8 sa ve 24 sa keşifli dinamik rotalar (statikte 4 sa ile aynı saatlik verim); yalnız-keşif oyuncusu; akçe tarafının Köz/Örs defterine (12 profil, 65/180/365) etkisi;
yeni Bronz XP değeriyle kademe 1; Hızlı Av ile birleşik rota. Canlı kabul sayılmaz.

## Komutlar
```
git archive 26ebce8 oyun-son/shared | tar -x -C <kok>
node --experimental-default-type=module tools/kabul/kesif/kesif_statik.mjs <kok>/oyun-son statik.json
PAR=2 bash tools/kabul/kesif/kesif_pay_kos.sh <kok>/oyun-son <cikti> isler.txt        # 512 koşu, ≈71 dk (yüklü makine)
python3 -I tools/kabul/kesif/kesif_pay_ozet.py <cikti> <H1 yorunge dizini> ozet.json
```
Ham: `ham.tar.gz` (512 + 32 koşu JSON'u), `ozet.json`, `statik.json`, `isler.txt`, `SHA256SUMS`.

## Ek — 10.12.2026 kullanıcı kararı: süre ağırlıkları tersine çevrildi
Kullanıcı: "amacımız kullanıcıyı oyuna daha fazla kez sokmak, daha çok online olanı ödüllendirmek; ağırlığı tam tersi şekilde revize et, daha kısa aralıkların ödüllerini daha cazip yap."
Önceki ilke (FABLE_UYGULAMA "uzun süreler kısa spam'i teşvik etmeyecek şekilde") bu kararla aşıldı.

| Süre | eski w | yeni w | saatlik katsayı (ücretsiz / Premium 2×) |
|---|---|---|---|
| 15 dk | 0,8 | **1,6** | 0,400 / 0,800 |
| 1 sa | 0,9 | **1,3** | 0,325 / 0,650 |
| 4 sa | 1 | 1 | 0,250 / 0,500 |
| 8 sa | 1 | **0,8** | 0,200 / 0,400 |
| 24 sa (Premium) | 1 | **0,6** | 0,150 / 0,300 |

- Toplam ödül süreyle yine artar (15 dk < 1 sa < 4 sa < 8 sa < 24 sa); saatlik verim kısa sürede yüksektir; 4×15 dk > 1 sa, 32×15 dk > 8 sa.
- Ö1 (yeni değerlerle `statik.json` yerine `statik_ters.json`): en yüksek gerçek oran XP 0,8009, akçe 0,8044 (< 1) → etkin oyun her durumda daha verimli. Ö2 ters yönde yeniden tanımlandı (kısa toplam ≥ uzun), ihlal 0.
- Dinamik tablo: k4x1 ve k4x4 satırları değişmez (4 sa ağırlığı 1). k4k1k1 satırında 1 sa payı %44 arttı → Δ daha da büyür; **yeniden ölçülmedi**.
  Sık kısa keşif yapan oyuncu artık XP bandının (40/36/32/28) daha da altına iner. `share` = 0,25 / ölçüm tanımı kararı açık kalır.
