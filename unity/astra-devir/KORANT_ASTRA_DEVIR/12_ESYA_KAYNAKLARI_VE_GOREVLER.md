# 12. Eşyalar nereden gelir, görevler ve ödüller

Bu belge üç soruyu yanıtlar: hangi eşya hangi görevden gelir, ötekiler nereden düşer ya da alınır, hangi ödül ne kadardır. Sayılar oyunun kendi kurallarından çıkarıldı.

**Tek tek bakmak için:** `tablolar/esyalar/HER_ESYA_NEREDEN_GELIR.md` (aynısı `.csv`), 483 eşyanın her biri için bütün kaynakları tek satırda yazar.

| Veri dosyası | İçinde ne var |
|---|---|
| `veri/esya_nereden_gelir.json` | 483 eşyanın kaynakları |
| `veri/ana_gorevler.json` | 64 ana görev, koşulu, ön koşulu, ödülü ve sınıfa göre eşyaları; Destan ödülleri |
| `veri/dusme_kurallari.json` | zar oranları ve çarpanlar |
| `veri/ganimet_havuzu.json` | seviyeye göre hangi eşyanın hangi payla geldiği |
| `veri/yaratik_ganimeti.json` | yaratık yaratık özel ganimet |
| `veri/dukkanlar.json` | tüccar, çarklar, Karaborsa, dükkânlar, köz, pazar |
| `veri/duzenli_oduller.json` | günlük, haftalık, aylık görevler, takvimler, başlangıç |
| `veri/kip_odulleri.json` | Ocak, Kule, Sefer, Yarık, Mühürlü Oda, Meydan ve etkinlik ödülleri |

## 12.1 Özet
Bir eşyanın birden çok kaynağı olabilir.

| Kaynak | Kaç eşya | Bölüm |
|---|---|---|
| Yaratıkların olağan ganimeti | 245 | 12.4 ve 12.5 |
| Belirli yaratıklardan özel düşme | 107 | 12.4 |
| Beylerden (boss) düşme | 26 | 12.4 |
| 60 bey nişanıyla seçme | 26 | 12.4 |
| Mühürlü Oda | 16 | 12.4 |
| Kader Çarkı ve Karaborsa eşsizleri | 68 | 12.6 |
| Tüccar | 194 | 12.6 |
| Ana görev ödülü | 126 | 12.2 |
| Başlangıç ve öğretici | 9 | 12.7 |
| **Hiçbir yerden gelmiyor** | 82 | 12.8 |

## 12.2 Ana görevler ve verdikleri eşyalar
**Kurallar**
- Bir görev, ön koşulundaki görevlerin hepsinin **ödülü alınınca** açılır.
- Sayaç görev açılınca sıfırlanmaz: karakterin baştan beri yaptığı sayılır.
- Ödülü oyuncu elle alır. Görevden gelen hiçbir eşya takas edilemez.
- "En az Sv", koşulun gerektirdiği özelliğin açıldığı seviyedir. 1 yazıyorsa ayrı bir seviye kilidi yoktur; koşulun kendisi yine seviye isteyebilir (ör. `m09`, `m29`).
- Set görevleri temel ödülün **yanında**, oyuncunun sınıfına göre eşya verir. Bu eşyalar alındığı an takılabilir; +5 (takıda +3) kalır, yükseltilmez. Ayrıntı `03_ESYALAR.md` 3.16.

### 1. bölüm: Çıraklık

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m01` İlk Kan | Bir savaş kazan. | 1 | - | zorunlu (ana hat) | 300 Akçe | - |
| `m02` Donan | Çantadan bir eşya kuşan. | 1 | m01 | yol gösteren | 20 Enerji | 15 seti parçası |
| `m03` Yetenek Puanı | Bir nitelik puanı dağıt. Nitelik puanı 2. seviyeden itibaren gelir; 10. seviyede açılan yetenek ağacına verilen puan da sayılır. | 1 | m01 | yol gösteren | 400 Akçe | 15 seti parçası |
| `m04` İlk Kapı | Vahran Ovası’nın 5. aşamasındaki kapı kaptanını yen. | 1 | m01 | zorunlu (ana hat) | 10 Yakut | 15 seti parçası |

### 2. bölüm: Örs ve Maden

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m05` Örs’ün Sesi | Örs’te bir geliştirme denemesi yap; başarı gerekmez. | 1 | m04 | zorunlu (ana hat) | 2 Kaba Bileği Taşı | 15 seti parçası |
| `m06` Hurda Ayıkla | 5 eşya parçala ya da sat. | 1 | m04 | isteğe bağlı | 500 Akçe | 15 seti parçası |
| `m07` Cevher Topla | Maden’de biriken cevheri topla. | 1 | m04 | isteğe bağlı | 25 Enerji | 15 seti parçası |
| `m08` Derin Damar | Maden’i 2. seviyeye çıkar; kazanç artar. | 1 | m04 | isteğe bağlı | 10 Yakut | - |

### 3. bölüm: Diyar Yolu

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m09` Yol Görmüş | Seviyeni 10’a çıkar. | 1 | m04, m05 | zorunlu (ana hat) | 800 Akçe | 15 seti parçası |
| `m10` Sözünü Tut | Günlük görevlerden birinin ödülünü al. | 1 | m09 | isteğe bağlı | 30 Enerji | 15 seti parçası |
| `m11` Baş Avı | Bir Boss yen; kapı kaptanları ve Boss’lar günde bir kez ödül verir. | 1 | m01 | yol gösteren | 3 Kaba Bileği Taşı | 15 seti parçası |
| `m12` Vahran Fatihi | Vahran Ovası’nı bitir: 25. aşamanın Boss’unu yen. | 1 | m09 | zorunlu (ana hat) | 20 Yakut | 25 seti parçası |

### 4. bölüm: Çarşı ve Meydan

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m13` Meydana Çık | Meydan’da bir dövüş yap (12. seviyede açılır). | 12 | m09 | zorunlu (ana hat) | 60 Şan | 15 seti parçası |
| `m14` Pazar Gezen | Pazar’dan bir eşya satın al. | 1 | m12 | isteğe bağlı | 1.500 Akçe | - |
| `m15` Oba Ateşi | Bir klana katıl ya da klan kur (20. seviyede açılır). | 20 | m12, m13 | isteğe bağlı | 2.000 Akçe | - |
| `m16` Artının Peşinde | Bir eşyayı +5 yap; bileği taşı ve emek ister. | 1 | m12 | isteğe bağlı | 1 İnce Bileği Taşı | - |

### 5. bölüm: Şan ve Talih

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m17` Meydan Eri | Meydan’da toplam 3 dövüş tamamla; zafer şart değil. | 12 | m13 | zorunlu (ana hat) | 100 Şan | 15 seti parçası |
| `m18` Şan Divanı | Şan Divanı’nda bir seviye al (25. seviyede açılır). | 25 | m13 | isteğe bağlı | 20 Yakut | - |
| `m19` Avcı Seferi | Avcı Seferi’nde 5 adım ilerle (25. seviye). | 25 | m12 | isteğe bağlı | 2 İnce Bileği Taşı | 25 seti parçası |
| `m20` Kader Çeviren | Kader Çarkı’nı bir kez çevir. | 1 | m12 | isteğe bağlı | 40 Enerji | 25 seti parçası |

### 6. bölüm: Usta Yolu

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m21` Uzmanlık Yolu | Uzmanlık yolunu seç (10. seviyede açılır). | 10 | m09 | yol gösteren | 30 Yakut | 15 seti parçası |
| `m22` Mühür Kıran | Mühürlü Oda’yı bir kez kazan (30. seviye). | 30 | m12 | isteğe bağlı | 1 Usta Bileği Taşı | - |
| `m23` Sözünün Eri | Bir gün bütün günlük görevleri bitir ve sandığı aç. | 1 | m12 | isteğe bağlı | 30 Yakut | - |
| `m24` Kül Geçidi | Kül Geçidi’ni bitir: 2. bölgenin son Boss’unu yen. | 1 | m12 | zorunlu (ana hat) | 60 Yakut, 2 Usta Bileği Taşı | 25 seti parçası |

### 7. bölüm: Külün İzi

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m25` Küldeki Ayak İzleri | Sınır karakolunun izcileri gri cübbeli gölgeler görmüş. Kül Geçidi’nin 5. aşamasına ulaş. | 1 | m12, m13 | zorunlu (ana hat) | 3.000 Akçe | 25 seti parçası |
| `m26` Sessiz Kılıçlar | Gölgelerin peşindeki yaratıkları sustur: toplam 100 düşman devir. | 1 | m25 | zorunlu (ana hat) | 40 Enerji | 25 seti parçası |
| `m27` Demiri Bile | Gölgelere karşı silahın keskin olsun: bir eşyayı +6 yap. | 1 | m25 | isteğe bağlı | 2 İnce Bileği Taşı | - |
| `m28` Cübbenin Sahibi | Kül Geçidi’nin 15. aşamasını geç; cübbelilerin izini sür. | 1 | m25, m26, m17 | zorunlu (ana hat) | 25 Yakut | 25 seti parçası |

### 8. bölüm: Yashka’nın Kehaneti

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m29` Şamanın Çağrısı | Yashka seni bekliyor: seviyeni 25’e çıkar. | 1 | m25 | yol gösteren | 4.000 Akçe | 25 seti parçası |
| `m30` Kemik Fal | Yashka’nın falı için 3 farklı Boss türü yen. | 1 | m25 | isteğe bağlı | 2 İnce Bileği Taşı | 25 seti parçası |
| `m31` Derinden Gelen Ses | Avcı Seferi’nde 10 adımı tamamla; ses aşağıdan geliyor. | 25 | m25 | isteğe bağlı | 50 Enerji | 25 seti parçası |
| `m32` Kehanetin Kapısı | Destan IV — Sözün Bedeli bölümünü tamamla. | 25 | m24 | Destan bağlantısı | 40 Yakut | - |

### 9. bölüm: Kızıl Bahar

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m33` Kızıl Bahar’a Adım | İki ordunun çarpıştığı meydana gir: Kızıl Bahar Meydanı’nın 1. aşamasını geç. | 1 | m24 | zorunlu (ana hat) | 6.000 Akçe | - |
| `m34` Meydanın Tozu | Meydan’da 10 zafer kazan; ordunun gözü sende. | 12 | m33 | isteğe bağlı | 200 Şan | 45 seti parçası |
| `m35` Kırık Mızraklar | Toplam 20 eşya parçala ya da sat. | 1 | m33 | isteğe bağlı | 5.000 Akçe | - |
| `m36` Bahar Komutanı | Kızıl Bahar Meydanı’nın 10. aşamasını geç. | 1 | m33 | zorunlu (ana hat) | 40 Yakut | 45 seti parçası |

### 10. bölüm: Taş Yemini

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m37` Çatlak Dikilitaş | Kızıl Ay gecesi yarılan Taş Yemini’nin sırrı seni bekliyor: seviyeni 40’a çıkar. | 1 | m24 | yol gösteren | 8.000 Akçe | 45 seti parçası |
| `m38` Yemin Pazarı’nda Fısıltı | Pazar’da 5 eşya sat; tüccarlar söylentileri satar. | 1 | m36 | isteğe bağlı | 50 Enerji | - |
| `m39` Mühürlerin Ardı | Mühürlü Oda’yı 3 kez kazan. | 30 | m36 | isteğe bağlı | 1 Usta Bileği Taşı | 45 seti parçası |
| `m40` Barışın Bekçisi | Kızıl Bahar Meydanı’nın 20. aşamasını geç. | 1 | m36 | zorunlu (ana hat) | 50 Yakut | 45 seti parçası |

### 11. bölüm: Kralın Buyruğu

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m41` Taht Salonu | Kral seni huzuruna çağırıyor: Kızıl Bahar Meydanı’nı bitir. | 1 | m40 | zorunlu (ana hat) | 60 Yakut | 45 seti parçası |
| `m42` Kralın Kılıcı | Krala layık ol: bir eşyayı +7 yap. | 1 | m41 | isteğe bağlı | 1 Usta Bileği Taşı | - |
| `m43` Kızıl Bahar’ın Ardından | Destan VI — Kızıl Bahar bölümünü tamamla. | 40 | m41 | Destan bağlantısı | 10.000 Akçe | 45 seti parçası |
| `m44` Buyruk | Seviyeni 50’ye çıkar; buyruk seni Sisli Çukur’a yollar. | 1 | m41 | yol gösteren | 60 Yakut | - |

### 12. bölüm: Sisli Çukur

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m45` Sisin Eşiği | Sisli Çukur’un 1. aşamasını geç. | 1 | m41 | zorunlu (ana hat) | 12.000 Akçe | 45 seti parçası |
| `m46` Kemik Yığını | Toplam 250 düşman devir; çukur dolu. | 1 | m45 | zorunlu (ana hat) | 60 Enerji | 45 seti parçası |
| `m47` Yerin Dibi | Yeraltı Ocağı’nda 25. kata in. | 30 | m45 | isteğe bağlı | 2 Usta Bileği Taşı | - |
| `m48` Ateşsiz Kazanın Kokusu | Sisli Çukur’un 8. aşamasını geç. | 1 | m45, m46 | zorunlu (ana hat) | 70 Yakut | 45 seti parçası |

### 13. bölüm: Ateşsiz Kazan

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m49` Tarikatın Kapısı | Seviyeni 58’e çıkar; tarikat güçlüye kapı açar. | 1 | m41 | yol gösteren | 15.000 Akçe | - |
| `m50` Gri Cübbeler | Sisli Çukur’un 14. aşamasını geç. | 1 | m48 | zorunlu (ana hat) | 70 Yakut | - |
| `m51` Nadide Sandık | Bir Eşsiz eşyaya sahip ol. | 1 | m48 | isteğe bağlı | 2 Usta Bileği Taşı | - |
| `m52` Kazanın Bekçisi | Sisli Çukur’un 20. aşamasını geç. | 1 | m50 | zorunlu (ana hat) | 80 Yakut | - |

### 14. bölüm: Mareşalin Düşüşü

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m53` Mareşalin Gölgesi | Seviyeni 62’ye çıkar. | 1 | m52 | yol gösteren | 20.000 Akçe | - |
| `m54` Usta Demirci | Bir eşyayı +8 yap. | 1 | m52 | isteğe bağlı | 3 Usta Bileği Taşı | - |
| `m55` Meydan Ustası | Meydan’da 50 zafer kazan. | 12 | m52 | isteğe bağlı | 400 Şan | - |
| `m56` Adsız | Sisli Çukur’u bitir: 25. aşamadaki Adsız karşılaşmasını kazan. | 1 | m52, m05, m13, m17, m26, m46 | zorunlu (ana hat) | 120 Yakut | - |

### 15. bölüm: Külden Doğan

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m57` Külden Doğan | Azami seviyeye (65) ulaş. | 1 | m52 | yol gösteren | 100 Yakut | - |
| `m58` Mühür Efendisi | Mühürlü Oda’yı 10 kez kazan. | 30 | m56 | isteğe bağlı | 3 Usta Bileği Taşı | - |
| `m59` Bilge Gezgin | Ansiklopedide 25 kayıt aç. | 1 | m56 | isteğe bağlı | 30.000 Akçe | - |
| `m60` Diyar Fatihi | Normal bölge aşamalarından toplam 150 yıldız kazan. | 1 | m56 | isteğe bağlı | 120 Yakut | - |

### 16. bölüm: Efsane

| Görev | Koşul | En az Sv | Ön koşul | Tür | Temel ödül | Eşya |
|---|---|---|---|---|---|---|
| `m61` Beş Yüz Kesen | Toplam 500 düşman devir. | 1 | m56 | isteğe bağlı | 100 Enerji | - |
| `m62` Hazine Bekçisi | Aynı anda 5 farklı Eşsiz eşyaya sahip ol. | 1 | m56 | isteğe bağlı | 4 Usta Bileği Taşı | - |
| `m63` Derin Yürüyen | Yeraltı Ocağı’nda 50. kata in. | 30 | m56 | isteğe bağlı | 100 Yakut | - |
| `m64` Taşa Kazınan Ad | Bir eşyayı +9 yap; adın Taş Yemini’ne kazınsın. | 1 | m56 | isteğe bağlı | 200 Yakut, 5 Usta Bileği Taşı | - |

### Set görevlerinin sınıfa göre verdiği eşyalar
Şifacı ile Şaman, Büyücü ile Kam aynı sınıftır; adı halka göre değişir. Suikastçı'da silah görevi yay ya da arbalet ile hançeri birlikte verir.

| Görev | Set | Savaşçı | Suikastçı | Şifacı / Şaman | Büyücü |
|---|---|---|---|---|---|
| `m02` Donan | 15 | Kırık Cesaret Yüzüğü +3 | Kırık Yaşam Yüzüğü +3 | Kırık Felankor Yüzüğü +3 | Kırık Büyü Yüzüğü +3 |
| `m03` Yetenek Puanı | 15 | Deri Savaşçı Çizme +5 | Deri Gölge Çizme +5 | Kapitone Otacı Çizme +5 | İpek Kâhin Çizme +5 |
| `m04` İlk Kapı | 15 | Kırık Kurukafa Dizisi +3 | Kırık Elf Kemeri +3 | Kırık Cam Kemer +3 | Kırık Işıklı Yaşam Kemeri +3 |
| `m05` Örs’ün Sesi | 15 | Deri Savaşçı Eldiven +5 | Deri Gölge Eldiven +5 | Kapitone Otacı Eldiven +5 | İpek Kâhin Eldiven +5 |
| `m06` Hurda Ayıkla | 15 | Kırık Savaşçı Küpesi +3 | Kırık Kokatris Küpesi +3 | Kırık Rahip Küpesi +3 | Kırık Ölü Kral Küpesi +3 |
| `m07` Cevher Topla | 15 | Deri Savaşçı Miğfer +5 | Deri Gölge Miğfer +5 | Kapitone Otacı Miğfer +5 | İpek Kâhin Başlık +5 |
| `m09` Yol Görmüş | 15 | Kırık Savaşçı Kolyesi +3 | Kırık Çeviklik Tılsımı +3 | Kırık Rahip Kolyesi +3 | Kırık Element Kolyesi +3 |
| `m10` Sözünü Tut | 15 | Deri Savaşçı Omuzluk +5 | Deri Gölge Omuzluk +5 | Kapitone Otacı Omuzluk +5 | İpek Kâhin Omuzluk +5 |
| `m11` Baş Avı | 15 | Deri Savaşçı Gövdelik +5 | Deri Gölge Gövdelik +5 | Kapitone Otacı Gövdelik +5 | İpek Kâhin Cübbe +5 |
| `m12` Vahran Fatihi | 25 | Zincir Savaşçı Çizme +5 | Zımbalı Gölge Çizme +5 | Pul Otacı Çizme +5 | Kadife Kâhin Çizme +5 |
| `m13` Meydana Çık | 15 | Kırık Cesaret Yüzüğü +3 | Kırık Yaşam Yüzüğü +3 | Kırık Felankor Yüzüğü +3 | Kırık Büyü Yüzüğü +3 |
| `m17` Meydan Eri | 15 | Kırık Savaşçı Küpesi +3 | Kırık Kokatris Küpesi +3 | Kırık Rahip Küpesi +3 | Kırık Ölü Kral Küpesi +3 |
| `m19` Avcı Seferi | 25 | Eski Kurukafa Dizisi +3 | Eski Elf Kemeri +3 | Eski Cam Kemer +3 | Eski Işıklı Yaşam Kemeri +3 |
| `m20` Kader Çeviren | 25 | Eski Cesaret Yüzüğü +3 | Eski Yaşam Yüzüğü +3 | Eski Felankor Yüzüğü +3 | Eski Büyü Yüzüğü +3 |
| `m21` Uzmanlık Yolu | 15 | İkiz Balta +5 | Nişancı Arbaleti +5 + İnce Hançer +5 | Dikenli Gürz +5 + Yuvarlak Kalkan +5 | Büyücü Asası +5 |
| `m24` Kül Geçidi | 25 | Zincir Savaşçı Gövdelik +5 + Eski Savaşçı Kolyesi +3 | Zımbalı Gölge Gövdelik +5 + Eski Çeviklik Tılsımı +3 | Pul Otacı Gövdelik +5 + Eski Rahip Kolyesi +3 | Kadife Kâhin Cübbe +5 + Eski Element Kolyesi +3 |
| `m25` Küldeki Ayak İzleri | 25 | Zincir Savaşçı Miğfer +5 | Zımbalı Gölge Miğfer +5 | Pul Otacı Miğfer +5 | Kadife Kâhin Başlık +5 |
| `m26` Sessiz Kılıçlar | 25 | Zincir Savaşçı Omuzluk +5 | Zımbalı Gölge Omuzluk +5 | Pul Otacı Omuzluk +5 | Kadife Kâhin Omuzluk +5 |
| `m28` Cübbenin Sahibi | 25 | Zincir Savaşçı Eldiven +5 | Zımbalı Gölge Eldiven +5 | Pul Otacı Eldiven +5 | Kadife Kâhin Eldiven +5 |
| `m29` Şamanın Çağrısı | 25 | 2 × Süvari Kılıcı +5 | Arbalet +5 + Gölge Hançeri +5 | Hacı Asası +5 + Badem Kalkan +5 | Simya Asası +5 |
| `m30` Kemik Fal | 25 | 2 × Eski Savaşçı Küpesi +3 | 2 × Eski Kokatris Küpesi +3 | 2 × Eski Rahip Küpesi +3 | 2 × Eski Ölü Kral Küpesi +3 |
| `m31` Derinden Gelen Ses | 25 | Eski Cesaret Yüzüğü +3 | Eski Yaşam Yüzüğü +3 | Eski Felankor Yüzüğü +3 | Eski Büyü Yüzüğü +3 |
| `m34` Meydanın Tozu | 45 | Onarılmış Savaşçı Kolyesi +3 | Onarılmış Çeviklik Tılsımı +3 | Onarılmış Rahip Kolyesi +3 | Onarılmış Element Kolyesi +3 |
| `m36` Bahar Komutanı | 45 | Onarılmış Cesaret Yüzüğü +3 | Onarılmış Yaşam Yüzüğü +3 | Onarılmış Felankor Yüzüğü +3 | Onarılmış Büyü Yüzüğü +3 |
| `m37` Çatlak Dikilitaş | 45 | Tam Levha Gövdelik +5 + Kemik Satırı +5 | Pul Gölge Gövdelik +5 + Avcı Yayı +5 + Sürgün Hançeri +5 | Levha Otacı Gövdelik +5 + Kemik Ezen Topuz +5 + Büyük Badem Kalkan +5 | Gümüş Kâhin Cübbe +5 + Vaha Asası +5 |
| `m39` Mühürlerin Ardı | 45 | Onarılmış Cesaret Yüzüğü +3 | Onarılmış Yaşam Yüzüğü +3 | Onarılmış Felankor Yüzüğü +3 | Onarılmış Büyü Yüzüğü +3 |
| `m40` Barışın Bekçisi | 45 | Onarılmış Kurukafa Dizisi +3 | Onarılmış Elf Kemeri +3 | Onarılmış Cam Kemer +3 | Onarılmış Işıklı Yaşam Kemeri +3 |
| `m41` Taht Salonu | 45 | Tam Levha Miğfer +5 | Pul Gölge Miğfer +5 | Levha Otacı Miğfer +5 | Gümüş Kâhin Başlık +5 |
| `m43` Kızıl Bahar’ın Ardından | 45 | 2 × Onarılmış Savaşçı Küpesi +3 | 2 × Onarılmış Kokatris Küpesi +3 | 2 × Onarılmış Rahip Küpesi +3 | 2 × Onarılmış Ölü Kral Küpesi +3 |
| `m45` Sisin Eşiği | 45 | Tam Levha Eldiven +5 | Pul Gölge Eldiven +5 | Levha Otacı Eldiven +5 | Gümüş Kâhin Eldiven +5 |
| `m46` Kemik Yığını | 45 | Tam Levha Çizme +5 | Pul Gölge Çizme +5 | Levha Otacı Çizme +5 | Gümüş Kâhin Çizme +5 |
| `m48` Ateşsiz Kazanın Kokusu | 45 | Tam Levha Omuzluk +5 | Pul Gölge Omuzluk +5 | Levha Otacı Omuzluk +5 | Gümüş Kâhin Omuzluk +5 |

### Destan
Ayrı bir hikâye yoludur. Her bölümün ödülü bir kez alınır, eşya vermez.

| Bölüm | Ad | En az Sv | Tür | Ödül |
|---|---|---|---|---|
| 1 | İki Taht | 3 | savaş | 1.500 Akçe, 10 Yakut |
| 2 | Kırılan Yemin | 10 | savaş | 4.000 Akçe, 2 İnce Bileği Taşı |
| 3 | Demirdiş | 18 | savaş | 7.000 Akçe, 20 Yakut |
| 4 | Sözün Bedeli | 25 | bulmaca | 9.000 Akçe, 1 Usta Bileği Taşı |
| 5 | Üçüncü El | 32 | iz sürme | 12.000 Akçe, 30 Yakut |
| 6 | Kızıl Bahar | 40 | savaş | 18.000 Akçe, 2 Usta Bileği Taşı |
| 7 | Taşın Sırrı | 50 | rün bulmacası | 25.000 Akçe, 50 Yakut |
| 8 | Tarihin Külleri | 60 | savaş | 40.000 Akçe, 100 Yakut |

## 12.3 Yaratıktan eşya hangi savaşta düşer
- **Düşer:** bölge aşamaları (Olağan, Çetin, Yaman), Kül Kulesi ve Mühürlü Oda. Üç yıldızla geçilen aşamanın toplu tekrarında da (15. seviyede açılır, bey bölümü hariç) aynı zarlar atılır.
- **Düşmez:** Avcı Seferi, Yeraltı Ocağı, Yarık, Taş Yemini, Destan, Meydan ve öteki kipler. Onlar kendi ödülünü verir (12.7).
- Yalnız **kazanılan** savaşta düşer.
- Çanta 120 eşya alır. Doluysa eşya verilmez; yerine satış akçesi ve parçalanınca çıkması beklenen taş gelir.

## 12.4 Düşme zarları
Kesilen her yaratık için, birbirinden bağımsız olarak şunlar atılır:
1. **Olağan eşya:** `03_ESYALAR.md` 3.10'daki şansla. Eşya yaratığın seviyesindeki ganimet havuzundan çekilir (12.5), derecesi Standart ya da Nadir'dir.
2. **Özel düşme:** bazı yaratıkların kendine özel eşyası. Azılı yaratıkta şans 5 katıdır.
3. **Bey eşsizi:** beyin listesinden bir eşsiz, toplam %1. Listedeki her eşsizin payı eşittir. Yalnız bey kesilince.
4. **Bey nişanı:** her bey 1 nişan verir (Çetin 2, Yaman 3). **60 nişan**, o beyin listesinden oyuncunun seçtiği bir eşsizi kesin verir. Nişan yalnız kendi beyinde geçer.
5. Taş ve mühür zarları.

**Olağan eşyanın şansını büyüten çarpanlar.** Birbiriyle çarpılır; taş, mühür, özel düşme ve bey eşsizini **değiştirmez**:
- Bölge hâkimiyeti x1,15: 2. ve 4. bölgede, bölge o hafta oyuncunun halkındaysa.
- Üstün Irk x1,2: haftalık halk savaşını kazanan halka 3 gün.
- Premium: seviyesine göre x1,05 ile x1,2 arası (`13_OTEKI_BONUSLAR_VE_DENEYIM.md`).
- Zorluk: Çetin x1,5, Yaman x2.
- Dalga payı: dalgada 3'ten çok yaratık varsa 3'ü kalır, çıkarılanların eşya şansı (deneyimi ve akçesi de) kalanlara dağıtılır (`05_YARATIKLAR_BOLGELER.md` 5.3).

Çetin ve Yaman bunun dışında Nadir olma, taş, özel düşme, eşsiz ve nişan paylarını da büyütür; hepsi `veri/dusme_kurallari.json` içindedir. **Mühürlü Oda**'da bey eşsizi 3 kattır, nişan gelmez.

Bey sınırı: geçilmiş bey bölümüne her zorlukta günde 1 kez girilir; geçilene kadar sınır yoktur. Beye özel eşyanın ve nişanın birikme hızını bu belirler.

Yaratık yaratık özel eşyalar: `tablolar/yaratiklar/YARATIK_OZEL_GANIMETI.md`. Her eşyanın her yaratıktaki kesin şansı: `tablolar/esyalar/esya_kaynaklari.csv`.

### Eşsiz eşyaların tamamı
| Eşsiz eşya | Sv | Nereden |
|---|---|---|
| Kabuk Siper | 3 | özel düşme: Yamyam Bandikut %1, Kapkaççı %1, Kan Solucanı %0,02 (azılısı %0,1), Ölüm Şövalyesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 1 ve üstü |
| Yüzbaşı Muhafız Kalkanı | 5 | HİÇBİR YERDEN GELMEZ |
| Tunga Kalkanı | 12 | özel düşme: Hobgoblin %1, İskelet Savaşçı %0,02 (azılısı %0,1); Kader Çarkı ve Karaborsa eşsizleri: Sv 7 ve üstü |
| Beyler Siperi | 21 | özel düşme: Kurtadam %1, İğneli %0,6, Mavi Ejder %0,3, Altın Ejder %0,3; Mühürlü Oda: Mavi Ejder %0,3, Altın Ejder %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 16 ve üstü |
| Kahraman Asası | 5 | HİÇBİR YERDEN GELMEZ |
| Kahraman Bıçağı | 5 | HİÇBİR YERDEN GELMEZ |
| Sert Tırpan | 5 | HİÇBİR YERDEN GELMEZ |
| Sancak Palası | 10 | özel düşme: Hobgoblin %1, Kurtadam %1, Goblin Fedai %0,02 (azılısı %0,1), Mana Avcısı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 5 ve üstü |
| Çamuryaran Balta | 14 | özel düşme: İskelet Er Başı %1; Kader Çarkı ve Karaborsa eşsizleri: Sv 9 ve üstü |
| Ak Yemin Asası | 15 | özel düşme: İskelet Er Başı %1, Yanan İskelet %0,02 (azılısı %0,1), Liç %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 10 ve üstü |
| Fırtına Asası | 15 | özel düşme: İskelet Er Başı %1, Kurtadam %1, Kurt Tazısı %0,02 (azılısı %0,1), Liç %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 10 ve üstü |
| Karakanat Hançer | 24 | özel düşme: İğneli %1, Kıskaçlı Akrep %0,02 (azılısı %0,1); Kader Çarkı ve Karaborsa eşsizleri: Sv 19 ve üstü |
| Kül Dilimi Kılıç | 24 | özel düşme: İğneli %1, Ölmeyen %0,02 (azılısı %0,1); Kader Çarkı ve Karaborsa eşsizleri: Sv 19 ve üstü |
| Yalvaç Kurt Asası | 25 | özel düşme: Kül Şövalye %1, Kertenkele Yüzbaşı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 20 ve üstü |
| Kızıl Ocak Asası | 29 | özel düşme: Kül Şövalye %0,6, Kertenkele Savaşçı %0,01 (azılısı %0,05), Kertenkele Yüzbaşı %0,3, Liç %0,3, Mavi Ejder %0,3; bey: Liç %0,5 (bölüm 4-15); 60 bey nişanıyla seçilir: Liç; Mühürlü Oda: Mavi Ejder %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 24 ve üstü |
| Serap Tığı | 30 | özel düşme: Kertenkele Yüzbaşı %0,3, Mantikor %0,3, Kemik Ejder %0,3, Kara Ejder %0,3; bey: Mareşal Marven %0,5 (bölüm 4-20); 60 bey nişanıyla seçilir: Mareşal Marven; Mühürlü Oda: Kemik Ejder %0,3, Kara Ejder %0,3, Kızıl Ejder %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 25 ve üstü |
| Ayaz Siperi | 31 | bey: Kertenkele Yüzbaşı %0,5 (bölüm 2-15), Mana Avcısı %0,5 (bölüm 4-5); 60 bey nişanıyla seçilir: Kertenkele Yüzbaşı, Mana Avcısı; Kader Çarkı ve Karaborsa eşsizleri: Sv 26 ve üstü |
| Buzul Taç Asası | 32 | özel düşme: Kertenkele Yüzbaşı %0,3, Dev Golem %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 27 ve üstü |
| Tolun Yayı | 33 | özel düşme: Volkan Kayası %0,01 (azılısı %0,05), Kertenkele Yüzbaşı %0,3, Dev Golem %0,3, Harpi Kraliçesi %0,3; Mühürlü Oda: Kızıl Ejder Yavrusu %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 28 ve üstü |
| Kabuk Yayı | 35 | özel düşme: Megantereon %0,3, Sentor Yüzbaşı %0,3, Ölüm Şövalyesi %0,3; bey: Dev Golem %0,5 (bölüm 2-20); 60 bey nişanıyla seçilir: Dev Golem; Kader Çarkı ve Karaborsa eşsizleri: Sv 30 ve üstü |
| Kam Tokmağı | 35 | özel düşme: Dev Golem %0,3, Trol Kralı %0,3, Altın Ejder %0,3; Mühürlü Oda: Altın Ejder %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 30 ve üstü |
| Gök Kurt Çekici | 36 | özel düşme: İntikam Şövalyesi %0,01 (azılısı %0,05), Dev Golem %0,3, Mana Avcısı %0,3, Kızıl Ejder %0,3; bey: Adsız, Tarikat Lideri %0,5 (bölüm 4-25); 60 bey nişanıyla seçilir: Adsız, Tarikat Lideri; Mühürlü Oda: Altın Ejder %1,5, Kızıl Ejder %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 31 ve üstü |
| Kor Asası | 39 | özel düşme: Trol Kamı %0,01 (azılısı %0,05), Ağaç Hayaleti Kralı %0,3, Mana Avcısı %0,3; bey: Mantikor %0,5 (bölüm 3-25); 60 bey nişanıyla seçilir: Mantikor; Mühürlü Oda: Mavi Ejder %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 34 ve üstü |
| Vahran Mızrağı | 39 | özel düşme: Kara Ağaç Hayaleti %0,01 (azılısı %0,05), Megantereon %0,3, Ölüm Şövalyesi %0,3; bey: Ağaç Hayaleti Kralı %0,5 (bölüm 2-25); 60 bey nişanıyla seçilir: Ağaç Hayaleti Kralı; Kader Çarkı ve Karaborsa eşsizleri: Sv 34 ve üstü |
| Bozkurt Çekici | 40 | özel düşme: Yaban Smilodon %0,01 (azılısı %0,05), Ağaç Hayaleti Kralı %0,3, Mana Avcısı %0,3, Liç %0,3; bey: Megantereon %0,5 (bölüm 3-5); 60 bey nişanıyla seçilir: Megantereon; Kader Çarkı ve Karaborsa eşsizleri: Sv 35 ve üstü |
| Dev Örs Çekici | 46 | özel düşme: Trol Kralı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 41 ve üstü |
| Gökyaran Kılıç | 47 | özel düşme: İskelet Bey %0,01 (azılısı %0,05), Sentor Yüzbaşı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 42 ve üstü |
| Çığ Baltası | 49 | özel düşme: İskelet Bey %0,01 (azılısı %0,05), Sentor Yüzbaşı %0,3, Kızıl Ejder %0,3; bey: Trol Kralı %0,5 (bölüm 3-10), Ölüm Şövalyesi %0,5 (bölüm 4-10); 60 bey nişanıyla seçilir: Trol Kralı, Ölüm Şövalyesi; Mühürlü Oda: Kemik Ejder %1,5, Kızıl Ejder %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 44 ve üstü |
| Kartal Arbaleti | 52 | özel düşme: Sentor İzci %0,01 (azılısı %0,05), Harpi Kraliçesi %0,3, Ölüm Şövalyesi %0,3, Kızıl Ejder %0,3; bey: Sentor Yüzbaşı %0,5 (bölüm 3-15); 60 bey nişanıyla seçilir: Sentor Yüzbaşı; Mühürlü Oda: Kara Ejder %1,5, Kızıl Ejder %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 47 ve üstü |
| Çapulcu Dişi | 55 | özel düşme: Al Kanat %0,01 (azılısı %0,05), Mantikor %0,3, Liç %0,3, Kara Ejder %0,3; bey: Harpi Kraliçesi %0,5 (bölüm 3-20); 60 bey nişanıyla seçilir: Harpi Kraliçesi; Mühürlü Oda: Kara Ejder %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Adalet Kemeri | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Akik Küpe | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Alev Yüzüğü | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Mühürlü Oda: Kızıl Ejder Yavrusu %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Ararat Kolyesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Büyü Yüzüğü | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Cam Kemer | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Mühürlü Oda: Kızıl Ejder %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 55 ve üstü |
| Cesaret Yüzüğü | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; bey: Megantereon %0,5 (bölüm 3-5); 60 bey nişanıyla seçilir: Megantereon; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Demir Kemer | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; bey: Mantikor %0,5 (bölüm 3-25); 60 bey nişanıyla seçilir: Mantikor; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Demir Kolye | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; bey: Sentor Yüzbaşı %0,5 (bölüm 3-15); 60 bey nişanıyla seçilir: Sentor Yüzbaşı; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Draki Kolyesi (Büyü) | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Draki Kolyesi (Güç) | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Draki Kolyesi (Çeviklik) | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Element Kolyesi | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; bey: Trol Kralı %0,5 (bölüm 3-10); 60 bey nişanıyla seçilir: Trol Kralı; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Elf Kemeri | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; bey: Ağaç Hayaleti Kralı %0,5 (bölüm 2-25); 60 bey nişanıyla seçilir: Ağaç Hayaleti Kralı; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Elf Metali Küpe | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Felankor Yüzüğü | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; bey: Adsız, Tarikat Lideri %0,5 (bölüm 4-25); 60 bey nişanıyla seçilir: Adsız, Tarikat Lideri; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Gizli Gümüş Küpe | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Güç Tılsımı | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Imir Yüzüğü | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; bey: Mana Avcısı %0,5 (bölüm 4-5); 60 bey nişanıyla seçilir: Mana Avcısı; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Işıklı Yaşam Kemeri | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Kekuri Yüzüğü | 1 | özel düşme: Kurtadam %0,3, Kertenkele Yüzbaşı %0,3, Dev Golem %0,3, Ağaç Hayaleti Kralı %0,3; bey: Kurtadam %0,5 (bölüm 1-25); 60 bey nişanıyla seçilir: Kurtadam; Kader Çarkı ve Karaborsa eşsizleri: Sv 25 ve üstü |
| Kokatris Küpesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Mühürlü Oda: Kara Ejder %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Kurukafa Dizisi | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Lillime Küpesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; bey: Liç %0,5 (bölüm 4-15); 60 bey nişanıyla seçilir: Liç; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Lobo Kolyesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Lupus Kolyesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Mühürlü Oda: Mavi Ejder %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Lycaon Kolyesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Minotor Küpesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Mühürlü Oda: Kemik Ejder %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Opal Küpe | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; bey: Kurtadam %0,5 (bölüm 1-25); 60 bey nişanıyla seçilir: Kurtadam; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Platin Küpe | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; bey: Harpi Kraliçesi %0,5 (bölüm 3-20); 60 bey nişanıyla seçilir: Harpi Kraliçesi; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Pontus Kemeri | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Pontus Kolyesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Rahip Kolyesi | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Rahip Küpesi | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; bey: Dev Golem %0,5 (bölüm 2-20); 60 bey nişanıyla seçilir: Dev Golem; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Savaşçı Kolyesi | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Savaşçı Küpesi | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; bey: Kertenkele Yüzbaşı %0,5 (bölüm 2-15); 60 bey nişanıyla seçilir: Kertenkele Yüzbaşı; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Suikastçı Küpesi | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Taurus Kolyesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; bey: Mareşal Marven %0,5 (bölüm 4-20); 60 bey nişanıyla seçilir: Mareşal Marven; Kader Çarkı ve Karaborsa eşsizleri: Sv 60 ve üstü |
| Yaşam Yüzüğü | 1 | özel düşme: Megantereon %0,3, Trol Kralı %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 40 ve üstü |
| Çeviklik Tılsımı | 1 | özel düşme: Sentor Yüzbaşı %0,3, Harpi Kraliçesi %0,3; Kader Çarkı ve Karaborsa eşsizleri: Sv 45 ve üstü |
| Ölü Kral Küpesi | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; bey: Ölüm Şövalyesi %0,5 (bölüm 4-10); 60 bey nişanıyla seçilir: Ölüm Şövalyesi; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| İskelet Kemer | 1 | özel düşme: Mantikor %0,3, Mana Avcısı %0,3, Ölüm Şövalyesi %0,3, Liç %0,3, Mareşal Marven %0,3, Adsız, Tarikat Lideri %0,3; Mühürlü Oda: Altın Ejder %1,5; Kader Çarkı ve Karaborsa eşsizleri: Sv 50 ve üstü |
| Kitin Gölge Eldiven | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Gölge Gövdelik | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Gölge Miğfer | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Gölge Omuzluk | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Gölge Çizme | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Kâhin Başlık | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Kâhin Cübbe | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Kâhin Eldiven | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Kâhin Omuzluk | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Kâhin Çizme | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Otacı Eldiven | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Otacı Gövdelik | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Otacı Miğfer | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Otacı Omuzluk | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Otacı Çizme | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Savaşçı Eldiven | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Savaşçı Gövdelik | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Savaşçı Miğfer | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Savaşçı Omuzluk | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kitin Savaşçı Çizme | 55 | özel düşme: Megantereon %0,2, Trol Kralı %0,2 |
| Kabuk Gölge Eldiven | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Gölge Gövdelik | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Gölge Miğfer | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Gölge Omuzluk | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Gölge Çizme | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Kâhin Başlık | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Kâhin Cübbe | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Kâhin Eldiven | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Kâhin Omuzluk | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Kâhin Çizme | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Otacı Eldiven | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Otacı Gövdelik | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Otacı Miğfer | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Otacı Omuzluk | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Otacı Çizme | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Savaşçı Eldiven | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Savaşçı Gövdelik | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Savaşçı Miğfer | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Savaşçı Omuzluk | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |
| Kabuk Savaşçı Çizme | 65 | özel düşme: Sentor Yüzbaşı %0,1, Harpi Kraliçesi %0,1, Mantikor %0,1, Mana Avcısı %0,1, Ölüm Şövalyesi %0,1, Liç %0,1, Mareşal Marven %0,1, Adsız, Tarikat Lideri %0,1 |

### Eşsiz sayılan, 100 kat nadir 17 silah
| Silah | Sv | Nereden |
|---|---|---|
| Av Bıçağı | 29 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,007258 (yüzbaşı İğneli, bölüm 2-5) |
| Eğri Pala | 20 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,002903 (yüzbaşı İğneli, bölüm 2-5) |
| Mabet Asası | 17 | olağan ganimet: Sv 10-65 yaratıkların hepsi; en yüksek şans %0,002903 (yüzbaşı Hobgoblin, bölüm 1-15) |
| Satır Balta | 20 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,002074 (yüzbaşı İğneli, bölüm 2-5) |
| Bileşik Yay | 10 | olağan ganimet: Sv 10-65 yaratıkların hepsi; en yüksek şans %0,002903 (yüzbaşı Hobgoblin, bölüm 1-15) |
| Boynuz Arbalet | 15 | olağan ganimet: Sv 10-65 yaratıkların hepsi; en yüksek şans %0,002903 (yüzbaşı Hobgoblin, bölüm 1-15) |
| Öz Asası | 21 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,007258 (yüzbaşı İğneli, bölüm 2-5) |
| Boynuz Yay | 15 | olağan ganimet: Sv 10-65 yaratıkların hepsi; en yüksek şans %0,002903 (yüzbaşı Hobgoblin, bölüm 1-15) |
| Güneş Asası | 20 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,001815 (yüzbaşı İğneli, bölüm 2-5) |
| Kor Kertenkele | 35 | olağan ganimet: Sv 30-65 yaratıkların hepsi; en yüksek şans %0,001613 (azılı Çamur Adam, bölüm 2-13 ile 2-15 arası) |
| Derin Yara Balta | 20 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,002074 (yüzbaşı İğneli, bölüm 2-5) |
| Başbuğ Topuzu | 35 | olağan ganimet: Sv 30-65 yaratıkların hepsi; en yüksek şans %0,000968 (azılı Kötü Büyücü, bölüm 4-13 ile 4-15 arası) |
| Yalman Balta | 27 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,002074 (yüzbaşı İğneli, bölüm 2-5) |
| Örs Darbesi | 35 | olağan ganimet: Sv 30-65 yaratıkların hepsi; en yüksek şans %0,000968 (azılı Kötü Büyücü, bölüm 4-13 ile 4-15 arası) |
| Ocak Yaran Gürz | 30 | olağan ganimet: Sv 30-65 yaratıkların hepsi; en yüksek şans %0,000968 (azılı Kötü Büyücü, bölüm 4-13 ile 4-15 arası) |
| Kıymık Hançer | 34 | olağan ganimet: Sv 30-65 yaratıkların hepsi; en yüksek şans %0,001613 (azılı Çamur Adam, bölüm 2-13 ile 2-15 arası) |
| Çelik Arbalet | 25 | olağan ganimet: Sv 20-65 yaratıkların hepsi; en yüksek şans %0,002419 (yüzbaşı İğneli, bölüm 2-5) |

## 12.5 Ganimet havuzu
Seviye bir kademeye denk gelir, kademe de bir eşya listesine. Listedeki her eşyanın payı `veri/ganimet_havuzu.json` içindedir; her kademede paylar toplamı 1'dir. Eşsizler bu havuzda yoktur.

| Kademe | Yaratık Sv | Eşya çeşidi |
|---|---|---|
| 0 | 1-9 | 57 |
| 1 | 10-19 | 61 |
| 2 | 20-29 | 70 |
| 3 | 30-39 | 73 |
| 4 | 40-49 | 74 |
| 5 | 50-59 | 76 |
| 6 | 60-62 | 74 |
| 7 | 63-65 | 67 |

"Rastgele eşya" veren ödüller (çarklar, takvim, Ocak, Kule) de bu havuzu kullanır, ama yaratığın değil **oyuncunun** seviyesine bakar.

## 12.6 Satın alma ve çarklar

### Tüccar
194 sıradan silah, kalkan ve zırhı satar; takı ve eşsiz satmaz. Rafların kuralı `03_ESYALAR.md` 3.12'dedir. Her eşyanın hangi oyuncu seviyesinde rafta olduğu ve fiyatı `veri/dukkanlar.json` içindedir. Aynı maldan günde en çok 3, Kaba Bileği Taşı'ndan 5 (tanesi 1.500 akçe).

### Kader Çarkı
Aynı türden 10 element parçası (kor, ayaz ya da şimşek) harcar. Eşsiz çıkarsa 12.4'teki tabloda "Kader Çarkı ve Karaborsa eşsizleri" yazan listeden, oyuncunun seviyesine açık olanlardan eşit payla seçilir.

| Şans | Ödül |
|---|---|
| %30 | Usta Bileği Taşı |
| %25 | 3 İnce Bileği Taşı |
| %22 | Nadir eşya (oyuncunun kademesindeki havuzdan) |
| %15 | 2 Usta Bileği Taşı |
| %6 | 20 Yakut |
| %2 | Eşsiz eşya |

### Ücretsiz Çark
Günde 1 kez. Çıkan eşya Standart'tır ve takas edilemez.

| Şans | Ödül |
|---|---|
| %30 | 300 Akçe |
| %22 | 2 Kaba Bileği Taşı |
| %18 | 4 Kaba Bileği Taşı |
| %12 | İnce Bileği Taşı |
| %8 | 3 Yakut |
| %6 | Standart eşya (oyuncunun kademesindeki havuzdan) |
| %3 | 3 İnce Bileği Taşı |
| %1 | Usta Bileği Taşı |

### Karaborsa (yakut)
9 raf, 8 saatte bir yenilenir; her raf dönemde bir kez alınır, %5-25 indirimlidir.
- 5 rafta havuzdan Nadir eşya; %30 ihtimalle bir üst kademeden. Mümkünse oyuncunun sınıfına uygun seçilir. İndirimsiz fiyat: 0. kademe 45 · 1. kademe 57 · 2. kademe 69 · 3. kademe 81 · 4. kademe 93 · 5. kademe 105 · 6. kademe 117 · 7. kademe 129.
- 2 rafta eşsiz eşya, oyuncunun seviyesine açık olanlardan. İndirimsiz fiyat: 0. kademe 320 · 1. kademe 350 · 2. kademe 380 · 3. kademe 410 · 4. kademe 440 · 5. kademe 470 · 6. kademe 500 · 7. kademe 530.
- Kalan 2 rafta malzeme: 2 Usta Bileği Taşı 110, 2 Mühür Taşı 90, 5 İnce Bileği Taşı 60, 30 Kaba Bileği Taşı 55.

### Yakut dükkânı (günlük sınırlı)
| Mal | İçinde | Fiyat | En çok |
|---|---|---|---|
| Enerji Erzağı | 60 Enerji | 30 Yakut | 3 |
| Meydan Bileti | 5 Meydan hakkı | 20 Yakut | 2 |
| Usta Bileği Taşı | 1 Usta Bileği Taşı | 60 Yakut | 2 |
| Mühür Taşı | 1 Mühür Taşı | 50 Yakut | 2 |

### Meydan dükkânı, Şan ile (günlük sınırlı)
| Mal | İçinde | Fiyat | En çok |
|---|---|---|---|
| İnce Bileği Taşı | 1 İnce Bileği Taşı | 120 Şan | 3 |
| Usta Bileği Taşı | 1 Usta Bileği Taşı | 400 Şan | 1 |
| 15 Kaba Bileği Taşı | 15 Kaba Bileği Taşı | 90 Şan | 3 |
| Savaşçı Erzağı | 30 Enerji | 80 Şan | 2 |
| Mühür Taşı | 1 Mühür Taşı | 350 Şan | 1 |
| Meydan Bileti | 2 Meydan hakkı | 150 Şan | 1 |

### Klan dükkânı, Oba Nişanı ile (haftalık sınırlı)
| Mal | İçinde | Fiyat | En çok |
|---|---|---|---|
| 3 Kaba Bileği Taşı (klan Sv 1) | 3 Kaba Bileği Taşı | 30 Oba Nişanı | 10 |
| Oba Erzağı (klan Sv 1) | 30 Enerji | 50 Oba Nişanı | 7 |
| İnce Bileği Taşı (klan Sv 3) | 1 İnce Bileği Taşı | 60 Oba Nişanı | 6 |
| Mühür Taşı (klan Sv 7) | 1 Mühür Taşı | 150 Oba Nişanı | 2 |
| Usta Bileği Taşı (klan Sv 9) | 1 Usta Bileği Taşı | 250 Oba Nişanı | 2 |

### Maden takası
Madende biriken cevher akçeye ya da taşa çevrilir: 1 cevher = 3 Akçe, 60 cevher = 1 Kaba Bileği Taşı, 200 cevher = 1 İnce Bileği Taşı. Üretimi `13_OTEKI_BONUSLAR_VE_DENEYIM.md` 13.10'dadır.

### Pazar
- Oyuncular takas edilebilir eşyayı akçeyle satar: aynı anda 8 ilan, 48 saat, ilan ücreti %1, vergi %5 (Elentha %4). İlanın 50.000 akçe üstündeki dilimine %2, 500.000 üstüne %5 ek vergi. Günde 20 işlem, hesap en az 3 günlük olmalı.
- Yapay satıcılar 24 ilan koyar: bakan oyuncunun kademesindeki havuzdan (%30 bir alt kademe), yarı yarıya Standart ve Nadir. Artı: %50 +0, %25 +3, %15 +5, %10 +7 (eşyanın sınırına çekilir). Eşsiz satmazlar.
- Köz ilanları ve köz paketleri: `03_ESYALAR.md` 3.9.

## 12.7 Öteki ödüller
Buradaki ödüller taş, akçe, enerji, yakut, parça ve mühür verir. **Görevler dışında eşya verenler:** çarklar, 7 günlük ve 28 günlük takvim, Yeraltı Ocağı, Kül Kulesi, öğretici.

### Başlangıç
- Savaşçı Kısa Kılıç'ı öğreticide armağan alır. Suikastçı 2 başlangıç hançeriyle, Şifacı topuz ve kalkanla, Büyücü asayla başlar.
- Öğreticideki Dev Solucan savaşı kazanılınca 600 akçe, 3 Kaba Bileği Taşı ve 120 deneyim gelir (bir kez).
- Öğretici bitince kendi sınıfının ilk kademe başlığı (Nadir) ve 30 Yakut, 1.000 Akçe, 40 Enerji, 5 Kaba Bileği Taşı gelir. Karşılama postası: 30 Enerji, 500 Akçe, 2 Kaba Bileği Taşı.

### Günlük görevler
| Görev | Ödül |
|---|---|
| 5 savaş kazan | 25 Enerji |
| Örste 3 deneme yap | 2 Kaba Bileği Taşı |
| 5 eşya parçala ya da sat | 400 Akçe |
| Bir günlük Boss ile savaş | 10 Yakut |
| Meydanda 2 kez dövüş | 40 Şan |
| Maden kazancını topla | 1 İnce Bileği Taşı |
| Kader Çarkı’nı çevir | 200 Akçe |
| Çevrimiçi sandık aç | 1 Kaba Bileği Taşı |
| Bir balık tut | 300 Akçe |
| Keşif ödülü al | 6 Kaba Bileği Taşı |

Günde 7 tanesini bitirene ek olarak: 15 Yakut ve 1 Hızlı Av jetonu (`13_OTEKI_BONUSLAR_VE_DENEYIM.md` 13.11). Günlük hediye ayrıca 200 + 30 x seviye akçe, 20 enerji ve 11 yakuttur.

### Haftalık görevler
| Görev | Ödül |
|---|---|
| 40 savaş kazan | 60 Enerji |
| Örste 20 deneme yap | 3 İnce Bileği Taşı |
| 30 eşya parçala ya da sat | 2.500 Akçe |
| Günlük Boss’larla 7 kez savaş | 35 Yakut |
| Meydanda 12 kez dövüş | 250 Şan |
| Maden kazancını 7 kez topla | 1 Usta Bileği Taşı |
| Günlük bonusu 5 gün al | 1 Usta Bileği Taşı |

Hepsi bitince: 50 Yakut, 1 Mühür Taşı.

### Aylık görevler
| Görev | Ödül |
|---|---|
| 150 savaş kazan | 150 Enerji |
| Örste 80 deneme yap | 3 Usta Bileği Taşı |
| 120 eşya parçala ya da sat | 10.000 Akçe |
| Meydanda 50 kez dövüş | 800 Şan |
| Maden kazancını 25 kez topla | 80 Yakut |
| Günlük bonusu 20 gün al | 2 Usta Bileği Taşı |

Hepsi bitince: 150 Yakut, 2 Mühür Taşı.

### Yeni oyuncu takvimi (7 gün)
| Gün | Ödül |
|---|---|
| 1 | 500 Akçe, 3 Kaba Bileği Taşı |
| 2 | 40 Enerji, 10 Yakut |
| 3 | 800 Akçe, 2 İnce Bileği Taşı |
| 4 | 15 Yakut |
| 5 | 60 Enerji, 1.500 Akçe |
| 6 | 1 Usta Bileği Taşı, 20 Yakut |
| 7 | rastgele Nadir eşya, 50 Yakut, 1 Mühür Taşı |

### Aylık takvim (28 gün)
| Gün | Ödül |
|---|---|
| 1 | 300 Akçe |
| 2 | 20 Enerji |
| 3 | 2 Kaba Bileği Taşı |
| 4 | 5 Yakut |
| 5 | 500 Akçe |
| 6 | 30 Enerji |
| 7 | 15 Yakut, 1 İnce Bileği Taşı |
| 8 | 600 Akçe |
| 9 | 30 Enerji |
| 10 | 1 İnce Bileği Taşı |
| 11 | 8 Yakut |
| 12 | 900 Akçe |
| 13 | 40 Enerji |
| 14 | 25 Yakut |
| 15 | 1.000 Akçe |
| 16 | 40 Enerji |
| 17 | 2 İnce Bileği Taşı |
| 18 | 10 Yakut |
| 19 | 1.400 Akçe |
| 20 | 50 Enerji |
| 21 | 35 Yakut, 1 Usta Bileği Taşı |
| 22 | 1.500 Akçe |
| 23 | 50 Enerji |
| 24 | 1 Usta Bileği Taşı |
| 25 | 15 Yakut |
| 26 | 2.000 Akçe |
| 27 | 60 Enerji |
| 28 | 80 Yakut, rastgele Nadir eşya, 1 Mühür Taşı |

### Oyunda kalma sandıkları (günlük)
| Dakika | Ödül |
|---|---|
| 5 | 300 Akçe, 10 Enerji |
| 10 | 600 Akçe, 15 Enerji |
| 15 | 3 Kaba Bileği Taşı, 900 Akçe |
| 30 | 30 Enerji, 2 İnce Bileği Taşı |
| 60 | 15 Yakut |

### Koleksiyon
Bir kez elde edilen her farklı eşya sayılır. Görev setinden gelen parçalar sayılmaz.

| Koleksiyon | Ödül |
|---|---|
| 10 farklı eşya | 500 Akçe, 2 Kaba Bileği Taşı |
| 20 farklı eşya | 10 Yakut, 2 İnce Bileği Taşı |
| 40 farklı eşya | 20 Yakut, 10 Kaba Bileği Taşı |
| 75 farklı eşya | 30 Yakut |
| 125 farklı eşya | 40 Yakut, 1 Mühür Taşı |
| 190 farklı eşya | 60 Yakut, 1 Usta Bileği Taşı |
| 1 farklı eşsiz eşya | 15 Yakut |
| 5 farklı eşsiz eşya | 30 Yakut |
| 15 farklı eşsiz eşya | 50 Yakut, 1 Usta Bileği Taşı |

### Klan görevleri
| Klan görevi | Süre | Koşul | Ödül |
|---|---|---|---|
| Av Seferi | günlük | 5 Oba Avı saldırısı | 30 Oba Nişanı |
| Savaş Borusu | günlük | 40 kazanılan savaş | 30 Oba Nişanı |
| Ortak Kese | günlük | 20.000 akçe bağış | 20 Oba Nişanı |
| Büyük Av | haftalık | 2.000.000 Oba Avı hasarı | 120 Oba Nişanı, 2 İnce Bileği Taşı |
| Hisar Yolu | haftalık | 6.000 kuşatma puanı | 120 Oba Nişanı |
| Bereketli Hafta | haftalık | 150.000 akçe bağış | 100 Oba Nişanı, 5 Kaba Bileği Taşı |

### Aşamayı ilk kez geçmek
`05_YARATIKLAR_BOLGELER.md`, "Bölüm sonucu" başlığı.

### Yeraltı Ocağı (30. seviye, 60 kat, 8 enerji)
Her kat 1 İnce Bileği Taşı ve 1 rastgele Nadir eşya verir; her 5. katta 5 yakut ve 1 Usta taş eklenir. 50. kattan sonra her kat 1 Usta taş ve sırayla kor, ayaz ya da şimşekten 3 parça daha verir; 60. katta 30 yakut daha gelir. Her kat sezonda bir kez geçilir, sezon başında 1. kattan yeniden başlanır. Bütün katlar `veri/kip_odulleri.json` içindedir; örnekler:

| Kat | Ödül |
|---|---|
| 1 | 1 İnce Bileği Taşı, rastgele Nadir eşya |
| 2 | 1 İnce Bileği Taşı, rastgele Nadir eşya |
| 5 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 1 Usta Bileği Taşı, 5 Yakut |
| 10 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 1 Usta Bileği Taşı, 5 Yakut |
| 25 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 1 Usta Bileği Taşı, 5 Yakut |
| 45 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 1 Usta Bileği Taşı, 5 Yakut |
| 50 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 1 Usta Bileği Taşı, 5 Yakut |
| 51 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 1 Usta Bileği Taşı, 3 Kor Parçası |
| 55 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 2 Usta Bileği Taşı, 5 Yakut, 3 Ayaz Parçası |
| 60 | 1 İnce Bileği Taşı, rastgele Nadir eşya, 2 Usta Bileği Taşı, 35 Yakut, 3 Kor Parçası |

### Kül Kulesi (65. seviye, 8 enerji)
Akçe 2.400 + 180 x kat. Her 10. katta 15 yakut ve 1 rastgele Nadir eşya. Yaratıklarından olağan ganimet de düşer. Örnek katlar:

| Kat | Ödül |
|---|---|
| 1 | 2.580 Akçe, 2 Kaba Bileği Taşı |
| 5 | 3.300 Akçe, 2 Kaba Bileği Taşı |
| 10 | 4.200 Akçe, 3 Kaba Bileği Taşı, 15 Yakut, rastgele Nadir eşya |
| 20 | 6.000 Akçe, 4 Kaba Bileği Taşı, 15 Yakut, rastgele Nadir eşya |
| 50 | 11.400 Akçe, 1 İnce Bileği Taşı, 3 Kaba Bileği Taşı, 15 Yakut, rastgele Nadir eşya |
| 60 | 13.200 Akçe, 2 İnce Bileği Taşı, 15 Yakut, rastgele Nadir eşya |
| 99 | 20.220 Akçe, 2 İnce Bileği Taşı, 3 Kaba Bileği Taşı |
| 100 | 20.400 Akçe, 3 İnce Bileği Taşı, 15 Yakut, rastgele Nadir eşya |
| 120 | 24.000 Akçe, 3 İnce Bileği Taşı, 2 Kaba Bileği Taşı, 15 Yakut, rastgele Nadir eşya |

### Öteki kipler
- **Avcı Seferi** (25. seviye, günde 2, 10 adım): 1-4. adım 1 Kaba, 5-8. adım 1 İnce, 9-10. adım 1 Usta taş. 10. adımdaki Av Kaptanı yenilirse 1 Usta taş daha.
- **Yarık** (35. seviye, günde 3): kazanınca 3 ile 5 arası element parçası (eşit şans), kaybedince geçilen dalga kadar; her parçanın türü rastgele.
- **Mühürlü Oda** (30. seviye): 1 Mühür Taşı harcar. Ganimetin yanında 1 İnce taş.
- **Taş Yemini** (30. seviye, haftada 1): 3.000 + 120 x seviye akçe ve 4 Kaba taş.
- **Meydan** (12. seviye, günde 10): kazanana 30, kaybedene 8 Şan; günün ilk zaferine 5 yakut. **Canlı Meydan** (30. seviye): 45 / 12 Şan.
- **Anıt Savaşı** (20. seviye, günde 5): kazanan 60 x seviye akçe ve 40 Şan, kaybeden 20 x seviye akçe ve 10 Şan; yenilen her rakip için 2 Şan daha.
- **Zafer Anıtı**: kazanan halka 1.200 akçe, 25 enerji ve 24 saat +%5 deneyim, +%5 akçe; kaybedene 500 akçe ve 15 enerji.
- **Akın** (günde 3): puanın yirmide biri kadar Şan; 300 puanda 1 İnce taş. **Sancak** (40. seviye): 10 Şan + alınan nokta başına 20. **Hisar** (40. seviye): geçilen dalga başına 15 Şan. **Oba Avı** savaşı 20, **Dünya Baskını** savaşı 15 Şan verir; ikisinde akçe beye verilen hasara göredir.
- **Günün Üstün Irkı:** o gün Meydan’da en az bir kez dövüşen oyuncuya ertesi gün. Kazanan halk 15 yakut ve 60 Şan, berabere 10 ve 40, öteki halk 5 ve 20.
- **Keşif:** karakter bir süre başka savaşa girmeden bekler, dönüşte akçe ve deneyim alır; günde en çok 8 saat. Eşya ve taş vermez. Kuralı `13_OTEKI_BONUSLAR_VE_DENEYIM.md` 13.12.

Zindan savaşlarına günün eki gelir:

| Zindan eki | Kazanınca ek ödül |
|---|---|
| Demir Deri | +%40 akçe |
| Kızgın Sürü | +%30 deneyim |
| Tez Ayak | 3 Kaba Bileği Taşı |
| Kor Kabuk | 2 Kor Parçası |
| Ayaz Kabuk | 2 Ayaz Parçası |
| Kalkan Duvarı | 1 İnce Bileği Taşı |

### Meydan sezonu
| Lig | En az puan | Ödül |
|---|---|---|
| Bronz | 0 | 30 yakut, 2 element parçası |
| Gümüş | 1050 | 80 yakut, 4 element parçası, 1 Usta taş |
| Altın | 1150 | 150 yakut, 8 element parçası, 2 Usta taş |
| Şampiyon | 1300 | 300 yakut, 14 element parçası, 4 Usta taş |

| Sıra | Ödül |
|---|---|
| ilk 1 | 500 yakut, 20 element parçası |
| ilk 3 | 300 yakut, 14 element parçası |
| ilk 10 | 200 yakut, 10 element parçası |
| ilk 50 | 100 yakut, 6 element parçası |
| ilk 100 | 50 yakut, 3 element parçası |

### Halk sıralaması
| Sıra | Günlük | Haftalık | Aylık |
|---|---|---|---|
| ilk 1 | 20 Yakut, 2 İnce Bileği Taşı | 60 Yakut, 6 İnce Bileği Taşı | 160 Yakut, 16 İnce Bileği Taşı |
| ilk 3 | 10 Yakut, 1 İnce Bileği Taşı | 30 Yakut, 3 İnce Bileği Taşı | 80 Yakut, 8 İnce Bileği Taşı |
| ilk 10 | 3 Kaba Bileği Taşı | 9 Kaba Bileği Taşı | 24 Kaba Bileği Taşı |

### Kristal Nöbeti sandıkları (haftada 1)
| Sandık | Ödül |
|---|---|
| Altın Sandık | 60.000 Akçe, 40 Yakut, 2 Usta Bileği Taşı, 1 Mühür Taşı |
| Mavi Sandık | 30.000 Akçe, 15 Yakut, 3 İnce Bileği Taşı |

### Dünya Baskını
| Topluca verilen hasar | Armağan |
|---|---|
| %33 | 2.500 Akçe, 2 İnce Bileği Taşı |
| %66 | 5.000 Akçe, 3 İnce Bileği Taşı, 1 Mühür Taşı |
| %100 | 8.000 Akçe, 1 Usta Bileği Taşı, 2 Mühür Taşı |

### Oba Avı
Sandıklar klanın avdaki ilerlemesiyle açılır:

| Sandık | Ödül |
|---|---|
| 1 | 3 Kaba Bileği Taşı |
| 2 | 2 İnce Bileği Taşı |
| 3 | 1 Usta Bileği Taşı |
| 4 | 20 Yakut, 1 Mühür Taşı |

Av bitince sıraya göre:

| Sıra | Ödül |
|---|---|
| ilk 1 | 60 Oba Nişanı, 15 Yakut, 2 İnce Bileği Taşı |
| ilk 3 | 40 Oba Nişanı, 8 Yakut, 1 İnce Bileği Taşı |
| ilk 10 | 25 Oba Nişanı, 3 Kaba Bileği Taşı |
| katılan herkes | 10 Oba Nişanı, 1 Kaba Bileği Taşı |

### Balık (günde 30)
| Balık | Gelme ağırlığı | Akçe | Ek ödül |
|---|---|---|---|
| Sıradan | 56 | 6 | - |
| Seçkin | 26 | 18 | - |
| Nadir | 12 | 55 | %8 şansla 2 Kaba Bileği Taşı |
| Destansı | 5 | 160 | %15 şansla 1 Kaba Bileği Taşı |
| Efsane | 1 | 600 | %35 şansla 1 İnce Bileği Taşı |

## 12.8 Hiçbir yerden gelmeyen eşyalar
483 eşyanın 401 tanesinin kaynağı var, **82 tanesinin yok**. Bunların verisi doğrudur ama oyuncu bugün onları elde edemez:
- 78 zayıf boss takısı: nereden düşeceğine kullanıcı henüz karar vermedi (`07_ACIK_SORULAR.md` madde 12).
- 4 eski silah ve kalkan (`s:` ile başlayanlar): satıştan kalkmış bir pakete aitti.

Bunlara **kendiliğinden kaynak koyma**, kullanıcıya sor.

| Eşya | Kimlik |
|---|---|
| Kırık Alev Yüzüğü | `j:flamering:0` |
| Eski Alev Yüzüğü | `j:flamering:1` |
| Onarılmış Alev Yüzüğü | `j:flamering:2` |
| Kırık Imir Yüzüğü | `j:imirring:0` |
| Eski Imir Yüzüğü | `j:imirring:1` |
| Onarılmış Imir Yüzüğü | `j:imirring:2` |
| Kırık Platin Küpe | `j:platear:0` |
| Eski Platin Küpe | `j:platear:1` |
| Onarılmış Platin Küpe | `j:platear:2` |
| Kırık Minotor Küpesi | `j:sirtlankupesi:0` |
| Eski Minotor Küpesi | `j:sirtlankupesi:1` |
| Onarılmış Minotor Küpesi | `j:sirtlankupesi:2` |
| Kırık Elf Metali Küpe | `j:eme:0` |
| Eski Elf Metali Küpe | `j:eme:1` |
| Onarılmış Elf Metali Küpe | `j:eme:2` |
| Kırık Gizli Gümüş Küpe | `j:mezarkupesi:0` |
| Eski Gizli Gümüş Küpe | `j:mezarkupesi:1` |
| Onarılmış Gizli Gümüş Küpe | `j:mezarkupesi:2` |
| Kırık Lillime Küpesi | `j:lillime:0` |
| Eski Lillime Küpesi | `j:lillime:1` |
| Onarılmış Lillime Küpesi | `j:lillime:2` |
| Kırık Opal Küpe | `j:opalear:0` |
| Eski Opal Küpe | `j:opalear:1` |
| Onarılmış Opal Küpe | `j:opalear:2` |
| Kırık Demir Kemer | `j:ironbelt:0` |
| Eski Demir Kemer | `j:ironbelt:1` |
| Onarılmış Demir Kemer | `j:ironbelt:2` |
| Kırık İskelet Kemer | `j:beykemeri:0` |
| Eski İskelet Kemer | `j:beykemeri:1` |
| Onarılmış İskelet Kemer | `j:beykemeri:2` |
| Kırık Adalet Kemeri | `j:judbelt:0` |
| Eski Adalet Kemeri | `j:judbelt:1` |
| Onarılmış Adalet Kemeri | `j:judbelt:2` |
| Kırık Demir Kolye | `j:ironneck:0` |
| Eski Demir Kolye | `j:ironneck:1` |
| Onarılmış Demir Kolye | `j:ironneck:2` |
| Kırık Draki Kolyesi (Güç) | `j:drakistr:0` |
| Eski Draki Kolyesi (Güç) | `j:drakistr:1` |
| Onarılmış Draki Kolyesi (Güç) | `j:drakistr:2` |
| Kırık Draki Kolyesi (Çeviklik) | `j:drakidex:0` |
| Eski Draki Kolyesi (Çeviklik) | `j:drakidex:1` |
| Onarılmış Draki Kolyesi (Çeviklik) | `j:drakidex:2` |
| Kırık Draki Kolyesi (Büyü) | `j:drakimp:0` |
| Eski Draki Kolyesi (Büyü) | `j:drakimp:1` |
| Onarılmış Draki Kolyesi (Büyü) | `j:drakimp:2` |
| Kırık Güç Tılsımı | `j:aos:0` |
| Eski Güç Tılsımı | `j:aos:1` |
| Onarılmış Güç Tılsımı | `j:aos:2` |
| Kırık Taurus Kolyesi | `j:tauruspend:0` |
| Eski Taurus Kolyesi | `j:tauruspend:1` |
| Onarılmış Taurus Kolyesi | `j:tauruspend:2` |
| Kırık Ararat Kolyesi | `j:araratpend:0` |
| Eski Ararat Kolyesi | `j:araratpend:1` |
| Onarılmış Ararat Kolyesi | `j:araratpend:2` |
| Kırık Lobo Kolyesi | `j:lobopend:0` |
| Eski Lobo Kolyesi | `j:lobopend:1` |
| Onarılmış Lobo Kolyesi | `j:lobopend:2` |
| Kırık Lupus Kolyesi | `j:lupuspend:0` |
| Eski Lupus Kolyesi | `j:lupuspend:1` |
| Onarılmış Lupus Kolyesi | `j:lupuspend:2` |
| Kırık Lycaon Kolyesi | `j:lycaonpend:0` |
| Eski Lycaon Kolyesi | `j:lycaonpend:1` |
| Onarılmış Lycaon Kolyesi | `j:lycaonpend:2` |
| Kırık Kekuri Yüzüğü | `j:kekuri:0` |
| Eski Kekuri Yüzüğü | `j:kekuri:1` |
| Onarılmış Kekuri Yüzüğü | `j:kekuri:2` |
| Kırık Suikastçı Küpesi | `j:rogear:0` |
| Eski Suikastçı Küpesi | `j:rogear:1` |
| Onarılmış Suikastçı Küpesi | `j:rogear:2` |
| Kırık Akik Küpe | `j:agate:0` |
| Eski Akik Küpe | `j:agate:1` |
| Onarılmış Akik Küpe | `j:agate:2` |
| Kırık Pontus Kemeri | `j:pontusbelt:0` |
| Eski Pontus Kemeri | `j:pontusbelt:1` |
| Onarılmış Pontus Kemeri | `j:pontusbelt:2` |
| Kırık Pontus Kolyesi | `j:pontuspend:0` |
| Eski Pontus Kolyesi | `j:pontuspend:1` |
| Onarılmış Pontus Kolyesi | `j:pontuspend:2` |
| Kahraman Asası | `s:asa` |
| Kahraman Bıçağı | `s:hancer` |
| Yüzbaşı Muhafız Kalkanı | `s:kalkan` |
| Sert Tırpan | `s:tirpan` |
