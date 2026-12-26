# 6. Meydan (bire bir) denge eki

**Bu bölüm temel kural değildir.** Bire bir oyuncu savaşında uzmanlıkları eşitlemek için, temel hasar ve şifanın üstüne sonradan eklenmiş çarpanlardır. Yaratık savaşında hiçbiri işlemez. Grup savaşının ayrı ve daha küçük bir çarpanı vardır (en altta).

**Öneri:** önce temel kuralları kur ve bu çarpanlar olmadan oyna. Kullanıcı yetenekleri ve takıları değiştirdi, denge çalışmasını sonra yapacağını söyledi. Aşağıdaki sayılar oyunun **bugünkü motorundaki** gerçek değerlerdir. Ama bu değerler, kullanıcının yetenek değişikliklerinden **önceki** dengeye göre seçilmişti; yeni yeteneklere göre yeniden ayarlanmadı.

## Ne zaman işler
Tam iki birim, ikisi de oyuncu karakteri, tek dalga: Meydan ve Canlı Meydan. Hisar bire birdir ama dört dalga olduğu için bu çarpanlar orada işlemez.

## Hasar çarpanları
Her vuruşun hasarı üç ayrı çarpandan geçer. Hepsi çarpılır (silahın **düz** ek element hasarı bu çarpanlardan geçmez):

```
düello hasarı = temel kurallarla bulunan hasar x YETENEK çarpanı x UZMANLIK ÇİFTİ çarpanı x VURAN-HEDEF çarpanı
```

Üçü de seviyeye göre değişir ve yirmiye yakın eğrinin üst üste binmesinden oluşur. Bu yüzden hazır sonuçları **oyunun motorundan ölçtük**: Meydan'ın açıldığı 12. seviyeden 65'e kadar **her seviyede**, hem tam hem orta donanımlı karakterlerle. Tamamı `veri/duello_carpanlari.json` içindedir; ara değer hesaplama, seviyenin kendi satırını al. Ölçümde iki taraf aynı seviyededir. Seviyeler farklıysa yetenek çarpanı **vuranın** seviyesine, uzmanlık çifti iki seviyenin **yuvarlanmış ortalamasına** bakar; vuran-hedef çarpanı iki seviyeye birden bakar, yaklaşık olarak vuranınkini al. Aşağıdaki tablolar **tam donanım** içindir ve seçilmiş seviyeleri gösterir.

Bu formül motorla sınandı: 12-65 arasındaki 54 seviyenin hepsinde, bütün uzmanlık eşlerinde, oyuncuya hasar verebilen bütün yeteneklerle (temel saldırı, sınıf, ortak ağaç ve uzmanlık ağacı). **Tam donanımda 34.913 vuruşta en büyük sapma %1.** Orta donanımda 35.163 vuruşun %82'sinde sapma %3'ün altında; en çok %12, yalnız Otacı'nın üç vuruşunda %20'ye kadar. Sebebi: orta donanımda çarpan eşyaya göre daha çok oynar, dosyadaki değer dört karakterin ortalamasıdır. Orta donanımı birebir tutturmak için çarpanı `ekler/duello_carpanlari_okunur.txt` içindeki kurala göre hesapla. Sv 12-19 satırları, 26 Aralık'ta erken düello kuralı kaldırıldıktan sonra yeniden ölçüldü ve sınandı: tam donanımda 3.413 vuruşta en çok %0,5, orta donanımda 3.668 vuruşta en çok %8,3 sapma. 200'ün altındaki vuruşlar yuvarlama payı yüzünden sayılmadı; yalnız yaratığa işleyen altı yetenek sınamanın dışındadır.

**1. Yetenek çarpanı** (`yetenek`). Aşağıda her uzmanlığın kendi ağacı; ortak ağaç ve sınıf yetenekleri de dosyadadır. Aynı yeteneğin değeri karakterin can ve saldırısına göre de oynar; dosyada `tam` ve `orta` donanım yan yana yazar. Sur Bekçisi, Otacı ve Büyübozan ağaçlarının düelloda işleyen hasar yetenekleri her seviyede 1'dir, bu yüzden tabloları yoktur. Ama Otacı'nın Topuz Darbesi, Rün Vuruşu ve Çarpışma'sı 1 değildir; değerleri dosyadadır.

**Zırh Yaran**

| Yetenek | Kimlik | Sv12 | Sv15 | Sv20 | Sv25 | Sv30 | Sv35 | Sv40 | Sv45 | Sv50 | Sv55 | Sv60 | Sv65 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Yarma | `hucum1` | 1,02 | 0,98 | 0,92 | 0,79 | 0,98 | 1,14 | 1,25 | 1,44 | 1,3 | 1,55 | 1,54 | 1,08 |
| Şaşırtma | `hucum2` | 1,02 | 0,98 | 0,92 | 0,79 | 0,98 | 1,14 | 1,25 | 1,44 | 1,3 | 1,55 | 1,54 | 1,08 |
| Kırpma | `hucum3` | 1,02 | 0,98 | 0,92 | 0,79 | 0,98 | 1,14 | 1,25 | 1,44 | 1,3 | 1,55 | 1,54 | 1,08 |
| Zırh Del | `hucum4` | 1,02 | 0,98 | 0,92 | 0,79 | 0,98 | 1,14 | 1,25 | 1,44 | 1,3 | 1,55 | 1,54 | 1,08 |
| Bacak Biçme | `hucum5` | 1,02 | 0,98 | 0,92 | 0,79 | 0,98 | 1,14 | 1,25 | 1,44 | 1,3 | 1,55 | 1,54 | 1,08 |
| Derin Kesik | `hucum6` | 0,68 | 0,66 | 0,61 | 0,53 | 0,66 | 0,77 | 0,84 | 0,97 | 0,87 | 1,04 | 1,03 | 0,72 |
| Koparma | `hucum7` | 0,79 | 0,76 | 0,71 | 0,61 | 0,76 | 0,89 | 0,97 | 1,12 | 1,01 | 1,2 | 1,2 | 0,84 |
| Saplama | `hucum8` | 0,79 | 0,76 | 0,71 | 0,61 | 0,76 | 0,89 | 0,97 | 1,12 | 1,01 | 1,2 | 1,2 | 0,84 |
| Çoklu Sarsıntı | `hucum9` | 0,79 | 0,76 | 0,71 | 0,61 | 0,76 | 0,89 | 0,97 | 1,12 | 1,01 | 1,2 | 1,2 | 0,84 |
| Geniş Yarma | `hucum10` | 0,49 | 0,47 | 0,44 | 0,37 | 0,47 | 0,54 | 0,6 | 0,68 | 0,62 | 0,71 | 0,68 | 0,46 |
| Parçalama | `hucum11` | 0,72 | 0,69 | 0,64 | 0,55 | 0,69 | 0,8 | 0,88 | 1,01 | 0,91 | 1,04 | 1 | 0,68 |
| İleri Saplama | `hucum12` | 0,59 | 0,57 | 0,53 | 0,46 | 0,57 | 0,66 | 0,73 | 0,84 | 0,76 | 0,86 | 0,83 | 0,56 |
| Kılıç Halesi | `hucum13` | 0,44 | 0,42 | 0,39 | 0,34 | 0,42 | 0,49 | 0,54 | 0,62 | 0,56 | 0,64 | 0,62 | 0,42 |
| Kılıç Dansı | `hucum14` | 0,44 | 0,42 | 0,39 | 0,34 | 0,42 | 0,49 | 0,54 | 0,62 | 0,56 | 0,64 | 0,62 | 0,42 |

**Ağu Ustası**

| Yetenek | Kimlik | Sv12 | Sv15 | Sv20 | Sv25 | Sv30 | Sv35 | Sv40 | Sv45 | Sv50 | Sv55 | Sv60 | Sv65 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Hızlı Saplama | `hancer1` | 0,73 | 1,03 | 2,2 | 1,74 | 0,97 | 1,05 | 1,11 | 1,07 | 1,05 | 1,15 | 1,11 | 0,94 |
| Çift Saplama | `hancer2` | 0,78 | 1,09 | 2,34 | 1,85 | 1,03 | 1,12 | 1,17 | 1,14 | 1,12 | 1,22 | 1,18 | 0,99 |
| Seri Dürtme | `hancer3` | 0,82 | 1,15 | 2,48 | 1,96 | 1,09 | 1,19 | 1,24 | 1,21 | 1,18 | 1,29 | 1,25 | 1,05 |
| Kan Emme | `hancer4` | 0,92 | 1,28 | 2,75 | 2,18 | 1,21 | 1,32 | 1,38 | 1,34 | 1,31 | 1,44 | 1,39 | 1,17 |
| Delip Geçme | `hancer5` | 0,92 | 1,28 | 2,75 | 2,18 | 1,21 | 1,32 | 1,38 | 1,34 | 1,31 | 1,44 | 1,39 | 1,17 |
| Sersemletme | `hancer6` | 0,92 | 1,28 | 2,75 | 2,18 | 1,21 | 1,32 | 1,38 | 1,34 | 1,31 | 1,44 | 1,39 | 1,17 |
| Keskin Hamle | `hancer7` | 0,99 | 1,39 | 2,99 | 2,36 | 1,31 | 1,43 | 1,5 | 1,46 | 1,42 | 1,56 | 1,51 | 1,27 |
| Kesik Atma | `hancer8` | 1,01 | 1,41 | 3,04 | 2,4 | 1,33 | 1,46 | 1,53 | 1,48 | 1,45 | 1,59 | 1,53 | 1,29 |
| Can Sökme | `hancer9` | 0,92 | 1,28 | 2,75 | 2,18 | 1,21 | 1,32 | 1,38 | 1,34 | 1,31 | 1,44 | 1,39 | 1,17 |
| Kanlı Pençe | `hancer10` | 1,01 | 1,41 | 3,04 | 2,4 | 1,33 | 1,46 | 1,53 | 1,48 | 1,45 | 1,48 | 1,32 | 1,02 |
| Kör Etme | `hancer11` | 0,92 | 1,28 | 2,75 | 2,18 | 1,21 | 1,32 | 1,38 | 1,34 | 1,31 | 1,44 | 1,39 | 1,17 |
| Ölümcül Saplama | `hancer13` | 1,01 | 1,41 | 3,04 | 2,4 | 1,33 | 1,46 | 1,53 | 1,48 | 1,45 | 1,48 | 1,32 | 1,02 |

**Keskin Nişancı**

| Yetenek | Kimlik | Sv12 | Sv15 | Sv20 | Sv25 | Sv30 | Sv35 | Sv40 | Sv45 | Sv50 | Sv55 | Sv60 | Sv65 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Ok Atışı | `yay1` | 0,42 | 0,46 | 0,54 | 0,81 | 0,87 | 0,95 | 1 | 1 | 1,01 | 1,07 | 1,01 | 0,86 |
| Ok Yağmuru | `yay2` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,26 | 1,18 | 1,01 |
| Ateş Oku | `yay3` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,26 | 1,18 | 1,01 |
| Zehirli Ok | `yay4` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,26 | 1,18 | 1,01 |
| Çoklu Atış | `yay5` | 0,42 | 0,46 | 0,54 | 0,81 | 0,87 | 0,95 | 1 | 1 | 1,01 | 1,07 | 1,01 | 0,86 |
| Güdümlü Ok | `yay6` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,26 | 1,18 | 1,01 |
| Tam İsabet | `yay7` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,26 | 1,18 | 1,01 |
| Yıldırım Oku | `yay8` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,26 | 1,18 | 1,01 |
| Kavisli Atış | `yay9` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,26 | 1,18 | 1,01 |
| Patlayıcı Ok | `yay10` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,18 | 1,03 | 0,81 |
| Engerek Oku | `yay11` | 0,42 | 0,46 | 0,54 | 0,81 | 0,87 | 0,95 | 1 | 1 | 1,01 | 1 | 0,87 | 0,69 |
| Karşı Atış | `yay12` | 0,49 | 0,54 | 0,64 | 0,95 | 1,02 | 1,12 | 1,17 | 1,17 | 1,18 | 1,18 | 1,03 | 0,81 |
| Gölge Oku | `yay13` | 0,42 | 0,46 | 0,54 | 0,81 | 0,87 | 0,95 | 1 | 1 | 1,01 | 1 | 0,87 | 0,69 |

**Alazcı**

| Yetenek | Kimlik | Sv12 | Sv15 | Sv20 | Sv25 | Sv30 | Sv35 | Sv40 | Sv45 | Sv50 | Sv55 | Sv60 | Sv65 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Alev Darbesi | `ates1` | 1,17 | 1,02 | 0,84 | 0,93 | 0,95 | 1,01 | 1,07 | 0,98 | 0,97 | 1 | 1,04 | 1,07 |
| Ateş Topu | `ates2` | 1,17 | 1,02 | 0,84 | 0,93 | 0,95 | 1,01 | 1,07 | 0,98 | 0,97 | 1 | 1,04 | 1,07 |
| Yakma | `ates3` | 1,01 | 0,88 | 0,73 | 0,8 | 0,82 | 0,87 | 0,92 | 0,84 | 0,83 | 0,86 | 0,89 | 0,92 |
| Ateş Mızrağı | `ates4` | 1,17 | 1,02 | 0,84 | 0,93 | 0,95 | 1,01 | 1,07 | 0,98 | 0,97 | 1 | 1,04 | 1,07 |
| Alev Patlaması | `ates5` | 1,01 | 0,88 | 0,73 | 0,8 | 0,82 | 0,87 | 0,92 | 0,84 | 0,83 | 0,86 | 0,89 | 0,92 |
| Kor Yağmuru | `ates6` | 1,17 | 1,02 | 0,84 | 0,93 | 0,95 | 1,01 | 1,07 | 0,98 | 0,97 | 1 | 1,04 | 1,07 |
| Ateş Sütunu | `ates7` | 1,01 | 0,88 | 0,73 | 0,8 | 0,82 | 0,87 | 0,92 | 0,84 | 0,83 | 0,86 | 0,89 | 0,92 |
| Alev Dikeni | `ates8` | 1,16 | 1,01 | 0,83 | 0,92 | 0,94 | 1 | 1,06 | 0,96 | 0,96 | 1,01 | 1,06 | 1,1 |
| Kor Çarpması | `ates9` | 1,13 | 0,99 | 0,81 | 0,9 | 0,92 | 0,97 | 1,03 | 0,94 | 0,93 | 0,98 | 1,03 | 1,08 |
| Alev Halkası | `ates10` | 1,17 | 1,02 | 0,84 | 0,93 | 0,95 | 1,01 | 1,07 | 0,98 | 0,97 | 1 | 1,04 | 1,07 |
| Ateş Duvarı | `ates12` | 1,17 | 1,02 | 0,84 | 0,93 | 0,95 | 1,01 | 1,07 | 0,98 | 0,97 | 1 | 1,04 | 1,07 |
| Göktaşı Düşüşü | `ates13` | 1,13 | 0,99 | 0,81 | 0,9 | 0,92 | 0,97 | 1,03 | 0,94 | 0,93 | 0,98 | 1,03 | 1,08 |

**Boran Bilgesi**

| Yetenek | Kimlik | Sv12 | Sv15 | Sv20 | Sv25 | Sv30 | Sv35 | Sv40 | Sv45 | Sv50 | Sv55 | Sv60 | Sv65 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Yıldırım | `yildirim1` | 1,22 | 1,17 | 1,08 | 1 | 0,97 | 1,08 | 1,22 | 1,17 | 1,26 | 1,23 | 1,16 | 1,04 |
| Elektrik Şoku | `yildirim2` | 1,22 | 1,17 | 1,08 | 1 | 0,97 | 1,08 | 1,22 | 1,17 | 1,26 | 1,23 | 1,16 | 1,04 |
| Şimşek Oku | `yildirim4` | 1,22 | 1,17 | 1,08 | 1 | 0,97 | 1,08 | 1,22 | 1,17 | 1,26 | 1,23 | 1,16 | 1,04 |
| Karşı Büyü | `yildirim5` | 1,22 | 1,17 | 1,08 | 1 | 0,97 | 1,08 | 1,22 | 1,17 | 1,26 | 1,23 | 1,16 | 1,04 |
| Felç Etme | `yildirim7` | 1,22 | 1,17 | 1,08 | 1 | 0,97 | 1,08 | 1,22 | 1,17 | 1,26 | 1,23 | 1,16 | 1,04 |
| Gök Gürültüsü | `yildirim8` | 1,1 | 1,05 | 0,97 | 0,9 | 0,88 | 0,97 | 1,09 | 1,06 | 1,14 | 1,17 | 1,17 | 1,1 |
| Şimşek Dikeni | `yildirim9` | 1,1 | 1,05 | 0,97 | 0,9 | 0,88 | 0,97 | 1,09 | 1,06 | 1,14 | 1,17 | 1,17 | 1,1 |
| Yıldırım Halkası | `yildirim10` | 1,22 | 1,17 | 1,08 | 1 | 0,97 | 1,08 | 1,22 | 1,17 | 1,26 | 1,3 | 1,3 | 1,22 |
| Zincir Yıldırım | `yildirim11` | 0,97 | 0,93 | 0,86 | 0,79 | 0,77 | 0,86 | 0,96 | 0,93 | 1 | 1,03 | 1,03 | 0,97 |
| Gök Patlaması | `yildirim12` | 1,1 | 1,05 | 0,97 | 0,9 | 0,88 | 0,97 | 1,09 | 1,06 | 1,14 | 1,17 | 1,17 | 1,1 |
| Yıldırım Çarpması | `yildirim13` | 1,01 | 0,97 | 0,89 | 0,82 | 0,81 | 0,89 | 1,01 | 0,97 | 1,05 | 1,08 | 1,08 | 1,01 |


**2. Uzmanlık çifti çarpanı** (`cift` → `cift`). Vuran uzmanlık, hedef uzmanlık ve iki tarafın ortalama seviyesine göre. Karşı yön bunun tersidir (1 bölü çarpan). Yanık, Zehir ve Kanama hasarına da uygulanır. Kurulum freni bunun içindedir: saldırısı canına göre olağan dışı yüksek ya da düşük olan ya da şifa, kalkan, temizleme, sökme ve durum yeteneği payı olağan dışı olan karakter cezalandırılır; kendi hasarı en çok x0,905'e iner, rakibin ona hasarı en çok x1,105 olur. Silah türünün etkisi yoktur.

50. seviye (satır vuran, sütun hedef):

| Vuran \ hedef | Sur Bekçisi | Zırh Yaran | Ağu Ustası | Keskin Nişancı | Otacı | Büyübozan | Alazcı | Boran Bilgesi |
|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi | - | 0,764 | 0,957 | 0,791 | 0,852 | 0,887 | 1,054 | 1,058 |
| Zırh Yaran | 1,308 | - | 1,22 | 0,997 | 1,124 | 1,224 | 1,448 | 1,471 |
| Ağu Ustası | 1,045 | 0,82 | - | 0,827 | 0,894 | 0,954 | 1,048 | 1,103 |
| Keskin Nişancı | 1,264 | 1,003 | 1,21 | - | 1,048 | 1,166 | 1,292 | 1,313 |
| Otacı | 1,174 | 0,89 | 1,118 | 0,954 | - | 1,019 | 1,229 | 1,233 |
| Büyübozan | 1,127 | 0,817 | 1,048 | 0,858 | 0,981 | - | 1,19 | 1,181 |
| Alazcı | 0,949 | 0,69 | 0,955 | 0,774 | 0,814 | 0,84 | - | 1,004 |
| Boran Bilgesi | 0,946 | 0,68 | 0,906 | 0,762 | 0,811 | 0,847 | 0,997 | - |


**3. Vuran-hedef çarpanı** (`cift` → `hasarFiziksel`, `hasarBuyu`). Sur Bekçisi, Otacı ve Büyübozan vurduğunda ya da Otacı, Büyübozan ve Zırh Yaran'a vurulduğunda işler. Zırh Yaran'ın fiziksel vuruşu da 46-54. seviyelerde kısılır (50. seviyede x0,86). Hedefin savunması da küçülür: Otacı ve Büyübozan vururken `savunmaFiziksel` ya da `savunmaBuyu` ile çarpılır.

50. seviye:

| Vuran \ hedef (fiziksel / büyü) | Sur Bekçisi | Zırh Yaran | Ağu Ustası | Keskin Nişancı | Otacı | Büyübozan | Alazcı | Boran Bilgesi |
|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi | - | 1,54 / 1,13 | 1,54 / 1,13 | 1,54 / 1,13 | 1,48 / 0,72 | 1,54 / 0,85 | 1,54 / 1,13 | 1,54 / 1,13 |
| Zırh Yaran | 0,86 / 1 | - | 0,86 / 1 | 0,86 / 1 | 0,83 / 0,64 | 0,86 / 0,75 | 0,86 / 1 | 0,86 / 1 |
| Ağu Ustası | 1 / 1 | 1 / 1 | - | 1 / 1 | 0,96 / 0,64 | 1 / 0,75 | 1 / 1 | 1 / 1 |
| Keskin Nişancı | 1 / 1 | 1 / 1 | 1 / 1 | - | 0,96 / 0,64 | 1 / 0,75 | 1 / 1 | 1 / 1 |
| Otacı | 1,31 / 1,31 | 1,31 / 1,31 | 1,31 / 1,31 | 1,31 / 1,31 | - | 1,31 / 0,98 | 1,31 / 1,31 | 1,31 / 1,31 |
| Büyübozan | 1,31 / 1,31 | 1,31 / 1,31 | 1,31 / 1,31 | 1,31 / 1,31 | 1,26 / 0,84 | - | 1,31 / 1,31 | 1,31 / 1,31 |
| Alazcı | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 0,96 / 0,64 | 1 / 0,75 | - | 1 / 1 |
| Boran Bilgesi | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 0,96 / 0,64 | 1 / 0,75 | 1 / 1 | - |

Hedefin savunması için çarpan (50. seviye, fiziksel / büyü): Otacı vururken 0,28 / 0,28, Büyübozan vururken 0,47 / 0,23. Öbür uzmanlıklar vururken 1.


## Şifa ve durum
| Ne | Çarpan |
|---|---|
| Şifa ağacının anlık şifaları (Yenileme'nin tur başı canı hariç) | Otacı x0,29, Büyübozan x0,44 |
| Feda (`siper8`) şifası | x0,26 |
| Can Artışı'nın verdiği anlık can | x0,42 (azami can artışı aynı) |
| Rün Mührü ağacının Zırh'ı | değer x0,32 |
| Kışkırtma'nın (`siper7`) Sağlamlık'ı | değer x0,62 |
| Ateş ağacının Yanık'ı | değer x0,8 |
| Yıldırım ve Buz ağacının Sersemleme ve Donma **şansı** | x0,7. Öbür kilitlerin şansı değişmez |

## Öbür kurallar
- **Silah savunması:** rakibin silahına bakılmaz; hedefin yedi silah savunmasının **ortalaması** sayılır.
- Süre 45 tur, dolunca berabere.
- **Son karşılık:** ölen taraf rakibinden az tura başladıysa (kilitli geçen tur da sayılır) 1 canla bir son hamle yapar. 45. tur dolduysa bu hak verilmez. İkisi de düşerse, rakibine canından fazla vurduğu hasar büyük olan kazanır; eşitse berabere.

## Birebir istenirse
Tam formüller `ekler/` klasöründedir: yetenek çarpanı `savas_motoru_okunur.txt` içinde `applyFx`, vuran-hedef çarpanı ve şifa/durum ayarları aynı dosyada `defSolo` ile başlayan başlıklarda, uzmanlık çifti çarpanı ve kurulum freni `duello_carpanlari_okunur.txt` içindedir. `kendi.v` savaş kural sürümüdür ve **94**'tür: `>=` koşullarının hepsi geçerli, `===` ve `< 94` koşulları geçersizdir. (`< 94` olan tek yer, Sv 20 altındaki düelloda hançer ve yayı yarıya indiren kuraldır; kullanıcı kararıyla 26 Aralık'ta kaldırıldı.) Bu dosyalar oyunun kodundan otomatik çevrildi; başvuru içindir, çalıştırılmaz. `dogrulama/` klasöründeki örnekler bu çarpanları **içermez**.

## Grup savaşı çarpanı (Sancak, Hisar, Anıt)
Savaş başlarken karakterin azami canı, saldırısı ve büyüsü uzmanlığa ve seviyeye göre çarpılır. Ara seviyeler doğrusal bulunur, tablodaki ilk seviyenin altında ilk değer geçer; tabloda olmayan uzmanlıkta (Sancak ve Anıt'ta Otacı ile Büyübozan) çarpan 1'dir. Sayılar bugünkü motordaki gerçek değerlerdir, ama yeni yeteneklere göre yeniden ayarlanmadı. Önce hepsini 1 say.

| Kip | Uzmanlık | Sv20 | Sv25 | Sv30 | Sv35 | Sv40 | Sv45 | Sv50 | Sv55 | Sv60 | Sv65 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sancak | Ağu Ustası | - | - | - | - | 0,984 | 0,989 | 1,003 | 1,011 | 1,056 | 1,195 |
| Sancak | Keskin Nişancı | - | - | - | - | 1,017 | 1,011 | 0,997 | 0,988 | 0,947 | 0,837 |
| Sancak | Alazcı | - | - | - | - | 1,118 | 1,112 | 1,084 | 1,049 | 1,026 | 0,978 |
| Sancak | Boran Bilgesi | - | - | - | - | 0,894 | 0,899 | 0,922 | 0,953 | 0,974 | 1,022 |
| Sancak | Sur Bekçisi | - | - | - | - | 1,316 | 1,257 | 1,184 | 1,168 | 1,184 | 1,242 |
| Sancak | Zırh Yaran | - | - | - | - | 0,759 | 0,796 | 0,845 | 0,855 | 0,844 | 0,805 |
| Hisar | Sur Bekçisi | - | - | - | - | 0,86 | 0,898 | 0,948 | 0,961 | 0,917 | 0,84 |
| Hisar | Zırh Yaran | - | - | - | - | 0,8 | 0,842 | 0,921 | 0,956 | 0,899 | 0,803 |
| Hisar | Ağu Ustası | - | - | - | - | 1,107 | 1,118 | 1,154 | 1,138 | 1,1 | 1,129 |
| Hisar | Keskin Nişancı | - | - | - | - | 1,196 | 1,192 | 1,171 | 1,156 | 1,145 | 1,133 |
| Hisar | Otacı | - | - | - | - | 1,298 | 1,312 | 1,14 | 0,944 | 0,967 | 1,081 |
| Hisar | Büyübozan | - | - | - | - | 1,306 | 1,225 | 1,03 | 0,898 | 0,927 | 1,026 |
| Hisar | Alazcı | - | - | - | - | 0,814 | 0,838 | 0,922 | 1,023 | 1,067 | 1,058 |
| Hisar | Boran Bilgesi | - | - | - | - | 0,725 | 0,783 | 0,876 | 0,997 | 1,05 | 0,979 |
| Anıt | Ağu Ustası | 0,992 | 1,042 | 1,117 | 1,147 | 1,063 | 1,019 | 0,999 | 0,986 | 1,024 | 1,125 |
| Anıt | Keskin Nişancı | 1,008 | 0,96 | 0,895 | 0,873 | 0,941 | 0,982 | 1,001 | 1,015 | 0,977 | 0,889 |
| Anıt | Alazcı | 0,817 | 0,776 | 0,797 | 0,829 | 0,831 | 0,816 | 0,799 | 0,807 | 0,834 | 0,873 |
| Anıt | Boran Bilgesi | 1,224 | 1,288 | 1,254 | 1,205 | 1,202 | 1,226 | 1,252 | 1,238 | 1,198 | 1,147 |
| Anıt | Sur Bekçisi | 1,092 | 0,98 | 1,019 | 1,138 | 1,166 | 1,13 | 1,085 | 1,023 | 1,026 | 1,131 |
| Anıt | Zırh Yaran | 0,916 | 1,021 | 0,983 | 0,879 | 0,857 | 0,885 | 0,922 | 0,979 | 0,975 | 0,885 |


**Hisar'da bu çarpan yalnız oyuncunun tarafına uygulanır;** muhafızların canı x0,55, saldırı ve büyüsü x0,6'dır. Sancak ve Anıt'ta iki tarafa da uygulanır.

Sancak'ta oyuncunun kendi Sur Bekçisi'nde tablodaki sayı, eşya seviyesinden (`03_ESYALAR.md` 3.13) gelen ikinci bir çarpanla daha çarpılır: c x (eşya seviyesi / başvuru)^b, oran 0,5 - 1,6 arasında tutulur. b: Sv40 0, Sv50 0,445, Sv65 0,7. c: Sv40 1, Sv50 1,179, Sv65 1,12. Başvuru: Sv40-45 61, Sv50-55 74, Sv60 84, Sv65 92.
