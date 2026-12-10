# Keşif XP payı (`KESIF.xpShare`) kalibrasyonu — ön kayıt 2 (10.12.2026; ölçüt/yöntem sonuçtan önce yazıldı)

Kip: **açık geliştirici ölçümü**. Kabul kanıtı değildir; gizli holdout istenmez/üretilmez/kullanılmaz. `independent_acceptance` / `p8_ready` değişmez.

## Dayanak
- Kullanıcı kararı 10.12.2026: süre ağırlıkları w = 15 dk 1,6 · 1 sa 1,3 · 4 sa 1 · 8 sa 0,8 · 24 sa 0,6 (DEĞİŞTİRİLMEZ).
- Kullanıcı: "Keşif ödül dengesindeki eksikleri onaylı ürün kurallarına göre gider, ara onay isteme." Onaylı XP hedefi: kademe 0/1/2/3 = 40/36/32/28 gün ±1.
- Entegratör kararı: akçe payı `KESIF.share` = 0,25 kalır; deneyim payı ayrı `KESIF.xpShare` olur ve aşağıdaki ölçüte göre kalibre edilir.
- `SONUC.md` (09.12): share 0,25 ile keşif kullanan oyuncu XP bandından çıkıyor (k4x4: Δ −4,9 … −6,7 gün).

## Girdi (dondurulmuş)
- Taban: `git archive c5cd3ee5c0fddc2ebf44b36ac2992cf542f8b76b oyun-son/shared` (karma `678d4018a6cb78af47b286974d0d4fb59c62feb5a110789f0e72991227a042f8`; Bronz XP 0,13 dahil).
- Üstüne yalnız bu görevin iki dosyası: `kesif.js` (yeni `xpShare` alanı) ve `kesifops.js` (`kesifReward`: XP için xpShare, akçe için share).
  `xpShare = 0,25` iken ödül eski kodla bit düzeyinde aynıdır. Kopya karması (xpShare 0,25): `48a0b0f9b04b93a9eab178d50a37d357d30c0e1c6c03f2ce053eb40cfcd664e7`.
- Aday kopyalarında bu kopyaya göre **yalnız `xpShare` sayısı** değişir; her kopyanın karması SONUC_2.md'ye yazılır.
- Karma tanımı: `cd oyun-son/shared && find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum`.
- Çalışma ağacından ölçüm yapılmaz (başka görevliler shared içinde başka dosyaları değiştiriyor).

## Araç ve zaman modeli
`tools/kabul/kesif/kesif_pay_olc.mjs` (XP_POLICY kopyası; günde 4 oturum, t0 = gün başı + 0/6/12/18 sa; bir oturumun bütün işlemleri t0 anında; POLICY_CAP=70, DAYS=70, STOP_AT_65=1).
Yeni rotalar (hepsi tam etkin oyunun ÜSTÜNE; biten keşfin ödülü savaşlardan önce alınır):
| Rota | Tanım | Keşif/gün | Ağırlıklı keşif saati/gün (Σ saat×w) |
|---|---|---|---|
| `k15x4` | her oturumun sonunda 15 dk keşif; ödül sonraki oturumda | 4 | 1,6 |
| `k1x4` | her oturumun sonunda 1 sa keşif; ödül sonraki oturumda | 4 | 5,2 |
| `k15x16` | her oturumun sonunda 15 dk keşif + t0+15/+30/+45 dk'da kısa giriş (yalnız al/başlat): oturum başına 4 | 16 | 6,4 |
| `k4x4` | her oturumun sonunda 4 sa keşif (mevcut rota) | 4 | 16 |
| `k15s` | ÜST SINIR: 6 saatlik aralığın tamamı art arda 15 dk keşif (her 15 dk'da al/başlat) | 96 | 38,4 |
`k15s` gerçekçi değildir (günde 96 giriş, gece dahil); **yalnız bilgi**. `k15x16` gerçekçi tavan sayılır.

## Ölçüt (sabit)
**Ö3':** `k15x16`, `k1x4` ve `k4x4` rotalarının her birinde, dört kademenin her birinde: H1 tabanı + Δ ∈ [hedef−1; hedef+1].
- H1 tabanı = H1 16×64 kademe ortalaması, güncel (Bronz XP 0,13): 39,7109 / 36,5859 / 32,1094 / 28,4453 gün. İzin verilen en çok ortalama kısalma: 0,71 / 1,59 / 1,11 / 1,45 gün.
- Δ = aynı yörüngede (aynı tohum) rota first65 − aktif first65; kademe ortalaması.
- `k15s` ve `k15x4`: yalnız bilgi (ölçüt değil).
- Ö1 (statik; etkin oyun daha verimli): her süre için w × pay × 2 < 1, XP (xpShare) ve akçe (share) ayrı; gerçek `kesifReward` değerleriyle 80 aşamada.
- Akçe: `share` 0,25 değişmez; keşif akçe payı (keşif akçesi ÷ brüt akçe geliri) aynı rotalarda **yalnız bilgi** olarak raporlanır (onaylı akçe bandı yok).
  `k15x16` rotasında herhangi bir kademede ortalama keşif akçe payı > %25 ise belirgin UYARI yazılır.
- Geçerlilik: her koşu rc=0 (defter = cüzdan, negatif bakiye yok); reddedilen keşif işlemi 0; `aktif` rotasının first65 değeri aynı yörüngenin güncel H1 16×64
  ham kaydındaki (Bronz 0,13 koşusu; `b2/xp_bronz/tam`) first65 ile birebir aynı. Geçersiz sette hüküm verilmez.

## Yöntem (sıra sabit)
1. **Küçük set A** (xpShare 0,25; `isler2_kucuk.txt`): blok 0 (`SEED_OFFSET` 610000001) × 8 uzmanlık × kademe {0, 1} × takas 0 × rota {aktif, k4x4, k1x4, k15x16, k15x4, k15s} = 96 koşu.
2. **Aday seçimi (doğrusal tahmin, kural sabit):** aday = ⌊100 × min over (kademe ∈ {0,1}, ölçüt rotası) [0,25 × izin(kademe) ÷ |Δ₀,₂₅|]⌋ ÷ 100 (0,01 adım, aşağı yuvarlama).
   Kademe 2/3 için küçük sette ölçüm yoktur; `SONUC.md` k4x4 değerleri (Δ −5,62 / −4,31) aynı formülle sınır olarak hesaba katılır (min'e girer).
3. **Küçük set B** (aday; aynı 96 iş): ölçüt küçük sette (kademe 0 ve 1, üç ölçüt rotası) sağlanmalı. Sağlanmazsa aday 0,01 düşürülür ve B yinelenir (bu bir "tur" sayılır).
4. **Tam set** (`isler2_tam.txt`): 2 blok (610000001, 612000001) × 8 uzmanlık × 4 kademe × 2 takas = 128 yörünge × rota {aktif, k4x4, k1x4, k15x16, k15s(bilgi)} = 640 koşu. Hüküm yalnız tam setten.
5. Tam set KALIRSA: neden yazılır, xpShare ayarlanır (doğrusal düzeltme, 0,01 adım), tam set yeniden ölçülür. **En çok 2 ayar turu**; sonuçsuz tarama yok.
6. Gereken xpShare < 0,02 çıkarsa: durulur, açıkça raporlanır, 0,02 uygulanır; "keşif XP vermez, yalnız akçe" seçeneği sayısal gerekçeyle yalnız ÖNERİLİR (uygulanmaz).
Eşik, örneklem ve rota sonuca göre değiştirilmez. Tohumlar H1'in zaten yanmış açık geliştirici tohumlarıdır; yeni tohum üretilmez.

## Açıklama (ön kayıttan önce görülen veri)
- `SONUC.md` tablosu (0,25; eski ağırlıklar; k4x4 satırı ağırlık değişmediği için geçerli; kademe 1 eski Bronz 0,10 ile).
- Aracın yeni rotalarla çalıştığını ve süresini (≈10 sn/koşu) görmek için tek duman koşusu: blok 0, sur, kademe 0, takas 0, `k15s`, xpShare 0,25 → first65 = 30
  (stderr satırı; küçük set A'nın parçasıdır, belirlenimci). Bu gözlem bilgi rotasına aittir; ölçüt, rota ve örneklem bundan önce entegratör talimatıyla belirlenmişti.
