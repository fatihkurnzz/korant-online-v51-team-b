# Mobil açılış performansı — dal `f3/e_perf` (2026-12-01)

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

