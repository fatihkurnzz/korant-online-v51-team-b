# Mobil açılış performansı — dal `f3/e_perf` (2026-12-01)

> **2. tur (2026-12-02, dal `f4/n_perf`):** karakter seçimi, başkent, ilk savaş ve ekran geçişleri — belgenin sonunda ("# 2. tur").

> **2. tur (2026-12-02, dal `f4/n_perf`):** karakter seçimi, başkent, ilk savaş ve ekran geçişleri — belgenin sonunda ("# 2. tur").

**Önemli:** Bütün sayılar başsız Chromium'da (Playwright) **tarayıcı emülasyonudur**: ağ ve işlemci CDP ile yavaşlatıldı, GPU yok.
**Gerçek telefonda yapılmadı.** Makine 2 çekirdekli ve başka ağır işlerle paylaşımlıydı (her koşunun yük ortalaması kayıtlı).

## Özet

| Yavaş 4G, 4× CPU, 667×375, soğuk önbellek (3 tekrar medyanı) | Sıkıştırmasız statik (`python3 -m http.server`) önce → sonra | Sıkıştırmalı (`sunucu.mjs`, brotli) önce → sonra |
|---|---|---|
| İlk boyama (FCP) | 14,1 sn → **6,0 sn** | 6,6 sn → **1,6 sn** |
| **İlk etkileşimli ekran** (sunucu seçimi, "Oyuna gir" dokunulabilir) | 41,3 sn → **9,4 sn** | 20,5 sn → **4,8 sn** |
| Karakter seçimi ("Oyuna gir"e hemen basılırsa) | 78,0 sn → **68,4 sn** | 50,1 sn → **45,6 sn** |
| Başkent (etkileşimli) | 79,3 sn → **70,2 sn** | 51,9 sn → **46,8 sn** |
| İlk ekrana dek başlayan istek | 228 → 22 | 228 → 22 |
| Başkente dek aktarılan / istek | 15,1 MB / 286 → 13,1 MB / 60 | 8,4 MB / 289 → 7,7 MB / 63 |

Hedef (ilk etkileşimli ekran < 10 sn, ideal < 6 sn): sıkıştırmalı sunumda **4,8 sn** (ideal altında), sıkıştırmasız statik sunumda
**9,4 sn** (hedef altında, ideal üstünde; sınır bant genişliğidir — §4). Yayın dosya sayısı **274/511** (önce 502).

## 1. Ölçüm koşulları (tanım)

| Koşul | Değer |
|---|---|
| Ağ ("yavaş 4G", Lighthouse ile aynı) | iniş **1,6 Mbit/sn = 200 000 B/sn**, çıkış **750 kbit/sn = 93 750 B/sn**, istek başına gecikme **150 ms** (CDP `Network.emulateNetworkConditions`; kayıp yok). Bant genişliği eşzamanlı isteklerce paylaşılır. |
| İşlemci | CDP `Emulation.setCPUThrottlingRate` **4×** (2 çekirdekli, paylaşımlı makine; koşu başı yük ortalaması 8,3–12,5) |
| Ekran | **667×375**, dpr 1 (önceki ölçümle karşılaştırılabilir; kullanıcının telefonu mantıksal 880×406) |
| Tarayıcı | Chromium (Playwright `/opt/npm-tools`), başsız, GPU yok; servis çalışanı **engelli** (yalnız HTTP önbelleği ölçülür) |
| Soğuk açılış | Yeni tarayıcı bağlamı = boş HTTP önbelleği; kayıtlı oyuncu (bir karakter, hazırlık bağlamında kısıtsız açılır, `localStorage` aktarılır) |
| Sıcak açılış | Aynı bağlamda, soğuk koşu biter bitmez sayfa yeniden açılır (dolu HTTP önbelleği) |
| Sunucu A — sıkıştırmasız | `python3 -m http.server` (HTTP/1.0, sıkıştırma yok, `Cache-Control` yok, `Last-Modified` var → tarayıcı sezgisel önbelleği). Önce: depo ağacı; sonra: **yayın kümesi** (`tools/paket/yayin.mjs kopya`) |
| Sunucu B — sıkıştırmalı | `sunucu/sunucu.mjs` `DD_YEREL=1` statik sunum (metin türleri brotli q9, HTTP/1.1 keep-alive). Önce: `max-age=300`; sonra: karmalı/sürümlü dosyalar `immutable`, diğerleri ETag + 304. Sıkıştırılmış hâl bellekte saklanır; her iki tarafta ölçümden önce bütün metin dosyaları bir kez istenerek ısıtıldı |
| Tekrar | Her sunucu için **3 soğuk + 3 sıcak**, medyan; her koşunun yük ortalaması JSON'da (`loadavg_bas/son`) |
| Kullanıcı | Sunucu seçimi düğmesi görünür olur olmaz basılır (en hızlı kullanıcı), karakter ekranında "Oyuna gir" hemen basılır |

Ölçülen anlar (gezinme başından): **FCP**; **ilk etkileşimli ekran** = `.sv-go` (ya da eski görünümde `.ld-go`) görünür ve etkin
(kullanıcının dokunabildiği ilk ekran: sunucu seçimi/giriş); **karakter seçimi** = `#tkenter` var; **başkent** = karakter ekranı
kapandı, HUD ve yer kimliği var, ana iş parçacığı bir kare + görev içinde yanıt veriyor. Ağ: her istek için başlangıç/bitiş, aktarılan
(sıkıştırılmış) bayt (`encodedDataLength`), tür, önbellekten mi.

Ürün kuralı (değiştirilmedi): yükleme ekranı ilk boyamadan sonra **en az 3 sn** görünür (`ui-acilis.js` `MIN_LOADING_MS`, P27 1.2).
Bu yüzden ilk etkileşimli ekran ≥ FCP + 3 sn'dir.

## 2. Önce / sonra

Ana ölçüm (`kanit/performans/{once,sonra}_*.json`): sunucu seçimi düğmesine **gerçek fare tıklaması** (`GERCEK_TIK=1`; kullanıcı
etkinleşmesi doğar, ses kümesi eski akıştaki gibi ilk dokunuştan sonra iner). "Önce" = `d4a1dc4` ağacı (görev başı), "sonra" = `c968f1e`.

**Soğuk açılış** (ms; 3 tekrar medyanı; tekil koşular sn cinsinden: ilk ekran / karakter / başkent)

| | statik önce | statik sonra | sıkıştırmalı önce | sıkıştırmalı sonra |
|---|---|---|---|---|
| FCP | 14 080 | 6 024 | 6 576 | 1 620 |
| İlk etkileşimli ekran | **41 260** | **9 372** | **20 544** | **4 839** |
| Karakter seçimi | 77 954 | 68 436 | 50 098 | 45 584 |
| Başkent | 79 306 | 70 172 | 51 885 | 46 777 |
| "Oyuna gir" → başkent (karakter ekranında) | 1 352 | 1 721 | 1 539 | 1 390 |
| İlk ekran anına dek BAŞLAYAN istek / bayt | 228 / 8,13 MB | 22 / 5,60 MB¹ | 228 / 3,84 MB | 22 / 2,47 MB¹ |
| Başkente dek istek / aktarılan | 286 / 15,08 MB | 60 / 13,11 MB | 289 / 8,43 MB | 63 / 7,71 MB |
| Tekil koşular | 41,2/77,9/79,1 · 41,3/78,0/79,3 · 41,5/78,4/79,9 | 9,3/67,5/69,3 · 9,4/68,4/70,2 · 9,6/70,1/71,7 | 21,1/52,9/54,4 · 20,4/49,5/51,9 · 20,5/50,1/51,3 | 4,8/45,6/48,0 · 5,0/45,6/46,8 · 4,8/44,2/45,6 |
| Yük ortalaması (koşu başı) | 9,0 / 8,9 / 10,2 | 9,9 / 12,5 / 10,4 | 9,0 / 9,7 / 10,6 | 8,8 / 8,7 / 8,3 |
| Sayfa/konsol hatası | 0 | 0 | 0 | 0 |

¹ "Sonra"da ilk ekran anına dek başlayan isteklerin çoğu ilk ekran için GEREKMEZ: 2. aşama paketi ve veri dosyaları ilk ekran
görselleri inince arkada başlar. İlk ekranın kendi kritik baytları: statik 1,70 MB (8 istek), sıkıştırmalı 0,69 MB (8 istek) — §4.

**Sıcak açılış** (aynı bağlam, dolu HTTP önbelleği; ms, medyan)

| | statik önce | statik sonra | sıkıştırmalı önce | sıkıştırmalı sonra |
|---|---|---|---|---|
| FCP | 468 | 468 | 1 096 | 448 |
| İlk etkileşimli ekran | 3 598 | 3 697 | 4 153 | 3 916 |
| Karakter seçimi | 7 628 | 7 887 | 7 552 | 8 020 |
| Başkent | 8 951 | 9 764 | 9 015 | 9 406 |
| Başkente dek aktarılan | 0,38 MB | 0,35 MB | 0,23 MB | 0,36 MB |

Sıcak açılışta ilk ekran 3 sn kuralıyla sınırlı (≈ FCP + 3 sn); karakter/başkent farkları koşular arası oynaklık içinde (tekil
değerler 5,6–9,9 sn arası; yük 7–12). Not: soğuk koşu başkentten 3 sn sonra kesildiği için o anda inmekte olan büyük dosyalar (ör.
`v51-hud21-png.js`, 0,8 MB) önbelleğe girmez ve sıcak koşuda yeniden iner — iki tarafta da rastgele görülen bir ölçüm yapaylığı.
Sıkıştırmalı "önce"de `index.html` her açılışta 55 KB yeniden iniyordu (`no-cache`, ETag yok); sonra ETag ile 304.

Yan ölçüm (`kanit/performans/betik_tik/`): aynı koşullar, düğmeye betikle `.click()` (sonra = `e70dac5`, ses düzeltmesinden önce):
statik ilk ekran 43,5 → 9,4 sn, karakter 79,6 → 66,8 sn; sıkıştırmalı ilk ekran 20,3 → 5,0 sn, karakter 49,8 → 42,5 sn. Betikle
tıklamada kullanıcı etkinleşmesi doğmadığından "sonra"da ses kümesi (0,6 MB) karakter ekranından önce inmiyor; bu yüzden ana tablo
gerçek tıklamayla alındı (karakter seçimi gerçek tıklamada ~3 sn daha uzun: aynı 0,6 MB artık eski akıştaki gibi iniyor).

## 3. Şelale özeti

Tam şelaleler (medyan soğuk koşu, 500 ms'lik sütunlar): `kanit/performans/selale_{once,sonra}_{statik,sikistirmali}.txt`.

**Önce (sıkıştırmalı, ilk ekran 20,5 sn):** sayfa 54 KB (300 KB satır içi stil) → 45 ayrı stil dosyası (0,84 MB; 4'ü toplam 0,68 MB
gömülü görsel taşıyor, hepsi ilk boyamayı engelliyor) ve önden yüklenen `korant-acilis.jpg` (586 KB) aynı anda → ilk boyama 6,6 sn.
Ardından ~200 ES modülünün içe aktarma şelalesi (`main.js` 6,6 sn'de, `ui-core.js` 6,9 sn'de, derinlik arttıkça yeni tur) ve
açılış görselleri (`p23-acilis-png.js` 433 KB, 7,3 → 16,8 sn), `three.module.min.js` 145 KB … bütün oyun kodu (≈ 3,8 MB aktarım,
228 istek) inmeden ilk ekran çizilemiyor → 20,5 sn. Tıklamadan sonra karakter ekranı paketleri (`kd-png` 1,34 MB, `karakter-png-veri`
1,30 MB, `portre-png` 0,49 MB) ve ses kümesi (0,61 MB) 21,5 → 47 sn.

**Sonra (sıkıştırmalı, ilk ekran 4,8 sn):**
```
     0    184      7 KB  sayfa                               (üretilmiş index.html)
   217   1437    174 KB  css/pk-stil-*.css                   (tek stil, gömülü görselsiz) → ilk boyama 1,6 sn
   219    687     30 KB  js/pk-giris-*.js                    (1. aşama, 10 modül)
  1588   2471    97 KB  yazı tipleri (4)
  1677   4144    363 KB  js/p23-acilis-png.js?v=…            (sunucu seçimi görselleri; ui-acilis ister)
  ≈4840                  İLK ETKİLEŞİMLİ EKRAN (FCP + 3 sn kuralı bağlayıcı)
  4168  11544    586 KB  img/korant-acilis.jpg               (yükleme ekranı görseli; sunucu görsellerinden sonra)
  4778   8247    145 KB  three.module.min.js?v=…  + 4 veri dosyası (modulepreload, paketle aynı anda)
  4794  13234    736 KB  js/pk-oyun-*.js                     (2. aşama, 180 modül, arkada)
 13992  31356    581 KB  css/pk-gorsel-*.css                 (ertelenen gömülü görseller)
 14000  42514   1339 KB  js/kd-png.js?v=…                    (karakter ekranı paketleri; "Oyuna gir"den sonra — P28 kararı)
 14007  42289   1296 KB  js/karakter-png-veri.js?v=…
 14252  29434    492 KB  js/portre-png.js?v=…
 15381  …        95 KB  audio/intro.ogg (akış)  ·  15420 33469 610 KB audio/v51/sfx.ogg
 ≈45580                  KARAKTER SEÇİMİ
```

## 4. Fiziksel sınır

Tanımlı ağ: 200 000 B/sn iniş, istek başına 150 ms. Aktarım alt sınırı = gereken bayt / 200 000 B/sn; buna en az 3 sıralı gidiş-dönüş
(sayfa → stil + 1. aşama → sunucu seçimi görselleri/yazı tipleri) eklenir. İlk ekranın gerektirdiği (sonra) kritik baytlar
(`ozet_*.json` `fiziksel`; ilk ekran anından önce biten sayfa, stil, 1. aşama, sunucu seçimi görselleri, yazı tipleri):

| | Kritik bayt | Aktarım + 3×150 ms | Ölçülen ilk ekran | 3 sn kuralı alt sınırı (FCP + 3 sn) |
|---|---|---|---|---|
| Sıkıştırmalı (brotli) | 688 KB (8 istek) | 3,44 + 0,45 = **3,9 sn** | **4,84 sn** | sayfa+stil 181 KB → FCP ≥ ~1,2 sn → **≥ 4,2 sn** |
| Sıkıştırmasız | 1 701 KB (8 istek) | 8,51 + 0,45 = **9,0 sn** | **9,37 sn** | sayfa+stil 1,03 MB → FCP ≥ ~5,5 sn → ≥ 8,5 sn |
| Önce, sıkıştırmalı | 3 586 KB (219 istek) | 17,9 + 0,45 = 18,4 sn | 20,5 sn | — |
| Önce, sıkıştırmasız | 7 859 KB (221 istek) | 39,3 + 0,45 = 39,7 sn | 41,3 sn | — |

- Sıkıştırmalı sunumda ölçülen 4,84 sn, 3 sn ürün kuralının alt sınırına (~4,2 sn; stil inişiyle FCP arası 4× CPU'da ~0,2 sn) 0,6 sn
  yakın; bant sınırı (3,9 sn) artık bağlayıcı değil. Sıkıştırmasız sunumda ölçülen 9,37 sn bant sınırına (9,0 sn) 0,4 sn yakın:
  1,0 MB'lık stil paketi (sıkıştırılınca 174 KB) baskın — barındırmanın sıkıştırma yapması 4,5 sn kazandırır.
- **Karakter seçimine** gereken baytlar (sonra): sıkıştırmalı 7,89 MB → **39,5 sn** aktarım (ölçülen 45,6 sn), sıkıştırmasız 13,05 MB →
  65,2 sn (ölçülen 68,4 sn). Bunun ~3,7 MB'ı (sıkıştırılmış) karakter ekranı görsel paketleri ve ertelenen ekran görselleri, 0,74 MB 2.
  aşama kodu, 0,61 MB ses kümesi. Bu yol bant sınırına ~%85–95 yakın; daha kısası ancak baytı azaltarak (§8) mümkün.

## 5. Kare hızı ve 30 dakikalık oturumda bellek

Koşullar: 667×375, dpr 1, başsız Chromium, **GPU yok — WebGL yazılımla çizilir (SwiftShader)**; kare ölçümünde 4× CPU, bellek
oturumunda 1× CPU; yerel statik sunucu (ağ kısıtsız). `tools/perf/oturum_olc.js`. **Gerçek telefonda yapılmadı;** yazılımla çizim
gerçek bir GPU'nun kare hızını temsil etmez (özellikle savaşta).

**Kare hızı** (requestAnimationFrame aralıkları; başkentte 30 sn, 1-1 savaşında OTO ile 30 sn; 3 tekrar; aynı oturumda önce=kaynak
ağaç `d4a1dc4`, sonra=yayın kümesi `c968f1e`; yük ortalaması 7–9):

| | önce: fps (p95 ms) | sonra: fps (p95 ms) | 30 dk oturumu başı (sonra) |
|---|---|---|---|
| Başkent | 28,7 (83) · 43,4 (67) · 38,8 (83) — medyan **38,8** | 42,0 (67) · 38,5 (83) · 34,1 (83) — medyan **38,5** | 46,6 · 44,9 · 34,3 |
| Savaş | 11,5 (200) · 12,2 (150) · 16,8 (133) — medyan **12,2** | 14,9 (150) · 14,8 (133) · 14,5 (150) — medyan **14,8** | 11,0 · 12,4 · 10,7 |

Paketleme kare hızını değiştirmez (çizim kodu aynı); farklar koşular arası oynaklık içinde (`kanit/performans/kare_{once,sonra}.json`).

**30 dakikalık oturum, bellek** (`kanit/performans/oturum_30dk_kare.json`; yayın kümesi): otomatik döngü başkent → 1-1 savaşı (OTO,
sonuç ekranına dek) → menü (çanta, mağaza, görevler, ayarlar pencereleri sırayla) → başkent; JS yığını her 60 sn (31 örnek), her
döngü sonunda zorunlu GC'den sonra yığın, DOM düğümü, olay dinleyicisi.

| | Değer |
|---|---|
| Süre / döngü | 30,2 dk / 25 döngü (25 savaşın 25'i sonuçlandı, 36–72 sn; yük 5–15) |
| GC sonrası yığın (döngü sonu) | ilk 33,8 MB → son 35,7 MB; ilk çeyrek ort. 34,4, son çeyrek ort. 35,5 MB |
| Eğim (en küçük kareler) | bütün oturum +0,047 MB/dk; **ilk yarı +0,120 MB/dk, ikinci yarı +0,016 MB/dk** |
| Dakikalık yığın (GC'siz) | 29,9–38,6 MB (toplam ayrılan 34,0–42,5 MB) |
| DOM düğümü / olay dinleyicisi | 1 203–1 332 (dalgalı, artmıyor) / 151 → 151 |

Değerlendirme: ilk ~13 dakikada GC sonrası yığın 1,4 MB büyüyor (önbellekler dolarken), ikinci yarıda düz (+0,016 MB/dk ≈ 15 dk'da
0,25 MB, ölçüm gürültüsü düzeyinde); dinleyici sayısı sabit, DOM düğümleri dalgalı. **Sızıntı eğilimi görülmedi**; ilk yarıdaki artışın
ısınma olduğu yalnız bu 30 dakikalık gözleme dayanıyor (daha uzun oturum ölçülmedi).

## 6. Yapılan değişiklikler

### 6.1 İki aşamalı açılış (`js/main.js`, yeni `js/oyun-yukle.js`, `js/api-temel.js`)
- `main.js` artık yalnız ilk dokunulabilir ekranın gereklerini statik içe aktarır: `ui-acilis` (+ `api-temel`, `shared/content`), `i18n`,
  `yukleme-metin`, `audio`, `gfx`, `orient` (10 modül; paketlenmiş hâli 76 KB / brotli 31 KB). Oyunun geri kalanı (`oyun-yukle.js`:
  eski `main.js`'in statik içe aktarımlarıyla **aynı sırada**: api, ui-giris, skinned, ui-core, adlar-tr, ui, p33-canli, portraits, gfx,
  ui-kaplama, karakter-png) sunucu seçimi ekranı çizilince ya da ilk ekran görselleri inince arkada iner; "Oyuna gir"e basılınca
  beklenir (düğme zaten "Yükleniyor..." gösteriyordu) ve sonrası eski akışla **birebir** aynıdır (`boot`, kayıt kurtarma kartı,
  `gerek` = karakter ekranı paketleri, modellerin ertelenmesi).
- `api-temel.js`: `LOCAL` ve `hasToken` (açılış ekranının api.js'ten tek ihtiyacı). `api.js` bunları buradan alıp aynen dışa aktarır
  (tek örnek; `api.js`'in dinamik `shared/world.js` … içe aktarımları 1. aşamaya girmez).
- İlk ekranın doğruluğu için 1. aşamada yapılanlar: `orient.js` (yatay kilit/döndürme) yüklü; `initAudio()` dokunuş dinleyicileri
  ilk ekrandan itibaren takılı (iOS ses bağlamı dokunuş içinde açılır); düşük grafik kademesi sınıfı (`html.gfx-low`, açılış
  canlandırmalarını kapatır) engine3d ile **aynı** girdilerden (`gfx.js resolveGfx`, ekran kartı adı için geçici WebGL bağlamı) konur.
- `ui-ses.js`: ses dosyası kümesi (`audio/v51/sfx`) eskiden "ui-ses yüklendikten sonraki ilk dokunuşta" iniyordu; artık ilk dokunuş 2.
  aşamadan önce olduysa (`navigator.userActivation.hasBeenActive`) modül yüklenince iner — eski akıştaki zamanlama korunur.

### 6.2 Paketleme (`tools/paket/paketle.mjs`, esbuild 0.x; çıktılar depoya işlenmiş, sunucuda derleme yok)
- `js/pk-giris-<karma>.js` (1. aşama) ve `js/pk-oyun-<karma>.js` (2. aşama: 180 modül, 25'i paket içinde **tembel** — eskiden
  dinamik `import()` ile gelen modüller esbuild'in `__esm` sarmalıyla ilk kullanımda değerlendirilir). Küçültme açık (`target: esnext`,
  sözdizimi düşürme yok; `@license` yorumları korunur). 2. aşama 1. aşamanın modüllerini yeniden paketlemez: 1. aşama paketinin
  önekli dışa aktarımlarına bağlanır (canlı bağ; tek örnek).
- **Paketlenmeyenler** (ayrı dosya, paketten `?v=<içerik karması>` ile istenir; 32 dosya): içe aktarması olmayan saf veri modülleri
  (> 20 KB, çoğu dize: `kd-png.js`, `karakter-png-veri.js` …) ve üçüncü taraf `three.module.min.js` — sürümler arasında önbellekte
  kalırlar. Hesaplanan `import()` aileleri (`b2d-*`, `gp-*`, `i18n/*`, `models/*`) hiç dokunulmadan kalır; derleme, bulduğu her
  hesaplanan `import()`'un `ortak.mjs AILELER` listesindeki bir aileye uyduğunu denetler (uymayan yeni kalıp derlemeyi durdurur).
- 2. aşamanın statik veri dosyaları (`three`, `svg-veri`, `hub2d-grafik5-veri`, `p23-anaekran-png`, `p23-giris-png`) paketle **aynı
  anda** istenir (`DD_PAKET.on` → `modulepreload`); yoksa paket inip ayrıştırılınca bir tur daha beklerlerdi.
- `kaynak.html` = geliştirme sayfası (eski `index.html`; kaynak modüller, 45 stil). `index.html` ondan **üretilir**: stil bölgesi →
  `css/pk-stil-*.css`, giriş modülü → `js/pk-giris-*.js`, `window.DD_PAKET`, import haritası. `http://…/kaynak.html` paketsiz açılır
  (sunucu.mjs onu da sunucu kipine çevirir).
- **Import haritası (yalnız test/geliştirme için):** sayfadan `import('/js/ui-core.js')` yapan test/araçlar (depoda aranıp bulunur: 11
  modül) paketteki AYNI örneğe bağlanır (`data:` dış yüz modülü, canlı bağ); sürümlü veri dosyalarının düz adı sürümlü adresine
  eşlenir; paketlenmiş diğer kaynaklar bilinçli olarak var olmayan adrese eşlenir (ikinci örnek sessizce yüklenmesin, hata versin).
  Oyunun kendisi import haritasına dayanmaz (Safari < 16.4'te yok sayılır, oyun yine çalışır).
- **Yayın kümesi** = `oyun-son/` − `_tasarim/` − `tools/paket/durum.json` `kaynak_yalniz` (paketlere girmiş 189 JS modülü, 45 CSS,
  `three/addons.js`, `kaynak.html`; toplam 236). Liste/kopya: `node tools/paket/yayin.mjs liste|kopya <hedef>`. **274 dosya** (≤ 511).
  `docs/fable/DOSYA_SINIRI.md` başına not eklendi.

### 6.3 Stiller
- 45 stil dosyası + `index.html`'deki satır içi `<style>` blokları (~300 KB) **aynı sırayla** tek dosyada (`css/pk-stil-*.css`,
  1,0 MB / brotli 178 KB; boşluk küçültmesi). Her parça ayrı ayrı dengeli mi (kapanmamış blok/dize/yorum) denetlenir; satır içi
  stillerdeki göreli `url()`'ler `css/`e göre yeniden yazılır (bu dalda yok).
- İlk ekranda kullanılmayan **gömülü görseller** (`data:` ≥ 2 KB, 130 yer, ilk ekran seçicilerinde 0) yerinde CSS değişkenine
  (`var(--ddg-N)`) çevrildi; değerleri `css/pk-gorsel-*.css`'te (`:root`, 857 KB / brotli 594 KB) 2. aşamadan sonra yüklenir ve karakter
  ekranından önce beklenir (`main.js gerek`). Bildirim yerinde kaldığı için **basamaklama sırası değişmez**; değişken tanımlanana dek
  yalnız o görsel boş kalır (bu ekranlar o sırada açık değil). Aynı görselin 13 kopyası tekilleştirildi (977 KB → 855 KB).
- **Eşdeğerlik testi** (`test/tarayici/stil_esdeger.js`): tarayıcı CSSOM'unda kaynak (65 stil sayfası) ile paket (2 sayfa) **8 482 kuralın
  8 482'si aynı** (`var(--ddg-N)` → asıl görsel geri konup paket metni yeniden ayrıştırılır; yalnız boşluk/tırnak yazımı sadeleştirilir).

### 6.4 İndirme sırası (ilk ekran)
- Ölçüm şelalesi gösterdi ki yükleme ekranı görseli (`img/korant-acilis.jpg`, 600 KB, `<link rel=preload>`) stil paketiyle ve sunucu
  seçimi görselleriyle bant genişliği paylaşıyor ve yavaş 4G'de **sunucu seçimi ekranıyla aynı anda** iniyordu (yani yükleme
  ekranında hiç görünmüyordu). Yeni sıra: stiller → (1. aşama) → sunucu seçimi görselleri → yükleme ekranı görseli → 2. aşama.
  - `p23-acilis-png.js` yalnız sunucu seçimi görselleri (`SUNUCU`); karakter ekranının `GIRIS` görselleri (~95 KB) yeniden ayrı
    `p23-giris-png.js` (`tools/dosya/veri_birlestir.mjs`), 2. aşamada iner.
  - `ui-acilis.js` sunucu seçimi görsellerini `showStart` başında ister (statik içe aktarma stillerle yarışıp ilk boyamayı geciktiriyordu);
    en az 3 sn yükleme ekranı sırasında iner.
  - `html.ld-bekle` (kaynak.html'in ilk betiği; ui-acilis görseller inince ya da en geç 10 sn sonra kaldırır) yükleme ekranı görselini
    o ana dek istetmez (`p27-acilis.css`); önden yükleme bağlantısı kaldırıldı. Hızlı bağlantıda görsel birkaç yüz ms sonra gelir;
    görsel ve yerleşim aynıdır.
  - Ara denemeler (tek koşu, sıkıştırmalı): `fetchpriority="low"` etkisiz (7,1 sn); önden yüklemesiz 5,7 sn; + dinamik sunucu görselleri
    6,3 sn; + `ld-bekle` 5,4 sn (`kanit/performans/ara_*.json`).

### 6.5 Güvenli önbellek + sürüm (`sunucu/sunucu.mjs`, yalnız statik sunum)
- `pk-<ad>-<10 hex>.(js|css)` ve `?v=<10 hex>` ile istenen dosyalar: `Cache-Control: public, max-age=31536000, immutable`
  (adres içerikle değişir). `index.html`/`kaynak.html`: `no-cache` + içerik ETag'i (değişmediyse 304), gzip ya da brotli, değişim
  zamanına göre yeniden okunur (eskiden süreç ömrü boyunca bellekte kalıyordu, yalnız brotli). Diğer dosyalar: `max-age=300` (eskisi
  gibi) + zayıf ETag (boyut+değişim zamanı) → 304. CSS `url()`'lerine `?v=` **eklenmedi**: aynı görseller JS'ten sürümsüz adla da
  isteniyor (ilk denemede `korant-acilis.jpg` iki kez indi; düzeltildi).

### 6.6 Tembel yükleme
- Yapıldı: ilk ekran ↔ oyunun geri kalanı (2 aşama); ekran görselleri (gömülü CSS görselleri) karakter ekranına dek ertelenir;
  daha önce de tembel olanlar (karakter ekranı paketleri, şehir/yaratık/savaş görsel paketleri, iskeletli modeller) aynen tembel.
- **Yapılmadı:** ekran başına (savaş, harita, mağaza …) kod bölme. `ui.js` bütün ekranları statik içe aktarıp `ACT` kayıt defterine
  yazıyor; ekranlar birbirinin `ACT` sarmalayıcılarına (ör. `ui-ses.js` `ACT.building`) yan etkiyle bağlı. Bölmek değerlendirme
  sırasını değiştirir; kazanç da sınırlı: 2. aşama zaten ilk ekrandan sonra arkada iniyor ve karakter seçimine dek süreyi ekran kodu değil
  karakter ekranı görsel paketleri belirliyor (§4).

### 6.7 Yinelenen kaynaklar
- Yayın kümesinde bayt bayt aynı dosya: **0** (sha256). Gömülü CSS görsellerinde 13 kopya tekilleştirildi (−122 KB ham).
  CSS'teki gömülü görsellerle JS görsel paketleri arasında ortak görsel: 0. `.ogg`/`.m4a`/`.mp3` eşleri yedek biçimdir (yalnız biri iner).

### 6.8 Testler
- `test/statik/paket_taze.mjs` (`calistir.sh` 2c): **kaynak karması ↔ paket karması** — 268 girdi (paketlenen modüller, stiller,
  kaynak.html, sürümlü veri dosyaları, derleme betikleri) derleme anındaki özetle aynı mı; çıktıların sha256'sı ve ad karmaları; artık
  paket dosyası yok; `?v=` değerleri dosyaların şimdiki içeriğiyle aynı; index.html biçimi. Olumsuz denemeler: bir JS kaynağına satır
  eklemek, bir CSS'e yorum eklemek ve paketi elle değiştirmek **yakalandı**.
- `test/statik/dosya_siniri.mjs` + `referans.mjs`: yayın kümesini sayar; paketin başvurularını içine giren kaynaklardan okur
  (küçültülmüş kodu taramaz). Paketli ve kaynak kipi taramalarında ulaşılan (yayınlanan) dosya kümesi aynı (yalnız lisans metni
  `fonts/OFL.txt` hiçbir yerden başvurulmuyor; eskisi gibi).
- `test/statik/importlar.mjs`: `?v=` ekini dosya adından ayırır.
- `test/calistir.sh tarayici`: tarayıcı testleri artık **yayın kümesini** sunar (paketlenmiş kaynaklar yok; paket eksik bir şeye
  başvurursa 404) ve stil eşdeğerlik testini koşar.

## 7. Yeniden üretim

```bash
# paketleri üret (kaynak değişince; çıktıları işle)
NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs
node test/statik/paket_taze.mjs oyun-son && node test/statik/dosya_siniri.mjs oyun-son
# yayın kümesi
node tools/paket/yayin.mjs kopya /tmp/yayin
# ölçüm (A: sıkıştırmasız, B: sıkıştırmalı)
python3 -m http.server 8851 -d /tmp/yayin &
(cd sunucu && DD_YEREL=1 DD_BOTS=0 DD_FILE=/tmp/olc.json PORT=8853 node sunucu.mjs &)
ETIKET=sonra-statik NODE_PATH=/opt/npm-tools/node_modules node tools/perf/acilis_olc.js http://localhost:8851/ sonra_statik.json 3
ETIKET=sonra-sikistirmali NODE_PATH=/opt/npm-tools/node_modules node tools/perf/acilis_olc.js http://localhost:8853/ sonra_sik.json 3
node tools/perf/ozet.mjs sonra_sik.json selale.txt          # medyan, şelale, fiziksel sınır
KIP=ikisi DAKIKA=30 NODE_PATH=/opt/npm-tools/node_modules node tools/perf/oturum_olc.js http://localhost:8851/ oturum.json
PORT=8802 SPORT=8903 NODE_PATH=/opt/npm-tools/node_modules bash test/calistir.sh tarayici
```
"Önce" ölçümü `788f906^` (= `d4a1dc4`) ağacıyla aynı araçla alındı (`kanit/performans/once_*.json`).

## 8. Yapılamayanlar / sınırlar

- **Gerçek telefonda yapılmadı.** Bütün sonuçlar başsız Chromium emülasyonu: CDP gecikmesi istek başına sabit eklenir, TCP yavaş
  başlangıcı/paket kaybı/radyo uyanması yok (gerçek 4G'de daha kötü olabilir); 4× CPU yavaşlatma gerçek bir telefonun JS/düzen
  maliyetini yalnız yaklaşık yansıtır; kare hızı yazılımla çizim. Makine 2 çekirdek, başka işlerle paylaşımlı (yük 5–15).
- **Karakter seçimine süre hâlâ uzun (yavaş 4G'de 45,6 sn sıkıştırmalı).** Baskın etken karakter ekranı görsel paketleri (`kd-png`,
  `karakter-png-veri`, `portre-png`: sıkıştırılmış ~3,1 MB) "Oyuna gir"den SONRA isteniyor; bu P28 yuk-2 ürün kararıdır ("sunucu
  ekranında önden inmez") ve **değiştirilmedi**. Seçenekler (karar kullanıcıda): (a) 2. aşamadan sonra boşta önden indirmek (sunucu
  ekranında birkaç sn bekleyen oyuncu için süre doğrudan kısalır); (b) karakter ekranının yalnız gösterilen çizimleri istemesi (veri
  paketlerinin bölünmesi; `_tasarim` gömme araçlarına dokunur). İkisi de ölçülmedi.
- **Sıkıştırmasız barındırma:** ilk ekran 9,4 sn (hedefin altında, idealin üstünde); 1,0 MB stil paketi baskın. claude.ai yayın
  barındırmasının sıkıştırma/önbellek başlıkları bu çalışmada ölçülmedi.
- **3 sn en az yükleme ekranı kuralı** (P27 1.2, ürün kararı) değiştirilmedi; sıkıştırmalı sunumda bağlayıcı sınır budur.
- **Yükleme ekranı görseli** (`korant-acilis.jpg`) artık sunucu seçimi görsellerinden sonra iniyor: yavaş 4G'de yükleme ekranında görünmüyor
  — önceki akışta da sunucu ekranıyla aynı anda (≈0 sn görünür) iniyordu. Hızlı bağlantıda birkaç yüz ms gecikmeyle görünür.
- **Açılış müziği**: "Oyuna gir"den sonra ses sahnesi (2. aşama) yüklenince başlar. Sıkıştırmalı yavaş 4G'de müzik isteği gezinmeden
  15,4 sn sonra (önce 23,1 sn) — mutlak zamanda erken, ama tıklamaya göre ~10 sn sonra (önce ~2,5 sn; çünkü önce bütün kod ilk ekrandan
  önce iniyordu). Müzik açılış sesi 1. aşamaya alınmadı (ses sahnesi bütün arayüze bağlı).
- **Ekran başına kod bölme yapılmadı** (§6.6).
- Servis çalışanı (`sw.js`) önbellek stratejisi değiştirilmedi (geliştirme kipinde önce ağ; `npm run app` derlemesinin `DD_BUILD`
  ön önbelleği bu depoda üretilmiyor). Sıcak açılış ölçümleri servis çalışanı engelliyken alındı.
- Import haritası Safari < 16.4'te yok sayılır: yalnız test/geliştirme dış yüzleri etkilenir; oyun ona dayanmaz (Safari'de denenmedi).
- `three.module.min.js` paketlenmedi (ayrı, sürümlü; sürümler arası önbellekte kalsın diye).
- Sıcak ölçüm yapaylığı ve yük oynaklığı §2'de.

## 9. Test sonuçları

Son tam koşu (`c968f1e` + bu belge; yayın kümesi 274 dosya): `PORT=8802 SPORT=8903 NODE_PATH=/opt/npm-tools/node_modules bash test/calistir.sh tarayici`
→ **TÜMÜ GEÇTİ** (40/40 adım; `kanit/performans/calistir_tarayici_ozet.txt`). Ayrıntı:

| Adım | Sonuç |
|---|---|
| Sözdizimi (214), göreli importlar (241 modül, `?v=` eki ayrılarak) | GEÇTİ |
| Dosya sınırı (**274/511** yayın) + başvurular (eksik 0; bilinçli istisna: Mini Dizi videoları) | GEÇTİ |
| **Paket tazeliği** (kaynak ↔ paket karması, 268 girdi) — yeni | GEÇTİ |
| A01/V22–V36 kabul (9), P35 (274), R5 (40), birim (5), içerik (4), replay 1024/1024 + git'li v11/v19 | GEÇTİ (V11 PvP 1. tam koşuda 420 sn zaman aşımı — yük 12; tek başına ve 2. koşuda geçti; `shared/` bu dalda değişmedi) |
| Sunucu otoriteli savaş (4), güvenlik denetimi, sunucu + PostgreSQL (7) | GEÇTİ |
| **Stil eşdeğerliği** (kaynak 65 sayfa ↔ paket 2 sayfa, 8 482 kural) — yeni | GEÇTİ |
| Tarayıcı duman sancak / ocak (açılış + 1-1 savaşı, 880×406, yayın kümesi) | GEÇTİ / GEÇTİ (hata 0) |
| Ses + yaratık sancak / ocak, kayıt kurtarma/göç/sekme, **sunucu kipi** (kayıt → PvE → Meydan, `battle.act`, port 8903), ses grafiği, ses döngüsü | GEÇTİ |

**Tam duman turu** (`PORT=8802 NODE_PATH=… node test/tarayici/duman.js <halk> … 880 406 hepsi`, statik sunucu 8802'de yayın kümesini
sunuyor): sancak ve ocak — **konsol/sayfa hatası 0**, 72 ekranın 67'si pencere açtı (açmayan 5'i — `meydan`, `hall`, `czArena`, `czHall`,
`gatePvp` — görev başı ağacında da pencere açmıyor; doğrulandı), istisna 0, 1-1 savaşı sonuçlandı (zafer). Başkente dek 5,32 MB /
144–158 istek (kısıtsız ağ). Çıktılar: `kanit/performans/duman_{sancak,ocak}.json`.

Önceki (yüksek yüklü, yük 12–15) tam koşuda duman ve ses+yaratık adımları yalnız "savaş 50 sn içinde sonuçlanmadı" ölçütüyle kalmıştı
(hata 0); aynı savaş paketli yayında 110 sn'de (3 dalga) sonuçlandı, yük düşükken bütün adımlar geçti. Kaynak kipi (`kaynak.html`,
paketsiz) de açılıştan başkente hatasız açılıyor (328 istek; `pk-*` dosyası istenmiyor).

---

# 2. tur — dal `f4/n_perf` (2026-12-02): karakter ekranı, başkent, ilk savaş, ekran geçişleri

**Önemli:** Bütün sayılar başsız Chromium'da (Playwright) **tarayıcı emülasyonudur** (CDP ile ağ ve işlemci yavaşlatma, GPU yok:
WebGL yazılımla çizilir). **Gerçek telefonda yapılmadı.** Makine 2 çekirdekli ve bu turda başka ağır işlerle çok yoğun paylaşımlıydı
(koşu başı 1 dk yük ortalaması **17–30**; 1. turda 8–12). Her koşunun yük ortalaması tabloda ve JSON'da (`loadavg_bas/son`).

## 2.1 Özet

| Yavaş 4G, 4× CPU, 667×375, sıkıştırmalı sunucu, **soğuk** (3 tekrar medyanı) | Önce | Sonra | Kullanıcı hedefi |
|---|---|---|---|
| İlk etkileşimli ekran (gezinmeden) | 5,6 sn | **4,9 sn** | ≤ 5 sn ✔ |
| Karakter seçimi ("Oyuna gir"den) | 52,6 sn | **17,9 sn** | 5–10 sn ✘ (fiziksel sınır ≈ 11,8 sn, §2.5) |
| Karakter seçimi (gezinmeden, toplam) | 58,0 sn | **22,8 sn** | — |
| Başkent (gezinmeden, toplam) | 70,9 sn | **37,2 sn** | 12–20 sn ✘ (fiziksel sınır ≈ 29 sn) |
| Başkent adımı (karakter ekranında "Oyuna gir"den) | 12,5 sn | 13,7 sn | (bekleme karakter adımına gizlenmiyor artık, §2.3) |
| İlk savaş (VS + başlat, başkentten) | 56,8 sn | **29,6 sn** | +≤ 5 sn ✘ (en hızlı kullanıcı; ön indirme ölçüme girmez) |
| Önbellekli ekran geçişleri (5 ekranın 2. açılışı, medyan) | 3,8–12,6 sn | **1,8–5,0 sn** | ≤ 3 sn: 3/5 ✔ (çanta 1,8 · harita 3,0 · pazar 3,1 · klan 5,0 · Meydan 3,9) |
| Açılış müziği isteği ("Oyuna gir"den) | 10,8 sn | **0,6 sn** | ≈ 2,5 sn ✔ |
| Sıcak: başkent toplam / ilk savaş | 25,2 / 28,2 sn | **16,7 / 13,1 sn** | |

- **Karakter seçimi** ve **ilk savaş** büyük ölçüde kısaldı; aktarılan bayt karakter adımında 6,87 → 1,53 MB, ilk savaşta 7,66 → 3,44 MB.
- **Açılış müziği** "Oyuna gir"den 0,6 sn sonra isteniyor (önce ~10,8 sn; 1. turdan önceki ~2,5 sn düzeyinin altında: müzik artık
  1. aşamadan, ilk dokunuşta başlar).
- **İlk etkileşimli ekran** 1. turdaki başarı düzeyinde kaldı (bu turun "önce" ölçümünde de aynı tanımla 5,6 sn; yük farkı içinde).
- Hedeflerin bir kısmı tutmuyor: aşağıda adım adım ve **fiziksel sınır** (§2.5) ile. Önbellekli ekran geçişleri bu ortamda **ağ değil
  işlemci** sınırlı (aktarım ~0 iken DOM'un kendisi 2–20 sn'de oluşuyor; GPU'suz yazılım WebGL + 4× yavaşlatma + yük 20+).
- Yayın dosya sayısı **274 → 445 / 511** (Claude Artifact sınırı; §2.6).

## 2.2 Ölçüm koşulları

1. turla aynı ağ/işlemci profili (`tools/perf/akis_olc.js`; 1. turun `acilis_olc.js`'inden türetildi):

| Koşul | Değer |
|---|---|
| Ağ "yavaş 4G" | iniş **1,6 Mbit/sn = 200 000 B/sn**, çıkış **750 kbit/sn**, istek başına **150 ms** gecikme (CDP `Network.emulateNetworkConditions`) |
| İşlemci | CDP **4×** yavaşlatma; 2 çekirdek, paylaşımlı (yük 17–30) |
| Ekran | **667×375**, dpr 1; masaüstü koşusu **1440×900**, ağ ve işlemci **kısıtsız** |
| Tarayıcı | Chromium (Playwright), başsız, `--disable-gpu`; servis çalışanı engelli (yalnız HTTP önbelleği) |
| Soğuk / sıcak | soğuk: yeni bağlam (boş HTTP önbelleği); sıcak: aynı bağlamda yeniden açılış |
| Sunucular | sıkıştırmalı: `sunucu/sunucu.mjs` (`DD_YEREL=1`, brotli, sürümlü dosyalar `immutable`, ölçümden önce bütün metin dosyaları bir kez istenip ısıtıldı); sıkıştırmasız: `python3 -m http.server` (yayın kümesi). "Önce" = `31d04f8` (görev başı) ağacının dondurulmuş kopyası, "sonra" = `1a0148a` (oyun kodu; sonraki commit'ler yalnız test/belge) |
| Kayıtlı oyuncu | hazırlık bağlamında (kısıtsız) Elentha kadın savaşçı açılır, öğretici atlanır, geliştirici eylemleriyle **seviye 30 + kilitler açık** (pazar/klan/Meydan gerçek içerikle açılsın); `localStorage` ölçüm bağlamına aktarılır |
| Kullanıcı | en hızlı davranış: her düğmeye görünür olur olmaz basar (sunucu seçiminde ve karakter ekranında bekleme yok → ön indirme kazancı ölçüme hiç girmez; muhafazakâr) |
| Tekrar | sıkıştırmalı: 3 soğuk + 3 sıcak; sıkıştırmasız: 3 soğuk; masaüstü: 3 soğuk + 3 sıcak; medyan |

**Adımlar ve "hazır" tanımı** (1. turdan daha sıkı): bir adım, koşulu doğru **ve ÇİZİM BOŞTA** olduğunda biter — görünür bütün
`<img>`'ler tamam ve görüntü/stil/betik/yazı tipi türünde bekleyen istek yok (≥ 150 ms; `data:`/`blob:` hariç; arka plan ön indirmeleri
`fetch` türündedir ve sayılmaz, ama bant genişliğini gerçekten paylaşırlar).

| Adım | Başlangıç → koşul |
|---|---|
| İlk etkileşimli ekran | gezinme → `.sv-go` görünür ve etkin (1. turla aynı) |
| Karakter seçimi | sunucu seçiminde `.sv-go`'ya **gerçek fare tıklaması** → `#tkenter` + çizim boşta |
| Başkent | `#tkenter`'e gerçek tıklama → karakter ekranı kapandı, HUD + yer kimliği + çizim boşta |
| İlk savaş | başkentte `ACT.stage('1-1')` → VS ekranı (`.vs2`) çizim boşta → hemen `ACT.vsStart` → `#battleUI` görünür + çizim boşta |
| Dönüş | `#bexit` → "Çekil" → başkent (HUD) çizim boşta |
| 5 ekran | `ACT.bag / diyarMap / pazar / clan / meydan` → `#win`/`#modal` görünür + çizim boşta; kapat; **ikinci tur = önbellekli geçiş** |
| Açılış müziği | `audio/intro.*` isteğinin başlangıcı, "Oyuna gir" tıklamasına göre |

"Önce" ölçümü bu turun aracıyla yeniden alındı (1. turun 45,6 sn'lik karakter değeri "#tkenter var" tanımıydı; burada `dom` alanı o
tanımdır). "Sonra" aracı ek olarak sayfanın `performance.mark` izlerini (`dd:tik … dd:karakter-ekrani`) kaydeder; zamanlama aynı.

## 2.3 Adım adım önce / sonra

### Sıkıştırmalı sunucu, soğuk

| soguk (3 tekrar medyanı, sn) | önce | sonra | önce tekil | sonra tekil |
|---|---|---|---|---|
| İlk etkileşimli ekran (gezinmeden) | 5,6 | 4,9 | 5,4 · 5,6 · 7,1 | 4,8 · 4,9 · 5,0 |
| Karakter seçimi: "Oyuna gir"den | 52,6 | 17,9 | 52,6 · 51,8 · 52,9 | 17,9 · 17,6 · 20,8 |
| Karakter seçimi: gezinmeden (toplam) | 58,0 | 22,8 | 58,0 · 57,4 · 60,0 | 22,8 · 22,6 · 25,8 |
| Başkent: karakter ekranında "Oyuna gir"den | 12,5 | 13,7 | 12,5 · 5,9 · 23,2 | 13,7 · 14,2 · 13,7 |
| Başkent: gezinmeden (toplam) | 70,9 | 37,2 | 70,9 · 63,7 · 83,6 | 36,8 · 37,2 · 40,5 |
| İlk savaş: VS ekranı | 46,9 | 21,2 | 46,4 · 47,8 · 46,9 | 21,2 · 19,0 · 22,1 |
| İlk savaş: "Başla" → savaş sahnesi | 10,2 | 7,9 | 10,4 · 10,2 · 7,2 | 8,4 · 7,5 · 7,9 |
| İlk savaş: toplam (VS + başlat) | 56,8 | 29,6 | 56,8 · 58,0 · 54,1 | 29,6 · 26,5 · 30,0 |
| Savaştan çekil → başkent | 10,9 | 1,3 | 12,7 · 3,7 · 10,9 | 1,6 · 1,3 · 1,2 |
| Ekran ilk açılış: bag | 31,4 | 23,5 | 33,6 · 31,4 · 24,6 | 24,5 · 23,5 · 23,3 |
| Ekran ilk açılış: diyarMap | 12,9 | 6,4 | 19,1 · 12,0 · 12,9 | 8,9 · 6,3 · 6,4 |
| Ekran ilk açılış: pazar | 26,2 | 2,7 | 26,7 · 7,9 · 26,2 | 2,2 · 2,7 · 6,6 |
| Ekran ilk açılış: clan | 10,3 | 6,0 | 6,1 · 17,4 · 10,3 | 6,0 · 13,2 · 3,2 |
| Ekran ilk açılış: meydan | 27,6 | 15,8 | 43,9 · 27,6 · 13,3 | 12,6 · 19,5 · 15,8 |
| Ekran önbellekli (2.) açılış: bag | 3,9 | 1,8 | 3,9 · 7,9 · 2,1 | 1,2 · 3,9 · 1,8 |
| Ekran önbellekli (2.) açılış: diyarMap | 3,8 | 3,0 | 3,4 · 6,3 · 3,8 | 4,4 · 3,0 · 2,8 |
| Ekran önbellekli (2.) açılış: pazar | 12,6 | 3,1 | 18,9 · 7,3 · 12,6 | 7,7 · 2,6 · 3,1 |
| Ekran önbellekli (2.) açılış: clan | 5,4 | 5,0 | 5,1 · 5,4 · 7,1 | 5,0 · 3,5 · 5,5 |
| Ekran önbellekli (2.) açılış: meydan | 8,1 | 3,9 | 8,1 · 8,5 · 6,2 | 3,4 · 6,9 · 3,9 |
| Açılış müziği isteği: "Oyuna gir"den | 10,8 | 0,6 | 10,8 · 9,3 · 11,0 | 0,7 · 0,5 · 0,6 |
| Aktarılan bayt (adım içinde başlayan istekler): ilk_ekran | 2,47 MB | 2,48 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): karakter | 6,87 MB | 1,53 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): baskent | 0,77 MB | 1,63 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): savas | 7,66 MB | 3,44 MB | | |
| Yük ortalaması (koşu başı, 1 dk) | 18.1 / 18.14 / 22.16 | 15.83 / 15.63 / 17.62 | | |
| Sayfa/konsol hatası | 0 / 0 / 0 | 0 / 0 / 0 | | |

### Sıkıştırmalı sunucu, sıcak (dolu HTTP önbelleği)

| sicak (3 tekrar medyanı, sn) | önce | sonra | önce tekil | sonra tekil |
|---|---|---|---|---|
| İlk etkileşimli ekran (gezinmeden) | 4,7 | 4,0 | 4,7 · 13,2 · 4,5 | 3,7 · 6,3 · 4,0 |
| Karakter seçimi: "Oyuna gir"den | 9,0 | 4,8 | 6,1 · 13,0 · 9,0 | 1,8 · 4,8 · 5,7 |
| Karakter seçimi: gezinmeden (toplam) | 13,5 | 9,7 | 10,7 · 26,3 · 13,5 | 5,5 · 11,1 · 9,7 |
| Başkent: karakter ekranında "Oyuna gir"den | 10,8 | 6,1 | 10,8 · 14,1 · 10,6 | 8,1 · 4,9 · 6,1 |
| Başkent: gezinmeden (toplam) | 25,2 | 16,7 | 22,6 · 41,2 · 25,2 | 14,3 · 17,1 · 16,7 |
| İlk savaş: VS ekranı | 22,1 | 9,1 | 19,2 · 33,6 · 22,1 | 7,9 · 9,1 · 19,1 |
| İlk savaş: "Başla" → savaş sahnesi | 6,1 | 5,2 | 4,0 · 9,5 · 6,1 | 5,2 · 3,0 · 6,3 |
| İlk savaş: toplam (VS + başlat) | 28,2 | 13,1 | 23,2 · 43,1 · 28,2 | 13,1 · 12,1 · 25,5 |
| Savaştan çekil → başkent | 3,6 | 1,5 | 5,0 · 3,6 · 2,7 | 1,5 · 1,4 · 1,8 |
| Ekran ilk açılış: bag | 7,9 | 6,4 | 7,9 · 13,2 · 4,5 | 6,4 · 2,9 · 11,5 |
| Ekran ilk açılış: diyarMap | 10,4 | 5,8 | 9,9 · 13,4 · 10,4 | 3,7 · 5,8 · 7,0 |
| Ekran ilk açılış: pazar | 10,8 | 5,4 | 10,8 · 5,3 · 13,5 | 5,4 · 5,7 · 4,8 |
| Ekran ilk açılış: clan | 7,7 | 5,6 | 6,4 · 7,7 · 12,1 | 2,2 · 6,5 · 5,6 |
| Ekran ilk açılış: meydan | 12,0 | 8,0 | 4,7 · 15,0 · 12,0 | 1,8 · 8,0 · 10,9 |
| Ekran önbellekli (2.) açılış: bag | 6,4 | 2,0 | 2,3 · 6,4 · 9,2 | 3,3 · 0,8 · 2,0 |
| Ekran önbellekli (2.) açılış: diyarMap | 17,7 | 3,5 | 2,9 · 17,7 · 21,4 | 3,5 · 3,2 · 6,8 |
| Ekran önbellekli (2.) açılış: pazar | 12,7 | 7,9 | 2,1 · 16,9 · 12,7 | 2,3 · 7,9 · 14,7 |
| Ekran önbellekli (2.) açılış: clan | 11,4 | 3,4 | 11,4 · 11,0 · 25,9 | 2,5 · 4,6 · 3,4 |
| Ekran önbellekli (2.) açılış: meydan | 12,0 | 4,7 | 12,0 · 10,7 · 28,7 | 1,3 · 4,7 · 7,4 |
| Açılış müziği isteği: "Oyuna gir"den | 1,4 | 0,8 | 1,4 · 3,2 · 1,0 | 0,7 · 0,8 · 1,0 |
| Aktarılan bayt (adım içinde başlayan istekler): ilk_ekran | 0,00 MB | 0,00 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): karakter | 0,00 MB | 0,00 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): baskent | 0,08 MB | 0,64 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): savas | 0,38 MB | 0,00 MB | | |
| Yük ortalaması (koşu başı, 1 dk) | 21.04 / 17.12 / 22.39 | 17.64 / 17.6 / 18.69 | | |
| Sayfa/konsol hatası | 0 / 0 / 0 | 0 / 0 / 0 | | |

### Sıkıştırmasız statik sunucu, soğuk

| soguk (3 tekrar medyanı, sn) | önce | sonra | önce tekil | sonra tekil |
|---|---|---|---|---|
| İlk etkileşimli ekran (gezinmeden) | 10,4 | 9,4 | 10,4 · 9,7 · 11,1 | 9,4 · 9,4 · 9,5 |
| Karakter seçimi: "Oyuna gir"den | 76,0 | 30,6 | 76,9 · 76,0 · 75,2 | 30,3 · 30,9 · 30,6 |
| Karakter seçimi: gezinmeden (toplam) | 86,3 | 40,1 | 87,4 · 85,9 · 86,3 | 39,7 · 40,4 · 40,1 |
| Başkent: karakter ekranında "Oyuna gir"den | 37,6 | 16,0 | 34,7 · 37,6 · 56,0 | 16,0 · 15,1 · 16,6 |
| Başkent: gezinmeden (toplam) | 124,0 | 56,2 | 122,9 · 124,0 · 142,8 | 56,2 · 56,1 · 57,2 |
| İlk savaş: VS ekranı | 79,7 | 22,5 | 60,8 · 79,8 · 79,7 | 22,4 · 22,5 · 24,4 |
| İlk savaş: "Başla" → savaş sahnesi | 14,3 | 8,9 | 14,3 · 10,1 · 19,4 | 8,8 · 9,2 · 8,9 |
| İlk savaş: toplam (VS + başlat) | 89,9 | 31,7 | 75,2 · 89,9 · 99,2 | 31,2 · 31,7 · 33,4 |
| Savaştan çekil → başkent | 7,9 | 2,3 | 5,5 · 16,4 · 7,9 | 2,3 · 1,4 · 8,3 |
| Ekran ilk açılış: bag | 40,8 | 27,3 | 40,8 · 46,7 · 37,4 | 27,3 · 27,7 · 25,7 |
| Ekran ilk açılış: diyarMap | 29,6 | 8,3 | 10,6 · 34,7 · 29,6 | 9,6 · 8,3 · 5,3 |
| Ekran ilk açılış: pazar | 13,9 | 6,4 | 9,6 · 18,1 · 13,9 | 6,4 · 9,6 · 5,4 |
| Ekran ilk açılış: clan | 24,9 | 5,0 | 24,9 · 35,1 · 23,5 | 5,0 · 5,0 · 3,1 |
| Ekran ilk açılış: meydan | 44,8 | 6,9 | 59,8 · 42,3 · 44,8 | 9,1 · 6,9 · 5,4 |
| Ekran önbellekli (2.) açılış: bag | 9,9 | 1,7 | 14,1 · 9,9 · 9,7 | 1,7 · 1,7 · 1,5 |
| Ekran önbellekli (2.) açılış: diyarMap | 19,1 | 2,6 | 19,1 · 10,4 · 27,9 | 2,6 · 3,2 · 1,5 |
| Ekran önbellekli (2.) açılış: pazar | 24,2 | 5,9 | 24,2 · 12,3 · 50,3 | 7,6 · 2,8 · 5,9 |
| Ekran önbellekli (2.) açılış: clan | 22,5 | 2,7 | 23,7 · 14,9 · 22,5 | 2,7 · 2,4 · 3,2 |
| Ekran önbellekli (2.) açılış: meydan | 16,7 | 3,7 | 22,5 · 15,1 · 16,7 | 3,6 · 3,7 · 5,1 |
| Açılış müziği isteği: "Oyuna gir"den | 24,4 | 0,6 | 24,3 · 25,2 · 24,4 | 0,6 · 0,7 · 0,6 |
| Aktarılan bayt (adım içinde başlayan istekler): ilk_ekran | 5,61 MB | 5,64 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): karakter | 10,28 MB | 3,06 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): baskent | 2,61 MB | 1,96 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): savas | 10,44 MB | 6,02 MB | | |
| Yük ortalaması (koşu başı, 1 dk) | 25.11 / 23.88 / 26.65 | 9.96 / 18.59 / 15.98 | | |
| Sayfa/konsol hatası | 0 / 0 / 0 | 0 / 0 / 0 | | |

### Masaüstü 1440×900, ağ ve işlemci kısıtsız (sıkıştırmalı sunucu), soğuk

| soguk (3 tekrar medyanı, sn) | önce | sonra | önce tekil | sonra tekil |
|---|---|---|---|---|
| İlk etkileşimli ekran (gezinmeden) | 3,6 | 3,4 | 3,4 · 5,0 · 3,6 | 3,4 · 3,4 · 3,3 |
| Karakter seçimi: "Oyuna gir"den | 22,1 | 5,4 | 9,0 · 28,5 · 22,1 | 8,0 · 3,9 · 5,4 |
| Karakter seçimi: gezinmeden (toplam) | 25,8 | 8,8 | 12,4 · 33,5 · 25,8 | 11,4 · 7,4 · 8,8 |
| Başkent: karakter ekranında "Oyuna gir"den | 13,1 | 5,8 | 7,5 · 17,2 · 13,1 | 5,8 · 6,2 · 3,0 |
| Başkent: gezinmeden (toplam) | 45,6 | 15,8 | 22,4 · 58,8 · 45,6 | 23,8 · 15,8 · 12,9 |
| İlk savaş: VS ekranı | 7,7 | 4,2 | 10,4 · 7,0 · 7,7 | 2,8 · 5,7 · 4,2 |
| İlk savaş: "Başla" → savaş sahnesi | 6,7 | 5,3 | 6,7 · 2,9 · 7,6 | 6,8 · 5,3 · 2,8 |
| İlk savaş: toplam (VS + başlat) | 15,3 | 9,6 | 17,1 · 9,8 · 15,3 | 9,6 · 11,0 · 7,0 |
| Savaştan çekil → başkent | 3,7 | 1,5 | 2,0 · 3,7 · 3,8 | 2,3 · 1,5 · 1,0 |
| Ekran ilk açılış: bag | 4,4 | 0,9 | 1,5 · 4,4 · 4,5 | 1,1 · 0,9 · 0,5 |
| Ekran ilk açılış: diyarMap | 4,2 | 1,6 | 2,9 · 4,9 · 4,2 | 1,6 · 2,1 · 1,2 |
| Ekran ilk açılış: pazar | 4,4 | 1,5 | 4,4 · 12,3 · 3,7 | 2,6 · 1,5 · 0,9 |
| Ekran ilk açılış: clan | 4,7 | 1,3 | 4,7 · 5,0 · 3,2 | 0,9 · 1,3 · 2,0 |
| Ekran ilk açılış: meydan | 11,8 | 2,7 | 6,0 · 14,6 · 11,8 | 2,7 · 5,6 · 2,3 |
| Ekran önbellekli (2.) açılış: bag | 2,5 | 0,6 | 3,2 · 2,0 · 2,5 | 0,9 · 0,4 · 0,6 |
| Ekran önbellekli (2.) açılış: diyarMap | 2,9 | 0,8 | 7,1 · 2,9 · 2,9 | 0,8 · 2,1 · 0,7 |
| Ekran önbellekli (2.) açılış: pazar | 3,7 | 1,2 | 2,8 · 6,3 · 3,7 | 1,2 · 2,9 · 0,8 |
| Ekran önbellekli (2.) açılış: clan | 6,1 | 1,0 | 3,5 · 6,1 · 6,4 | 2,4 · 0,8 · 1,0 |
| Ekran önbellekli (2.) açılış: meydan | 3,6 | 1,7 | 3,3 · 7,0 · 3,6 | 1,7 · 1,7 · 1,4 |
| Açılış müziği isteği: "Oyuna gir"den | 0,9 | 0,4 | 0,7 · 0,9 · 1,7 | 0,4 · 0,4 · 0,8 |
| Aktarılan bayt (adım içinde başlayan istekler): ilk_ekran | 3,31 MB | 3,10 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): karakter | 6,98 MB | 1,22 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): baskent | 0,77 MB | 1,56 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): savas | 10,05 MB | 3,26 MB | | |
| Yük ortalaması (koşu başı, 1 dk) | 14.08 / 19.83 / 28.13 | 16.78 / 13.95 / 14.03 | | |
| Sayfa/konsol hatası | 0 / 0 / 0 | 0 / 0 / 0 | | |

Sıcak:

| sicak (3 tekrar medyanı, sn) | önce | sonra | önce tekil | sonra tekil |
|---|---|---|---|---|
| İlk etkileşimli ekran (gezinmeden) | 3,5 | 3,2 | 3,3 · 3,9 · 3,5 | 3,5 · 3,2 · 3,2 |
| Karakter seçimi: "Oyuna gir"den | 10,2 | 5,1 | 10,2 · 2,1 · 13,5 | 7,0 · 5,1 · 4,2 |
| Karakter seçimi: gezinmeden (toplam) | 13,5 | 8,3 | 13,5 · 5,9 · 17,0 | 10,4 · 8,3 · 7,5 |
| Başkent: karakter ekranında "Oyuna gir"den | 10,4 | 5,5 | 8,6 · 16,5 · 10,4 | 5,1 · 5,5 · 6,5 |
| Başkent: gezinmeden (toplam) | 31,3 | 16,2 | 25,9 · 31,3 · 32,4 | 17,8 · 16,2 · 15,3 |
| İlk savaş: VS ekranı | 13,5 | 5,0 | 18,0 · 13,5 · 8,1 | 1,6 · 7,8 · 5,0 |
| İlk savaş: "Başla" → savaş sahnesi | 13,0 | 0,7 | 10,9 · 15,6 · 13,0 | 0,4 · 0,7 · 2,5 |
| İlk savaş: toplam (VS + başlat) | 28,9 | 7,5 | 28,9 · 29,1 · 21,0 | 2,0 · 8,5 · 7,5 |
| Savaştan çekil → başkent | 4,9 | 1,5 | 4,3 · 7,6 · 4,9 | 1,6 · 1,5 · 0,9 |
| Ekran ilk açılış: bag | 4,7 | 0,8 | 4,0 · 4,7 · 5,9 | 0,8 · 1,3 · 0,6 |
| Ekran ilk açılış: diyarMap | 6,6 | 2,3 | 6,6 · 8,1 · 5,4 | 2,3 · 1,6 · 2,7 |
| Ekran ilk açılış: pazar | 4,2 | 0,9 | 4,2 · 3,2 · 4,6 | 0,9 · 2,4 · 0,9 |
| Ekran ilk açılış: clan | 3,4 | 1,2 | 3,4 · 3,5 · 2,1 | 1,1 · 1,2 · 1,3 |
| Ekran ilk açılış: meydan | 2,6 | 0,9 | 2,8 · 2,6 · 2,2 | 1,8 · 0,9 · 0,9 |
| Ekran önbellekli (2.) açılış: bag | 3,4 | 0,3 | 1,7 · 6,2 · 3,4 | 0,3 · 1,7 · 0,2 |
| Ekran önbellekli (2.) açılış: diyarMap | 3,5 | 1,1 | 3,7 · 3,5 · 2,9 | 1,3 · 1,1 · 1,0 |
| Ekran önbellekli (2.) açılış: pazar | 4,9 | 1,9 | 3,7 · 7,3 · 4,9 | 1,9 · 3,0 · 1,4 |
| Ekran önbellekli (2.) açılış: clan | 7,0 | 1,2 | 4,0 · 7,0 · 12,6 | 1,2 · 1,3 · 1,2 |
| Ekran önbellekli (2.) açılış: meydan | 6,9 | 1,1 | 6,9 · 2,5 · 9,6 | 1,5 · 1,1 · 1,1 |
| Açılış müziği isteği: "Oyuna gir"den | 0,7 | 0,6 | 0,5 · 0,7 · 1,3 | 1,0 · 0,5 · 0,6 |
| Aktarılan bayt (adım içinde başlayan istekler): ilk_ekran | 0,00 MB | 0,00 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): karakter | 1,75 MB | 0,63 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): baskent | 0,00 MB | 0,00 MB | | |
| Aktarılan bayt (adım içinde başlayan istekler): savas | 0,57 MB | 0,52 MB | | |
| Yük ortalaması (koşu başı, 1 dk) | 16.87 / 23.93 / 24.77 | 14.66 / 15.5 / 12.86 | | |
| Sayfa/konsol hatası | 0 / 0 / 0 | 0 / 0 / 0 | | |

Okuma notları:
- Tekil değerler arasındaki büyük sıçramalar (ör. aynı ekranın 3 sn ile 27 sn arasında açılması) bu turun yük ortalamasından (17–30):
  2 çekirdekte işlemci sırası beklenirken CDP'nin 4× yavaşlatması üstüne biner. `dom` alanı (koşul doğru olma anı) ile `sure`
  arasındaki fark çoğunlukla ağ, `dom`'un kendisi büyükse işlemcidir (ör. sıcak başkentte aktarım ~0 iken `dom` 9–30 sn).
- Karakter adımının **bayt** kısmı önce 6,87 MB → sonra ~1,5 MB (sıkıştırılmış). Kalan süre: 2. aşama paketi + sayfa açılış görseli
  ile bant paylaşımı (§2.5) ve WebGL'li karakter sahnesinin ilk karesi (profil: tek uzun görev ~4 sn, `texSubImage2D`/gölgelendirici
  derleme; GPU'suz yazılım çizim).
- 1. tur karşılaştırması: o turun "başkent" anı yalnız HUD'un var olmasıydı; bu turun başkent tanımı görsellerin bitmesini de bekler.

## 2.4 Yapılanlar

**A. Karakter ekranı yalnız gösterdiğini bekler** (ölçüm: `tools/perf/kullanim_olc.js`, `kanit/performans2/kullanim_*.json`).
Yoklama, her ekranda gerçekten çizilen gömülü görselleri (`--kdg-*`, `--ddg-*` değişkenleri, blob boyutları) saydı: karakter oluşturma
ekranı 188 Kül ve Demir görselinden **1**'ini (toast), 130 ertelenen CSS görselinden **17**'sini, 36 karakter çiziminden **6**'sını
(1 tam boy + 5 yüz), 24 portreden **0**'ını kullanıyor; ama önce bunların hepsi (~3,1 MB + 0,58 MB) karakter ekranından önce bekleniyordu.
- `css/pk-karakter-*.css` (yeni, 102 KB br): yalnız `v33-karakter.css`'in ertelenen görselleri — karakter ekranından önce beklenir;
  `css/pk-gorsel-*.css` (geri kalanı, 492 KB br) karakter ekranından **sonra** arkada `fetch` + `<style>` ile iner; bir pencere/modal/savaş
  açılırsa hemen istenir.
- `js/karakter-onyukle.js`: hesap durumundan (boot) seçili karakterin tam boy çizimi, kartlardaki yüzler (oluşturmada varsayılan
  halk/cinsiyetin yüzleri) ve halkın sahne zemini hesaplanır, `Image` + `decode()` ile indirilip çözülür (zemin `crossOrigin` ile:
  THREE.TextureLoader aynı önbellek girdisini kullanır). Son gösterilenler `localStorage dd_kar_onyukle` ipucunda.
- **Sunucu seçimi ekranında boşta ön indirme**: 2. aşama inip oyuncu henüz basmadıysa `requestIdleCallback` ile karakter stili ve
  ipucundaki görseller istenir (ilk ekrandan sonra; ilk ekranın etkileşimini geciktirmez: ilk etkileşimli ekran tablolarda).

**B. base64 görsel modülleri → ikili dosyalar** (`tools/paket/paketle.mjs` "İkili görseller"; baytlar AYNEN, yeniden kodlama yok;
dizin `js/ikili-dizin.js` üretilir, pk-oyun'a girer; kaynak modüller depoda kalır, yayına girmez):

| Kaynak (base64 modül) | Yayında | Neden |
|---|---|---|
| `karakter-png-veri.js` (36 görsel, 1,3 MB) | `img/ik/kar/*.webp` tek tek | ekran 1 tam boy + birkaç yüz gösterir; `<img>` akışla çözülür |
| `portre-png.js` (24, 0,5 MB) | `img/ik/portre/*.webp` | eskiden 24'ü birden `atob` döngüsüyle blob'a çevriliyordu |
| `p24-ekran-png.js` (43, 1,7 MB) | `img/ik/p24/*.webp` | P24 kiti iki halkın kabuğunu + haritaları tek modülde taşıyordu |
| `gorsel-png.js` (241, 4,3 MB) | NPC/sahne/Mini Dizi `img/ik/gorsel/*.webp` (38); yetenek simgeleri aile paketleri `img/ik/gorsel-y-<aile>.bin` (14) | VS ve savaş yalnız kahramanın yeteneklerinin ailesini ister |
| `kd-png.js` (188, 1,4 MB) | `img/ik/kd-{ortak,ocak,sancak}.bin` | yalnız ortak + oynanan halk (html[data-faction] değişirse öbürü) |

`.bin` paketleri `fetch` → `ArrayBuffer` → Blob dilimi → `blob:` URL (base64 çözme ve dev `data:` dizesi yok). Arayüzler değişmedi
(`sprUrl/yuzUrl`, `p24Img/p24ImgSync`, `gorsel()/sahneUrl/npcYuz/skillIcon`, `kdGorsel`); adresler göreli, `new URL(…, document.baseURI)`.

**C. Halk paketlerinin bölünmesi** (aynı derleme; gövdeler aynen): `b2d-sancak/ocak.js` (3,1 MB: 8 kahraman + yaratıklar) →
`b2d-<halk>-y.js` + 8 × `b2d-<halk>-k-<sınıf>-<cinsiyet>.js`; `yaratik2d.paket(ad, anahtar)` yalnız sahadaki kahramanın parçasını
ister. `v51-hud21-png.js` → `v51-hud21-<halk>.js` (ortak + o halk; öbür halkın 0,24 MB'ı inmez).

**D. Sıra** (`js/yukleme-sira.js`): karakter ekranı (kritik) → **başkentin gerekleri** (karakter ekranı görselleri bitince boşta:
şehir paketi, HUD V2.1, şehir zemini, katman paketi, HUD portresi — `js/ekran-onyukle.js baskentOnYukle`) → ses kümesi (`sfx.ogg`, 0,6 MB),
Kül ve Demir, diğer ekran görselleri (yalnız ana iş parçacığı **gerçekten boşken**: sıcak açılışta önbellekten anında gelen büyük
ayrıştırmalar görünen ekranla yarışmasın) → **ilk savaş** (başkent "giyinince" — `html.h21` — ve görünen görselleri bitince boşta:
kahraman parçası + halkın yaratıkları, P26 savaş paketi/boyalı VFX, VS görselleri; `savasOnYukleBosta`). Bekleme başka ekrana
kaydırılmadı: her ekran yine yalnız kendi gerektiğini bekler; ön indirme yalnız önceki ekranda boşta kalan zamanı kullanır.

**E. Açılış müziği** (`js/ses-acilis.js`): `mus.intro` tanımı sfx.js'ten ayrıldı; main.js (1. aşama) `register` + `setLoops(['mus.intro'])`
yapar → müzik oyunun geri kalanını beklemeden **ilk dokunuşta** başlar (1. turdan önceki davranış); ui-ses.js yüklenince aynı döngüyü
ister (yeniden başlamaz). Ses dosyası, düzeyi, döngüsü aynı.

**F. Sürümlü önbellek**: yeni ikili dosyalar ve HUD parçaları `?v=<içerik karması>` ile istenir (`sunucu.mjs`: `immutable`, 1 yıl);
b2d parçaları hesaplanan aile (sürümsüz, `max-age=300` + ETag). Sıcak açılışlar tablolarda.

**G. Testler/araçlar**: `paket_taze.mjs` (img/ik ve b2d artıkları, `img/` `?v=` doğrulaması), `dosya_siniri.mjs` (b2d parçaları, ses-acilis),
`stil_esdeger.js` (pk-karakter de okunur), EN taraması kapsam dışı listesi (üretilmiş dizin, yeni konsol iletisi);
`tools/perf/akis_olc.js` (akış ölçümü), `kullanim_olc.js` (görsel kullanım yoklaması), `akis_ozet.mjs` (tablo, fiziksel sınır, kanıt küçültme).

## 2.5 Fiziksel sınır (tanımlı ağ: 200 000 B/sn, 150 ms)

Kritik bayt = adımın hazır anına dek BİTEN çizim/ses isteklerinin aktarılan baytı (medyan soğuk koşu, sıkıştırmalı;
`tools/perf/akis_ozet.mjs fiziksel`, `kanit/performans2/fiziksel_*.json`). Alt sınır = bayt / 200 000 B/sn + sıralı gidiş-dönüş × 150 ms.

| Adım (gezinmeden) | Önce: kritik bayt → alt sınır / ölçülen | Sonra: kritik bayt → alt sınır / ölçülen |
|---|---|---|
| İlk etkileşimli ekran | 0,69 MB → 3,9 / 5,4 sn | 0,69 MB → 3,9 / 4,8 sn |
| Karakter seçimi | 9,34 MB → 47,4 / 58,0 sn | **3,17 MB → 16,6 / 22,8 sn** |
| Başkent | 10,11 MB → 51,4 / 70,9 sn | 5,64 MB → 29,1 / 36,8 sn |
| İlk savaş sonu | 18,97 MB → 96,0 / 145,1 sn | 10,35 MB → 52,9 / 69,8 sn |

- **Karakter seçimi 5–10 sn ("Oyuna gir"den) bu ağda en hızlı kullanıcı için fiziksel olarak tutamaz**: ilk ekrandan (≈4,8 sn) sonra
  karakter ekranına gereken 2,48 MB'ın ana kalemleri sayfa açılış görseli `img/korant-acilis.jpg` (586 KB; kullanıcı kararıyla
  değiştirilmez, yükleme ekranında görünür), 2. aşama kodu `pk-oyun` (765 KB br) + statik veri modülleri (three 145 KB, şehir/arayüz
  verisi 245 KB), amblem/glif (188 KB), karakter stili (102 KB), çizim+yüz+zemin (~280 KB), açılış müziği akışı (95 KB) → ≈ 12 sn
  aktarım. Sunucu seçimi ekranında birkaç saniye duran oyuncuda ön indirme bu süreyi doğrudan kısaltır (ölçüme girmedi). Kalanı
  (ölçülen − alt sınır ≈ 6 sn) 4× yavaşlatılmış, GPU'suz WebGL'li karakter sahnesinin ilk karesi ve 2. aşamanın ayrıştırılmasıdır.
- **Başkent 12–20 sn (toplam)**: kritik bayt 5,64 MB → ≥ 29 sn; hedef için yol üzerindeki bayt ≤ ~3,5 MB olmalı. Başkent adımının kendisi
  1,63 MB (şehir paketi, HUD V2.1 halk dosyası ~0,56 MB br, şehir zemini, katman paketi) + ~10 sn işlemci (HUD/sahne kurulumu, `dom`).
- **İlk savaş +≤5 sn**: VS + başlat için en az ~2,2 MB (P26 savaş paketi 0,9 MB — boyalı VFX her savaşta kullanılır; kahraman parçası
  0,31 MB; yaratıklar 0,24 MB; VS/savaş görselleri) → ≥ 11 sn. Başkentte boşta ön indirme (yapıldı) ile bekleyen oyuncuda kısalır.
- **Sıkıştırmasız** sunumda aynı baytlar ~1,3–1,4× (base64 → ikili ile görsellerde fark kapandı; metin/JS sıkıştırılmadığı için
  `pk-stil` 0,98 MB ve `pk-oyun` 2,26 MB baskın).

## 2.6 Dosya sınırı ve Artifact uyumu

- **511 sınırının kaynağı**: Claude Artifact yayını (CLAUDE.md "Yayın": bir sürümde ≤ 511 dosya, aşınca 422; tek gönderimde ≤ 255).
  `sunucu.mjs` ve düz statik sunumda sınır yok. Aynı yayın kümesi Artifact'e de gittiği için `dosya_siniri.mjs` her koşuda uygular.
- Sayım **445/511** (önce 274): +141 `.webp` + 17 `.bin` (`img/ik/`), +1 `pk-karakter`, +18 b2d parçası, +2 HUD halk dosyası; −8 kaynak
  (5 base64 görsel modülü, 2 halk paketi, HUD kaynağı yayına girmez → `kaynak_yalniz`). 66 boş yer kaldı. Daha az dosya için: kd/yetenek
  aileleri tek pakette birleştirilebilir (ön indirme kazancı azalır) — yapılmadı.
- **Artifact uyumu (sandbox'lı iframe, göreli yol, servis çalışanı yok, localStorage hata fırlatabilir)**: yeni yükleme düzeninin bütün
  adresleri göreli (`img/ik/…`, `css/pk-*`, `js/b2d-*`; `fetch(göreli)`, `new URL(göreli, document.baseURI)`); servis çalışanına ve
  kök yoluna ("/…") bağımlılık yok; `localStorage` (ipucu) `try` içinde; `requestIdleCallback` yoksa `setTimeout`. Tarama: oyunun
  kendi kodunda mutlak kök yolu bulunmadı (test/araçların `import('/js/…')` dış yüzleri yalnız geliştirme içindir, 1. turdaki gibi).

## 2.7 Yapılamayanlar / sınırlar

- **Gerçek telefonda yapılmadı.** Hepsi başsız Chromium emülasyonu; GPU yok (WebGL yazılımla), 2 çekirdek paylaşımlı. Bu turda yük
  ortalaması 15–30 idi (1. turda 8–12): tekil koşular arasında 2–10× fark var; medyanlar ve tekiller birlikte verildi. "Sonra"
  sıkıştırmalı ölçüm yük 15,6–17,6'da, "önce" 18,1–22,2'de alındı (sonra biraz daha az yüklü). Sıkıştırmasız: önce 23,9–26,7, sonra 10,0–18,6 (sonra belirgin daha az yüklü — işlemci payı olan
  adımlarda "sonra" lehine sapma olabilir; bayt azalması ise yükten bağımsız: karakter adımı 10,28 → 3,06 MB).
- **Hedefler**: ilk ekran, açılış müziği ve önbellekli geçişlerin üçü tutuyor; karakter seçimi, başkent toplamı ve ilk savaş bu ağda
  en hızlı kullanıcı için tutmuyor (fiziksel sınır §2.5). Önbellekli klan (5,0 sn) ve Meydan (3,9 sn) geçişleri işlemci sınırlı
  (`dom` ≈ süre; aktarım ~0).
- **Çanta ilk açılışı 23,5 sn**: eşya simgesi paketleri `esya-png-veri.js` (0,49 MB) + `esya2.js` hâlâ tek base64 modül; bölünmedi
  (eşya simgeleri çok sayıda sync çağrıyla kullanılıyor; zaman yetmedi). Aynı şekilde `hikaye-png.js` (1,1 MB, fragman/harita),
  `p26-orman-png.js`, `p23-*`, `esya*`, `b2d-y1…y4/yb/o*`, `p34-katman-png.js` dönüştürülmedi.
- **P26 savaş paketi** (1,2 MB ham; boyalı VFX 4 görsel 250 KB + iki bölge boss'u + T3) bölünmedi: VFX her savaşta gerekiyor; bölmek
  arayüz değişikliği ister. İlk denemede her savaşta yüklenmesini kaldırmak VFX'i ilk vuruşlarda düşüreceği için geri alındı.
- **2. aşama kodu** (pk-oyun, 765 KB br) ekran başına bölünmedi (1. turdaki gerekçe geçerli); `ikili-dizin.js` (~18 KB br) pakete eklendi.
- **Sıkıştırmasız ve masaüstü "sonra" ölçümleri** ortamın yeniden başlamasıyla bir kez yarıda kaldı ve yeniden alındı; masaüstü
  "sonra" tablosu §2.3'te (3 soğuk + 3 sıcak).
- Sunucu kipinin `/api/…` uçları mutlak yoldur (yalnız kendi sunucumuzda; Artifact yerel kipte çalışır) — bu turda değiştirilmedi.
- Servis çalışanı stratejisi değiştirilmedi (ölçümler engelliyken).

## 2.8 Test sonuçları

Son tam koşu: `NODE_PATH=/opt/npm-tools/node_modules PORT=8841 SPORT=8941 STIL_PORT=8942 bash test/calistir.sh tarayici` (`d4954cb`+; oyun
kodu `1a0148a` ile aynı; yük 11–12) → **40 adımın 39'u GEÇTİ** (`kanit/performans2/calistir_tarayici_ozet.txt`):
sözdizimi, göreli importlar, **dosya sınırı 445/511** + başvurular (eksik 0), **paket tazeliği**, A01/V22–V36 kabul, **V11 PvP**, P35, R5,
birim, içerik, **EN kaynak taraması**, replay 1024/1024, sunucu otoriteli savaş, güvenlik, sunucu + PostgreSQL, **stil eşdeğerliği**
(kaynak ↔ pk-stil + pk-karakter + pk-gorsel), **duman sancak**, ses+yaratık sancak/ocak, kayıt kurtarma/göç/sekme, **sunucu kipi**
(kayıt → PvE → Meydan, port 8941), ses grafiği, ses döngüsü. Tek KALAN: **duman ocak** — konsol/sayfa hatası 0, başkent açıldı, yalnız
1-1 savaşı 50 sn içinde bitmedi (1. turda da görülen yük kaynaklı ölçüt); aynı test hemen ardından tek başına koşuldu: **GEÇTİ** (hata 0,
savaş zaferle bitti, 5,97 MB / 168 istek kısıtsız).
- Bu turda düzeltilen test sorunları: `stil_esdeger.js` (pk-karakter'i de okur), `duman.js` / `v51_ses_yaratik.js` (açılış müziği artık
  ilk dokunuşta başladığı için müzik değişiminde akışın `ERR_ABORTED` ile kesilmesi hata sayılmaz — yalnız `audio/` ve yalnız bu hata),
  EN kapsam dışı (üretilmiş `ikili-dizin.js`, yeni konsol iletisi).
- Önceki (yük 20–30) tam koşuda V11 PvP zaman aşımı ve duman/ses+yaratık "savaş 50 sn'de bitmedi" kalmıştı; yük düşünce geçtiler.
- İki halk: duman, ses+yaratık ve kullanım yoklaması (`kullanim_olc.js`) sancak ve ocak için; yerel kip (bütün tarayıcı testleri) ve
  sunucu kipi (`sunucu_kip.js`) çalışıyor. Ölçüm koşularında konsol/sayfa hatası 0 (tablolar).

## 2.9 Yeniden üretim

```bash
NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs            # paketler + ikili görseller + bölmeler
node test/statik/paket_taze.mjs oyun-son && node test/statik/dosya_siniri.mjs oyun-son
node tools/paket/yayin.mjs kopya /tmp/yayin && python3 -m http.server 8851 -d /tmp/yayin &
(cd sunucu && DD_YEREL=1 DD_BOTS=0 DD_FILE=/tmp/olc.json PORT=8853 node sunucu.mjs &)
NODE_PATH=/opt/npm-tools/node_modules node tools/perf/akis_olc.js http://localhost:8853/ sik.json 3            # soğuk + sıcak
SICAK=0 NODE_PATH=/opt/npm-tools/node_modules node tools/perf/akis_olc.js http://localhost:8851/ statik.json 3
AG=yok CPU=1 VW=1440x900 NODE_PATH=/opt/npm-tools/node_modules node tools/perf/akis_olc.js http://localhost:8853/ masaustu.json 3
node tools/perf/akis_ozet.mjs tablo once_sik.json sik.json soguk ; node tools/perf/akis_ozet.mjs fiziksel sik.json soguk
NODE_PATH=/opt/npm-tools/node_modules node tools/perf/kullanim_olc.js http://localhost:8851/ sancak kullanim.json
```

## 2.10 10.12.2026 ek — gereksiz başlangıç yükü (ses ön denetimi B13)

Ölçüm: paketsiz `kaynak.html`, 880×406, Elentha, açılıştan başkent + 30 sn'ye kadar inen her istek (Playwright yanıt gövdesi baytı, sıkıştırmasız). "Önce" = `eddcef8` ağacı, "sonra" = çalışma ağacı. Aşama sınırları betik beklemelerine bağlıdır (açılış ≈6,8 sn, oluşturma ≈8,1 sn, başkent ≈25 sn); aşamalar arası kayma olabileceğinden karşılaştırmada **açılış** ve **toplam** esas alınır.

| | İstek | Açılış (bayt) | Toplam (bayt) |
|---|---|---|---|
| önce (`eddcef8`) | 351 | 10 824 250 | 28 425 289 |
| HUD düzeltmesi sonrası (ara) | 341 | 10 843 220 | 27 272 757 |
| sonra (bu ek) | 341 | 10 463 970 | 26 893 507 |

- **HUD V2.1 yedeği:** `v51-hud21-<halk>.js` (749 403 B) artık yalnız HUD v11 kapalıyken (`?k11=0`) ya da yüklenemezse iner; giyinik bekleyicisi `.k11 || .h21` (önce v11 açıkken 20 sn bekliyordu). Etkin HUD paketi önden iner; ilk savaş ön yüklemesi hud11'den ilk b2d isteğine 23,9 sn → 4,4 sn.
- **`js/p23-acilis-png.js`:** 493 950 → 164 531 B (gzip 373 704 → 124 554). Yalnız okunan `logo` ve `btn` kalır; okunmayan `bg`, `panel`, `row`, `row2` (eski sunucu listesi) üretici süzgeciyle çıkarıldı (`tools/dosya/veri_birlestir.mjs SUNUCU_KULLANILAN`). Kalan baytlar özgünle aynı.
- **`img/p35/v15-giris.bin`:** 330 440 → 286 690 B. Yayında çizilmeyen metinsiz sunucu paneli atlanır (`tools/p35/v15_paketle.mjs YAYIN_DISI`); diğer 8 V15 paketi ve dizini bayt bayt aynı.
- **Ölü CSS:** hiçbir kodun üretmediği sunucu listesi sınıfları (`.ld-srv`, `.sv-*`) ve kullanılmayan `@keyframes p27Kure` 7 stil dosyasından çıkarıldı (≈8 KB ham). Açılış ekranı önce/sonra ekran görüntüsü piksel piksel aynı (880×406).
- Dosya sayısı değişmedi (dosya eklenmedi/silinmedi).
- **Bilinçli bırakılanlar:** `three.module.min.js` + `addons.js` (918 571 B, gzip 217 381) açılışta iner; savaş çizimi (`Birim2D` three düzlemi; `world.js`, `combat.js`, `engine3d` statik bağlı) bunlara dayanır, ölü yük değildir ve tembelleştirme yapısal değişiklik ister. `css/v51-hud21.css` (23 379 B, gzip 5 250) tüm kuralları `html.h21` kapsamlıdır, yedek HUD için kalır.
- Paketli yayın (`index.html`, `pk-*`) bu ekte yeniden üretilmedi; ölçüm paketsizdir. B4 resmî ölçümü (sıkıştırmalı soğuk 25,26 sn / sıcak 6,93 sn) bu ekle yenilenmedi.
