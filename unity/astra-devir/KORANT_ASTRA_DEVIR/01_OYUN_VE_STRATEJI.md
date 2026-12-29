# 1. Oyunun stratejisi

## Oyun nedir
Korant Online mobil bir rol yapma oyunudur ve savaşı **sıra tabanlıdır**. Oyuncu gerçek zamanlı nişan almaz. Sırası gelen karakter tek hamle yapar: bir yetenek ya da temel saldırı seçer, hedefini belirler, sonuç kurallara göre hesaplanır. Kararların değeri şuradan gelir:

- **Ne zaman:** her yeteneğin tur cinsinden beklemesi vardır. Güçlü yetenek 4-8 tur geri gelmez.
- **Neyle:** her yetenek mana ister. Mana tur başına azar azar yenilenir.
- **Kime:** hedefin savunması, dirençleri, zayıflığı ve üstündeki durumlar hasarı değiştirir.
- **Hangi sırayla:** önce savunmayı kırıp sonra vurmak ya da önce güçlenip sonra büyük yeteneği atmak, aynı yeteneklerle çok farklı sonuç verir.

Bir hamlede tek yetenek kullanılır. İksir hamle harcamaz: oyuncu sırası gelince iksir içip ardından yeteneğini kullanabilir.

## Karakterin yapısı
- 2 halk vardır: Elentha (insan) ve Kragmir (ork). Savaş değerleri aynıdır. Rahip sınıfının adı Elentha'da Şifacı, Kragmir'de Şaman'dır.
- 4 sınıf, 8 uzmanlık vardır. En yüksek seviye 65'tir.
- Karakter savaşa **temel saldırı + 5 etkin yetenek** ile girer. Pasifler yer kaplamaz, açık olanların hepsi işler.
- 13 eşya yuvası vardır: sağ el, sol el, baş, gövde, omuz, el, ayak, 2 küpe, kolye, 2 yüzük, kemer.

| Sınıf | Uzmanlık | Rol | Uzmanlık ağacı | Ortak ağaç | Silah |
|---|---|---|---|---|---|
| Savaşçı | Sur Bekçisi | Tank | Siper | Öfke | Kılıç + kalkan |
| Savaşçı | Zırh Yaran | Saldırgan | Hücum | Öfke | Balta (teber) |
| Suikastçı | Ağu Ustası | Yakın suikastçı | Hançer | İz | Hançer |
| Suikastçı | Keskin Nişancı | Okçu | Yay | İz | Yay, arbalet |
| Şifacı / Şaman | Otacı | Güçlendirici | Rün Mührü (kutsama) | Şifa | Topuz, asa, kalkan |
| Şifacı / Şaman | Büyübozan | Zayıflatıcı | Kara Rün (lanet) | Şifa | Topuz, asa, kalkan |
| Büyücü | Alazcı | Ateş | Ateş | Buz | Asa |
| Büyücü | Boran Bilgesi | Yıldırım | Yıldırım | Buz | Asa |

Karakter yalnız **kendi uzmanlık ağacını ve sınıfının ortak ağacını** kullanır. Öbür uzmanlığın ağacı kapalıdır. Uzmanlık 10. seviyede seçilir.

## Ana taş-kâğıt-makas ilişkileri
| Güç | Karşısındaki çözüm |
|---|---|
| Yüksek savunma (levha zırh, Zırh, Sağlamlık) | Kırık Zırh, savunmayı yok sayan yetenek, savunma delme, büyü. Büyücünün büyüsü savunmanın %80'ini yok sayar |
| Element hasarı (ateş, yıldırım, buz) | Eşyadaki element direnci, Ateş / Yıldırım Direnci yeteneği, Direnç Mührü |
| Belirli bir silah sınıfı | O silahın savunması (kılıç, balta, mızrak, hançer, ok, topuz, asa savunması) |
| Kilit (Sersemleme, Donma) | Kilit direnci, Sakınma, yıldırım direnci (yalnız yıldırım kilidine), Arınma, Lanet Arındır |
| Güçlendirmeler | Sökme (Büyü Bozma, Karşı Büyü), Can Sömürüsü (Can Artışı'nı siler), Atak Kır (Güçlenme ve Güç Artışı'nı siler) |
| Can Artışı | Can Sömürüsü |
| Şifa ve can çalma | Çürüme (alınan şifa yarıya iner). Şu an hiçbir oyuncu yeteneği Çürüme vermiyor |
| Tek hedefli büyük vuruş | Görünmezlik, Himaye, Meydan Okuma, Kalkan, Kaçınma |
| Görünmezlik | Topluca ya da rastgele vuran yetenek, Görüş (Kurt Gözü) |
| Büyü gücü | Büyü Kırığı (Zihin Bulandırma), Büyü Direnci, mana silme (Mana Sökme) |
| Ölüm | Resurrection |

## Uzmanlıkların oynanışı
Aşağıdaki sıralar yeteneklerin gerçek değerlerinden çıkarıldı. Kural değildir; oyuncuya ve yapay zekâya yön vermek içindir.

**Sur Bekçisi (tank).** Savunma pasifleri (Engelleme %10, Mıhlama %15, Kalkan Duvarı %20) aynı gruptadır, yalnız en güçlüsü işler. Element direnci pasifleri (Direnç %6, Dayanım %12) toplanır. Taş Duruş üç tur 100 düz savunma verir. Omuz Darbesi (ağaç puanı 30) canavara saldırının 1,8 katı vurur; oyuncuya kullanılamaz. Takımda Bağlama ile düşmanı üstüne çeker, Kışkırtma ile iki düşmanı kendine kilitler, Feda ile bir yoldaşın canının %35'ini geri verir. Taşkın Öfke azami mananın yarısını yakıp canın %25'ini getirir.

**Zırh Yaran (saldırgan).** Neredeyse bütün ana yetenekleri savunmanın %15-50'sini yok sayar. Açılış: Güç Toplama, sonra Bacak Biçme (%50 şansla 2 tur Sersemleme), sonra Kılıç Halesi, İleri Saplama, Kılıç Dansı. Yüksek savunmalı hedefe Zırh Del, Parçalama ve Şok Dalgası; düşük savunmalı hedefe yüksek çarpanlı olanlar. Güç Toplama'nın değeri eldeki silahın saldırısıyla büyür.

**Ağu Ustası (hançer).** Tek hedefi hızla eritir. Büyük pencere: Gölge Pusu (2 tur +%25 kritik), Kurt Gücü (fiziksel +%20), ardından Ölümcül Saplama (x3, kendi +%30 kritiği) ve Kanlı Pençe. Kan Emme ve Can Sökme canını toplar. Tehlikede Saklanma: hem Sakınma hem Görünmezlik verir; düşmana yetenek kullanınca Görünmezlik biter. Kör Etme kalabalık düşmanda değerlidir: kör olan düşmanın sıradaki tek hedefli yeteneği başka birine gider. Tek rakibe karşı Körlük boşa gider, geriye Zayıflık kalır.

**Keskin Nişancı (yay).** Kalabalığa karşı en geniş araç setine sahiptir: Ok Yağmuru, Kavisli Atış, Patlayıcı Ok toplu; Çoklu Atış ve Engerek Oku rastgele. Tek hedefe Gölge Oku, Karşı Atış (x2, kendi +%50 kritiği), Tam İsabet, Güdümlü Ok. Ateş Oku ve Zehirli Ok hasarı tura yayar, Yıldırım Oku %30 şansla kilitler. Az düşman kaldığında rastgele atışların hepsi aynı hedefe gider.

**Otacı (güçlendirici).** Üç ayrı güçlendirme hattı vardır: Zırh (50'den 300'e), Can Artışı (250'den 1.500'e, bir de azami canın %60'ı), Güç ve Direnç Mührü. Aynı hattan ikincisi birikmez, büyüğü kalır; bu yüzden her hattan yalnız en güçlü açık yetenek taşınır. Can Artışı canı da aynı kadar yükseltir, yani hasardan sonra atılırsa şifa gibi de çalışır. Topuz Vuruşu, Ezici Vuruş ve Sarsıntı Dalgası yalnız yaratıklara işler.

**Büyübozan (zayıflatıcı).** Takımın hasarını açar: Zırh Kırma ya da Toplu Zırh Kır, ardından fiziksel vurucular. Büyücüye karşı Zihin Bulandırma ve Mana Sökme, Otacı'ya karşı Can Sömürüsü ve Büyü Bozma, fiziksel vurucuya karşı Atak Kır. Uyutma'nın oyuncuya karşı şansı %20'den başlar, kilit direnci düşürür. Resurrection savaşı çevirebilen tek diriltmedir. Kara Darbe, Gölge Patlaması ve Lanet Dalgası yalnız yaratıklara işler.

**Alazcı (ateş).** En yüksek büyü hasarı. Ateş Asası pasifi element hasarını %15 artırır. Yakma ucuz ve 1 tur beklemelidir, üç tur yanık bırakır. Ateş Duvarı tek hedefe, Göktaşı Düşüşü herkese büyük vuruştur. Ateş Direnci yeteneklerini kendine ya da bir yoldaşa atabilir.

**Boran Bilgesi (yıldırım).** Kontrol ve hasar. Felç Etme %80, Elektrik Şoku %40, Yıldırım Çarpması %40, Şimşek Dikeni %30 şansla kilitler. Öbür yıldırımların hepsinde %5 vardır. Zincir Yıldırım ve Yıldırım Halkası her düşmana dörder kez vurur. Karşı Büyü bir güçlendirme söker.

**Ortak ağaçlar.** Öfke: güç ve can. İz: saklanma, zırh, arınma, görüş. Şifa: tek ve toplu can. Buz: dondurma (Buzul Işını %40, Buzul Halkası %35) ve kendine Sağlamlık.

## Takım kurmanın mantığı
1. Bir ön hat (Sur Bekçisi), bir güçlendirici ya da zayıflatıcı (Otacı ya da Büyübozan) ve hasar verenler.
2. Büyübozan zırhı kırar, fiziksel vurucular aynı tur penceresinde büyük yeteneklerini kullanır.
3. Otacı mühürleri, düşmanın büyük hamlesinden önce atılır. Ateşe karşı Ateş Direnci, yıldırıma karşı Yıldırım Direnci bir yoldaşa verilir.
4. Kilit sırası paylaştırılır: aynı anda iki kilit atmak boşa gider, çünkü aynı durum birikmez, yalnız uzun olanı kalır.

## Hazırlığın stratejisi
- Karşılaşmadan önce düşmanın zayıflığına göre element seçilir: zayıflığa vuran hasar %25 fazladır.
- Direnç takıları düşmanın elementine göre değiştirilir. Tek bir vuruşta silah savunması, element direnci ve büyü direnci birlikte toplanır ve tavan %40'tır; her şeyi tek dirence yığmak boşa gidebilir.
- Örste başarısız olan deneme **eşyayı yok eder**; taş, akçe ve Tav Közü de gider. +3'e kadar risk yoktur; Tav Közü +4 ve +5'i de kesin yapar, ama köz yalnız gerçek parayla ya da Pazar'da pahalıya alınır: denge **közsüz** oyuncuya göre kurulur. +6'dan sonra oyuncu eldeki eşyayı ancak yedeği varken basmalıdır: +8 ve +9 bir "son eşya" değil, çok yedekle denenen nadir bir hedeftir.
