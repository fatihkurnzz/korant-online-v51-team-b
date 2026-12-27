# Korant: gizli çarpanlar kapalıyken bütün testler, 27 Aralık 2026

Gizli çarpanlar kapatıldı ve PvP ile PvE testleri baştan koşuldu: yaklaşık <<bin_(round(KAPALI,-3))>> savaş. PvE iki kez ölçüldü: yalnız sınıf gücü kapalıyken ve hepsi kapalıyken. Oyuna dokunulmadı; her şey ayrı bir ölçüm kopyasında yapıldı.

## Kısa sonuç

@@KISA@@

@@SINIF@@

## Ne kapatıldı, ne açık kaldı

**Kapatılanlar**

- **1'e 1:** iki sınıfın birbirine vuruşunu ayarlayan tablo, yetenek türüne göre hasar ayarları, Şifacı ile Sur'un gizli vuruş gücü, şifa kısıtı, kalkan ve zırh mührü kısıtı, kilit ve yanık şansı kısıtı.
- **4'e 4:** Anıt, Sancak ve Hisar'daki sınıf çarpanları, eşyaya göre ek çarpan, mühürlerin takımda bölünmesi, Can Artışı'nın eksik dolması, uzayan savaşta gelen Yorgunluk.
- **PvE, sınıf gücü:** tek başına oynayana verilen can, vuruş ve savunma eki; düşük eşya desteği; Yaman, Avcı ve Nöbet için ek güç.
- **PvE, yaratık ayarı:** yaratıkların can ve saldırısını düşüren tablo, dalgada en çok 3 yaratık kuralı, kiplere göre zorluk çarpanı.

**Önceki rapordan farkı:** orada düelloda yalnız sınıf eşleşme tablosu kapatılmıştı. Burada bütün ayarlar kapalı, o yüzden sayılar farklı.

**Açık kalanlar.** Bunlar çarpan değil, oyun kuralı: düelloda ölenin son karşılığı, 45 hamlede beraberlik, direnç tavanı (%40), Büyücü'nün rakip savunmasının %80'ini yok sayması, beyin öfkelenmesi, otomatik oynatmanın seçim kuralları.

> **Yaratık ayarı hakkında:** koddaki nota göre yaratık dalgaları eskiden dört kişilik takıma göre yazılmış. Bu ayar onları tek kişiye uyarlıyor. Onu da kapatınca oyuncu, dört kişilik düşmana tek başına giriyor. Bu yüzden PvE iki biçimde ölçüldü: yalnız **sınıf gücü kapalı** (sınıfları karşılaştırmak için buna bak) ve **hepsi kapalı**.

## PvE'de her sınıfa verilen gizli güç

{{GUC}}

> İyi normal donanım, olağan bölüm. Vuruş: Savaşçı ve Suikastçı'da saldırı, öbürlerinde büyü gücü. Büyücüler ayrıca %26–39 savunma alıyor. Zayıf donanımda ve eşsizde de aynı.

- **Herkes gizlice güçlendiriliyor, ama eşit değil.** Büyübozan Sv 36'da 2,5 kat, Otacı Sv 65'te 1,8 kat vuruyor. Boran'ın canı Sv 16'da 2,5 kat.
- **Seviyeye göre zıplıyor.** Büyübozan'ın vuruş eki Sv 46'da %122, Sv 56'da %60. Oyuncu seviye atlayınca güç kaybedebiliyor.

## PvP: 1'e 1

{{PVPGENEL}}

> Uzmanlık ve donanım başına 966–1.134 düello, ±3 puan. Beraberlik yarım sayılır.

- **Çarpansız iki güçlü var:** Alazcı ve Zırh Yaran. Alazcı iyi normalde %87.
- **Şifacılar çöküyor.** Otacı %59'dan %18'e, Büyübozan %39'dan %15'e iniyor. Bu puanın neredeyse tamamı beraberlikten geliyor (aşağıda).
- **Boran canlanıyor:** %9'dan %55'e. Boran'ı düelloda ezen, yetenekleri değil gizli ayarlar.
- **Aynı yeteneklerle oynanırsa denge bozuluyor.** Uzmanlıkların %50'den ortalama uzaklığı iyi normalde <<f"{uzak(A,'iyi'):.0f}">> puandan <<f"{uzak(H,'iyi'):.0f}">> puana çıkıyor. Eşsiz +5'te değişmiyor (<<f"{uzak(H,'essiz'):.0f}">> puan); yalnız kimin güçlü kimin zayıf olduğu değişiyor.

### Kaçını kazanıyor, kaçı berabere?

{{BERABER}}

- **Şifacılar düelloyu neredeyse hiç kazanamıyor:** iyi normalde %1–2. Üçte biri 45 hamlede bitmeyip berabere kalıyor.
- Bugünkü oyunda beraberlik yok denecek kadar az (en çok %5).

### Hangi gizli ayar ne yapıyor?

{{TEKTEK}}

> İyi normal donanım, satır başına 784 düello, ±7 puan. Her satırda yalnız yazılan ayar geri açıldı.

- **Şifacıları düelloda ayakta tutan tek şey gizli vuruş gücü.** Yalnız o açılınca Otacı %13'ten %62'ye, Büyübozan %14'ten %65'e çıkıyor. Bu ayar Şifacı'nın hasarını 1,38–1,65 katına çıkarıyor ve rakip savunmasının %45–74'ünü yok sayıyor.
- **Boran'ı ezen iki ayar:** eşleşme tablosu Şifacı dışındakilere karşı (%36 → %13), Şifacı'nın gizli gücü de Şifacılara karşı (%94 → %20).
- **Alazcı'yı kısan** da aynı ikisi: Şifacı dışındakilere karşı %76 → %55, Şifacılara karşı %100 → %55.
- Kalkan, zırh mührü, Can Artışı ve kilit-yanık kısıtları tek başına açılınca sonuç değişmedi (en çok 1 puan).

### İyi normal donanım, seviyeye göre

{{SEV_iyi}}

### Eşsiz +5, seviyeye göre

{{SEV_essiz}}

> Kutu başına 84–168 düello, ±6–11 puan.

- **Early (1–20):** iyi normalde Büyücüler ve Ağu önde; eşsizde Sur ve Alazcı.
- **Mid (21–40):** Alazcı ve Zırh Yaran.
- **Late ve end (41–65):** Zırh Yaran ve Alazcı açık ara; eşsiz +5 giyen Zırh Yaran Sv 60 üstünde neredeyse hiç kaybetmiyor. Ağu ve Boran seviye arttıkça düşüyor.

### Seviye sıçramaları kayboluyor

{{SICRA}}

> Seviye başına 42 düello, ±15 puan. Tek tek kutulara değil genel düzene bak.

- **Bir seviyede savrulmanın sebebi gizli ayarlar.** Bir uzmanlığın oranı Sv 19'dan 20'ye geçerken bugün ortalama <<f"{zip_(19,20,A20):.0f}">> puan oynuyor, çarpansız <<f"{zip_(19,20,H20):.0f}">>. Sv 62'den 63'e bugün <<f"{zip_(62,63,A):.0f}">>, çarpansız <<f"{zip_(62,63,H):.0f}">>. Çarpansız kalan oynama ölçüm hatası boyunda.

### Kim kimi yeniyor: iyi normal, Sv 41–65

{{MAT}}

### Yetenekler çarpansız oyuna göre seçilirse

@@KIT@@

### Zayıf ve orta donanım

{{PVPZAYIF}}

## PvP: 4'e 4

@@DORT@@

## PvE: kendi seviyesindeki bölümler

{{DONANIM}}

### İyi normal donanım

{{PVE0}}

### Zayıf ve eşsiz +5

{{PVE0b}}

### 10 seviye üstündeki bölümler

{{PVE10}}

> Uzmanlık ve donanım başına 72–84 savaş, en çok ±12 puan.

- **Bugünkü kolaylık iki ayardan geliyor.** Yalnız sınıf gücü kapanınca iyi normal giyen kendi seviyesini yine geçiyor (%98), ama savaşı daha az canla bitiriyor (<<canK('acik','iyi')>> yerine <<canK('sinif','iyi')>>). Yaratık ayarı da kapanınca %50.
- **Sınıf gücü olmadan PvE'nin en güçlüsü Zırh Yaran,** en zayıfı Büyübozan ve Boran.
- **Hepsi kapalıyken Büyücüler ve Büyübozan geride:** Alazcı %26, Boran %27, Büyübozan %38; Zırh Yaran %75.
- **Eşsiz +5 her durumda yetiyor:** hepsi kapalıyken bile kendi seviyesinde %96.

## PvE: 100 bölümün tamamı

### Zayıf donanım

{{SEF_zayif}}

### Orta donanım

{{SEF_orta}}

### Tam donanım

{{SEF_iyi}}

### Bölüm türüne ve sınıfa göre

{{SEFTUR}}

{{SEFUZ}}

> Donanım başına 4.536 savaş. Zayıf: silah var, yuvaların yarısı dolu. Orta: dörtte üçü dolu. Tam: hepsi dolu, silah ve zırh +8.

- **Sınıf gücü kapalıyken** tam donanımlı oyuncu yine rahat (%100), orta donanımlı %92, zayıf donanımlı %43. Yani bugün eksik donanımı bağışlayan şey gizli sınıf gücü.
- **Hepsi kapalıyken en sert yer Sv 31–40:** tam donanımla bile %38.
- **Geride kalmanın bedeli artıyor:** oyuncu bölümden 5 seviye geride ve orta donanımdayken bugün %97, sınıf gücü kapalıyken %76, hepsi kapalıyken <<yz(kaz(oku('hepsi','sefer_ortageri')))>>.

## PvE: Çetin, Yaman, Kule ve Ocak

{{ZOROZET}}

### Sınıf gücü kapalı, iyi normal

{{ZOR_iyi_sinif}}

### Hepsi kapalı, eşsiz +5

{{ZOR_essiz_hepsi}}

### Ocak ve Kule, bütün katlar birlikte

{{OCAK}}

> İlk üç tablo Sv 65, kutu başına 48 savaş, ±14 puan. Ocak ve Kule'de donanım orta-iyi arası, uzmanlık başına 66–72 savaş (kapalı sütunlar), ±12 puan.

- **Eşsiz takımı olmayan için zor kipler kapanıyor.** İyi normalle Çetin %97'den %63'e, Yaman %84'ten %46'ya iniyor; hepsi kapalıyken ikisi de %0.
- **Eşsiz +5 ile Zırh Yaran her şeyi geçiyor:** hepsi kapalıyken Kule 100 dahil %100. Ağu Ustası da öyle (%92–100).
- **Şifacılar Kule'de bitiyor.** Hepsi kapalıyken eşsiz +5 ile bile Kule 60'ı hiç geçemediler.
- Taş Yemini her durumda %100; yanındaki üç yapay arkadaş yetiyor.

### Tam donanımla Çetin ve Yaman

{{TAM}}

### Eksik donanımla Çetin ve Yaman

{{ORTAZOR}}

> Sv 65. Tam: bütün yuvalar dolu, takıların çoğu ve zırh eşsiz, silah ve zırh +8; bugün herkes %100. Eksik: silah Nadir +4, yuvaların üçte ikisi dolu. Uzmanlık başına 120 savaş, en çok ±14 puan.

- **Tam donanımlı oyuncu sınıf gücü olmadan da geçiyor;** yalnız Şifacılar Yaman'da zorlanıyor (%62 ve %70).
- **Eksik donanımda fark büyük:** Zırh Yaran Çetin'de %93, Boran %10.

## PvE: etkinlikler (ilk kez ölçüldü)

{{KIP}}

### İyi normal, sınıf gücü kapalı, sınıf sınıf

{{KIPUZ}}

### Oba Avı ve Dünya Baskını'nda vurulan hasar

{{HASAR}}

> Sv 30, 50 ve 65; kutu başına 24–36 savaş, ±16 puan. Gök Yarığı Sv 35'te, Nöbet Sv 46'da açılıyor. Oba Avı ve Dünya Baskını'nda kazanma yok, 60 hamlede vurulan hasar sayılıyor. Avcı Seferi taş yolu toplanan özellikler olmadan denendi.

- **Bugün etkinliklerin hepsi çok kolay:** iyi normal giyen neredeyse hiç kaybetmiyor.
- **Sınıf gücü kapanınca Akın'da Büyücüler düşüyor** (%11), Nişancı da %58'e iniyor.
- **Hasar yarışında Şifacıların katkısı neredeyse tamamen gizli güçten geliyor.** Otacı Oba Avı'nda bugün 43 bin vuruyor, sınıf gücü kapalıyken 8 bin. Zırh Yaran'da bu 66'dan 52 bine iniyor.

## Yapay arkadaşlarla Anıt ve Sancak

{{ARKADAS}}

> Tek oyuncu, yapay arkadaşlarla yapay rakibe karşı. Orta donanım, çarpansız sütunlarda uzmanlık başına 88 ve 56 savaş, ±11–13 puan.

- Boran Anıt'ta burada da geriliyor (%81 → %64). Sancak yapay rakibe karşı hâlâ kolay.

## Hisar

{{HISAR}}

> Art arda dört yapay rakip, hep bire bir; orta donanım, uzmanlık başına 56 savaş (kapalı sütunlar), ±13 puan.

- Bugün de zor. Sınıf çarpanları kapanınca yalnız Nişancı (%45), Zırh Yaran (%43) ve Alazcı (%27) ayakta kalıyor. Hepsi kapanınca en iyisi %9.

## Parti: Nöbet'te birlikte savaş

{{PARTI}}

> Orta donanım, Sv 46–65, kadro başına 30 savaş (çarpansız), ±18 puana kadar.

- **Sonuçlar neredeyse aynı.** Parti savaşları gizli çarpanlara dayanmıyor.
- **Tek büyük fark 4 Otacı:** bugün beyi süresinde öldüremiyor (%8), çarpansız %97.
- Şifacılı karışık kadrolar her iki durumda da en sağlamı.

## Eşya, takı, silah ve kaçınma

{{ESYA}}

{{TAKI}}

### Yeni takılar herkesteyken, 1'e 1

{{BENZERPVP}}

### Yeni takılarla PvE

{{BENZERPVE}}

### Silah türü

{{SILAH}}

> 1'e 1, Sv 26, 46 ve 65; satır başına 252 düello, ±6 puan.

### Kaçınma

{{KACIN}}

- **Eşsiz takı çarpansız da belirleyici:** %97 yerine %88. Aradaki fark Şifacılardan; öbür sınıflarda %96–100.
- **Yeni takıların sırası korunuyor:** Kırık < Eski < Onarılmış < Eşsiz.
- **Silah tercihi değişmiyor:** Sur ve Zırh Yaran'da iki tek el silah, Suikastçı'da iki hançer, Şifacı'da topuz ve kalkan yine en iyisi.
- **Çapulcu Dişi:** Nişancı'da çarpansız da çok güçlü, Ağu'da biraz zayıflıyor.

## Ne kadar güvenilir?

- **Çarpanlar açıkken ölçüm kopyası oyunun bugünkü hâliyle aynı sonucu verdi:** 147 düello ve 114 bölüm savaşında fark 0.
- **Çarpanların gerçekten kapandığı denendi:** aynı vuruş düelloda ve düello dışında birebir aynı çıktı (25.376 vuruş, fark 0). Çarpanlar açıkken aynı denemede 22.730 fark çıkıyordu.
- **Aynı karakterler, aynı zarlar.** Bugünkü ve çarpansız sütunlar aynı savaşların iki hâli.
- **Silah savunması ortalaması** düelloda açık bırakıldı; o da kapatılınca sonuçlar en çok <<WCF()>> puan oynadı.
- **Yetenekler ve donanım eski kurallara göre seçilmişti.** 1'e 1 için yeniden seçilip denendi; 4'e 4 ve PvE'de eskiler kaldı. Çarpansız oyunda oyuncular başka dizilişler bulabilir.
- **Kuklaya karşı ham güç ölçümleri de tekrarlandı** (silah, yetenek, nitelik ve ağaç dağılımı; <<bin_(OLCUM)>> ölçüm). Hasar değerleri birebir aynı çıktı, çünkü gizli ayarlar oraya işlemiyor. Tabloları önceki raporda.
- **Raporda yer almayan tekrarlar:** eski yetenek seçimleriyle yapılan yedek düellolar, yeni takılara karşı tam eşsiz donanım ve kaçınması sıfırlanmış hançer denemesi. Kayıtları depoda.
- Bütün savaşları otomatik oynatma oynadı; iyi bir oyuncu daha iyisini yapabilir.
