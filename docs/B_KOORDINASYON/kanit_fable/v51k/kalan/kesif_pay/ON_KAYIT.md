# Keşif ödül payı (KESIF.share = 0,25) — ön kayıt (09.12.2026; hiçbir ölçüm koşulmadan yazıldı)

Kip: **açık geliştirici ölçümü**. Kabul kanıtı değildir; gizli holdout istenmez/üretilmez/kullanılmaz.

## Onaylı kural (dayanak)
- Nihai uygulama paketi `FABLE_UYGULAMA.md` (09.12.2026) Keşif maddesi: "Premium 2x başlangıçta sabitlenir; ekstra günlük tavan henüz
  onaylanmış değil. Mevcut ödül kaynaklarıyla aktif oyun daha verimli, uzun süreler kısa spam'i teşvik etmeyecek şekilde kalibre edilir.
  Yeni Köz, yeni bonus ve reklam yok." ve "Mevcut REV04, XP/enerji/+120 … kabul eşiklerini … koru. Ölçülmemiş ekonomi değerlerini canlı kabul sayma".
- Aynı paketin kapanış eki: XP 40/36/32/28 ±1.
- `oyun-son/shared/kesif.js` satır 8–10: `share: 0.25` "ÖLÇÜLMEMİŞ geliştirici değeri". Onaylı belgelerde pay için **sayısal hedef yoktur**;
  0,25 bir ürün parametresidir (aynı sürede doğal enerji yenilenmesiyle oynanabilecek olağan aşama tekrarının dörtte biri), günlük gelir payı hedefi değildir.

## Aday / girdi
- `oyun-son/shared/**` = `git archive 26ebce80fe833c86ad79d79b5b9c60660e5d8b35` (dal başı; çalışma ağacındaki shared bu anda HEAD ile aynı).
  Ölçüm bu dondurulmuş kopyada koşar (başka yardımcı Premium tanımını değiştirirse bu ölçüm etkilenmez; o değişiklikten sonra geçerliliği ayrıca değerlendirilir).
- Girdi karması (dosya sha256 listesinin sha256'sı): `c44a61b67c81514d4888c20f2bec947f069f877a38f145bc7f1fff8d4f80cdd2`.

## Yöntem
Araç: `tools/kabul/kesif/kesif_pay_olc.mjs` (yeni). Dondurulmuş `test/pve/XP_POLICY.mjs` politikasının (4 oturum/gün, 6 saat arayla; enerji ya da
politika tavanına kadar sefer; kuyu, maden, sandık, görevler, Örs +5) birebir kopyası + yalnız `KESIF_ROTA` eki. Gerçek `apply` (kesif.start / kesif.claim).
XP_POLICY ve EKONOMI_65 dosyaları değiştirilmez. Parametreler H1 tanımıyla aynı: `POLICY_CAP=70`, `DAYS=70`, ilk Sv65 gününde durur (`STOP_AT_65=1`; first65 değişmez).

Rotalar (hepsi aynı tohumla, eşli):
| Rota | Tanım |
|---|---|
| `aktif` | Keşif yok (taban; XP_POLICY ile aynı çıktı beklenir) |
| `k4x1` | Tam aktif oyun + günde 1 kez (son oturumdan sonra) 4 saatlik keşif; ödül ertesi günün ilk oturumunda savaştan önce alınır |
| `k4x4` | Tam aktif oyun + her oturumdan sonra 4 saatlik keşif (16 sa/gün); ödül sonraki oturumda savaştan önce alınır |
| `k4k1k1` | Üst sınır: her 6 saatlik aralık 4 sa + 1 sa + 1 sa keşifle doldurulur (24 sa/gün; ara girişlerde yalnız keşif al/başlat) |
Premium kademeleri ürün kuralıyla 2× alır (başlangıçta sabitlenir). 24 saatlik keşif ve yalnız-keşif (aktif oyunsuz) rotaları statik hesapla raporlanır.

Örneklem (sonuca göre değiştirilmez): H1 açık geliştirici tohumlarının ilk 4 bloğu `SEED_OFFSET ∈ {610000001, 612000001, 614000001, 616000001}`
(B2 ön kaydıyla zaten yanmış açık tohumlar; yeni tohum üretilmez) × 8 uzmanlık × 4 kademe × 2 halk takası = 256 yörünge/rota (64/kademe), 4 rota = 1.024 koşu.
Küçük set (yalnız altyapı/geçerlilik; hüküm vermez): blok 0 × {sur, alaz} × 4 kademe × takas 0 × 4 rota = 32 koşu. Küçük set geçersizse tam koşu başlatılmaz.

Geçerlilik denetimleri: (G1) her koşuda cüzdan = defter toplamı assert'i ve negatif bakiye yok; (G2) `aktif` rotasının first65 değeri aynı yörüngenin
H1 16×64 ham kaydındaki (`b2/h1/ham.tar.gz`) first65 ile birebir aynı; (G3) keşif rotalarında alınan keşif sayısı beklenen sayıyla tutarlı (reddedilen işlem 0).

## Ölçütler (ölçümden önce sabit)
- **Ö1 Statik verim (aktif oyun daha verimli):** her süre ve her olağan yaratık aşaması için keşif ödülü ÷ (aynı sürede doğal enerji yenilenmesiyle aynı
  aşamanın tekrarından beklenen ödül) < 1, Premium 2× dahil. Beklenen: en çok w×share×2 = 0,5.
- **Ö2 Kısa spam teşviki yok:** saatlik verim 15 dk ≤ 1 sa ≤ 4 sa ≤ 8 sa = 24 sa; yuvarlama dahil gerçek `kesifReward` değerleriyle: 4×k15 ≤ k1, 4×k1 ≤ k4, 2×k4 ≤ k8, 3×k8 ≤ k24 (her aşama için; XP ve akçe ayrı).
- **Ö3 XP hedefleri:** her rota ve kademe için ortalama first65; eşli fark Δ = rota − aktif. H1 ölçekli tahmin = H1 16×64 kademe ortalaması (39,71 / 37,31 / 32,11 / 28,45) + Δ.
  Ölçüt: tahmin 40/36/32/28 ±1 içinde. (Kademe 1 taban değeri zaten bant dışıdır ve başka görevde ele alınıyor; burada yalnız keşfin Δ etkisi raporlanır.)
- **Ö4 Günlük gelir payı (rapor değeri; onaylı sayısal eşik yok):** Sv65'e kadar keşiften gelen birikimli XP ÷ toplam birikimli XP; keşif akçesi ÷ brüt akçe geliri
  (defterde pozitif akçe kalemlerinin toplamı). Kademe ve rota başına ortalama, en düşük, en yüksek.

Karar kuralı: Ö1–Ö3 sağlanırsa 0,25 "açık geliştirici ölçümünde onaylı kural içinde" raporlanır (canlı kabul değildir). Sağlanmazsa neden ve onaylı kural içinde
kalan seçenek yazılır; ürün değeri bu görevde değiştirilmez. Eşik/örneklem/rota sonuca göre değiştirilmez; aynı aday aynı tohumla ikinci kez ölçülmez.

## Değişiklik 1 (09.12.2026 20:19 UTC; tam koşu başlamadan, küçük set tamamlanmadan/özetlenmeden yazıldı)
- Neden: makine başka ölçüm ve tarayıcı işleriyle paylaşılıyor (yük ortalaması ≈13, 4 çekirdek); ölçülen hız ≈14 sn/koşu, 2 paralel → 1.024 koşu ≈ 4 saat.
- Değişiklik: tam örneklem **ilk 2 blok** (`SEED_OFFSET ∈ {610000001, 612000001}`) × 8 uzmanlık × 4 kademe × 2 takas = **128 yörünge/rota (32/kademe), 4 rota = 512 koşu**.
  Rotalar, ölçütler, eşikler ve karar kuralı değişmedi. Blok 2–3 koşulmaz (yanmış tohum olarak kalır).
- Açıklama: bu değişiklikten önce görülen tek veri, aracın çalıştığını ve süresini görmek için koşulan iki duman koşusunun stderr satırıdır
  (blok 0, sur, kademe 0, takas 0: `aktif` first65 = 40, `k4k1k1` first65 = 33; ikisi de küçük setin parçasıdır, belirlenimci olduğundan yeniden koşu aynı çıktıyı verir).
  Örneklem küçültme kararı maliyet nedeniyledir; etki yönü/büyüklüğü hakkındaki bu tek gözlem kararı etkilememiştir ama dürüstlük için kaydedilir.
