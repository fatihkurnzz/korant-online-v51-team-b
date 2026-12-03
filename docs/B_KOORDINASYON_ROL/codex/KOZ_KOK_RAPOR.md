# B2-02 · Köz kök mekanizma sonucu

**BLOCKED · Toplam Köz kabul kapısı açık.** Arşiv tabanı `9f3b14e`.
Bu çalışma için bağımsız kabul tohumları kullanılmadı.

## 519 / 21 / 68 / 91 farkı

Dört ilerleme grubunun her birinde 64 yörünge, 1.152 baskın günü ve
73.728 savaş var. Sekiz uzmanlık, dört premium kademesi ve iki halk
aynı ağırlıkta. Eski 699 ödülün 425'i ilk gruptaki iki Platin Sur
yörüngesinden, 661'i ortalama hasarı en az %40 olan 197 baskın gününden
geldi. Eski ödül 256 oyuncunun yalnız 34'üne ulaştı.

İlk ve ikinci grubun Platin Sur oyuncuları, aynı seviyeye ulaştıktan
sonra farklı ekipmanla baskına girdi. Örnek olarak 40. gün ilk grupta
Nadir +5 mızrak ile saldırı 1.123, ikinci grupta Nadir +5 topuz ile 906.
Nadir yan statlar ve başka yuvalar da farklı. İki gün ve iki halkta aynı
savaş tohumlarıyla yapılan 4.096 yasal ekipman çaprazında bütün ekipmanın
değişimi hasarı **9,85–10,18 yüzde puan** artırdı. 2.048 ek savaşta
yalnız ana silahın etkisi **3,06–3,29 yüzde puan**. İlk aşamanın ekipmanı
taşındığında %50 eşiğini geçme sıklığı %25,4–35,9, diğer ekipmanla
%0 oldu. Her çapraz hücresinde aynı ekipman, iki başlangıç oyuncusunda
aynı hasar sonucunu üretti. Çapraz bulgu seçilen Sur senaryolarına aittir.

## Katmanlı doğrulama

54.618 yeni geliştirici savaşı, aynı 4.608 baskın gününde düşük/orta/yüksek
hasar katmanlarına sırasıyla 2/16/128 savaş ayırdı. Her günün beklenen
ödülü kendi savaş sayısına bölündü ve üç günlük hakla çarpıldı. Böylece
fazla örneklenen yüksek hasar günleri oyuncu veya gün ağırlığını artırmadı.
Her başlangıç ve ödül tohumu doğrulandı. Yeniden örnekleme eski kural
toplamlarını dört blokta **23,180 / 1,242 / 4,148 / 3,938** buldu.
Mevcut kuralın oranı **2,658**, %95 blok aralığı **1,189–11,010**.

Yeni savaşlar aynı ekipmanda savaş rastlantısının açıklayamadığı
gruplar arası farkı yeniden üretti. Dört bağımsız ilerleme grubu,
koşullu savaş sayısının çok daha az olduğu bir üst örnekleme düzeyidir.
Bu ölçüm mevcut kuralın ve denenmiş eğrilerin hedef dışı kalmasını
saptadı. Bu dört grup üzerinden ±%5 eşdeğerliğini doğrulayacak güç
gösterilmedi. Geliştirici verisindeki adayların hiçbirine kabul verilmedi.

## Hassasiyet ve eğriler

Prototip bir Köz için 1.024.000 tam sayı birim kullanır. Eski binlik
`kozp` bakiyesi korunur, alt birim ayrı kalandır. Pozitif taban, taşma ve
JSON kayıt/yenileme kontrolü, mevcut geçerlilik/istismar kapıları, eşit
katkı puanına eşit ödeme ve gerçek katkı üreten ekipmana avantaj
regresyon testlerinde denetlendi. Üstel ve rasyonel eğrilerin Sv65
oranları sırasıyla yaklaşık **1,109** ve **1,094**, alt hedef **1,15**.

Arşivde 0,005 katkı puanı aralıklarında içbükey eğriler ve daha geniş
monoton eğriler arandı. Dört ilerleme bloğunun 256 eş olasılıklı
çekilişinde, mevcut ödeme tavanının üzerine çıkmasına izin verilen
monoton eğri dahi eşya nokta koşulları altında en iyi %95 blok aralığını
**0,189–1,811** yaptı. Aynı eğri yeni katmanlı savaşlarda
**0,196–1,702** verdi. Bu sonuç incelenen veri ve parçalı doğrusal
modelle sınırlıdır. Yanıtı daha hassas saklamak ölçülen grup farkını
ortadan kaldırmadı.

Kullanıcıya açık azalan getiri, rol adaleti veya bireysel ödül
sözleşmesini değiştirecek seçenekler [Neon karar kaydında](KOZ_NEON_KARAR.md).
Pozitif taban ve geçerlilik kuralları korundu. Üretim oyunu aynı Git
ağacında. Sabit nokta prototipi 4/4, mevcut Köz 39/39, eski replay
1.024/1.024, HTTP 4/4 ve PostgreSQL 8/8 geçti. Ham dosyalar ve yeniden
üretim kayıtları [kanıt dizininde](koz-kok-kanit/). İlk Köz kanıt dizini
ve Dot'un dondurduğu beş koşucu dosyası aynı Git nesnelerine sahip.
