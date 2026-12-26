import json,re
X=json.load(open('x08.json')); E=open('../devir/eski08/08_DENGE.md').read()
def b(bas,son=None):
    i=E.index(bas); j=E.index(son,i) if son else len(E); return E[i:j].rstrip()+'\n\n'
Y=f'''# 8. Denge ölçümü (bilgi, uygulama değil)

**Astra için not:** Bu bölüm bugünkü dengenin durumunu anlatır. Buradaki hiçbir öneriyi kendiliğinden uygulama; sayılar kullanıcı karar verene kadar `veri/` klasöründeki gibi kalır. Rapor kullanıcıya yazıldı, metindeki "sen" kullanıcıdır.

Bölüm iki parçadır:

- **A. Yeni ölçüm:** sınıfların farklı eşyalarla güç dengesi. 26 Aralık 2026'da, isabet dahil bütün yeni kararlar işlendikten sonra yapıldı. Yaklaşık 61.000 savaş.
- **B. Önceki ölçümden kalanlar:** o kararlardan önce ölçülen ve tekrarlanmayan konular. Sayıları bir miktar kaymış olabilir. A ile çelişirse A geçerlidir.

# A. Yeni ölçüm: sınıflar ve eşyalar

Oyunun kendi savaş motoruyla, son yetenek kayıtlarıyla ölçüldü. İki tarafı da oyunun yapay oyuncusu oynadı. Hiçbir ayar değiştirilmedi.

## Kısa sonuç

- **PvE'de herkes oynanabilir.** Kendi seviyesinde orta donanım ve üstüyle hiçbir uzmanlık tek savaş kaybetmedi. Fark zor kiplerde açılıyor: orada Keskin Nişancı, Ağu Ustası ve Zırh Yaran önde, iki Büyücü geride.
- **Bire bir PvP'de denge seviyeye göre savruluyor.** Aynı uzmanlık bir dilimde %90, başka dilimde %10 kazanabiliyor.
- **Boran Bilgesi her donanımda en zayıf** (düellonun %8–20'si). Takım savaşında ise en iyilerden (%59).
- **Zırh Yaran her donanımda ortalamanın üstünde** (%64–76). Bunu en çok bozan Sv 63–65.
- **Eşsiz donanım sıralamayı değiştiriyor:** Sur Bekçisi %45'ten %67–78'e çıkıyor, Alazcı %51'den %30'a, Ağu Ustası %61'den %41–48'e düşüyor. Eşsizler en çok Sur Bekçisi'ne yarıyor.
- **Sv 62'den 63'e geçerken denge bir anda dönüyor.** Alazcı %24'ten %95'e fırlıyor. Sebebi eşya değil, gizli düello çarpanındaki sıçrama. Hata gibi duruyor.
- **Eşsiz takı farkı en büyük tek eşya farkı** (%97). Bu bilerek böyle: kullanıcının kararı, eşsiz takılar güçlü ve nadir olacak.

## Ölçülen donanımlar

| Ad | Silah | Zırh | Takı |
|---|---|---|---|
| Zayıf | Standart +3 | Standart +3 | Nadir +0 |
| Orta | Nadir +5 | Nadir +5 | Nadir +1 |
| İyi normal | Nadir +7 | Nadir +7 | Nadir +2 |
| Eşsiz +5 | Eşsiz +5 | Sv 55'ten sonra eşsiz +5, öncesinde Nadir +7 | Eşsiz +2 |
| Eşsiz +10 | Eşsiz +10 | Sv 55'ten sonra eşsiz +10, öncesinde Nadir +10 | Eşsiz +3 |

- Her uzmanlığa, seviyesinde ve nitelik şartında takabildiği en iyi silah, kalkan ve takı seçildi. Rastgele yan statlar dahildir.
- `03_ESYALAR.md` 3.11'de eşsiz sayılan 17 silah ve 8 aday "eşsiz" tarafına kondu.
- Takılabilecek en iyi eşsiz silah normal +7'den kötüyse normal silah bırakıldı: Zırh Yaran Sv 21–30, Ağu Sv 10–20, Alazcı Sv 56–64, Boran Sv 65.
- Eşsiz takılar 45. seviye ve üstü yerlerden düşer ama 1. seviyede takılır. Sv 10–40 eşsiz sonuçları, takıyı başka karakterinden ya da pazardan almış oyuncuyu gösterir.

## PvP: bire bir

### Donanıma göre kazanma (bütün seviyeler)

{X['PVPSINIF']}
%50 dengeli demek. İki taraf aynı seviyede ve aynı donanımda; her uzmanlık öbür yedisiyle dövüştü. Zayıf ve Orta yedi seviyede (10, 16, 26, 36, 46, 56, 65), öbürleri 16–19 seviyede ölçüldü.

- **Savaşçı:** en güçlü sınıf. Normal donanımda gücü Zırh Yaran'da, eşsizle ikisinde birden.
- **Suikastçı:** Nişancı hep %55–69. Ağu normal donanımda iyi, eşsizde geriliyor.
- **Şifacı:** Otacı her donanımda %58–65 ile beklenenden iyi; Büyübozan %39–49.
- **Büyücü:** Alazcı normal donanımda dengeli, eşsizde zayıf. Boran her yerde en altta.

### İyi normal donanım, seviye dilimlerine göre

{X['PVP_iyi']}
### Eşsiz +5, seviye dilimlerine göre

{X['PVP_essiz']}
### Eşsiz +10, seviye dilimlerine göre

{X['PVP_ust']}
Kutu başına 84–168 düello; ±8–11 puan oynayabilir. 60–65 dilimi ikiye bölündü, çünkü Sv 63'te denge birden değişiyor.

- **Early (1–20):** Savaşçı ve Otacı baskın, Suikastçı çok geride. Eşsiz donanımda Zırh Yaran geriliyor, çünkü bu seviyede ona yarayan bir eşsiz silah yok.
- **Mid (21–40):** Suikastçı yükseliyor (Nişancı %82–91). Boran çöküyor.
- **Late (41–59):** Nişancı ve Zırh Yaran %71–89. Boran neredeyse hiç kazanamıyor.
- **End (60–65):** Sv 62'ye kadar Zırh Yaran ve Nişancı, Sv 63'ten sonra Büyübozan ve Alazcı.

### Kim kimi yeniyor: iyi normal donanım, Sv 41–65

{X['MAT_iyi']}
### Kim kimi yeniyor: eşsiz +5, Sv 41–65

{X['MAT_essiz']}
### Sv 63'teki sıçrama

{X['SICRAMA']}
Karakterler neredeyse aynı, eşyalar aynı. Değişen, oyunun düelloda gizlice uyguladığı uzmanlık çifti çarpanı (`06_DUELLO_EKI.md`). Alazcı'nın Savaşçı ve Suikastçı'ya vuruşu Sv 62'de x0,68–0,79 iken Sv 63'te x1,00–1,12 oluyor. Yani bir seviye atlayınca aynı rakibe birden %27–54 daha sert vuruyor. Çarpan kapatılıp denendi: o zaman Alazcı Sv 62'de %83, Sv 63'te %93 kazanıyor, sıçrama kayboluyor.

### Gizli çarpan ne yapıyor

{X['CARPAN']}
Yalnız uzmanlık çifti çarpanı kapatıldı; yetenek ve vuran-hedef çarpanları açık kaldı. Uzmanlık başına 196 düello.

- Çarpan Savaşçı ve Nişancı'yı yukarı, Büyücü ve Büyübozan'ı aşağı itiyor.
- Kapatmak da çözüm değil: iyi normal donanımda bu kez Alazcı %77 ile en üste çıkıyor. Boran yine en alttakilerden.
- Çarpan tek bir donanım düzeyine göre ayarlanmış. Eşyalar değişince denge de kayıyor.

## PvP: eşya farkı ne kadar kazandırıyor

{X['PARCA'].replace('·  |','· |')}
Rakip her zaman iyi normal donanımda (Nadir +7, takı +2), aynı seviyede. Satır başına 1.568–1.792 düello. Eşsiz zırh Sv 55'te başladığı için öncesi yok.

- **Takı > silah ya da zırh.** Yalnız takısı eşsiz olan %97 kazanıyor. Bilerek böyle bırakılıyor.
- **Normal +10, eşsiz +5'i yakalayamıyor:** baştan ayağa Nadir +10 ve takı +3 giyen, eşsiz +5 ve takı +2 giyene karşı yalnız {X['N10E']} kazandı.
- **Boran eşyayla kurtulmuyor.** Hepsi eşsizken bile "iyi normal" rakiplere karşı %88; öbür uzmanlıkların hepsi %100.

## Çapulcu Dişi, kaçınma ve isabet

{X['KACINMA']}
Suikastçı'nın ve rakibin geri kalan donanımı eşsiz. Uzmanlık başına 56 düello, ±13 puan. İlk satır kaçınması yalnız Sıyrılma'dan (%5) gelen hâlidir. Çift Çapulcu Dişi'nin kaçınması +5'te %31, +10'da %59'dur (Sıyrılma dahil).

- **Çift Çapulcu Dişi güçlü ama her şeyi ezmiyor.** Sv 56'da Nişancı'yı %27–32'den %82–88'e çıkarıyor. Sv 65'te Ağu'da %30–46, Nişancı'da %45–50.
- **Kaçınmayı isabet frenliyor.** Rakipte isabet olmasaydı aynı Suikastçı %57–100 kazanırdı.
- **İsabet beklenenden bol.** Normal donanımda rastgele yan statlar tek başına %12–37 isabet veriyor. Eşsiz donanımda toplam ortalama %30–95: Savaşçı'da en çok, Büyücü'de en az. Bu yüzden Sv 56'da eşsiz +10 giyen Savaşçı, iki Çapulcu Dişi'nin %59 kaçınmasını çoğu zaman tamamen siliyor.
- **İskelet Kemer ayrıca fark yaratmadı.** Rakip onu takınca Suikastçı daha az değil, biraz daha çok kazandı; çünkü zaten yeterince isabeti var ve daha faydalı bir kemerden oluyor.

## PvP: takım savaşı (4'e 4, Anıt kuralları)

{X['GRUP']}
O uzmanlık takımda olduğunda takımın kazanma oranı. Sv 26, 46 ve 65'te 3.000 savaş, uzmanlıklar rastgele dağıtıldı. ±2 puan.

{X['SIFACI']}
- **Takımda fark düellodan çok daha küçük.** Altı uzmanlık %47–59 arasında.
- **Boran burada en iyi,** çünkü yetenekleri dört kişiye birden vuruyor.
- **Şifacı takım savaşında yük oluyor.** Şifacısız takım %68, iki şifacılı %33. Kaybettiği hasar, iyileştirdiğinden fazla. Yapay oyuncu iyileştirmeyi iyi zamanlayamıyor; gerçek oyuncuda fark daha az olabilir.

## PvE: tek başına

### Kendi seviyesindeki bölümler

{X['PVE0']}
### 10 seviye üstündeki bölümler

{X['PVE10']}
Kazanma · hamle sayısı · kalan can. Uzmanlık ve donanım başına 72–84 savaş, Sv 10–65 birlikte (10 seviye üstü: Sv 10–56).

- **Kendi seviyesinde kimse zorlanmıyor.** Standart +3 ile bile en kötü sonuç %93 (Otacı).
- **Hız farkı büyük:** Nişancı 7–8 hamlede bitirirken Otacı, Sur ve Büyübozan normal donanımda 16–23 hamle istiyor.
- **Eşsiz +5 giyen 10 seviye üstünü de hiç kaybetmiyor** ve canının %84–90'ı kalıyor. Eşsiz bulmuş oyuncuya olağan bölümler çok kolay.

### Zor kipler, Sv 65: orta donanım

{X['ZORorta']}
### Zor kipler, Sv 65: iyi normal donanım

{X['ZORiyi']}
### Zor kipler, Sv 65: eşsiz +5

{X['ZORessiz']}
Kutu başına 48 savaş, ±14 puan.

- **PvE'nin en güçlüleri:** Keskin Nişancı, Ağu Ustası, Zırh Yaran.
- **En zayıfları:** Alazcı ve Boran. İyi normal donanımla Yaman'ın yarısını, Kule 60'ın neredeyse hepsini kaybediyorlar. Sert vuruyorlar ama uzun savaşa canları yetmiyor.
- **Otacı ölmüyor ama öldüremiyor.** Kule 100'de eşsiz +5 ile bile %21.
- **Eşsiz +5 bütün zor içeriği bitiriyor.** Otacı dışında herkes Kule 100'ü %100 geçiyor.

## Silah türleri

Rakipler eşsiz +5 donanımda, silah türü başına 42 düello, ±15 puan.

- **Zırh Yaran çift el silaha mecbur değil.** Sv 26'da tek el silah ve kalkan %93, Sv 46'da %99 kazandı; çift el eşsiz %30 ve %95. Sv 65'te üç düzen birbirine yakın (%58–69).
- **Sur Bekçisi kalkanı bırakınca kaybetmiyor.** Sv 65'te iki kılıçla %69, kılıç ve kalkanla %48. Tank için ters bir sonuç.
- **Suikastçı uzmanlıkları silaha bağlı değil.** Sv 65'te yaycı Nişancı çift Çapulcu Dişi ile %48, yayla %38. Sv 26'da hançerci Ağu yayla %79, hançerle %64–67.
- **Şifacı'da kalkan genelde iki topuzdan iyi.**
- **Büyücü'de silah çok az fark ettiriyor:** başlangıç asası (Meşe Asa +7) en iyi eşsiz asanın 7 puan gerisinde. Eşsizin Büyücü'ye az yaramasının sebeplerinden biri bu.

## Önerilerim (yeni ölçümden)

Hiçbiri uygulanmadı.

1. **Sv 62–63 arasındaki çarpan sıçramasını düzelt.** En ucuz ve en etkili adım.
2. **Boran'ın tek hedefe hasarını yükselt.** Takımda iyi olduğu için dört kişiye vuran yetenekleri değil, tek hedefe vuranları.
3. **Eşsiz Büyücü eşyalarını güçlendir.** Büyücü eşsiz bulunca öbür sınıflar kadar güçlenmiyor.
4. **Eşya ve yetenek düzenlemen bitince gizli çarpanı baştan ayarla.** Şimdi ayarlamak boşa gider, çünkü her eşya değişikliği dengeyi kaydırıyor.
5. **Early Suikastçı'yı destekle,** Sv 10–20'de kendi eşitleriyle yarışamıyor.
6. **Çetin, Yaman ve Kule'yi eşsiz donanıma göre sertleştir.**

## Bu ölçümün sınırı

- Yapay oyuncu iki tarafı da aynı akılla oynadı; gerçek oyuncu şifayı, kilidi ve kaçınmayı daha iyi kullanabilir.
- Nitelik puanları her karakterde aynı düzenle dağıtıldı; başka dağılımlar denenmedi.
- Sancak, Hisar, birlikte yaratık savaşı ve yoldaşlar bu turda ölçülmedi.
- Ara seviyelerde (ör. 12, 19, 39) bir alttaki ölçüm seviyesinin eşyası kullanıldı.

# B. Önceki ölçümden kalanlar

26 Aralık kararlarından **önce** ölçüldü ve tekrarlanmadı. O gün Atik Adım ve Karşı Atış oyuncunun kendisine vuruyordu, Kör Etme'de Körlük yoktu, İskelet Kemer ve Kurukafa Dizisi +%50 saldırı veriyordu, isabet etki şansını artırıyordu, eşyalarda yan stat yoktu. Eski solo PvE ve düello tabloları kaldırıldı; yerlerini A aldı.

'''
Y+=b('## Parti: birlikte','## PvP')
s=b('### Senin düzenlemen mi yaptı?','### Neden böyle'); Y+=s.replace('### Senin','## Senin')
s=b('### Neden böyle','### Takım savaşları'); Y+=s.replace('### Neden böyle','## Düelloda neden böyle')
s=b('### Takım savaşları','## Sınıfların ham gücü').replace('### Takım savaşları','## Sancak ve Hisar')
L=[]
for l in s.split('\n'):
    if l.startswith('| '):
        c=l.split('|'); del c[2]; l='|'.join(c)
    elif l.startswith('|---'): l='|---|---|---|'
    if l.startswith('- 4’e 4’te') or l.startswith('- Seviye dilimleri'): continue
    L.append(l)
s='\n'.join(L); print(s); s=s.replace('1.600 savaş, orta donanım, takım arkadaşları yapay. Uzmanlık başına Anıt 88, öbürleri 56 savaş;','Orta donanım, takım arkadaşları yapay. Uzmanlık başına 56 savaş;'); Y+=s
Y+=b('## Sınıfların ham gücü','## Eşyalar')
s=b('## Eşyalar','## Eksik ve yanlışlar')
s=''.join(l+'\n' for l in s.split('\n') if not l.startswith('| İskelet Kemer takınca')); s=s.replace(', İskelet Kemer\'in eski hâli en çok burada fark yaratıyordu',''); print([l for l in s.split('\n') if 'İskelet' in l]); Y+=s.rstrip()+'\n\n'
s=b('## Eksik ve yanlışlar','## Önerilerim'); Y+=s
s=b('## Önerilerim','### 2. önerinin denemesi').replace('## Önerilerim','## Önceki öneriler')
s=''.join(l+'\n' for l in s.split('\n') if not l.startswith('- **Normal takılara giyme')); Y+=s.rstrip()+'\n\n'
Y+=b('### 2. önerinin denemesi','## Ölçümün sınırı')
s=b('## Ölçümün sınırı'); Y+=s.replace('## Ölçümün sınırı','## Önceki ölçümün sınırı')
Y=re.sub(r'\n{3,}','\n\n',Y).rstrip()+'\n'
open('../devir/belge/08_DENGE.md','w').write(Y); print(len(Y)); print(Y[Y.index('## Önceki öneriler'):][:2600])
