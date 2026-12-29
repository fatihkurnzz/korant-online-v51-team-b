# 2. Savaş kuralları (eksiksiz)

Bütün oranlar burada yüzde olarak yazılır. Veri dosyalarında 0,20 = %20'dir. `yuvarla` yarımı yukarı yuvarlar. Sıra önemlidir: çarpanlar ve yuvarlamalar aşağıdaki sırada uygulanır. Çalışan hâli `dogrulama/korant_hesap.py` dosyasındadır.

## 2.1 Kurulum
- Savaşta iki taraf vardır: A (oyuncu) ve B (düşman). B dalga dalga gelebilir.
- Her birim tam canla ve tam manayla başlar, bütün beklemeler 0'dır. (Yalnız Avcı Seferi'nde can önceki savaştan kaldığı kadardır; toplanan yol özelliklerine göre düşman da %12, %25 ya da %37 eksik canla başlayabilir.)
- Her birimin bir **sıra sayacı** vardır. Başlangıç değeri 0-199 arası rastgele bir tam sayıdır.
- **Yaratığa karşı oynanan bütün kiplerde savaşa oyuncu takımı başlar:** takımdaki herkesin sayacına savaşın başında bir kez 1000 eklenir. Oyuncuya karşı kiplerde (Meydan, Canlı Meydan, Sancak, Hisar, Anıt) bu ek yoktur; kimin başlayacağını rastgele sayaç belirler.
- Sonraki dalgada gelen düşman da 0-199 arası sayaçla başlar; oyuncunun sayacı kaldığı yerden sürer.
- Dalga bitince yenisi gelir. Oyuncunun canı, manası, beklemeleri ve durumları **olduğu gibi kalır**; dinlenme yoktur. (Yalnız Sancak kipinde kontrol noktaları arasında takım dirilir; can ve mana tam dolar, beklemeler sıfırlanır, bütün durumlar silinir ve sıra sayacı yeniden 0-199 arası atılır.)

## 2.2 Sıra
1. Sayacı 1000 ve üstünde olan yaşayan birimlerden sayacı en yüksek olan oynar. Eşitlikte listede önce gelen oynar; yalnız Sancak ve Anıt'ta eşitliği son oynayan tarafın rakibi kazanır.
2. Oynayanın sayacından 1000 düşülür.
3. Kimse 1000'e ulaşmadıysa **herkesin sayacına 100 eklenir** ve yeniden bakılır.

**Hız şu an askıdadır.** Eşyadaki hız değeri, Çabukluk ve Yavaşlık sırayı etkilemez; herkes eşit sıklıkta oynar. Değerler veride durur, oyuna etkisi yoktur.

## 2.3 Bir turun akışı
**Tur başı** (kilitliyken de işler):
1. Birimin bütün bekleme süreleri 1 azalır.
2. Mana yenilenir: azami mananın %10-13'ü (sınıfa göre), tavanı aşmaz.
3. İksir beklemeleri 1 azalır.
4. Durumlar listedeki sırayla işler: Yanık, Zehir ve Kanama can düşürür; Yenilenme can verir. Birim ölürse tur biter.
5. Yoldaş varsa kendi aralığı geldiğinde hamlesini yapar.
6. Bey, öfke turunu geçtiyse her turunda bir öfke basamağı kazanır.
7. Sersemleme ya da Donma varsa birim hamle yapamaz ve doğrudan tur sonuna geçer.

**Hamle:** iksir (isteğe bağlı) ve bir yetenek.

**Tur sonu:** birimin üstündeki her durumun süresi 1 azalır, 0 olan silinir. İki istisna: (a) birimin **kendi kendine o tur verdiği** durum "taze" sayılır ve o tur sonunda azalmaz; (b) Körlük turla azalmaz.

Süre her zaman durumu **taşıyanın kendi turlarıyla** sayılır:
- Düşmana verilen "2 tur Yanık" iki kez yakar.
- Kendine verilen "2 tur Keskinlik", kullandığın turdan sonraki iki turunda işler.
- Yoldaşına verilen "3 tur Zırh", yoldaşın üç kendi turunun sonuna kadar sürer.
- "1 tur Sersemleme" düşmanın sıradaki bir turunu yok eder.

## 2.4 Yetenek kullanmak
- Şartlar: bekleme 0, yeterli mana, geçerli hedef.
- Kullanınca bekleme, yeteneğin bekleme sayısına döner ve bedel düşer. Bekleme 1 olan yetenek sıradaki turda yeniden kullanılabilir.
- **Mana bedeli** = yuvarla(temel mana x (1 + 0,045 x (seviye − 1))), en az 1. Sonuç tam yarımda kalırsa `manaSeviyeyeGore` tablosundaki değer geçerlidir. Temel saldırı bedava. Taşkın Öfke'nin bedeli azami mananın %50'sidir (yukarı yuvarlanır).

**Hedef kuralları (tek hedefli düşman yetenekleri):**
1. Kullanan Kışkırtılmış ise yalnız onu kışkırtana saldırabilir. Kışkırtan ölmüşse ya da görünmezse (görünen başka düşman varken) bu kural işlemez.
2. Yoksa Meydan Okuma taşıyan düşman varsa yalnız ona saldırabilir.
3. Yoksa görebildiği bütün düşmanlar seçilebilir.
4. Toplu ve rastgele yetenekler Meydan Okuma'ya ve Görünmezliğe takılmaz.

**Hedef türleri:** tek düşman · bütün düşmanlar · tek müttefik (kendisi olabilir) · bütün takım (kendisi dahil) · kendisi · ölü müttefik · rastgele düşmanlar (her vuruşun hedefi ayrı seçilir). "Rastgele 2 düşman" iki ayrı düşman demektir. "Düşmanların %50'si" yukarı yuvarlanır.

**Yalnız yaratıklara** işleyen yetenekler (Omuz Darbesi, Topuz Vuruşu, Ezici Vuruş, Sarsıntı Dalgası, Kara Darbe, Gölge Patlaması, Lanet Dalgası) oyuncu karakterine kullanılamaz.

**Çok etkili yetenek:** etkiler yazıldığı sırayla işler. Örnek: Felç Etme önce Sersemleme'yi dener, sonra vurur. Can Sömürüsü önce Can Artışı'nı siler, sonra Can Kaybı verir.

## 2.5 Fiziksel ve büyü
Her hasar etkisinin güç türü vardır:
- **Fiziksel (`atk`)**: saldırıdan hesaplanır. Savunma, Zırh ve Sağlamlık'a takılır. Kaçınılabilir ve yansıtılabilir (element yazmıyorsa).
- **Büyü (`mag`)**: büyü gücünden hesaplanır. Sağlamlık ve Zırh işlemez; çıplak savunma işler. Büyücünün büyüsü savunmanın %80'ini ayrıca yok sayar. Kaçınılamaz, yansıtılamaz.

Bir yetenek iki türü birden taşıyabilir. Asa Vuruşu 0,7 x büyü gücü buz hasarı ve ayrıca 1,4 x saldırı fiziksel hasar vurur; iki vuruş ayrı ayrı hesaplanır.

### Güç
```
durum çarpanı   = (Güçlenme varsa 1,30) x (Zayıflık varsa 0,70) x yoldaş çarpanları
fiziksel çarpan = (Saldırı Artışı varsa 1,20) x (Atak Kırığı varsa 0,80)

fiziksel güç = (saldırı + Güç Artışı değeri) x durum çarpanı x fiziksel çarpan
büyü gücü    = büyü x durum çarpanı
ateş ağacındaki büyü     = (0,8 x büyü + Alev Hasarı)     x durum çarpanı
yıldırım ağacındaki büyü = (0,8 x büyü + Yıldırım Hasarı) x durum çarpanı
```
Saldırı Artışı ve Atak Kırığı yalnız fiziksele işler. Büyü Kırığı varsa bu hesapta büyü önce azaltılır (2.11).

## 2.6 Hasar formülü
Bir vuruş şu sırayla hesaplanır:

**1. Kaçınma ve isabet.** Yalnız fiziksel ve elementsiz vuruşta denenir:

```
kaçma şansı = hedefin kaçınması - vuranın isabeti      (en az 0)
```

Kaçma tutarsa vuruş hiç işlemez: hasar vermez, yan etkisi de olmaz. Şans 0 ise zar atılmaz, vuruş kesin değer. İsabetin fazlası boşa gider; hasarı, kritiği ya da etki şansını artırmaz. Büyüde ve elementli vuruşta kaçınma da isabet de işlemez.

| Hedefin kaçınması | İsabet 0 | İsabet %20 | İsabet %50 |
|---|---|---|---|
| %5 | %5 kaçar | %0 | %0 |
| %27 | %27 kaçar | %7 kaçar | %0 |
| %53 (en çok: iki elde Çapulcu Dişi +9 ve Sıyrılma) | %53 kaçar | %33 kaçar | %3 kaçar |

**2. İşleyen savunma.**
```
savunma = (hedefin savunması + [fizikselse] Zırh değeri)
          x (Sağlamlık varsa ve vuruş fizikselse 1 + değer; değer yazmıyorsa 0,40)
          x (Kırık Zırh varsa 0,70)
          x (saldıran Büyücü ve vuruş büyüyse 0,20)
          x (1 − yeteneğin yok sayma oranı)
          x (1 − savunma delme, en çok 0,50)
```

**3. Kritik.** Şans = karakterin kritik şansı + yeteneğin eklediği + (Keskinlik varsa %25).

**4. Ana hasar.**
```
K = 120 + 3 x (saldıranın seviyesi − 1)
hasar = güç x yeteneğin çarpanı x K / (K + savunma) x (0,95 ile 1,05 arası rastgele)
```

**5. Çarpanlar (sırayla).**
| Koşul | Çarpan |
|---|---|
| Kritik | kritik hasarı (taban 1,50 + eşya ve pasifler) |
| Hedefin canı eşiğin altında (yeteneğin bitirici payı varsa) | 1 + pay |
| Hedefte Nişan | 1,20 |
| Zayıflık elementi (2.7) | 1,25 |
| Etkide element yazıyor (`el`) ve saldıranın element hasarı yüzdesi var | 1 + yüzde (Ateş Asası: 1,15) |
| Hedefte Büyü Direnci ve etkide ateş ya da yıldırım yazıyor | 0,80 |

**"Etkide yazan element" ile "zayıflık elementi" ayrıdır.** Direnç, element yüzdesi ve Büyü Direnci yalnız etkinin kendi `el` alanına bakar. Ağaçtan ya da silah efektinden bulunan element (2.7) **yalnız zayıflık çarpanı** içindir. Örnek: alevli kılıcın ana hasarı ateş direncine takılmaz, yalnız ek hasarı (2.8) takılır.

**6. Dirençler.** Üç sayı **toplanır**, tavan **%40**:
```
kesinti = saldıranın silah sınıfına karşı savunma
        + etkide yazan elemente karşı direnç
        + [vuruş büyüyse] büyü direnci
kesinti = en çok 0,40
```
Ateş ya da Yıldırım Direnci **yeteneği** bu tavana girmez, kalan hasara ayrıca işler:
```
kesinti = 1 − (1 − kesinti) x (1 − yetenek direnci)
hasar = hasar x (1 − kesinti)
```

**7. Hasar azaltma.** x (1 − hasar azaltma, en çok %50). Beyin öfkesi: her basamak +%50.

**8. Yuvarla**, en az 1.

**9. Himaye.** Hedefi koruyan varsa hasarın payı ona geçer.

**10. Kalkan** kalan hasarı emer. Biterse kalkar. Artan hasar candan düşer.

**11. Vuruş sonrası (sırayla):** can çalma, verilen hasardan mana, yansıtma, kritikte yanık, silah efektinin ek hasarı.

### Vuruş sonrası ayrıntılar
- **Can çalma:** candan düşen hasar x (yeteneğin payı + karakterin payı). Çürüme yarıya indirir.
- **Verilen hasardan mana** (`mpRec`): **vuran**, hedefin canından düşen miktar x pay kadar mana kazanır (yuvarlanır, en az 1; pay en çok %10; azami mana aşılmaz). Her hedef ve her vuruş için ayrı işler. Kalkanın emdiği, himaye edenin aldığı ve silah efektinin ek hasarı sayılmaz. Bu özelliği yalnız dört Şifacı silahı verir: Mabet Asası, Güneş Asası, Ak Yemin Asası (%5) ve Bozkurt Çekici (%2).
- **Yansıtma:** hedefin yansıtma payı varsa, fiziksel ve elementsiz vuruşta alınan hasarın o kadarı vurana döner. Dönen hasar kalkana, savunmaya ve dirence takılmaz. Hedefi öldüren vuruşta da işler. Vuranı öldürmez, en az 1 can bırakır.
- **Kritikte yanık:** set bonusu varsa kritik vuruşta o şansla 2 tur Yanık bırakır (hedef ölmediyse). Sakınma durdurmaz. Değeri güç x 0,35 x (1 + yanık yüzdesi).
- **Silah efekti:** 2.8.

## 2.7 Elementler
Dört element vardır: **ateş, yıldırım, buz, zehir**. Ayrıca elementsiz **büyü direnci** vardır.

| Element | Hangi hasarlar | Hangi direnç keser | Ek özelliği |
|---|---|---|---|
| Ateş (flame) | Ateş ağacı, Ateş Oku, Patlayıcı Ok'un ikinci vuruşu, alevli silah | Ateş direnci, Ateş Direnci yeteneği, Direnç Mührü | Yanık bırakabilir |
| Yıldırım (lightning) | Yıldırım ağacı, Kara Rün saldırıları, Yıldırım Oku, şimşekli silah | Yıldırım direnci, Yıldırım Direnci yeteneği, Direnç Mührü | Sersemletebilir. Yıldırım direnci bu şansı da düşürür |
| Buz (glacier) | Buz ağacı, Asa Vuruşu'nun büyü kısmı | Buz direnci | Dondurabilir. Oyuncu eşyalarında buz direnci yoktur |
| Zehir (poison) | Zehirli silahın ek hasarı | Zehir direnci | Zehir durumunun tur hasarına zehir direnci **işlemez** |

### Zayıflık
Her yaratığın bir zayıf elementi vardır (ateş, buz ya da yıldırım). O elementle vurulursa hasar x1,25 olur. Vuruşun elementi şöyle bulunur:
1. Etkide element yazıyorsa odur.
2. Yazmıyorsa ve hedef yaratıksa: ağacın elementi (ateş, yıldırım, buz); o da yoksa ve vuruş fizikselse **silahın efekti** (alev = ateş, şimşek = yıldırım, buz = buz).

Yani alevli kılıçla atılan düz bir vuruş, ateşe zayıf yaratığa %25 fazla vurur. Oyuncu karakterlerinin zayıflığı yoktur.

### Element hasarının kaynakları
1. **Yeteneğin elementi:** vuruşun bütün hasarını o elementten sayar.
2. **Asalarda Alev Hasarı / Yıldırım Hasarı / Element gücü:** büyünün gücüne düz eklenir (2.5). Element gücü Boran Bilgesi'nde yıldırıma, herkeste ateşe sayılır.
3. **Silahta vuruş başına ek element hasarı:** her değen vuruşun ardından ayrıca işler (2.8).

## 2.8 Silahtaki element hasarı
Efektli silahla her **canı düşüren** vuruştan sonra, hedef ölmediyse ek hasar gelir:
```
ek = yuvarla((candan düşen hasar x 0,01 + silahın ek element hasarı) x (1 − direnç)), en az 1
direnç = efektin elementine karşı eşya direnci (tavan %40), üstüne yetenek direnci 2.6'daki gibi işler
```
- Savunmaya ve kalkana takılmaz, kritik olmaz.
- Çok vuruşlu yetenekte **her vuruş için ayrı** işler.
- Büyü hasarından sonra da işler (silah kuşanılıysa).
- Sol eldeki silahtan ek element hasarının yarısı alınır (bütün sınıflarda). İki eldeki ek hasarlar toplanır.
- Karışık element efekti (Boynuz Arbalet ve Sarsan Topuz) hiçbir dirence ve zayıflığa takılmaz.
- Efektin elementi **sağ eldeki** silahtan gelir; iki eldeki ek hasarların toplamı o elementten sayılır. Sağ eldeki silahın efekti yok ama soldakinin varsa ek hasar zehir sayılır.

## 2.9 Direnç puanı: %7 kuralı
Element dirençleri (ateş, buz, yıldırım, zehir, büyü) **yüzde değil puandır**.

> **1 puan = %0,35 kesinti. 20 puan = %7.**

| Puan | Gerçek kesinti |
|---|---|
| 10 | %3,5 |
| 20 | %7 |
| 50 | %17,5 |
| 80 | %28 |
| 100 | %35 |
| 115 ve üstü (eşyada) | %40 (tavan) |

- Eşyada yazan puanlar toplanır, 0,35 ile çarpılır; pasiflerin verdiği element direnci (Siper: %6 ve %12) yüzde olarak **yalnız ateş, buz ve yıldırım** direncine eklenir, zehir ve büyü direncine eklenmez; her direnç en çok %40 olur.
- Ateş / Yıldırım Direnci yeteneği 20, 50 ya da 80 puan verir. **Eşya direncinin tavanına girmez**, ondan sonra ayrıca çarpılır. Aynı yetenek yeniden atılırsa büyüğü kalır.
- Örnek: eşyadan 20 puan (%7) ve yetenekten 20 puan (%7) birlikte 1 − 0,93 x 0,93 = %13,51 keser, %14 değil.

**Yıldırım direnci kilitlenmeyi de düşürür.** Yalnız yıldırım elementli yeteneğin Sersemletme şansı için:
```
şans = şans x (1 − yetenekten gelen direnç) x (1 − hedefin yıldırım direnci: eşya + pasif, en çok %40)
```
Örnek: %5 şans, hedefte 20 puan yıldırım direnci varken %5 x 0,93 = **%4,65** olur. Ateş direncinin kilide etkisi yoktur. İkinci çarpan yalnız oyuncu karakterinde işler; yaratığın kendi yıldırım direnci kilit şansını düşürmez.

**Anti-def (silah savunması)** yüzdedir, puan değildir: kılıç, balta, mızrak, hançer, ok, topuz ve asa savunması. Saldıranın **sağ elindeki silahın sınıfına** bakılır (silahsızsa Savaşçı kılıç, Suikastçı hançer, Şifacı topuz, Büyücü asa sayılır). %15 hançer savunması olan hedef, hançerle gelen her vuruştan (yetenekler dahil) %15 az hasar alır. Element direnci ve büyü direnciyle toplanır, tavan %40.

**Savunma delme** hedefin savunmasını düşürür, dirençlere dokunmaz. Bugün hiçbir eşyada yoktur; Çetin ve Yaman yaratıklarında vardır (%10 ve %20).

## 2.10 Durumlar: genel kurallar
- Aynı durum **birikmez**. Yeniden gelirse sürenin ve değerin büyüğü kalır.
- **Şans:** yetenekte yazan şans. İsabet eklenmez. Kilitlerde (Sersemleme, Donma): şans x (1 − hedefin kilit direnci). Uyutma'da hedef oyuncuysa şans %20'dir; onu da kilit direnci düşürür.
- Yıldırım ağacının Sersemletme şansına ayrıca en çok %10 eklenir: 0,3 x Yıldırım Hasarı / büyü.
- Hedefte Büyü Direnci varsa yıldırım elementli Sersemletme şansı x0,75.
- Şans hesabı sırası: temel şans → yıldırım payı → kilit direnci → Büyü Direnci → yıldırım direnci.
- Zararlı durum vuruş başına değil, vurulan **her hedef için bir kez** denenir (vuruşlar bittikten sonra). Yetenek üç kez vursa da Sersemleme bir kez denenir.
- **Sakınma** tutan zararlı durumu savuşturur ve biter.
- Hedef aynı hamlenin **bütün** fiziksel vuruşlarından kaçındıysa o yeteneğin zararlı durumu da işlemez.
- Ölen birimin bütün durumları silinir.

## 2.11 Zararlı durumlar (debuff)
| Durum | Etkisi |
|---|---|
| Yanık | Her tur başında can düşürür. Değer = güç x 0,35 x (1 + yanık yüzdesi). Ateş ağacında ayrıca x (1 + Alev Hasarı / büyü). |
| Zehir | Her tur başında güç x 0,25 |
| Kanama | Her tur başında güç x 0,30 |
| Sersemleme, Donma | Turunu kaybeder (kilit) |
| Zayıflık | Saldırı ve büyü −%30 |
| Kırık Zırh | Savunma −%30. Gelince hedefteki Zırh güçlendirmesi **silinir**; bitince geri gelmez |
| Atak Kırığı | Fiziksel hasar −%20 (büyüye işlemez) |
| Büyü Kırığı | Büyü Gücü niteliği −30. Büyücüde her puan, büyü yüzdeleriyle birlikte yaklaşık 3-4 büyü değerindedir; öbür sınıflarda ve yaratıkta büyüden düz 30 düşer. Büyünün hasarı, şifası ve kalkanı azalır |
| Nişan | Aldığı hasar +%20 |
| Çürüme | Aldığı şifa, yenilenme, can çalma ve can iksiri yarıya iner |
| Can Kaybı | Azami can −%20. Can yeni tavana kırpılır. Bitince azami can döner, kaybedilen can **dönmez** |
| Kışkırtılmış | Yalnız kışkırtana saldırabilir |
| Körlük | Sıradaki **tek hedefli** yeteneği, seçtiği dışında aynı taraftan rastgele birine gider; başka kimse yoksa seçtiğine gider (yani tek rakibe karşı Körlük etkisizdir). Toplu yetenekte ve kendine kullanımda hedef değişmez. Her kullanılan yetenek bir hak harcar; turla azalmaz. Oyuncu kör olduğunu bilmelidir. Veren yetenek: Kör Etme (`hancer11`), %80 şansla 1 yetenek; aynı vuruş ayrı bir zarla %80 şansla 2 tur Zayıflık da verir |
| Yavaşlık | Hız askıda olduğu için **şu an etkisiz** |

Tur hasarları (Yanık, Zehir, Kanama) değer olarak yetenek kullanıldığı anda sabitlenir. Sonra savunma, direnç, kalkan ve kritik işlemez.

## 2.12 Yararlı durumlar (buff)
| Durum | Etkisi |
|---|---|
| Güçlenme | Saldırı ve büyü +%30 |
| Saldırı Artışı | Fiziksel hasar +%20 (karakterin toplam saldırısı üzerinden, büyüye işlemez) |
| Güç Artışı | +15 Güç. **Savaşçıda** her Güç, silah saldırısının %3,156'sı kadar saldırı ekler; öbür sınıflarda düz +15 saldırı |
| Zırh | Yetenekte yazan kadar **düz savunma**, yalnız fiziksele. Birikmez, büyüğü kalır. Kırık Zırh gelince silinir |
| Sağlamlık | Savunma +%40 (Kışkırtma'da +%20), yalnız fiziksele |
| Büyü Direnci | Ateş ve yıldırım hasarı −%20, yıldırım kilidi şansı x0,75. Buza işlemez |
| Ateş Direnci, Yıldırım Direnci | 20 / 50 / 80 puan (2.9) |
| Keskinlik | Kritik şansı +%25 |
| Can Artışı | Azami can artar (düz sayı ya da oran). **Can da aynı kadar artar.** Bitince azami can iner, can yeni tavana kırpılır. İki farklı Can Artışı gelirse kayıttaki **sayısı** büyük olan işler: düz değer (örneğin 250) orandan (0,60) her zaman büyüktür. +250 varken %60 işlemez; %60 varken +250 gelirse onun yerine geçer. Yenilenince can yalnız aradaki fark kadar artar |
| Yenilenme | Her tur başında yazan kadar can (Yenileme: 100) |
| Kalkan | Yazan kadar hasar emer |
| Sakınma | Sıradaki bir zararlı durumu savuşturur ve biter |
| Görünmezlik | Göremeyen düşmanlar tek hedef olarak seçemez. Toplu ve rastgele yetenek değer. **Düşmana yetenek kullanınca biter.** Karşı tarafta görünen kimse yoksa görünmez hedef seçilebilir ama tek hedefli yetenek boşa gider |
| Görüş | Kurt Gözü: kullanan ve takımı görünmezleri görür ve onlara vurabilir |
| Meydan Okuma | Düşmanın tek hedefli yetenekleri ona gitmek zorunda |
| Himaye | Aldığı hasarın bir kısmını koruyan üstlenir (şu an hiçbir oyuncu yeteneği vermiyor) |
| Çabukluk | Hız askıda olduğu için şu an etkisiz |

## 2.13 Öbür etkiler
- **Şifa** = (güç çarpanı x büyü + hedefin azami canının oranı + düz can) x (1 + şifayı **verenin** iyileştirme yüzdesi), hedefte Çürüme varsa yarısı. Azami canı aşmaz. İyileştirme yüzdesi Yenilenme'ye, iksire, can çalmaya ve yoldaş şifasına işlemez.
- **Kalkan** = büyü x çarpan ya da azami canın oranı, x (1 + kalkan yüzdesi).
- **Temizleme:** bütün zararlı durumları siler.
- **Sökme:** önce Sakınma'yı, sonra en eski yararlı durumları yazan sayıda siler.
- **Belirli silme:** Can Sömürüsü yalnız Can Artışı'nı; Atak Kır yalnız Güçlenme ve Güç Artışı'nı siler.
- **Mana silme:** Mana Sökme 720 mana.
- **Diriltme (Resurrection):** ölü müttefik azami canının %60'ı ve azami manasının %60'ı ile döner. Beklemeleri ölürken kaç kaldıysa **oradan sürer** (ölüyken azalmaz). Dirildiği tur oynayamaz, sıra sayacı 0'dan başlar; ama hemen saldırıya açıktır. Üstünde eski durum kalmaz.
- **Kaçınma (Sıyrılma pasifi %5 + eşya):** toplanır, sonra vuranın isabeti düşülür (2.6). Yalnız düşmanın fiziksel ve elementsiz vuruşunda. Yaratıkların kaçınması yoktur. Avcı Seferi'nde seçilen kaçınma özelliği o seferde +%12 ekler.

## 2.14 Beyler ve öfke
- Fazlar: beyin canı fazın eşiğine inince üstündeki zararlı durumlar temizlenir, beklemeleri sıfırlanır ve Güçlenme (+%30, 99 tur) alır. Eşik yalnız doğrudan vuruşta denetlenir: Yanık, Zehir ve Kanama fazı başlatmaz. Bir vuruşta en çok bir faz geçilir. Sökme bu Güçlenme'yi silemez (kalan süresi 90 tur ve üstündeyken), ama Atak Kır siler.
- **Öfke turu** (bölüm beylerinde 110; öbür kiplerde 2.18'deki tabloda) geçince bey her kendi turunda bir basamak kazanır. Hasar x (1 + 0,5 x basamak). Basamağın sınırı yoktur; savaşın sonsuza uzamasını engeller. Tur sayısına iki tarafın turları birlikte girer.
- **Dünya Baskını'nın öfkesi farklıdır** ve yalnız 50. seviyenin üstündeki oyuncuya işler. Savaşın 36. turundan sonra beyin her turunda bir basamak, en çok 10 basamak. Basamak başına artış = %10 x (Sv − 50) / 15 (65. seviyede %10). Bu artışla tek vuruş hedefin azami canının %30'unu geçemez; vuruş artışsız da daha büyükse o hâliyle kalır.
- Beyin kilit direnci %60, yüzbaşının %40'tır.

## 2.15 İksirler
| İksir | Etki | Savaş başına | Bekleme |
|---|---|---|---|
| Can | Azami canın %30'u (Çürüme yarıya indirir) | 2 | 3 tur |
| Mana | Azami mananın %40'ı | 2 | 3 tur |

Hamle harcamaz. Can ve mana iksirinin beklemesi ayrıdır. **Kristal Nöbeti, birlikte savaş (parti), Meydan, Canlı Meydan, Sancak, Hisar ve Anıt'ta iksir yoktur;** öbür kiplerde vardır. Taşıma sınırı 99, başlangıçta 5 + 5. Fiyat = en az 10, yuvarla((10 + 2,6 x Sv + 0,1 x Sv²) x (mana iksirinde 0,9) / 5) x 5.

## 2.16 Yoldaşlar
6 yoldaş vardır (`veri/yoldaslar.json`). Yoldaş ayrı birim değildir, vurulamaz. Sahibinin her 3-4 turunda bir kendi hamlesini yapar: kalkan, şifa ve güç, kanama ya da vuruş. Gücü sahibinin saldırı ve büyüsünün büyüğüdür; hedefi canı en düşük görünen düşmandır.
- Yoldaşın vuruşu sahibinin vuruşu gibi hesaplanır: kritik, savunma delme, can çalma, verilen hasardan mana, silah efekti, kaçınma ve yansıtma işler. Kül Ejderi'ninki büyüdür, öbürleri fizikseldir.
- Gücüne Güçlenme, Zayıflık ve yoldaş çarpanları işler. Saldırı Artışı, Atak Kırığı ve Güç Artışı işlemez.
- Savaş Kurdu'nun kanaması kesindir, Sakınma durdurmaz. Yoldaş şifasını Çürüme azaltmaz.
- "1 tur" yazan yoldaş etkisi (Aslan'ın +%10 saldırısı, Domuz'un −%10'u) taşıyanın o anki ya da sıradaki turunun sonunda biter.
- **Yoldaş açıkken** sahibine sürekli can, saldırı/büyü %, savunma % ve kritik verir: `base` + `perLv` x (yoldaş seviyesi − 1). Aynı anda bir yoldaş açıktır ve yalnız kendi halkınınki kullanılabilir.
- En yüksek seviye 10; günde 3 besleme, besleme başına 40 deneyim, seviye için 100 x seviye deneyim, bedel 400 x seviye akçe.

## 2.17 Otomatik savaş
1. **İksir** (yalnız yaratığa karşı): canı %40'ın altındaysa can; manası %15'in altındaysa mana. Savaş bitmek üzereyse içmez. Can için şart: sırada başka dalga, birden çok düşman, bey ya da yüzbaşı olması ya da düşmanların toplam canının kendi azami canının %25'ini aşması. Mana için: sırada başka dalga olması ya da düşmanların toplam canının kendi azami canının %50'sini aşması.
2. **Bir hamle ileri bakar:** kullanabildiği her yetenek ve hedef için savaşın kopyasında hamleyi dener, sonucu puanlar, en yüksek puanı seçer. Düşmanın kaybettiği can, ölüm, kilit ve zararlı durum artı; kendi takımının can kaybı, ölümü ve zararlı durumu eksi puandır. Hasarsız yetenekte bekleme ve mana bedeli hafif ceza alır.
3. Üst üste iki kez hasar vermediyse hasar veren yeteneğe zorlanır.
4. Süren bir güçlendirmeyi yeniden atmak yasak değildir; puanı düşük kaldığı için genelde seçilmez. Akın'da ve Çetin/Yaman bey bölümlerinde, bütün takımın canı %50 ve üstündeyken yalnız hasar veren yetenek seçilir. Yalnız direnç veren yetenek, düşmanda o element yoksa kullanılmaz. Yalnız hız etkisi olan yetenek kullanılmaz.

Yaratıkların yapay zekâsı daha basittir: diriltme → şifa (müttefik %60, kendisi %55 altı) → güçlendirme (o etki bütün hedeflerinde zaten varsa atlar) → beklemesi en uzun hazır saldırı → temel saldırı. Tek düşman kaldığında, tek hedefli saldırısı varsa alan yeteneğini atlar. Hedefini belli bir şansla canı en düşükten seçer (olağan %35, azılı %50, yüzbaşı ve bey %60), yoksa rastgele.

Birebir puanlar `ekler/savas_motoru_okunur.txt` içinde `worth`, `smart` ve `ai` başlıklarındadır.

## 2.18 Savaşın bitişi ve kipler
- Bir tarafta yaşayan kalmayınca savaş biter. Dalga kaldıysa bitmez, yeni dalga gelir. Sancak'ta yalnız o nokta biter. Anıt'ta savaş bitmez, ölenler geri döner.
- Tur sınırına iki tarafın turları birlikte sayılır. Sınır dolunca oyuncu tarafı kaybeder. İstisnalar: Meydan ve Canlı Meydan berabere biter; Sancak ve Anıt'ın kendi kuralı aşağıdadır.

| Kip | Rakip | Tur sınırı | Öfke turu | Ayrı kuralı |
|---|---|---|---|---|
| Sefer (100 bölüm) | yaratık | 400 | beyde 110 | Olağan, Çetin, Yaman |
| Yeraltı Ocağı (60 kat) | yaratık | 400 | bey katında 110; 50. kattan sonraki bey katlarında 180 | Her 5 katta bir bey. 50. kattan sonra yaratık canı x(1,1 + 0,12 x (kat − 50)), saldırısı x(1,05 + 0,05 x (kat − 50)) |
| Kül Kulesi (65. seviye) | yaratık | 400 | bey katında 160 | Her 10 katta bir bey. Bütün yaratıkların **kilit direnci %85**, 80-100. katlar arasında %95'e çıkar. Can x0,6 x (1 + 0,04 x (kat − 1)), saldırı x0,7 x (1 + 0,025 x (kat − 1)); beyde ayrıca x0,81 ve x0,76. Beyin zayıflığı ve direnci yoktur |
| Mühürlü Oda | bey | 400 | 110 | **Rün tahtası** (aşağıda) |
| Avcı Seferi (25. seviye) | yaratık | 400 | - | Bir yol boyunca art arda savaşlar. **Kalan can bir sonraki savaşa taşınır**; yolda toplanan özellikler yalnız o seferde geçerlidir |
| Gök Yarığı (35. seviye, hafta sonu, günde 3) | yaratık | 400 | - | 3 dalga, son dalga bir seviye üstün |
| Kristal Nöbeti (46. seviye) | yaratık, sonunda bey | 400 | - | 15 dakikalık nöbette art arda savaşlar; her muhafızdan sonra saldırı, büyü ve savunma +%15 (en çok 2 kez) |
| Akın | yaratık | 130 | - | 12 dalga, her dalgada 5 yaratık (oyuncu seviyesi − 2, can x0,7, saldırı x1,15). 4 saatte bir, bir saat açık; günde 3 |
| Dünya Baskını (15. seviye, hafta sonu, günde 3) | tek bey | 60 | 36 (yalnız Sv 50 üstü) | Özel öfke (2.14) |
| Oba Avı (klan beyi) | tek bey | 60 | - | Zorluğu seçilir |
| Taş Yemini (30. seviye, haftada 1) | yaratık | 300 | 140 | Oyuncu + 3 yapay müttefik, 3 dalga |
| Destan savaşı | yaratık | 320 | 150 | Bölüme göre müttefik |
| **Kristal Nöbeti, parti hâli** (birlikte savaş; en çok 8 kişi) | yaratık, sonunda bey | 420 | - | 3 dalga, bey savaşı 1 dalga; hamle süresi 25 saniye. Oyuncuların birlikte yaratık kestiği tek kip budur |
| Meydan, Canlı Meydan | tek oyuncu | 45 | - | Dolarsa **berabere**; Canlı Meydan'da hamle süresi 15 saniye. Ek çarpanlar: `06_DUELLO_EKI.md` |
| Sancak Savaşı | sırayla 3 takım | 240 (nokta başına 80) | - | 3 kontrol noktası, 2 alan kazanır. Aralarda oyuncu takımı dirilir; can, mana ve beklemeler dolar |
| Hisar Kuşatması | her dalgada **tek** yapay oyuncu | 300 | - | Hep bire bir, art arda 4 rakip: seviyeleri −1, 0, +1, +2, donanım kalitesi %30'dan %75'e çıkar. Haftada 3. Yorgunluk erken başlar |
| Anıt Savaşı (20. seviye) | 4'e 4 | 20 raunt | - | Ortada iki tarafın da vurabildiği anıt vardır; ölen 5 raunt sonra döner |

**Açılış seviyeleri:** Meydan ve Akın 12, Dünya Baskını 15, Oba Avı (klan) ve Anıt 20, Avcı Seferi 25, Yeraltı Ocağı, Mühürlü Oda, Canlı Meydan ve Taş Yemini 30, Gök Yarığı 35, Sancak ve Hisar 40, Kristal Nöbeti 46, Kül Kulesi 65.

**Günlük haklar:** Avcı Seferi 2, Oba Avı 1, Gök Yarığı 3, Dünya Baskını 3, Akın 3, Sancak 5, Anıt 5. Bölümler, Yeraltı Ocağı ve Kül Kulesi'ne toplam günde en çok 100 giriş.

Her kipin dalgalarının nasıl kurulduğu, yaratık seviyeleri ve ödülleri `ekler/kipler_okunur.txt` içindedir.

- **Sancak Savaşı:** her noktanın 80 turu vardır. Süre dolarsa ortalama kalan can oranı (ölü = 0) yüksek olan taraf noktayı alır, eşitse kimse almaz. İlk iki noktayı alan olsa da üçü de oynanır; 2 nokta alan kazanır, kimse alamazsa berabere.
- **Anıt Savaşı:**
  - Yaşayan her karakter raunt başına bir kez oynar. Ölen 5 raunt sonra tam can ve mana, sıfır bekleme, sıfır sıra sayacı ve durumsuz döner.
  - Anıtın canı = iki tarafın 8 karakterinin büyük olan gücünün (saldırı ya da büyü) toplamı x 8 x seviye katsayısı (Sv 20-29: 0,555 · 30-39: 0,69 · 40-49: 0,842 · 50-59: 0,783 · 60-65: 0,812). Savunması karakterlerin ortalama savunmasının %30'udur. Vurmaz, kilitlenmez; Yanık, Zehir ve Kanama ona hasar vermez.
  - Her 5 rauntta bir azami canının %1'i onarılır.
  - Anıt yıkılınca hasarının en az %50,1'ini veren taraf kazanır. Bunu sağlayan yoksa ya da 20. raunt biterse: önce çok öldüren, o eşitse anıta çok vuran, o da eşitse B tarafı kazanır.
- **Grup oyuncu savaşı (Sancak, Hisar, Anıt):** şifayı **alanın** kendi 20. turundan sonra aldığı şifa 40 turda sıfıra iner (**Yorgunluk**; Hisar'da 12. turdan sonra 24 turda). Yenilenme, can çalma ve yoldaş şifası da aynı oranda azalır. Yeni dalga ya da noktada A tarafının sayacı sıfırlanır. Can Artışı'nın can dolduran kısmı x0,42'dir ve Yorgunluk oranıyla ayrıca çarpılır. Otacı'nın Zırh ve Can Artışı mühürleri birden çok kişiye gidince kişi başı değer x min(1; 0,8 / kişi) olur. Ayrıca uzmanlık çarpanı vardır: `06_DUELLO_EKI.md`. Yaratıklara karşı bunların hiçbiri yoktur.

**Rün tahtası (Mühürlü Oda).** Bu kipte oyuncu yetenek seçmez; 7 x 7 tahtada iki komşu rünü yer değiştirir. Beş renk vardır. Başlangıçta hazır üçlü yoktur ve en az bir geçerli hamle vardır; geçerli hamle kalmazsa tahta yeniden kurulur. En az 3'lü sıra oluşturmayan değişim geçersizdir. 4'lü sıra bütün satırı ya da sütunu, 5'li sıra o rengin tamamını patlatır; boşluklar yukarıdan dolar ve zincir sürer. Patlayan rün sayısı (n) hamlenin gücünü belirler:

| Renk | Etkisi |
|---|---|
| Kırmızı | Bu hamlenin hasarı +%6 x n |
| Mavi | Azami mananın 2 x min(%16; %2 x n)'i kadar mana |
| Yeşil | Azami canın min(%16; %2 x n)'i kadar can (Çürüme yarıya indirir) |
| Altın | Azami canın min(%16; %2 x n)'i kadar 1 tur Kalkan |
| Mor | Bütün beklemeler n / 3 (yukarı yuvarlanır) tur azalır; hasar +%3,5 x n; o an kullanılabilen **son** hasar yeteneği atılır (mor yoksa ilki; ilk sıra temel saldırı olduğu için pratikte temel saldırı) |

Zincirin ilkinden sonraki her patlaması hasara +%9 ekler. Hasar artışının toplamı en çok +%85'tir. Ardından yetenek kendiliğinden, listedeki ilk geçerli hedefe atılır.

**Haftanın zindan kuralı.** Avcı Seferi, Yeraltı Ocağı, Gök Yarığı ve Mühürlü Oda'daki bütün yaratıklar o haftanın kuralını taşır. Sıra her hafta ilerler, altı haftada başa döner. Element ve silah seçimini doğrudan etkiler:

| Hafta kuralı | Yaratığa etkisi | Oyuncunun karşılığı |
|---|---|---|
| Demir Deri | Savunma x1,3, can x1,1 | Savunma yok sayan yetenek, Kırık Zırh, büyü |
| Kızgın Sürü | Saldırı ve büyü x1,2, can x0,85 | Hızlı bitir, Zayıflık ver |
| Tez Ayak | Kritik şansı +%10 (hız askıda) | Zırh, Kalkan |
| Kor Kabuk | Ateş direnci +%30, zayıflığı **buz** olur | Buz ağacı |
| Ayaz Kabuk | Buz direnci +%30, zayıflığı **ateş** olur | Ateş ağacı, alevli silah |
| Kalkan Duvarı | Kılıç, balta ve hançer savunması +%20 | Mızrak, topuz, yay ya da büyü |

Yaratığın direnci yüzdedir, var olan direncine eklenir; tavan yine %40'tır.

**Savaş dışından gelen geçici güçler** (yaratığa karşı; oyuncu savaşında yoktur): Han içecekleri 45 dakika ya da 5 savaş sürer. Kanlı Bal Şarabı saldırı ve büyü +%8, Demir Kalkan Birası savunma +%10 ve azami can +%10. Klanın Talim geliştirmesi saldırı ve büyüye seviye başına %2 ekler (5 seviye, en çok %10).

## 2.19 Hesap örnekleri

Saldıran ve hedef 40. seviye, kritik yok, rastgele pay tam ortada (x1,00). Sonuçlar `dogrulama/korant_hesap.py` ile hesaplandı; o dosya oyunun motoruyla karşılaştırıldı.

| Durum | Yetenek | Hasar | Silahın ek hasarı |
|---|---|---|---|
| Savaşçı, saldırı 1.000; hedefin savunması 500 | Kılıç Darbesi | 322 | - |
| Aynısı, hedefte +300 Zırh | Kılıç Darbesi | 229 | - |
| Aynısı, hedefte Kırık Zırh | Kılıç Darbesi | 404 | - |
| Aynısı, vuranda Güçlenme | Kılıç Darbesi | 418 | - |
| Aynısı, vuranda Saldırı Artışı | Kılıç Darbesi | 386 | - |
| Aynısı, vuranda Güç Artışı (15 Güç, silah saldırısı 200) | Kılıç Darbesi | 352 | - |
| Aynısı, hedefin kılıç savunması %20 | Kılıç Darbesi | 257 | - |
| Savunmanın %50'sini yok sayan yetenek | Zırh Del | 487 | - |
| Alevli kılıç, ek element hasarı 100 | Kılıç Darbesi | 322 | 103 |
| Aynısı, hedefte 20 puan ateş direnci | Kılıç Darbesi | 322 | 96 |
| Aynısı, hedefte 80 puan ateş direnci | Kılıç Darbesi | 322 | 74 |
| Aynı alevli kılıç, ateşe zayıf yaratık (dirençsiz) | Kılıç Darbesi | 402 | 104 |
| Büyücü, büyü 800, Alev Hasarı 100; hedefin savunması 500 | Ateş Mızrağı | 781 | - |
| Aynısı, hedefte 20 puan ateş direnci (eşya) | Ateş Mızrağı | 726 | - |
| Aynısı, hedefte 50 puan ateş direnci (eşya) | Ateş Mızrağı | 644 | - |
| Aynısı, hedefte 80 puan ateş direnci (eşya) | Ateş Mızrağı | 562 | - |
| Aynısı, 20 puan eşyadan ve 20 puan yetenekten | Ateş Mızrağı | 675 | - |
| Aynısı, 20 puan ateş ve 20 puan büyü direnci | Ateş Mızrağı | 671 | - |
| Aynısı, hedefte +300 Zırh (büyüye işlemez) | Ateş Mızrağı | 781 | - |
| Aynısı, vuranda Büyü Kırığı (30 puan, puan başına 3) | Ateş Mızrağı | 705 | - |

İlk satırın açılımı: K = 120 + 3 x 39 = 237; 1.000 x 237 / (237 + 500) = 321,6 → 322.
Büyücü satırının açılımı: güç = 0,8 x 800 + 100 = 740; işleyen savunma = 500 x 0,2 = 100; 740 x çarpan x 237 / 337.

**Kilitlenme şansı ve yıldırım direnci** (Yıldırım Hasarı 0 iken):

| Yetenek | Dirençsiz | 20 puan | 50 puan | 80 puan | 20 eşya + 20 yetenek | 20 puan + %20 kilit direnci |
|---|---|---|---|---|---|---|
| Yıldırım | %5 | %4,65 | %4,125 | %3,6 | %4,324 | %3,72 |
| Elektrik Şoku | %40 | %37,2 | %33 | %28,8 | %34,596 | %29,76 |
| Karşı Büyü | %5 | %4,65 | %4,125 | %3,6 | %4,324 | %3,72 |
| Gök Gürültüsü | %5 | %4,65 | %4,125 | %3,6 | %4,324 | %3,72 |
