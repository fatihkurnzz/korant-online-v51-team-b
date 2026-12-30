# 5. Yaratıklar, bölgeler, bölümler

## 5.1 Dosyalar
`veri/yaratiklar.json` (146 yaratık; 1, 10, 20, 30, 40, 50, 60, 65. seviyedeki değerleri), `veri/yaratik_kurallari.json`, `veri/yaratik_yetenekleri.json` (29 yetenek), `veri/bolumler.json` (100 bölüm, dalga dalga, gerçek can/saldırı/savunma).

## 5.2 Yaratığın gücü
```
can            = yuvarla((45 + 17 x Sv)  x yaratık can katsayısı     x rütbe x bölge x güçlendirme)
saldırı = büyü = yuvarla((14 + 9 x Sv)   x yaratık saldırı katsayısı x rütbe x bölge x güçlendirme)
savunma        = yuvarla((10 + 1,8 x Sv) x yaratık savunma katsayısı x güçlendirme)
```
- Rütbe: olağan 1 / 1 (can / saldırı), azılı 2,4 / 1,2.
- Bölge çarpanı (can / saldırı): Vahran Ovası 1 / 1, Kül Geçidi 1 / 0,87, Kızıl Bahar Meydanı 1 / 1, Sisli Çukur 0,9 / 0,88.
- Güçlendirme: bey can x1,25, saldırı x1,2, savunma x1,1. Bey olmayanda can x1,8, saldırı x1,6; bu çarpan Sv10'da 1'dir ve Sv40'a kadar doğrusal büyür.
- Kritik hasarı 1,5. Kilit direnci: bey %60, yüzbaşı %40.
- Yaratığın bütün vuruşları elinde tuttuğu silah sınıfına göre senin silah savunmana takılır (`wt` alanı).
- Direnç yalnız **30. seviye ve üstünde** başlar: kemik zırhlılar ok +%15, hançer +%10; kalkanlılar kılıç +%10, ok +%10; ateş yaratıkları ateş +%15; buz yaratıkları buz +%15. Yaratık direnci yüzdedir, puan değildir.
- **Zayıflık:** ateş, buz ya da yıldırım. Vurulunca x1,25.

## 5.3 Tek oyunculu ayar
Oyuncu yaratığa karşı şu an tek karakterle savaşır. Bunun için iki ayar vardır, tabloları `veri/yaratik_kurallari.json` → `tekKisilikOlcek`:
1. Dalgada en çok 3 düşman kalır (bey > yüzbaşı > azılı > olağan önceliğiyle). Çıkarılanların deneyimi, akçesi ve **eşya düşme şansı** kalanlara dağıtılır (çarpan = dalgadaki yaratık sayısı / kalan sayısı, iki ondalığa yuvarlanır: 4/3 → 1,33); taş, mühür ve öbür zarlar çoğaltılmaz. Kalanların canı ve saldırısı `mob`, `cap`, `boss` eğrileriyle çarpılır.
2. Oyuncunun canı, saldırısı, büyüsü ve savunması sınıfa (`cls`) ve uzmanlığa (`path`) göre çarpılır. Eğriler [seviye, çarpan] noktalarıdır, arası doğrusal, uçların dışı sabittir.

Tablodaki alanlar ve ne zaman işledikleri (hepsi [seviye, çarpan] noktalarıdır; tek sayı ise her seviyede aynıdır). Oyuncu çarpanlarının sırası, her adımda yuvarlanarak: `lowGear` → Avcı Seferi'nde toplanan özellikler → `cls` → `path` → `endPath` → `kulePath` → `baskinPath` → `wellPath` / `akinPath` / `eventPath` → Yaman bey çarpanı → klan Talim'i → Han içeceği.

| Alan | Kime | Hangi kipte |
|---|---|---|
| `mob`, `cap`, `boss` | olağan ve azılı, yüzbaşı, bey: can ve saldırı/büyü | bölümler, Avcı Seferi, Yeraltı Ocağı, Gök Yarığı, Mühürlü Oda, Akın, Kristal Nöbeti, Kül Kulesi, Nessa'yı kurtarma savaşı |
| `mode` | aynı yaratıkların canı ve saldırısı bir kez daha çarpılır | `well` Avcı Seferi 0,65, `rift` Gök Yarığı 1,15, `akin` Akın 0,6, `depth` Yeraltı Ocağı 1,2, `kule` Kül Kulesi 1,2, `seal` Mühürlü Oda 1 |
| `event` | Oba Avı ve Dünya Baskını yaratığı: can x0,3, saldırı x0,55 | Oba Avı, Dünya Baskını |
| `guard` | Hisar muhafızları: can x0,55, saldırı ve büyü x0,6 | Hisar |
| `cls`, sonra `path` | oyuncu, sınıfa ve uzmanlığa göre | `mob` satırındaki kipler, Oba Avı, Dünya Baskını |
| `endPath` | Ağu Ustası (65. seviyede x1,3) ve Keskin Nişancı (x1,25): can, saldırı, büyü. Ağu Ustası'nda 50., Keskin Nişancı'da 55. seviyeden sonra büyür | bölümler, Yeraltı Ocağı, Kül Kulesi, Gök Yarığı, Mühürlü Oda |
| `kulePath` | Boran Bilgesi büyü x0,91 | Kül Kulesi |
| `baskinPath` | saldırı ve büyü | Dünya Baskını |
| `wellPath`, `akinPath`, `eventPath` | uzmanlığa göre | Avcı Seferi; Akın; Oba Avı ve Dünya Baskını |
| `lowGear`, `lowGearIL` | eşya seviyesi düşük oyuncunun canı ve savunması. g = (r5 − eşya seviyesi) / (r5 − s4), 0-1 arası; çarpan = 1 + (tablo − 1) x g | `rift` Gök Yarığı, `well` Avcı Seferi |
| `max` | dalgada kalacak en çok yaratık (3) | `mob` satırındaki kipler |
| `wellDeep` | tanımlı ama hiçbir yerde kullanılmıyor | - |

Yemin ve destan savaşlarında yalnız `path` işler, sınıf çarpanı ve yaratık ölçeği işlemez. Yaman turdaki **bey** bölümlerinde Büyübozan'ın canı, saldırısı ve büyüsü ayrıca x1,15 olur. Bu ölçekler parti savaşında, Sancak, Anıt ve Meydan'da yoktur.

**Kristal Nöbeti'nin kendi çarpanları.** Oyuncunun canı, saldırısı, büyüsü ve savunması, yukarıdaki çarpanlardan **önce** uzmanlığa, sınıfa ve aşamaya (dalga, muhafız, bey) göre ayrıca çarpılır. Tablolar `veri/yaratik_kurallari.json` → `kristalNobeti` içindedir (`solo` tek kişi, `coop` parti):
- can = `uzmanlik` x `asama` x `sinif`; saldırı ve büyü = `uzmanlik` x `asama`.
- Savunma, çarpanın 1'den sapmasının **yarısı** kadar değişir. `asama` satırında can, saldırı ve savunma ayrı yazılıysa üçü olduğu gibi kullanılır.
- Partide `cls` ve `path` işlemez, dalga 3 yaratığa indirilmez. Yaratık canı x k, saldırısı x (0,7 + 0,3 x k); k = kişi sayısı / 2,2 (en az 1), beyde k x 0,9.

Bu çarpanlar **denge ayarıdır**. Kullanıcı dengeyi yeniden yapacağını söyledi. Dört kişilik takım oyunu kurarsan bu iki ayarı kapat ve dalgayı tam sayıda kullan.
`veri/bolumler.json` içindeki değerler bu ölçekten **önceki** ham değerlerdir.

## 5.4 Bölümler
- 4 bölge x 25 = 100 bölüm. Her 5 bölümde bir kapı (yüzbaşı) ya da bey vardır.
- **Bölümler seviyeye yayılır (kullanıcı kararı, 30 Aralık).** Olağan zorlukta her bölgenin 25 bölümü beşerli açılır; bir bölüm için hem önceki bölümü geçmek hem de şu seviyeye gelmek gerekir (`veri/bolumler.json` → `acilmaSeviyesi`):

  | Bölge | 1-5 | 6-10 | 11-15 | 16-20 | 21-25 |
  |---|---|---|---|---|---|
  | Vahran Ovası | Sv 1 | Sv 1 | Sv 1 | Sv 1 | Sv 1 |
  | Kül Geçidi | Sv 16 | Sv 19 | Sv 22 | Sv 25 | Sv 28 |
  | Kızıl Bahar Meydanı | Sv 35 | Sv 37 | Sv 40 | Sv 43 | Sv 46 |
  | Sisli Çukur | Sv 50 | Sv 53 | Sv 56 | Sv 58 | Sv 62 |

  Geçilmiş bölüm kapanmaz. Çetin ve Yaman ayrı bir şarta bakar: ikisi de 65. seviyede açılır. Kural gelmeden önce kendi seviyesinin ilerisine geçmiş kayıt, kaldığı bölgeyi eski kuralla bitirir. Seviye bekleten bölümde "Sv. N gerekli" yazar, yeni basamak açılınca oyuncuya bildirim gider.
- Enerji: olağan bölüm 6, kapı 8, bey 0. Çetin'de 8 ve 10, Yaman'da 10 ve 12; bey yine 0.
- **Kesilen her yaratığın ödülü** (ödül payı: olağan 1, azılı 3, yüzbaşı 8, bey 30):
  - deneyim = yuvarla((6 + 3 x Sv) x ödül payı)
  - akçe = yuvarla((4 + 2 x Sv) x ödül payı); 25. seviyenin üstünde (4 + 50 + 1,45 x (Sv − 25)) x ödül payı. Çetin'de x1,5, Yaman'da x2.
- Deneyim ve eşya **yalnız zaferde** verilir.
- **Daha önce geçilmiş olağan bölümde** (Olağan tur) deneyim yaratıklardan toplanmaz: o bölgedeki olağan bölümlerin enerji başına ortalama deneyimi x bölümün enerjisi x (3. bölgede 1,14, 4. bölgede 0,98, öbürlerinde 1).
- Geçilmiş bey bölümüne günde 1 kez girilir; geçilene kadar sınır yoktur.
- Bey savaşında öfke 110. turdan sonra başlar.
- Üç zorluk turu: **Olağan**, **Çetin**, **Yaman**. Son ikisinde bütün yaratıklar 65. seviyedir.

| | Çetin | Yaman |
|---|---|---|
| Can | x1,3 - 2,0 | x1,9 - 2,1 |
| Bey canı | x0,95 - 1,12 | x1,10 - 1,16 |
| Saldırı | x1,10 - 1,35 | x1,36 - 1,42 |
| Savunma | x1,0 - 1,2 | x1,2 - 1,3 |
| Direnç | +%10 | +%18 |
| Savunma delme | %10 | %20 |
| Akçe | x1,5 | x2 |

Aralıklar ilk bölümden son bölüme doğrusal büyür.

- **Çetin ve Yaman'da bölgenin kendi çarpanı kullanılmaz.** Onun yerine her bölgede can x0,9 ve saldırı/büyü x0,88 geçer; tablodaki değer bunun üstüne çarpılır.
- **Direnç artışı** yaratığın zayıf olduğu element **dışındaki** ateş, buz ve yıldırım dirençlerine ve kendi silah sınıfına karşı savunmasına eklenir. Zayıf olduğu elemente eklenmez.

**Bölüm sonucu**
- Yıldız: takımda kalan can %50'nin üstündeyse 3, %25'in üstündeyse 2, değilse 1.
- İlk geçişte fazladan 50 x bölüm seviyesi akçe (Çetin'de x2, Yaman'da x3). Kapı ve bey bölümü ayrıca yakut verir: Olağan 5 ve 20, Çetin 10 ve 30, Yaman 15 ve 50. Olağan turda kapı 1 Kaba, bey 1 İnce taş da verir.
- Kaybedilen savaşta kesilen yaratıkların akçesinin %25'i kalır. Bey savaşında buna, beye verilen hasar oranı x beyin akçesi x 0,5 eklenir (aynı beyde günde en çok 5 kez; sonrakilerde akçe gelmez).

## 5.5 Yüz bölüm

| Bölüm | Bölge | Tür | Ad | Seviye | Enerji | Dalga | Düşman |
|---|---|---|---|---|---|---|---|
| 1-1 | Vahran Ovası | olağan | Küçük Bandikut | 1 | 6 | 3 | Küçük Bandikut, Küçük Bandikut / Küçük Bandikut, Küçük Bandikut, Küçük Bandikut / Küçük Bandikut, Azılı Küçük Bandikut, Küçük Bandikut |
| 1-2 | Vahran Ovası | olağan | Küçük Bandikut | 2 | 6 | 3 | Küçük Bandikut, Yaban Bandikut / Küçük Bandikut, Küçük Bandikut, Yaban Bandikut / Küçük Bandikut, Yaban Bandikut, Kuduz Bandikut |
| 1-3 | Vahran Ovası | olağan | Küçük Bandikut | 3 | 6 | 3 | Küçük Bandikut, Yaban Bandikut, Kuduz Bandikut / Yaban Bandikut, Bandikut, Leşçil Bandikut, Kuduz Bandikut / Küçük Bandikut, Yaban Bandikut, Bandikut, Azılı Kuduz Bandikut |
| 1-4 | Vahran Ovası | olağan | Küçük Bandikut | 3 | 6 | 3 | Küçük Bandikut, Yaban Bandikut, Kuduz Bandikut, Leşçil Bandikut / Yaban Bandikut, Azılı Küçük Bandikut, Leşçil Bandikut, Kuduz Bandikut / Küçük Bandikut, Yaban Bandikut, Azılı Yaban Bandikut, Bandikut, Kuduz Bandikut |
| 1-5 | Vahran Ovası | kapı | Yamyam Bandikut | 4 | 8 | 3 | Küçük Bandikut, Yaban Bandikut, Kuduz Bandikut / Yaban Bandikut, Azılı Küçük Bandikut, Bandikut, Kuduz Bandikut / Yaban Bandikut, Yamyam Bandikut, Kuduz Bandikut |
| 1-6 | Vahran Ovası | olağan | Solucan | 5 | 6 | 3 | Solucan, Toprak Solucanı, Kan Solucanı / Solucan, Solucan, Toprak Solucanı, Kan Solucanı / Solucan, Toprak Solucanı, Orman Sülüğü, Kan Solucanı |
| 1-7 | Vahran Ovası | olağan | Solucan | 6 | 6 | 3 | Solucan, Toprak Solucanı, Kan Solucanı / Solucan, Mağara Sülüğü, Toprak Solucanı, Kan Solucanı / Solucan, Toprak Solucanı, Azılı Mağara Sülüğü, Kan Solucanı |
| 1-8 | Vahran Ovası | olağan | Solucan | 7 | 6 | 3 | Solucan, Toprak Solucanı, Kan Solucanı / Toprak Solucanı, Orman Sülüğü, Mağara Sülüğü, Kan Solucanı / Solucan, Toprak Solucanı, Orman Sülüğü, Azılı Kan Solucanı |
| 1-9 | Vahran Ovası | olağan | Solucan | 7 | 6 | 3 | Solucan, Toprak Solucanı, Kan Solucanı, Mağara Sülüğü / Toprak Solucanı, Azılı Solucan, Mağara Sülüğü, Kan Solucanı / Solucan, Toprak Solucanı, Azılı Toprak Solucanı, Orman Sülüğü, Kan Solucanı |
| 1-10 | Vahran Ovası | kapı | Kapkaççı | 8 | 8 | 3 | Solucan, Toprak Solucanı, Kan Solucanı / Toprak Solucanı, Azılı Solucan, Orman Sülüğü, Kan Solucanı / Toprak Solucanı, Kapkaççı, Kan Solucanı |
| 1-11 | Vahran Ovası | olağan | Goblin | 9 | 6 | 3 | Goblin, Goblin Fedai, Goblin Ölücü / Goblin, Goblin, Goblin Fedai, Goblin Ölücü / Goblin, Goblin Fedai, Goblin Hokkabaz, Goblin Ölücü |
| 1-12 | Vahran Ovası | olağan | Goblin | 10 | 6 | 3 | Goblin, Goblin Fedai, Goblin Ölücü / Goblin, Öcü, Goblin Fedai, Goblin Ölücü / Goblin, Goblin Fedai, Azılı Öcü, Goblin Ölücü |
| 1-13 | Vahran Ovası | olağan | Goblin | 11 | 6 | 3 | Goblin, Goblin Fedai, Goblin Ölücü / Goblin Fedai, Kobold, Goblin Hokkabaz, Goblin Ölücü / Goblin, Goblin Fedai, Kobold, Azılı Goblin Ölücü |
| 1-14 | Vahran Ovası | olağan | Goblin | 11 | 6 | 3 | Goblin, Goblin Fedai, Goblin Ölücü, Goblin Hokkabaz / Goblin Fedai, Azılı Goblin, Goblin Hokkabaz, Goblin Ölücü / Goblin, Goblin Fedai, Azılı Goblin Fedai, Öcü, Goblin Ölücü |
| 1-15 | Vahran Ovası | kapı | Hobgoblin | 12 | 8 | 3 | Goblin, Goblin Fedai, Goblin Ölücü / Goblin Fedai, Azılı Goblin, Öcü, Goblin Ölücü / Goblin Fedai, Hobgoblin, Goblin Ölücü |
| 1-16 | Vahran Ovası | olağan | İskelet | 13 | 6 | 3 | İskelet, İskelet Savaşçı, Yanan İskelet / İskelet, İskelet, İskelet Savaşçı, Yanan İskelet / İskelet, İskelet Savaşçı, İskelet Şövalye, Yanan İskelet |
| 1-17 | Vahran Ovası | olağan | İskelet | 14 | 6 | 3 | İskelet, İskelet Savaşçı, Yanan İskelet / İskelet, İskelet Şövalye, İskelet Savaşçı, Yanan İskelet / İskelet, İskelet Savaşçı, Azılı İskelet Şövalye, Yanan İskelet |
| 1-18 | Vahran Ovası | olağan | İskelet | 14 | 6 | 3 | İskelet, İskelet Savaşçı, Yanan İskelet / İskelet Savaşçı, İskelet Şövalye, İskelet Şövalye, Yanan İskelet / İskelet, İskelet Savaşçı, İskelet Şövalye, Azılı Yanan İskelet |
| 1-19 | Vahran Ovası | olağan | İskelet | 15 | 6 | 3 | İskelet, İskelet Savaşçı, Yanan İskelet, İskelet Şövalye / İskelet Savaşçı, Azılı İskelet, İskelet Şövalye, Yanan İskelet / İskelet, İskelet Savaşçı, Azılı İskelet Savaşçı, İskelet Şövalye, Yanan İskelet |
| 1-20 | Vahran Ovası | kapı | İskelet Er Başı | 16 | 8 | 3 | İskelet, İskelet Savaşçı, Yanan İskelet / İskelet Savaşçı, Azılı İskelet, İskelet Şövalye, Yanan İskelet / İskelet Savaşçı, İskelet Er Başı, Yanan İskelet |
| 1-21 | Vahran Ovası | olağan | Azman Kurt | 17 | 6 | 3 | Azman Kurt, Kurt Tazısı, Kasvet Tazısı / Azman Kurt, Azman Kurt, Kurt Tazısı, Kasvet Tazısı / Azman Kurt, Kurt Tazısı, Cehennem Tazısı, Kasvet Tazısı |
| 1-22 | Vahran Ovası | olağan | Azman Kurt | 18 | 6 | 3 | Azman Kurt, Kurt Tazısı, Kasvet Tazısı / Azman Kurt, Cehennem Tazısı, Kurt Tazısı, Kasvet Tazısı / Azman Kurt, Kurt Tazısı, Azılı Cehennem Tazısı, Kasvet Tazısı |
| 1-23 | Vahran Ovası | olağan | Azman Kurt | 18 | 6 | 3 | Azman Kurt, Kurt Tazısı, Kasvet Tazısı / Kurt Tazısı, Cehennem Tazısı, Cehennem Tazısı, Kasvet Tazısı / Azman Kurt, Kurt Tazısı, Cehennem Tazısı, Azılı Kasvet Tazısı |
| 1-24 | Vahran Ovası | olağan | Azman Kurt | 19 | 6 | 3 | Azman Kurt, Kurt Tazısı, Kasvet Tazısı, Cehennem Tazısı / Kurt Tazısı, Azılı Azman Kurt, Cehennem Tazısı, Kasvet Tazısı / Azman Kurt, Kurt Tazısı, Azılı Kurt Tazısı, Cehennem Tazısı, Kasvet Tazısı |
| 1-25 | Vahran Ovası | bey | Kurtadam | 20 | 0 | 1 | Azılı Kurt Tazısı, Kurtadam, Azılı Kasvet Tazısı |
| 2-1 | Kül Geçidi | olağan | Tarantula | 20 | 6 | 3 | Tarantula, Kıskaçlı Akrep, Karadul / Tarantula, Tarantula, Kıskaçlı Akrep, Karadul / Tarantula, Kıskaçlı Akrep, Akrep, Karadul |
| 2-2 | Kül Geçidi | olağan | Tarantula | 21 | 6 | 3 | Tarantula, Kıskaçlı Akrep, Karadul / Tarantula, Uyuşturan, Kıskaçlı Akrep, Karadul / Tarantula, Kıskaçlı Akrep, Azılı Uyuşturan, Karadul |
| 2-3 | Kül Geçidi | olağan | Tarantula | 22 | 6 | 3 | Tarantula, Kıskaçlı Akrep, Karadul / Kıskaçlı Akrep, Akrep, Uyuşturan, Karadul / Tarantula, Kıskaçlı Akrep, Akrep, Azılı Karadul |
| 2-4 | Kül Geçidi | olağan | Tarantula | 23 | 6 | 3 | Tarantula, Kıskaçlı Akrep, Karadul, Uyuşturan / Kıskaçlı Akrep, Azılı Tarantula, Uyuşturan, Karadul / Tarantula, Kıskaçlı Akrep, Azılı Kıskaçlı Akrep, Akrep, Karadul |
| 2-5 | Kül Geçidi | kapı | İğneli | 23 | 8 | 3 | Tarantula, Kıskaçlı Akrep, Karadul / Kıskaçlı Akrep, Azılı Tarantula, Akrep, Karadul / Kıskaçlı Akrep, İğneli, Karadul |
| 2-6 | Kül Geçidi | olağan | Zombi | 24 | 6 | 3 | Zombi, Ölmeyen, Çürük Göz / Zombi, Zombi, Ölmeyen, Çürük Göz / Zombi, Ölmeyen, Yamyam Tarantula, Çürük Göz |
| 2-7 | Kül Geçidi | olağan | Zombi | 25 | 6 | 3 | Zombi, Ölmeyen, Çürük Göz / Zombi, Çürümüş Zombi, Ölmeyen, Çürük Göz / Zombi, Ölmeyen, Azılı Çürümüş Zombi, Çürük Göz |
| 2-8 | Kül Geçidi | olağan | Zombi | 26 | 6 | 3 | Zombi, Ölmeyen, Çürük Göz / Ölmeyen, Yamyam Tarantula, Çürümüş Zombi, Çürük Göz / Zombi, Ölmeyen, Yamyam Tarantula, Azılı Çürük Göz |
| 2-9 | Kül Geçidi | olağan | Zombi | 27 | 6 | 3 | Zombi, Ölmeyen, Çürük Göz, Çürümüş Zombi / Ölmeyen, Azılı Zombi, Çürümüş Zombi, Çürük Göz / Zombi, Ölmeyen, Azılı Ölmeyen, Yamyam Tarantula, Çürük Göz |
| 2-10 | Kül Geçidi | kapı | Kül Şövalye | 28 | 8 | 3 | Zombi, Ölmeyen, Çürük Göz / Ölmeyen, Azılı Zombi, Yamyam Tarantula, Çürük Göz / Ölmeyen, Kül Şövalye, Çürük Göz |
| 2-11 | Kül Geçidi | olağan | Kertenkele Adam | 28 | 6 | 3 | Kertenkele Adam, Kertenkele Savaşçı, Çamur Adam / Kertenkele Adam, Kertenkele Adam, Kertenkele Savaşçı, Çamur Adam / Kertenkele Adam, Kertenkele Savaşçı, Kum Adam, Çamur Adam |
| 2-12 | Kül Geçidi | olağan | Kertenkele Adam | 29 | 6 | 3 | Kertenkele Adam, Kertenkele Savaşçı, Çamur Adam / Kertenkele Adam, Kum Adam, Kertenkele Savaşçı, Çamur Adam / Kertenkele Adam, Kertenkele Savaşçı, Azılı Kum Adam, Çamur Adam |
| 2-13 | Kül Geçidi | olağan | Kertenkele Adam | 30 | 6 | 3 | Kertenkele Adam, Kertenkele Savaşçı, Çamur Adam / Kertenkele Savaşçı, Kum Adam, Kum Adam, Çamur Adam / Kertenkele Adam, Kertenkele Savaşçı, Kum Adam, Azılı Çamur Adam |
| 2-14 | Kül Geçidi | olağan | Kertenkele Adam | 31 | 6 | 3 | Kertenkele Adam, Kertenkele Savaşçı, Çamur Adam, Kum Adam / Kertenkele Savaşçı, Azılı Kertenkele Adam, Kum Adam, Çamur Adam / Kertenkele Adam, Kertenkele Savaşçı, Azılı Kertenkele Savaşçı, Kum Adam, Çamur Adam |
| 2-15 | Kül Geçidi | bey | Kertenkele Yüzbaşı | 32 | 0 | 1 | Azılı Kertenkele Savaşçı, Kertenkele Yüzbaşı, Azılı Çamur Adam |
| 2-16 | Kül Geçidi | olağan | Alev Kayası | 33 | 6 | 3 | Alev Kayası, Taş Golem, Volkan Kayası / Alev Kayası, Alev Kayası, Taş Golem, Volkan Kayası / Alev Kayası, Taş Golem, Kara Taş, Volkan Kayası |
| 2-17 | Kül Geçidi | olağan | Alev Kayası | 33 | 6 | 3 | Alev Kayası, Taş Golem, Volkan Kayası / Alev Kayası, Dev Kaya, Taş Golem, Volkan Kayası / Alev Kayası, Taş Golem, Azılı Dev Kaya, Volkan Kayası |
| 2-18 | Kül Geçidi | olağan | Alev Kayası | 34 | 6 | 3 | Alev Kayası, Taş Golem, Volkan Kayası / Taş Golem, Kara Taş, Dev Kaya, Volkan Kayası / Alev Kayası, Taş Golem, Kara Taş, Azılı Volkan Kayası |
| 2-19 | Kül Geçidi | olağan | Alev Kayası | 35 | 6 | 3 | Alev Kayası, Taş Golem, Volkan Kayası, Dev Kaya / Taş Golem, Azılı Alev Kayası, Dev Kaya, Volkan Kayası / Alev Kayası, Taş Golem, Azılı Taş Golem, Kara Taş, Volkan Kayası |
| 2-20 | Kül Geçidi | bey | Dev Golem | 36 | 0 | 1 | Azılı Taş Golem, Dev Golem, Azılı Volkan Kayası |
| 2-21 | Kül Geçidi | olağan | Ağaç Hayaleti | 37 | 6 | 3 | Ağaç Hayaleti, Kara Ağaç Hayaleti, Çöl Golemi / Ağaç Hayaleti, Ağaç Hayaleti, Kara Ağaç Hayaleti, Çöl Golemi / Ağaç Hayaleti, Kara Ağaç Hayaleti, Titan, Çöl Golemi |
| 2-22 | Kül Geçidi | olağan | Ağaç Hayaleti | 38 | 6 | 3 | Ağaç Hayaleti, Kara Ağaç Hayaleti, Çöl Golemi / Ağaç Hayaleti, Titan, Kara Ağaç Hayaleti, Çöl Golemi / Ağaç Hayaleti, Kara Ağaç Hayaleti, Azılı Titan, Çöl Golemi |
| 2-23 | Kül Geçidi | olağan | Ağaç Hayaleti | 38 | 6 | 3 | Ağaç Hayaleti, Kara Ağaç Hayaleti, Çöl Golemi / Kara Ağaç Hayaleti, Titan, Titan, Çöl Golemi / Ağaç Hayaleti, Kara Ağaç Hayaleti, Titan, Azılı Çöl Golemi |
| 2-24 | Kül Geçidi | olağan | Ağaç Hayaleti | 39 | 6 | 3 | Ağaç Hayaleti, Kara Ağaç Hayaleti, Çöl Golemi, Titan / Kara Ağaç Hayaleti, Azılı Ağaç Hayaleti, Titan, Çöl Golemi / Ağaç Hayaleti, Kara Ağaç Hayaleti, Azılı Kara Ağaç Hayaleti, Titan, Çöl Golemi |
| 2-25 | Kül Geçidi | bey | Ağaç Hayaleti Kralı | 40 | 0 | 1 | Azılı Kara Ağaç Hayaleti, Ağaç Hayaleti Kralı, Azılı Çöl Golemi |
| 3-1 | Kızıl Bahar Meydanı | olağan | Smilodon | 40 | 6 | 3 | Smilodon, Yaban Smilodon, Mahirodus / Smilodon, Smilodon, Yaban Smilodon, Mahirodus / Smilodon, Yaban Smilodon, Kılıç Diş, Mahirodus |
| 3-2 | Kızıl Bahar Meydanı | olağan | Smilodon | 41 | 6 | 3 | Smilodon, Yaban Smilodon, Mahirodus / Smilodon, Kılıç Diş, Yaban Smilodon, Mahirodus / Smilodon, Yaban Smilodon, Azılı Kılıç Diş, Mahirodus |
| 3-3 | Kızıl Bahar Meydanı | olağan | Smilodon | 42 | 6 | 3 | Smilodon, Yaban Smilodon, Mahirodus / Yaban Smilodon, Kılıç Diş, Kılıç Diş, Mahirodus / Smilodon, Yaban Smilodon, Kılıç Diş, Azılı Mahirodus |
| 3-4 | Kızıl Bahar Meydanı | olağan | Smilodon | 43 | 6 | 3 | Smilodon, Yaban Smilodon, Mahirodus, Kılıç Diş / Yaban Smilodon, Azılı Smilodon, Kılıç Diş, Mahirodus / Smilodon, Yaban Smilodon, Azılı Yaban Smilodon, Kılıç Diş, Mahirodus |
| 3-5 | Kızıl Bahar Meydanı | bey | Megantereon | 43 | 0 | 1 | Azılı Yaban Smilodon, Megantereon, Azılı Mahirodus |
| 3-6 | Kızıl Bahar Meydanı | olağan | Trol | 44 | 6 | 3 | Trol, Trol Savaşçı, Trol Kamı / Trol, Trol, Trol Savaşçı, Trol Kamı / Trol, Trol Savaşçı, Trol Otacısı, Trol Kamı |
| 3-7 | Kızıl Bahar Meydanı | olağan | Trol | 45 | 6 | 3 | Trol, Trol Savaşçı, Trol Kamı / Trol, Trol Gözü Dönmüş, Trol Savaşçı, Trol Kamı / Trol, Trol Savaşçı, Azılı Trol Gözü Dönmüş, Trol Kamı |
| 3-8 | Kızıl Bahar Meydanı | olağan | Trol | 46 | 6 | 3 | Trol, Trol Savaşçı, Trol Kamı / Trol Savaşçı, Yarı Trol Savaşçı, Trol Yüzbaşı, Trol Kamı / Trol, Trol Savaşçı, Yarı Trol Savaşçı, Azılı Trol Kamı |
| 3-9 | Kızıl Bahar Meydanı | olağan | Trol | 47 | 6 | 3 | Trol, Trol Savaşçı, Trol Kamı, Trol Yüzbaşı / Trol Savaşçı, Azılı Trol, Trol Yüzbaşı, Trol Kamı / Trol, Trol Savaşçı, Azılı Trol Savaşçı, Yarı Trol Yüzbaşı, Trol Kamı |
| 3-10 | Kızıl Bahar Meydanı | bey | Trol Kralı | 48 | 0 | 1 | Azılı Trol Savaşçı, Trol Kralı, Azılı Trol Kamı |
| 3-11 | Kızıl Bahar Meydanı | olağan | Sentor | 48 | 6 | 3 | Sentor, Sentor İzci, Sentor Okçu / Sentor, Sentor, Sentor İzci, Sentor Okçu / Sentor, Sentor İzci, Sentor Keskin Nişancı, Sentor Okçu |
| 3-12 | Kızıl Bahar Meydanı | olağan | Sentor | 49 | 6 | 3 | Sentor, Sentor İzci, Sentor Okçu / Sentor, Sentor Keskin Nişancı, Sentor İzci, Sentor Okçu / Sentor, Sentor İzci, Azılı Sentor Keskin Nişancı, Sentor Okçu |
| 3-13 | Kızıl Bahar Meydanı | olağan | Sentor | 50 | 6 | 3 | Sentor, Sentor İzci, Sentor Okçu / Sentor İzci, Sentor Keskin Nişancı, Sentor Keskin Nişancı, Sentor Okçu / Sentor, Sentor İzci, Sentor Keskin Nişancı, Azılı Sentor Okçu |
| 3-14 | Kızıl Bahar Meydanı | olağan | Sentor | 51 | 6 | 3 | Sentor, Sentor İzci, Sentor Okçu, Sentor Keskin Nişancı / Sentor İzci, Azılı Sentor, Sentor Keskin Nişancı, Sentor Okçu / Sentor, Sentor İzci, Azılı Sentor İzci, Sentor Keskin Nişancı, Sentor Okçu |
| 3-15 | Kızıl Bahar Meydanı | bey | Sentor Yüzbaşı | 52 | 0 | 1 | Azılı Sentor İzci, Sentor Yüzbaşı, Azılı Sentor Okçu |
| 3-16 | Kızıl Bahar Meydanı | olağan | Doğan | 53 | 6 | 3 | Doğan, Al Kanat, Harpi / Doğan, Doğan, Al Kanat, Harpi / Doğan, Al Kanat, Eşek Arısı, Harpi |
| 3-17 | Kızıl Bahar Meydanı | olağan | Doğan | 53 | 6 | 3 | Doğan, Al Kanat, Harpi / Doğan, Kuzgun Harpi, Al Kanat, Harpi / Doğan, Al Kanat, Azılı Kuzgun Harpi, Harpi |
| 3-18 | Kızıl Bahar Meydanı | olağan | Doğan | 54 | 6 | 3 | Doğan, Al Kanat, Harpi / Al Kanat, Gargoyl, Eşek Arısı, Harpi / Doğan, Al Kanat, Gargoyl, Azılı Harpi |
| 3-19 | Kızıl Bahar Meydanı | olağan | Doğan | 55 | 6 | 3 | Doğan, Al Kanat, Harpi, Eşek Arısı / Al Kanat, Azılı Doğan, Eşek Arısı, Harpi / Doğan, Al Kanat, Azılı Al Kanat, Kuzgun Harpi, Harpi |
| 3-20 | Kızıl Bahar Meydanı | bey | Harpi Kraliçesi | 56 | 0 | 1 | Azılı Al Kanat, Harpi Kraliçesi, Azılı Harpi |
| 3-21 | Kızıl Bahar Meydanı | olağan | Maymun | 57 | 6 | 3 | Maymun, Gliptodon, Kurt Kılıklı / Maymun, Maymun, Gliptodon, Kurt Kılıklı / Maymun, Gliptodon, Mastodon, Kurt Kılıklı |
| 3-22 | Kızıl Bahar Meydanı | olağan | Maymun | 58 | 6 | 3 | Maymun, Gliptodon, Kurt Kılıklı / Maymun, Likan, Gliptodon, Kurt Kılıklı / Maymun, Gliptodon, Azılı Likan, Kurt Kılıklı |
| 3-23 | Kızıl Bahar Meydanı | olağan | Maymun | 58 | 6 | 3 | Maymun, Gliptodon, Kurt Kılıklı / Gliptodon, Minotor, Barbar Önderi, Kurt Kılıklı / Maymun, Gliptodon, Minotor, Azılı Kurt Kılıklı |
| 3-24 | Kızıl Bahar Meydanı | olağan | Maymun | 59 | 6 | 3 | Maymun, Gliptodon, Kurt Kılıklı, Barbar Önderi / Gliptodon, Azılı Maymun, Barbar Önderi, Kurt Kılıklı / Maymun, Gliptodon, Azılı Gliptodon, İkiz Maymun, Kurt Kılıklı |
| 3-25 | Kızıl Bahar Meydanı | bey | Mantikor | 60 | 0 | 1 | Azılı Gliptodon, Mantikor, Azılı Kurt Kılıklı |
| 4-1 | Sisli Çukur | olağan | Hayalet | 60 | 6 | 3 | Hayalet, Hayalet Savaşçı, Hortlak / Hayalet, Hayalet, Hayalet Savaşçı, Hortlak / Hayalet, Hayalet Savaşçı, Gölge Ruh, Hortlak |
| 4-2 | Sisli Çukur | olağan | Hayalet | 60 | 6 | 3 | Hayalet, Hayalet Savaşçı, Hortlak / Hayalet, Hayal, Hayalet Savaşçı, Hortlak / Hayalet, Hayalet Savaşçı, Azılı Hayal, Hortlak |
| 4-3 | Sisli Çukur | olağan | Hayalet | 60 | 6 | 3 | Hayalet, Hayalet Savaşçı, Hortlak / Hayalet Savaşçı, Gölge, Kızıl Hayalet, Hortlak / Hayalet, Hayalet Savaşçı, Gölge, Azılı Hortlak |
| 4-4 | Sisli Çukur | olağan | Hayalet | 61 | 6 | 3 | Hayalet, Hayalet Savaşçı, Hortlak, Kızıl Hayalet / Hayalet Savaşçı, Azılı Hayalet, Kızıl Hayalet, Hortlak / Hayalet, Hayalet Savaşçı, Azılı Hayalet Savaşçı, Gezgin Hortlak, Hortlak |
| 4-5 | Sisli Çukur | bey | Mana Avcısı | 61 | 0 | 1 | Azılı Hayalet Savaşçı, Mana Avcısı, Azılı Hortlak |
| 4-6 | Sisli Çukur | olağan | Kara Asker | 61 | 6 | 3 | Kara Asker, Kara Muhafız, İntikam Şövalyesi / Kara Asker, Kara Asker, Kara Muhafız, İntikam Şövalyesi / Kara Asker, Kara Muhafız, Kıyamet Şövalyesi, İntikam Şövalyesi |
| 4-7 | Sisli Çukur | olağan | Kara Asker | 61 | 6 | 3 | Kara Asker, Kara Muhafız, İntikam Şövalyesi / Kara Asker, Kıyamet Askeri, Kara Muhafız, İntikam Şövalyesi / Kara Asker, Kara Muhafız, Azılı Kıyamet Askeri, İntikam Şövalyesi |
| 4-8 | Sisli Çukur | olağan | Kara Asker | 61 | 6 | 3 | Kara Asker, Kara Muhafız, İntikam Şövalyesi / Kara Muhafız, Kara Şövalye, Gölge Şövalye, İntikam Şövalyesi / Kara Asker, Kara Muhafız, Kara Şövalye, Azılı İntikam Şövalyesi |
| 4-9 | Sisli Çukur | olağan | Kara Asker | 62 | 6 | 3 | Kara Asker, Kara Muhafız, İntikam Şövalyesi, Gölge Şövalye / Kara Muhafız, Azılı Kara Asker, Gölge Şövalye, İntikam Şövalyesi / Kara Asker, Kara Muhafız, Azılı Kara Muhafız, Karanlık Şövalye, İntikam Şövalyesi |
| 4-10 | Sisli Çukur | bey | Ölüm Şövalyesi | 62 | 0 | 1 | Azılı Kara Muhafız, Ölüm Şövalyesi, Azılı İntikam Şövalyesi |
| 4-11 | Sisli Çukur | olağan | Ağıtçı | 62 | 6 | 3 | Ağıtçı, İskelet Bey, Kötü Büyücü / Ağıtçı, Ağıtçı, İskelet Bey, Kötü Büyücü / Ağıtçı, İskelet Bey, Orakçı, Kötü Büyücü |
| 4-12 | Sisli Çukur | olağan | Ağıtçı | 62 | 6 | 3 | Ağıtçı, İskelet Bey, Kötü Büyücü / Ağıtçı, Çığlıkçı, İskelet Bey, Kötü Büyücü / Ağıtçı, İskelet Bey, Azılı Çığlıkçı, Kötü Büyücü |
| 4-13 | Sisli Çukur | olağan | Ağıtçı | 63 | 6 | 3 | Ağıtçı, İskelet Bey, Kötü Büyücü / İskelet Bey, Ölüm Büyücüsü, Orakçı, Kötü Büyücü / Ağıtçı, İskelet Bey, Ölüm Büyücüsü, Azılı Kötü Büyücü |
| 4-14 | Sisli Çukur | olağan | Ağıtçı | 63 | 6 | 3 | Ağıtçı, İskelet Bey, Kötü Büyücü, Orakçı / İskelet Bey, Azılı Ağıtçı, Orakçı, Kötü Büyücü / Ağıtçı, İskelet Bey, Azılı İskelet Bey, Çığlıkçı, Kötü Büyücü |
| 4-15 | Sisli Çukur | bey | Liç | 63 | 0 | 1 | Azılı İskelet Bey, Liç, Azılı Kötü Büyücü |
| 4-16 | Sisli Çukur | olağan | Kara Kısrak | 63 | 6 | 3 | Kara Kısrak, Dehşet Kısrağı, Ölüm Kısrağı / Kara Kısrak, Kara Kısrak, Dehşet Kısrağı, Ölüm Kısrağı / Kara Kısrak, Dehşet Kısrağı, Gölge Kısrak, Ölüm Kısrağı |
| 4-17 | Sisli Çukur | olağan | Kara Kısrak | 63 | 6 | 3 | Kara Kısrak, Dehşet Kısrağı, Ölüm Kısrağı / Kara Kısrak, Gölge Kısrak, Dehşet Kısrağı, Ölüm Kısrağı / Kara Kısrak, Dehşet Kısrağı, Azılı Gölge Kısrak, Ölüm Kısrağı |
| 4-18 | Sisli Çukur | olağan | Kara Kısrak | 64 | 6 | 3 | Kara Kısrak, Dehşet Kısrağı, Ölüm Kısrağı / Dehşet Kısrağı, Gölge Kısrak, Gölge Kısrak, Ölüm Kısrağı / Kara Kısrak, Dehşet Kısrağı, Gölge Kısrak, Azılı Ölüm Kısrağı |
| 4-19 | Sisli Çukur | olağan | Kara Kısrak | 64 | 6 | 3 | Kara Kısrak, Dehşet Kısrağı, Ölüm Kısrağı, Gölge Kısrak / Dehşet Kısrağı, Azılı Kara Kısrak, Gölge Kısrak, Ölüm Kısrağı / Kara Kısrak, Dehşet Kısrağı, Azılı Dehşet Kısrağı, Gölge Kısrak, Ölüm Kısrağı |
| 4-20 | Sisli Çukur | bey | Mareşal Marven | 64 | 0 | 1 | Azılı Dehşet Kısrağı, Mareşal Marven, Azılı Ölüm Kısrağı |
| 4-21 | Sisli Çukur | olağan | Ejder Hizmetkârı | 64 | 6 | 3 | Ejder Hizmetkârı, Ejder Şövalyesi, Lamia / Ejder Hizmetkârı, Ejder Hizmetkârı, Ejder Şövalyesi, Lamia / Ejder Hizmetkârı, Ejder Şövalyesi, Karabasan, Lamia |
| 4-22 | Sisli Çukur | olağan | Ejder Hizmetkârı | 64 | 6 | 3 | Ejder Hizmetkârı, Ejder Şövalyesi, Lamia / Ejder Hizmetkârı, Yılan Kraliçe, Ejder Şövalyesi, Lamia / Ejder Hizmetkârı, Ejder Şövalyesi, Azılı Yılan Kraliçe, Lamia |
| 4-23 | Sisli Çukur | olağan | Ejder Hizmetkârı | 65 | 6 | 3 | Ejder Hizmetkârı, Ejder Şövalyesi, Lamia / Ejder Şövalyesi, Karabasan, Yılan Kraliçe, Lamia / Ejder Hizmetkârı, Ejder Şövalyesi, Karabasan, Azılı Lamia |
| 4-24 | Sisli Çukur | olağan | Ejder Hizmetkârı | 65 | 6 | 3 | Ejder Hizmetkârı, Ejder Şövalyesi, Lamia, Yılan Kraliçe / Ejder Şövalyesi, Azılı Ejder Hizmetkârı, Yılan Kraliçe, Lamia / Ejder Hizmetkârı, Ejder Şövalyesi, Azılı Ejder Şövalyesi, Karabasan, Lamia |
| 4-25 | Sisli Çukur | bey | Adsız, Tarikat Lideri | 65 | 0 | 1 | Azılı Ejder Şövalyesi, Adsız, Tarikat Lideri, Azılı Lamia |

## 5.6 Yaratık yetenekleri

| Yetenek | Kimlik | Bekleme | Ne yapar |
|---|---|---|---|
| Saldırı | `x_hit` | 0 | Tek düşman: saldırı × 1 hasar. |
| Kara Kıvılcım | `x_bolt` | 0 | Tek düşman: büyü gücü × 1 yıldırım hasarı. |
| Pusu | `x_stab` | 3 | Tek düşman: saldırı × 1,5 hasar, +%20 kritik şansı. Bekleme 3 tur. |
| Bataklık Bedduası | `x_hex` | 4 | Tek düşman: büyü gücü × 0,9 hasar; %80 şansla 2 tur Zehir. Bekleme 4 tur. |
| Çamur Merhemi | `x_mend` | 4 | Tek müttefik: büyü gücü × 1,8 kadar şifa. Bekleme 4 tur. |
| Ezici Darbe | `x_smash` | 3 | Tek düşman: saldırı × 1,7 hasar. Bekleme 3 tur. |
| Yer Sarsıntısı | `x_quake` | 4 | Tüm düşmanlar: saldırı × 0,75 hasar; %15 şansla 1 tur Sersemleme. Bekleme 4 tur. |
| Kemik Siperi | `x_guard` | 4 | Kendisi: 2 tur Sağlamlık (kendine). Bekleme 4 tur. |
| Akın Çığlığı | `x_howl` | 5 | Tüm parti: 2 tur Güçlenme. Bekleme 5 tur. |
| Geniş Savuruş | `x_cleave` | 4 | Tüm düşmanlar: saldırı × 0,6 hasar. Bekleme 4 tur. |
| Mezar Soğuğu | `x_curse` | 5 | Tüm düşmanlar: büyü gücü × 0,6 buz hasarı; %60 şansla 2 tur Yavaşlık (hız askıda: şu an sırayı etkilemez). Bekleme 5 tur. |
| Sazlık Fırtınası | `x_mire` | 4 | Tüm düşmanlar: saldırı × 0,95 hasar; %50 şansla 2 tur Yavaşlık (hız askıda: şu an sırayı etkilemez). Bekleme 4 tur. |
| Bey Yumruğu | `x_crush` | 3 | Tek düşman: saldırı × 2,1 hasar; %60 şansla 2 tur Kırık Zırh. Bekleme 3 tur. |
| Ok | `x_shot` | 0 | Tek düşman: saldırı × 1 hasar. |
| Ok Sağanağı | `x_volley` | 4 | Tüm düşmanlar: saldırı × 0,65 hasar. Bekleme 4 tur. |
| Nişanlı Atış | `x_aim` | 3 | Tek düşman: saldırı × 1,7 hasar, +%25 kritik şansı. Bekleme 3 tur. |
| Kor Topu | `x_fire` | 3 | Tek düşman: büyü gücü × 1,3 ateş hasarı; %70 şansla 2 tur Yanık. Bekleme 3 tur. |
| Lav Dalgası | `x_lavanova` | 3 | Tüm düşmanlar: büyü gücü × 1,25 ateş hasarı; %80 şansla 2 tur Yanık. Bekleme 3 tur. |
| Kül Fırtınası | `x_firestorm` | 5 | Tüm düşmanlar: büyü gücü × 0,75 ateş hasarı; %50 şansla 2 tur Yanık. Bekleme 5 tur. |
| Ayaz Oku | `x_frost` | 3 | Tek düşman: büyü gücü × 1,2 buz hasarı; 2 tur Yavaşlık (hız askıda: şu an sırayı etkilemez). Bekleme 3 tur. |
| Buz Kesen | `x_freeze` | 4 | Tek düşman: büyü gücü × 1 buz hasarı; %35 şansla 1 tur Donma. Bekleme 4 tur. |
| Yayla Tipisi | `x_blizzard` | 5 | Tüm düşmanlar: büyü gücü × 0,7 buz hasarı; %60 şansla 2 tur Yavaşlık (hız askıda: şu an sırayı etkilemez). Bekleme 5 tur. |
| Kan Öfkesi | `x_rage` | 5 | Kendisi: 3 tur Güçlenme (kendine); 3 tur Keskinlik (kendine). Bekleme 5 tur. |
| Can Sömüren | `x_drain` | 3 | Tek düşman: saldırı × 1,4 hasar, hasarın %50'i kadar can çalar. Bekleme 3 tur. |
| Tuğ Gölgesi | `x_ward` | 5 | Tüm parti: 2 tur büyü gücü × 0,9 kadar kalkan. Bekleme 5 tur. |
| Ata Rünü | `x_bigheal` | 5 | Tüm parti: büyü gücü × 0,9 kadar şifa. Bekleme 5 tur. |
| Kem Göz | `x_mark` | 4 | Tek düşman: büyü gücü × 0,6 hasar; 2 tur Nişan; %70 şansla 2 tur Kırık Zırh. Bekleme 4 tur. |
| Kelle Alan | `x_execute` | 4 | Tek düşman: saldırı × 2 hasar, canı %40 altındaki hedefe +%50 hasar. Bekleme 4 tur. |
| Yıldıran Nara | `x_roar` | 5 | Tüm düşmanlar: saldırı × 0,5 hasar; %70 şansla 2 tur Zayıflık. Bekleme 5 tur. |

## 5.7 Yaratıklar

Katsayılar can / saldırı / savunma sırasıyladır.

| Yaratık | Kimlik | Bölge | Rütbe | Katsayı | Kritik | Zayıf | Yetenekleri | Eşsizleri |
|---|---|---|---|---|---|---|---|---|
| Dev Solucan | `devsolucan` | 1 | bey | 7 / 0,9 / 0,7 | %6 | Ateş | Saldırı, Bey Yumruğu |  |
| Mareşal Marven | `erlik` | 4 | bey | 32 / 1,6 / 1,4 | %18 | Ateş | Saldırı, Can Sömüren, Mezar Soğuğu, Kelle Alan | u:seraptigi, u:tauruspend |
| Adsız, Tarikat Lideri | `bozdag` | 4 | bey | 34 / 1,45 / 1,5 | %18 | Ateş | Saldırı, Geniş Savuruş, Yayla Tipisi, Kelle Alan, Kan Öfkesi | u:lobocekici, u:felankor |
| Tepegöz | `tepegoz` | 1 | bey | 400 / 1,25 / 1,3 | %10 | Yıldırım | Saldırı, Ezici Darbe, Yer Sarsıntısı, Yıldıran Nara |  |
| Kristal Muhafızı | `kristalbekci` | 3 | yüzbaşı | 6 / 1,05 / 1,3 | %8 | Yıldırım | Saldırı, Ayaz Oku, Yıldıran Nara |  |
| Lav Yürek | `lavyurek` | 4 | bey | 30 / 1,5 / 1,35 | %12 | Buz | Saldırı, Lav Dalgası, Ezici Darbe, Kül Fırtınası, Yıldıran Nara |  |
| Kül Ağası Karadun | `karaduman` | 1 | bey | 420 / 1,3 / 1,25 | %12 | Buz | Saldırı, Kor Topu, Kül Fırtınası, Ezici Darbe, Yıldıran Nara |  |
| Küçük Bandikut | `small_bandicoot` | 1 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Bandikut | `bandicoot` | 1 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Yaban Bandikut | `wild_bandicoot` | 1 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Kuduz Bandikut | `rabid_bandicoot` | 1 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Bataklık Bedduası, Kem Göz |  |
| Leşçil Bandikut | `scavenger_bandicoot` | 1 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Yamyam Bandikut | `cannibal_bandicoot` | 1 | yüzbaşı | 5,5 / 1,3 / 1,3 | %12 | Ateş | Saldırı, Ezici Darbe, Akın Çığlığı |  |
| Solucan | `worm` | 1 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Toprak Solucanı | `earth_worm` | 1 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Kan Solucanı | `blood_worm` | 1 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Bataklık Bedduası, Kem Göz |  |
| Mağara Sülüğü | `cave_leech` | 1 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Orman Sülüğü | `wood_leech` | 1 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Kapkaççı | `snatcher` | 1 | yüzbaşı | 5,5 / 1,3 / 1,3 | %12 | Ateş | Saldırı, Ezici Darbe, Akın Çığlığı |  |
| Goblin | `goblin` | 1 | olağan | 1 / 1 / 1 | %8 | Yıldırım | Saldırı, Pusu |  |
| Goblin Fedai | `goblin_bouncer` | 1 | olağan | 1,45 / 0,95 / 1,45 | %6 | Yıldırım | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Goblin Ölücü | `goblin_necromancer` | 1 | olağan | 0,68 / 1,5 / 0,62 | %10 | Yıldırım | Kara Kıvılcım, Mezar Soğuğu, Can Sömüren |  |
| Kobold | `kobold` | 1 | olağan | 0,85 / 1,2 / 0,8 | %18 | Yıldırım | Saldırı, Pusu, Kelle Alan |  |
| Goblin Hokkabaz | `goblin_juggler` | 1 | olağan | 0,8 / 1,25 / 0,75 | %15 | Yıldırım | Ok, Nişanlı Atış, Ok Sağanağı |  |
| Öcü | `bugbear` | 1 | olağan | 1,3 / 1,2 / 1,15 | %12 | Yıldırım | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Hobgoblin | `hobgoblin` | 1 | yüzbaşı | 5,5 / 1,3 / 1,3 | %12 | Yıldırım | Saldırı, Ezici Darbe, Akın Çığlığı |  |
| İskelet | `skeleton` | 1 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| İskelet Savaşçı | `skeleton_warrior` | 1 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Yanan İskelet | `burning_skeleton` | 1 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| İskelet Şövalye | `skeleton_knight` | 1 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| İskelet Er Başı | `skeleton_champion` | 1 | yüzbaşı | 5,5 / 1,3 / 1,3 | %12 | Ateş | Saldırı, Ezici Darbe, Akın Çığlığı, Ayaz Oku |  |
| Azman Kurt | `dire_wolf` | 1 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Kurt Tazısı | `wolfhound` | 1 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Kasvet Tazısı | `gloom_hound` | 1 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Mezar Soğuğu, Can Sömüren |  |
| Cehennem Tazısı | `hell_hound` | 1 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Kurtadam | `werewolf` | 1 | bey | 30 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:kekuri, u:opalear |
| Tarantula | `tarantula` | 2 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Kıskaçlı Akrep | `pincers_scorpion` | 2 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Karadul | `black_widow` | 2 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Bataklık Bedduası, Kem Göz |  |
| Akrep | `scorpion` | 2 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Uyuşturan | `paralyzer` | 2 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Bataklık Bedduası, Kem Göz |  |
| İğneli | `stinger` | 2 | yüzbaşı | 5,5 / 1,3 / 1,3 | %12 | Ateş | Saldırı, Ezici Darbe, Akın Çığlığı |  |
| Zombi | `zombie` | 2 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Ölmeyen | `undying` | 2 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Çürük Göz | `rotten_eyes` | 2 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Mezar Soğuğu, Can Sömüren |  |
| Çürümüş Zombi | `decayed_zombie` | 2 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Yamyam Tarantula | `man_eating_tarantula` | 2 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Kül Şövalye | `ash_knight` | 2 | yüzbaşı | 5,5 / 1,3 / 1,3 | %12 | Ateş | Saldırı, Ezici Darbe, Akın Çığlığı |  |
| Kertenkele Adam | `lizardman` | 2 | olağan | 1 / 1 / 1 | %8 | Buz | Saldırı, Pusu |  |
| Kertenkele Savaşçı | `lizardman_warrior` | 2 | olağan | 1,45 / 0,95 / 1,45 | %6 | Buz | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Çamur Adam | `mudman` | 2 | olağan | 0,68 / 1,5 / 0,62 | %10 | Buz | Kara Kıvılcım, Bataklık Bedduası, Kem Göz |  |
| Kum Adam | `sand_man` | 2 | olağan | 0,85 / 1,2 / 0,8 | %18 | Buz | Saldırı, Pusu, Kelle Alan |  |
| Kertenkele Yüzbaşı | `lizardman_captain` | 2 | bey | 30 / 1,5 / 1,4 | %14 | Buz | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Bataklık Bedduası | u:ayazsiperi, u:warear |
| Alev Kayası | `flame_rock` | 2 | olağan | 1 / 1 / 1 | %8 | Buz | Saldırı, Pusu |  |
| Taş Golem | `stone_golem` | 2 | olağan | 1,45 / 0,95 / 1,45 | %6 | Buz | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Volkan Kayası | `volcanic_rock` | 2 | olağan | 0,68 / 1,5 / 0,62 | %10 | Buz | Kara Kıvılcım, Kor Topu, Kül Fırtınası |  |
| Dev Kaya | `giant_rock` | 2 | olağan | 1,3 / 1,2 / 1,15 | %12 | Buz | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Kara Taş | `dark_stone` | 2 | olağan | 0,85 / 1,2 / 0,8 | %18 | Buz | Saldırı, Pusu, Kelle Alan |  |
| Dev Golem | `giant_golem` | 2 | bey | 30 / 1,5 / 1,4 | %14 | Buz | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Kül Fırtınası | u:clericear, u:kitinyayi |
| Ağaç Hayaleti | `tree_ghost` | 2 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Kara Ağaç Hayaleti | `tree_ghost_variant` | 2 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Titan | `titan_sapling` | 2 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Çöl Golemi | `desert_golem` | 2 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Bataklık Bedduası, Kem Göz |  |
| Ağaç Hayaleti Kralı | `tree_ghost_king` | 2 | bey | 30 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Bataklık Bedduası | u:lugias, u:elfbelt |
| Smilodon | `smilodon` | 3 | olağan | 1 / 1 / 1 | %8 | Buz | Saldırı, Pusu |  |
| Yaban Smilodon | `wild_smilodon` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Buz | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Kılıç Diş | `saber_tooth` | 3 | olağan | 0,85 / 1,2 / 0,8 | %18 | Buz | Saldırı, Pusu, Kelle Alan |  |
| Mahirodus | `machairodus` | 3 | olağan | 0,68 / 1,5 / 0,62 | %10 | Buz | Kara Kıvılcım, Kem Göz, Bataklık Bedduası |  |
| Megantereon | `meganthereon` | 3 | bey | 30 / 1,5 / 1,4 | %14 | Buz | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:kurtcekici, u:roc |
| Trol | `troll` | 3 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Trol Savaşçı | `troll_warrior` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Trol Kamı | `troll_shaman` | 3 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| Trol Otacısı | `troll_witch_doctor` | 3 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| Trol Gözü Dönmüş | `troll_berserker` | 3 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Yarı Trol Savaşçı | `half_troll_warrior` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Trol Yüzbaşı | `troll_captain` | 3 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Yarı Trol Yüzbaşı | `half_troll_captain` | 3 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Trol Kralı | `troll_king` | 3 | bey | 30 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yayla Tipisi | u:cig, u:elepend |
| Sentor | `centaur` | 3 | olağan | 1 / 1 / 1 | %8 | Buz | Saldırı, Pusu |  |
| Sentor İzci | `centaur_ranger` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Buz | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Sentor Okçu | `centaur_archer` | 3 | olağan | 0,8 / 1,25 / 0,75 | %15 | Buz | Ok, Nişanlı Atış, Ok Sağanağı |  |
| Sentor Keskin Nişancı | `centaur_sniper` | 3 | olağan | 0,85 / 1,2 / 0,8 | %18 | Buz | Saldırı, Pusu, Kelle Alan |  |
| Sentor Yüzbaşı | `centaur_captain` | 3 | bey | 30 / 1,5 / 1,4 | %14 | Buz | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:helenid, u:ironneck |
| Doğan | `falcon` | 3 | olağan | 1 / 1 / 1 | %8 | Yıldırım | Saldırı, Pusu |  |
| Al Kanat | `crimson_wing` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Yıldırım | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Eşek Arısı | `hornet` | 3 | olağan | 0,85 / 1,2 / 0,8 | %18 | Yıldırım | Saldırı, Pusu, Kelle Alan |  |
| Harpi | `harpy` | 3 | olağan | 0,68 / 1,5 / 0,62 | %10 | Yıldırım | Kara Kıvılcım, Kem Göz, Bataklık Bedduası |  |
| Kuzgun Harpi | `raven_harpy` | 3 | olağan | 1,3 / 1,2 / 1,15 | %12 | Yıldırım | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Gargoyl | `gargoyle` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Yıldırım | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Harpi Kraliçesi | `harpy_queen` | 3 | bey | 30 / 1,5 / 1,4 | %14 | Yıldırım | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:capulcudisi, u:platear |
| Maymun | `ape` | 3 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Gliptodon | `glyptodont` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| İkiz Maymun | `twin_ape` | 3 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Stegodon | `stegodon` | 3 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Mastodon | `mastodon` | 3 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Likan | `lycan` | 3 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Kurt Kılıklı | `loup_garou` | 3 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| Minotor | `minotaur` | 3 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Barbar Önderi | `leader_of_barbarian` | 3 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Mantikor | `manticore` | 3 | bey | 30 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yayla Tipisi | u:korasa, u:ironbelt |
| Hayalet | `ghost` | 4 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Hayalet Savaşçı | `ghost_warrior` | 4 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Hortlak | `specter` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| Gölge Ruh | `wraith` | 4 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Hayal | `phantom` | 4 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Gölge | `shadow` | 4 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Kızıl Hayalet | `red_ghost` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| Gezgin Hortlak | `wandering_spectre` | 4 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Gölge Hortlak | `shadow_spectre` | 4 | olağan | 1,3 / 1,2 / 1,15 | %12 | Ateş | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Mana Hortlağı | `mana_spectre` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| Büyücü Hayalet | `mage_ghost` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Ayaz Oku, Mezar Soğuğu |  |
| Gezgin Şövalye Hayaleti | `wandering_knight_ghost` | 4 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Mana Avcısı | `mana_predator` | 4 | bey | 30 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yayla Tipisi | u:ayazsiperi, u:imirring |
| Kara Asker | `dark_soldier` | 4 | olağan | 1 / 1 / 1 | %8 | Yıldırım | Saldırı, Pusu |  |
| Kara Muhafız | `black_guard` | 4 | olağan | 1,45 / 0,95 / 1,45 | %6 | Yıldırım | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Kıyamet Askeri | `doom_soldier` | 4 | olağan | 1 / 1 / 1 | %8 | Yıldırım | Saldırı, Pusu |  |
| Kara Şövalye | `dark_knight` | 4 | olağan | 1,3 / 1,2 / 1,15 | %12 | Yıldırım | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Gölge Şövalye | `shade_knight` | 4 | olağan | 0,85 / 1,2 / 0,8 | %18 | Yıldırım | Saldırı, Pusu, Kelle Alan |  |
| Karanlık Şövalye | `shadow_knight` | 4 | olağan | 0,85 / 1,2 / 0,8 | %18 | Yıldırım | Saldırı, Pusu, Kelle Alan |  |
| Dehşet Şövalyesi | `dread_knight` | 4 | olağan | 1,45 / 0,95 / 1,45 | %6 | Yıldırım | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Kıyamet Şövalyesi | `doom_knight` | 4 | olağan | 1,3 / 1,2 / 1,15 | %12 | Yıldırım | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| İntikam Şövalyesi | `revenge_knight` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Yıldırım | Kara Kıvılcım, Mezar Soğuğu, Can Sömüren |  |
| Ölüm Şövalyesi | `death_knight` | 4 | bey | 30 / 1,5 / 1,4 | %14 | Yıldırım | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:cig, u:lkp |
| Kötü Büyücü | `evil_wizard` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Mezar Soğuğu, Can Sömüren |  |
| İskelet Bey | `skeleton_lord` | 4 | olağan | 1,45 / 0,95 / 1,45 | %6 | Ateş | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Ölüm Büyücüsü | `death_wizard` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Mezar Soğuğu, Can Sömüren |  |
| Orakçı | `reaper` | 4 | olağan | 0,85 / 1,2 / 0,8 | %18 | Ateş | Saldırı, Pusu, Kelle Alan |  |
| Çığlıkçı | `screamer` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Ateş | Kara Kıvılcım, Mezar Soğuğu, Can Sömüren |  |
| Ağıtçı | `lamentation` | 4 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
| Liç | `lich` | 4 | bey | 30 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:kanasa, u:lillime |
| Kara Kısrak | `dark_mare` | 4 | olağan | 1 / 1 / 1 | %8 | Buz | Saldırı, Pusu |  |
| Gölge Kısrak | `shade_mare` | 4 | olağan | 0,85 / 1,2 / 0,8 | %18 | Buz | Saldırı, Pusu, Kelle Alan |  |
| Ölüm Kısrağı | `death_mare` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Buz | Kara Kıvılcım, Kor Topu, Kül Fırtınası |  |
| Dehşet Kısrağı | `dread_mare` | 4 | olağan | 1,45 / 0,95 / 1,45 | %6 | Buz | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Lamia | `lamia` | 4 | olağan | 0,68 / 1,5 / 0,62 | %10 | Buz | Kara Kıvılcım, Bataklık Bedduası, Kem Göz |  |
| Karabasan | `nightmare` | 4 | olağan | 0,85 / 1,2 / 0,8 | %18 | Buz | Saldırı, Pusu, Kelle Alan |  |
| Ejder Hizmetkârı | `dragon_servant` | 4 | olağan | 1 / 1 / 1 | %8 | Buz | Saldırı, Pusu |  |
| Ejder Şövalyesi | `dragon_knight` | 4 | olağan | 1,45 / 0,95 / 1,45 | %6 | Buz | Saldırı, Kemik Siperi, Ezici Darbe |  |
| Yılan Kraliçe | `snake_queen` | 4 | olağan | 1,3 / 1,2 / 1,15 | %12 | Buz | Saldırı, Geniş Savuruş, Kan Öfkesi |  |
| Kızıl Ejder Yavrusu | `red_dragon_hatchling` | 3 | bey | 38 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Kül Fırtınası | u:tolunyayi, u:flamering |
| Kemik Ejder | `bone_dragon` | 4 | bey | 42 / 1,5 / 1,4 | %14 | Buz | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yayla Tipisi | u:cig, u:sirtlankupesi |
| Mavi Ejder | `blue_dragon` | 4 | bey | 42 / 1,5 / 1,4 | %14 | Buz | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yayla Tipisi | u:korasa, u:lupuspend |
| Kara Ejder | `dark_dragon` | 4 | bey | 42 / 1,5 / 1,4 | %14 | Yıldırım | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:helenid, u:coc |
| Altın Ejder | `gold_dragon` | 4 | bey | 42 / 1,5 / 1,4 | %14 | Yıldırım | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Yer Sarsıntısı | u:lobocekici, u:beykemeri |
| Kızıl Ejder | `red_dragon` | 4 | bey | 42 / 1,5 / 1,4 | %14 | Ateş | Saldırı, Bey Yumruğu, Yıldıran Nara, Kan Öfkesi, Kül Fırtınası | u:seraptigi, u:glassbelt |
| Tavşan | `rabbit` | 1 | olağan | 1 / 1 / 1 | %8 | Ateş | Saldırı, Pusu |  |
