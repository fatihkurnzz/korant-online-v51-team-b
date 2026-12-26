# 8. Denge ölçümü (bilgi, uygulama değil)

**Astra için not:** Bu bölüm bugünkü dengenin durumunu anlatır. Buradaki hiçbir öneriyi kendiliğinden uygulama; sayılar kullanıcı karar verene kadar `veri/` klasöründeki gibi kalır. Rapor kullanıcıya yazıldı, metindeki "sen" kullanıcıdır.

26 Aralık 2026'da, son yetenek kayıtları ve isabet dahil bütün kararlarla baştan sona yeniden ölçüldü. Yaklaşık <<TOPLAM>> savaş, hepsi yeni rastgele tohumlarla. Kural değişikliklerinin etkisini ayırmak için yaklaşık 14.000 kontrol savaşı daha koşuldu. Oyunun kendi savaş motoru kullanıldı, iki tarafı da oyunun yapay oyuncusu oynadı (4'e 4 takım savaşında ölçüm için yazılan daha akıllı bir oyuncu). Ölçüm sırasında hiçbir ayar değiştirilmedi.

**Ölçümden sonra bir kural kaldırıldı:** Sv 20 altındaki düelloda hançer ve yayı yarıya indiren kural, senin isteğinle. Sv 20 altındaki <<bin_(YENIDEN)>> düellonun hepsi aynı karakterler ve tohumlarla yeniden koşuldu; aksi yazmayan bütün tablolar bugünkü hâldir. Sv 20 ve üstündeki düellolar değişmedi. Yaratık, takım, Kule, Ocak ve Taş Yemini savaşlarından 673 örnek önce ve sonra karşılaştırıldı, birebir aynı çıktı.

**Sonra silah, kalkan ve zırhın sınırı +10'dan +9'a indi** (takı +3 kaldı), yine senin isteğinle. +10 kullanan her ölçüm aynı karakterler ve tohumlarla +9'da yeniden koştu (kontrollerle birlikte <<bin_(ZIRHSAY)>> savaş). Artısı +9'u geçmeyen savaşlar değişmedi; bu da ayrıca sınandı.

**En son 4'e 4 takım savaşı baştan ölçüldü,** çünkü eski ölçümü hatalıydı: <<bin_(D.SAY)>> savaş, iki tarafta da akıllı oyuncu, takımda en çok bir Şifacı. Eski 4'e 4 tabloları kaldırıldı.

- **A. Sınıflar ve eşyalar:** kurallar bir önceki ölçümle aynıydı, yani bu bağımsız bir tekrar.
- **B. Öbür konular:** bir önceki ölçüm eski kurallarla yapılmıştı; bu sayılar bugünkü kurallarla yeni.

# A. Sınıflar ve eşyalar

## Kısa sonuç

- **Tekrar ölçüm öncekini doğruladı.** Yeni tohumlar aynı tabloyu verdi: uzmanlıkların genel oranı en çok <<kayma()>> puan oynadı; güçlü olanlar yine güçlü, zayıf olanlar yine zayıf.
- **PvE'de herkes oynanabilir.** Kendi seviyesinde orta donanım ve üstüyle hiçbir uzmanlık tek savaş kaybetmedi. Fark zor kiplerde açılıyor: orada Keskin Nişancı, Ağu Ustası ve Zırh Yaran önde, iki Büyücü geride.
- **Bire bir PvP'de denge seviyeye göre savruluyor.** Aynı uzmanlık bir dilimde %90, başka dilimde %10 kazanabiliyor.
- **Boran Bilgesi her donanımda en zayıf** (düelloların <<ar('boran')>> kadarını kazanıyor). 4'e 4'te durumu kipe bağlı: Anıt'ta en güçlü (<<D.g('anit','boran')>>), Sancak'ta zayıf (<<D.g('banner','boran')>>).
- **Zırh Yaran düelloda her donanımda ortalamanın üstünde** (<<ar('yaran')>>). 4'e 4'te ise ortalamanın altında (Anıt <<D.g('anit','yaran')>>, Sancak <<D.g('banner','yaran')>>).
- **Eşsiz donanım sıralamayı değiştiriyor:** Sur Bekçisi <<h('iyi','sur')>> → <<h('essiz','sur')>> (+9'da <<h('ust','sur')>>), Alazcı <<h('iyi','alaz')>> → <<h('essiz','alaz')>>, Ağu Ustası <<h('iyi','agu')>> → <<h('essiz','agu')>>.
- **Bunu yapan eşsiz takı değil, eşsiz silah, kalkan ve zırh.** Herkese yalnız eşsiz takı verilince Sur'un oranı <<h('oe','sur')>> oluyor, sıralama pek değişmiyor.
- **Sv 20 altındaki gizli kural kaldırıldı.** Ağu artık Sv 20'de birden fırlamıyor; yükselişi Sv 12–14 arasına kaydı (<<k1('sonra_12','agu')>>, <<k1('sonra_13','agu')>>, <<k1('sonra_14','agu')>>) ve Sv 14–19'da fazla güçlü (iyi normal donanımda <<arl('sonra','agu',range(14,20))>>). Zayıf olan Boran daha da geriledi.
- **Artı sınırının +9'a inmesi dengeyi bozmadı.** En iyi eşsizlerle hiçbir uzmanlığın genel oranı <<zfark()>> puandan fazla oynamadı. En çok Sv 51–59'daki Sur düştü: <<zs('sur','51–59')>>. Yalnız silahını yükseltenin avantajı biraz azaldı: <<esz('silaharti10')>>.
- **Denge iki yerde hâlâ tek seviyede dönüyor.** Sv 19'dan 20'ye geçen Nişancı <<k1('sonra_19','nisanci')>>'ten <<k1('sonra_20','nisanci')>>'e; Sv 62'den 63'e geçen Alazcı <<s63(62,'alaz')>>'den <<s63(63,'alaz')>>'e fırlıyor. Sebep, uzmanlık eşleşmelerine seviye seviye ayrı katsayı veren gizli tablo; yeni açılan yetenek değil (aşağıda sınandı).
- **Yeni zayıf takılar sınıf dengesini bozmuyor.** Güçleri de istediğin sırada: Kırık < normal ≈ Eski < Onarılmış < eşsiz.
- **Son kural değişiklikleri düelloyu biraz dengeledi, Boran'ı biraz zayıflattı** (B, Yeni kurallarla ne değişti).
- **Yaman'da boş yuva çok şeyi değiştiriyor:** en çok iki zırh ve takı yuvası boş olanlar <<bosk('0–2')>>, beş ve fazlası boş olanlar <<bosk('5 ve fazlası')>> kazandı (B, Zor kipler).
- **Eşsiz takı farkı en büyük tek eşya farkı** (<<pr('Yalnız takı eşsiz +2','hep')>>). Bu bilerek böyle: senin kararın, eşsiz takılar güçlü ve nadir olacak.

### Önceki ölçümle karşılaştırma

{{ONCESI}}

> İlk sayı bir önceki ölçüm, ikincisi bu ölçüm. İki ölçüm de Sv 20 altı kuralı kaldırılmadan ve artı sınırı +9'a inmeden önce yapıldı. Kutu başına 588–1.134 düello, ±3–4 puan. Dilimlere bölünmüş 192 kutuda ortalama fark 3 puan, şans payını açıkça aşan yok.

## Ölçülen donanımlar

| Ad | Silah | Zırh | Takı |
|---|---|---|---|
| Zayıf | Standart +3 | Standart +3 | Nadir +0 |
| Orta | Nadir +5 | Nadir +5 | Nadir +1 |
| İyi normal | Nadir +7 | Nadir +7 | Nadir +2 |
| Eşsiz +5 | Eşsiz +5 | Sv 55'ten sonra eşsiz +5, öncesinde Nadir +7 | Eşsiz +2 |
| Eşsiz +9 | Eşsiz +9 | Sv 55'ten sonra eşsiz +9, öncesinde Nadir +9 | Eşsiz +3 |

- Her uzmanlığa, seviyesinde ve nitelik şartında takabildiği en iyi silah, kalkan ve takı seçildi. Rastgele yan statlar dahildir.
- `03_ESYALAR.md` 3.11'de eşsiz sayılan 17 silah ve 8 aday "eşsiz" tarafına kondu.
- Takılabilecek en iyi eşsiz silah normal +7'den kötüyse normal silah bırakıldı: Zırh Yaran Sv 21–30, Ağu Sv 10–20, Alazcı Sv 56–64, Boran Sv 65.
- Eşsiz takılar 45. seviye ve üstü yerlerden düşer ama 1. seviyede takılır. Sv 10–40 eşsiz sonuçları, takıyı başka karakterinden ya da pazardan almış oyuncuyu gösterir.
- "68 takı" 126 yeni zayıf takıdan öncekilerdir. Yeni takılar yalnız kendi başlıklarında ölçüldü.

## PvP: bire bir

### Donanıma göre kazanma (bütün seviyeler)

{{PVPSINIF}}

> %50 dengeli demek. İki taraf aynı seviyede ve aynı donanımda; her uzmanlık öbür yedisiyle dövüştü. Zayıf ve Orta yedi seviyede (10, 16, 26, 36, 46, 56, 65), öbürleri 16–19 seviyede ölçüldü.

- **Savaşçı:** en güçlü sınıf. Normal donanımda gücü Zırh Yaran'da, eşsizle ikisinde birden.
- **Suikastçı:** Nişancı hep <<ar('nisanci')>>. Ağu normal donanımda iyi, eşsizde geriliyor.
- **Şifacı:** Otacı her donanımda <<ar('otaci')>>; Büyübozan <<ar('bozan')>>.
- **Büyücü:** Alazcı normal donanımda dengeli, eşsizde zayıf. Boran her yerde en altta.

### İyi normal donanım, seviye dilimlerine göre

{{PVP_iyi}}

### Eşsiz +5, seviye dilimlerine göre

{{PVP_essiz}}

### Eşsiz +9, seviye dilimlerine göre

{{PVP_ust}}

> Kutu başına 84–168 düello; ±8–11 puan oynayabilir. 60–65 dilimi ikiye bölündü, çünkü Sv 63'te denge birden değişiyor.

- **Early (1–19):** Zırh Yaran ve Otacı baskın; Sv 14'ten sonra Ağu da onlara katılıyor. Keskin Nişancı ve Boran geride. Sv 10'da eşsiz donanım Zırh Yaran'ı düşürüyor (<<d('iyi','1–10','yaran')>> → <<d('essiz','1–10','yaran')>>), Sur'u yükseltiyor (<<d('iyi','1–10','sur')>> → <<d('essiz','1–10','sur')>>).
- **Mid (21–40):** Suikastçı yükseliyor (Nişancı <<ar2('nisanci',['21–30','31–40'])>>). Boran çöküyor.
- **Late (41–59):** Nişancı ve Zırh Yaran <<ar3(['nisanci','yaran'],['41–50','51–59'])>>. Boran neredeyse hiç kazanamıyor.
- **End (60–65):** Sv 62'ye kadar Zırh Yaran ve Nişancı, Sv 63'ten sonra Büyübozan ve Alazcı.

### Kim kimi yeniyor: iyi normal donanım, Sv 41–65

{{MAT_iyi}}

### Kim kimi yeniyor: eşsiz +5, Sv 41–65

{{MAT_essiz}}

### Kaldırılan kural: Sv 20 altında hançer ve yay

Düelloda Sv 20'nin altında hançer yetenekleri 0,45 (Sv 19'da 0,43), yay yetenekleri 0,5 ile çarpılıyordu. Aynı kural ateşi 1,15, yıldırımı 1,22, Sv 19'da baltayı 1,05 kat artırıyordu. Oyunun web sürümündeki otomatik denge denemelerinden kalmaydı. 26 Aralık'ta kaldırıldı. Aynı karakterlerle önce → sonra:

**İyi normal donanım**

{{KURALIYI}}

**Eşsiz +5**

{{KURALESSIZ}}

> Kutu başına 84 düello, ±11 puan.

- **Ağu artık Sv 20'de fırlamıyor.** Eskiden bir seviyede <<k1('once_19','agu')>>'den <<k1('sonra_20','agu')>>'e çıkıyordu. Şimdi yükselişi Sv 12–14 arasında: <<k1('sonra_12','agu')>>, <<k1('sonra_13','agu')>>, <<k1('sonra_14','agu')>>. Sonrasında, Sv 19'a kadar fazla güçlü (<<arl('sonra','agu',range(14,20))>>).
- **Bunun sebebi ikinci bir gizli kural.** Sv 12–30 arasında hançer hasarını, en çok Sv 20'de olmak üzere ayrıca artırıyor. Kaldırılan kural bir yandan bunu bastırıyordu. İkinci kural deney kopyasında kapatılınca Ağu Sv 14'te <<a63(14)>>, Sv 16'da <<a63(16)>>, Sv 19'da <<a63(19)>> kazandı; ama Sv 20'de <<a63(20)>>'ye düştü. Oyunda duruyor.
- **Nişancı pek değişmedi,** iyi normal donanımda en çok Sv 17–19'da güçlendi. Sv 20'de hâlâ sıçrıyor: <<k1('sonra_19','nisanci')>> → <<k1('sonra_20','nisanci')>>. Kalan sıçrama uzmanlık eşleşmesi tablosundan geliyor; onun katsayısı Nişancı için Sv 19'dan 20'ye birden yaklaşık 1,3 kat artıyor. Tablo kapatılınca aynı geçiş <<k1('s19_duz','nisanci')>> → <<k1('s20_duz','nisanci')>>.
- **Alazcı ve Boran zayıfladı.** Kural onlara fazladan hasar veriyordu; şimdi karşılarında daha güçlü bir Ağu da var.
- **Genel denge ne düzeldi ne bozuldu.** Sv 12–19'da uzmanlıkların %50'den ortalama uzaklığı iyi normal donanımda <<sapma('')>>, eşsizde <<sapma('e')>> puan. Ezilen Ağu'nun yerini Büyücü aldı; Nişancı iyi normal donanımda hâlâ geride.

### Artı sınırı +9 olunca ne değişti

{{ARTI9}}

> İlk sayı sınır +10'ken, ikincisi +9'ken. Aynı karakterler, aynı tohumlar; iki taraf da en iyi eşsiz donanımda ve en yüksek artıda. Kutu başına 84–168 düello, ±8–11 puan.

- **Denge aynı kaldı.** Genel oranlarda en büyük fark <<zfark()>> puan. Dilimlerde en çok Sv 51–59'daki Sur oynadı (<<zs('sur','51–59')>>); kalan farklar ölçüm payının içinde.
- **Dövüşler uzamadı.** Sv 56 ve üstünde ortalama hamle sayısı: <<tursay('ust','arti10')>> → <<tursay('ust',None)>>.
- **Herkes biraz zayıfladı.** Sv 65'te en iyi eşsizlerle saldırı ya da büyü gücü uzmanlığa göre %3–12, savunma %7–9 düştü. Düşüş iki tarafta da olduğu için düello dengesi değişmedi.
- **Zirvedeki normal eşyanın avantajı az geriledi:** <<zpr('hep')>> (tablodaki "Hepsi normal +9, takı +3" satırı).

### Sv 63'te dönen denge

{{SIC63}}

> Seviye başına 42, Sv 62 ve 65'te 84 düello; ±11–15 puan.

Karakterler neredeyse aynı, eşyalar aynı. Değişen, oyunun düelloda gizlice uyguladığı uzmanlık çifti çarpanı (`06_DUELLO_EKI.md`). Alazcı'nın Savaşçı ve Suikastçı'ya vuruşu Sv 62'de x0,68–0,79 iken Sv 63'te x1,00–1,12 oluyor. Yani bir seviye atlayınca aynı rakibe birden %27–54 daha sert vuruyor, onlardan da %21–35 daha az hasar yiyor. Çarpan kapatılıp denendi: o zaman Alazcı Sv 62'de <<z63(62,'alaz')>>, Sv 63'te <<z63(63,'alaz')>> kazanıyor, sıçrama kayboluyor.

### Gizli çarpan ne yapıyor

{{CARPAN}}

> Yalnız uzmanlık çifti çarpanı kapatıldı; yetenek ve vuran-hedef çarpanları açık kaldı. Yedi ölçüm seviyesinde; yukarıdaki tablolar ara seviyeleri de içerdiği için sayılar birkaç puan farklı. Çarpan kapalı sütunlarda uzmanlık başına 196 düello, ±7 puan.

- Çarpan Savaşçı ve Nişancı'yı yukarı, Büyücü ve Büyübozan'ı aşağı itiyor.
- Kapatmak da çözüm değil: iyi normal donanımda bu kez Alazcı <<z('iyi','alaz')>> ile en üste çıkıyor.
- Çarpan tek bir donanım düzeyine göre ayarlanmış. Eşyalar değişince denge de kayıyor.

## PvP: eşya farkı ne kadar kazandırıyor

{{PARCA}}

> Rakip her zaman iyi normal donanımda (Nadir +7, takı +2), aynı seviyede. Satır başına <<nf()>>, seviye başına 1.024 düello, 16 ayrı rastgele eşya takımıyla; tek seviyelik sayılar ±5–8 puan. Kendi uzmanlığından rakip de dahil. Eşsiz zırh Sv 55'te başladığı için öncesi yok.

- **Takı > silah ya da zırh.** Yalnız takısı eşsiz olan <<pr('Yalnız takı eşsiz +2','hep')>> kazanıyor. Bilerek böyle bırakılıyor.
- **Normal +9, eşsiz +5'i yakalayamıyor:** baştan ayağa Nadir +9 ve takı +3 giyen, eşsiz +5 ve takı +2 giyene karşı yalnız <<y100(V['n10e']['n10e'][0])>> kazandı.
- **Boran eşyayla kurtulmuyor.** Hepsi eşsizken bile "iyi normal" rakiplere karşı <<y100(V['essizfark']['boran'][0])>>; öbür uzmanlıkların hepsi %99–100.

## Çapulcu Dişi, kaçınma ve isabet

{{KACINMA}}

> Suikastçı'nın ve rakibin geri kalan donanımı eşsiz. Kutu başına 56 düello, ±13 puan. İlk satır kaçınması yalnız Sıyrılma'dan (%5) gelen hâlidir. Çift Çapulcu Dişi'nin kaçınması +5'te %31, +9'da %53'tür (Sıyrılma dahil).

- **Çift Çapulcu Dişi güçlü ama her şeyi ezmiyor.** Sv 56'da Nişancı'yı <<kc2('nisanci','Kıymık Hançer (kaçınmasız)',56)>>'ten <<kc2('nisanci','çift Çapulcu Dişi',56)>> aralığına çıkarıyor. Sv 65'te Ağu'da <<kc2('agu','çift Çapulcu Dişi',65)>>, Nişancı'da <<kc2('nisanci','çift Çapulcu Dişi',65)>>.
- **Kaçınmayı isabet frenliyor.** Rakipte isabet olmasaydı aynı Suikastçı <<kcs()>> kazanırdı.
- **İsabet beklenenden bol.** Eşsiz donanımda toplam isabet ortalama +5'te <<ac('essiz')>>, +9'da <<ac('ust')>>. Bu yüzden Sv 56'da eşsiz +9 giyen Savaşçı, iki Çapulcu Dişi'nin %53 kaçınmasını çoğu zaman tamamen siliyor.
- **İskelet Kemer ayrıca fark yaratmadı.** Rakip onu takınca Suikastçı'nın oranı neredeyse aynı kalıyor; çünkü rakibin zaten yeterince isabeti var ve daha faydalı bir kemerden oluyor.

## Yeni zayıf takılar: Kırık, Eski, Onarılmış

126 yeni takının (`03_ESYALAR.md` 3.14) gücü, sınıf dengesine ve PvE'ye etkisi. Silah ve zırh Nadir +5, bütün takılar +1; yalnız takı değişti. Takım, her uzmanlığın en iyi eşsiz takılarının benzerlerinden kuruldu; rastgele bulunan takılar daha zayıf kalır.

### Güçleri istediğin sırada mı?

{{BENZER}}

> Rakip, o seviyede düşebilen normal takıların en iyisini takıyor. Kazanma oranı; %50 onunla eşit demek. Satır başına <<nb()>> düello, bir kutu ±6–8 puan.

{{BENZERENIYI}}

> Bu kez rakip, seviyesine bakılmadan oyundaki en iyi normal takıyı takıyor.

- **Kırık** normal takının altında kalıyor. **Eski** o seviyenin normalinden biraz iyi, oyunun en iyi normalinden biraz zayıf. **Onarılmış** ikisinin de açıkça üstünde, **eşsiz** hepsinin çok üstünde. Yani %30, %40, %60 ayarı tuttu.
- Kırık zayıf ama işe yarıyor: takısız oyuncu neredeyse hiç kazanamıyor, Kırık takan <<bz('0')>> kazanıyor.

### Sınıf dengesini bozuyor mu?

{{BENZERSINIF}}

> İki tarafta da aynı basamak takı. Uzmanlık başına 588 düello, ±4 puan.

- **Bozmuyor.** En büyük oynama Sur Bekçisi'nde (Kırık takıyla <<h('o0','sur')>>, normal takıyla <<h('orta','sur')>>) ve Keskin Nişancı'da (Kırık takıyla <<h('o0','nisanci')>>, normal takıyla <<h('orta','nisanci')>>). Takı zayıfladıkça tank biraz güçleniyor, vuran sınıflar biraz geriliyor.
- Uçlar aynı kalıyor: en üstte Zırh Yaran, en altta Boran.

### PvE'de yetiyor mu?

{{BENZERPVE}}

> Kazanma · hamle · kalan can. Donanım başına uzmanlık başı 72 savaş.

Kendi seviyesindeki bölümlerde Kırık takı bile yetiyor (<<bp('o0')>>). 10 seviye üstünde Kırık takan <<bp10('o0')>>, Onarılmış takan <<bp10('o2')>> kazanıyor.

### Takım savaşında

{{DORTZAYIF}}

> 4'e 4 Anıt, akıllı oyuncu. İki takım da aynı donanımda; sayı, takımında o uzmanlıktan rakibinden fazla olan tarafın kazanması. Zayıf takılarda donanım başına 400 savaş, ±8 puan.

Zayıf takılar takım savaşındaki dengeyi değiştirmiyor; farklar şans payı içinde.

## PvP: takım savaşı (4'e 4)

**Eski 4'e 4 tablosu hatalıydı, kaldırıldı.** Sekiz karakterden yalnız birini hesap yapan oyuncu, öbür yedisini basit kural oynatıyordu; o karakterin takımı savaşların %65'ini kazanıyordu, yani sonuç sınıftan çok oyuncuyu ölçüyordu. Takımlarda iki, üç, hatta dört Şifacı da çıkabiliyordu. Yeni ölçüm <<bin_(D.SAY)>> savaş:

- **Oyuncu:** sekiz karakteri de aynı akıllı oyuncu oynatır. Her hamlede kullanabildiği her yeteneği her hedefte, savaşın bir kopyasında altışar kez dener ve en iyisini seçer. Canı, ölümü, anıtı, kilidi, kalkanı ve kışkırtmayı tartar. Aynı takımlarla oyunun basit oyuncusuna karşı %98–99, oyunun hesaplı oyuncusuna karşı %73–74 kazandı.
- **Takım:** en çok bir Şifacı. İki düzen var: her sınıftan bir karakter (oyunun kurduğu takım) ve serbest takım (yarısında Şifacı var).
- **Adil karşılaştırma:** her eşleşme taraflar değişerek iki kez oynandı. İlk tarafın payı %50.
- **Kipler:** Anıt Savaşı ve Sancak Savaşı. İkisi çok farklı sonuç veriyor, o yüzden ayrı yazıldı.

### Kim güçlü?

{{DORTGENEL}}

> Serbest takımlar. Sayı: takımında o uzmanlıktan rakibinden fazla olan taraf ne kadar kazandı; %50 ortalama. Toplamlarda ±2–3, tek donanımda ±3–5 puan.

{{DORTSEVIYE}}

> İki donanım birlikte. ±4–6 puan.

- **Anıt'ta Boran Bilgesi açık ara önde** (<<D.g('anit','boran')>>); her seviyede ve iki donanımda da ilk iki sırada. Öbür yedi uzmanlık <<D.g('anit','agu')>>–<<D.g('anit','sur')[1:]>> arasında.
- **Sancak'ta Sur Bekçisi (<<D.g('banner','sur')>>) ve Alazcı (<<D.g('banner','alaz')>>) önde.** Ağu Ustası en geride (<<D.g('banner','agu')>>).
- **Zırh Yaran ve Ağu Ustası iki kipte de ortalamanın altında.** Düelloda ikisi de güçlü; takımda bu güç kayboluyor.

### Takımda Şifacı olmalı mı?

{{DORTSIFACI}}

- **Anıt'ta şifacısız takım biraz önde.** Şifacı anıta verilen hasarın yalnız <<D.ist('anit','otaci','anit')>>'ini veriyor; akıllı oyuncularla anıt ortalama 9 rauntta yıkılıyor.
- **Bu, oyun tarzına bağlı.** Takımlar anıta koşmak yerine önce rakibi öldürmeye oynarsa şifacılı takım <<D.duysif('m6')>> kazanıyor.
- **Sancak'ta Şifacı işe yarıyor:** iyi normal donanımda <<D.sfa('banner','iyi')>>. Eşsiz +9'da fark kalmıyor (<<D.sfa('banner','ust')>>).
- **Sancak'ta Sv 56'dan sonra Büyübozan, Otacı'dan iyi** (doğrudan karşılaşmada Sv 65'te <<D.ik('banner','bozan','otaci',None,65)>>). Resurrection ile savaş başına ortalama <<D.dirilt(56)>> arkadaşını diriltiyor.
- **Şifacının yetenek seçimi çok önemli.** Oyunun otomatik seçimi iyileştirmeyi zayıf bırakıyor: Sv 26'da 180, Sv 46'da 240 can iyileştiren yeteneği kuşanıyor. Puanı Şifa ağacına verip Toplu Şifa ve Tam Şifa kuşanınca aynı takım Sv 36'da %88–92, Sv 46'da %77–88 kazandı.

### Aynı sınıfın iki uzmanlığı

{{DORTIKILI}}

> Her sınıftan bir karakter. Biri takımında ilkini, öbürü ikincisini oynatınca ilkinin payı. Toplamlarda ±2–3, seviyelerde ±5 puan.

- **Savaşçıda Sur, Yaran'dan iyi:** Anıt'ta <<D.ik('anit','sur','yaran')>>, Sancak'ta <<D.ik('banner','sur','yaran')>>. En büyük fark Anıt Sv 36'da (<<D.ik('anit','sur','yaran',None,36)>>).
- **Büyücüde kip belirliyor:** Anıt'ta Boran (<<D.ik('anit','boran','alaz')>>), Sancak'ta Alazcı (<<D.ik('banner','alaz','boran')>>).
- **Haydutta seviye belirliyor:** Anıt'ta Sv 26–36'da Ağu, Sv 46–56'da Nişancı iyi. Sv 65'te Anıt'ta eşitler, Sancak'ta Ağu önde.

### En iyi ve en kötü takımlar

{{DORTTAKIM}}

> Her sınıftan bir karakter, 16 olası takım. ±4–6 puan.

### Gizli takım çarpanı

Sancak ve Anıt başlarken oyun her karakterin canını, saldırısını ve büyüsünü uzmanlığına göre gizlice çarpıyor. Örneğin Anıt'ta Sv 45'te Boran 1,23, Alazcı 0,82, Sur 1,13. Otacı ile Büyübozan'ın çarpanı yok. Aynı savaşlar çarpan kapatılarak tekrar koşuldu (yalnız ölçüm kopyasında, iyi normal donanım):

{{DORTCARPAN}}

{{DORTCARPIKI}}

> Çarpansız sütunlar ±4–6 puan.

- **Anıt'taki Büyücü sıralamasını bu çarpan ters çeviriyor.** Kapatılınca Boran <<D.g('anit','boran','iyi')>>'den <<D.c('anit','boran')>>'a iniyor, Alazcı <<D.g('anit','alaz','iyi')>>'den <<D.c('anit','alaz')>>'a çıkıyor.
- **Sancak'taki savaşçı farkını da o açıyor.** Kapatılınca Sur <<D.g('banner','sur','iyi')>>'ten <<D.c('banner','sur')>>'e iniyor, Zırh Yaran <<D.g('banner','yaran','iyi')>>'dan <<D.c('banner','yaran')>>'e çıkıyor; ikisi eşitleniyor.
- **Ama çarpanı kapatmak tek başına yetmez.** O zaman Alazcı iki kipte de fazla güçlü (<<D.c('anit','alaz')>> ve <<D.c('banner','alaz')>>), Ağu fazla zayıf (<<D.c('anit','agu')>> ve <<D.c('banner','agu')>>) kalıyor.

### Sınıf sınıf

**Anıt'ta ne yapıyorlar?**

<!--boyama-->
{{DORTDOKANIT}}

**Sancak'ta ne yapıyorlar?**

<!--boyama-->
{{DORTDOKSANCAK}}

> Yanık, zehir ve kanama hasarı bu paylara katılmadı. Sancak üç nokta sürdüğü için bir karakter birden çok kez ölebilir.

#### Savaşçı: Sur Bekçisi (tank)

- **Anıt <<D.g('anit','sur')>> (belirsiz), Sancak <<D.g('banner','sur')>>.** Sancak'ın en güçlüsü; eşsiz +9'da <<D.g('banner','sur','ust')>>.
- **Seviye:** Anıt'ta Sv 26–36'da çok iyi (<<D.g('anit','sur',None,26)>>, <<D.g('anit','sur',None,36)>>), Sv 46'da dibe iniyor (<<D.g('anit','sur',None,46)>>). Sancak'ta seviyeyle güçleniyor: <<D.g('banner','sur',None,46)>> → <<D.g('banner','sur',None,65)>>.
- **Oyunu:** az hasar verir (Sancak'ta takım hasarının <<D.ist('banner','sur','hasar')>>'u) ama kolay ölmez: Sancak'ta savaş başına <<D.ist('banner','sur','olum')>> ölüm, Alazcı'da <<D.ist('banner','alaz','olum')>>. En çok Bağlama, Şok Dalgası ve Kışkırtma'yı kullandı.
- **En iyi eşleri:** Anıt'ta <<D.esl('anit','sur',0)>>, Sancak'ta <<D.esl('banner','sur',0)>> ve <<D.esl('banner','sur',1)>>.

#### Savaşçı: Zırh Yaran (balta)

- **Anıt <<D.g('anit','yaran')>>, Sancak <<D.g('banner','yaran')>>.** Düellonun en güçlülerinden, takımda ortalamanın altında.
- **Seviye:** Anıt'ta tek iyi yeri Sv 56'da eşsiz +9 (<<D.g('anit','yaran','ust',56)>>). En kötü yeri Sv 36 (<<D.g('anit','yaran',None,36)>>).
- **Oyunu:** anıta hasarda en iyilerden (takımın <<D.ist('anit','yaran','anit')>>'ü), rakibe hasarda geride (<<D.ist('anit','yaran','hasar')>>). Kullandığı bütün vuruşlar tek hedefe.
- **Zayıf yanı:** karşısında Anıt'ta Boran, Sancak'ta Sur varsa takımı yalnız <<D.rkp('anit','yaran',-1)[-5:].strip(' ()')>> ve <<D.rkp('banner','yaran',-1)[-5:].strip(' ()')>> kazanıyor.

#### Haydut: Ağu Ustası (hançer)

- **Anıt <<D.g('anit','agu')>>, Sancak <<D.g('banner','agu')>>.** İki kip birlikte en zayıf uzmanlık.
- **Seviye:** yalnız Anıt Sv 26'da güçlü (<<D.g('anit','agu',None,26)>>). Sv 56'da Anıt'ta <<D.g('anit','agu',None,56)>>, Sancak'ta <<D.g('banner','agu',None,56)>>. Sv 65'te toparlanıyor (<<D.g('anit','agu',None,65)>> ve <<D.g('banner','agu',None,65)>>).
- **Oyunu:** anıta iyi vurur (<<D.ist('anit','agu','anit')>>), rakibe hasarı saldırgan uzmanlıkların en düşüğü (Anıt <<D.ist('anit','agu','hasar')>>, Sancak <<D.ist('banner','agu','hasar')>>). Bütün vuruşları tek hedefe.
- **En iyi eşi:** Anıt'ta Boran, Sancak'ta Sur.

#### Haydut: Keskin Nişancı (yay)

- **Anıt <<D.g('anit','nisanci')>>, Sancak <<D.g('banner','nisanci')>>.** Ortalamaya en yakın uzmanlıklardan.
- **Seviye:** en iyi yeri Sv 56 (Anıt <<D.g('anit','nisanci',None,56)>>). Sv 65'te iki kipte de düşüyor (<<D.g('anit','nisanci',None,65)>> ve <<D.g('banner','nisanci',None,65)>>).
- **Oyunu:** hasarını rakip ile anıt arasında dengeli bölüyor (Anıt'ta <<D.ist('anit','nisanci','hasar')>> ve <<D.ist('anit','nisanci','anit')>>). En çok Patlayıcı Ok ve Engerek Oku'nu kullandı.
- **En iyi takımların ikisinde de var:** Anıt'ın ve Sancak'ın birinci takımında haydut Nişancı.

#### Şifacı: Otacı (güçlendirici)

- **Anıt <<D.g('anit','otaci')>> (belirsiz), Sancak <<D.g('banner','otaci')>>.** Şifacısız takıma karşı Anıt'ta <<D.sfa('anit',None,{'otaci'})>>, Sancak'ta <<D.sfa('banner',None,{'otaci'})>>.
- **Seviye:** Sv 36–46'da iyi (Anıt <<D.g('anit','otaci',None,36)>> ve <<D.g('anit','otaci',None,46)>>, Sancak Sv 46 <<D.g('banner','otaci',None,46)>>). Sv 26'da çok zayıf (<<D.g('anit','otaci',None,26)>>).
- **Donanım:** herkes eşsiz +9 giyince değeri düşüyor; Sancak'ta <<D.g('banner','otaci','iyi')>> → <<D.g('banner','otaci','ust')>>.
- **Oyunu:** en çok iyileştiren o. Sancak'ta savaş boyunca takımın toplam canının iki katı kadar iyileştiriyor, ama hasarı yok denecek kadar az.

#### Şifacı: Büyübozan (zayıflatıcı)

- **Anıt <<D.g('anit','bozan')>> (belirsiz), Sancak <<D.g('banner','bozan')>>.** Sancak'ta seçilecek Şifacı bu.
- **Seviye:** Sancak'ta seviyeyle güçleniyor (<<D.g('banner','bozan',None,46)>> → <<D.g('banner','bozan',None,65)>>); Sv 56 ve 65'te Resurrection kuşanıyor.
- **Donanım:** Otacı'nın tersine eşsiz donanımda da işe yarıyor (Sancak <<D.g('banner','bozan','iyi')>> → <<D.g('banner','bozan','ust')>>).
- **Anıt'ta** Otacı'yla aralarında az fark var (doğrudan karşılaşmada <<D.ik('anit','bozan','otaci')>>).

#### Büyücü: Alazcı (ateş)

- **Anıt <<D.g('anit','alaz')>>, Sancak <<D.g('banner','alaz')>>.** Çarpan kapatılınca Anıt'ta da en güçlü: <<D.c('anit','alaz')>>.
- **Seviye:** Sancak'ta Sv 46'da en iyi (<<D.g('banner','alaz',None,46)>>), Sv 65'e doğru düşüyor (<<D.g('banner','alaz',None,65)>>).
- **Donanım:** Sancak'ta eşsiz +9'da geriliyor (<<D.g('banner','alaz','iyi')>> → <<D.g('banner','alaz','ust')>>).
- **Oyunu:** rakibe hasarda iki kipte de en iyilerden (Anıt'ta takımın <<D.ist('anit','alaz','hasar')>>'i, Sancak'ta <<D.ist('banner','alaz','hasar')>>'i). Anıt'ta en çok ölen o (savaş başına <<D.ist('anit','alaz','olum')>>; öbürlerinde en çok <<D.ist('anit','boran','olum')>>). En çok Göktaşı Düşüşü'nü kullandı.

#### Büyücü: Boran Bilgesi (yıldırım)

- **Anıt <<D.g('anit','boran')>>, Sancak <<D.g('banner','boran')>>.** Anıt'ın en güçlüsü, Sancak'ta ortalamanın altında. Düelloda ise en zayıf uzmanlık.
- **Seviye:** Anıt'ta her seviyede üstün (<<D.g('anit','boran',None,26)>>–<<D.g('anit','boran',None,65)[1:]>>). Sancak'ta hiçbir seviyede %50'ye ulaşamıyor.
- **Oyunu:** Anıt'ta hem rakibe hem anıta en çok vuran o (takım hasarının <<D.ist('anit','boran','hasar')>>'si ve <<D.ist('anit','boran','anit')>>'sı). Hamlelerinin yarısı birden çok kişiye: Yıldırım Halkası ve Zincir Yıldırım. Sancak'ta en çok ölen de o (<<D.ist('banner','boran','olum')>>).
- **Sebep:** üstünlüğünün büyük kısmı gizli çarpandan. Çarpansız Anıt'ta da ortalamanın üstünde (<<D.c('anit','boran')>>), ama Alazcı'nın gerisinde.

### Kullanılan yetenekler

Burada yazmayan uzmanlık ve seviyelerde oyunun otomatik seçimi kullanıldı. Aşağıdakiler otomatik seçimle karşılıklı denenip daha iyi ya da ona eşit çıktığı için alındı.

<!--boyama-->
{{DORTKIT}}

### Ne kadar güvenilir?

{{DORTTARZ}}

> Oyun tarzı ve yetenek seçimi değişince sonuç ne kadar oynuyor? Sütun başına 600–1.000 savaş, ±5–8 puan (şifacı satırında ±10'a kadar). Son sütunda oyuncunun iyileştirmeye verdiği değer de biraz farklıydı; farkın hepsi yetenek seçiminden olmayabilir.

- **Sağlam:** Boran'ın Anıt'taki üstünlüğü, Zırh Yaran ile Ağu'nun Anıt'ta ortalamanın altında kalması.
- **Belirsiz:** Anıt'ta Otacı, Büyübozan ve Sur. Yerleri oyun tarzına göre değişiyor (Otacı <<D.aralik('otaci')>>, Büyübozan <<D.aralik('bozan')>>, Sur <<D.aralik('sur')>>); bu üçünün Anıt sayısına tek başına güvenme.
- Hamleleri birkaç tur ileri hesaplayan daha ağır bir oyuncu da denendi; bundan iyi oynamadı (120 savaşta %42).
- Gerçek oyuncular konuşarak ortak hedef seçer; bu ölçülemez.

## PvE: tek başına

### Kendi seviyesindeki bölümler

{{PVE0}}

### 10 seviye üstündeki bölümler

{{PVE10}}

> Kazanma · hamle sayısı · kalan can. Uzmanlık ve donanım başına 72–84 savaş, Sv 10–65 birlikte (10 seviye üstü: Sv 10–56).

- **Kendi seviyesinde kimse zorlanmıyor.** Standart +3 ile bile en kötü sonuç <<enk('zayif','+0')>> (Otacı).
- **Hız farkı büyük:** Nişancı 7–8 hamlede bitirirken Otacı, Sur ve Büyübozan normal donanımda 16–24 hamle istiyor.
- **Eşsiz +5 giyen 10 seviye üstünü de hiç kaybetmiyor** ve canının %84–90'ı kalıyor. Eşsiz bulmuş oyuncuya olağan bölümler çok kolay.

### Zor kipler, Sv 65: orta donanım

{{ZORorta}}

### Zor kipler, Sv 65: iyi normal donanım

{{ZORiyi}}

### Zor kipler, Sv 65: eşsiz +5

{{ZORessiz}}

> Kutu başına 48 savaş, ±14 puan.

- **PvE'nin en güçlüleri:** Keskin Nişancı, Ağu Ustası, Zırh Yaran.
- **En zayıfları:** Alazcı ve Boran. İyi normal donanımla Yaman'da <<zr('iyi','yaman','alaz')>> ve <<zr('iyi','yaman','boran')>>, Kule 60'ta <<zr('iyi','kule60','alaz')>> ve <<zr('iyi','kule60','boran')>>. Sert vuruyorlar ama uzun savaşa canları yetmiyor.
- **Otacı ölmüyor ama öldüremiyor.** Kule 100'de eşsiz +5 ile bile <<zr('essiz','kule100','otaci')>>.
- **Eşsiz +5 bütün zor içeriği bitiriyor.** Otacı dışında herkes Kule 100'ü en az <<enk2()>> geçiyor.

## Silah türleri

{{TUR}}

> Rakipler eşsiz +5 donanımda, ölçülenin zırhı ve takısı da eşsiz; yalnız silah değişti. Kutu başına 126 düello, ±9 puan.

- **Zırh Yaran çift el silaha mecbur değil.** Tek el silah ve kalkan Sv 26'da <<t('yaran','tek_kalkan',26)>>, Sv 46'da <<t('yaran','tek_kalkan',46)>> kazandı; çift el eşsiz <<t('yaran','cift',26)>> ve <<t('yaran','cift',46)>>.
- **Sur Bekçisi kalkanı bırakınca kaybetmiyor.** Sv 65'te iki silahla <<t('sur','tek_ikili',65)>>, silah ve kalkanla <<t('sur','tek_kalkan',65)>>. Tank için ters bir sonuç.
- **Suikastçı uzmanlıkları kendi silahına bağlı değil.** Sv 26'da ikisi de yayla biraz daha iyi. Sv 65'te ikisi de eşsiz hançer çiftiyle daha iyi: Ağu <<t('agu','hancer_ikili',65)>>'e <<t('agu','yay',65)>>, yaycı Nişancı <<t('nisanci','hancer_ikili',65)>>'a <<t('nisanci','yay',65)>>.
- **Şifacı'da kalkan genelde iki topuzdan iyi.**
- **Büyücü'de silah çok az fark ettiriyor:** Alazcı'da eşsiz asa, başlangıç asasına (Meşe Asa +7) Sv 65'te yalnız <<tf()>> puan ekliyor. Eşsizin Büyücü'ye az yaramasının sebebi bu.

## Ani sıçramaların sebebi: yetenek mi, çarpan mı?

**Bu deney Sv 20 altı kuralı kaldırılmadan önce yapıldı.** Sv 19, 20, 62 ve 63'te her seferinde tek bir etken bir önceki seviyenin hâline çevrildi. İyi normal donanım, uzmanlık başına 84 düello, ±11 puan.

<!--orta=50-->
|  | Nişancı | Ağu |
|---|---|---|
| Sv 19 | %10 | %18 |
| Sv 20 | %81 | %95 |
| Sv 20, yeni yetenek hiç açılmamış | %86 | %90 |
| Sv 20, zırh Sv 19'daki gibi | %83 | %96 |
| Sv 20, nitelik dağılımı Sv 19'daki gibi | %75 | %81 |
| Sv 20, gizli çarpan Sv 19'un çarpanı | %20 | %26 |
| Sv 19, gizli çarpan Sv 20'nin çarpanı | %82 | %87 |

|  | Alazcı |
|---|---|
| Sv 62 | %27 |
| Sv 63 | %95 |
| Sv 63, gizli çarpan Sv 62'nin çarpanı | %30 |
| Sv 62, gizli çarpan Sv 63'ün çarpanı | %94 |

- **Sebep çarpan.** 20 yetenek puanı isteyen yetenekler (Çoklu Atış, Delip Geçme) aslında Sv 19'da açılıyor ve orada sıçrama yok. Sv 63'te yeni yetenek açılmıyor.
- **Sv 20'de iki sebep vardı.** Biri kaldırılan kuraldı ve Ağu'yu açıklıyordu. Öbürü uzmanlık eşleşmesi tablosu; Nişancı'nın sıçramasının büyük kısmı ondan.
- **Sv 63'ün yeri:** uzmanlık çifti tablosu. Alazcı Sv 62'de rakiplerine 0,68–0,94, Sv 63'te 1,00–1,17 kat vuruyor.

## Önerilerim

Hiçbiri uygulanmadı.

1. **Uzmanlık eşleşmesi tablosunun Sv 19–20 ve Sv 62–63 sıçramalarını gider.** Nişancı ile Alazcı'nın tek seviyede dönmesini bu çözer. Sv 12–30 arası hançer artışını da birlikte ele al; Ağu Sv 14–19'da onun yüzünden fazla güçlü.
2. **Anıt ve Sancak'taki gizli takım çarpanını yeniden ayarla.** Anıt'ta Boran'ı Alazcı'nın önüne geçiren, Sancak'ta Sur'u güçlü ve Zırh Yaran'ı zayıf yapan o. Kapatmak yetmez; Alazcı biraz kısılmalı, Ağu güçlenmeli. Boran'ın düellodaki zayıflığı ayrı bir iş: onun için tek hedefe vuran yeteneklerini güçlendir, birden çok kişiye vuranlara dokunma. Şifacıların otomatik yetenek seçimini de iyileştirme ağırlıklı yap; yapay Şifacılar ve otomatik seçimi kullanan oyuncular bugün zayıf kalıyor.
3. **Eşsiz asaları güçlendir.** Büyücü eşsiz silah bulunca öbür sınıflar kadar güçlenmiyor.
4. **Eşya ve yetenek düzenlemen bitince gizli çarpanın tamamını baştan ayarla.** Sıçramalar hemen giderilebilir, ama uzmanlıklar arası ince ayar şimdi boşa gider: her eşya değişikliği dengeyi kaydırıyor.
5. **Çetin, Yaman ve Kule'yi eşsiz donanıma göre sertleştir.**
