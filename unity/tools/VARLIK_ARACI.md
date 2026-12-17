# Varlık aracı (varlik_cikar.mjs)

Web oyununun (`oyun-son/`) görsel ve seslerini Unity'nin içe aktarabileceği dosyalara çevirir. Unity WebP ve Opus-ogg dosyalarını içe aktaramadığı için bu araç gerekir. Ayrıntılı gerekçe: `unity/GECIS_REHBERI.md`, "Varlık yönetimi" bölümü.

## Çalıştırma

Depo kökünden (Node 22, `/usr/bin/ffmpeg` gerekir; npm paketi gerekmez):

```
node unity/tools/varlik_cikar.mjs --paket-sina    # T05, yalnız bellekte
node unity/tools/varlik_cikar.mjs                  # hepsi (~1 dk)
node unity/tools/varlik_cikar.mjs --yalniz=gorsel  # yalnız görseller (ses | dilim)
node unity/tools/varlik_cikar.mjs --kuru           # hiçbir şey yazmadan ne yapılacağını listeler
```

- Başka bir ffmpeg kullanmak için: `FFMPEG=/yol/ffmpeg node ...`
- `--yalniz` ile çalışınca listedeki öteki bölümlerin kayıtları korunur.
- Çıkış kodu: 0 başarılı, 2 en az bir girdi atlandı (hatalar ekrana ve listeye yazılır), 64 yanlış bayrak.
- Araç `oyun-son/` altına hiçbir şey yazmaz. JS dosyalarını çalıştırmaz, metin olarak okur.

## Çıktılar

| Yer | Depoda | İçerik |
| --- | --- | --- |
| `unity/cikti/` | Hayır (.gitignore) | PNG, WAV ve MP3 dosyaları (yaklaşık 900 MB) ve `hatalar.json` (hatalar ve uyarılar) |
| `unity/tools/varlik_listesi.json` | Evet | Her çıktı için bir satır: anahtar, tür, kaynak, çıktı yolu, genişlik, yükseklik, bayt, sha256. En üstte özet ve hata listesi bulunur |
| `unity/tools/dokuz_dilim.json` | Evet | 9 dilimli panellerin Unity sprite border değerleri |

`unity/cikti/` altındaki klasörler:

- `gorsel/bin/<paket>/<anahtar>.png`: `.bin` paketlerinden çıkan görseller. Paketlerin dizinleri şu dosyalardadır: `p35-v13/v15/v15-giris/v16/fx-dizin.js`, `ikili-dizin.js` (KD, GORSEL) ve `v51k-kit-dizin.js`.
  - Efekt şeritleri (`p35/fx-*`) yatay kare şerididir. Listede `kare`, `kare_ms`, `kare_genislik` ve `kare_yukseklik` alanları bulunur.
  - `v51k/kit/atlas` bir atlastır. Parça dikdörtgenleri listedeki `atlas.parcalar` alanındadır. Koordinatlar sol üstten ölçülür; Unity'de y ekseni ters çevrilir.
- `gorsel/webp/...`: `oyun-son/img` altındaki tekil `.webp` dosyaları. Klasör yapısı kaynaktakiyle aynıdır.
- `gorsel/js/<dosya>/<anahtar>.png`: JS dosyalarına gömülü base64 görseller (`b2d-*.js` hariç).
  - Görselin adı, bulunduğu nesnedeki anahtar yolundan gelir (ör. `npc-kare-png/lira.agiz-acik`, `p34-katman-png/carsi.e.tente-01`).
  - Anahtar bulunamazsa ad `<dosya>_<sıra>` olur.
  - Görselin yanındaki sayısal alanlar (konum, kare sayısı, fps vb.) listede `js_ek` alanına yazılır.
- `ses/v51/muzik`, `ses/v51/amb`: müzik ve ambiyans. Kaynak olarak Opus yerine m4a (AAC) yedeği kullanılır ve 44,1 kHz stereo WAV'a çevrilir. Yedeği mp3 olan dosyalar (`intro`, `kizil-goz`) olduğu gibi kopyalanır.
- `ses/sfx/*.wav`, `ses/npc/<halk>/*.wav`: `sfx.ogg` ve `npc-*.ogg` ses sprite'larından, `js/ses-v51-harita.js` içindeki [başlangıç, süre] konumlarıyla kesilen klipler (mono, 44,1 kHz, 16 bit).
- `dilim/*.png`: 9 dilimli panellerin asıl kaynakları (`_tasarim/p35-v16/kit`).

`dokuz_dilim.json` içindeki `border` değeri `[sol, alt, sağ, üst]` sırasındadır. Bu sıra Unity Sprite Editor'daki Vector4 sırasıyla aynıdır. Kaynaktaki CSS `border-image-slice` değerleri bu sıraya çevrilmiştir. Parça oyundaki v16 paketinde de varsa, `oyun_paketi` alanında o görselin yolu ve boyutuna ölçeklenmiş border bulunur.

## Bilinen sınırlar

- **Renk farkları:** WebP'yi ffmpeg'in kendi çözücüsü açar.
  - Kayıpsız (VP8L) görseller ve alfa kanalı libwebp ile bire bir aynıdır.
  - Kayıplı görsellerde renk ortalama ±1/255 kadar farklıdır. Keskin renk kenarlarında tek tük pikselde fark daha büyük olabilir (kroma büyütme filtresi libwebp'ninkinden farklı).
  - İnce yazılı görseller gözle kontrol edilmelidir.
- **Canlandırmalı WebP desteklenmez:** Böyle bir girdi hata olarak raporlanır. Bugün böyle bir dosya yok.
- **Kaynak seçimi:** `_tasarim/` altındaki asıl kaynaklar yalnız 9 dilim parçaları için kullanılır. Öteki görseller oyundaki WebP'den çevrilir; daha iyi bir kaynak varsa elle değiştirilmesi gerekir.
- **Kapsam dışı:**
  - `oyun-son/img` altındaki `.png` ve `.jpg` dosyaları: Unity bunları doğrudan içe aktarabilir.
  - CSS içine gömülü base64 görseller (yaklaşık 270 adet).
  - `models/` altındaki dosyalar.
- **JS adlandırma:** JS dosyalarındaki adlar anahtar yolundan tahmin edilir. Küçültülmüş paketlerdeki (`pk-oyun-*.js`, `portraits.js`) 3 küçük görselin (tarayıcı WebP testi ve 1×1 GIF) anahtarı yoktur; bunlar sıra numarasıyla adlandırılır. `pk-oyun-*.js` içindeki birkaç görsel başka dosyalardaki görsellerin kopyasıdır.
- **Eski dosyalar:** Araç `unity/cikti/` klasörünü temizlemez. Silinen ya da adı değişen varlıkların eski dosyaları orada kalır. Temiz bir çıktı için klasörü silip aracı yeniden çalıştırın.
- **Rehberle sayı farkı:** Rehberdeki "39 .bin, ~2.857 base64 görsel" sayıları bugünkü depoyla tutmuyor. Bugün 35 `.bin` ve `b2d` dışında 41 JS dosyasında 1.918 görsel var. 2.857'ye yakın olan toplam, `b2d-*.js` dosyalarındaki 963 görsel de sayıldığında çıkıyor.


## T05 paket bütünlüğü

`--paket-sina` kaynak dizinlerden 24 R4 ve iki P24 paketinin 1.852 kaydını okur. R4 tam SHA-256, P24 kaynak URL’de verilen 10 haneli SHA-256 önekiyle denetlenir. Kit parçaları ayrıca kendi SHA-256 değerlerini taşır. Bu değerler bozulmayı saptar, kaynak sahipliğini doğrulamaz.

Her paketin kopyasında bir bayt değiştirilir. İlk parçanın negatif ve kaymış konumu, sıfır, taşan ve kesirli boyutu ile yanlış özeti ayrı ayrı sınanır. Hata paketi ve ilgiliyse anahtarı belirtmelidir. Bu işlem oyun dosyalarına yazmaz. Fable sürümünde paket veya kayıt sayısı değişirse önce yeni kaynakla kapsamı karşılaştır.

## T06 yerel pencere

`node unity/tools/karakter_sahnesi.mjs` iki halkın çerçeve ve başlık kesimlerini `oyun-son/css/astra.css` içinden okuyarak `dilimler.json` üretir. Sıra Elentha çerçeve, Kragmir çerçeve, Elentha başlık ve Kragmir başlıktır. Dosya parça adlarını ve sol, alt, sağ, üst kenarların kaynak boyutlarına oranlarını içerir. `--denetle` ile denetledikten sonra editörde yerel karakter sahnesini yeniden kur. AndroidYerel bu adımı derleme öncesinde çalıştırır.

Yerel kurulum dört parçayı `Assets/_Korant/Karakter/YerelPencere.spriteatlasv2` içinde paketler. Elentha ve Kragmir için yerel kaynakları kullanır. Genel arayüzün aynı boyuttaki görselleri ve kesimleri farklı olabilir. Kurulum ad sırasını, atlas üyeliğini, kenarları ve piksel yoğunluğunu denetler. Çanta, örs ve yol kartları aynı çerçeve referansını paylaşır. Eşya simgeleri hâlâ sayfa bazında yüklenir.

Editörde ikinci kurulumda da dört sprite bağlandığını kontrol et. İki halkta çanta ve örsü sırayla aç, sayfa değiştir ve kapat. Frame Debugger ile çerçevedeki atlas dokusunu, Profiler ile bellek ve çizim çağrılarını incele. Özellikle başlık köşelerini ve hücre kenarlarını farklı çözünürlüklerde karşılaştır. Bu kontroller cihazda henüz yapılmadı.

`python3 unity/tools/yazi_dogrula.py` için Python 3 ve fontTools gerekir. Test, yerel kurulumun seçtiği TTF dosyalarında Türkçe harfleri ve yerel menü kaynaklarındaki sabit karakterleri arar. Dinamik metinler, gerçek glif boyutu, taşma, renk ve kenar kalitesi cihazda ayrıca kontrol edilir.

## T11 karakter oluşturma ve seçim

1. Depo kökünde `node unity/tools/js_esitle.mjs --denetle` çalıştır. Ad önerisi için aynı hece havuzları ve kurallar kullanılır. Araç, webdeki `js/ad-zar.js` modülünün yalnızca `roster.js` içe aktarma yolunu Unity dizinine uyarlar. Ad önerisi kendi rastgele sayı üretecini kullanır. Kayıtta son kontrolü `char.create` yapar.
2. `node unity/tools/karakter_sahnesi.mjs` ve ardından aynı komutu `--denetle` ile çalıştır. FFmpeg için SVG çözme (librsvg) ve gblur filtresi gerekir. Araç, kahraman-renk.js yerleşimlerine göre 16 gövde, 4 bölgesel düzeltme, 9 saç ve 6 sakal ile renk maskelerini hazırlar. Düzeltmeler ilgili gövdeye işlenir. Üretilen 31 gzip paketi `Resources/KorantFigur` altındadır. Yerel `gorunus.json` her paketin girdi ve çıktı özetlerini saklar. Üretilen dosyalar Git'e eklenmez.
3. `dotnet run -c Release --project unity/tools/MotorTest -- --gorunus` ile 16 kimliğin geçişlerini, ad kurallarını, üç yuvayı ve yeniden açılışı sına. `--resim` ile gerçek katmanları yükle ve her kimlikte saç, sakal ve renk değişikliklerini karşılaştır. İki test de `yerel_dogrula.sh` içinde çalışır.
4. Editörde yerel sahneyi yeniden kur. Oluşturma, seçim, çanta ve Mühürlü Oda aynı 2B önizlemeyi paylaşır. Kapüşonlu erkek suikastçının saç seçimi saklanır. İki halkta klavye, hızlı sekme geçişi, göz ve saç hizası, eski kayıt, bellek ve kare süresini cihazda kontrol et. Piksel karşılaştırması yalnızca değişimleri sınar. Görsel kabul ve 3B model kontrolü ayrıca yapılır.

## T21 ve T42 profil

`karakter_sahnesi.mjs` 146 yaratığı aynı kaynak önceliğiyle çıkarır. `Resources/KorantSefer` içindeki 40 sefer rakibinin her biri portre olarak da kullanılır. Karakter kartında Profil düğmesiyle portre seçimine geç. Kendi kahramanın ve ansiklopedide karşılaştığın yaratıklar altışarlı sayfalarda görünür. Arşiv ve kilit kartları seçim komutu üretmez.

`dotnet run -c Release --project unity/tools/MotorTest -- --profil` iki halkta seçimleri, süre sınırlarını ve kalıcı hakları sınar. Görünen çerçevede oyuncunun seçimi, dünya payesi, sezon unvanı ve üyelik sırasıyla değerlendirilir. Unity ve Android’de sayfa değiştir, seçili yaratıkla aynı rakibin sefer önizlemesini açıp kapat ve karakter değiştir. Dokunun korunmasını, yüz kesimini, çerçeve taşlarını, yazıları ve sesleri kontrol et. Cihazda doku belleğini ayrıca ölç.

Profil ve kariyer sekiz kart gösterir. Ekipman sayfaları webdeki 13 yuvayı aynı sırayla 8 ve 5 olarak ayırır. `--canta` iki halkta her kartın örnek kimliğini, simgesini ve ayrıntısını çantayla karşılaştırır. `--profil` eski kayıtta Şan hesabını, en üst rütbeyi, zafer ve örs oranlarını sınar. Unity’de ikinci yüzüğü aç, nitelik sayfasını değiştir ve Geri ile ekipmanın ikinci sayfasına dön. Fiziksel geri tuşunu da dene.

## T37 iki başkent

`karakter_sahnesi.mjs` Elentha ve Kragmir için karakter kartı, şehir başlığı, kaynak grubu, sohbet çerçevesi, alt kısayollar ve savaş düğmesini KIT paketinden çıkarır. Savaş düğmesinin üzerine gelme ve basma görselleri de aynı pakettedir. Kaynak ve alt kısayol simgeleri `diyar-simgeleri.webp` içindeki 104 × 82 hücrelerden okunur. İki halkın 24 hücresi kullanılır. Şehir başlığına dokununca açılan tek sayfalık menüde zarf Posta, kupa Başarımlar ve unvanlar, dişli Ses ayarları düğmesini gösterir. Aynı sayfadan Yetenekler, Topluluk ve Karakter seçimine geçilir. Düğmeler hedef koduna göre eşleştirilir. Eksik, yeni veya yinelenen bir hedef geldiğinde standart sayfalı liste açılır.

- `dotnet run -c Release --project unity/tools/MotorTest -- --harita` 12 güvenli ekran ölçüsünde iki halk, öğretici durumları, üç konum, sürükleme ve çentik payını sınar. 500 × 300 ve üzerindeki deneme alanlarında levha ve düğmelerde 44 piksel alt sınırı aranır.
- `--rehber` iki yeni karakterle kayıt değerlerini ve şehir menülerini sınar. Kervan denemesi yalnızca geçici yerel kayıttaki oyun içi Yakutu kullanır. Gerçek para ve sunucu bağlantısı yoktur.
- `--resim` göz hattını denetler. Portreyi insan gözüyle kontrol et. Özellikle Kragmir rozetinin kenarı, uzun Türkçe adlar, Ansiklopedi yazısı, levha konumu, sürüklemeden sonra yanlış tıklama, Savaş odağı ve alttaki sohbet alanını Unity’de ve cihazda doğrula. Bu testler tek başına görsel kabul sağlamaz.

## Yerel Unity sesleri

`node unity/tools/varlik_cikar.mjs --unity-ses` yalnız sesleri doğrudan `Assets/_Korant/Ses/Resources/ses` altına çıkarır. `yerel_dogrula.sh` bu adımı Android derlemesinden önce çalıştırır. Web dosyaları ve ortak varlık listesi değişmez. Araç her sesi çözer, sessiz kayıtları, süreleri ve çıktı özetlerini kontrol eder. FFmpeg sürümü farklıysa bayt farklarını kaynağa karşı incele. Üretilen WAV ve MP3 dosyaları depoya eklenmez. Müzik lisansı, Türkçe replikler ve web olay eşlemesi pakete girer. Dört zemin sesi için henüz yürüyüş olayı yok.

`dotnet run -c Release --project unity/tools/SavasTest` T15 kapsamında gerçek savaş çizelgesindeki ses seçimlerini ve atlamayı denetler. Fiziksel dinleme, müzik döngüleri, bellek, bekleme ve Android’de kesinti sonrası geri dönüş cihaz kontrolünde kalır. Karakter seçimi, oluşturma ve şehir menüsünde genel ses ile Arayüz, Savaş, Ortam, Müzik ve Seslendirme ayarlanır. Eski sessiz tercihi korunur. Değişiklikler anlık uygulanır, kapatırken ve uygulama arka plana geçerken saklanır.

`dotnet test -c Release unity/tools/ArayuzTest` iki halkın 36 repliğini web haritasıyla karşılaştırır. Aynı kişinin karşılama aralığı 120, onay aralığı 8, veda aralığı 4 saniyedir. Veda, selam verilen ve 1,5 saniyeyi geçen ziyaretlerde çalar. Başarılı örs güçlendirmesi demirci onayını, yerel dükkân alımı tüccar onayını kullanır. Gerçek cihazda sessiz başlatma, konuşma sırasında müzik ve ortamın kısılması, kaydırıcılar, pencere odağı ve geçişte tek replik ayrıca sınanır.

### T48/T59 · Android yazı girişi

İki halkta karakter adı, yerel sohbet, klan adı ve ilan fiyatını gerçek klavyeyle dene. Ad önerisini değiştir, Türkçe harfleri düzenle. Klavye açılırken, açıkken ve kapanırken geri tuşunu ayrı ayrı dene. İlk basış metni koruyup düzenlemeyi bitirmeli. Sonraki basış açık ekranın geri işlemini yapmalı. Bitti tek başına mesaj göndermez, karakter veya klan oluşturmaz, ilan vermez. Klan ve ilan için ayrıca onay gerekir. Arka plandan dönüşte ve başka kanala geçerken metnin doğru alana ait olduğunu doğrula.

880×406, 667×375, 568×320, geniş ve çentikli cihazlarda hem klavye alanının bildirilmediği hem de görünümün sistem tarafından daraltıldığı durumları kontrol et. İmleç, yazı, seçili alan ve Bitti görünmeli. Kapanışta alan eski yerine dönmeli. Donanım klavyesiyle girişte perde açılmamalı. ArayuzTest içindeki YaziGirisiTestleri yalnız koordinat, taslak ve geri kararını sınar.
