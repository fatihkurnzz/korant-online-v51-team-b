# 14 Aralık 2026 — kaynak düzeltmeleri ve uygulama kararı

Kullanıcı, 27 konu + Ek-01 danışması sonrasında **“Tamam kararını ver sonrada yap ne yapılacaksa”** diyerek karar ve uygulama yetkisi verdi. Bu kayıt yeni kabul veya test programı oluşturmaz. KD01–KD12 ve kapalı kabul çalışmaları yeniden açılmadı.

## Uygulanan kapsam

İlk taban `e05150e983c71c083b7a9d7672689a357bf0c53d` idi. Çalışma sırasında gelen görsel değişiklikleri korumak için kaynak düzeltmeleri `78b5f1b4bfb67523c2df7c81eed6aabf72626d37` üzerine taşındı; yayın paketleri bu tabandan yeniden üretildi.

| Madde | Uygulama |
|---|---|
| 01 | Bekleyen yerel kayıt için tek korumalı yazma işlevi; gizlenme/pagehide sırasında tamamlama. 250 ms birleştirme, oturum, bozuk kayıt, yedek ve kota davranışı korunur. Başarılı yedek yükleme ve açık reset sonrasında eski işlemler kapanışta kaydı geri yazamaz. |
| 02 | Renderer kuruluş hatası `DD_WEBGL_INIT` koduyla ayrılır; Türkçe/İngilizce WebGL başlatma mesajı gösterilir. Tam WebGL'siz oyun desteği eklenmedi. |
| 03 | Ortak reload sonucu pencere, sekme ve istek sırası hâlâ güncelse uygulanır. Kapanan onayın callback referansı temizlenir; mevcut Evet işleyicisinin önce aldığı callback korunur. |
| 04 | Duyuru budaması hem ekleme hem feed yolunda uygulanır. Kalıcı belgeler ve bekleyen ann işlemleri birlikte değerlendirilir. Son 30 kayıt korunur; eski büyük birikim 200 kayıt sorgu sınırı nedeniyle kademeli küçülür. Diğer koleksiyonların işlemleri korunur. |
| 05 | UTC+3 gün anahtarından bugünün ve dünün 13:00/21:00 duyuruları doğrudan üretilir. Üst bant davranışı değiştirilmedi. |
| 06 | İki paketleyici önce bütün çıktıları/metadata ve doğrulamaları hazırlar; geçici dosyalar tamamen yazıldıktan sonra hedefleri değiştirir, eski dosyaları en son temizler. Ana üreticide B2D, HUD21, ikili varlıklar, JS/CSS ve giriş belgesi aynı kapsamdadır. |
| 08 | Gizli kipte çıktı gizleme zorunlu varsayılandır; açık deneme ve denemede ayrıca gizleme bayrağı korunur. Doğrudan Python çağrıları da aynı sözleşmeye tabidir. |
| 09 | İlk düğme ASTRA indirmesini beklemeden hazırlanır. ASTRA başlangıcı ve ilk ekran koşulu tamamlanmadan ikinci aşama oyun modülleri kurulmaz; tek seferlik simge kurulumu korunur. Yeni varlık paketi eklenmedi. |
| 15, 17, 18 | CI kapsamı/SHA ifadesi, güncel ürün dalı ve kurulum girişleri düzeltildi. Eski submodule ve motor 90/91 metinleri tarihsel olarak etiketlenip korundu. |
| 20 | İsteğe bağlı sparse/partial clone örneği eklendi. Arşivler ve Git geçmişi korunur. |
| 25 | Saklanan sunucu belgesinde etkin olmayan ürün durumu, iki sayaç ve buildId kapsamı düzeltildi. Sunucu kodu veya davranışı açılmadı. |
| Ek-01 | Kurulum kayıtları ortamlarıyla uzlaştırıldı. Örnek/uygulama ortamı Batu'nun esbuild 0.28.2 / Acorn 8.19.0 / acorn-walk 8.3.5 üçlüsüdür. Fable'ın 8.18.0 kaydı tarihsel bağlamıyla korunur. Depoya yeni araç manifesti eklenmedi. |

`duyuru.js` için mevcut Unity kaynak kopyası aynı değişiklik kümesinde güncellendi. `test/css` ve `tools/paket` altındaki node_modules dizinleri ignore kapsamına alındı. İki kayıtlı kanıt yolu için `.log` istisnaları dar olarak eklendi.

## Erteleme kararları

- **07:** Olağan paket üretiminde kullanılmayan PostCSS aracı yeniden kullanılmadan önce güvenlik sürümü/lock birlikte ele alınacak; bu tur kurulmadı veya silinmedi.
- **10:** Servis çalışanı politikası gerçek barındırma koşuluyla birlikte değerlendirilecek.
- **11:** Aktif görsel çalışma sırasında toplu CSS/important temizliği yapılmayacak.
- **12:** Eski REV04 alt parçaları uygun sonraki varlık üretiminde; bu tur görseller yeniden paketlenmedi.
- **13:** Ölçülmüş maliyet olmadan Hızlı Av önbelleği eklenmeyecek.
- **14:** Hedef ortamın gerçek güvenli alan geometrisi görülmeden Çanta düzeni değiştirilmedi.
- **19:** Eski bağlantı arkeolojisi erteli; aşağıdaki eksik günlük durumu ayrıca kaydedildi.
- **21–24, 26–27:** Saklanan sunucu/PostgreSQL ve Unity ürün geliştirmesi yeniden açılmadı.
- **16:** Ürün dalını mevcut `28791303` silme/non-fast-forward kuralına alma kararı verildi. Bu bir GitHub yönetim ayarıdır; kaynak commit'i ayarın uygulanmış olduğuna kanıt değildir. İşlem sonucu ayrıca canlı kural üzerinden doğrulanmalıdır; zorunlu PR/inceleme kuralı eklenmesi kararlaştırılmadı.

## Dar doğrulama ve sınırlar

Yerelde oyun, tarayıcı oynanışı, savaş simülasyonu veya eski kabul/holdout koşucusu başlatılmadı; yeni geniş test programı kurulmadı. Gizli girdiler açılmadı. Push sonrasında depoda zaten var olan Unity CI otomatik çalıştı; aşağıdaki kayıt bu otomatik koşuyu ayrıca açıklar.

- 01/03: gerçek değişen işlevler, sentetik depolama/zamanlayıcı/promise/UI bağımlılıklarıyla **14** durumda kontrol edildi. Kota, kilit, resetten sonra geç dirty, yedekten sonra geç dirty, A→B→A, aynı sekme ve kapanan pencere kapsamı var.
- 04/05/08: **7** sentetik saklama/işlem, **6** takvim sınırı ve **6** gizleme durumu kontrol edildi. Gerçek holdout aracı veya girdisi çalıştırılmadı.
- 02/09: sahte renderer ve promise bağımlılıklarıyla hata ayrımı, iki tamamlanma sırası ve erken ret ele alımı kontrol edildi.
- 06: küçük sentetik üretimlerde derleme/bütçe/geç doğrulama ve geçici yazma hatalarının eski dosyaları koruduğu kontrol edildi. Başarılı REV04 örneği önceki üreticiyle bayt aynı çıktı verdi.
- Gerçek JS/CSS paket üretimi, kayıtlı esbuild **0.28.2** ile tamamlandı; üretici uyarısı yok. **158** çıktı karması ve ortak okuyucuyla kaynak karması eşleşti. Son tabanda yayın kümesi **508/511 dosya**. Taban commit de 508 dosyadır; net yayın dosyası artışı 0. İki JS paketi yeni karmalı adlarıyla eskilerinin yerini aldı.
- Son tabanın CSS paketleri, ses/görsel/model/font yolları korundu. Duyuru kaynağı ile izlenen Unity kopyası bayt aynı. Bu kontroller görsel kabul, cihaz performansı veya tam regresyon sonucu değildir.

Paketleyicilerde hedef dosyaların tek tek değiştirilmesi bütün kümeyi atomik yapmaz. Hazırlık/derleme/bütçe/geçici yazma hataları eski çıktıları korur; son değiştirme aşamasındaki süreç/güç/I/O kesintisi riski için yeni yayın mimarisi kurulmadı. İlk düğmenin erkene gelmesi toplam karakter ekranı süresinde ölçülmüş saniye kazancı sayılmadı; ASTRA hazır olmadan ilk tıklamada isteğe bağlı parıltı henüz bulunmayabilir.

## 26 eksik günlüğün durumu

`a776f5a4abf1f7d5dcedeca28e990bb7a89c7459` denetim manifestindeki 26 `.log` dosyasının özgün baytlarına bu ortamda ulaşılamadı. Elde bulunan `korant-v51-neon3-high-tam-teslim-temiz(1).zip` içinde doğrudan günlük yok. İçindeki farklı `team-b/neon3-high` dalına ait artımlı bundle'ın 40 blobu, 26 hedef SHA-256 ile karşılaştırıldı: **0 eşleşme**.

Bu dosyalar yeniden koşu yapılarak üretilmedi; manifest geçer göstermek için değiştirilmedi. Kurtarma için özgün makinedeki dosyalar veya aynı baytları taşıyan arşiv gerekir. `.gitignore` istisnası eksik dosyaları kendiliğinden geri getirmez.

## GitHub aktarımı ve mevcut CI eşlikçisi

Kaynak düzeltmeleri `488bacc6f8c524b0d0a49587afa5c7cec5238ac5` ile `team-b/batu-devam` dalına normal ileri güncelleme olarak aktarıldı. Uzak ağaç `7872a872b7a1a67141b1f149279d9816ad12942c`, yerelde doğrulanan ağaçla aynıydı. Sonrasında gelen Maelis güncellemesi bu commit'i içeriyor; aşağıdaki metadata eşitlemesi `927ce835dc2b79e599a973b48856ec12eee10303` üzerine uygulanıyor.

Var olan `unity-motor` CI, push nedeniyle otomatik çalıştı ([49387429714](https://github.com/fatihkurnzz/korant-online-v51-team-b/actions/runs/49387429714)). Kaynak kopyası, MotorTest, ArayuzTest ve SavasTest adımları geçti; EfektTest adımı üretilmiş `efekt_eslemesi.json` güncel olmadığı için durdu. Bu otomatik akış test/savaş örnekleri çalıştırır; bizim yerelde yeni kabul programı başlatmadığımız beyanıyla karıştırılmamalı.

Kök neden önceki tabanda da bulunan kaynak özeti sapmasıdır: JSON `822adac09732d12b`, aynı altı kaynağın üretici sözleşmesine göre karması `b722642c75a707e8`. Bu kaynaklar ve üretici `78b5f1b4 → 488bacc6` arasında değişmedi; `engine3d.js` bu özete katılmıyor. Mevcut `efekt_eslemesi.mjs` üreticisiyle yeniden yazımda **yalnız kaynakOzeti alanı değişti**. 476 anahtar, 65 tanım, 22 şerit ve diğer JSON alanları aynı kaldı. Test beklentisi, test kodu veya denetim eşiği değiştirilmedi.

Bu metadata eşitlemesi için web varlıkları/paketleri yeniden üretilmedi; son Maelis değişiklikleri korundu. Sonraki mevcut CI sonucu kendi SHA'sı üzerinden ayrıca okunmalıdır.
