# Korant Online — Unity'ye Geçiş ve 3B Savaş Rehberi

12 Aralık 2026 · Canlı sürüm (Claude Doc): https://claude.ai/artifact/6bEyTU3GrmNYy9yP6HqSuo

## Özet ve kapsam

Korant Online, Unity 6 LTS ve URP ile yeniden kurulur. Yalnız savaş sahnesi ve envanterdeki karakter önizlemesi 3B olur; diğer her ekran bugünkü 2B arayüzün birebir kopyasıdır. Oyun mantığı yeniden yazılmaz: savaş motoru ve paylaşılan kurallar JS'de kalır, sunucu otoriter kalır.

| Alan | Bugün (web) | Unity'de |
| --- | --- | --- |
| Savaş sahnesi | 2B görseller ve şerit efektler | 3B karakterler, animasyon, parçacık efektleri, sinematik kamera |
| Envanterdeki karakter | 2B görsel | 3B önizleme; parmakla sağa-sola döndürülür |
| Diğer tüm ekranlar (şehir, menüler, çanta, yetenek ağacı, klan, kervan, mağaza) | HTML/CSS | uGUI ile 2B, görünüm birebir aynı |
| Oyun mantığı | oyun-son/shared/\*.js | Aynı JS dosyaları; istemcide Jint ile, sunucuda Node ile çalışır |
| Sunucu | Node | Değişmez; yalnız Unity istemcisi için protokol katmanı eklenir |

### Kabul ölçütleri

1. **Arayüz eşdeğerliği:** Her Unity ekranı, web sürümünün referans ekran görüntüsüyle aynı cihaz ölçülerinde karşılaştırılır. Mevcut B3 ölçüm düzeni (ekran başına puan, ≥ 85 eşiği, zorunlu ret yok) aynen kabul kapısıdır.
2. **Savaş sonucu eşdeğerliği:** Aynı kurulum, tohum ve hamlelerle Unity, Node ile bayt bayt aynı olay akışını üretir. Bu, unity/tools/MotorTest ile her derlemede otomatik doğrulanır.
3. **Performans (hedef):** Orta segment Android'de savaş 60 fps, alt sınır 30 fps; menüler 60 fps; soğuk açılış 5 saniyenin altında.
4. **Mağaza:** Android AAB ve iOS sürümü; ilk indirme 150 MB'ın altında, kalan içerik oyun içinden indirilir.

### Kapsam dışı

- Yeni oyun özellikleri, denge değişiklikleri ve sunucunun yeniden yazılması.
- Savaş ve envanter dışındaki 2B karakter görselleri (portreler, sohbet ve seçim ekranları) 2B kalır; bunların 3B'ye geçmesi ayrı karardır.

## Mevcut sistemin envanteri

Geçişin büyüklüğünü belirleyen rakamlar aşağıda. Hepsi team-b/batu-devam dalının bugünkü halinden sayıldı.

### Kod ve ekranlar

| Bölüm | Bugün | Unity karşılığı |
| --- | --- | --- |
| Ekran kodu | 56 ui-\*.js dosyası, yaklaşık 10.400 satır; HTML metni innerHTML ile basılıyor, çatı (framework) yok | uGUI prefab ve ekran sınıfları |
| Pencere ve modallar | ui-core.js içinde openWin(cfg) 44 yerde, showModal(html) 67 yerde; yaklaşık 67 farklı pencere başlığı | Tek bir pencere ve modal yöneticisi |
| Tıklama eylemleri | data-a özniteliği ile ACT nesnesine giden yaklaşık 476 işleyici | Komut tablosu: aynı adlarla C# eylemleri |
| Ekran kataloğu | P35 seti: 108 ekran (53 Elentha, 53 Kragmir, 2 ortak), 6 kategori | Kabul listesi bu 108 ekrandır |
| Oyun kuralları | shared/: 79 dosya, yaklaşık 14.400 satır | Jint ile aynen çalışır; yeniden yazılmaz |
| İstemci kodu | oyun-son/js: 115 kod dosyası, yaklaşık 29.800 satır; ayrıca 85 üretilmiş veri dosyası | Ekranlar C#'a, veriler varlık paketlerine |
| Sunucu | sunucu/: Node, yaklaşık 415 satır; tek bağımlılık pg | Değişmez |
| Testler | 197 betik; 8'i node:test, 16'sı Playwright; CI yok | Unity Test Framework ve GameCI eklenir |

### Stil (CSS)

58 kaynak CSS dosyası, 3,4 MB. Unity'de doğrudan karşılığı olmayan özellikler çok yoğun kullanılıyor; UI bölümündeki çeviri tablosu bunlara göre hazırlandı.

| Özellik | Kullanım sayısı |
| --- | --- |
| Doğrusal / dairesel / konik gradyan | 935 / 331 / 15 |
| box-shadow | 1.040 |
| text-shadow | 435 |
| filter (309 drop-shadow, 298 renk filtresi) | 690 |
| clip-path | 92 |
| mask-image | 258 |
| border-image (9-slice) | 516 |
| backdrop-filter / blur | 11 / 16 |
| mix-blend-mode | 21 |
| @keyframes / animation / transition | 176 / 372 / 106 |
| flex / grid | 740 / 441 |
| CSS değişkeni kullanımı | yaklaşık 4.400 |
| calc() | 1.733 |
| @media / container query | 263 / 25 |

### Yerleşim

- Oyun yalnız yatay. Sabit bir tasarım tuvali yok: orient.js gerçek ekrandan mantıksal boyutu hesaplıyor ve ölçeği yüksekliğe bağlıyor (--s = min(yükseklik / 1080, 1)).
- Kırılım sınıfları: .short (yükseklik ≤ 480), .narrow (genişlik < 760), .tiny.
- Dikey tutulan telefonda sayfa CSS ile 90° döndürülüyor. Unity'de bunun yerine yön yatay kilitlenir.
- Çentik ve oval köşe boşlukları env(safe-area-…) ile 23 yerde hesaba katılıyor.
- Kontrol boyutları: ana 880×406 (yaklaşık 20:9), küçük ekran 667×375. Tam ekran görseller 2340×1080; P35 referansları 1536×864.
- En küçük dokunma alanı 44×44.

### Yazı tipleri

15 woff2 dosyası (228 KB):

- Cinzel 700 ve 900: başlıklar.
- "Inter" adıyla tanımlı ama aslında Source Serif 4 olan gövde yazısı: 400, 600, 800.
- "K11 Sans" adıyla Roboto 500: savaş arayüzü.

Türkçe harfler latin ve latin-ext alt kümelerine bölünmüş. İkon fontu yok; ikonlar satır içi SVG (icons.js, svg-veri.js) ve webp.

### Görseller

| Kaynak | Boyut | Not |
| --- | --- | --- |
| img/ | 33 MB | 229 webp, 35 .bin paketi, 15 png |
| JS içine gömülü base64 webp | yaklaşık 61 MB, 2.857 görsel, 69 dosya | En büyüğü b2d-\*.js: 29 MB savaş pozları |
| .bin paketleri | img/p35'te 21, img/ik'da 17, img/v51k'da 1 | Art arda eklenmiş webp; dizin \[anahtar, konum, uzunluk\] |
| Efekt şeritleri | fx-savas.bin | 256×256 kare, şerit başına 8 kare |
| 3B modeller | models/: 6,5 MB glTF | Bugün portre ve 45° adımlı karakter görüntüsü üretmek için |
| Tasarım kaynakları | \_tasarim/: 21 MB | Oyuna girmiyor ama Unity içe aktarımı için asıl kaynak |

9-slice ölçüleri hazır: \_tasarim/p35-v16/KORANT\_V16\_DOKUZ\_DILIM\_OLCULERI.json (18 panel). Varlık listeleri: VARLIK\_KUTUPHANESI\_88\_V13.csv ve V16\_MANIFEST.csv.

### Ses

- 91 dosya, 48 MB: 18 müzik parçası (Opus .ogg, mp3/m4a yedekli) ve ortam sesleri.
- Efekt ve NPC sesleri tek dosyada toplanmış "ses sprite" olarak duruyor; bölümler ses-v51-harita.js'te (84 kayıt).
- audio.js (683 satır) WebAudio ile ui, savaş ve ortam kanallarını, kompresörü ve yankıyı kuruyor; bazı kısa sesler kodla sentezleniyor. Unity'de bunlar Audio Mixer grupları ve önceden kaydedilmiş klipler olur.

### Bugünkü 3B

- three.js r160. Savaş sahnesi (combat.js, 926 satır) battle.js olaylarını oynatıyor. Birimler 3B model değil, 7 pozlu 2B boyalı kartlar (bekleme, hazırlık, vuruş, büyü, vurulma, düşüş, zafer).
- Karakter seçme ve yaratma ekranı (karakter-sahne.js) küçük bir 3B diorama.
- Şehir merkezi (hub2d.js) 2B.

Unity'de savaş ve envanter önizlemesi gerçek 3B olur. Diğer her şey 2B kalır.

### Ağ ve sunucu

- Yalnız HTTP + JSON POST; WebSocket yok. Uçlar: /api/auth/\*, /api/me, /api/char, /api/act, /api/nufus. Ödeme uçları kapalı.
- Tamamen sunucu yetkili: her eylem shared/world.js içindeki yaklaşık 115 işleyiciden geçer. Savaşlar sunucuda tohum ve hamle listesiyle yeniden oynatılarak doğrulanır.
- "Gerçek zamanlı" özellikler yoklamayla çalışıyor: sohbet 3,5–5 saniyede bir, ortak savaş 800 ms'de bir, Canlı Meydan 15 saniyelik turlarla.
- Yayındaki index.html yerel kipte (DD\_LOCAL = true): kurallar tarayıcıda çalışıyor, kayıt localStorage'da, dünya botlarla dolduruluyor.

### Dil

Kaynak dil Türkçe; metinler kodun içinde Türkçe yazılı. İngilizce sözlükler Türkçe metni anahtar olarak kullanıyor: arayüz için yaklaşık 5.300, içerik için 2.480 kayıt. Çalışma anında t() ve tr(), {n} parametreleri ve tekil|çoğul biçimleri var.

### Platform

- Capacitor yalnız çalışma anı kontrolü olarak geçiyor; depoda Capacitor projesi yok. Uygulama içi satın alma için @capgo/native-purchases düşünülmüş; ödemeler kapalı. Reklam SDK'sı yok.
- Paketleme: tools/paket/paketle.mjs (esbuild) ve tools/yapit/uret.mjs. Yayın seti 501 dosya, 138 MB.

## Hedef mimari

Unity istemcisi oyun kurallarını kendisi yazmaz: savaş motoru ve ekranlarda gösterilen hesaplanmış değerler, Jint içinde çalışan shared/ kopyasından gelir; kalıcı sonuçlar sunucudan gelir. Sunucu aynı dosyaları Node ile doğrudan çalıştırır.

```mermaid
flowchart LR
  subgraph U["Unity istemcisi (iOS, Android)"]
    UI["2B arayüz (uGUI)<br/>bugünkü ekranların birebir kopyası"]
    SV["3B savaş sahnesi<br/>URP, Cinemachine, efektler"]
    ON["Envanter önizlemesi<br/>RenderTexture, döndürme"]
    JI["Jint: ortak kurallar<br/>battle.js, world.js, calc.js"]
    AG["Ağ katmanı<br/>UnityWebRequest, JSON"]
    JI -- olay akışı --> SV
  end
  CDN["CDN<br/>Addressables içerikleri"] -- içerik --> UI
  AG <-- "HTTP + JSON" --> SRV["Node sunucu<br/>sunucu.mjs, /api/act"]
  SRV <--> DB[("PostgreSQL")]
  SH["oyun-son/shared/*.js<br/>tek kural kaynağı"] -- "kopya (js_esitle.mjs)" --> JI
  SH -- doğrudan --> SRV
```

Kurallar değişince tek yer (oyun-son/shared) değişir; Unity kopyası js\_esitle.mjs ile yenilenir ve MotorTest eşdeğerliği doğrular.

### Katmanlar

| Katman | Teknoloji | Sorumluluk |
| --- | --- | --- |
| 2B arayüz | uGUI + TextMeshPro | Bütün ekranlar, ekran yöneticisi, geçişler, savaş arayüzü |
| 3B savaş | URP, Animator, Particle System, Cinemachine | Motorun olay akışını oynatmak |
| Envanter önizlemesi | RenderTexture + ayrı kamera | Döndürülebilir karakter |
| Kural köprüsü | Jint 4 + shared/\*.js | Savaş motoru; ekranlardaki hesaplanmış değerler (yalnız gösterim için) |
| Ağ | UnityWebRequest + Newtonsoft JSON | /api uçları, oturum, yeniden deneme |

### Jint köprüsü: kesitte kanıtlananlar

- unity/KorantKesit'te battle.js ve içe aktardığı 11 modül Jint'te çalışıyor. MotorTest, örnek kayıtta ve 41 farklı tohumlu otomatik savaşta her olayın Node ile bayt bayt aynı olduğunu doğruladı.
- Masaüstü ölçümleri: ilk motor oluşturma yaklaşık 0,5 saniye, hamle ortalama 1 ms, en kötü yaklaşık 100 ms. Bu yüzden motor arka plan iş parçacığında çalışır.
- Math.exp ve Math.log, V8'in kodundan kopyalandı; .NET'in son bit farkı birebir aynılığı bozmasın diye. Motor strict kipte, eval kapalı ve .NET tiplerine erişimi yok.
- Kapsam genişletilirken world.js ve arayüzün kullandığı shared/ fonksiyonları aynı köprüye eklenir. js\_esitle.mjs içe aktarma zincirini kendisi hesaplar.
- Açık risk: Telefonda IL2CPP ile ondalık hesapların Node ile aynı kaldığı bir kez cihazda doğrulanmalı. Performans ileride yetmezse motor C#'a taşınabilir; MotorTest o zaman doğrulama aracı olur.

## Motor ve proje ayarları standartları

Proje Unity 6 LTS, URP, Linear renk uzayı, IL2CPP ve yalnız ARM64 ile kurulur. Bu ayarlar ilk gün sabitlenir; sonradan değiştirmek bütün sahneleri, malzemeleri ve ölçümleri etkiler. Mevcut kesit (unity/KorantKesit) hızlı deneme için Built-in RP ile yazıldı; üretim projesine taşınırken URP'ye geçer.

| Ayar | Standart | Neden |
| --- | --- | --- |
| Unity sürümü | Unity 6'nın güncel LTS sürümü; ekip tek bir yama sürümüne sabitlenir (ProjectVersion.txt depoda) | Farklı yama sürümleri sahne ve paket dosyalarını sürekli yeniden yazar |
| Render pipeline | URP (Universal Render Pipeline). Built-in RP ve HDRP kullanılmaz | Mobil için tasarlanmış tek güncel hat; Built-in kullanımdan kaldırılma yolunda |
| URP kalite kademeleri | Düşük / Orta / Yüksek için üç ayrı URP Asset; ilk açılışta cihaz kademesi seçilir, oyuncu ayarlardan değiştirebilir | Aynı sahne zayıf ve güçlü cihazda farklı maliyetle çalışır |
| URP temel ayarları | SRP Batcher açık; HDR yalnız Yüksek kademede; MSAA 2x (Düşük: kapalı); tek yönlü ışık gölgesi, 1 kademe, kısa mesafe; ek ışık sayısı nesne başına en çok 2 | Savaş arenası küçük; gölge ve ek ışık mobilde en pahalı kalemler |
| Render ölçeği | 3B kamera için URP renderScale 0.75–1.0 (kademeye göre); arayüz her zaman tam çözünürlükte | 3B ucuzlar, arayüz keskin kalır; UI eşdeğerliği bozulmaz |
| Son işlemler | Bloom (mobil kalite), renk düzeltme LUT, vinyet. SSAO, alan derinliği ve hareket bulanıklığı yalnız Yüksek kademede ve yalnız sinematik anlarda | Raid tarzı parlak efektler bloom ile gelir; geri kalanı ısı ve pil yer |
| Renk uzayı | Linear | Doğru ışık ve PBR malzemeler; Unity 6 varsayılanı |
| Grafik API | Android: Vulkan, yedek OpenGL ES 3; iOS: Metal | Vulkan'da sorun çıkan cihazlar için yedek gerekir |
| Betik altyapısı | IL2CPP, yalnız ARM64; Mono yalnız editörde | Google Play 64 bit şartı; performans |
| Kod kırpma | Managed Stripping "Low" veya "Medium" + link.xml (Jint, Acornima, Korant.Motor korunur) | Jint yansıma kullanır; kırpma onu sessizce bozar |
| Kare hızı | Application.targetFrameRate = 60 (açılışta, kademeye göre 30 veya 60) | Unity mobilde varsayılan olarak 30 fps'e kilitler; en sık unutulan ayar |
| Çöp toplayıcı | Incremental GC açık | Tek seferlik uzun takılmaları böler |
| Ekran yönü | Yalnız yatay (Landscape Left ve Right, ikisi arasında otomatik dönüş) | Bugünkü oyun yalnız yatay |
| Güvenli alan | "Render outside safe area" açık; çentik ve yuvarlak köşe payı arayüzde Screen.safeArea ile verilir | Arka plan tam ekran, düğmeler çentiğin altında kalmaz |
| Girdi | Input System paketi + EnhancedTouch; arayüz InputSystemUIInputModule ile | Unity 6 standardı; eski Input Manager kullanılmaz |
| Android | GameActivity giriş noktası; Optimized Frame Pacing açık; targetSdk Google Play'in güncel yıllık şartına göre; minSdk 24 | Mağaza kabulü ve takılmasız kare dağılımı |
| iOS | Metal, ARM64, minimum iOS sürümü proje başında karara bağlanır; derleme Mac + Xcode ile | Apple şartı |
| Isı ve performans | Adaptive Performance paketi (Android); ısınınca kademe ve render ölçeği otomatik düşer | Uzun oturumda yavaşlama ve ısınma |
| Fizik | Yalnız ışın atma (dokunma ile hedef seçimi) kullanılır; Physics.simulationMode = Script | Kullanılmayan fizik adımı boşa CPU yer |
| Ses | Müzik: Vorbis, Streaming; kısa efektler: ADPCM, Decompress On Load; arka planda yükleme açık | Bellek ve açılış süresi |
| Sürüm kontrolü | Git + Git LFS (doku, model, ses, video); Asset Serialization: Force Text; Visible Meta Files; UnityYAMLMerge ile birleştirme | Sahne ve prefab çakışmalarını çözülebilir tutar |

## UI'ın bozulmadan taşınması

Kural: Unity'deki her ekran, web sürümündeki karşılığıyla aynı boyutta ekran görüntüsü alınıp üst üste konduğunda aynı görünmeli. Ölçüt, B3'te kullanılan puanlamanın aynısıdır. Tasarım yeniden yorumlanmaz; tasarım sorunu görülürse ayrı bir iş olarak açılır.

### Teknoloji seçimi: uGUI + TextMeshPro

- uGUI seçilir, UI Toolkit seçilmez. Gerekçe: ekranlarda özel shader'lar (gradyan, gri ton, parlama), maske ve parçacık ile karışan efektler yoğun. uGUI'de bunlar olgun ve mobilde performansı iyi bilinen yöntemlerle yapılır.
- UI Toolkit'in USS dili CSS'e benzese de tarayıcı CSS'inin çoğunu (gradyan, gölge, filtre, clip-path, blend) desteklemez. Benzerlik geçişi kolaylaştırmaz.
- HTML/CSS'i otomatik dönüştüren bir araç kullanılmaz. Sonuç yaklaşık olur ve sonradan düzeltmek, baştan doğru kurmaktan pahalıya gelir.

### Tuval ve ölçek

| Ayar | Değer | Neden |
| --- | --- | --- |
| Canvas Scaler | Scale With Screen Size | Tüm cihazlarda aynı oran |
| Reference Resolution | 1760 × 812 | Web'in ana kontrol boyutu 880 × 406'nın iki katı: CSS'teki 1 px = Unity'de 2 birim |
| Screen Match Mode | Match Width Or Height, Match = 1 (yükseklik) | Web ölçeği zaten yüksekliğe bağlı; geniş ekranda yanlara alan açılır |
| Render Mode | Screen Space – Camera (3B sahnenin üstünde), menülerde Overlay | Savaş arayüzü 3B kamerayla birlikte çizilir |
| Pixel Perfect | Kapalı | Açıkken her harekette pahalı yeniden hesap yapar |
| Yön | Yalnız yatay sol ve yatay sağ | Web'deki 90° döndürme hilesi Unity'de gerekmez |

- Güvenli alan: bir SafeArea bileşeni Screen.safeArea'yı okuyup içerik kökünün kenarlarını ayarlar. Arka plan görselleri tam ekran kalır, düğme ve metinler güvenli alanın içinde durur. Web'deki 23 env(safe-area-…) kullanımı bu bileşenle karşılanır.
- Kırılımlar: .narrow ve .tiny gibi sınıfların karşılığı bir Yerleşim Profili bileşenidir. Tuvalin gerçek en-boy oranına bakar ve ekranın dar veya geniş prefab varyantını açar. 4:3 tabletler dar profile düşer.
- Dokunma alanı: web'deki 44 px sınırı Unity'de 88 birimdir. Görsel küçük olsa bile tıklanan alan bu ölçünün altına inmez.

### CSS'ten Unity'ye çeviri tablosu

| CSS | Unity karşılığı | Dikkat |
| --- | --- | --- |
| border-image (9-slice, 516 yer) | Sprite Editor'de kenar payları, Image Type = Sliced | Ölçüler KORANT\_V16\_DOKUZ\_DILIM\_OLCULERI.json'dan alınır; göz kararı verilmez |
| Sabit gradyan, box-shadow, drop-shadow | Görselin içine pişirilir (sprite'a çizilir) | En ucuz ve en doğru yol; çoğu panel böyle olmalı |
| Değişken gradyan (bar dolumu, nadirlik rengi) | Köşe rengi gradyanı (BaseMeshEffect) veya küçük bir UI gradyan shader'ı | Her öğeye ayrı malzeme açılmaz; birkaç ortak malzeme kullanılır |
| text-shadow, metin dış çizgisi | TextMeshPro malzeme ayarları: Underlay ve Outline | Text'e Shadow veya Outline bileşeni eklenmez; köşe sayısını katlar |
| filter: grayscale / brightness (kilitli öğe) | Ortak UI shader'ında gri ton ve parlaklık değeri | Malzeme önayarları: normal, kilitli, seçili |
| clip-path, mask-image | Dikdörtgense RectMask2D; şekilliyse Mask + şekil sprite'ı | Mask stencil kullanır ve çizim toplamayı böler; az kullanılır |
| backdrop-filter: blur (11 yer) | Modal açılınca arka planın bulanık kopyası bir kez alınır | Her karede bulanıklaştırma yapılmaz |
| mix-blend-mode (21 yer) | Additive veya Multiply karışımlı UI malzemesi | Yalnız gerçekten gereken yerde |
| background-clip: text (10 yer) | TextMeshPro renk gradyanı veya yüz dokusu |  |
| @keyframes, transition | Tween kütüphanesi (LitMotion veya DOTween) | UI'da Animator kullanılmaz: her karede tuvali kirletir |
| flex, grid | Horizontal/Vertical/Grid Layout Group | Yalnız içeriği değişen yerde; sabit düzen çapalarla kurulur. İç içe Layout Group ve ContentSizeFitter zincirinden kaçınılır |
| CSS değişkenleri (tema) | Tema ScriptableObject'i: renkler, sprite'lar, yazı stilleri | Elentha ve Kragmir için iki tema varlığı |
| object-fit: cover / contain | AspectRatioFitter: Envelope Parent / Fit In Parent |  |
| @media, container query | Yerleşim Profili varyantları |  |
| Satır içi SVG ikonlar | 2 kat çözünürlükte sprite'a çevrilip atlasa konur | Vector Graphics paketi önizleme aşamasında; kullanılmaz |
| :has(), !important | Karşılığı yok | Durum C# görünüm modelinde tutulur; görsel ona göre değişir |

### Ekran mimarisi

- Tek bir Ekran Yöneticisi: pencere yığını, modallar, geri tuşu (Android), geçiş animasyonları. Web'deki openWin ve showModal'ın karşılığıdır.
- Her ekran bir prefab ve bir C# sınıfıdır. Ekran verisi kendisi hesaplamaz; görünüm modeli doldurur, prefab çizer.
- Web'deki 476 ACT işleyicisi aynı adlarla bir komut tablosuna taşınır (ör. ACT.satinal → "satinal" komutu). Böylece iki sürümde aynı düğmenin aynı işi yaptığı test edilebilir.
- Ekranlarda gösterilen hesaplanmış değerler (güç, fiyat, süre) web'de shared/ fonksiyonlarından geliyor. Unity'de de aynı fonksiyonlar Jint üzerinden çağrılır; C#'ta yeniden yazılmaz. Böylece web ile Unity'nin farklı sayı göstermesi engellenir.
- Karakter yaratma ekranı bugün küçük bir 3B diorama. Envanter önizlemesiyle aynı RenderTexture altyapısı burada da kullanılabilir; 3B kalıp kalmayacağı ürün sahibinin kararıdır.

### Performans kuralları (UI)

- Tuvaller bölünür: sabit arka plan, sık değişen sayılar (altın, can barı, sayaç) ve açılır pencereler ayrı tuvallerde. Bir sayı değişince bütün ekran yeniden kurulmaz.
- Tıklanmayan her görselde ve metinde Raycast Target kapalıdır.
- Uzun listeler (envanter, pazar, sohbet, sıralama) sanal kaydırmalı olur: yalnız görünen satırlar var, satırlar havuzdan alınıp geri verilir.
- Gizlenen ekran SetActive(false) ile değil, tuvalin enabled ayarı veya CanvasGroup ile gizlenir; sık açılıp kapanan ekranlarda yeniden kurulum maliyeti böyle önlenir.
- Her ekran için çizim çağrısı (draw call) bütçesi konur ve Frame Debugger ile ölçülür. Hedef: menü ekranlarında 30'un altı.

### Yazı ve dil

- Yazı tipleri: Cinzel 700/900, Source Serif 4 400/600/800 (web'de "Inter" adıyla tanımlı), Roboto 500. Her biri için TextMeshPro SDF yazı tipi varlığı üretilir.
- Atlas statik olur ve şu karakterleri mutlaka içerir: Türkçe harfler (ç ğ ı İ ö ş ü ve büyükleri), Latin-1, oyunda kullanılan semboller (₺, •, ×, ½, oklar). Dinamik atlas yalnız oyuncunun yazdığı metinler (sohbet, isim) için yedek olarak kullanılır.
- Büyük harf: TextMeshPro'nun UpperCase yazı stili kullanılmaz; cihaz dili İngilizce olunca "i" harfini "I" yapar. Büyük harfe çevirme kodda tr-TR kültürüyle yapılır ("i" → "İ", "ı" → "I").
- Mevcut sözlükler (Türkçe metin anahtarlı, yaklaşık 7.800 kayıt) olduğu gibi taşınır. İlk aşamada Unity Localization paketine geçilmez; t(), {n} parametreleri ve tekil|çoğul biçimi aynı davranışla C#'a alınır.
- İngilizce metinler Türkçeden uzun olabilir. Metin kutularında taşma için kural konur: önce otomatik küçültme (en az yüzde 85), sonra satır kaydırma, en son kısaltma (…).

### Kabul yöntemi

- Her ekran için sabit test verisi (fixture) hazırlanır; web ve Unity aynı veriyle açılır.
- Görüntüler 880 × 406 ve 667 × 375 boyutlarında alınır. Web tarafında mevcut araç tools/p35/b3\_cek.js kullanılır; Unity'de aynı listeyi gezen bir test sahnesi yazılır.
- İki görüntü üst üste konup fark haritası çıkarılır. Puanlama B3 rubriğiyle yapılır: 100 üzerinden Yerleşim 35, Sahne 20, Malzeme 20, Tipografi 15, Taraf 10. 85 altı başarısızdır, hedef 90 ve üstüdür.
- 88 birimden küçük dokunma alanı veya herhangi bir metin ya da görsel kesilmesi puandan bağımsız olarak başarısızdır.
- Bir ekran kabul edilmeden bir sonrakine geçilmez. Kabul edilemeyen ekran BAŞARISIZ olarak kalır ve nedeni yazılır.

### Önerilen sıra

1. Tasarım sistemi bileşenleri: 18 dokuz dilimli panel, düğme, sekme, kart, rozet, liste satırı, pencere, modal. Hepsi iki taraf temasıyla.
2. Ekran Yöneticisi, SafeArea, Yerleşim Profili, tema sistemi.
3. Savaş arayüzü (3B sahneyle birlikte ilk teslim).
4. Envanter ve karakter ekranı (3B önizleme ile).
5. Diğer ekranlar, P35 kategorilerine göre, en çok kullanılandan başlayarak.

## 3B savaş sistemi

Savaş sahnesi sonucu hesaplamaz, yalnız motorun ürettiği olay akışını oynatır. Görsel taraf ne kadar zengin olursa olsun, hasar, ölüm ve sıra JS motorundan gelir. Bu kural sunucu doğrulamasını ve web sürümüyle eşdeğerliği korur.

### Olay oynatma akışı

1. Motor (Jint) bir adımı hesaplar ve olay listesini döner: wave, turn, skill (fx listesiyle), pot, end. Ayrıntılar unity/tools/SAVAS\_API.md'de.
2. Olaylar bir kuyruğa girer; her olay türü için bir oynatıcı vardır (saldırı, iyileştirme, durum, ölüm, dalga).
3. Oynatıcı, animasyondaki "darbe" anını bekler; hasar sayısı, can çubuğu ve vuruş efekti tam o karede başlar. Sabit gecikmeyle eşleme yapılmaz.
4. Motor ölüm için ayrı olay üretmez (vuruştaki killed bayrağı) ve süresi biten durum için olay üretmez. Oynatıcı her adımdan sonra birim listesini öncekiyle karşılaştırıp biten durumları kaldırır.
5. Oyuncunun sırası geldiğinde beceri çubuğu açılır; hedef, 3B birime dokunarak ya da portresinden seçilir.
6. Hız x1/x2/x3 ve "atla" (son duruma sıç) her zaman çalışır; çünkü sonuç görselden bağımsızdır.

### Karakter üretim hattı

| Kalem | Standart |
| --- | --- |
| Dosya biçimi | FBX (tercih) veya glTF; 1 birim = 1 metre, pivot ayak tabanda, yüz +Z yönünde |
| İskelet | Humanoid uyumlu standart iskelet; animasyonlar aynı vücut tipindeki kahramanlar arasında paylaşılır (retargeting) |
| Üçgen ve kemik | Performans bölümündeki bütçeler; yüz animasyonu gerekmedikçe yüz kemiği yok |
| Dokular | Karakter başına tek atlas: renk, normal ve maske (metal/pürüzsüzlük/AO/parlama); 1024–2048 px, düşük kademede yarım |
| Malzeme | URP Lit veya ortak özel karakter gölgelendiricisi (kenar ışığı ve vuruş parlaması dahil); karakter başına en çok 2 malzeme |
| Ekipman soketleri | Sağ el, sol el, sırt, baş; silah ve kalkan modelleri bu soketlere takılır |
| İçe aktarma | AssetPostprocessor kuralları ayarları otomatik uygular (ölçek, sıkıştırma, animasyon sıkıştırma); elle ayar yapılmaz |

### Animasyon seti (sınıf başına)

| Klip | Not |
| --- | --- |
| idle, combat\_idle | Döngü |
| dash / run | Hedefe koşma ve geri dönüş |
| attack | Temel saldırı; "darbe" Animation Event'i içerir |
| skill\_1 … skill\_n | Beceri başına; yoksa sınıfın ortak beceri klibi |
| cast | Büyü ve uzaktan saldırı için |
| hit, stun | Vuruş alma ve sersemleme |
| death, revive | Ölüm ve dirilme |
| victory | Savaş sonu |

Tek bir temel Animator Controller yazılır; her karakter onu Animator Override Controller ile kendi klipleriyle doldurur. Kök hareketi (root motion) kapalıdır; hedefe yürüme kodla yapılır.

### Beceri sunumu verisi

- Her beceri kimliği (skills.js'deki id) için bir ScriptableObject vardır: oynatılacak klip, çıkış / mermi / vuruş efektleri, kamera çekimi, ses ve zamanlama.
- Özel verisi olmayan beceri, unsuruna (ateş, buz, şimşek, kutsal, fiziksel) ve türüne göre varsayılan sunumla oynar. Böylece yüzlerce beceri tek tek elle yapılmadan oyunda görünür; önemli olanlar zamanla özelleşir.
- Hangi becerinin hangi sunumu kullandığı bir editör tablosunda görülür; eksik olan liste halinde raporlanır.

### Efekt, kamera ve sahne

- **Efektler:** Mobil uyumluluk için Particle System (Shuriken) ve URP parçacık gölgelendiricileri. VFX Graph yalnız hesaplama gölgelendiricisi destekleyen cihazlarda çalıştığı için temel efektlerde kullanılmaz. Her efekt havuzdan gelir.
- **Kamera:** Cinemachine: genel görünüm, saldıran yakın çekimi, hedef çekimi ve sarsıntı (Impulse). En güçlü becerilerin sinematiği Timeline ile yapılır. Kadraj, 2B savaş arayüzünün kapladığı alanları hesaba katar.
- **Arena:** İlk aşamada 3B zemin ve ışık + mevcut 2B bölge resmi arka plan düzlemi olarak kullanılır. Tam 3B ortamlar bölge bölge sonra gelir.
- **Arayüz katmanı:** Can/mana çubukları, hasar sayıları, beceri çubuğu ve sıra göstergesi 2B Canvas'tadır ve bugünkü savaş arayüzünün görünümünü korur; yalnız arkadaki sahne 3B olur.

### Çevrim içi savaşlar

- Tek oyunculu PvE'de istemci motoru anında yanıt için yerelde çalıştırır; hamle listesi sunucuya gider ve sunucu aynı motorla yeniden oynatıp sonucu doğrular (replay). Ödülü sunucu verir.
- PvP ve hamle başına sunucu tohumu kullanan kiplerde (motor sürüm 91 sonrası "kör tohum") istemci sonucu önceden bilemez. Bu kiplerde olaylar sunucudan gelir; istemci aynı olay biçimini yalnız oynatır.

## Envanterde döndürülebilir 3B karakter

Envanterdeki karakter, ayrı bir kameranın RenderTexture'a çizdiği 3B modeldir; 2B arayüz bu dokuyu bir RawImage içinde gösterir. Böylece arayüzün geri kalanı birebir aynı kalır, yalnız karakter kutusunun içi 3B olur.

### Kurulum

1. Ayrı bir "Preview" katmanı ve yalnız o katmanı gören bir önizleme kamerası. Ana kamera bu katmanı görmez.
2. Kamera, ekrandaki karakter kutusunun piksel boyutunda bir RenderTexture'a çizer: kutu boyu × cihaz ölçeği, en çok 1024 px kenar. Arka plan saydamdır; kutunun 2B çerçevesi ve arka planı arayüzde kalır.
3. Model sahnenin uzağında, kendi ışık düzeniyle (ana ışık + kenar ışığı) durur. Savaş sahnesinin ışığından etkilenmez.
4. Karakter, takılı ekipmanla kurulur: silah, kalkan ve zırh parçaları kemik soketlerine takılır. Ekipman değişince yalnız ilgili parça değişir, model yeniden yüklenmez.
5. Envanter kapanınca kamera kapatılır ve RenderTexture serbest bırakılır. Açıkken bile model değişmiyorsa kamera her karede değil, yalnız döndürme ve ekipman değişiminde çizer.

### Dokunmatik döndürme

- Parmak yatay sürüklenince model kendi dikey ekseninde döner: sürükleme pikseli × hassasiyet = açı. Hassasiyet cihaz DPI'sına göre ayarlanır, böylece her telefonda aynı hissettirir.
- Bırakınca dönüş sürtünmeyle yavaşlayarak durur. Çift dokunma ön yüze döndürür.
- Döndürme yalnız karakter kutusunun içindeki dokunmaları alır; kutudan taşan sürükleme sayfayı kaydırmaz.
- Kutu dokunulunca karakter bir "bekleme" ya da "selam" animasyonu oynatabilir; bu isteğe bağlıdır.

### Dikkat edilecekler

- RenderTexture saydamlığı için kamera arka planı (0,0,0,0) olur ve URP'de son işlemler önizleme kamerasında kapatılır; aksi halde kenarlarda koyu hale çıkar.
- RenderTexture renk biçimi Linear renk uzayına uygun seçilir; yanlış seçimde karakter arayüzde soluk ya da fazla koyu görünür.
- Aynı karakter modeli ve malzemeleri savaşla paylaşılır; önizleme için ayrı model hazırlanmaz.
- Düşük kademede önizleme çözünürlüğü yarıya iner ve gölge kapatılır.

## Varlık yönetimi

### Görsellerin Unity'ye alınması

- Unity WebP dosyalarını doğrudan içe aktaramaz. Bugünkü görsellerin çoğu WebP: 229 dosya, 39 .bin paketi ve JS içine gömülü yaklaşık 2.857 base64 görsel.
- Bir çıkarma aracı yazılır (unity/tools/varlik\_cikar.mjs). Araç .bin paketlerini dizin dosyalarındaki \[anahtar, konum, uzunluk\] bilgisiyle böler, JS içindeki base64 görselleri ayıklar, hepsini anahtar adıyla PNG'ye çevirir ve bir liste dosyası yazar. Bu iş elle yapılmaz.
- Önce \_tasarim/ altındaki asıl kaynaklara bakılır. Kaynak varsa o kullanılır; yoksa WebP'den çevrilen PNG kullanılır. WebP zaten kayıplı sıkıştırılmış, üstüne ASTC ikinci bir kayıp ekler; bu görsellerde kalite gözle kontrol edilir.
- 2B savaş pozları (b2d-\*.js, 29 MB) taşınmaz; savaş 3B modellerle yapılacak.

### Doku ayarları

| Tür | Ayar |
| --- | --- |
| UI sprite | Texture Type: Sprite; mipmap kapalı; Read/Write kapalı; sRGB açık |
| Sıkıştırma (iOS ve Android) | ASTC. İnce çizgili ve yazılı görsellerde 4×4, panellerde ve arka planlarda 6×6. Android'de ASTC desteklemeyen cihazlar için ETC2 yedek |
| Tam ekran arka plan | En fazla 2048 genişlik; düşük kademede 1024 |
| Karakter dokuları | Kahraman 1024, sıradan düşman 512; mipmap açık |
| Normal map | Yalnız yüksek kademede yüklenir |

Bu ayarlar elle tek tek verilmez. Klasör bazlı Preset dosyaları ve bir AssetPostprocessor betiği, içe aktarılan her dosyaya doğru ayarı otomatik uygular ve kurala uymayanı uyarır.

### Sprite atlasları

- Sprite Atlas V2 kullanılır. Atlas en fazla 2048 × 2048 olur.
- Ayrım: ortak atlas (düğme, panel, ikon), Elentha atlası, Kragmir atlası ve büyük ekran gruplarına göre atlaslar. Bir ekran açıldığında ilgisiz ekranların görselleri belleğe gelmez.
- Aynı ekranda birlikte görünen görseller aynı atlasta olmalı; yoksa çizim toplama bozulur ve çizim çağrısı sayısı artar.
- Satır içi SVG ikonlar 2 kat çözünürlükte PNG'ye çevrilip ortak atlasa konur.

### 3B karakterler

| Konu | Standart |
| --- | --- |
| Rig | Humanoid. Aynı animasyon farklı karakterlerde yeniden kullanılır |
| Üçgen bütçesi | Kahraman 15–25 bin, sıradan düşman 8–15 bin, boss en fazla 40 bin |
| Kemik | Karakter başına en fazla 75; düşük kademede kemik başına 2 ağırlık |
| Malzeme | Karakter başına tek malzeme ve tek doku seti |
| İçe aktarma | Optimize Game Objects açık; Read/Write kapalı; animasyon sıkıştırma Optimal |
| Ekipman görünümü | Ortak iskelet üstünde parça değişimi (zırh, silah) |

Animasyon seti her sınıf için aynı adlarla hazırlanır: bekleme, hazırlık, saldırı 1 ve 2, büyü, vurulma, ölüm, dirilme, zafer, sahneye giriş. Vuruş anı animasyon olayıyla işaretlenir; hasar sayısı ve efekt bu ana bağlanır. Savaşta root motion kapalıdır; konumları kod belirler.

### Efektler

- Bugünkü 22 efekt şeridi (256 × 256 kare, şerit başına 8 kare) ilk gün Particle System'in Texture Sheet Animation özelliğiyle kullanılabilir. Böylece savaş efektsiz kalmaz; asıl efektler zamanla bunların yerine geçer.
- Efekt malzemeleri URP Particles Unlit, toplamalı (additive) karışım. Her efektin parçacık sayısı ve ekran kaplama (overdraw) bütçesi vardır; düşük kademede parçacık sayısı yarıya iner.

### Ses

- Unity Opus kodlu .ogg dosyalarını içe aktaramaz. Müzik için mevcut m4a/mp3 yedekleri veya varsa kaynak WAV kullanılır; Unity bunları kendisi Vorbis'e sıkıştırır.
- Müzik: Load Type Streaming, Vorbis.
- Kısa efektler: Decompress On Load, mono. Çok sık çalanlar (tıklama, vuruş) ADPCM.
- Tek dosyada toplanmış efekt ve NPC sesleri, ses-v51-harita.js'teki 84 kayıtla ayrı kliplere bölünür. Bunu da çıkarma aracı yapar.
- Bugün kodla sentezlenen kısa sesler bir kez kaydedilip klip olarak eklenir.
- Audio Mixer'da web'deki kanallar kurulur: ui, savaş, ortam, müzik. Kompresör ve sınırlayıcı ana kanala konur.

### Addressables ve CDN

| Grup | Nerede | İçerik |
| --- | --- | --- |
| Çekirdek | Uygulamanın içinde | Ortak atlas, yazı tipleri, açılış ve giriş ekranları, ilk savaş |
| Taraf | CDN | Elentha veya Kragmir'e özel görseller; oyuncu yalnız kendi tarafını indirir |
| Savaş bölgeleri | CDN | Arena sahneleri ve düşman modelleri |
| Karakterler | CDN | Kahraman modelleri ve animasyonları |
| Müzik | CDN | Parçalar ve ortam sesleri |

- Hedef ilk indirme boyutu 150 MB'ın altında. Google Play temel paket sınırı 200 MB; daha büyük içerik Play Asset Delivery ile gelir. iOS'ta da 200 MB üstü indirmelerde mobil veri uyarısı çıkar.
- Dosya adları içerik özetiyle (hash) verilir; CDN önbelleği eski dosyayı sunamaz. İndirilen paketlerin CRC kontrolü açıktır.
- İçerik güncellemesi yalnız görsel, ses ve veri içerir. Kod değişikliği mağaza güncellemesiyle gelir. Yayın öncesi Check for Content Update Restrictions çalıştırılır.
- Her yüklenen varlık iş bitince serbest bırakılır (Addressables.Release); yükleme ve bırakma sayısı eşleşmezse bellek sızar. Memory Profiler ile her ekran geçişinde kontrol edilir.

### Bellek bütçesi

| Kademe | Örnek cihaz | Uygulama toplamı | Doku belleği |
| --- | --- | --- | --- |
| Düşük | 3 GB RAM Android | 700 MB altı | 250 MB |
| Orta | 4–6 GB RAM | 1 GB altı | 400 MB |
| Yüksek | 8 GB ve üstü, yeni iPhone | 1,4 GB altı | 600 MB |

### Klasör yapısı ve kayıtlar

- Assets/\_Korant/ altında: Art, Audio, Prefabs, Scenes, Scripts, UI, Data, Addressables. Üçüncü taraf paketler kendi klasörlerinde kalır.
- Eşya kimliğinden sprite anahtarına ve model kimliğinden prefab adresine giden eşleme bir araçla shared/content.js'ten üretilir. Elle tutulan liste zamanla oyundan kopar.
- Her varlığın kaynağı ve lisansı bir tabloda tutulur. Örnek: Xbot.glb MIT lisanslı bir örnek modeldir, yayın öncesi değiştirilmeli. Yazı tiplerinin (Cinzel, Source Serif 4, Roboto) lisans dosyaları uygulamaya eklenir.

## Performans standartları

Her özellik aşağıdaki bütçelere karşı orta segment test cihazında ölçülerek kabul edilir; bütçeyi aşan iş birleştirilmez. Bütçeler başlangıç hedefidir, ilk dikey kesitten sonra ölçümle güncellenir.

| Kalem | Bütçe (orta segment cihaz) |
| --- | --- |
| Kare süresi | 16,6 ms (60 fps); düşük kademede 33 ms (30 fps) |
| Ana iş parçacığı CPU | Kare başına en çok 10 ms |
| Batch / SetPass | Savaşta en çok 150; 2B ekranlarda en çok 60 |
| Üçgen sayısı | Savaş sahnesinde toplam en çok 200 bin; kahraman 15–25 bin, canavar 8–15 bin |
| Kemik etkisi | Köşe başına en çok 4 kemik; düşük kademede 2 |
| Toplam bellek | En çok 900 MB; 3 GB RAM'li cihazda bile işletim sistemi oyunu kapatmamalı |
| Doku belleği | En çok 300 MB |
| Çöp üretimi (GC) | Oyun döngüsünde kare başına 0 bayt; savaş turu başına tek seferlik tahsis kabul |
| Savaşa giriş | En çok 2 saniye (modeller ve efektler önceden yüklü) |

### Nesne havuzu (pooling)

- Savaş sırasında Instantiate ve Destroy yasaktır. Hasar sayıları, efektler, mermiler, durum simgeleri, can çubukları ve liste satırları havuzdan gelir.
- Standart araç UnityEngine.Pool.ObjectPool\<T>'dir. Havuzlar savaş yüklenirken önceden doldurulur.
- Uzun listeler (çanta, sıralama, sohbet, klan üyeleri) sanal kaydırma ile çizilir: yalnız ekranda görünen satırlar vardır, kaydırınca yeniden kullanılır.

### Çöp üretimini sıfırlama kuralları

- Update, LateUpdate ve kare başı çalışan kodda LINQ, string birleştirme, kutulama (boxing) ve her karede yeni lambda yoktur.
- GetComponent, Camera.main ve Find çağrıları önbelleğe alınır; çalışma anında FindObjectOfType kullanılmaz.
- Sayı yazan metinler TextMeshPro SetText("{0}", değer) gibi tahsis yapmayan çağrılarla güncellenir.
- Jint çağrıları tahsis yapar; bu yüzden tur başına bir kez ve arka plan iş parçacığında çalışır.

### Arayüz performansı

- Canvas'lar sık değişen ve durağan diye ayrılır; bir sayı değişince bütün ekran yeniden çizilmez.
- Etkileşimsiz her görselde Raycast Target kapalıdır.
- Gizli ekranlar Canvas.enabled = false ile kapatılır; sık açılıp kapanan ekranlarda SetActive yerine bu kullanılır.
- Maske gereken yerde Mask yerine RectMask2D kullanılır. Tam ekran yarı saydam katmanlar üst üste binmez (aşırı çizim).
- Sık güncellenen öğelerde Layout Group kullanılmaz; yerleşim bir kez hesaplanır.

### 3B ve efekt performansı

- Karakterlerde GPU deri dönüşümü (GPU Skinning) açıktır. Animator Culling Mode "Cull Update Transforms" olur.
- Malzemeler SRP Batcher uyumlu URP gölgelendiricileri kullanır; karakter başına en çok 2 malzeme.
- Parçacık sistemleri doku atlası kullanır, çarpışma kullanmaz, en çok parçacık sayısı sınırlıdır. Mobilde en büyük gizli maliyet büyük yarı saydam parçacıkların aşırı çizimidir.
- Gölgelendirici varyantları ve grafik durumları yükleme ekranında önceden ısıtılır; ilk efektte takılma olmaz.

### Ölçüm düzeni

- Araçlar: cihaz üzerinde Unity Profiler (Development Build), Memory Profiler paketi, Frame Debugger, Profile Analyzer; GPU için Android GPU Inspector ve Xcode Instruments.
- Test cihazı matrisi en az şunları içerir: düşük (2–3 GB RAM, Mali-G52 sınıfı), orta (Snapdragon 7 serisi sınıfı), yüksek (güncel amiral gemisi), desteklenen en eski iPhone ve bir iPad.
- Her sürüm adayında 30 dakikalık ısınma testi yapılır: sürekli savaş, kare süresi ve sıcaklık kaydedilir.
- Performance Testing paketiyle otomatik kare süresi testleri CI'da cihaz çiftliğinde koşar.

## Ağ, ölçek ve güvenlik

Sunucu bugün de yetkilidir ve Unity istemcisi onu değiştirmeden kullanır: istemci işlemi gönderir, sunucu shared/world.js kurallarıyla uygular, dönen kaydı istemci gösterir. Mobile geçişte asıl yeni sorun kural sürümü uyumudur; web sekmesi anında yenilenir, mağaza uygulaması yenilenemez.

### Bugünkü sunucu

| Kalem | Durum (sunucu/OKU.md, sunucu/sunucu.mjs) |
| --- | --- |
| Taşıma | HTTP + JSON: /api/auth/{register, login, logout, password}, /api/me, /api/char, /api/act, /api/nufus; /api/pay/\* kapalı |
| Kurallar | Her işlem shared/world.js dispatch ile uygulanır; çevrimdışı deneme kipindeki kurallarla aynı |
| Depolama | PostgreSQL (iyimser sürüm kilidi); aynı veritabanına birden çok sunucu örneği bağlanabilir |
| Oturum | scrypt şifre, 30 günlük jeton, hesap başına en çok 10 oturum |
| Frenler | Giriş, kayıt ve API hız sınırları; sunucu örneği başına tutulur |
| Sürüm kilidi | Sunucu shared/ özetini taşır; kurallar değişince eski istemci "stale" kilidi alır |

### Unity istemcisinin ağ katmanı

- İstekler UnityWebRequest ile, JSON Newtonsoft (com.unity.nuget.newtonsoft-json) ile işlenir. Uç noktalar ve yanıt biçimi web istemcisiyle (oyun-son/js/api.js) aynıdır.
- Oturum jetonu PlayerPrefs'e yazılmaz (düz metindir). iOS'ta Keychain, Android'de Keystore ile şifreli saklanır.
- Her işlem bir istek kimliği taşır. Zayıf ağda tekrar gönderilen istek sunucuda iki kez uygulanmaz; sunucuya bu kontrol eklenir.
- Zaman aşımı, artan beklemeli yeniden deneme ve "yeniden bağlanıyor" ekranı standarttır.
- Uygulama arka plandan dönünce durum /api/me ile yeniden çekilir. Süreler (enerji, kervan, inşaat) cihaz saatine değil sunucu saatine göre hesaplanır.
- Ekranlarda gösterilen türetilmiş değerler (güç, eşya açıklaması, fiyat, süre) bugün shared/ fonksiyonlarından gelir: web istemcisinin 201 dosyasından 61'i shared/'ı doğrudan içe aktarır. Bu fonksiyonlar Jint üzerinden çağrılır, C#'ta yeniden yazılmaz.

### Kural sürümü uyumu (en kritik konu)

- Unity istemcisi, shared/ dosyalarının bir kopyasını uygulamanın içinde taşır. Sunucudaki shared/ değişince eski istemci yanlış sonuç gösterir.
- Çözüm: her derleme kendi shared/ özetini sunucuya bildirir. Sunucu desteklenen özet listesini tutar.
  - Uyumlu değişiklikte (yalnız sunucuyu ilgilendiren düzeltme) eski istemci çalışmaya devam eder.
  - Uyumsuz değişiklikte zorunlu güncelleme ekranı açılır.
- Denge değişiklikleri, mümkünse koddan ayrılıp sunucudan gelen veri tablolarına taşınır; böylece mağaza güncellemesi gerekmez.

### Binlerce eşzamanlı oyuncu için

- API örnekleri durumsuz kalır ve yük dengeleyicinin arkasında yatay çoğaltılır. TLS ters vekilde sonlanır.
- PostgreSQL önüne bağlantı havuzu (PgBouncer) konur; okuma ağırlıklı uçlar için önbellek değerlendirilir.
- Hız sınırları bugün örnek başınadır; çoklu örnekte Redis veya vekil katmanında ortak tutulur.
- Sohbet, klan bildirimleri ve gerçek zamanlı PvP için sürekli bağlantı (WebSocket) kanalı eklenir; örnekler arası dağıtım Redis pub/sub ile yapılır. Bugünkü HTTP API bunu karşılamaz.
- Görsel ve içerik indirmeleri (Addressables) sunucudan değil CDN'den gelir.
- Yayından önce hedef eşzamanlı oyuncu sayısıyla yük testi (k6 veya Artillery) yapılır. Bu test bugün kapsam dışıdır ve açık iştir.
- İzleme: istek süresi, hata oranı, veritabanı bekleme süresi panoları (Prometheus + Grafana) ve yapılandırılmış günlükler; düzenli veritabanı yedeği.

### Hile önleme

- İstemci hiçbir sonuca karar vermez; ödül, sıralama ve savaş sonucu sunucunun yeniden oynatmasıyla doğrulanır.
- İstemcideki JS dosyaları okunabilir; bu kabul edilir, çünkü güvenlik sunucu doğrulamasındadır. IL2CPP ve kod karartma koruma sayılmaz.
- PvP ve sıralamalar için cihaz doğrulaması önerilir: Android'de Play Integrity API, iOS'ta App Attest.

## Kod standartları

Kod, birbirine tek yönde bağlı assembly'lere bölünür; oyun kuralları C#'a kopyalanmaz, sahne ve prefab dosyaları küçük tutulur. Bu üç kural, çok kişinin (ve çok ajanın) aynı anda çakışmadan çalışabilmesinin koşuludur.

### Klasör ve assembly yapısı

| Klasör (Assets/\_Korant/…) | Assembly (asmdef) | İçerik | Bağlanabileceği |
| --- | --- | --- | --- |
| Scripts/Core | Korant.Core | Açılış, servis kaydı, olay yolu, günlük, ayarlar | Hiçbiri |
| Scripts/Motor | Korant.Motor | Jint köprüsü; UnityEngine'e bağlı değil (noEngineReferences) | Hiçbiri |
| Scripts/Net | Korant.Net | Sunucu protokolü, oturum, yeniden bağlanma | Core |
| Scripts/Battle | Korant.Battle | 3B savaş sahnesi, olay oynatıcı, kamera, efektler | Core, Motor |
| Scripts/UI | Korant.UI | 2B ekranlar, ekran yöneticisi, ortak bileşenler | Core, Net |
| Scripts/Preview | Korant.Preview | Envanterdeki 3B karakter önizlemesi | Core |
| Scripts/Editor | Korant.Editor | Araçlar, içe aktarma kuralları, derleme betikleri | Hepsi (yalnız editörde) |
| Tests/EditMode, Tests/PlayMode | Korant.Tests.\* | Otomatik testler | Test ettiği assembly |

Art/ (Characters, VFX, UI, Fonts, Audio), Prefabs/, Scenes/ (Boot, Main, Battle) ve Addressables grupları aynı kökün altındadır. Üçüncü parti paketler Assets/ThirdParty'de, Jint Assets/Plugins'tedir. UI ile Battle birbirini doğrudan çağırmaz; arayüzler (interface) ve olaylar üzerinden konuşur.

### Yazım kuralları

- Yeni C# kodunda tanımlayıcılar İngilizce, oyuncuya görünen her metin Türkçe ve yerelleştirme tablosundadır; kodda sabit metin yoktur. Kesitteki Türkçe adlar üretim projesine taşınırken çevrilir. Ortak JS dosyaları olduğu gibi kalır.
- Microsoft C# yazım kuralları: tipler ve metotlar PascalCase, özel alanlar \_camelCase. Inspector'a açılan alanlar public değil \[SerializeField\] private olur.
- Bir dosyada bir sınıf; dosya adı sınıf adıdır; her şey Korant.\* ad alanındadır.
- .editorconfig ve Microsoft.Unity.Analyzers depoya konur; uyarılar hata gibi ele alınır.

### Mimari kurallar

- **Bağımlılık enjeksiyonu:** Servisler tek bir kurulum noktasında (Boot sahnesi) VContainer ile kaydedilir. Değişken durum tutan statik tekil (singleton) sınıf yazılmaz.
- **Arayüz deseni:** Her ekran Görünüm (MonoBehaviour, yalnız çizim ve girdi) + Sunucu (presenter, saf C#, test edilebilir) olarak yazılır. Görünüm ağ ya da motor çağırmaz.
- **Eşzamansız iş:** Ağ, yükleme ve animasyon akışları UniTask ile yazılır; her iş nesnenin ömrüne bağlı bir CancellationToken taşır. async void yalnız olay işleyicilerinde kullanılır. Uzun zincirli coroutine yazılmaz.
- **Veri:** Görsel yapılandırma (model eşlemesi, efekt eşlemesi, tema renkleri, ses eşlemesi) ScriptableObject'tedir. Denge ve kural verileri yalnız JS'dedir; C# tarafında kopyası tutulmaz.
- **İş parçacığı:** Unity API'si yalnız ana iş parçacığından çağrılır. Jint motoru arka planda çalışır ama her an tek bir çağrıyla.
- **Hata yönetimi:** Yakalanmayan her istisna günlüğe ve çökme raporlayıcıya gider. Geliştirme günlükleri sürüm derlemesinde \[Conditional\] ile kodu tamamen silinir.
- **Prefab ve sahne:** İç içe küçük prefab'lar kullanılır; büyük tek sahne yoktur. Her ekran kendi prefab'ıdır; aynı prefab'ı aynı anda iki kişi düzenlemez.

### Test ve CI

1. **Motor eşdeğerliği:** MotorTest her birleştirmede koşar; JS değiştiğinde Unity'nin Node ile aynı sonucu ürettiği doğrulanır.
2. **EditMode testleri:** Sunucu (presenter), protokol ve veri dönüştürücüleri için.
3. **PlayMode testleri:** Savaş olay oynatıcısı, ekran geçişleri, havuzların sızıntısızlığı için.
4. **Ekran görüntüsü testleri:** Her 2B ekran referans çözünürlüklerde çizdirilip web referans görüntüsüyle piksel farkı ölçülür; eşik aşılırsa birleştirme durur.
5. **Derleme hattı:** Her çekme isteğinde GameCI (GitHub Actions) ile testler ve Android derlemesi; her gece Mac çalıştırıcısında iOS derlemesi. Unity lisansı depo gizli değişkenindedir, koda yazılmaz.
6. **Birleştirme kuralı:** Testleri geçmeyen, performans bütçesini aşan veya ekran görüntüsü eşiğini aşan değişiklik birleştirilmez.

## Yayın ve canlı operasyon

Mağaza kabulü, ödeme doğrulaması ve çökme takibi ilk mağaza sürümünden önce hazır olur; sonradan eklemek, yayındaki oyuncuları riske atar.

| Konu | Standart |
| --- | --- |
| Android paketi | AAB + Play Asset Delivery (install-time, fast-follow, on-demand paketleri). Taban modül Google Play boyut sınırının altında tutulur |
| İmzalama | Android: Play App Signing; yükleme anahtarı depoda değil, CI gizli değişkeninde. iOS: sertifika ve profiller Fastlane match ile |
| Sürüm numarası | Anlamsal sürüm (1.4.2) + her derlemede CI'ın artırdığı derleme numarası |
| İstemci–sunucu uyumu | Her bağlantıda protokol sürümü kontrol edilir. Sunucu, desteklenen en eski istemciyi bildirir; daha eskiyse zorunlu güncelleme ekranı açılır. Sunucu en az bir önceki istemci sürümüyle uyumlu kalır |
| Uygulama içi satın alma | Unity IAP veya RevenueCat. Fiş doğrulaması yalnız sunucuda (Google Play Developer API, App Store Server API); ödülü istemci vermez. Bekleyen ödemeler, iadeler ve "satın alımları geri yükle" desteklenir |
| Rastgele ödüllü satışlar | Çark, sandık gibi para karşılığı rastgele ödüllerde olasılıklar oyuncuya gösterilir (Apple ve Google kuralı) |
| Hesap silme | Hesap oluşturulabilen uygulamada hesabı oyun içinden silme seçeneği zorunludur (iki mağaza) |
| Gizlilik | KVKK ve GDPR metinleri; Google Play Veri Güvenliği formu; Apple gizlilik etiketleri; izleme varsa iOS App Tracking Transparency izni |
| Bildirimler | Uzaktan: Firebase Cloud Messaging (iOS'ta APNs üzerinden). Yerel (ör. enerji doldu): Mobile Notifications paketi. Android 13 ve sonrasında bildirim izni çalışma anında istenir |
| Çökme ve donma takibi | Firebase Crashlytics (veya eşdeğeri); IL2CPP sembolleri her sürümde yüklenir. Google Play Vitals'ın "kötü davranış" eşikleri (kullanıcının gördüğü çökme %1,09, ANR %0,47) aşılmaz |
| Analitik | Tek bir olay sözlüğü (olay adları ve alanları belgelenir); huniler: yükleme, eğitim, ilk savaş, ilk satın alma |
| Uzaktan ayar | Özellik bayrakları ve acil kapatma anahtarları sunucudadır; sorunlu bir özellik yeni sürüm beklemeden kapatılır |
| Yaş sınıflaması | IARC anketi (Google) ve App Store yaş anketi şiddet içeriğine göre doldurulur |

### Yayın sırası

1. İç test (Play Internal Testing, TestFlight).
2. Kapalı test: sınırlı oyuncu grubu, çökme ve performans izlenir.
3. Aşamalı yayın: %1 → %5 → %20 → %100. Her basamakta çökme oranı ve sunucu yükü kontrol edilir; sorun olursa yayın durdurulur.

### Kod güncelleme sınırı

IL2CPP ile derlenen C# kodu mağaza güncellemesi olmadan değiştirilemez. JS motor dosyaları da uygulamanın içinde gelir; oyun mantığını çalışma anında internetten indirip çalıştırmak Apple kuralları açısından riskli olduğu için yapılmaz. Denge ayarları gibi veriler sunucudan gelebilir; kod gelmez.

## Geçiş planı

Geçiş altı faza bölünür. Her faz ölçülebilir bir kapıyla biter. Web sürümü bu süre boyunca yayında kalır, böylece oyuncu kaybı olmaz.

```mermaid
flowchart LR
  F0["F0 Temel<br/>Proje ayarları, URP, CI, Jint köprüsü"] --> F1["F1 Tasarım sistemi<br/>18 panel, Ekran Yöneticisi, iki tema"]
  F1 --> F2["F2 3B savaş<br/>Model, animasyon, efekt, kamera, savaş arayüzü"]
  F2 --> F3["F3 Envanter + 3B<br/>Önizleme kamerası, döndürme, ekipman görseli"]
  F3 --> F4["F4 Diğer ekranlar<br/>P35 ekranları, ağ katmanı, dil ve ses"]
  F4 --> F5["F5 Yayın<br/>Kapalı test, yük testi, mağaza"]
  F0 -.- K0{{"Kapı: MotorTest ve CI yeşil"}}
  F1 -.- K1{{"Kapı: bileşenler rubrikte 90+"}}
  F2 -.- K2{{"Kapı: 60 fps; olaylar Node ile aynı"}}
  F3 -.- K3{{"Kapı: akıcı döndürme, bellek bütçede"}}
  F4 -.- K4{{"Kapı: 108 ekran kabul edildi"}}
  F5 -.- K5{{"Kapı: çökme oranı ve yük hedefi"}}
```
Kapı geçilemezse faz BAŞARISIZ olarak kalır ve nedeni yazılır; yapay geçiş verilmez. Web sürümü F5'e kadar yayında kalır.

| Faz | Teslim | Kapı (geçme ölçütü) |
| --- | --- | --- |
| F0 Temel | Unity 6 LTS projesi, URP ve kalite kademeleri, GameCI hattı, Jint köprüsünün world.js ve ekran hesaplarını da kapsaması | MotorTest ve CI'daki testler geçiyor; iOS ve Android derlemesi otomatik çıkıyor |
| F1 Tasarım sistemi | 18 dokuz dilimli panel ve temel bileşenler, Ekran Yöneticisi, SafeArea, Yerleşim Profili, iki taraf teması | Bileşen vitrin ekranı web karşılığıyla üst üste konunca rubrikte 90 ve üstü |
| F2 3B savaş | Kahraman ve düşman modelleri, animasyon seti, efektler, kamera, savaş arayüzü | Orta kademe cihazda 60 fps; olay akışı Node ile bayt bayt aynı; savaş arayüzü kabul edildi |
| F3 Envanter + 3B | Önizleme kamerası, dokunarak döndürme, ekipman değişimi görünümü | Döndürme takılmıyor; ekran açıkken bellek bütçede; envanter ekranı kabul edildi |
| F4 Diğer ekranlar | Kalan P35 ekranları, ağ katmanı, dil, ses | 108 ekranın tamamı kabul edildi; bütün ACT komutları karşılandı |
| F5 Yayın | Kapalı test, yük testi, mağaza hazırlığı | Çökmesiz oturum oranı yüzde 99,5 ve üstü; yük testi hedefi karşılandı |

- Kesit (unity/KorantKesit) F0'ın başlangıcıdır. Built-in render hattından URP'ye taşınır: malzemeler URP Lit / Unlit'e çevrilir, Legacy parçacık shader'ları URP Particles ile değiştirilir.
- F2 ve F1 paralel yürüyebilir: biri 3B, diğeri arayüz işi.
- F4 en uzun fazdır. Ekranlar P35 kategorilerine göre gruplanıp en çok kullanılandan başlanır.
- Her fazın sonunda o fazın kanıtları (ekran görüntüleri, ölçümler, test çıktıları) depoya yazılır.

## Kontrol listesi ve sık yapılan hatalar

### Bu oyuna özgü tuzaklar

| Tuzak | Sonuç | Doğrusu |
| --- | --- | --- |
| Cihaz dili Türkçeyken kültüre bağlı çeviri | double.Parse("1.5") hata verir veya 15 okur; "ID".ToLower() "ıd" olur ve anahtar eşleşmez | Açılışta iş mantığı için InvariantCulture ayarlanır; tr-TR yalnız ekranda gösterilen metinde açıkça kullanılır |
| TextMeshPro UpperCase stili | İngilizce cihazda "i" → "I" olur | Büyük harfe kodda tr-TR ile çevrilir |
| Yazı tipi atlasında eksik harf | ğ, ş, İ kare olarak görünür | Statik atlas listesine Türkçe harfler ve semboller eklenir; yeni metin eklenince atlas kontrolü CI'da çalışır |
| Savaş sonucunu C#'ta hesaplamak | Sunucuyla uyuşmazlık, kayıp ödül, hile açığı | Sonuç yalnız Jint'teki battle.js'ten gelir; C# yalnız oynatır |
| Oyun mantığında UnityEngine.Random | Tekrar oynatma bozulur | Rastgelelik yalnız motorun tohumlu üretecinden gelir; Random yalnız görsel çeşitlilik için |
| Jint motorunu birden çok iş parçacığından çağırmak | Rastgele çökmeler | Her motor tek iş parçacığında; sonuçlar ana iş parçacığına kuyrukla aktarılır. Unity API'si ana iş parçacığı dışında çağrılmaz |
| shared/ kopyasının eski kalması | İstemci ve sunucu farklı kural çalıştırır | İstemci shared/ özetini her istekte gönderir; sunucu uyuşmazlıkta güncelleme ekranı açtırır. js\_esitle.mjs CI'da çalışır, fark varsa derleme durur |
| IL2CPP'nin Jint'i kırpması | Editörde çalışır, telefonda çöker | link.xml korunur; ilk haftadan itibaren her gün cihaz derlemesi alınır |
| WebP ve Opus dosyalarını doğrudan koymak | Unity içe aktaramaz | Çıkarma aracı PNG ve WAV/m4a'ya çevirir |
| Web'deki döndürme hilesini taşımak | Gereksiz karmaşıklık | Unity'de yön yatay kilitlenir |

### Genel Unity mobil hataları

- Update içinde bellek ayırmak: LINQ, string birleştirme, yeni liste, kutulama (boxing). Sayaçlar TextMeshPro SetText("{0}", değer) ile yazılır.
- Savaşta Instantiate ve Destroy: hasar sayıları, efektler, mermiler havuzdan gelir.
- Update içinde GetComponent, Find veya FindObjectOfType. Başvurular bir kez alınıp saklanır.
- Resources klasörü kullanmak. Her şey Addressables ile yüklenir.
- Aynı varlığın iki pakete girmesi (yinelenen varlık). Addressables Analyze kuralları her derlemede çalışır.
- Application.targetFrameRate ayarlanmaması. iOS varsayılan olarak 30 fps çalışır.
- Menülerde gereksiz yere sürekli çizim. Ekran dururken OnDemandRendering ile kare hızı düşürülür; pil ve ısınma azalır.
- Yalnız Editörde ölçüm yapmak. Performans düşük kademe gerçek cihazda, Development Build + Profiler ile ölçülür.
- Yayın derlemesinde Debug.Log bırakmak. Loglar koşullu derleme sembolüyle yayından çıkarılır.
- Uygulama arka plana alınınca durumu korumamak. OnApplicationPause'da kayıt yapılır; dönüşte oturum ve savaş sunucudan devam eder.
- Oturum jetonunu PlayerPrefs'te tutmak. iOS Keychain ve Android Keystore kullanılır.
- İstemciye API anahtarı veya gizli değer koymak. İstemcideki her şey okunabilir kabul edilir.
- Cihaz saatine güvenmek. Süre, bekleme ve günlük ödül sunucu saatiyle hesaplanır.
- Yeniden deneme yaparken isteği tekrar işletmek. Satın alma ve ödül isteklerinde tekrar anahtarı (idempotency key) zorunludur.

### Mağaza gereksinimleri

- Google Play: her yıl yükselen hedef API seviyesi; AAB formatı; 64 bit.
- App Store: uygulama içinden hesap silme zorunlu; üçüncü taraf SDK'lar için gizlilik manifesti (PrivacyInfo.xcprivacy); başka bir sosyal giriş varsa Sign in with Apple.
- Dijital içerik satışı her iki mağazada da mağaza ödeme sistemiyle yapılır; makbuz sunucuda doğrulanır.
- Yaş sınıflandırması ve gizlilik formları oyunun gerçek veri toplamasına göre doldurulur.

### Her ekran teslimi için

- [ ] 880 × 406 ve 667 × 375 boyutlarında web ile üst üste karşılaştırma yapıldı, rubrik puanı yazıldı (85 altı başarısız, hedef 90+).
- [ ] Dokunma alanları 88 birim ve üstü; kesilen metin veya görsel yok.
- [ ] Elentha ve Kragmir temaları ayrı ayrı kontrol edildi.
- [ ] İngilizce metinle taşma kontrolü yapıldı.
- [ ] Güvenli alan, çentikli bir cihazda kontrol edildi.
- [ ] Çizim çağrısı sayısı bütçede; tıklanmayan öğelerde Raycast Target kapalı.
- [ ] Ekrandaki bütün düğmeler web'deki ACT komutuyla aynı işi yapıyor.
- [ ] Ekran kapanınca yüklenen varlıklar serbest bırakıldı (Memory Profiler ile kontrol).

### Her yayın derlemesi için

- [ ] IL2CPP, ARM64, Development Build kapalı, loglar çıkarılmış.
- [ ] MotorTest ve Unity testleri CI'da geçti; shared/ kopyası güncel.
- [ ] Düşük kademe cihazda 10 dakikalık oturum: kare hızı, bellek ve ısınma ölçüldü.
- [ ] Uygulama içi ilk indirme boyutu hedefin altında.
- [ ] Addressables içerik güncelleme kontrolü çalıştı; katalog sürümü yazıldı.
- [ ] Çökme raporlama açık; derleme numarası sunucudaki shared/ özetiyle eşleşiyor.
- [ ] Ağ kesilmesi, uygulamanın arka plana alınması ve düşük pil senaryoları denendi.
