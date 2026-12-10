# Keşif XP payı (`KESIF.xpShare`) kalibrasyonu — SONUÇ 2 (10.12.2026; açık geliştirici ölçümü, kabul kanıtı DEĞİL)

Ön kayıt: `ON_KAYIT_2.md` (ölçüt, rotalar, örneklem ve aday kuralı sonuçtan önce yazıldı). Gizli holdout kullanılmadı/istenmedi. `independent_acceptance` / `p8_ready` değişmedi.

**Seçilen değer: `KESIF.xpShare = 0,03`** (deneyim payı). `KESIF.share = 0,25` (akçe payı) değişmedi. Süre ağırlıkları (kullanıcı kararı 10.12) değişmedi.
**Ölçüt Ö3' (k15x16, k1x4, k4x4 × dört kademe; H1 + Δ ∈ hedef ±1): GEÇTİ — 12/12 hücre bant içinde, ayar turu gerekmedi (0/2 tur kullanıldı).**
En dar pay: k4x4 kademe 0 = 39,21 gün (alt sınır 39,00; pay 0,21 gün). Üst sınır rotası `k15s` (günde 96 keşif; yalnız bilgi) dört kademede de bant DIŞINDA.

## Girdi
| Kopya | Fark | Karma (shared dosya sha256 listesinin sha256'sı) |
|---|---|---|
| taban | `git archive c5cd3ee oyun-son/shared` (Bronz XP 0,13) | `678d4018…a042f8` |
| don025 | taban + bu görevin `kesif.js`/`kesifops.js` (xpShare alanı; 0,25 = eski davranışla bit eş) | `48a0b0f9b04b93a9eab178d50a37d357d30c0e1c6c03f2ce053eb40cfcd664e7` |
| don003 | don025'e göre yalnız `xpShare: 0.25 → 0.03` (tek satır; `diff -r` ile doğrulandı) | `0227c9bb89bbcb82b966383f50695bb6197d4f42b9752d9f704952074edfa021` |
Her koşu çıktısı `kural` alanında share/xpShare/w/Bronz XP değerlerini taşır (özet: tek kural kümesi denetimi).
Çalışma ağacı sınırı: ölçüm sırasında dal `6ad2158`'e ilerledi (başka görevler: Kül Öfkesi baskın `baskin.js/battle.js/modes.js`, Hızlı Av tokeni `content.js/daily.js`, metin).
Bu değişiklikler dondurulmuş girdide YOK. Ölçüm aracı Dünya Baskını savaşmaz ve Hızlı Av kullanmaz; yine de güncel ağaçta yeniden ölçülmeden bu sonuç güncel aday kanıtı sayılmaz.
Çalışma ağacındaki `kesif.js` don003 ile yalnız bir yorum satırında farklıdır (sonuç atfı); `kesifops.js` aynıdır.

## Geçerlilik
| Set | Koşu | rc≠0 | Reddedilen keşif işlemi | Eksik rota | `aktif` first65 = güncel H1 16×64 ham kaydı (Bronz 0,13) | Süre (PAR=2, nice) |
|---|---|---|---|---|---|---|
| Küçük A (xpShare 0,25) | 96/96 | 0 | 0 | 0 | 16/16 aynı | 6 dk 20 sn |
| Küçük B (xpShare 0,03) | 96/96 | 0 | 0 | 0 | 16/16 aynı | 11 dk 07 sn |
| Tam (xpShare 0,03) | 640/640 | 0 | 0 | 0 | **128/128 aynı** | 54 dk 08 sn (02:03:05–02:57:13 UTC; makine paylaşımlı, yük ≈ 8–11) |
Her koşuda defter = cüzdan assert'i ve negatif bakiye denetimi geçti (rc=0). H1 ham kaydı: `b2/xp_bronz/tam` koşusunun yörünge dizini (depoda yalnız SHA listesi var; ham 275 MB).

## Adım 1–2: küçük set A (xpShare 0,25; blok 0 × 8 uzmanlık × kademe 0/1 × takas 0; n = 8/hücre) ve aday
| Rota | Kademe | Δ ort (gün) | izin | 0,25 × izin ÷ |Δ| |
|---|---|---|---|---|
| k4x4 | 0 | −4,75 | 0,711 | **0,0374** |
| k4x4 | 1 | −6,50 | 1,586 | 0,0610 |
| k1x4 | 0 / 1 | −1,88 / −2,50 | | 0,0948 / 0,1586 |
| k15x16 | 0 / 1 | −2,12 / −3,00 | | 0,0836 / 0,1322 |
| k4x4 (SONUC.md) | 2 / 3 | −5,62 / −4,31 | 1,109 / 1,445 | 0,0493 / 0,0838 |
| k15x4 (bilgi) | 0 / 1 | −0,62 / −0,75 | | bant içi (0,25'te bile) |
| k15s (bilgi) | 0 / 1 | −9,75 / −11,88 | | — |
min = 0,0374 → aşağı yuvarlama → **aday 0,03** (≥ 0,02; "dur" koşulu oluşmadı).
Adım 3 (küçük set B, 0,03): ölçüt rotalarında 6/6 hücre bant içinde (k4x4 Δ −0,50 / −0,88; k1x4 +0,12 / −0,12; k15x16 −0,12 / −0,25) → tam sete geçildi.

## Adım 4: tam set (xpShare 0,03; 2 blok × 8 uzmanlık × 4 kademe × 2 takas = 128 yörünge/rota, n = 32/kademe; eşli, aynı tohum)
Δ = rota − aktif (first65, gün). H1 = güncel H1 16×64 kademe ortalaması (39,71 / 36,59 / 32,11 / 28,45). Paylar: keşiften gelen ÷ Sv65'e kadar toplam (XP birikimli; akçe brüt gelir).

| Rota | Kademe | aktif gün | rota gün | Δ ort [min; max] | H1+Δ | Bant | Bant içi | Keşif XP payı | Keşif akçe payı | Keşif/yörünge |
|---|---|---|---|---|---|---|---|---|---|---|
| **k15x16** (16×15 dk/gün; gerçekçi tavan) | 0 | 39,62 | 39,44 | −0,19 [−1; +1] | 39,52 | [39; 41] | EVET | %0,71 | %6,48 | 630 |
| | 1 | 36,56 | 36,19 | −0,38 [−1; 0] | 36,21 | [35; 37] | EVET | %1,18 | %10,87 | 578 |
| | 2 | 31,81 | 31,50 | −0,31 [−1; 0] | 31,80 | [31; 33] | EVET | %1,13 | %10,43 | 503 |
| | 3 | 28,06 | 27,81 | −0,25 [−1; +1] | 28,20 | [27; 29] | EVET | %0,99 | %10,02 | 444 |
| **k1x4** (4×1 sa/gün) | 0 | 39,62 | 39,44 | −0,19 [−2; +1] | 39,52 | [39; 41] | EVET | %0,58 | %5,32 | 157 |
| | 1 | 36,56 | 36,25 | −0,31 [−2; +1] | 36,27 | [35; 37] | EVET | %0,95 | %8,71 | 144 |
| | 2 | 31,81 | 31,56 | −0,25 [−1; 0] | 31,86 | [31; 33] | EVET | %0,92 | %8,56 | 125 |
| | 3 | 28,06 | 28,00 | −0,06 [−1; +1] | 28,38 | [27; 29] | EVET | %0,81 | %8,12 | 111 |
| **k4x4** (4×4 sa/gün) | 0 | 39,62 | 39,12 | −0,50 [−2; +1] | **39,21** | [39; 41] | EVET (pay 0,21) | %1,77 | %14,46 | 156 |
| | 1 | 36,56 | 35,75 | −0,81 [−2; 0] | 35,77 | [35; 37] | EVET | %2,85 | %21,89 | 142 |
| | 2 | 31,81 | 31,12 | −0,69 [−2; +1] | 31,42 | [31; 33] | EVET | %2,78 | %22,42 | 124 |
| | 3 | 28,06 | 27,31 | −0,75 [−2; 0] | 27,70 | [27; 29] | EVET | %2,43 | %21,45 | 108 |
| k15s (ÜST SINIR, 96×15 dk/gün; yalnız bilgi) | 0 | 39,62 | 38,25 | −1,38 [−3; 0] | 38,34 | [39; 41] | HAYIR | %4,15 | %29,44 | 3671 |
| | 1 | 36,56 | 34,31 | −2,25 [−3; −1] | 34,34 | [35; 37] | HAYIR | %6,61 | %41,44 | 3293 |
| | 2 | 31,81 | 30,12 | −1,69 [−3; −1] | 30,42 | [31; 33] | HAYIR | %6,46 | %41,65 | 2891 |
| | 3 | 28,06 | 26,56 | −1,50 [−3; −1] | 26,95 | [27; 29] | HAYIR | %5,66 | %39,70 | 2549 |
`k15x4` (4×15 dk/gün) yalnız küçük sette ölçüldü (0,03; kademe 0/1): Δ +0,12 / +0,12, H1+Δ 39,84 / 36,71, bant içi; keşif XP payı %0,18 / %0,30, akçe payı %1,67 / %2,97.

## Okuma ve sınırlar (dürüst kayıt)
- **Ölçüt geçti ama pay dar:** k4x4 kademe 0'da 0,21 gün (n = 32; tek yörünge farkları −2…+1 gün). Farklı blok/tohumda bu hücre sınırın altına inebilir; xpShare 0,02 payı ≈ 0,4 güne çıkarır (ölçülmedi).
- **Doğrusal değil:** 0,25 → 0,03 (×0,12) ile k4x4 kademe 0 Δ −4,75 → −0,50 (×0,105) ama kademe 1'de −6,50 → −0,81 (×0,125). Küçük Δ'nın bir kısmı XP'den değil **keşif akçesinden**
  (iksir/maden/Örs üzerinden dolaylı hız) ve gün yuvarlamasından gelir; xpShare 0 olsa da Δ tam 0 olmaz (ölçülmedi).
- **Üst sınır `k15s` bant dışı** (−1,4 … −2,3 gün): günün 24 saati her 15 dakikada bir giren oyuncu XP bandının altına iner. Ölçüt gereği yalnız bilgidir; günlük keşif tavanı onaylı değildir (uygulanmadı).
  Bu rotayı da banda sokmak için gereken pay doğrusal tahminle ≈ 0,03 × 0,71 ÷ 1,38 ≈ 0,015 (< 0,02) olurdu.
- **Akçe (yalnız bilgi; onaylı bant yok):** k15x16'da keşif akçe payı en çok %10,87 (< %25 → UYARI YOK). k4x4'te Premium kademelerde %21,5–22,4 (ücretsiz %14,5).
  **Üst sınır k15s'te %29–42** (uyarı eşiği k15x16 için tanımlıydı; yine de belirgin: gün boyu 15 dk keşif brüt akçe gelirinin ≈ %40'ını keşiften getirir).
  Akçe tarafının Köz/Örs defterine (65/180/365 gün) etkisi bu görevde ölçülmedi.
- Keşif XP'si artık küçüktür: gerçekçi rotalarda toplam XP'nin %0,6–2,9'u. En düşük tek ödül 15 dk / 1-1 aşaması = 18 XP (0 XP veren süre/aşama yok; 80 aşama × 5 süre × 1×/2×).
- Ölçülmeyenler: blok 2–15; 8 sa / 24 sa keşifli dinamik rotalar (saatlik XP katsayısı 4 sa'ten düşük: 0,024 / 0,018); yalnız-keşif oyuncusu; Hızlı Av ile birleşik rota; güncel `6ad2158` ağacı.
- "Keşif XP vermez" seçeneği gerekmedi (aday ≥ 0,02); önerilmiyor.

## Ö1 / Ö2 statik (`statik_xpshare.json`; çalışma ağacı, 80 olağan yaratık aşaması, gerçek `kesifReward`)
- Saatlik katsayı (ücretsiz / Premium 2×) — XP: 15 dk 0,048 / 0,096 · 1 sa 0,039 / 0,078 · 4 sa 0,030 / 0,060 · 8 sa 0,024 / 0,048 · 24 sa 0,018 / 0,036. Akçe: 0,400 / 0,800 · 0,325 / 0,650 · 0,250 / 0,500 · 0,200 / 0,400 · 0,150 / 0,300.
- Ö1 (etkin oyun daha verimli; w × pay × 2 < 1, XP ve akçe ayrı): en yüksek gerçek oran XP **0,0968**, akçe **0,8044** → GEÇTİ (kuramsal 0,096 / 0,800).
- Ö2 (n × kısa ≥ aynı toplam sürelik uzun; XP ve akçe, 1× ve 2×): ihlal 0 → GEÇTİ.

## Kod
- `oyun-son/shared/kesif.js`: `xpShare: 0.03` (yeni alan; `share: 0.25` akçe). `oyun-son/shared/kesifops.js` `kesifReward`: XP = tekrar XP × koşu × xpShare × çarpan; akçe = tekrar akçe × koşu × share × çarpan.
- Arayüz (`js/ui-kesif.js`) ödül önizlemesini `kesifReward`'dan okur; elle yazılmış oran yok (TR/EN) → değişiklik gerekmedi. **Paket (`js/pk-oyun-*.js`) yeniden üretilmedi** (bu görevde `paketle.mjs` yasak): paketlenmiş yapıt eski payı taşır.
- `test/birim/kesif_hizliav.mjs`: 158 denetim geçti (eski 128 + ayrı pay denetimleri: akçe payı 0,25; 0,02 ≤ xpShare ≤ share; XP/akçe ayrı formül 5 süre × 1×/2×; paylar birbirinden bağımsız; Ö1 XP payıyla).
- Araçlar: `kesif_pay_olc.mjs` (rotalar k15x4, k1x4, k15x16, k15s; çıktıda `kural`), `kesif_pay_ozet.py` (güncel H1 kademe 1 = 36,5859; rotalar veriden; tek kural denetimi; akçe uyarısı), `kesif_statik.mjs` (XP/akçe ayrı pay).

## Komutlar
```
git archive c5cd3ee oyun-son/shared | tar -x -C <kok>; cp oyun-son/shared/{kesif.js,kesifops.js} <kok>/oyun-son/shared/   # xpShare satırı adaya göre
PAR=2 bash tools/kabul/kesif/kesif_pay_kos.sh <kok>/oyun-son <cikti> docs/…/kesif_pay/isler2_kucuk.txt | isler2_tam.txt
python3 -I tools/kabul/kesif/kesif_pay_ozet.py <cikti> <güncel H1 yörünge dizini> ozet.json
node --experimental-default-type=module tools/kabul/kesif/kesif_statik.mjs oyun-son docs/…/kesif_pay/statik_xpshare.json
node test/birim/kesif_hizliav.mjs oyun-son
```
Dosyalar: `ON_KAYIT_2.md`, `isler2_kucuk.txt`, `isler2_tam.txt`, `ozet2_kucukA_xp025.json`, `ozet2_kucukB_xp003.json`, `ozet2_tam_xp003.json`, `statik_xpshare.json`,
`ham2.tar.gz` (kA 96 + kB 96 + tam 640 koşu JSON'u ve stderr; 1,06 MB), `SHA256SUMS_2`.
