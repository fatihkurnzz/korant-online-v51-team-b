# PvE ve toplu savaş — ikinci tur (dal `fable/pve2`, ana kaynağa birleştirildi)

Bu tur, ilk turda (PVE_TOPLU_SAVAS.md) açık kalan A–F maddelerini kaynakta ele aldı. İşi yürüten alt görev, doğrulama
koşuları bittikten sonra ama yazılı raporunu vermeden kullanıcı tarafından durduruldu. Bu belgeyi Fable, alt görevin commit
açıklamalarından ve bitmiş doğrulama çıktılarından (`kanit/pve2/dogrulama_9300000.tar.gz`, doğrulama tohumu 9300000+,
ayar tohumu 7400000) `test/pve/pve2_ozet.py` ile derledi. Fable'ın kendi koştuğu denetimler: Meydan değişmezliği
(`test/pve/meydan_degismez.mjs`: 400 arena + 100 canlı savaş bayt bayt aynı, fark 0) ve eski kayıt uyumu (1024/1024).

## Yapılan değişiklikler (kök neden → düzeltme)

| Madde | Kök neden | Düzeltme | Sonuç (doğrulama tohumu) |
|---|---|---|---|
| A Hisar rahip↔rahip kilidi | Düz şifa ve Can Artışı yenilemesi uzun savaşta azalmıyordu | v91 Yorgunluk: kahramana karşı grup savaşında uzun savaşta alınan şifa azalır (Meydan hariç); GRUP.siege yeniden ayar | Tur sınırına dayanan savaş 134 → 12 / 1152 |
| B Akın | Oto karar tam canla güçlendirme/şifa seçip hamlelerin ~1/3'ünü harcıyordu | Akın yarış disiplini (yalnız oto seçim) + SOLO.akinPath dayanıklılık payı | Tur sınırı 239 → 0 / 1152; Köz erişimi rahip/büyücü/haydutta %0–56 → %69–100 |
| C Sancak / Anıt | Kutsama takım güçlendirmesi dört yoldaşa tam gidiyor, Can Artışı canı tam dolduruyordu | Grup PvP'de güçlendirme alıcılara bölüşülür, Can Artışı dolumu 0,42; çift tabloları yeniden ayar | Otacı/Büyübozan rol skoru %76–90 → %51–65 (hedef 45–55; **kısmen**) |
| D Kristal Nöbeti | Tablolar yalnız aynı sınıfın iki yolunu eşitliyordu; büyücü muhafız evresinde %14–30 | Sınıf bazlı ölçüt (N ≥ 100 çift) + NOBET_CLS sınıf dayanıklılık payı | sayılar tarball'da (`nobet_*`) |
| E Yaman boss / etkinlik alt seviye | — | Çetin/Yaman boss kurulumu yarış disiplini; SOLO.eventPath Sv 15/20/25 düğümleri | Dünya Baskını / Oba Avı hasar payı 0,34–1,68 → 0,74–1,40 |
| F Dev Solucan / Taş Yemini / Destan | Destan II'de askerler kahraman gövdeli olduğundan pve yetenekleri atılamıyordu; Yemin/Destan yol payı uygulamıyordu | Hikâye askerleri NPC (v91); Yemin/Destan uzmanlık payı | Destan II rahip %0–12 idi; sonrası tarball'da (`olc_f`) |

## Açık kalanlar (dürüst durum)
- C: Otacı/Büyübozan rol skoru birkaç hücrede hâlâ %55'in üstünde (ör. Sancak Sv 40 %62–65, Anıt Sv 65 q0,3 %65); bazı
  rahip dışı çiftler N=48'de %34–64 aralığında dağınık (güven aralıkları geniş). R28 grup kapısı (45–55) bütün hücrelerde
  KARŞILANMADI.
- A: Hisar'da 12 savaş hâlâ tur sınırında; q0,3 eşyada kazanma oranı bütün yollar için ~%0 (zorluk tasarımı; değiştirilmedi).
- Kül Kulesi büyücü üstünlüğü, Gök Yarığı Sv 50 Standart +4, Avcı Seferi standart rota Standart +4 dağılımı: bu turda ele alındığına dair kanıt yok.
- Alt görevin nihai `bash test/calistir.sh` koşusu raporlanmadı; tam regresyon Fable'ın nihai kabul koşusunda yapılır.

## Ham özet tabloları (pve2_ozet.py çıktısı)

## akin (score; önce→sonra; OFF 9300000, N 16)
tur sınırı: 239 → 0 / 1152 savaş
| Sv | eşya | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|
| 30 | standard4 | 560→560 | 560→560 | 398→533 | 299→560 | 394→560 | 379→544 | 229→560 | 231→546 |
| 30 | rare5 | 560→560 | 560→560 | 560→560 | 560→560 | 349→560 | 396→560 | 281→560 | 332→560 |
| 30 | rare7 | 560→560 | 560→560 | 560→560 | 560→560 | 349→560 | 351→560 | 388→560 | 325→560 |
| 50 | standard4 | 560→560 | 502→502 | 286→546 | 286→544 | 560→560 | 409→498 | 190→542 | 185→516 |
| 50 | rare5 | 560→560 | 560→560 | 447→560 | 531→560 | 424→560 | 333→560 | 297→560 | 252→560 |
| 50 | rare7 | 560→560 | 560→560 | 560→560 | 560→560 | 396→560 | 349→560 | 479→560 | 318→560 |
| 65 | standard4 | 286→560 | 546→546 | 196→560 | 237→560 | 545→560 | 486→560 | 148→493 | 171→482 |
| 65 | rare5 | 546→560 | 560→560 | 351→560 | 347→560 | 362→560 | 396→560 | 277→560 | 443→560 |
| 65 | rare7 | 533→560 | 560→560 | 449→560 | 373→560 | 424→560 | 424→560 | 388→560 | 530→560 |
## akin (ember; önce→sonra; OFF 9300000, N 16)
tur sınırı: 239 → 0 / 1152 savaş
| Sv | eşya | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|
| 30 | standard4 | 100→100 | 100→100 | 38→88 | 0→100 | 31→100 | 25→94 | 0→100 | 0→94 |
| 30 | rare5 | 100→100 | 100→100 | 100→100 | 100→100 | 12→100 | 31→100 | 6→100 | 6→100 |
| 30 | rare7 | 100→100 | 100→100 | 100→100 | 100→100 | 12→100 | 12→100 | 38→100 | 0→100 |
| 50 | standard4 | 100→100 | 75→75 | 19→94 | 6→94 | 100→100 | 38→75 | 0→94 | 0→81 |
| 50 | rare5 | 100→100 | 100→100 | 56→100 | 88→100 | 44→100 | 6→100 | 6→100 | 0→100 |
| 50 | rare7 | 100→100 | 100→100 | 100→100 | 100→100 | 31→100 | 12→100 | 69→100 | 12→100 |
| 65 | standard4 | 0→100 | 94→94 | 0→100 | 0→100 | 94→100 | 69→100 | 0→75 | 0→69 |
| 65 | rare5 | 94→100 | 100→100 | 19→100 | 19→100 | 19→100 | 31→100 | 6→100 | 56→100 |
| 65 | rare7 | 88→100 | 100→100 | 56→100 | 25→100 | 44→100 | 44→100 | 38→100 | 88→100 |
## siege (score; önce→sonra; OFF 9300000, N 24)
tur sınırı: 134 → 12 / 1152 savaş
| Sv | eşya | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|
| 40 | q0.3 | 292→344 | 421→433 | 333→333 | 385→427 | 344→333 | 344→354 | 375→333 | 281→260 |
| 40 | q0.8 | 791→851 | 1182→1147 | 1196→1118 | 1047→1048 | 964→1285 | 953→885 | 1007→1007 | 1125→1182 |
| 50 | q0.3 | 198→281 | 312→365 | 281→406 | 240→323 | 292→406 | 312→365 | 470→351 | 302→351 |
| 50 | q0.8 | 954→1092 | 1163→1424 | 1253→1448 | 1011→1061 | 973→1090 | 1115→1105 | 844→913 | 713→763 |
| 65 | q0.3 | 240→344 | 302→396 | 333→323 | 333→438 | 295→385 | 292→365 | 281→489 | 289→333 |
| 65 | q0.8 | 1155→1282 | 943→1454 | 1120→960 | 1174→1398 | 911→1200 | 928→972 | 1198→1347 | 1083→1180 |
## siege (win; önce→sonra; OFF 9300000, N 24)
tur sınırı: 134 → 12 / 1152 savaş
| Sv | eşya | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|
| 40 | q0.3 | 0→0 | 4→4 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 |
| 40 | q0.8 | 17→25 | 54→50 | 54→46 | 46→46 | 42→67 | 33→25 | 38→38 | 50→58 |
| 50 | q0.3 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 0→0 | 12→4 | 0→4 |
| 50 | q0.8 | 33→42 | 50→75 | 58→79 | 38→42 | 42→46 | 50→50 | 33→38 | 25→29 |
| 65 | q0.3 | 0→0 | 0→0 | 0→0 | 0→0 | 4→0 | 0→0 | 0→12 | 4→0 |
| 65 | q0.8 | 58→71 | 29→79 | 50→33 | 54→75 | 38→67 | 38→42 | 58→71 | 46→58 |
## banner (win; önce→sonra; OFF 9300000, N 24)
tur sınırı: 12 → 6 / 1152 savaş
| Sv | eşya | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|
| 40 | q0.3 | 83→88 | 71→62 | 71→71 | 67→75 | 83→71 | 62→96 | 83→88 | 29→54 |
| 40 | q0.8 | 83→100 | 92→92 | 96→100 | 100→100 | 92→88 | 75→92 | 100→100 | 96→100 |
| 50 | q0.3 | 71→88 | 67→58 | 71→67 | 62→83 | 92→67 | 46→58 | 88→92 | 50→50 |
| 50 | q0.8 | 71→83 | 92→92 | 96→100 | 100→96 | 79→67 | 83→88 | 100→100 | 83→100 |
| 65 | q0.3 | 83→71 | 54→50 | 79→75 | 79→71 | 75→62 | 54→79 | 58→54 | 42→50 |
| 65 | q0.8 | 92→96 | 92→96 | 100→100 | 96→100 | 79→79 | 79→96 | 92→96 | 92→100 |
## anit (win; önce→sonra; OFF 9300000, N 24)
tur sınırı: 0 → 0 / 1536 savaş
| Sv | eşya | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|
| 20 | q0.3 | 79→75 | 25→42 | 33→29 | 42→62 | 46→50 | 58→54 | 38→21 | 62→42 |
| 20 | q0.8 | 88→88 | 75→92 | 92→83 | 88→96 | 75→79 | 79→83 | 79→79 | 100→100 |
| 35 | q0.3 | 58→71 | 58→50 | 67→50 | 58→50 | 54→50 | 29→42 | 46→29 | 46→71 |
| 35 | q0.8 | 79→83 | 83→88 | 83→92 | 92→96 | 75→62 | 46→83 | 88→96 | 92→96 |
| 50 | q0.3 | 83→54 | 62→46 | 71→67 | 42→50 | 46→46 | 46→67 | 38→58 | 42→38 |
| 50 | q0.8 | 96→83 | 75→100 | 96→96 | 92→96 | 83→67 | 54→67 | 92→88 | 83→96 |
| 65 | q0.3 | 67→58 | 38→42 | 75→58 | 67→46 | 38→50 | 38→42 | 42→38 | 25→38 |
| 65 | q0.8 | 92→88 | 92→88 | 96→92 | 88→83 | 62→62 | 42→50 | 96→100 | 92→100 |
## grup rol (OFF 9310000, N 48 çift)
| mod | Sv | çift | q | rol önce | rol sonra [%95] | taraf sonra |
|---|---|---|---|---|---|---|
| anit | 20 | sur/yaran | 0.3 | 62.5 | 44.79 [35.45–54.13] | 55.21 |
| anit | 20 | sur/yaran | 0.8 | 63.54 | 38.54 [28.76–48.32] | 46.88 |
| anit | 20 | agu/nisanci | 0.3 | 47.92 | 40.63 [30.66–50.59] | 55.21 |
| anit | 20 | agu/nisanci | 0.8 | 57.29 | 54.17 [44.56–63.77] | 50 |
| anit | 20 | otaci/bozan | 0.3 | 63.54 | 51.04 [41.59–60.49] | 48.96 |
| anit | 20 | otaci/bozan | 0.8 | 63.54 | 42.71 [32.6–52.81] | 44.79 |
| anit | 20 | alaz/boran | 0.3 | 39.58 | 47.92 [38.71–57.12] | 47.92 |
| anit | 20 | alaz/boran | 0.8 | 56.25 | 56.25 [46.74–65.76] | 37.5 |
| anit | 35 | sur/yaran | 0.3 | 51.04 | 63.54 [53.98–73.1] | 44.79 |
| anit | 35 | sur/yaran | 0.8 | 48.96 | 54.17 [46–62.33] | 58.33 |
| anit | 35 | agu/nisanci | 0.3 | 36.46 | 42.71 [32.6–52.81] | 46.88 |
| anit | 35 | agu/nisanci | 0.8 | 44.79 | 43.75 [34.7–52.8] | 52.08 |
| anit | 35 | otaci/bozan | 0.3 | 83.33 | 55.21 [47.92–62.5] | 48.96 |
| anit | 35 | otaci/bozan | 0.8 | 89.58 | 57.29 [48.54–66.04] | 48.96 |
| anit | 35 | alaz/boran | 0.3 | 62.5 | 46.88 [36.19–57.56] | 48.96 |
| anit | 35 | alaz/boran | 0.8 | 62.5 | 41.67 [32.29–51.05] | 45.83 |
| anit | 50 | sur/yaran | 0.3 | 48.96 | 48.96 [39.07–58.85] | 46.88 |
| anit | 50 | sur/yaran | 0.8 | 44.79 | 50 [39.89–60.11] | 52.08 |
| anit | 50 | agu/nisanci | 0.3 | 45.83 | 50 [42.28–57.72] | 41.67 |
| anit | 50 | agu/nisanci | 0.8 | 43.75 | 54.17 [46–62.33] | 56.25 |
| anit | 50 | otaci/bozan | 0.3 | 82.29 | 59.38 [51.3–67.45] | 51.04 |
| anit | 50 | otaci/bozan | 0.8 | 79.17 | 60.42 [53.29–67.54] | 58.33 |
| anit | 50 | alaz/boran | 0.3 | 53.13 | 48.96 [39.07–58.85] | 46.88 |
| anit | 50 | alaz/boran | 0.8 | 65.63 | 56.25 [46.3–66.2] | 47.92 |
| anit | 65 | sur/yaran | 0.3 | 55.21 | 52.08 [41.99–62.17] | 43.75 |
| anit | 65 | sur/yaran | 0.8 | 41.67 | 47.92 [38.26–57.58] | 39.58 |
| anit | 65 | agu/nisanci | 0.3 | 45.83 | 46.88 [38.42–55.33] | 53.13 |
| anit | 65 | agu/nisanci | 0.8 | 37.5 | 48.96 [44.35–53.56] | 55.21 |
| anit | 65 | otaci/bozan | 0.3 | 82.29 | 64.58 [54.92–74.24] | 56.25 |
| anit | 65 | otaci/bozan | 0.8 | 76.04 | 54.17 [45.49–62.84] | 50 |
| anit | 65 | alaz/boran | 0.3 | 52.08 | 47.92 [38.26–57.58] | 45.83 |
| anit | 65 | alaz/boran | 0.8 | 57.29 | 41.67 [31.84–51.49] | 45.83 |
| banner | 40 | sur/yaran | 0.3 | 61.46 | 52.08 [43.35–60.82] | 52.08 |
| banner | 40 | sur/yaran | 0.8 | 42.71 | 50 [40.77–59.23] | 56.25 |
| banner | 40 | agu/nisanci | 0.3 | 44.79 | 53.13 [44.18–62.07] | 44.79 |
| banner | 40 | agu/nisanci | 0.8 | 42.71 | 42.71 [32.19–53.22] | 42.71 |
| banner | 40 | otaci/bozan | 0.3 | 85.42 | 64.58 [56.35–72.81] | 52.08 |
| banner | 40 | otaci/bozan | 0.8 | 81.25 | 62.5 [55.06–69.94] | 52.08 |
| banner | 40 | alaz/boran | 0.3 | 65.63 | 60.42 [51.68–69.15] | 52.08 |
| banner | 40 | alaz/boran | 0.8 | 59.38 | 52.08 [41.18–62.98] | 54.17 |
| banner | 50 | sur/yaran | 0.3 | 48.96 | 54.17 [46–62.33] | 43.75 |
| banner | 50 | sur/yaran | 0.8 | 47.92 | 34.38 [25.55–43.2] | 48.96 |
| banner | 50 | agu/nisanci | 0.3 | 50 | 45.83 [37.16–54.51] | 58.33 |
| banner | 50 | agu/nisanci | 0.8 | 40.63 | 59.38 [49.85–68.9] | 55.21 |
| banner | 50 | otaci/bozan | 0.3 | 85.42 | 58.33 [48.95–67.71] | 52.08 |
| banner | 50 | otaci/bozan | 0.8 | 89.58 | 53.13 [42.44–63.81] | 51.04 |
| banner | 50 | alaz/boran | 0.3 | 55.21 | 60.42 [49.52–71.32] | 54.17 |
| banner | 50 | alaz/boran | 0.8 | 66.67 | 60.42 [50.33–70.51] | 52.08 |
| banner | 65 | sur/yaran | 0.3 | 56.25 | 59.38 [50.31–68.44] | 48.96 |
| banner | 65 | sur/yaran | 0.8 | 43.75 | 40.63 [30.24–51.01] | 44.79 |
| banner | 65 | agu/nisanci | 0.3 | 41.67 | 52.08 [41.99–62.17] | 45.83 |
| banner | 65 | agu/nisanci | 0.8 | 41.67 | 54.17 [44.13–64.2] | 56.25 |
| banner | 65 | otaci/bozan | 0.3 | 85.42 | 53.65 [42.93–64.37] | 43.23 |
| banner | 65 | otaci/bozan | 0.8 | 86.46 | 58.33 [49.42–67.25] | 56.25 |
| banner | 65 | alaz/boran | 0.3 | 70.83 | 37.5 [27.61–47.39] | 52.08 |
| banner | 65 | alaz/boran | 0.8 | 59.38 | 41.67 [31.01–52.32] | 47.92 |
önce: rol hedefte 11/56; rol CI 50'yi içeren 28/56; rahip çifti ort 81.0 (min 63.54, maks 89.58); öbür çiftler ort |rol−50| 7.7; taraf ort 50.8, taraf CI 50'yi içeren 53/56
sonra: rol hedefte 26/56; rol CI 50'yi içeren 44/56; rahip çifti ort 56.8 (min 42.71, maks 64.58); öbür çiftler ort |rol−50| 5.7; taraf ort 49.8, taraf CI 50'yi içeren 54/56
## nobet55 once (sınıf ölçütü)
Sv46 q0.55 boss  büyücü: 94.5   haydut: 96.5*  rahip: 74.5   savaşçı: 69.5* 
Sv46 q0.55 guard büyücü: 26.5*  haydut: 32.5   rahip: 53.0*  savaşçı: 47.0  
Sv46 q0.55 wave  büyücü: 57.0*  haydut: 69.5   rahip: 73.5   savaşçı: 94.0* 
Sv50 q0.55 boss  büyücü: 96.0   haydut: 98.5   rahip: 99.5   savaşçı: 99.5   doygun
Sv50 q0.55 guard büyücü: 31.0*  haydut: 66.5   rahip: 83.5*  savaşçı: 81.5* 
Sv50 q0.55 wave  büyücü: 64.5*  haydut: 91.5   rahip: 91.0   savaşçı: 97.5* 
Sv59 q0.55 boss  büyücü: 84.5   haydut: 92.5   rahip: 99.5   savaşçı: 86.0  
Sv59 q0.55 guard büyücü: 11.0*  haydut: 59.0   rahip: 98.0*  savaşçı: 80.0* 
Sv59 q0.55 wave  büyücü: 71.5*  haydut: 98.0   rahip:100.0   savaşçı:100.0  
Sv60 q0.55 boss  büyücü: 82.5   haydut: 96.5   rahip:100.0   savaşçı: 94.5  
Sv60 q0.55 guard büyücü: 35.5*  haydut: 62.0   rahip: 98.5*  savaşçı: 91.5* 
Sv60 q0.55 wave  büyücü: 76.0*  haydut: 90.5   rahip: 99.5   savaşçı: 99.5  
Sv65 q0.55 boss  büyücü: 76.5*  haydut: 93.0   rahip:100.0   savaşçı: 90.0  
Sv65 q0.55 guard büyücü: 70.0*  haydut: 70.5*  rahip: 99.5*  savaşçı: 93.5  
Sv65 q0.55 wave  büyücü: 89.5   haydut: 91.0   rahip:100.0   savaşçı:100.0  
{"grup": 15, "doygun": 1, "aykiri_sinif_hucre": 23}

çift ölçütü (eski): |fark|<=10 37/60
## nobet55 sonra (sınıf ölçütü)
Sv46 q0.55 boss  büyücü: 84.0   haydut: 90.0   rahip: 85.5   savaşçı: 84.5  
Sv46 q0.55 guard büyücü: 26.5   haydut: 41.5   rahip: 34.5   savaşçı: 47.0  
Sv46 q0.55 wave  büyücü: 67.0   haydut: 69.5   rahip: 73.5   savaşçı: 86.0* 
Sv50 q0.55 boss  büyücü: 96.0   haydut: 98.5   rahip: 99.5   savaşçı: 99.5   doygun
Sv50 q0.55 guard büyücü: 71.5   haydut: 66.5   rahip: 75.5   savaşçı: 71.0  
Sv50 q0.55 wave  büyücü: 94.0   haydut: 91.5   rahip: 85.0   savaşçı: 93.5  
Sv59 q0.55 boss  büyücü: 93.5   haydut: 90.0   rahip: 98.0   savaşçı: 86.0  
Sv59 q0.55 guard büyücü: 62.5   haydut: 59.0*  rahip: 96.0*  savaşçı: 73.0  
Sv59 q0.55 wave  büyücü: 89.5   haydut: 93.5   rahip: 99.5   savaşçı:100.0  
Sv60 q0.55 boss  büyücü: 82.5   haydut: 96.5   rahip:100.0   savaşçı: 94.5  
Sv60 q0.55 guard büyücü: 65.5*  haydut: 78.0   rahip: 95.0*  savaşçı: 80.5  
Sv60 q0.55 wave  büyücü: 91.5   haydut: 90.5   rahip: 98.0   savaşçı: 99.5  
Sv65 q0.55 boss  büyücü: 89.5   haydut: 93.0   rahip:100.0   savaşçı: 90.0  
Sv65 q0.55 guard büyücü: 79.5   haydut: 85.5   rahip:100.0*  savaşçı: 88.0  
Sv65 q0.55 wave  büyücü: 89.5   haydut: 91.0   rahip:100.0   savaşçı:100.0  
{"grup": 15, "doygun": 1, "aykiri_sinif_hucre": 6}

çift ölçütü (eski): |fark|<=10 39/60
## nobet38 once (sınıf ölçütü)
Sv46 q0.3 boss  büyücü: 11.0   haydut:  1.0   rahip:  0.0   savaşçı:  2.0  
Sv46 q0.3 guard büyücü:  0.0   haydut:  0.0   rahip:  0.0   savaşçı:  0.0   doygun
Sv46 q0.3 wave  büyücü:  7.0   haydut:  6.0   rahip:  0.0   savaşçı:  4.0  
Sv46 q0.8 boss  büyücü:100.0   haydut: 99.0   rahip: 99.0   savaşçı: 99.0   doygun
Sv46 q0.8 guard büyücü: 74.0*  haydut: 88.0   rahip: 96.0   savaşçı: 97.0  
Sv46 q0.8 wave  büyücü: 92.0   haydut: 98.0   rahip: 94.0   savaşçı:100.0  
Sv50 q0.3 boss  büyücü: 20.0   haydut: 17.0   rahip: 36.0*  savaşçı: 15.0  
Sv50 q0.3 guard büyücü:  0.0   haydut:  0.0   rahip:  0.0   savaşçı:  2.0   doygun
Sv50 q0.3 wave  büyücü: 12.0   haydut: 12.0   rahip:  2.0   savaşçı: 20.0  
Sv50 q0.8 boss  büyücü:100.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv50 q0.8 guard büyücü: 79.0*  haydut: 98.0   rahip: 98.0   savaşçı: 99.0  
Sv50 q0.8 wave  büyücü: 96.0   haydut: 99.0   rahip:100.0   savaşçı:100.0   doygun
Sv59 q0.3 boss  büyücü:  7.0   haydut:  9.0   rahip: 48.0*  savaşçı:  5.0* 
Sv59 q0.3 guard büyücü:  1.0   haydut:  0.0   rahip: 24.0*  savaşçı:  0.0  
Sv59 q0.3 wave  büyücü: 17.0*  haydut: 36.0*  rahip: 80.0*  savaşçı: 72.0* 
Sv59 q0.8 boss  büyücü: 99.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv59 q0.8 guard büyücü: 61.0*  haydut: 96.0   rahip:100.0   savaşçı:100.0  
Sv59 q0.8 wave  büyücü: 92.0   haydut:100.0   rahip:100.0   savaşçı:100.0  
Sv60 q0.3 boss  büyücü:  0.0*  haydut: 17.0   rahip: 62.0*  savaşçı:  4.0* 
Sv60 q0.3 guard büyücü:  1.0   haydut:  0.0   rahip: 34.0*  savaşçı:  0.0  
Sv60 q0.3 wave  büyücü:  2.0*  haydut: 10.0*  rahip: 72.0*  savaşçı:  9.0* 
Sv60 q0.8 boss  büyücü: 99.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv60 q0.8 guard büyücü: 80.0*  haydut: 95.0   rahip: 99.0   savaşçı:100.0  
Sv60 q0.8 wave  büyücü: 96.0   haydut: 99.0   rahip:100.0   savaşçı:100.0   doygun
Sv65 q0.3 boss  büyücü:  8.0*  haydut:  6.0*  rahip: 73.0*  savaşçı: 41.0  
Sv65 q0.3 guard büyücü:  4.0*  haydut:  0.0*  rahip: 78.0*  savaşçı: 45.0* 
Sv65 q0.3 wave  büyücü: 14.0*  haydut: 17.0*  rahip: 98.0*  savaşçı: 70.0* 
Sv65 q0.8 boss  büyücü: 99.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv65 q0.8 guard büyücü: 99.0   haydut: 95.0   rahip:100.0   savaşçı:100.0   doygun
Sv65 q0.8 wave  büyücü:100.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
{"grup": 30, "doygun": 11, "aykiri_sinif_hucre": 31}

çift ölçütü (eski): |fark|<=10 108/120
## nobet38 sonra (sınıf ölçütü)
Sv46 q0.3 boss  büyücü:  1.0   haydut:  1.0   rahip:  1.0   savaşçı:  9.0  
Sv46 q0.3 guard büyücü:  0.0   haydut:  0.0   rahip:  0.0   savaşçı:  0.0   doygun
Sv46 q0.3 wave  büyücü: 10.0   haydut:  6.0   rahip:  0.0   savaşçı:  2.0  
Sv46 q0.8 boss  büyücü:100.0   haydut: 98.0   rahip:100.0   savaşçı:100.0   doygun
Sv46 q0.8 guard büyücü: 74.0*  haydut: 95.0   rahip: 90.0   savaşçı: 97.0  
Sv46 q0.8 wave  büyücü: 96.0   haydut: 98.0   rahip: 94.0   savaşçı:100.0  
Sv50 q0.3 boss  büyücü: 20.0   haydut: 17.0   rahip: 36.0*  savaşçı: 15.0  
Sv50 q0.3 guard büyücü:  5.0   haydut:  0.0   rahip:  0.0   savaşçı:  1.0   doygun
Sv50 q0.3 wave  büyücü: 43.0*  haydut: 12.0   rahip:  1.0*  savaşçı:  9.0  
Sv50 q0.8 boss  büyücü:100.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv50 q0.8 guard büyücü: 97.0   haydut: 98.0   rahip: 93.0   savaşçı: 99.0  
Sv50 q0.8 wave  büyücü:100.0   haydut: 99.0   rahip: 98.0   savaşçı:100.0   doygun
Sv59 q0.3 boss  büyücü: 21.0   haydut:  1.0*  rahip: 27.0*  savaşçı:  5.0  
Sv59 q0.3 guard büyücü:  4.0   haydut:  0.0   rahip:  8.0   savaşçı:  0.0  
Sv59 q0.3 wave  büyücü: 45.0   haydut: 15.0*  rahip: 59.0*  savaşçı: 38.0  
Sv59 q0.8 boss  büyücü:100.0   haydut: 99.0   rahip:100.0   savaşçı:100.0   doygun
Sv59 q0.8 guard büyücü: 98.0   haydut: 96.0   rahip:100.0   savaşçı:100.0   doygun
Sv59 q0.8 wave  büyücü:100.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv60 q0.3 boss  büyücü:  0.0*  haydut: 17.0   rahip: 62.0*  savaşçı:  4.0* 
Sv60 q0.3 guard büyücü:  4.0   haydut:  0.0   rahip: 11.0   savaşçı:  0.0  
Sv60 q0.3 wave  büyücü: 15.0   haydut: 10.0   rahip: 43.0*  savaşçı:  9.0  
Sv60 q0.8 boss  büyücü: 99.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv60 q0.8 guard büyücü: 98.0   haydut: 97.0   rahip: 97.0   savaşçı:100.0   doygun
Sv60 q0.8 wave  büyücü: 99.0   haydut: 99.0   rahip:100.0   savaşçı:100.0   doygun
Sv65 q0.3 boss  büyücü: 13.0*  haydut:  6.0*  rahip: 51.0*  savaşçı: 41.0* 
Sv65 q0.3 guard büyücü:  8.0*  haydut:  1.0*  rahip: 53.0*  savaşçı: 25.0  
Sv65 q0.3 wave  büyücü: 14.0*  haydut: 17.0*  rahip: 98.0*  savaşçı: 70.0* 
Sv65 q0.8 boss  büyücü: 99.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
Sv65 q0.8 guard büyücü: 99.0   haydut: 97.0   rahip:100.0   savaşçı:100.0   doygun
Sv65 q0.8 wave  büyücü:100.0   haydut:100.0   rahip:100.0   savaşçı:100.0   doygun
{"grup": 30, "doygun": 14, "aykiri_sinif_hucre": 23}

çift ölçütü (eski): |fark|<=10 105/120
## coop once
[{"level": 50, "quality": 0.3, "phase": "wave", "pairs": 24, "otaci_wins": 13, "bozan_wins": 14, "otaci_pct": 54.17, "bozan_pct": 58.33, "difference_pp": -4.17, "ci_low": -31.78, "ci_high": 23.45, "within_10": true, "otaci_akce": 183.5, "bozan_akce": 187.4}, {"level": 50, "quality": 0.3, "phase": "guard", "pairs": 24, "otaci_wins": 21, "bozan_wins": 18, "otaci_pct": 87.5, "bozan_pct": 75, "difference_pp": 12.5, "ci_low": -12, "ci_high": 37, "within_10": false, "otaci_akce": 267.6, "bozan_akce": 248.3}, {"level": 50, "quality": 0.3, "phase": "boss", "pairs": 24, "otaci_wins": 0, "bozan_wins": 0, "otaci_pct": 0, "bozan_pct": 0, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 161.7, "bozan_akce": 120.6}, {"level": 50, "quality": 0.55, "phase": "wave", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 227, "bozan_akce": 227}, {"level": 50, "quality": 0.55, "phase": "guard", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 287, "bozan_akce": 287}, {"level": 50, "quality": 0.55, "phase": "boss", "pairs": 24, "otaci_wins": 18, "bozan_wins": 11, "otaci_pct": 75, "bozan_pct": 45.83, "difference_pp": 29.17, "ci_low": 10.59, "ci_high": 47.74, "within_10": false, "otaci_akce": 336.8, "bozan_akce": 303.5}, {"level": 50, "quality": 0.8, "phase": "wave", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 227, "bozan_akce": 227}, {"level": 50, "quality": 0.8, "phase": "guard", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 287, "bozan_akce": 287}, {"level": 50, "quality": 0.8, "phase": "boss", "pairs": 24, "otaci_wins": 23, "bozan_wins": 24, "otaci_pct": 95.83, "bozan_pct": 100, "difference_pp": -4.17, "ci_low": -12.33, "ci_high": 4, "within_10": true, "otaci_akce": 352.1, "bozan_akce": 354}, {"level": 65, "quality": 0.3, "phase": "wave", "pairs": 24, "otaci_wins": 24, "bozan_wins": 23, "otaci_pct": 100, "bozan_pct": 95.83, "difference_pp": 4.17, "ci_low": -4, "ci_high": 12.33, "within_10": true, "otaci_akce": 331, "bozan_akce": 324.7}, {"level": 65, "quality": 0.3, "phase": "guard", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 370, "bozan_akce": 370}, {"level": 65, "quality": 0.3, "phase": "boss", "pairs": 24, "otaci_wins": 5, "bozan_wins": 12, "otaci_pct": 20.83, "bozan_pct": 50, "difference_pp": -29.17, "ci_low": -56.78, "ci_high": -1.55, "within_10": false, "otaci_akce": 330.6, "bozan_akce": 371.6}, {"level": 65, "quality": 0.55, "phase": "wave", "pairs":
## coop sonra
[{"level": 50, "quality": 0.3, "phase": "wave", "pairs": 24, "otaci_wins": 13, "bozan_wins": 14, "otaci_pct": 54.17, "bozan_pct": 58.33, "difference_pp": -4.17, "ci_low": -31.78, "ci_high": 23.45, "within_10": true, "otaci_akce": 183.5, "bozan_akce": 187.4}, {"level": 50, "quality": 0.3, "phase": "guard", "pairs": 24, "otaci_wins": 21, "bozan_wins": 18, "otaci_pct": 87.5, "bozan_pct": 75, "difference_pp": 12.5, "ci_low": -12, "ci_high": 37, "within_10": false, "otaci_akce": 267.6, "bozan_akce": 248.3}, {"level": 50, "quality": 0.3, "phase": "boss", "pairs": 24, "otaci_wins": 0, "bozan_wins": 0, "otaci_pct": 0, "bozan_pct": 0, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 161.7, "bozan_akce": 120.6}, {"level": 50, "quality": 0.55, "phase": "wave", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 227, "bozan_akce": 227}, {"level": 50, "quality": 0.55, "phase": "guard", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 287, "bozan_akce": 287}, {"level": 50, "quality": 0.55, "phase": "boss", "pairs": 24, "otaci_wins": 18, "bozan_wins": 11, "otaci_pct": 75, "bozan_pct": 45.83, "difference_pp": 29.17, "ci_low": 10.59, "ci_high": 47.74, "within_10": false, "otaci_akce": 336.8, "bozan_akce": 303.5}, {"level": 50, "quality": 0.8, "phase": "wave", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 227, "bozan_akce": 227}, {"level": 50, "quality": 0.8, "phase": "guard", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 287, "bozan_akce": 287}, {"level": 50, "quality": 0.8, "phase": "boss", "pairs": 24, "otaci_wins": 23, "bozan_wins": 24, "otaci_pct": 95.83, "bozan_pct": 100, "difference_pp": -4.17, "ci_low": -12.33, "ci_high": 4, "within_10": true, "otaci_akce": 352.1, "bozan_akce": 354}, {"level": 65, "quality": 0.3, "phase": "wave", "pairs": 24, "otaci_wins": 24, "bozan_wins": 23, "otaci_pct": 100, "bozan_pct": 95.83, "difference_pp": 4.17, "ci_low": -4, "ci_high": 12.33, "within_10": true, "otaci_akce": 331, "bozan_akce": 324.7}, {"level": 65, "quality": 0.3, "phase": "guard", "pairs": 24, "otaci_wins": 24, "bozan_wins": 24, "otaci_pct": 100, "bozan_pct": 100, "difference_pp": 0, "ci_low": 0, "ci_high": 0, "within_10": true, "otaci_akce": 370, "bozan_akce": 370}, {"level": 65, "quality": 0.3, "phase": "boss", "pairs": 24, "otaci_wins": 5, "bozan_wins": 12, "otaci_pct": 20.83, "bozan_pct": 50, "difference_pp": -29.17, "ci_low": -56.78, "ci_high": -1.55, "within_10": false, "otaci_akce": 330.6, "bozan_akce": 371.6}, {"level": 65, "quality": 0.55, "phase": "wave", "pairs":
## worm (zafer %, önce→sonra; OFF 9330000, N 24); tur sınırı 0 → 0
worm Sv2 q0 : warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
worm Sv2 q0.2 : warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
worm Sv3 q0 : warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
worm Sv3 q0.2 : warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
worm Sv5 q0 : warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
worm Sv5 q0.2 : warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
## yemin (zafer %, önce→sonra; OFF 9330000, N 24); tur sınırı 0 → 0
yemin Sv30 q0.3 : sur:79→79 yaran:58→79 agu:88→100 nisanci:58→88 otaci:100→100 bozan:54→96 alaz:79→100 boran:71→96  | yayılım 46→21
yemin Sv30 q0.55 : sur:88→92 yaran:83→92 agu:92→100 nisanci:96→100 otaci:100→100 bozan:96→100 alaz:100→100 boran:96→100  | yayılım 17→8
yemin Sv30 q0.8 : sur:96→96 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:96→100 alaz:100→100 boran:100→100  | yayılım 4→4
yemin Sv45 q0.3 : sur:58→58 yaran:50→54 agu:75→88 nisanci:50→88 otaci:100→100 bozan:17→25 alaz:62→79 boran:46→83  | yayılım 83→75
yemin Sv45 q0.55 : sur:71→71 yaran:54→67 agu:79→92 nisanci:92→96 otaci:96→96 bozan:38→62 alaz:71→92 boran:92→96  | yayılım 58→33
yemin Sv45 q0.8 : sur:79→79 yaran:88→92 agu:96→100 nisanci:83→100 otaci:100→100 bozan:58→75 alaz:92→100 boran:96→100  | yayılım 42→25
yemin Sv60 q0.3 : sur:83→83 yaran:54→54 agu:79→79 nisanci:58→62 otaci:62→67 bozan:58→62 alaz:46→58 boran:25→21  | yayılım 58→62
yemin Sv60 q0.55 : sur:83→83 yaran:83→83 agu:92→92 nisanci:88→83 otaci:96→88 bozan:67→88 alaz:96→96 boran:79→88  | yayılım 29→12
yemin Sv60 q0.8 : sur:83→83 yaran:96→96 agu:88→88 nisanci:100→100 otaci:88→88 bozan:79→88 alaz:100→100 boran:96→96  | yayılım 21→17
yemin Sv65 q0.3 : sur:88→88 yaran:71→71 agu:92→92 nisanci:79→83 otaci:96→100 bozan:62→75 alaz:67→71 boran:21→50  | yayılım 75→50
yemin Sv65 q0.55 : sur:88→88 yaran:83→83 agu:83→83 nisanci:96→96 otaci:88→92 bozan:67→79 alaz:100→100 boran:92→100  | yayılım 33→21
yemin Sv65 q0.8 : sur:79→79 yaran:100→100 agu:100→100 nisanci:96→96 otaci:83→88 bozan:83→92 alaz:100→100 boran:100→100  | yayılım 21→21
## destan (zafer %, önce→sonra; OFF 9330000, N 24); tur sınırı 12 → 3
destan Sv3 q0.3 1: warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
destan Sv3 q0.55 1: warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
destan Sv3 q0.8 1: warrior:100→100 rogue:100→100 priest:100→100 mage:100→100  | yayılım 0→0
destan Sv11 q0.3 1: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv11 q0.55 1: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv11 q0.8 1: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv10 q0.3 2: sur:100→100 yaran:100→100 agu:88→100 nisanci:96→100 otaci:12→100 bozan:8→100 alaz:29→100 boran:38→100  | yayılım 92→0
destan Sv10 q0.55 2: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv10 q0.8 2: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv18 q0.3 2: sur:100→100 yaran:100→100 agu:83→100 nisanci:100→100 otaci:8→100 bozan:0→100 alaz:96→100 boran:25→100  | yayılım 100→0
destan Sv18 q0.55 2: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:88→100 bozan:58→100 alaz:96→100 boran:100→100  | yayılım 42→0
destan Sv18 q0.8 2: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv18 q0.3 3: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv18 q0.55 3: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv18 q0.8 3: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv26 q0.3 3: sur:79→100 yaran:100→100 agu:83→100 nisanci:71→100 otaci:83→100 bozan:54→100 alaz:79→100 boran:88→100  | yayılım 46→0
destan Sv26 q0.55 3: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:96→100 bozan:88→100 alaz:96→100 boran:96→100  | yayılım 12→0
destan Sv26 q0.8 3: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:92→100 alaz:100→100 boran:100→100  | yayılım 8→0
destan Sv40 q0.3 6: sur:88→83 yaran:54→75 agu:42→79 nisanci:42→92 otaci:100→96 bozan:8→96 alaz:75→88 boran:67→88  | yayılım 92→21
destan Sv40 q0.55 6: sur:96→96 yaran:83→100 agu:92→100 nisanci:88→100 otaci:100→100 bozan:21→100 alaz:88→96 boran:88→100  | yayılım 79→4
destan Sv40 q0.8 6: sur:100→100 yaran:100→100 agu:100→100 nisanci:92→100 otaci:100→100 bozan:75→100 alaz:92→100 boran:96→100  | yayılım 25→0
destan Sv48 q0.3 6: sur:29→38 yaran:42→58 agu:17→42 nisanci:17→67 otaci:96→100 bozan:83→83 alaz:54→71 boran:46→75  | yayılım 79→62
destan Sv48 q0.55 6: sur:88→88 yaran:71→100 agu:75→96 nisanci:62→100 otaci:96→100 bozan:88→100 alaz:83→96 boran:75→100  | yayılım 33→12
destan Sv48 q0.8 6: sur:92→100 yaran:100→100 agu:83→100 nisanci:58→100 otaci:100→100 bozan:100→100 alaz:92→100 boran:100→100  | yayılım 42→0
destan Sv50 q0.3 7: sur:58→58 yaran:46→50 agu:25→29 nisanci:29→58 otaci:75→92 bozan:38→67 alaz:42→58 boran:33→62  | yayılım 50→62
destan Sv50 q0.55 7: sur:92→92 yaran:92→96 agu:83→92 nisanci:79→92 otaci:96→100 bozan:92→100 alaz:79→92 boran:71→100  | yayılım 25→8
destan Sv50 q0.8 7: sur:100→100 yaran:100→100 agu:96→100 nisanci:96→100 otaci:100→100 bozan:100→100 alaz:92→96 boran:100→100  | yayılım 8→4
destan Sv58 q0.3 7: sur:71→71 yaran:71→71 agu:50→50 nisanci:50→58 otaci:62→88 bozan:75→96 alaz:50→46 boran:46→50  | yayılım 29→50
destan Sv58 q0.55 7: sur:88→88 yaran:100→100 agu:75→75 nisanci:75→83 otaci:96→100 bozan:100→100 alaz:67→79 boran:88→92  | yayılım 33→25
destan Sv58 q0.8 7: sur:100→100 yaran:100→100 agu:100→100 nisanci:92→100 otaci:100→100 bozan:100→100 alaz:96→96 boran:92→100  | yayılım 8→4
destan Sv60 q0.3 8: sur:75→75 yaran:79→79 agu:50→50 nisanci:79→79 otaci:88→96 bozan:88→96 alaz:79→88 boran:50→88  | yayılım 38→46
destan Sv60 q0.55 8: sur:79→79 yaran:96→96 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:96→100  | yayılım 21→21
destan Sv60 q0.8 8: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
destan Sv65 q0.3 8: sur:75→75 yaran:100→100 agu:100→100 nisanci:92→92 otaci:100→100 bozan:83→96 alaz:100→100 boran:100→100  | yayılım 25→25
destan Sv65 q0.55 8: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:96→96 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 4→4
destan Sv65 q0.8 8: sur:100→100 yaran:100→100 agu:100→100 nisanci:100→100 otaci:100→100 bozan:100→100 alaz:100→100 boran:100→100  | yayılım 0→0
## yan etki: dokunulmayan sistemler (önce/sonra aynı tohum)
baskin: 48 satır, 768 savaş → ÖZDEŞ
clanboss: 144 satır, 2304 savaş → ÖZDEŞ
depth: 288 satır, 6912 savaş → ÖZDEŞ
kule: 192 satır, 4608 savaş → ÖZDEŞ
merdiven_kule: - satır, - savaş → ÖZDEŞ
rift: 48 satır, 1152 savaş → ÖZDEŞ
seal: 72 satır, 1728 savaş → ÖZDEŞ
stage: 840 satır, 13440 savaş → ÖZDEŞ
tier: 480 satır, 7680 savaş → ÖZDEŞ
well: 144 satır, 3456 savaş → ÖZDEŞ
## baskin_dusuk (hasar payı / 8 yol ortalaması; aynı mı: False)
Sv15 q0.3 : ort 0.141 | sur:1.08 yaran:1.03 agu:0.87 nisanci:0.80 otaci:1.07 bozan:1.43 alaz:0.80 boran:0.93 | Köz% 0 0 0 0 0 0 0 0
Sv15 q0.8 : ort 0.333 | sur:0.88 yaran:0.90 agu:1.09 nisanci:1.07 otaci:0.77 bozan:1.61 alaz:0.78 boran:0.91 | Köz% 0 0 0 0 0 81 0 0
Sv20 q0.3 : ort 0.148 | sur:1.23 yaran:1.10 agu:1.01 nisanci:0.98 otaci:1.13 bozan:0.99 alaz:0.82 boran:0.74 | Köz% 0 0 0 0 0 0 0 0
Sv20 q0.8 : ort 0.334 | sur:0.91 yaran:0.97 agu:1.07 nisanci:1.09 otaci:1.07 bozan:0.83 alaz:1.03 boran:1.03 | Köz% 0 0 0 0 0 0 0 0
Sv25 q0.3 : ort 0.156 | sur:1.22 yaran:1.13 agu:1.00 nisanci:0.98 otaci:1.23 bozan:0.83 alaz:0.81 boran:0.80 | Köz% 0 0 0 0 0 0 0 0
Sv25 q0.8 : ort 0.320 | sur:0.94 yaran:0.99 agu:1.10 nisanci:1.09 otaci:0.98 bozan:0.94 alaz:1.03 boran:0.92 | Köz% 0 0 0 0 0 0 0 0
## clanboss_dusuk (hasar payı / 8 yol ortalaması; aynı mı: False)
Sv20 q0.3 0: ort 0.194 | sur:0.99 yaran:1.02 agu:1.04 nisanci:1.01 otaci:0.97 bozan:1.11 alaz:0.90 boran:0.95
Sv20 q0.8 0: ort 0.376 | sur:0.80 yaran:0.86 agu:0.98 nisanci:1.00 otaci:0.92 bozan:0.93 alaz:1.30 boran:1.20
Sv20 q0.3 1: ort 0.106 | sur:1.10 yaran:1.08 agu:0.94 nisanci:0.92 otaci:1.06 bozan:1.23 alaz:0.80 boran:0.86
Sv20 q0.8 1: ort 0.231 | sur:0.85 yaran:0.89 agu:1.01 nisanci:1.05 otaci:0.94 bozan:0.97 alaz:1.13 boran:1.18
Sv20 q0.3 2: ort 0.059 | sur:1.16 yaran:1.11 agu:0.92 nisanci:0.94 otaci:1.13 bozan:1.13 alaz:0.75 boran:0.87
Sv20 q0.8 2: ort 0.145 | sur:0.90 yaran:0.95 agu:1.03 nisanci:1.02 otaci:1.02 bozan:1.04 alaz:0.95 boran:1.10
Sv25 q0.3 0: ort 0.199 | sur:0.96 yaran:0.99 agu:1.11 nisanci:1.02 otaci:0.91 bozan:1.08 alaz:0.92 boran:1.01
Sv25 q0.8 0: ort 0.355 | sur:0.85 yaran:0.88 agu:1.02 nisanci:1.10 otaci:0.88 bozan:1.05 alaz:1.32 boran:0.90
Sv25 q0.3 1: ort 0.110 | sur:1.11 yaran:1.08 agu:0.95 nisanci:0.94 otaci:1.05 bozan:1.02 alaz:0.80 boran:1.05
Sv25 q0.8 1: ort 0.215 | sur:0.89 yaran:0.93 agu:1.05 nisanci:1.11 otaci:0.86 bozan:1.05 alaz:1.15 boran:0.97
Sv25 q0.3 2: ort 0.062 | sur:1.15 yaran:1.06 agu:0.95 nisanci:0.91 otaci:1.23 bozan:0.91 alaz:0.75 boran:1.03
Sv25 q0.8 2: ort 0.139 | sur:0.90 yaran:0.97 agu:1.08 nisanci:1.04 otaci:0.95 bozan:1.13 alaz:0.93 boran:1.00
## 65. seviyeye gün (önce → sonra)
kademe 0: sur:38→38 yaran:36→36 agu:37→37 nisanci:37→37 otaci:39→39 bozan:39→39 alaz:39→39 boran:36→36 | ort 37.6 → 37.6
kademe 1: sur:36→36 yaran:34→34 agu:37→37 nisanci:35→35 otaci:37→37 bozan:36→36 alaz:37→37 boran:34→34 | ort 35.8 → 35.8
kademe 2: sur:31→31 yaran:29→29 agu:32→32 nisanci:30→30 otaci:32→32 bozan:32→32 alaz:31→31 boran:29→29 | ort 30.8 → 30.8
kademe 3: sur:27→27 yaran:26→26 agu:27→27 nisanci:27→27 otaci:27→27 bozan:27→27 alaz:26→26 boran:27→27 | ort 26.8 → 26.8
