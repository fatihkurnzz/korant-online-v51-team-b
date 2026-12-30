# Astra'ya verilecek metin

Aşağıdaki çizginin altını kopyalayıp ZIP dosyasıyla birlikte Astra'ya gönder.

---

**Korant Online** projesini senin üzerinden bitireceğim. Bu pakette oyunun bütün ayarları var: eşyalar, takılar, eşya bonusları, yükseltme, sınıflar ve uzmanlıklar, yetenekler, karakter denge hesabı, can ve mana, element hasarı ve dirençler, görevlerin verdiği eşyalar, düşmeler ve öteki bütün ödüller. Görevin, bu sistemleri **birebir aynı davranacak biçimde kurmak**.

## Görev paylaşımı
- Bu pakette **görsel yoktur**: resim, 2D, 3D, model, ikon, animasyon, efekt, ekran düzeni ya da renk bilgisi bulamazsın. Bu paket görseller hakkında hiçbir şey söylemez; görsel işlerini seninle ayrıca konuşacağım.
- Pakette şunlar da **yoktur**: hikâye metinleri, sohbet, klan yönetimi, ödeme altyapısı, yakut satış paketleri ve etkinliklerin takvimi ile eşleştirmesi. Bu işlerin yalnız **ödülleri ve bonusları** vardır. Gerisi gerekirse bana sor.
- Buradaki sayılar, kurallar, adlar ve kimlikler ise **değişmeyecek**. Kendi yorumunla denge ayarı yapma, yetenek ekleme ya da çıkarma, sayı yuvarlama.
- Pakette olmayan ya da çelişen bir şey görürsen uydurma. Not al ve bana sor.

## Oyun
Mobil, **sıra tabanlı** rol yapma oyunu. Her birimin sıra sayacı vardır; sırası gelen tek hamle yapar. Beklemeler ve durum süreleri tur sayar, saniye değil. 2 halk, 4 sınıf, 8 uzmanlık, en yüksek seviye 65.

## Okuma sırası
1. `01_OYUN_VE_STRATEJI.md`: oyunun mantığı ve uzmanlıkların oynanışı
2. `02_SAVAS_KURALLARI.md`: sıra, hedef, hasar formülü, elementler, dirençler, bütün durumlar
3. `03_ESYALAR.md`: eşyalar, statlar, yükseltme
4. `04_SINIFLAR_VE_YETENEKLER.md`: nitelikler, karakter formülleri, uzmanlıklar, bütün yetenekler
5. `05_YARATIKLAR_BOLGELER.md`: yaratıklar ve bölümler
6. `06_DUELLO_EKI.md`: bire bir savaşın ek denge çarpanları (en son, isteğe bağlı)
7. `07_ACIK_SORULAR.md`: bana sorman gereken noktalar
8. `08_DENGE_OLCUMU.md`: bugünkü dengenin ölçümü. Yalnız bilgidir, **kendiliğinden uygulama**
9. `09_CARPANSIZ_OLCUM.md`: gizli çarpanlar kapalıyken aynı testler. Bu da yalnız bilgidir, **çarpanları kendiliğinden kaldırma**
10. `10_YENI_OLCUM_VE_ONERI.md`: 27 Aralık'taki yeniden ölçüm ve öneriler. Onaylanmadı, **kendiliğinden uygulama**
11. `12_ESYA_KAYNAKLARI_VE_GOREVLER.md`: hangi görev hangi eşyayı verir, ötekiler nereden düşer ya da alınır, bütün ödüller
12. `13_OTEKI_BONUSLAR_VE_DENEYIM.md`: Şan Divanı, başarımlar, han, klan, halk ve Premium bonusları; deneyim ve enerji
13. `11_OYNANIS_VE_TEKRAR_OLCUM.md`: 1'den 65'e oynanan 64 karakterin sonuçları ve büyük denge ölçümü (seviye, eşya, yetenek, sınıf, uzmanlık), hepsi evcil hayvansız. Yalnız bilgidir, **kendiliğinden uygulama**

Sonra `veri/` klasöründeki JSON dosyalarını oyununun veri kaynağı yap. Değerleri elle yeniden yazma, dosyadan yükle.

## Yanlış anlaşılması en kolay kurallar
1. **Element direnci yüzde değil puandır:** 1 puan = %0,35, 20 puan = %7. Ateş, yıldırım, buz, zehir ve büyü direnci için geçerlidir. Silah savunmaları (kılıç, balta, mızrak, hançer, ok, topuz, asa) ise yüzdedir.
2. **Yıldırım direnci iki iş yapar:** yıldırım hasarını ve yıldırımla kilitlenme şansını aynı oranda düşürür. %5 şans, 20 puan dirençte %4,65 olur.
3. **Ateş / Yıldırım Direnci yetenekleri** eşya direncinin %40 tavanına girmez; kalan hasara ayrıca çarpılır.
4. **Zırh** güçlendirmesi düz savunmadır, yalnız fiziksele işler, birikmez ve Kırık Zırh gelince silinir.
5. **Saldırı Artışı** yalnız fiziksel hasarı %20 artırır. **Güçlenme** ise saldırı ve büyüyü %30 artırır.
6. **Savaşçıda Güç**, silahın saldırısıyla çarpılır: her puan silah saldırısının %3,156'sı. Dağıtılan puan, eşya ve Güç Artışı için aynıdır.
7. **Dayanıklılık:** dağıtılan her puan 15 can; eşyadan gelen puan sınıf ve seviyeye göre başka bir tabloya bakar.
8. **Durumlar birikmez**, süre ve değerin büyüğü kalır. Süre, durumu taşıyanın kendi turlarıyla azalır.
9. **Körlük** turla değil kullanılan yetenekle azalır; yalnız tek hedefli yeteneği şaşırtır. Karşı tarafta tek kişi varsa hedef değişmez. Bunu veren tek yetenek Suikastçı'nın Kör Etme'sidir (`hancer11`).
   **İsabet, kaçınmanın tersidir:** yalnız fiziksel vuruşta hedefin kaçınmasından düşer. Zararlı etkilerin şansına **eklenmez**, büyüye işlemez.
10. **Görünmezlik** düşmana yetenek kullanınca biter; toplu ve rastgele yetenek görünmeze değer.
11. **Resurrection:** %60 can ve %60 mana, eski beklemeler sürer, o tur oynayamaz ama vurulabilir.
12. **Hız askıdadır:** herkes eşit sıklıkta oynar.
13. Kuşanma şartını tutmayan eşya hiçbir değer vermez.
14. **Verilen hasardan mana** (`mpRec`): manayı vuran kazanır, vurulan değil.
15. **Eşsiz eşya erken takılabilir**, bu bir hata değildir. Çok nadir düşer ve yükseltmesi zordur: eşsiz +5, normal +7 ile aynı emek olmalıdır. Hangi eşyaların eşsiz sayıldığı `03_ESYALAR.md` 3.11'dedir.
16. **Su verme kaldırıldı.** `suVerilmis: true` satırları yalnız eski kayıtlar içindir; yeni oyuncu bu satırları hiç görmez.
17. **Görevden gelen eşya** alındığı an takılabilir, yükseltilmez, takas edilmez. Görev sayaçları baştan beri yapılanı sayar.
18. **Ganimet havuzu** yaratıkta yaratığın, ödülde oyuncunun seviyesine bakar. Düşme çarpanları (halk, Premium) yalnız olağan eşyayı etkiler; bey eşsizini ve taşı etkilemez.
19. Açıklama metni ile `etkiler` alanı çelişirse `etkiler` doğrudur.
20. **Bölge aşamaları seviyeyle açılır:** önceki aşamayı geçmek yetmez, `veri/bolumler.json` içindeki `acilmaSeviyesi` de gerekir (`05_YARATIKLAR_BOLGELER.md` 5.4). Geçilmiş aşama kapanmaz.
21. **65. seviyede kazanılan deneyim boşa gitmez**, Ustalığa yazılır; Ustalık güç vermez (`13_OTEKI_BONUSLAR_VE_DENEYIM.md` 13.13).

## Yapım sırası
1. Veriyi yükle, sayıları `veri/SAYIM.json` ile karşılaştır.
2. Karakter hesabını kur. `dogrulama/karakter_ornekleri.json` içindeki 120 karakterde can, saldırı, büyü, savunma, kritik, mana ve dirençler **aynı** çıkmalı.
3. Hasar, durum, şifa ve hedef kurallarını kur. `dogrulama/hamle_ornekleri.json` içindeki 1.232 hamlede hasar, emilen kalkan, şifa, durum, süre ve değerler **aynı** çıkmalı. Bu örneklerde durumlar sınama için elle kurulmuştur: ör. bazı hedeflere sınıfına bakılmadan %27 ya da %54 kaçınma verilmiştir; oyunda kaçınmayı yalnız `03_ESYALAR.md` ve `veri/` içinde yazanlar verir.
4. Sıra, tur başı, tur sonu, dalga, iksir ve yoldaşı ekle. `dogrulama/ornek_savaslar.json` içindeki üç savaşı hamle hamle izle.
5. Eşya yükseltme, parçalama, düşme, tüccar, seviye ve puan dağıtımını ekle. Su verme ve tozdan taş yapımı **yoktur**.
6. Yaratıkları, bölümleri ve otomatik savaşı ekle.
7. Ana görevleri, görev setlerini, çarkları, dükkânları ve öteki ödülleri ekle. `tablolar/esyalar/HER_ESYA_NEREDEN_GELIR.csv` ile karşılaştır: kaynağı olan her eşya oyunda gerçekten elde edilebilmeli.
8. Eşya dışındaki bonusları, deneyim eğrisini ve enerjiyi ekle.

`dogrulama/korant_hesap.py` kuralların çalışan örneğidir. `python3 dogrulama/dogrula.py` komutu onu örneklerle karşılaştırır ve "0 fark" yazar. Kendi kodunu aynı örneklerle sına.

## Bitti sayılması için
- 483 eşya ve 10.528 eşya satırı, 155 oyuncu yeteneği, 33 durum, 146 yaratık, 100 bölüm yüklü.
- 120 karakter ve 1.232 hamle örneğinde fark yok.
- Kapalı ve silinmiş yetenekler (`veri/yetenekler_kapali.json`) oyunda görünmüyor.
- 64 ana görevin ödülleri ve sınıfa göre set parçaları `veri/ana_gorevler.json` ile aynı.
- Kaynağı olmayan 82 eşyaya kendiliğinden kaynak konmadı.
- `07_ACIK_SORULAR.md` maddelerini bana sordun.

Başlamadan önce paketi okuduğunu, saydığın eşya ve yetenek sayısını ve varsa ilk sorularını kısaca yaz.
