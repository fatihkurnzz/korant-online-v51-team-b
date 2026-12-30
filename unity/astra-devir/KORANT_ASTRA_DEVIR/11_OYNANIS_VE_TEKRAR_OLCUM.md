# 11. Oynanmış karakterler ve ölçümün tekrarı (bilgi, uygulama değil)

**Astra için not:** 28-30 Aralık 2026 denemeleri. Yalnız oyunun nasıl davrandığını gösterir. İlk bölüm (“Bölümler seviyeye yayıldı”) bugünkü oyundur. **Ondan sonraki bütün bölümler, bölümler seviyeyle açılmadan önceki oyunu ölçer**; oradaki seviye hızı, setlerin geliş zamanı ve boss yenilgileri artık geçerli değildir. 15 setinin yayılması, 17 silahın nadirleşmesi, Omuz Darbesi, bölümlerin seviyeye yayılması, Ustalık ve dönüş kazancı dışında buradaki sorunların hiçbiri düzeltilmedi ve düzeltme kararı verilmedi. **Kendiliğinden ayar yapma.** Oyunda geçerli değerler `veri/` klasöründeki ve 1-6. bölümlerdeki değerlerdir.

<!--takvim-bas-->
## Bölümler seviyeye yayıldı: önce ve sonra

> 30 Aralık 2026. Üç kullanıcı kararının ölçümü: bölümlerin seviyeyle açılması, 65’ten sonra Ustalık, geri dönene ek deneyim. 24 karakter (8 uzmanlık, üç oyuncu tipi, birer karakter), Premium’suz, evcil hayvansız, günde 8 saat keşif, Sv 50’ye kadar yükseltme yok. Karşılaştırılan “önce” sütunu, aynı uzmanlık ve oyuncu tiplerinin bir önceki testteki karakterleridir.

Tablolarda `önce → sonra` yazar; aksi yazmadıkça 8 karakterin ortalamasıdır.

### Kısaca

- **Hikâye artık ilk günde bitmiyor.** Önce günde 4 kez giren oyuncu 100 bölümü bir iki günde, Sv 35’te bitiriyordu. Şimdi son bölümü Sv 63’te, 18. günde geçiyor.
- **65’e varış neredeyse aynı kaldı.** Gecikme oyuncu tipine göre 0,7 ile 1,2 gün arasında.
- **Bossa çarpma bitti.** Bölüm savaşlarında toplam yenilgi 27’den 0’a indi. Bunun öbür yüzü de var: yapay oyuncu artık hiç yenilmiyor. Bosslar oyuncuya fazla kolay gelirse bu ayrı bir karardır.
- **65’ten sonra her gün ilerleme var.** Çetin ve Yaman bittikten sonra günde 4 kez giren 2,3 Ustalık, günde tek 20 dakika oynayan 1,1–2,0 Ustalık atlıyor.

### Açılma seviyeleri

| Bölge | 1-5 | 6-10 | 11-15 | 16-20 | 21-25 |
|---|---|---|---|---|---|
| Vahran Ovası | 1 | 1 | 1 | 1 | 1 |
| Kül Geçidi | 16 | 19 | 22 | 25 | 28 |
| Kızıl Bahar Meydanı | 35 | 37 | 40 | 43 | 46 |
| Sisli Çukur | 50 | 53 | 56 | 58 | 62 |

Daha geç açılan ikinci bir takvim de günde 4 giriş yapan 8 karakterle denendi: 2. bölge 16/20/24/28/31, 3. bölge 35/38/42/46/50, 4. bölge 55/57/59/61/63.

| Günde 4 giriş | Seçilen takvim | Geç takvim |
|---|---|---|
| 65’e varış | 20,1. gün | 20,6. gün |
| 25 seti tamam | Sv 28 | Sv 31 |
| 45 seti tamam | Sv 46 | Sv 50 |
| Yenilgi | 0 | 0 |

Seçilen takvim setleri kendi seviyelerine daha yakın tamamlatıyor. Ayrıca oyundaki bir görev oyuncuya “Seviyeni 50’ye çıkar; buyruk seni Sisli Çukur’a yollar” diyor.

### Seviye hızı (kaçıncı günde)

| Oyuncu | Sv 30 | Sv 50 | Sv 60 | Sv 65 | 65’e saat |
|---|---|---|---|---|---|
| Günde 4 giriş, süre sınırsız | 1 → 2 | 7 → 8,1 | 14,6 → 16 | 19,4 → 20,1 | 10,9 → 10,2 |
| Günde 2 giriş, 20’şer dakika | 2 → 2 | 7,6 → 9 | 15,1 → 16 | 19,8 → 21 | 9,6 → 9,9 |
| Günde 1 giriş, 20 dakika | 2,5 → 2,2 | 9,8 → 10,4 | 18 → 19 | 23,2 → 24,2 | 7,7 → 8 |

### Hikâye ve zorluk

| Oyuncu | Hikâyenin bittiği gün | Biterken seviye | 65’e kadar yeni bölüm açılan gün | Yeni bölümsüz en uzun ara (gün) | 8 karakterin toplam yenilgisi |
|---|---|---|---|---|---|
| Günde 4 giriş, süre sınırsız | 1,5 → 18 | 35,2 → 62,9 | 2,5 → 11,1 | 18 → 3 | 26 → 0 |
| Günde 2 giriş, 20’şer dakika | 4,2 → 18,9 | 42,6 → 62,9 | 5,2 → 12,2 | 16 → 3 | 0 → 0 |
| Günde 1 giriş, 20 dakika | 6,9 → 21,9 | 44,6 → 62,9 | 7,9 → 13,9 | 17 → 3 | 1 → 0 |

“Yeni bölüm açılan gün”, oyuncunun 65’ten önce sefer yolunda ilerlediği gün sayısıdır.

Bölümün seviyesi, ilk geçildiği anda oyuncudan kaç seviye yukarıdaydı:

| Bölge | Günde 4 giriş, süre sınırsız | Günde 2 giriş, 20’şer dakika | Günde 1 giriş, 20 dakika |
|---|---|---|---|
| 1. bölge | 1,2 → 1,2 | 0,6 → 0,6 | 0,4 → 0,4 |
| 2. bölge | 10,3 → 8,4 | 5,8 → 4,7 | 4,8 → 4,1 |
| 3. bölge | 23,5 → 11,5 | 17,6 → 10,8 | 15,5 → 10,7 |
| 4. bölge | 31 → 7,2 | 23,6 → 6,8 | 21,7 → 7 |

### Görev setleri

| Set | Günde 4 giriş, süre sınırsız | Günde 2 giriş, 20’şer dakika | Günde 1 giriş, 20 dakika |
|---|---|---|---|
| 15 seti son parça | gün 1 → 1, Sv 16 → 16 | gün 2 → 1, Sv 35 → 27,5 | gün 4 → 2,5, Sv 39 → 32,5 |
| 25 seti son parça | gün 1 → 1, Sv 25 → 28 | gün 2 → 2,5, Sv 35 → 33 | gün 6,5 → 3,5, Sv 45 → 34 |
| 45 seti son parça | gün 3 → 6, Sv 41,5 → 46 | gün 4 → 8, Sv 40,5 → 47 | gün 9 → 9, Sv 49,5 → 47 |

45 setinin eldiveni, çizmesi ve omuzluğu Sisli Çukur görevlerinden Kızıl Bahar görevlerine taşındı. Taşınmasaydı bu üç parça Sv 50-53’ten önce gelmezdi. Parça sayısı ve değerleri değişmedi. 25 setinde hiçbir parça taşınmadı; bu yüzden çok oynayanda Sv 25 yerine Sv 28’de tamamlanıyor.

Bu tablo ortalama değil **ortancadır**, çünkü günde 20 dakika oynayanda tek bir yan görev çok geç bitebiliyor: önceki koşuda bir karakter 45 setinin son parçasını 38. günde aldı, iki karakter koşu bittiğinde alamamıştı; yeni koşuda en geç alan 40. günde aldı, eksik kalan yok.

### 65’ten sonra: Ustalık

250.000 deneyim 1 Ustalıktır. İlk düşünülen 200.000’di; ölçümde çok oynayan günde 3 seviye atladığı için artırıldı. Adımın büyüklüğü oynanışı değiştirmez, bu yüzden koşu tekrarlanmadı, kazanılan deneyim yeni adıma bölündü.

| Oyuncu | Çetin ve Yaman sürerken günlük deneyim | İkisi bitince günlük deneyim | İkisi bitince günde Ustalık |
|---|---|---|---|
| Günde 4 giriş, süre sınırsız | 525.889 | 583.168 | 2,3 |
| Günde 2 giriş, 20’şer dakika | 225.676 | 602.211 | 2,4 |

Son gün yarıda kesildiği için sayılmadı.

#### Günde tek 20 dakika oynayan, 65’ten sonra 28 gün

Bir sezonun unvanları 10, 25 ve 45. Ustalıkta gelir. En az oynayan bunlara yetişiyor mu diye bu tipteki 8 karakter 65’ten sonra tam 28 gün daha oynatıldı. Varış sütunları 65’ten kaç gün sonra olduğunu gösterir.

| Uzmanlık | 65 olduğu gün | Çetin ve Yaman kaç günde bitti | 65’ten sonraki 28 günde Ustalık | 10’a varış | 25’e varış | 45’e varış | İkisi bitince günde Ustalık | O hızla 28 günde |
|---|---|---|---|---|---|---|---|---|
| Ağu Ustası | 24 | 9 | 39 | 13. gün | 21. gün | - | 1,8 | 51 |
| Alazcı | 23 | 7 | 44 | 11. gün | 19. gün | - | 1,9 | 54 |
| Boran Bilgesi | 23 | 6 | 44 | 10. gün | 18. gün | - | 1,9 | 52 |
| Büyübozan | 26 | 13 | 23 | 19. gün | - | - | 1,3 | 36 |
| Keskin Nişancı | 22 | 5 | 48 | 9. gün | 16. gün | 27. gün | 2 | 55 |
| Otacı | 27 | 13 | 20 | 19. gün | - | - | 1,1 | 30 |
| Sur Bekçisi | 26 | 10 | 28 | 15. gün | 26. gün | - | 1,4 | 38 |
| Zırh Yaran | 23 | 7 | 45 | 10. gün | 18. gün | 28. gün | 1,9 | 54 |

- **65’ten sonraki ilk 28 gün:** 10. Ustalığa 8’de 8, 25’e 8’de 6, 45’e 8’de 2 karakter yetişti. Bu ayın 5–13 günü Çetin ve Yaman’a gidiyor.
- **Sonraki sezonlar:** aynı hızla tam bir sezonda 8’in 8’i 25’e, 5’i 45’e yetişir. Büyübozan, Otacı ve Sur Bekçisi 30–38’de kalır, çünkü savaşları uzun sürüyor ve 20 dakikaya daha az savaş sığıyor.
- **Günde 4 giriş ya da 2×20 dakika:** günde 2,3–2,4 Ustalıkla 45’e yaklaşık 20 günde varılır.
- Sezon takvimi herkes için aynıdır. Sezonun ortasında 65 olan oyuncunun ilk sezonu kısa kalır; sonraki sezonda herkesle birlikte sıfırdan başlar.

### Ölçülmeyenler

- **Dönüş kazancı bu koşuda çalışmadı:** karakterler her gün girdi. Kural yalnız kod testleriyle denendi.
- Her uzmanlık ve oyuncu tipinden tek karakter var; bir uzmanlığın tek başına sonucu kesin değildir.
- Bölüm savaşları oyunun kendi savaş hesabıyla, seçimleri yapay oyuncu yaparak oynandı. Telefonda denenmedi.
<!--takvim-son-->

<!--omuz-bas-->
## Sur Bekçisi’nin yeni saldırısı: Omuz Darbesi

> 29 Aralık 2026, kullanıcı isteği. Yetenek düzenleme kayıtlarında; aynı gün öteki yetenek düzenlemeleriyle birlikte oyunun koduna işlendi.

**Yetenek:** Siper ağacında 30 puanla açılır. Tek düşmana saldırının 1,8 katı hasar, bekleme 3 tur. **Yalnız canavarlara** ve hikâyenin yönettiği rakiplere (Destan askerleri) işler, gerçek oyuncuya kullanılamaz. Bütün puanını Siper ağacına veren karakterde Sv 24’te açılıyor.

### Güç nasıl seçildi

Yalnız Sur Bekçisi oynatıldı, en az Sv 45’e kadar. Sayılar karakter başına ortalama yenilgidir.

| Güç | Karakter | Sv 20–24 | Sv 25–29 | Sv 30–36 | Sv 37–45 | Sv 20–45 | Sv 45’e varış (ortanca) |
|---|---|---|---|---|---|---|---|
| Yeteneksiz (bugünkü oyun) | 8 | 2,2 | 2,5 | 5,9 | 2,5 | **13,1** | 383 dk |
| × 1,5 | 4 | 2,8 | 4,5 | 2,8 | 1,0 | **11,0** | 355 dk |
| **× 1,8 (seçilen)** | 8 | 1,6 | 3,2 | 3,1 | 0,4 | **8,4** | 341 dk |
| × 2,0 | 8 | 0,8 | 3,1 | 1,8 | 0,1 | **5,8** | 336 dk |
| × 2,2 | 4 | 0,8 | 1,8 | 0,8 | 0,0 | **3,2** | 313 dk |

Kullanıcı “çok güçlü olmasın, PvE başarısını biraz artırsın” dedi; bu yüzden belirgin fark veren en düşük değer, 1,8 seçildi.

### Sv 1’den 65’e

Dört karakter, aynı başlangıçlarla:

|  | Yeteneksiz | Omuz Darbesi ile |
|---|---|---|
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Yenilgi, Sv 20–29 | 4,8 | 5,8 |
| Yenilgi, Sv 30–45 | 9,2 | 4,0 |
| Yenilgi, Sv 46–65 | 0,0 | 0,0 |
| Yenilgi, Sv 20–65 | **14,0** | **9,8** |
| Sv 30’e varış | 1,8 saat | 2,0 saat |
| Sv 45’e varış | 6,5 saat | 5,7 saat |
| Sv 65’e varış | 15,2 saat | 13,4 saat |

- Boss dövüşü 74 tur yerine 51 tur sürüyor (Sv 1’den yaklaşık Sv 51’e kadar).
- **Kazancın hepsi Sv 30–45 arasında.** Sv 20–29’da fark yok (4,8 ve 5,8; şans payı içinde). Sur Bekçisi hâlâ en çok yenilen uzmanlık.
- **Oyuncuya vurmadığı iki yoldan denetlendi.** Elle seçim denendi: rakip gerçek oyuncuyken oyun yeteneği geri çeviriyor (“hedef yok”), canavarda ve hikâye rakibinde kabul ediyor. Üç günlük oynanışta yeteneğin sınıfı olan 4.430 hedefinin hepsi oyunun yönettiği rakipti, gerçek oyuncu sıfır. Şifacı’nın altı canavara özel saldırısı da elle seçimde aynı sonucu verdi.
- Meydan galibiyeti değişmedi (%69 ve %70). 1’e 1 ve 4’e 4 denge ölçümü yeniden yapılmadı.
- Oyunun otomatik düzeni yeteneği yuvaya koyuyor. Sv 46’dan sonra Taş Duruş’un yerini alabiliyor. Oyuncuya karşı savaşta o yuva boşa gider; öteki canavara özel yeteneklerde de böyledir.
- Dört ya da sekiz karakterlik ölçümdür; bir iki yenilgilik farklar şans olabilir. Öteki yedi uzmanlık yeniden oynatılmadı, bu yetenek onları etkilemez.

## Günlük enerji kaç saat oynatıyor

Kullanıcı sordu: Sv 65’e yaklaşık 10 saatte geliniyor, günlük enerji aralıksız kaç saate yetiyor? Yanıt: **oyuncuyu enerji değil, günde 100 sefer hakkı durduruyor.** Sv 65, 19–20 güne yayılan toplam süredir.

Dört karakter her gün hiç ara vermeden oynatıldı (bu ölçümde Omuz Darbesi yoktu). Hepsi, Sv 65’e vardığı son gün dışında, her gün 100 sefer hakkını bitirdi:

| Uzmanlık | İlk gün | Sonraki günler (ortanca, en az–en çok) | Gün |
|---|---|---|---|
| Zırh Yaran | 115 dk | 26 dk (21–37) | 19 |
| Ağu Ustası | 105 dk | 26 dk (24–37) | 19 |
| Alazcı | 100 dk | 23 dk (19–29) | 20 |
| Otacı | 150 dk | 46 dk (34–86) | 19 |

- Geçilmiş kolay bölümler “seri” ile dövüşmeden bitiriliyor; sonraki günler bu yüzden kısa. Hepsi tek tek oynansa kaba hesapla 1–1,5 saat sürer, denenmedi.
- Her seviye atlama 120 enerji verir. Gün sonunda biriken enerji (32 karakterin ortancası): 1. gün 3.962, 7. gün 3.764, 14. gün 1.758, 19. gün 163.
- Olağan bölüm 6 enerji ister, enerji günde 420 dolar. Değerler değiştirilmedi.
<!--omuz-son-->

<!--sonhal-bas-->
## Oyunun son hâli: 15 seti yayıldı, 17 silah nadirleşti

> 29 Aralık 2026. Bu iki karar artık **oyunda**. Akıncı Mızrağı eklenmedi, ilk bölge bosslarına dokunulmadı.

### Kısaca

- **45 silahı artık işe yarıyor.** Takan karakter 28’de 6’dan 20’ye çıktı.
- **17 güçlü silah gerçekten nadir.** Sv 45’te onlardan birini kullanan 32’de 28’den 2’ye indi.
- **15 seti 13. dakika yerine 26. dakikada bitiyor,** Sv 10 yerine Sv 16’da. İlk bölge zorlaşmadı: Sv 1–19’da karakter başına yenilgi 0,1 → 0,0.
- **Tek sorun Sur Bekçisi.** Sv 20–65 arasında karakter başına 7,0 yerine 14,0 kez yeniliyor; artışın hepsi Sv 30–45 arasında. Öteki yedi uzmanlıkta 1,5 → 1,7.
- **Sv 65’e varış neredeyse aynı:** 580 dakika yerine 589 dakika.

### Nasıl ölçüldü

8 uzmanlık, her birinden 4 karakter, Sv 1’den 65’e; toplam 32 karakter, hepsi 65’e vardı. Ölçüm oyunun bugünkü kodundan derlendi, deneme anahtarı yok. “Önce” aynı 32 karakterin bu iki karardan önceki koşusudur. Evcil hayvan yok, Örs düşük riskli kullanılıyor. Yenilgi, karakter başına ortalamadır.

Uzmanlık başına yalnız 4 karakter var; Sur Bekçisi’nin yenilgisi, 45 silahı ve Sv 10 gücü dışındaki farklar şans olabilir. Sv 65’teki güç farkları da böyledir.

### Bütün sınıflar

| Uzmanlık | 45 silahını takan (4’te) | Yenilgi, Sv 1–19 | Yenilgi, Sv 20–65 | Güç, Sv 10 | Güç, Sv 20 | Güç, Sv 40 | Güç, Sv 65 | Sv 20, saat | Sv 40, saat | Sv 65, saat |
|---|---|---|---|---|---|---|---|---|---|---|
| Savaşçı · Sur Bekçisi | takamaz | 0,0 → 0,0 | 7,0 → 14,0 | −%18 | −%6 | −%13 | +%4 | 0,7 → 0,7 | 4,2 → 4,6 | 14,0 → 15,2 |
| Savaşçı · Zırh Yaran | 0 → 3 | 0,0 → 0,0 | 0,2 → 0,0 | −%24 | −%5 | −%12 | +%8 | 0,6 → 0,6 | 2,4 → 2,7 | 8,8 → 9,3 |
| Suikastçı · Ağu Ustası | 3 → 4 | 0,0 → 0,0 | 0,2 → 0,0 | −%18 | −%4 | +%3 | −%2 | 0,5 → 0,5 | 2,5 → 2,6 | 10,0 → 10,2 |
| Suikastçı · Keskin Nişancı | 0 → 2 | 0,0 → 0,0 | 1,8 → 1,2 | −%26 | −%4 | −%9 | −%13 | 0,5 → 0,5 | 2,2 → 2,2 | 8,1 → 8,1 |
| Şifacı · Otacı | 2 → 1 | 0,0 → 0,0 | 6,0 → 8,2 | −%24 | −%2 | −%1 | −%8 | 0,7 → 0,7 | 4,3 → 4,4 | 15,6 → 15,2 |
| Şifacı · Büyübozan | 1 → 2 | 0,5 → 0,2 | 1,8 → 2,0 | −%3 | +%2 | −%3 | +%2 | 0,8 → 0,7 | 3,3 → 3,3 | 13,7 → 13,1 |
| Büyücü · Alazcı | 0 → 4 | 0,0 → 0,0 | 0,0 → 0,2 | −%26 | −%4 | −%20 | −%6 | 0,5 → 0,5 | 2,3 → 2,4 | 8,5 → 8,7 |
| Büyücü · Boran Bilgesi | 0 → 4 | 0,0 → 0,0 | 0,8 → 0,0 | −%21 | %0 | −%10 | −%7 | 0,5 → 0,5 | 2,7 → 2,7 | 9,6 → 9,3 |

Ortalama güç farkı: Sv 10 −%20, Sv 15 −%6, Sv 20 −%3, Sv 30 −%3, Sv 40 −%8, Sv 50 −%1, Sv 65 −%3.

### 45 silahı ve 17 silah

|  | 45 silahını takan | Silah geldiği an kazancı (ortanca) | Ne zamana kadar elde | Sv 45’te 17 silahtan birini kullanan |
|---|---|---|---|---|
| Önce | 6/28 | −%4,2 | Sv 42 | 28/32 |
| Şimdi | 20/28 | %1,1 | Sv 45 | 2/32 |

### 15 setinin parçaları hangi seviyede geliyor

| 15 setinin parçası | Önce | Şimdi |
|---|---|---|
| 1. yüzük | Sv 3 | Sv 3 |
| 2. yüzük | Sv 6 | Sv 12 |
| Kemer | Sv 6 | Sv 6 |
| 1. küpe | Sv 3 | Sv 6 |
| 2. küpe | Sv 6 | Sv 12 |
| Kolye | Sv 6 | Sv 10 |
| Çizme | Sv 10 | Sv 3 |
| Eldiven | Sv 10 | Sv 6 |
| Miğfer | Sv 10 | Sv 6 |
| Dizlik | Sv 10 | Sv 10 |
| Silah | Sv 10 | Sv 10 |
| Göğüslük | Sv 10 | Sv 16 |

### Sınıf sınıf

#### Savaşçı · Sur Bekçisi

**Tek kaybeden.** Sv 30–45 arasında 4 karakter önce toplam 9 kez yeniliyordu, şimdi 37 kez. Sv 20–29 arası aynı, Sv 46’dan sonra hiç yenilmiyor. Dördü de Sv 30’da Süvari Kılıcı’nda kalıyor; önceden ikisi Satır Balta kullanıyordu.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | takamaz (kalkanlı) | takamaz (kalkanlı) |
| 15 setinin son parçası | 14. dakika, Sv 10 | 32. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %86 | %84 |
| Yenilgi, Sv 20–65 | 7,0 | 14,0 |
| En çok yenildiği yer, Sv 20+ | 2-25, 3-15, 3-25 | 3-25, 2-25, 4-20 |
| Sv 20 / 40 / 65’e varış, dakika | 41 / 249 / 841 | 43 / 278 / 912 |
| Sv 30’da eldeki silah | Satır Balta (2), Süvari Kılıcı, Derin Yara Balta | Süvari Kılıcı (4) |
| Sv 40’ta eldeki silah | Satır Balta (2), Sancak Palası, Eğri Pala | Çift Yüz Balta (2), Kanatlı Mızrak, Vahran Mızrağı |
| Sv 50’de eldeki silah | Partizan Mızrak (3), Başbuğ Topuzu | Partizan Mızrak (4) |

Güç farkı: Sv 10 −%18, Sv 15 −%6, Sv 20 −%6, Sv 30 −%6, Sv 40 −%13, Sv 50 +%1, Sv 65 +%4.

#### Savaşçı · Zırh Yaran

45 silahını dört karakterden üçü takıyor, önceden hiçbiri takmıyordu. Hiç yenilmiyor.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 3/4, Sv 47’ye kadar |
| 15 setinin son parçası | 13. dakika, Sv 10 | 27. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %89 | %90 |
| Yenilgi, Sv 20–65 | 0,2 | 0,0 |
| En çok yenildiği yer, Sv 20+ | 3-25 | yok |
| Sv 20 / 40 / 65’e varış, dakika | 33 / 143 / 531 | 35 / 161 / 558 |
| Sv 30’da eldeki silah | Süvari Kılıcı (2), Satır Balta, Eğri Pala | Süvari Kılıcı (4) |
| Sv 40’ta eldeki silah | Ocak Yaran Gürz (2), Yalman Balta, Örs Darbesi | Kemik Satırı (3), Yalman Balta |
| Sv 50’de eldeki silah | Ocak Yaran Gürz (3), Yalman Balta | Partizan Mızrak (3), Yalman Balta |

Güç farkı: Sv 10 −%24, Sv 15 −%9, Sv 20 −%5, Sv 30 −%8, Sv 40 −%12, Sv 50 +%9, Sv 65 +%8.

#### Suikastçı · Ağu Ustası

Dördü de 45 silahını takıyor. Hiç yenilmiyor.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | 3/4, Sv 45’e kadar | 4/4, Sv 43’e kadar |
| 15 setinin son parçası | 12. dakika, Sv 10 | 24. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %86 | %88 |
| Yenilgi, Sv 20–65 | 0,2 | 0,0 |
| En çok yenildiği yer, Sv 20+ | 4-20 | yok |
| Sv 20 / 40 / 65’e varış, dakika | 32 / 151 / 599 | 32 / 156 / 610 |
| Sv 30’da eldeki silah | İnce Hançer (2), Gölge Hançeri (2) | İnce Hançer (2), Kemik Saplı Hançer, Gölge Hançeri |
| Sv 40’ta eldeki silah | Sürgün Hançeri (3), Av Bıçağı | Sürgün Hançeri (3), Kemik Saplı Hançer |
| Sv 50’de eldeki silah | Serap Hançeri (2), Eğri Hançer (2) | Eğri Hançer (3), Serap Hançeri |

Güç farkı: Sv 10 −%18, Sv 15 −%7, Sv 20 −%4, Sv 30 +%1, Sv 40 +%3, Sv 50 +%11, Sv 65 −%2.

#### Suikastçı · Keskin Nişancı

İkisi 45 yayını takıyor, Sv 42 civarında daha iyisini buluyor. Yenilgisi artmadı.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 2/4, Sv 42’ye kadar |
| 15 setinin son parçası | 12. dakika, Sv 10 | 24. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %82 | %68 |
| Yenilgi, Sv 20–65 | 1,8 | 1,2 |
| En çok yenildiği yer, Sv 20+ | 3-25, 4-15 | 3-25, 3-20, 4-15 |
| Sv 20 / 40 / 65’e varış, dakika | 30 / 130 / 483 | 31 / 132 / 485 |
| Sv 30’da eldeki silah | Arbalet (3), Nişancı Arbaleti | Arbalet (4) |
| Sv 40’ta eldeki silah | Boynuz Yay (3), Bileşik Yay | Avcı Yayı (2), Çelik Yay, Arbalet |
| Sv 50’de eldeki silah | Boynuz Yay (3), Kabuk Yayı | Çelik Yay (2), Avcı Yayı, Tolun Yayı |

Güç farkı: Sv 10 −%26, Sv 15 −%12, Sv 20 −%4, Sv 30 +%4, Sv 40 −%9, Sv 50 −%11, Sv 65 −%13.

#### Şifacı · Otacı

45 silahını yalnız biri takıyor. Yenilgisi 6,0’dan 8,2’ye çıktı; artışın çoğu tek karakterden geliyor, şans olabilir.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | 2/4, Sv 42’ye kadar | 1/4, Sv 55’e kadar |
| 15 setinin son parçası | 15. dakika, Sv 10 | 31. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %96 | %88 |
| Yenilgi, Sv 20–65 | 6,0 | 8,2 |
| En çok yenildiği yer, Sv 20+ | 2-20, 3-25, 4-20 | 2-20, 3-25, 3-20 |
| Sv 20 / 40 / 65’e varış, dakika | 41 / 258 / 934 | 43 / 264 / 911 |
| Sv 30’da eldeki silah | Mabet Asası, Dikenli Gürz, Hacı Asası, Güneş Asası | Hacı Asası (3), Dikenli Gürz |
| Sv 40’ta eldeki silah | Güneş Asası (2), Mabet Asası, Kemik Ezen Topuz | Gök Kurt Çekici, Dikenli Gürz, Hacı Asası, Kemik Ezen Topuz |
| Sv 50’de eldeki silah | Güneş Asası (2), Mabet Asası, Kam Tokmağı | Kemik Ezen Topuz (2), Gök Kurt Çekici, Tapınak Tokmağı |

Güç farkı: Sv 10 −%24, Sv 15 −%7, Sv 20 −%2, Sv 30 −%8, Sv 40 −%1, Sv 50 +%3, Sv 65 −%8.

#### Şifacı · Büyübozan

İkisi 45 silahını takıyor. Yenilgisi aynı.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | 1/4, Sv 42’ye kadar | 2/4, Sv 46’ya kadar |
| 15 setinin son parçası | 24. dakika, Sv 12 | 31. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,5 | 0,2 |
| Kurtadam’ı ilk denemede yenen | 3/4 | 4/4 |
| Kurtadam’da kalan can | %62 | %76 |
| Yenilgi, Sv 20–65 | 1,8 | 2,0 |
| En çok yenildiği yer, Sv 20+ | 3-25, 4-15, 4-20 | 3-25, 2-25, 2-20 |
| Sv 20 / 40 / 65’e varış, dakika | 48 / 199 / 825 | 41 / 198 / 783 |
| Sv 30’da eldeki silah | Dikenli Gürz (2), Hacı Asası, Güneş Asası | Dikenli Gürz (2), Ağaç Tokmak, Hacı Asası |
| Sv 40’ta eldeki silah | Mabet Asası (3), Kemik Ezen Topuz | Kemik Ezen Topuz (2), Dikenli Gürz, Hacı Asası |
| Sv 50’de eldeki silah | Mabet Asası (3), Güneş Asası | Dikenli Gürz, Kemik Ezen Topuz, Kam Tokmağı, Tapınak Tokmağı |

Güç farkı: Sv 10 −%3, Sv 15 +%7, Sv 20 +%2, Sv 30 −%5, Sv 40 −%3, Sv 50 +%1, Sv 65 +%2.

#### Büyücü · Alazcı

Dördü de Vaha Asası’nı takıyor. Sv 40’ta %20 daha zayıf, yine de yalnız bir kez yenildi.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 4/4, Sv 46’ya kadar |
| 15 setinin son parçası | 13. dakika, Sv 10 | 25. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %95 | %93 |
| Yenilgi, Sv 20–65 | 0,0 | 0,2 |
| En çok yenildiği yer, Sv 20+ | yok | 4-18 |
| Sv 20 / 40 / 65’e varış, dakika | 31 / 136 / 510 | 32 / 141 / 520 |
| Sv 30’da eldeki silah | Öz Asası (2), Simya Asası, Meşe Asa | Büyücü Asası (3), Simya Asası |
| Sv 40’ta eldeki silah | Öz Asası (2), Kor Kertenkele (2) | Vaha Asası (2), Kor Asası, Kızıl Ocak Asası |
| Sv 50’de eldeki silah | Öz Asası (2), Kor Kertenkele (2) | İksir Rün Asası (2), Kor Kertenkele, Vaha Asası |

Güç farkı: Sv 10 −%26, Sv 15 −%9, Sv 20 −%4, Sv 30 −%2, Sv 40 −%20, Sv 50 −%15, Sv 65 −%6.

#### Büyücü · Boran Bilgesi

Dördü de Vaha Asası’nı takıyor. Hiç yenilmiyor.

|  | Önce | Şimdi |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 4/4, Sv 46’ya kadar |
| 15 setinin son parçası | 13. dakika, Sv 10 | 24. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %86 | %84 |
| Yenilgi, Sv 20–65 | 0,8 | 0,0 |
| En çok yenildiği yer, Sv 20+ | 3-25 | yok |
| Sv 20 / 40 / 65’e varış, dakika | 31 / 163 / 575 | 32 / 161 / 560 |
| Sv 30’da eldeki silah | Simya Asası (2), Öz Asası, Büyücü Asası | Meşe Asa (2), Büyücü Asası, Simya Asası |
| Sv 40’ta eldeki silah | Kor Kertenkele (3), Öz Asası | Vaha Asası (4) |
| Sv 50’de eldeki silah | Kor Kertenkele (3), Öz Asası | İksir Rün Asası (3), Vaha Asası |

Güç farkı: Sv 10 −%21, Sv 15 −%5, Sv 20 %0, Sv 30 %0, Sv 40 −%10, Sv 50 −%3, Sv 65 −%7.

### Açık kalan

Sur Bekçisi Sv 30–45 arasında zorlanıyor. Araya mızrak ya da kalkan eklemek denendi; mızrağı kullanıcı istemedi, kalkan yetmedi. Sonra canavara özel bir saldırı eklendi; sonucu yukarıda, “Omuz Darbesi” bölümünde.
<!--sonhal-son-->

<!--oneriler-bas-->
## Üç önerinin denemesi: sınıf sınıf sonuçlar

> 28 Aralık denemesi, test kopyasında yapıldı. Kullanıcı 29 Aralık’ta karar verdi: 15 seti yayıldı ve 17 silah 100 kat nadir oldu, ikisi de oyunda. Boss güçlendirmesi uygulanmadı. Buradaki “Bugün”, bu kararlardan önceki oyundur; geçerli sonuçlar yukarıdaki “Oyunun son hâli” bölümündedir.

### Kısaca

- **17 güçlü silah nadirleşince 45 silahı takılıyor, ama kazancı küçük.** Takan karakter sayısı 28’de 6’dan 21’e çıkıyor. Silah geldiği an ortalama yalnız %1,5 güç katıyor ve Sv 46–47’de bırakılıyor.
- **Bunun bedeli var.** Karakterler Sv 40–45’te %4–5 daha zayıf, Sur Bekçisi’nin yenilgisi de iki katına çıkıyor.
- **15 setini yaymak bugünkü bosslarla sorunsuz.** Set 13. dakika yerine 26–28. dakikada bitiyor. Oyuncu Sv 10’da %20 daha zayıf, Sv 20’de fark kapanmış oluyor.
- **Boss güçlendirmesi yalnız üç uzmanlığı zorluyor:** Keskin Nişancı, Otacı ve Büyübozan. Öteki beşi ilk bölgede hâlâ hiç yenilmiyor.
- Sv 65’e varış süresi değişmiyor: 580 dakika yerine 578 dakika.

### Ne denendi

8 uzmanlık, her birinden 4 karakter, 1’den 65’e. “Bugün” ile “üç öneriyle” aynı 32 karakterin iki koşusu. Evcil hayvan yok, Örs düşük riskli kullanılıyor. Birlikte denenen ayar:

- 17 silah bugünkünün yüzde biri kadar düşüyor.
- 15 seti Sv 10 yerine Sv 16’da tamamlanıyor.
- İlk bölgenin dört kaptanı 2,25 kat, Kurtadam 1,5 kat güçlü (can, saldırı ve büyü).

17 silahın oranını ve boss çarpanlarını bu karakterlerin önceki sonuçlarına bakarak seçtim. Yeni karakterlerle ayrıca doğrulanmadı.

Yenilgi sayıları karakter başına ortalama. “Kurtadam’da kalan can” ilk denemenin sonundaki candır, yenilgi 0 sayılır. Uzmanlık başına yalnız 4 karakter var; Sur Bekçisi’nin yenilgisi, 45 silahını takanlar ve Sv 10 gücü dışındaki küçük farklar şans olabilir.

### Bütün sınıflar tek tabloda

Oklar bugünden üç öneriye.

| Uzmanlık | 45 silahını takan (4 karakterde) | Yenilgi, Sv 1–19 | Yenilgi, Sv 20–65 | Kurtadam ilk deneme | Güç, Sv 10 | Güç, Sv 40 | Sv 65, dakika |
|---|---|---|---|---|---|---|---|
| Sur Bekçisi | takamaz | 0,0 → 0,0 | 7,0 → 14,5 | 4/4 → 4/4 | −%18 | −%15 | 841 → 892 |
| Zırh Yaran | 0 → 4 | 0,0 → 0,0 | 0,2 → 0,0 | 4/4 → 4/4 | −%22 | −%12 | 531 → 553 |
| Ağu Ustası | 3 → 4 | 0,0 → 0,0 | 0,2 → 0,5 | 4/4 → 4/4 | −%22 | +%4 | 599 → 612 |
| Keskin Nişancı | 0 → 3 | 0,0 → 1,2 | 1,8 → 1,0 | 4/4 → 3/4 | −%23 | −%5 | 483 → 493 |
| Otacı | 2 → 0 | 0,0 → 1,5 | 6,0 → 3,8 | 4/4 → 4/4 | −%29 | +%2 | 934 → 912 |
| Büyübozan | 1 → 3 | 0,5 → 2,0 | 1,8 → 2,8 | 3/4 → 1/4 | −%17 | −%1 | 825 → 802 |
| Alazcı | 0 → 3 | 0,0 → 0,0 | 0,0 → 0,0 | 4/4 → 4/4 | −%29 | −%7 | 510 → 533 |
| Boran Bilgesi | 0 → 4 | 0,0 → 0,0 | 0,8 → 1,8 | 4/4 → 4/4 | −%24 | −%6 | 575 → 564 |

### Savaşçı: Sur Bekçisi

**Tek kaybeden.** İlk bölgede sorunsuz, ama Sv 30–47 arasında dört karakterin üçü bugün o 17 silahtan birini kullanıyor. Onlar nadirleşince yenilgisi iki katına çıkıyor; 17 silahın azaldığı dört denemenin hepsinde ortalama yenilgi 12’nin üstüne çıktı. Ona kalkanlı bir 45 silahı vermek de denendi (kullanıcının “öteki setlerde iki el” kararının dışında, yalnız ölçmek için): takıyor ve Sv 47’ye kadar kullanıyor, ama yenilgi azalmıyor (kalkanlı silahla 15,0, onsuz 12,8).

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | takamaz (kalkanlı) | takamaz (kalkanlı) |
| 15 setinin son parçası | 14. dakika, Sv 10 | 32. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %86 | %37 |
| Yenilgi, Sv 20–65 | 7,0 | 14,5 |
| En çok yenildiği yer, Sv 20+ | 2-25, 3-15, 3-25 | 3-25, 4-20, 3-20 |
| Sv 20 / 40 / 65’e varış, dakika | 41 / 249 / 841 | 44 / 286 / 892 |
| Sv 30’da eldeki silah | Satır Balta (2), Süvari Kılıcı, Derin Yara Balta | Süvari Kılıcı (4) |
| Sv 40’ta eldeki silah | Satır Balta (2), Sancak Palası, Eğri Pala | Kanatlı Mızrak (2), Dilimli Topuz, Çift Yüz Balta |
| Sv 50’de eldeki silah | Partizan Mızrak (3), Başbuğ Topuzu | Partizan Mızrak (3), Vahran Mızrağı |

Güç farkı: Sv 10 −%18, Sv 15 −%5, Sv 20 −%1, Sv 30 −%2, Sv 40 −%15, Sv 50 %0, Sv 65 −%2.

### Savaşçı: Zırh Yaran

**En çok kazananlardan.** 45 silahı bugün geldiğinde elindekinden zayıf, üç öneriyle dördü de takıyor. İlk bölge ona hâlâ kolay, hiç yenilmiyor.

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 4/4, Sv 47’ye kadar |
| 15 setinin son parçası | 13. dakika, Sv 10 | 29. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %89 | %69 |
| Yenilgi, Sv 20–65 | 0,2 | 0,0 |
| En çok yenildiği yer, Sv 20+ | 3-25 | yok |
| Sv 20 / 40 / 65’e varış, dakika | 33 / 143 / 531 | 37 / 161 / 553 |
| Sv 30’da eldeki silah | Süvari Kılıcı (2), Satır Balta, Eğri Pala | Süvari Kılıcı (4) |
| Sv 40’ta eldeki silah | Ocak Yaran Gürz (2), Yalman Balta, Örs Darbesi | Kemik Satırı (4) |
| Sv 50’de eldeki silah | Ocak Yaran Gürz (3), Yalman Balta | Partizan Mızrak (4) |

Güç farkı: Sv 10 −%22, Sv 15 −%8, Sv 20 −%4, Sv 30 −%6, Sv 40 −%12, Sv 50 +%1, Sv 65 −%1.

### Suikastçı: Ağu Ustası

45 silahı zaten işine yarıyordu, şimdi dördü de takıyor. Kaptanları yenilmeden geçiyor, ama Kurtadam artık canının çoğunu alıyor.

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | 3/4, Sv 45’e kadar | 4/4, Sv 45’e kadar |
| 15 setinin son parçası | 12. dakika, Sv 10 | 25. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %86 | %38 |
| Yenilgi, Sv 20–65 | 0,2 | 0,5 |
| En çok yenildiği yer, Sv 20+ | 4-20 | 3-22, 3-25 |
| Sv 20 / 40 / 65’e varış, dakika | 32 / 151 / 599 | 32 / 156 / 612 |
| Sv 30’da eldeki silah | İnce Hançer (2), Gölge Hançeri (2) | İnce Hançer (3), Gölge Hançeri |
| Sv 40’ta eldeki silah | Sürgün Hançeri (3), Av Bıçağı | Sürgün Hançeri (3), Av Bıçağı |
| Sv 50’de eldeki silah | Serap Hançeri (2), Eğri Hançer (2) | Eğri Hançer (3), Ayaz Siperi |

Güç farkı: Sv 10 −%22, Sv 15 −%9, Sv 20 −%4, Sv 30 −%2, Sv 40 +%4, Sv 50 +%7, Sv 65 −%1.

### Suikastçı: Keskin Nişancı

Üç karakter 45 yayını takıyor, ama Sv 40’lık Çelik Yay kısa sürede yerini alıyor. İlk bölge artık onu gerçekten zorluyor; takıldığı yer Hobgoblin (1-15).

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 3/4, Sv 45’e kadar |
| 15 setinin son parçası | 12. dakika, Sv 10 | 26. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 1,2 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 3/4 |
| Kurtadam’da kalan can | %82 | %12 |
| Yenilgi, Sv 20–65 | 1,8 | 1,0 |
| En çok yenildiği yer, Sv 20+ | 3-25, 4-15 | 3-25, 3-20, 4-20 |
| Sv 20 / 40 / 65’e varış, dakika | 30 / 130 / 483 | 33 / 138 / 493 |
| Sv 30’da eldeki silah | Arbalet (3), Nişancı Arbaleti | Arbalet (3), Boynuz Yay |
| Sv 40’ta eldeki silah | Boynuz Yay (3), Bileşik Yay | Avcı Yayı (2), Çelik Yay, Boynuz Yay |
| Sv 50’de eldeki silah | Boynuz Yay (3), Kabuk Yayı | Çelik Yay (3), Boynuz Yay |

Güç farkı: Sv 10 −%23, Sv 15 −%12, Sv 20 −%1, Sv 30 +%6, Sv 40 −%5, Sv 50 %0, Sv 65 %0.

### Şifacı: Otacı

45 silahını takan 2’den 0’a indi. Bu fark şans olabilir: silahlar tek başına nadirleştiğinde 1–2 karakter takmıştı. Karakterlerin çoğu 25 setinin Hacı Asası’nda ya da 15 setinin Dikenli Gürz’ünde kalıyor. Sv 65’teki güç düşüşü de aynı şekilde kesin değil. İlk bölgede en çok Kapkaççı’da (1-10) yeniliyor.

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | 2/4, Sv 42’ye kadar | 0/4, elindeki daha iyi |
| 15 setinin son parçası | 15. dakika, Sv 10 | 38. dakika, Sv 17 |
| Yenilgi, Sv 1–19 | 0,0 | 1,5 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %96 | %32 |
| Yenilgi, Sv 20–65 | 6,0 | 3,8 |
| En çok yenildiği yer, Sv 20+ | 2-20, 3-25, 4-20 | 2-20, 3-20, 3-25 |
| Sv 20 / 40 / 65’e varış, dakika | 41 / 258 / 934 | 48 / 250 / 912 |
| Sv 30’da eldeki silah | Mabet Asası, Dikenli Gürz, Hacı Asası, Güneş Asası | Hacı Asası (3), Dikenli Gürz |
| Sv 40’ta eldeki silah | Güneş Asası (2), Mabet Asası, Kemik Ezen Topuz | Hacı Asası (2), Dikenli Gürz, Demir Yıldız |
| Sv 50’de eldeki silah | Güneş Asası (2), Mabet Asası, Kam Tokmağı | Hacı Asası (2), Dikenli Gürz, Demir Yıldız |

Güç farkı: Sv 10 −%29, Sv 15 −%5, Sv 20 %0, Sv 30 −%3, Sv 40 +%2, Sv 50 −%6, Sv 65 −%11.

### Şifacı: Büyübozan

45 silahını en uzun kullanan, Sv 55’e kadar. **İlk bölgede en çok zorlanan da o:** Kurtadam’ı dört karakterden yalnız biri ilk denemede yendi.

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | 1/4, Sv 42’ye kadar | 3/4, Sv 55’e kadar |
| 15 setinin son parçası | 24. dakika, Sv 12 | 36. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,5 | 2,0 |
| Kurtadam’ı ilk denemede yenen | 3/4 | 1/4 |
| Kurtadam’da kalan can | %62 | %5 |
| Yenilgi, Sv 20–65 | 1,8 | 2,8 |
| En çok yenildiği yer, Sv 20+ | 3-25, 4-15, 4-20 | 2-25, 3-10, 3-15 |
| Sv 20 / 40 / 65’e varış, dakika | 48 / 199 / 825 | 46 / 204 / 802 |
| Sv 30’da eldeki silah | Dikenli Gürz (2), Hacı Asası, Güneş Asası | Dikenli Gürz (2), Hacı Asası (2) |
| Sv 40’ta eldeki silah | Mabet Asası (3), Kemik Ezen Topuz | Kemik Ezen Topuz (2), Dikenli Gürz, Hacı Asası |
| Sv 50’de eldeki silah | Mabet Asası (3), Güneş Asası | Kemik Ezen Topuz (3), Gök Kurt Çekici |

Güç farkı: Sv 10 −%17, Sv 15 +%8, Sv 20 +%3, Sv 30 +%1, Sv 40 −%1, Sv 50 +%1, Sv 65 −%2.

### Büyücü: Alazcı

Hiç yenilmiyor, ne bugün ne üç öneriyle. Vaha Asası Sv 40’ta takılıyor, Sv 47’de yerini İksir Rün Asası alıyor. İlk bölge ona hâlâ çok kolay.

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 3/4, Sv 47’ye kadar |
| 15 setinin son parçası | 13. dakika, Sv 10 | 26. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %95 | %67 |
| Yenilgi, Sv 20–65 | 0,0 | 0,0 |
| En çok yenildiği yer, Sv 20+ | yok | yok |
| Sv 20 / 40 / 65’e varış, dakika | 31 / 136 / 510 | 34 / 145 / 533 |
| Sv 30’da eldeki silah | Öz Asası (2), Simya Asası, Meşe Asa | Simya Asası (3), Büyücü Asası |
| Sv 40’ta eldeki silah | Öz Asası (2), Kor Kertenkele (2) | Vaha Asası (3), Kızıl Ocak Asası |
| Sv 50’de eldeki silah | Öz Asası (2), Kor Kertenkele (2) | İksir Rün Asası (4) |

Güç farkı: Sv 10 −%29, Sv 15 −%9, Sv 20 −%7, Sv 30 −%2, Sv 40 −%7, Sv 50 −%8, Sv 65 −%2.

### Büyücü: Boran Bilgesi

**En çok kazananlardan.** Dördü de Vaha Asası’nı takıyor. Kurtadam ona hâlâ kolay.

|  | Bugün | Üç öneriyle |
|---|---|---|
| 45 silahını takan | 0/4, elindeki daha iyi | 4/4, Sv 45’e kadar |
| 15 setinin son parçası | 13. dakika, Sv 10 | 26. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,0 | 0,0 |
| Kurtadam’ı ilk denemede yenen | 4/4 | 4/4 |
| Kurtadam’da kalan can | %86 | %77 |
| Yenilgi, Sv 20–65 | 0,8 | 1,8 |
| En çok yenildiği yer, Sv 20+ | 3-25 | 3-25, 4-19 |
| Sv 20 / 40 / 65’e varış, dakika | 31 / 163 / 575 | 34 / 158 / 564 |
| Sv 30’da eldeki silah | Simya Asası (2), Öz Asası, Büyücü Asası | Büyücü Asası (2), Meşe Asa, Simya Asası |
| Sv 40’ta eldeki silah | Kor Kertenkele (3), Öz Asası | Vaha Asası (4) |
| Sv 50’de eldeki silah | Kor Kertenkele (3), Öz Asası | İksir Rün Asası (4) |

Güç farkı: Sv 10 −%24, Sv 15 −%3, Sv 20 −%1, Sv 30 −%2, Sv 40 −%6, Sv 50 +%7, Sv 65 −%1.

### 1. öneri: 17 silah ne kadar nadir olmalı

| 17 silah | 45 silahını takan | Geldiği an kazancı (ortanca) | Ne zamana kadar elde | Sur Bekçisi yenilgisi, Sv 20–65 | Öteki 7 uzmanlık, ortalama | Sv 45’te hâlâ 17’den birini kullanan |
|---|---|---|---|---|---|---|
| Bugün | 6/28 | −%4,2 | Sv 42 | 7,0 | 1,5 | 28/32 |
| 10 kat az düşerse | 15/28 | %0,3 | Sv 43 | 13,2 | 1,0 | 15/32 |
| 100 kat az, üç öneri birlikte | 21/28 | %1,5 | Sv 46 | 14,5 | 1,4 | 2/32 |
| Hiç düşmezse | 19/28 | %0,8 | Sv 47 | 12,8 | 1,8 | 0/32 |

- “10 kat az” yetmiyor: Sv 45’te karakterlerin yarıya yakını yine bu silahlardan birini kullanıyor. Bir karakterin karşısına Sv 65’e kadar yine 30 kadarı çıkıyor (düşme, ödül, karaborsa ve Pazar birlikte). 100 kat azda bu sayı 3’e iniyor.
- “Hiç düşmezse” ile “100 kat az” birbirine yakın. 100 kat azda silahlar oyunda kalıyor ve gerçekten nadir oluyor.
- 45 silahı Sv 46–47’de bırakılıyor, çünkü Sv 47’de Partizan Mızrak ve İksir Rün Asası gibi silahlar geliyor. Bu seviye sırasına uygun.

### 2. öneri: 15 setinin yayılması

| 15 setinin parçası | Bugün | Yayılmış hâli |
|---|---|---|
| 1. yüzük | Sv 3 | Sv 3 |
| 2. yüzük | Sv 6 | Sv 12 |
| Kemer | Sv 6 | Sv 6 |
| 1. küpe | Sv 3 | Sv 6 |
| 2. küpe | Sv 6 | Sv 12 |
| Kolye | Sv 6 | Sv 10 |
| Çizme | Sv 10 | Sv 3 |
| Eldiven | Sv 10 | Sv 6 |
| Miğfer | Sv 10 | Sv 6 |
| Dizlik | Sv 10 | Sv 10 |
| Silah | Sv 10 | Sv 10 |
| Göğüslük | Sv 10 | Sv 16 |

|  | Bugün | Yalnız set yayılırsa |
|---|---|---|
| Setin bittiği an | 13. dakika, Sv 10 | 26. dakika, Sv 16 |
| Yenilgi, Sv 1–19 | 0,1 | 0,0 |
| Sv 20’ye varış, dakika | 33 | 34 |
| Güç farkı, Sv 10 |  | −%20 |
| Güç farkı, Sv 20 |  | −%2 |

25 seti yine Sv 25’te tamamlanıyor. Yalnız zırhın son iki parçasını Sv 12’ye kaydırmak da denendi, etkisi küçük kaldı: set 17. dakikada bitti.

### 3. öneri: ilk bölge bossları

|  | Bugün | Kaptan ×2,5, Kurtadam ×1,75, set aynı | Kaptan ×2,25, Kurtadam ×1,5, set yayılmış |
|---|---|---|---|
| Kapkaççı (1-10) ilk deneme | 32/32 | 29/32 | 26/32 |
| Hobgoblin (1-15) ilk deneme | 32/32 | 32/32 | 29/32 |
| İskelet Er Başı (1-20) ilk deneme | 32/32 | 29/32 | 32/32 |
| Kurtadam (1-25) ilk deneme | 31/32 | 23/32 | 28/32 |
| Yenilgi, Sv 1–19, karakter başına | 0,1 | 0,7 | 0,6 |
| Sv 20’ye varış, dakika | 33 | 35 | 36 |

Set aynı kalıp hepsi 2 kat güçlenince Kurtadam’ı 16 karakterden yalnız 7’si ilk denemede yendi, 2,5 katta 3’ü. Sertlik kaptanlarda değil Kurtadam’da hissedildiği için iki ayrı çarpan kullandım.

**Set yayılınca aynı boss daha sert geliyor.** Kaptan ×2,5 ve Kurtadam ×1,75 yayılmış setle de denendi: yenilgi 0,7 yerine 1,6 oldu, Kurtadam’ı ilk denemede 23 yerine 18 karakter yendi. Bu yüzden birlikte denemede çarpanları düşürdüm.

### O günkü öneri (ilk ikisi uygulandı, boss uygulanmadı)

- **15 setini yay.** Yan etkisi görünmedi, set uzun sürede tamamlanıyor.
- **17 silahı 100 kat nadir yap,** ama Sur Bekçisi’nin Sv 30–47 arası da düzeltilirse. Kalkanlı 45 silahı tek başına yetmedi, buna henüz bir çözüm bulmadım.
- **Boss güçlendirmesi isteğe bağlı.** İlk bölgeyi biraz ciddileştiriyor, ama yükü en çok Şifacı çekiyor.

Yalnız 1 ve 2’nin birlikte olduğu bir koşu yapılmadı. Bu öneri ayrı koşulardan çıkarıldı: Sv 1–19 için yalnız setin yayıldığı koşu, Sv 20 sonrası için silah koşuları.
<!--oneriler-son-->

<!--gorev-setleri-bas-->
## Görev setleriyle 1'den 65'e oynanış

Sekiz uzmanlığın her birini Sv 1'den 65'e baştan oynattım, 28 Aralık 2026. Aynı karakterleri bir kez görev setleriyle, bir kez de setsiz oynattım; aradaki fark setlerin etkisidir. **Hiçbir testte evcil hayvan yok.** Oyunda denge ayarı yapmadım.

### Kısa sonuç

- **Setler amacına ulaşıyor.** 15 seti Sv 10'da, 25 seti Sv 25'te, 45 seti Sv 42'de tamamlanıyor. Alınan her parça o an takılabiliyor.
- **En büyük etki Sv 10–30 arasında.** Setli karakter Sv 15'te setsizden %119, Sv 30'da %76 daha güçlü. Fark Sv 50'de %16'ya iniyor, Sv 60'tan sonra ölçülemeyecek kadar küçük.
- **Oyunun başı çok kolaylaştı.** Karakter başına yaratık ve boss yenilgisi 21'den 2'ye indi. Sv 20'ye kadar setli 32 karakter toplam 2 kez yenildi.
- **Sv 30'a %22 daha çabuk varılıyor,** 65'e %10. 65. seviyenin günü ise yaklaşık bir gün öne geldi (20 yerine 19).
- **Takılar ve zırhlar kullanılıyor, 45 silahı kullanılmıyor.** Bu silahı deneyen 28 karakterin 6'sı taktı, onlar da en çok 6 seviye. Nedeni, kullanıcının eşsiz saydığı erken silahların bugün kolay bulunması.

### Nasıl denendi

- 8 uzmanlık, her biri 4 karakter, setli ve setsiz: toplam 64 karakter. Yarısı Elentha, yarısı Kragmir.
- Oyunun güncel hâli kullanıldı: sekiz ara silah, görev setleri ve yeni Örs oranları var. kullanıcının 69 yetenek düzenlemesi işlenmiş sayıldı.
- Karakterler düşen eşyayı kullandı, tüccardan ve Pazar'dan aldı, Örs'te bastı. Gerçek para harcamadı.
- **Düşük risk kuralı:** tutma şansı %60'ın altındaysa basmadı. Basış tutmazsa gücü belirgin düşecekse ya da basış parasının üçte birinden pahalıysa da vazgeçti. Görevlerin istediği artılar ucuz bir eşyayla ayrıca denendi.
- Görevden gelen parça için seviye beklenmedi. Set parçalarının hiçbirinde nitelik şartı da yok.

> Güç, saldırı ile dayanıklılığın birlikte ölçüsüdür. Aynı seviyedeki setli ve setsiz karakteri karşılaştırır.

### Setler ne zaman geliyor, ne kadar kullanılıyor

| Set | İlk parça | Son parça (ortanca) | Son parça (en geç) | Aynı anda en çok takılı |
|---|---|---|---|---|
| 15 seti | Sv 3 | Sv 10 | Sv 16 | 11,7 |
| 25 seti | Sv 12–16 | Sv 25 | Sv 26 | 11,1 |
| 45 seti | Sv 26–29 | Sv 42 | Sv 49 | 9,2 |

**Üstte duran set parçası sayısı** (13 yuvadan, ortalama)

| Set | Sv 5 | Sv 10 | Sv 15 | Sv 20 | Sv 25 | Sv 28 | Sv 30 | Sv 35 | Sv 40 | Sv 45 | Sv 50 | Sv 60 | Sv 65 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 15 seti | 2,0 | 10,5 | 10,5 | 7,6 | 2,3 | 0,8 | 0,6 | 0,3 | 0,2 | 0,0 | 0,0 | 0,0 | 0,0 |
| 25 seti | 0,0 | 0,0 | 1,0 | 4,1 | 9,5 | 10,0 | 7,6 | 4,6 | 1,8 | 0,3 | 0,2 | 0,1 | 0,1 |
| 45 seti | 0,0 | 0,0 | 0,0 | 0,0 | 0,0 | 1,0 | 3,7 | 6,1 | 8,2 | 8,4 | 6,9 | 5,2 | 4,5 |

- **15 seti** 13. dakikada tamam. Çoğu parça Sv 20–25'e kadar üstte kalıyor.
- **25 seti** 47. dakikada tamam. Sv 25–28 arasında ortalama 10 parçası takılı.
- **45 seti** parça parça geliyor ve Sv 27'den itibaren takılıyor. Sv 65'te bile ortalama 4–5 parçası üstte.

**Bir parça geldiğinde ne kazandırıyor** (ortanca güç artışı)

| Set | Bir takı | Bir zırh parçası, tek başına | Zırhlar takım olarak | Silah | Kalkan (Şifacı) |
|---|---|---|---|---|---|
| 15 seti | %15,4 | %5,1 | – | %3,6 | %3,4 |
| 25 seti | %2,8 | -%1,1 | %2,3 | -%0,5 | %8,5 |
| 45 seti | %3,0 | -%0,4 | %3,4 | -%4,2 | %1,1 |

- 15'in takıları açık ara en değerli parçalar. O seviyede takı yuvaları boş oluyor.
- 25 ve 45 zırhları tek tek takılınca çoğu zaman biraz zayıflatıyor, çünkü üstteki takımın bonusu bozuluyor. Hepsi birden değişince kazandırıyor. Gerçek oyuncu da tek parçaya bakıp yeni seti zayıf sanabilir.
- **15'ten 25'e geçişteki sıçrama küçük.** 15 zırhı Eşsiz +5 olduğu için zaten güçlü.

### Seviye hızı

Setli / setsiz, ortanca oyun süresi:

|  | Sv 15 | Sv 20 | Sv 30 | Sv 40 | Sv 50 | Sv 65 |
|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | 29 dk / 38 dk | 41 dk / 55 dk | 1,9 saat / 2,2 saat | 4,2 saat / 5,2 saat | 7,2 saat / 9,2 saat | 14,0 saat / 16,7 saat |
| Zırh Yaran (balta) | 25 dk / 34 dk | 33 dk / 48 dk | 78 dk / 1,8 saat | 2,4 saat / 3,2 saat | 4,1 saat / 5,1 saat | 8,8 saat / 9,9 saat |
| Ağu Ustası (hançer) | 23 dk / 30 dk | 32 dk / 44 dk | 75 dk / 96 dk | 2,5 saat / 3,2 saat | 4,6 saat / 5,7 saat | 10,0 saat / 11,1 saat |
| Keskin Nişancı (yay) | 23 dk / 34 dk | 30 dk / 47 dk | 70 dk / 100 dk | 2,2 saat / 2,8 saat | 3,7 saat / 4,4 saat | 8,1 saat / 8,6 saat |
| Otacı (güçlendirici) | 29 dk / 44 dk | 41 dk / 67 dk | 2,0 saat / 2,7 saat | 4,3 saat / 6,2 saat | 7,9 saat / 10,3 saat | 15,6 saat / 18,2 saat |
| Büyübozan (zayıflatıcı) | 32 dk / 45 dk | 48 dk / 70 dk | 1,8 saat / 2,3 saat | 3,3 saat / 4,6 saat | 6,0 saat / 7,4 saat | 13,7 saat / 14,7 saat |
| Alazcı (ateş) | 23 dk / 29 dk | 31 dk / 40 dk | 71 dk / 90 dk | 2,3 saat / 2,9 saat | 3,9 saat / 4,6 saat | 8,5 saat / 9,3 saat |
| Boran Bilgesi (yıldırım) | 23 dk / 31 dk | 31 dk / 43 dk | 82 dk / 1,7 saat | 2,7 saat / 3,5 saat | 4,5 saat / 5,5 saat | 9,6 saat / 10,6 saat |

### Zorluk

Karakter başına yaratık ve boss yenilgisi, setli / setsiz:

|  | Sv 1–19 | Sv 20–29 | Sv 30–39 | Sv 40+ | Toplam |
|---|---|---|---|---|---|
| Sur Bekçisi (tank) | 0,0 / 3,5 | 4,8 / 9,8 | 2,2 / 9,2 | 0,0 / 0,2 | 7,0 / 22,8 |
| Zırh Yaran (balta) | 0,0 / 3,0 | 0,2 / 8,2 | 0,0 / 4,0 | 0,0 / 0,0 | 0,2 / 15,2 |
| Ağu Ustası (hançer) | 0,0 / 4,5 | 0,0 / 9,0 | 0,2 / 6,8 | 0,0 / 0,0 | 0,2 / 20,2 |
| Keskin Nişancı (yay) | 0,0 / 6,8 | 1,2 / 11,5 | 0,5 / 3,5 | 0,0 / 0,0 | 1,8 / 21,8 |
| Otacı (güçlendirici) | 0,0 / 5,5 | 4,5 / 9,0 | 1,5 / 11,2 | 0,0 / 1,2 | 6,0 / 27,0 |
| Büyübozan (zayıflatıcı) | 0,5 / 6,8 | 0,8 / 10,0 | 1,0 / 8,2 | 0,0 / 0,5 | 2,2 / 25,5 |
| Alazcı (ateş) | 0,0 / 0,5 | 0,0 / 10,8 | 0,0 / 3,8 | 0,0 / 0,0 | 0,0 / 15,0 |
| Boran Bilgesi (yıldırım) | 0,0 / 0,8 | 0,8 / 10,5 | 0,0 / 10,2 | 0,0 / 0,0 | 0,8 / 21,5 |
| **Ortalama** | **0,1 / 3,9** | **1,5 / 9,8** | **0,7 / 7,1** | **0,0 / 0,2** | **2,3 / 21,1** |

- Bosslar ilk denemede setliyken %92, setsizken %58 geçildi.
- **Setliyken en sert boss 3-25.** 32 karakterin 21'i ilk denemede geçti. Sonraki 4-20: 26'sı geçti.
- **Zorlanan iki uzmanlık kaldı:** Sur Bekçisi ve Otacı, en çok Sv 20–29'da. Diğer altısında karakter başına ortalama yenilgi en çok 2,2.
- Sv 40'tan sonra setli hiçbir karakter yenilmedi.

### Güç farkı

Setli karakter, aynı seviyedeki setsiz karakterden ne kadar güçlü:

|  | Sv 10 | Sv 15 | Sv 20 | Sv 25 | Sv 30 | Sv 35 | Sv 40 | Sv 45 | Sv 50 | Sv 60 | Sv 65 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %128 | %97 | %87 | %71 | %53 | %58 | %34 | %27 | %13 | %6 | -%3 |
| Zırh Yaran (balta) | %154 | %146 | %105 | %92 | %85 | %53 | %43 | %25 | %8 | %3 | %0 |
| Ağu Ustası (hançer) | %161 | %103 | %91 | %88 | %72 | %57 | %53 | %39 | %19 | %15 | %9 |
| Keskin Nişancı (yay) | %172 | %148 | %110 | %77 | %59 | %31 | %31 | %12 | %2 | -%6 | -%5 |
| Otacı (güçlendirici) | %195 | %139 | %101 | %108 | %92 | %85 | %62 | %45 | %27 | %9 | %13 |
| Büyübozan (zayıflatıcı) | %124 | %100 | %93 | %71 | %81 | %50 | %63 | %31 | %14 | %10 | %8 |
| Alazcı (ateş) | %170 | %109 | %100 | %81 | %79 | %43 | %56 | %33 | %34 | -%4 | -%3 |
| Boran Bilgesi (yıldırım) | %168 | %117 | %108 | %79 | %90 | %54 | %59 | %35 | %17 | %7 | %2 |

> Her hücre 4'e 4 karakterin ortalaması. Sv 50'den sonra tek tek uzmanlıklardaki küçük farklar rastlantı olabilir. Hepsinin ortalaması Sv 50'de %16 (%11 ile %22 arası), Sv 60'ta %5 (%0 ile %10 arası), Sv 65'te %2 (-%3 ile %8 arası).

### Silahlar

Kaç karakter set silahını taktı ve hangi seviyeler arasında kullandı:

|  | 15 silahı | 25 silahı | 45 silahı |
|---|---|---|---|
| Sur Bekçisi (tank) | denenmedi (kalkanlı) | 2/4, Sv 25–35 | denenmedi (kalkanlı) |
| Zırh Yaran (balta) | 4/4, Sv 10–25 | 3/4, Sv 25–33 | 0/4, elindeki daha iyi |
| Ağu Ustası (hançer) | 4/4, Sv 10–41 | 4/4, Sv 25–41 | 3/4, Sv 40–46 |
| Keskin Nişancı (yay) | 4/4, Sv 10–33 | 3/4, Sv 25–35 | 0/4, elindeki daha iyi |
| Otacı (güçlendirici) | 4/4, Sv 10–32 | 1/4, Sv 25–40 | 2/4, Sv 40–42 |
| Büyübozan (zayıflatıcı) | 3/4, Sv 10–35 | 2/4, Sv 25–32 | 1/4, Sv 40–42 |
| Alazcı (ateş) | 3/4, Sv 10–21 | 1/4, Sv 25–37 | 0/4, elindeki daha iyi |
| Boran Bilgesi (yıldırım) | 3/4, Sv 10–32 | 2/4, Sv 25–36 | 0/4, elindeki daha iyi |

- **15 silahları iyi oturdu.** 28 karakterin 25'i taktı.
- **25 silahları yarı yarıya.** Hançer ve arbalet işe yaradı. Kılıçlar, asalar ve sopalarda oyuncunun elinde çoğu zaman benzeri ya da daha iyisi vardı.
- **45 silahları zayıf kaldı.** Eldeki silahın yerine takılınca ortanca %4 güç kaybettiriyor. En büyük kayıp Zırh Yaran'da (%12–14).
- **Nedeni kullanıcının eşsiz saydığı 17 erken silah.** 45 silahını takmayan 22 karakterin hepsinin elinde bunlardan biri vardı: Kor Kertenkele, Mabet Asası, Boynuz Yay, Ocak Yaran Gürz gibi. Sv 65'te bile 32 setli karakterin 20'si bunları kullanıyordu. Kullanıcı bunları çok nadir istiyor, ama bugün yaşıtı olağan silahlarla aynı şansla düşüyorlar. Sv 40'taki 26 tanesinin hepsi ganimetten ya da ödülden geldi, tüccardan ya da Pazar'dan alan olmadı.
- **Sur Bekçisi'ni hep kalkanla oynattım,** bu yüzden 15 ve 45'in iki elli baltasını denemedi. Oyun izin veriyor. Ağu Ustası'nı da yalnız hançerle, Keskin Nişancı'yı yalnız yay ve arbaletle oynattım.

### Örs ve para

Karakter başına, Sv 65'e kadar:

|  | Setli | Setsiz |
|---|---|---|
| Örs harcaması (akçe) | 510.816 | 830.333 |
| Pazar alışverişi (akçe) | 92.902 | 220.535 |
| İksir (akçe) | 12.883 | 29.819 |
| Sv 65’te kalan akçe | 5.990.974 | 5.121.367 |
| Yok olan takılı eşya | 2,5 | 3,2 |
| Yok olan yedek eşya | 6,2 | 10,4 |

| Hedef | Şans | Setli, tutan / deneme | Setsiz, tutan / deneme |
|---|---|---|---|
| +4 | %80 | 394 / 497 | 615 / 768 |
| +5 | %70 | 229 / 327 | 360 / 502 |
| +6 | %60 | 130 / 208 | 186 / 328 |

- **Setler Örs harcamasını %38 azaltıyor** ve daha az eşya yok oluyor. Fark Sv 40'a gelirken açılıyor.
- **Para birikiyor.** Setli karakter 65'e yaklaşık 6 milyon akçeyle geliyor. Düşük riskli oynayan karakter +6'dan sonra basmadığı için para elinde kalıyor.
- Son silahlar çoğunlukla +6: setli 30, setsiz 27 karakter.

### Fikirler: karar verilmedi, kendiliğinden uygulama

Hiçbiri uygulanmadı. Dördü de sonradan test kopyasında denendi; sonuçları yukarıda, "Üç önerinin denemesi" başlığında.

1. **Önce eşsiz sayılan 17 silahı gerçekten nadir yapmak.** 45 silahını zayıf gösteren bunlar. Düşme ve yükseltme şanslarını kullanıcı belirleyince 45 silahı yeniden ölçülmeli. Yine zayıf kalırsa artısını yükseltmek düşünülebilir.
2. **15 setini biraz yaymak.** Şu an 13. dakikada bitiyor. Son parçaları Sv 12–15 görevlerine konursa ödül daha uzun sürer.
3. **Sv 1–19'a biraz zorluk katmak.** Setler kalırsa bu aralıktaki bosslar güçlendirilebilir. Rahat başlangıç isteniyorsa gerek yok.
4. **Sur Bekçisi için kalkanlı seçenek.** 15 ve 45'te iki elli balta yerine tek elli silah ve kalkan seçilebilirse iki savaşçı da setini tam kullanır.

### Bilmen gerekenler

- Uzmanlık başına 4 karakter var. Genel sonuç sağlam, tek bir uzmanlıktaki küçük farklar kesin değil.
- **İlk koşuyu attım ve baştan yaptım.** Yapay oyuncu zırhı tek tek denediği için takım bonusunu göremiyor, 25 setini giymiyordu. Bu hata oyunda değil, benim test oyuncumdaydı.
- Görev setleri eklendiğinde yazdığım "15 seti Sv 10–11, 25 seti Sv 26–28, 45 seti Sv 40–41'de biter" sayıları Sv 46'da kesilmiş, evcil hayvanlı bir denemedendi. Doğrusu bu rapordaki.
- Bu koşu yalnız ilerlemeyi ölçtü: seviye, yaratıklar, bosslar, Örs, para. Set takmış karakterlerin 1'e 1 ve grup savaşlarını yeniden denemedim.
- Ölçüm bilgisayarda yapıldı, telefonda denenmedi.
<!--gorev-setleri-son-->

## 1'den 65'e oynanan 64 karakter ve savaş denemeleri

> **Bu bölüm görev setlerinden ve sekiz ara silahtan önceki oyunu ölçer.** Seviye hızı, boss yenilgisi ve eşya için üstteki yeni bölüm geçerlidir; 1'e 1, grup savaşı ve etkinlik sonuçları setlerle yeniden denenmedi.

Sekiz uzmanlığın her birini sekiz ayrı karakterle, Sv 1'den 65'e oynattım. Yarısı Elentha, yarısı Kragmir. Sonra bu karakterleri kendi eşyalarıyla yaratığa karşı, 1'e 1'e, grup savaşlarına ve etkinliklere soktum. **Hiçbir testte evcil hayvan yok.** Oyunda hiçbir ayarı değiştirmedim.

### Kısa sonuç

- **Para vermeyen oyuncu 65'e rahat ulaşıyor.** 64 karakterin hepsi 19–21. günde 65 oldu. Hiçbiri yaratıktan, bosstan ya da ödülden köz almadı.
- **Silahlar çoğunlukla +6'da kalıyor.** 64 karakterin 49'u +6, 12'si +7 silahla bitirdi. +8'i deneyen tek karakter eşyasını kaybetti.
- **1'e 1'de Zırh Yaran çok önde.** Maçların %78'ini kazandı. En altta Büyübozan (%21) ve Boran Bilgesi (%27) var.
- **Yaratığa karşı oyun Sv 30'dan sonra çok kolay.** Akın, Baskın, Ocak, Kule ve Avcı hiç kaybedilmedi.
- **Kristal Nöbeti'nde tek başına oynayan haksız yere kaybediyor.** Oyuncu bütün savaşlarını kazandığı hâlde 384 Nöbet'in 244'ünü kaybetti.
- **Şifacılar grup savaşlarında zorlanıyor.** Otacı Hisar ve kuşatmada %42 ve %38, Büyübozan %47 ve %49 kazandı. Diğer sınıfların en düşüğü %69.

### Nasıl denendi

Karakterleri benim yazdığım yapay oyuncu oynattı. Günde dört kez girdi, görevlerini yaptı, eşyasını kendi topladı ve bastı, gerçek para harcamadı. Skill sayfandaki 69 düzenlemeyi işlenmiş saydım. Sv 20, 30, 40, 50, 60 ve 65'te kaydını saklayıp savaşlara o kayıtlarla girdim.

> Burada karakterlerin eşyaları birbirinden farklı. Sınıfların eşit eşyayla karşılaştırması büyük denge raporunda. Bu raporda gördüğün, gerçek bir oyuncunun başına gelebilecek olan.

### Seviye hızı

|  | Sv 20 | Sv 30 | Sv 40 | Sv 50 | Sv 60 | Sv 65 | Seferi bitirme | Toplam süre |
|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | 1. gün | 2. gün | 4. gün | 8. gün | 15. gün | 19. gün | 4. gün | 16 saat |
| Zırh Yaran (balta) | 1. gün | 2. gün | 3. gün | 7. gün | 15. gün | 20. gün | 2. gün | 10,3 saat |
| Ağu Ustası (hançer) | 1. gün | 2. gün | 3. gün | 8. gün | 15. gün | 20. gün | 3. gün | 11 saat |
| Keskin Nişancı (yay) | 1. gün | 2. gün | 4. gün | 8. gün | 15. gün | 20. gün | 3. gün | 9,3 saat |
| Otacı (güçlendirici) | 1. gün | 2. gün | 4. gün | 8. gün | 15. gün | 20. gün | 4. gün | 17,8 saat |
| Büyübozan (zayıflatıcı) | 1. gün | 2. gün | 4. gün | 8. gün | 16. gün | 20. gün | 4. gün | 15,8 saat |
| Alazcı (ateş) | 1. gün | 2. gün | 3. gün | 8. gün | 15. gün | 20. gün | 2. gün | 9,7 saat |
| Boran Bilgesi (yıldırım) | 1. gün | 2. gün | 3. gün | 7. gün | 15. gün | 20. gün | 3. gün | 10,6 saat |

İlk gün yaklaşık 1,5 saat sürüyor ve Sv 24–31'de bitiyor. Beşinci günden sonra günde 28 dakika yetiyor.

### Karakterler nasıl bitirdi

|  | Toplam oyun (saat) | Boss yenilgisi | Boss savaşı (sıra) | Meydan galibiyeti | Son silahlar | Zırh artısı | Son can |
|---|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | 16,0 | 23,1 | 85 | %90 | 2 × +7, 5 × +6, 1 × +5 | 5,1 | 13.626 |
| Zırh Yaran (balta) | 10,3 | 14,9 | 38 | %99 | 6 × +7, 2 × +6 | 5,4 | 12.637 |
| Ağu Ustası (hançer) | 11,0 | 15,1 | 36 | %98 | 8 × +6 | 5,4 | 9.728 |
| Keskin Nişancı (yay) | 9,3 | 17,6 | 29 | %97 | 2 × +7, 6 × +6 | 5,2 | 9.710 |
| Otacı (güçlendirici) | 17,8 | 13,9 | 104 | %73 | 8 × +6 | 4,8 | 11.441 |
| Büyübozan (zayıflatıcı) | 15,8 | 21,4 | 52 | %80 | 1 × +7, 5 × +6, 1 × +5, 1 × +3 | 4,5 | 10.329 |
| Alazcı (ateş) | 9,6 | 10,5 | 35 | %88 | 8 × +6 | 5,0 | 9.735 |
| Boran Bilgesi (yıldırım) | 10,6 | 13,5 | 44 | %60 | 1 × +7, 7 × +6 | 5,1 | 9.030 |

> Oyun süresi sekiz karakterin ortancası, diğer sayılar ortalaması.

**Örs'te ne oldu**

| Hedef | Şans | Tutan / deneme |
|---|---|---|
| +4 | %80 | 1444/1796 |
| +5 | %70 | 874/1218 |
| +6 | %60 | 504/835 |
| +7 | %30 | 14/53 |
| +8 | %5 | 0/1 |
| +9 | %2 | denenmedi |

- 64 karakter toplam 1.067 eşya kaybetti, karakter başına yaklaşık 17. Görevler için basılan ucuz eşyalar buna dahil değil.
- Birkaç karakter Pazar'dan akçeyle köz aldı ve toplam altı kez kullandı. Tablo yalnız közsüz denemeleri gösteriyor.
- +7'ye az çıkılıyor. Yapay oyuncu iyi bir yedeği yokken elindeki silahı riske atmıyor.

### Yaratığa karşı

- **Sv 20'de zorluk var.** Karakterden 10 seviye yüksek yaratıklara karşı savaşların %68'i kazanıldı. Otacı bunların yalnız %22'sini, Büyübozan yarısını geçti.
- **Sv 30'dan sonra yok.** 10 seviye yüksek yaratıklarda bile kazanma Sv 30'da %98, Sv 40'tan sonra %100.
- **Sv 65'te en zor seçenekler de %100.** Çetin ve Yaman bölümler ile Kule'nin 40, 60, 80 ve 100. katları hiç kaybedilmedi.
- **Fark sürede.** Kule'nin 100. katı Keskin Nişancı'da 27, Zırh Yaran'da 29 sıra sürüyor. Otacı ve Büyübozan'da 128, Sur Bekçisi'nde 118.
- **En zor yer Sv 20–39 seferi.** 1.133 yenilginin 968'i burada geldi. En sert bosslar 3-5, 2-15, 2-20 ve 2-25.

**Neden bu kadar kolay?**

Güç kaynaklarını tek tek söküp Kule'nin 100. katını yeniden denedim:

| Kule 100. kat, sökülen | hiçbiri | Zafer ve koleksiyon | Silah | Takılar | Üçü birden |
|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %100 | %97 | %91 | %100 | %0 |
| Zırh Yaran (balta) | %100 | %100 | %100 | %100 | %66 |
| Ağu Ustası (hançer) | %100 | %100 | %100 | %97 | %34 |
| Keskin Nişancı (yay) | %100 | %100 | %100 | %100 | %81 |
| Otacı (güçlendirici) | %100 | %97 | %94 | %56 | %0 |
| Büyübozan (zayıflatıcı) | %100 | %100 | %100 | %100 | %9 |
| Alazcı (ateş) | %100 | %100 | %100 | %81 | %0 |
| Boran Bilgesi (yıldırım) | %100 | %100 | %100 | %44 | %0 |

Takı ve silahın yerine sıradanlarını koydum.

- **Tek suçlu yok, üst üste binince kolaylaşıyor.** En çok etkileyen takılar.
- **Üçü sökülünce bile Yaman bölümler %94–100 kaldı.** Yani silahı ve takısı sıradan bir Sv 65 karakter de Sefer'in en zor seçeneğini geçiyor.

### 1'e 1

Karakterler Meydan'da karşı halkın bütün karakterleriyle, iki yönde de dövüştü. Toplam 24.576 maç, kazanma oranları:

|  | Sv 20 | Sv 30 | Sv 40 | Sv 50 | Sv 60 | Sv 65 | Ortalama |
|---|---|---|---|---|---|---|---|
| Sur Bekçisi (tank) | %57 | %60 | %48 | %56 | %64 | %57 | %57 |
| Zırh Yaran (balta) | %76 | %87 | %75 | %71 | %84 | %79 | %78 |
| Ağu Ustası (hançer) | %64 | %67 | %69 | %76 | %70 | %39 | %64 |
| Keskin Nişancı (yay) | %61 | %50 | %88 | %81 | %65 | %45 | %65 |
| Otacı (güçlendirici) | %12 | %26 | %29 | %41 | %50 | %61 | %36 |
| Büyübozan (zayıflatıcı) | %15 | %10 | %20 | %24 | %27 | %28 | %21 |
| Alazcı (ateş) | %52 | %59 | %55 | %38 | %29 | %75 | %51 |
| Boran Bilgesi (yıldırım) | %63 | %41 | %17 | %13 | %11 | %16 | %27 |

- **Zırh Yaran** Sv 50 dışında her seviyede ilk ikide.
- **Keskin Nişancı** Sv 40 ve 50'de en güçlü. **Ağu Ustası** Sv 60'a kadar iyi, 65'te düşüyor.
- **Alazcı ve Otacı** 65'te toparlıyor: %75 ve %61.
- **Boran Bilgesi** başta iyi, Sv 40'tan sonra çöküyor.
- **İki halk arasında küçük bir fark çıktı.** Sv 20'de Elentha maçların %63'ünü kazandı, Sv 40'tan sonra Kragmir %52–56 ile öne geçti. Sv 20'de Elentha karakterlerinin takı yuvaları daha doluydu. Sonraki farkın nedenini bulamadım; eşya sayıları ve artıları aynı. Eşit eşyalı ölçümde iki halk %50–50.

Puan ve yetenekleri düelloya göre yeniden dizip aynı maçları tekrarladım. Zırh Yaran yine en üstte (%75), Boran yine en altta (%21) kaldı. En çok Büyübozan kazandı: 65'te %28'den %54'e çıktı.

**Sv 65'te kim kimi yeniyor**

| Sv 65, satırdaki kazanıyor | Sur | Yaran | Ağu | Nişancı | Otacı | Bozan | Alazcı | Boran |
|---|---|---|---|---|---|---|---|---|
| Sur | – | %35 | %81 | %66 | %43 | %71 | %22 | %88 |
| Yaran | %65 | – | %91 | %95 | %62 | %94 | %71 | %100 |
| Ağu | %19 | %9 | – | %49 | %27 | %62 | %14 | %84 |
| Nişancı | %34 | %5 | %51 | – | %34 | %82 | %16 | %88 |
| Otacı | %57 | %38 | %73 | %66 | – | %79 | %23 | %98 |
| Bozan | %29 | %6 | %38 | %18 | %21 | – | %0 | %64 |
| Alazcı | %78 | %29 | %86 | %84 | %77 | %100 | – | %99 |
| Boran | %12 | %0 | %16 | %12 | %2 | %36 | %1 | – |

### Grup savaşları

**Oyunun kendi grup savaşları.** Karakter, oyunun verdiği yapay takım arkadaşlarıyla yapay rakiplere karşı oynadı. Bütün seviyelerin ortalaması:

| Etkinlik | Sur | Yaran | Ağu | Nişancı | Otacı | Bozan | Alazcı | Boran |
|---|---|---|---|---|---|---|---|---|
| Anıt Savaşı | %73 | %88 | %82 | %84 | %52 | %51 | %92 | %97 |
| Sancak Savaşı | %93 | %100 | %98 | %100 | %72 | %86 | %100 | %100 |
| Hisar | %95 | %96 | %94 | %99 | %42 | %47 | %90 | %69 |
| Klan kuşatması | %97 | %97 | %93 | %99 | %38 | %49 | %85 | %81 |
| Canlı Meydan | %85 | %99 | %96 | %95 | %66 | %65 | %88 | %51 |
| Meydan (yapay rakip) | %91 | %96 | %99 | %95 | %61 | %58 | %82 | %62 |

**İki takım da oynanmış karakter, 4'e 4.** Her takımda her sınıftan bir kişi vardı. Toplam 12.000 savaş. Tablo, aynı yerde hangi uzmanlık oynarsa takımın ne kadar kazandığını gösteriyor:

| Aynı yerde kim oynarsa takım kazanıyor | Savaş | Sv 20 | Sv 30 | Sv 40 | Sv 50 | Sv 60 | Sv 65 | Ortalama |
|---|---|---|---|---|---|---|---|---|
| Sur – Yaran | Anıt | 33 – 67 | 36 – 64 | 43 – 57 | 44 – 56 | 42 – 58 | 54 – 46 | 42 – 58 |
| Sur – Yaran | Sancak | 46 – 54 | 70 – 30 | 53 – 47 | 62 – 38 | 65 – 35 | 68 – 32 | 61 – 39 |
| Ağu – Nişancı | Anıt | 52 – 48 | 59 – 41 | 9 – 91 | 17 – 83 | 19 – 81 | 30 – 70 | 31 – 69 |
| Ağu – Nişancı | Sancak | 50 – 50 | 51 – 49 | 24 – 76 | 27 – 73 | 27 – 73 | 42 – 58 | 37 – 63 |
| Otacı – Bozan | Anıt | 39 – 61 | 61 – 39 | 55 – 45 | 39 – 61 | 51 – 49 | 42 – 58 | 48 – 52 |
| Otacı – Bozan | Sancak | 49 – 51 | 75 – 25 | 28 – 72 | 41 – 59 | 31 – 69 | 20 – 80 | 41 – 59 |
| Alazcı – Boran | Anıt | 45 – 55 | 47 – 53 | 38 – 62 | 26 – 74 | 40 – 60 | 57 – 43 | 42 – 58 |
| Alazcı – Boran | Sancak | 74 – 26 | 91 – 9 | 91 – 9 | 77 – 23 | 75 – 25 | 82 – 18 | 82 – 18 |

- **Nişancı, Ağu'dan daha faydalı.** Sv 40'tan sonra iki savaşta da takımını daha çok kazandırdı.
- **Sancak'ta Alazcı, Boran'dan çok iyi:** %82'ye %18. Anıt'ta Boran biraz önde.
- **Yaran'ın 1'e 1'deki üstünlüğü takımda kayboluyor.** Anıt'ta %58 ile önde, Sancak'ta %39 ile Sur'un gerisinde.
- **Büyübozan 65'te Sancak'ta Otacı'dan çok daha faydalı:** %80'e %20.

### Etkinlikler

Bütün etkinlikler gerçek oyun kurallarıyla açıldı ve sonuna kadar oynandı. Kazanma oranı:

| Etkinlik | Sv 20 | Sv 30 | Sv 40 | Sv 50 | Sv 60 | Sv 65 |
|---|---|---|---|---|---|---|
| Akın | %100 | %100 | %100 | %100 | %100 | %100 |
| Dünya Baskını | %100 | %100 | %100 | %100 | %100 | %100 |
| Anıt Savaşı | %55 | %71 | %85 | %85 | %85 | %86 |
| Sancak Savaşı | kapalı | kapalı | %92 | %93 | %93 | %95 |
| Hisar | kapalı | kapalı | %68 | %75 | %82 | %91 |
| Klan kuşatması | kapalı | kapalı | %66 | %79 | %83 | %91 |
| Canlı Meydan | kapalı | %55 | %74 | %83 | %93 | %97 |
| Meydan (yapay rakip) | %64 | %65 | %81 | %81 | %93 | %98 |
| Kristal Nöbeti, tek başına | kapalı | kapalı | kapalı | %38 | %36 | %36 |
| Yarık | kapalı | kapalı | %100 | %100 | %100 | %100 |
| Mühür | kapalı | %87 | %99 | %100 | %100 | %100 |
| Taş Yemini | kapalı | %100 | %100 | %100 | %100 | %100 |
| Ocak | kapalı | %100 | %100 | %100 | %100 | %100 |
| Avcı Seferi | kapalı | %100 | %100 | %100 | %100 | %100 |
| Oba avı (klan) | %100 | %100 | %100 | %100 | %100 | %100 |
| Kule | kapalı | kapalı | kapalı | kapalı | kapalı | %100 |

- **Hiçbir etkinlikten köz çıkmadı.**
- **Kristal Nöbeti'nde sorun var.** Nöbet'i kazanmak için bütün partilerin kendi payını bitirmesi gerekiyor. Tek başına girdiğinde öbür partileri oyun yönetiyor ve çoğu zaman bunlardan biri payını bitiremiyor. Karakterler 8.842 savaşın hepsini kazandı ve kendi payını hep doldurdu, yine de 384 Nöbet'in 244'ü kayıp sayıldı.
- **Birlikte girince sorun yok.** Karakterler aynı Nöbet'e girdiğinde denemelerin hepsi kazanıldı.
- **Çoğu etkinlik fazla kolay.** Akın, Baskın, Yarık, Taş Yemini, Ocak ve Avcı'da kaybetme ihtimali yok gibi.
- **Meydan'da rakip tükeniyor.** Liste bir açılışta bir ile üç arası yapay rakip verdi, dördüncü maça hiç rakip kalmadı.

### Bilmen gerekenler

- Etkinliklerin saatini beklemek için oyunun saatini ileri aldım ve hepsini aynı güne topladım.
- Oba avının bir kısmı oynanamadı: karakterlere verdiğim bazı klan adlarını oyun kabul etmedi. Mühür savaşlarının bir kısmında da karakterin mühür taşı kalmamıştı.
- 4'e 4 oynanmış takım savaşlarında iki tarafı da oyunun Oto'su yönetti.
- Klanın uzun süreli işleri, Premium, karaborsa ve reklamlar denenmedi.
- Denemeler oyunun kural motorunda yapıldı; ekranda ve telefonda oynanmadı.

## Büyük denge testi: eşya, seviye, yetenek, sınıf ve uzmanlık

28 Aralık 2026 gecesi toplam 1.016.000 savaş koşturdum. **Hiçbir testte evcil hayvan yok ve oyunda hiçbir ayarı değiştirmedim.** Sondaki öneriler kullanıcının kararını bekliyor; kendiliğinden uygulama.

### Kısa sonuç

- **1'e 1 dengesiz.** Sıradan eşyayla Zırh Yaran ve Ağu Ustası maçların %73'ünü, Boran Bilgesi yalnız %11'ini kazanıyor.
- **Sınıflar bazı seviyelerde bir anda güçlenip çöküyor.** Alazcı Sv 62'de %28, Sv 63'te %92 kazanıyor. Nedeni oyundaki gizli çarpanlar; kapatınca bu büyük sıçramalar kayboluyor.
- **Takımda tablo değişiyor.** 4'e 4'te Sur Bekçisi iki savaşta da güçlü. Boran Bilgesi Anıt'ta, Alazcı Sancak'ta öne çıkıyor. 1'e 1'in en güçlülerinden Zırh Yaran ise takımına en az yarayan.
- **En çok takılar kazandırıyor.** Bütün takıları bir artı yükseltmek, silahı bir artı yükseltmekten yedi kat fazla fark yaratıyor.
- **Sıradan silahlarda boşluklar var.** Hançer Sv 18'de bitiyor, asa Sv 18'den 43'e atlıyor.
- **Bazı eşsiz parçalar sıradanlardan iyi değil.** Kekuri Yüzüğü, Kahraman Asası, Sert Tırpan ve Kül Dilimi Kılıç başta.
- **Sv 10'dan önce büyücü çok güçlü.** Öbür sınıflara karşı 1'e 1'in %98'ini kazanıyor. Meydan Sv 12'de açıldığı için bu oyunda şimdilik görünmüyor.
- **Bir düzeltme:** Sana büyücülerin Yaman bölümlerde geride kaldığını yazmıştım. Asıl neden testte onlara hiç Can puanı verilmemesiymiş. Can verince Alazcı %44'ten %90'a, Boran %52'den %92'ye çıkıyor.

### Nasıl ölçtüm

Yapay karakterleri oyunun kendi savaş kurallarıyla dövüştürdüm. Sınıf karşılaştırmalarında iki tarafın eşya düzeyi eşitti:

- **Sıradan eşya:** o seviyede giyilebilen en iyi normal silah ve zırh +7, takılar +2.
- **Eşsiz eşya:** kullanıcının seviyesi düşük ama güçlü saydığı silahlar ve zırhlar +5, takılar +2.

Eşya ve yetenek testlerinde ise karakterlere rastgele parça ve yetenek verdim, sonra hangisinin kazandırdığını hesapladım. 475 silah, zırh ve takının hepsi, ayrıca 142 yetenek denendi.

| Ölçüm | Savaş |
|---|---|
| 1'e 1, eşit eşya, Sv 10–65 | 62.720 |
| Sv 2–9: 1'e 1 ve yaratık | 39.936 |
| Yaratık, Çetin, Yaman, Kule | 59.328 |
| 4'e 4 (Anıt ve Sancak) | 21.576 |
| Eşya ve artı | 384.864 |
| Seviye farkı | 12.000 |
| Yetenek, ağaç, nitelik puanı | 305.760 |
| Gizli ayarlar kapalı | 15.360 |
| Etkinlikler, eşit eşya | 4.160 |
| 64 oynanmış karakterin savaşları | 110.630 |
| **Toplam** | **1.016.334** |

> Tablolarda % kazanma oranıdır, 1'e 1'de %50 tam denge demektir. "+10" yazan yerler, kazanma oranını 10 puan artırıyor demektir.

### 1. Sınıf ve uzmanlık

#### 1'e 1, sıradan eşya

Sv 10'dan 65'e kadar her seviyede, herkes herkesle dövüştü.

|  | Sv 10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–59 | 60–65 | Hepsi |
|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi | %66 | %50 | %21 | %39 | %38 | %25 | %42 | %36 |
| Zırh Yaran | %89 | %83 | %63 | %68 | %77 | %81 | %57 | %73 |
| Ağu Ustası | %30 | %70 | %90 | %74 | %73 | %83 | %43 | %73 |
| Keskin Nişancı | %10 | %23 | %76 | %81 | %77 | %81 | %63 | %66 |
| Otacı | %87 | %75 | %61 | %43 | %57 | %50 | %40 | %56 |
| Büyübozan | %47 | %32 | %25 | %35 | %25 | %39 | %74 | %36 |
| Alazcı | %49 | %49 | %45 | %53 | %51 | %38 | %62 | %49 |
| Boran Bilgesi | %21 | %18 | %20 | %7 | %2 | %2 | %18 | %11 |

- **Boran Bilgesi** Sv 41–59 arasında neredeyse hiç kazanamıyor: %2.
- **Keskin Nişancı** Sv 20'ye kadar çok zayıf, sonra en güçlülerden biri.
- **Büyübozan** Sv 60'a kadar zayıf, sonra birden en güçlü sınıf oluyor.
- **Ağu Ustası** Sv 60'tan sonra ortalamanın altına düşüyor.

#### 1'e 1, eşsiz eşya

|  | Sv 10 | 11–20 | 21–30 | 31–40 | 41–50 | 51–59 | 60–65 | Hepsi |
|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi | %91 | %84 | %67 | %52 | %54 | %58 | %62 | %63 |
| Zırh Yaran | %45 | %45 | %40 | %84 | %84 | %87 | %80 | %68 |
| Ağu Ustası | %17 | %55 | %67 | %61 | %56 | %67 | %44 | %58 |
| Keskin Nişancı | %33 | %35 | %86 | %88 | %87 | %81 | %55 | %72 |
| Otacı | %95 | %88 | %75 | %52 | %58 | %50 | %34 | %62 |
| Büyübozan | %69 | %55 | %41 | %29 | %24 | %38 | %71 | %42 |
| Alazcı | %32 | %23 | %16 | %32 | %37 | %15 | %43 | %27 |
| Boran Bilgesi | %19 | %14 | %9 | %2 | %0 | %4 | %10 | %7 |

- **Eşsiz eşya en çok Sur Bekçisi'ne yarıyor:** %36'dan %63'e çıkıyor.
- **En çok Alazcı kaybediyor:** %49'dan %27'ye düşüyor. Diğer sınıfların eşsizleri onunkilerden daha çok güç veriyor.
- **Boran Bilgesi** burada da en sonda: %7.

**Sv 60–65'te kim kimi yeniyor (sıradan eşya)**

| Satırdaki kazanıyor | Sur | Yaran | Ağu | Nişancı | Otacı | Bozan | Alazcı | Boran |
|---|---|---|---|---|---|---|---|---|
| Sur | – | %30 | %53 | %28 | %45 | %22 | %33 | %85 |
| Yaran | %70 | – | %59 | %45 | %72 | %30 | %50 | %70 |
| Ağu | %47 | %41 | – | %44 | %45 | %18 | %33 | %74 |
| Nişancı | %72 | %55 | %56 | – | %80 | %45 | %45 | %89 |
| Otacı | %55 | %28 | %55 | %20 | – | %17 | %30 | %76 |
| Bozan | %78 | %70 | %82 | %55 | %83 | – | %52 | %100 |
| Alazcı | %67 | %50 | %67 | %55 | %70 | %48 | – | %81 |
| Boran | %15 | %30 | %26 | %11 | %24 | %0 | %19 | – |

#### 4'e 4

Takımda en fazla bir Şifacı vardı. Tablo, o uzmanlıktan rakibinden fazla bulunduran takımın ne sıklıkla kazandığını gösteriyor.

|  | Anıt, sıradan | Anıt, eşsiz | Sancak, sıradan | Sancak, eşsiz | Sv 65 Anıt | Sv 65 Sancak |
|---|---|---|---|---|---|---|
| Sur Bekçisi | %59 | %64 | %69 | %79 | %55 | %71 |
| Zırh Yaran | %37 | %35 | %32 | %28 | %35 | %32 |
| Ağu Ustası | %44 | %41 | %42 | %35 | %42 | %54 |
| Keskin Nişancı | %52 | %53 | %53 | %59 | %52 | %36 |
| Otacı | %46 | %42 | %44 | %43 | %41 | %37 |
| Büyübozan | %51 | %52 | %55 | %54 | %54 | %66 |
| Alazcı | %38 | %41 | %68 | %60 | %45 | %53 |
| Boran Bilgesi | %75 | %71 | %38 | %42 | %75 | %49 |

- **Sur Bekçisi** iki savaşta da güçlü olan tek uzmanlık.
- **Zırh Yaran** takımına en az yarayan. Ağu Ustası da ortalamanın altında.
- **Boran Bilgesi** Anıt'ta açık ara birinci, Sancak'ta ortalamanın altında.
- **Alazcı** tam tersi: Sancak'ta çok iyi, Anıt'ta zayıf.

Sonra rastgele kurulmuş takımların savaşlarını, büyücü ve Şifacılara Can puanı verip tekrarladım (nedeni 4. bölümde):

|  | Anıt: hazır puan | Anıt: düzeltilmiş | Sancak: hazır puan | Sancak: düzeltilmiş |
|---|---|---|---|---|
| Sur Bekçisi | %52 | %49 | %65 | %62 |
| Zırh Yaran | %37 | %34 | %36 | %33 |
| Ağu Ustası | %44 | %39 | %39 | %35 |
| Keskin Nişancı | %49 | %49 | %50 | %45 |
| Otacı | %45 | %46 | %47 | %44 |
| Büyübozan | %47 | %48 | %49 | %48 |
| Alazcı | %49 | %58 | %70 | %79 |
| Boran Bilgesi | %77 | %77 | %45 | %56 |

- **Can verilince büyücüler takımda daha da öne çıkıyor.** Alazcı Sancak'ta %70'ten %79'a, Boran Bilgesi %45'ten %56'ya yükseliyor.
- **Şifacılarda belirgin fark yok.**
- **Zırh Yaran** yine en sonda.

#### Yaratığa karşı

Sv 65 karakter, sıradan +7 eşyayla:

|  | Çetin | Yaman | Kule 60 | Kule 80 | Kule 100 |
|---|---|---|---|---|---|
| Sur Bekçisi | %100 | %92 | %62 | %6 | %0 |
| Zırh Yaran | %100 | %100 | %100 | %44 | %2 |
| Ağu Ustası | %100 | %100 | %100 | %83 | %42 |
| Keskin Nişancı | %100 | %100 | %100 | %98 | %83 |
| Otacı | %100 | %92 | %21 | %0 | %0 |
| Büyübozan | %98 | %81 | %85 | %8 | %0 |
| Alazcı | %81 | %44 | %8 | %0 | %0 |
| Boran Bilgesi | %94 | %52 | %10 | %0 | %0 |

- **Çetin bölümler** herkes için kolay.
- **Kule'nin 100. katını** sıradan eşyayla yalnız Keskin Nişancı ve bazen Ağu Ustası geçiyor.
- **Eşsiz eşyayla hepsi kolaylaşıyor.** Kule 100 dahil her yer %98–100. Tek istisna Otacı, Kule 100'de %31.
- **Alazcı ve Boran'ın Yaman'daki düşük sonucu** eksik Can puanından. 4. bölümde düzeltilmiş hâli var.
- **Sv 10–60 arasında zorluk yok.** Sıradan +7 eşyayla 10 seviye yüksek yaratıklar bile neredeyse hep yenildi. Eşyalar +3'e düşünce iş zorlaşıyor: Otacı bu savaşların yaklaşık üçte birini kaybediyor. Zırh Yaran ise Sv 20'den sonra hemen hepsini kazanıyor.

#### Uzmanlıktan önce: Sv 2–9

Uzmanlık Sv 10'da açılıyor, bu yüzden burada yalnız dört sınıf var. 1'e 1, sıradan eşya:

|  | Sv 2–3 | 4–5 | 6–7 | 8–9 | Hepsi |
|---|---|---|---|---|---|
| Savaşçı | %11 | %31 | %45 | %62 | %37 |
| Suikastçı | %61 | %53 | %50 | %35 | %50 |
| Şifacı | %27 | %17 | %6 | %8 | %15 |
| Büyücü | %100 | %100 | %99 | %95 | %98 |

Yaratığa karşı kazanma oranı:

|  | Kendi seviyesi | 5 seviye yüksek | 10 seviye yüksek | 5 seviye yüksek, +3 eşya | 10 seviye yüksek, +3 eşya |
|---|---|---|---|---|---|
| Savaşçı | %100 | %100 | %95 | %97 | %23 |
| Suikastçı | %100 | %100 | %88 | %91 | %11 |
| Şifacı | %100 | %98 | %44 | %60 | %0 |
| Büyücü | %100 | %100 | %99 | %97 | %38 |

- **Büyücü bu seviyelerde herkesi eziyor.** Eşyalar +7 yerine +3 olunca da %96 kazanıyor. Savaşları öbür sınıfların yaklaşık yarısı kadar sürede bitiriyor. Gizli çarpanlarla ilgisi yok; onlar kapalıyken de sonuç aynı.
- **Şifacı en zayıfı.** 1'e 1'de çok az kazanıyor. Yaratıkta da +7 eşyayla kendinden 10 seviye yükseğe çoğunlukla yenilen tek sınıf. Can puanı vermek de bunu düzeltmiyor.
- **Kendi seviyesindeki yaratıkları** herkes yeniyor.
- **Silahlar düzgün ilerliyor:** yeni açılan sıradan silah çoğunlukla öncekinden iyi. Eşsizlerden Kahraman Bıçağı işe yarıyor; Kahraman Asası ve Sert Tırpan sıradanlardan iyi değil.
- **Meydan Sv 12'de açılıyor,** yani 1'e 1 farkı oyunda şu an görünmüyor. Sv 10'da uzmanlıkla birlikte gizli çarpanlar devreye giriyor ve büyücüyü bastırıyor: çarpansız %77–80 kazanırken bugün %21–49 kazanıyor.
- **Sv 1'i ölçmedim;** test düzeneği Sv 2'den başlıyor.

#### Herkes en iyi kurulumunu kullanırsa

"Oyunun kurulumu kötü seçilmiş olabilir" diye her uzmanlığa daha iyi yetenek, ağaç ve puan aradım. Bulduklarımı ayrı savaşlarda sınadım:

|  | İkisi de oyunun kurulumu | Yalnız kendisi en iyi yapı | İkisi de en iyi yapı | Yaratık: oyunun kurulumu | Yaratık: en iyi yapı |
|---|---|---|---|---|---|
| Sur Bekçisi | %38 | %50 | %35 | %90 | %95 |
| Zırh Yaran | %69 | %82 | %74 | %96 | %98 |
| Ağu Ustası | %72 | %77 | %71 | %99 | %100 |
| Keskin Nişancı | %62 | %55 | %43 | %99 | %99 |
| Otacı | %52 | %71 | %63 | %88 | %88 |
| Büyübozan | %45 | %53 | %48 | %91 | %95 |
| Alazcı | %51 | %55 | %49 | %87 | %90 |
| Boran Bilgesi | %12 | %21 | %16 | %86 | %92 |

- **Uçlar yerinde kaldı.** Zırh Yaran ve Ağu Ustası yine en üstte, Boran Bilgesi yine en altta. Yani bu fark yetenek seçiminden gelmiyor.
- **En çok Otacı ve Zırh Yaran kazandı.** Daha iyi kurulumla 19 ve 13 puan.
- **Keskin Nişancı'da daha iyisini bulamadım.** Oyunun kendi kurulumu benimkinden iyi çıktı, bu yüzden üçüncü sütunda olduğundan zayıf görünüyor.

#### Gizli ayarlar kapalıyken

Oyunda sınıflara göre hasarı değiştiren gizli çarpanlar var. Onlar olmadan 1'e 1:

|  | Bugün, sıradan | Çarpansız, sıradan | Bugün, eşsiz | Çarpansız, eşsiz |
|---|---|---|---|---|
| Sur Bekçisi | %33 | %33 | %61 | %51 |
| Zırh Yaran | %73 | %78 | %69 | %67 |
| Ağu Ustası | %73 | %50 | %58 | %44 |
| Keskin Nişancı | %66 | %61 | %70 | %74 |
| Otacı | %53 | %18 | %60 | %20 |
| Büyübozan | %38 | %15 | %45 | %18 |
| Alazcı | %51 | %90 | %29 | %79 |
| Boran Bilgesi | %13 | %55 | %7 | %46 |

- **Çarpanlar Şifacıları ayakta tutuyor.** Onlar olmadan Otacı %18'e, Büyübozan %15'e düşüyor.
- **Büyücüleri ise bastırıyor.** Çarpansız Alazcı %90, Boran %55 kazanıyor.
- Yani çarpanları tek başına kaldırmak çözüm değil; dengesizliğin yerini değiştiriyor.

### 2. Seviye

| Kaç seviye üstte | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Kazanma | %57 | %61 | %67 | %71 | %74 | %80 | %83 | %84 |

- **Bir seviye üstünlük** kazanmayı %57'ye, beş seviye %74'e, sekiz seviye %84'e çıkarıyor.
- Düşük seviyelerde bir seviyenin değeri yüksek seviyelerin iki katı.

#### Ani sıçramalar

Her seviyeyi tek tek denediğimde bazı sınıfların bir seviyede birden değiştiğini gördüm. Aynı seviyeleri gizli çarpanlar kapalıyken de koştum:

|  | Bugün: Sv 19 | Sv 20 | Sv 62 | Sv 63 | Çarpansız: Sv 19 | Sv 20 | Sv 62 | Sv 63 |
|---|---|---|---|---|---|---|---|---|
| Sur Bekçisi | %49 | %30 | %50 | %45 | %34 | %33 | %52 | %42 |
| Zırh Yaran | %83 | %74 | %72 | %47 | %63 | %81 | %97 | %95 |
| Ağu Ustası | %91 | %95 | %52 | %33 | %70 | %54 | %40 | %40 |
| Keskin Nişancı | %30 | %76 | %88 | %36 | %69 | %62 | %68 | %68 |
| Otacı | %77 | %39 | %37 | %49 | %5 | %7 | %12 | %25 |
| Büyübozan | %29 | %5 | %65 | %81 | %10 | %9 | %7 | %7 |
| Alazcı | %36 | %53 | %28 | %92 | %92 | %90 | %84 | %85 |
| Boran Bilgesi | %5 | %27 | %8 | %17 | %57 | %63 | %39 | %38 |

- **Sv 20'de** Keskin Nişancı %30'dan %76'ya fırlıyor, Otacı %77'den %39'a düşüyor.
- **Sv 63'te** Alazcı %28'den %92'ye çıkıyor, Keskin Nişancı %88'den %36'ya iniyor.
- **Çarpanlar kapalıyken bu büyük sıçramalar yok.** Kalan en büyük fark 18 puan; bugün 64 puanı buluyor.

### 3. Eşya

#### Artılar ne kazandırıyor

| Bir artı kazandırıyor | Sv 16–36 | Sv 46–65 | Hepsi |
|---|---|---|---|
| Silah | +4,0 (±0,3) | +3,2 (±0,3) | +3,4 (±0,2) |
| Zırhın beş parçası birden | +4,3 (±0,3) | +6,6 (±0,3) | +5,3 (±0,2) |
| Takıların hepsi birden | +27,8 (±1,0) | +20,4 (±0,8) | +23,3 (±0,6) |
| Kalkan | +1,5 (±0,4) | +1,5 (±0,4) | +1,4 (±0,3) |
| Bir seviye | +12,5 (±0,4) | +6,3 (±0,4) | +9,4 (±0,3) |

- **Takılar en değerlisi,** ama en fazla +3 oluyorlar ve altı parça birden yükseliyor.
- **+8 ve +9 silah gösterişli ama az kazandırıyor.** +7'den +9'a çıkmak yaklaşık bir seviye kadar güç veriyor. Közsüz denemede ikisinin üst üste tutma ihtimali binde bir.
- **Zırhta +3, +6 ve +9 basamakları önemli.** Aradaki artılar az fark ettiriyor.

| +1'e göre | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 |
|---|---|---|---|---|---|---|---|---|---|
| Silah | 0 | +2 | +8 | +11 | +15 | +16 | +21 | +25 | +29 |
| Zırh takımı | 0 | +1 | +14 | +16 | +16 | +29 | +30 | +32 | +46 |

#### Eşsiz parça ne kazandırıyor

Karakterin yalnız silahını eşsiz +5 yaptım, rakip sıradan +7'de kaldı. Kazanma oranı bu kadar değişti:

|  | Sv 10–16 | 20–26 | 30–36 | 40–46 | 50–56 | 60–65 |
|---|---|---|---|---|---|---|
| Sur Bekçisi | +38 | +75 | +54 | +40 | +52 | +44 |
| Zırh Yaran | −6 | −22 | +29 | +14 | +12 | +28 |
| Ağu Ustası | −15 | −6 | +12 | +1 | −1 | +29 |
| Keskin Nişancı | +44 | +18 | +23 | +10 | +10 | +17 |
| Otacı | +24 | +38 | +40 | +34 | +20 | +27 |
| Büyübozan | +54 | +51 | +33 | +29 | +28 | +17 |
| Alazcı | +5 | +18 | +13 | +9 | +12 | +11 |
| Boran Bilgesi | +9 | +17 | −1 | +1 | +3 | +4 |

Aynısını yalnız takılarla yaptım:

|  | Sv 10–16 | 20–26 | 30–36 | 40–46 | 50–56 | 60–65 |
|---|---|---|---|---|---|---|
| Sur Bekçisi | +38 | +73 | +58 | +54 | +66 | +55 |
| Zırh Yaran | +14 | +35 | +33 | +31 | +22 | +41 |
| Ağu Ustası | +48 | +10 | +31 | +31 | +19 | +47 |
| Keskin Nişancı | +83 | +28 | +30 | +23 | +23 | +32 |
| Otacı | +25 | +44 | +52 | +40 | +43 | +53 |
| Büyübozan | +61 | +68 | +62 | +49 | +53 | +32 |
| Alazcı | +53 | +54 | +53 | +49 | +58 | +47 |
| Boran Bilgesi | +79 | +68 | +77 | +52 | +55 | +62 |

- **Eşsiz silah en çok Sur Bekçisi'ne,** en az Boran Bilgesi'ne yarıyor.
- **Zırh Yaran'ın Sv 27'den önce işe yarar çift el eşsizi yok.** O seviyelerde sıradan silahı daha iyi. Tek el Sancak Palası (Sv 10) ise ona da çok yarıyor.
- **Ağu Ustası'nda eşsiz silah Sv 60'a kadar az işe yarıyor.** Sv 10–23'te sıradan silahı daha iyi. Sv 26–56'da eşsizin kazancı en çok 16 puan, Sv 60'tan sonra 23–38.
- **Eşsiz takı** her sınıfta ve her seviyede güçlü. Bunu böyle istediğini biliyorum.

#### Hangi silah iyi, hangisi kötü

Etki, o seviye aralığında giyilebilen silahların ortalamasına göredir.

**Sv 16–36**

|  | En iyi eşsizler | En iyi sıradanlar | Zayıf kalan eşsizler |
|---|---|---|---|
| Sur Bekçisi | Satır Balta (+76), Eğri Pala (+75), Sancak Palası (+63), Başbuğ Topuzu (+61) | Kanatlı Mızrak (+15), Çift Yüz Balta (+13) | Kül Dilimi Kılıç (−20) |
| Zırh Yaran | Yalman Balta (+86), Ocak Yaran Gürz (+86), Örs Darbesi (+77), Serap Tığı (+75) | Ağır Çekiç (+24), Üç Dişli Mızrak (+23) | Çamuryaran Balta (−6) |
| Ağu Ustası | Ayaz Siperi (+32), Av Bıçağı (+31), Karakanat Hançer (+17) | İnce Hançer (+13), Gölge Hançeri (+10) | Kıymık Hançer (−37), Kahraman Bıçağı (−8) |
| Keskin Nişancı | Bileşik Yay (+56), Kabuk Yayı (+35), Boynuz Yay (+33), Boynuz Arbalet (+1) | Arbalet (0), Hafif Arbalet (−11) | Çelik Arbalet (−15), Tolun Yayı (−3) |
| Otacı | Kam Tokmağı (+46), Ak Yemin Asası (+45), Gök Kurt Çekici (+43), Güneş Asası (+13) | Hacı Asası (−1), Dikenli Gürz (−5) | Sert Tırpan (−23) |
| Büyübozan | Gök Kurt Çekici (+47), Kam Tokmağı (+32), Ak Yemin Asası (+31), Mabet Asası (+24) | Demir Yıldız (−2), Hacı Asası (−5) | Sert Tırpan (−20) |
| Alazcı | Fırtına Asası (+34), Kor Kertenkele (+28), Öz Asası (+14), Kızıl Ocak Asası (+8) | Meşe Asa (+8), Simya Asası (−9) | Kahraman Asası (−18), Buzul Taç Asası (−12) |
| Boran Bilgesi | Fırtına Asası (+28), Öz Asası (+17), Kor Kertenkele (+6), Yalvaç Kurt Asası (+3) | Meşe Asa (+2), Simya Asası (−8) | Kahraman Asası (−16), Buzul Taç Asası (−6) |

**Sv 46–65**

|  | En iyi eşsizler | En iyi sıradanlar | Zayıf kalan eşsizler |
|---|---|---|---|
| Sur Bekçisi | Gökyaran Kılıç (+62), Partizan Mızrak (+49), Vahran Mızrağı (+45), Başbuğ Topuzu (+42) | Kanatlı Mızrak (−2), Dilimli Topuz (−3) | Kül Dilimi Kılıç (−27) |
| Zırh Yaran | Çığ Baltası (+49), Yalman Balta (+44), Karanlık Tırpan (+39), Ocak Yaran Gürz (+34) | Kemik Balta (+10), Üç Dişli Mızrak (+7) | Çamuryaran Balta (−24), Dev Örs Çekici (−6) |
| Ağu Ustası | Serap Hançeri (+22), Çapulcu Dişi (+20), Av Bıçağı (+18), Eğri Hançer (+17) | Gölge Hançeri (+5), İnce Hançer (−2) | Kıymık Hançer (−51), Kahraman Bıçağı (−8) |
| Keskin Nişancı | Kabuk Yayı (+34), Boynuz Yay (+29), Kartal Arbaleti (+19), Çelik Yay (+18) | Arbalet (−8), Kamış Yay (−9) | – |
| Otacı | Gök Kurt Çekici (+26), Kam Tokmağı (+23), Bozkurt Çekici (+20), Ak Yemin Asası (+9) | Kemik Ezen Topuz (−5), Demir Yıldız (−6) | Sert Tırpan (−14), Güneş Asası (0) |
| Büyübozan | Gök Kurt Çekici (+23), Bozkurt Çekici (+21), Kam Tokmağı (+17), Ak Yemin Asası (+13) | Kemik Ezen Topuz (−5), Dikenli Gürz (−9) | Sert Tırpan (−11), Sarsan Topuz (−1) |
| Alazcı | İksir Rün Asası (+17), Kor Kertenkele (+16), Kor Asası (+14), Fırtına Asası (+13) | Meşe Asa (+3), Vaha Asası (0) | Kahraman Asası (−14), Yalvaç Kurt Asası (−12) |
| Boran Bilgesi | Fırtına Asası (+15), Kızıl Ocak Asası (+11), Öz Asası (+7), Kor Kertenkele (+6) | Meşe Asa (+6), Vaha Asası (+4) | Kahraman Asası (−12), Buzul Taç Asası (−5) |

- **Düşük seviyeli bazı eşsizler oyun sonuna kadar en iyilerde kalıyor:** Boynuz Yay ve Fırtına Asası, ikisi de Sv 15.
- **Kendi seviyesindeki sıradan silahlardan iyi olmayanlar:** Kül Dilimi Kılıç, Çamuryaran Balta, Kahraman Asası, Buzul Taç Asası, Sert Tırpan ve Çelik Arbalet.
- **Kıymık Hançer** en zayıf eşsiz. Olduğu gibi kalmasını istemiştin, bunu yalnız bilgi olarak yazıyorum.

#### Kalkan

|  | En iyiler | En zayıflar |
|---|---|---|
| Sur Bekçisi | Kabuk Siper (+25), Sancak Muhafızı (+14), Beyler Siperi (+13) | Ahşap Kalkan (−34), Yüzbaşı Muhafız Kalkanı (−31), Yuvarlak Kalkan (−22) |
| Otacı | Kabuk Siper (+37), Sancak Muhafızı (+36), Beyler Siperi (+32) | Ahşap Kalkan (−25), Yüzbaşı Muhafız Kalkanı (−19), Küçük Kalkan (−18) |
| Büyübozan | Kabuk Siper (+42), Sancak Muhafızı (+32), Beyler Siperi (+26) | Ahşap Kalkan (−23), Yüzbaşı Muhafız Kalkanı (−21), Küçük Kalkan (−14) |

**Kabuk Siper Sv 3'te takılabiliyor ve Sv 65'e kadar en iyi kalkan.** Sv 41'lik Sancak Muhafızı'nı bile geçiyor. Yüzbaşı Muhafız Kalkanı ise en zayıf sıradanlar kadar kötü.

#### Takılar

**En iyi eşsiz takılar**

|  | Savaşçı ve Suikastçı | Büyücü | Şifacı |
|---|---|---|---|
| Kolye | Element Kolyesi (+30), Savaşçı Kolyesi (+26), Demir Kolye (+26), Taurus Kolyesi (+25) | Element Kolyesi (+26), Draki Kolyesi (Büyü) (+25), Draki Kolyesi (Çeviklik) (+18), Taurus Kolyesi (+18) | Element Kolyesi (+23), Draki Kolyesi (Güç) (+22), Demir Kolye (+22), Draki Kolyesi (Büyü) (+21) |
| Kemer | Cam Kemer (+22), Işıklı Yaşam Kemeri (+16), Adalet Kemeri (+16), Demir Kemer (+14) | Cam Kemer (+24), Demir Kemer (+20), Pontus Kemeri (+17), İskelet Kemer (+10) | Cam Kemer (+31), Demir Kemer (+15), Kurukafa Dizisi (+15), Pontus Kemeri (+12) |
| Küpe | Lillime Küpesi (+21), Ölü Kral Küpesi (+19), Rahip Küpesi (+15), Kokatris Küpesi (+12) | Ölü Kral Küpesi (+20), Lillime Küpesi (+17), Akik Küpe (+15), Gizli Gümüş Küpe (+12) | Lillime Küpesi (+21), Rahip Küpesi (+16), Ölü Kral Küpesi (+13), Minotor Küpesi (+12) |
| Yüzük | Felankor Yüzüğü (+37), Yaşam Yüzüğü (+25), Cesaret Yüzüğü (+12), Büyü Yüzüğü (+9) | Felankor Yüzüğü (+34), Alev Yüzüğü (+18), Büyü Yüzüğü (+16), Imir Yüzüğü (+14) | Felankor Yüzüğü (+33), Cesaret Yüzüğü (+18), Yaşam Yüzüğü (+8), Alev Yüzüğü (+8) |

**Beklenenden zayıf kalan eşsiz takılar**

|  | Savaşçı ve Suikastçı | Büyücü | Şifacı |
|---|---|---|---|
| Kolye | Lupus Kolyesi (−5), Lycaon Kolyesi (−3), Güç Tılsımı (0) | Çeviklik Tılsımı (−14), Rahip Kolyesi (−5), Güç Tılsımı (−4) | Çeviklik Tılsımı (−11), Lobo Kolyesi (−2), Lycaon Kolyesi (−2) |
| Kemer | – | Elf Kemeri (−1), Adalet Kemeri (+2) | Elf Kemeri (−4), Adalet Kemeri (0) |
| Küpe | Opal Küpe (+2) | Opal Küpe (−3) | Suikastçı Küpesi (+1), Elf Metali Küpe (+2) |
| Yüzük | Kekuri Yüzüğü (−10), Imir Yüzüğü (+3), Alev Yüzüğü (+3) | Kekuri Yüzüğü (−13) | Kekuri Yüzüğü (−11), Imir Yüzüğü (−1), Büyü Yüzüğü (+3) |

- **Felankor Yüzüğü** herkes için en iyi yüzük, **Cam Kemer** en iyi kemer.
- **Kekuri Yüzüğü** en zayıf sıradan yüzük olan Gümüş Yüzük kadar kötü.
- **Lupus Kolyesi, Lycaon Kolyesi ve Elf Kemeri** iyi bir sıradan takıdan farksız.

**Zayıf takılar**

İstediğin %30, %40 ve %60 gücündeki takıların ortalaması:

|  | Sıradan | %30’luk | %40’lık | %60’lık | Eşsiz |
|---|---|---|---|---|---|
| Kolye | −5 | −11 | −5 | −2 | +10 |
| Kemer | −6 | −8 | −6 | −1 | +12 |
| Küpe | −6 | −5 | −2 | +1 | +11 |
| Yüzük | −5 | −11 | −8 | −2 | +11 |

- **%60'lıklar** sıradan takılardan biraz iyi.
- **%40'lıklar** sıradanlarla yaklaşık aynı.
- **%30'luklar** kolye ve yüzükte sıradanlardan belirgin zayıf.
- Bunları Sv 16'dan başlayarak denedim. Asıl kullanılacakları daha düşük seviyelere bakmadım.

#### Zırh takımları

| Kazanmaya etkisi | 1. (Sv 1+) | 2. | 3. | 4. | 5. | 6. (en üst) | Eşsiz 7. set | Eşsiz 8. set |
|---|---|---|---|---|---|---|---|---|
| Savaşçı, Sv 16–36 | −20 | −8 | +8 | +20 | – | – | – | – |
| Savaşçı, Sv 46–65 | – | – | – | −29 | −3 | −5 | +17 | +30 |
| Suikastçı, Sv 16–36 | −30 | −6 | +8 | +26 | – | – | – | – |
| Suikastçı, Sv 46–65 | – | – | – | −25 | −15 | +3 | +22 | +37 |
| Şifacı, Sv 16–36 | −24 | −9 | +11 | +21 | – | – | – | – |
| Şifacı, Sv 46–65 | – | – | – | −27 | −9 | −1 | +14 | +46 |
| Büyücü, Sv 16–36 | −26 | −5 | +4 | +28 | – | – | – | – |
| Büyücü, Sv 46–65 | – | – | – | −26 | −17 | 0 | +25 | +47 |

- **Her yeni takım öncekinden güçlü.** Tek istisna savaşçının 6. takımı; 5.'den daha iyi çıkmadı.
- **Eşsiz zırh Sv 55'te başlıyor.** Sıradan +7 zırhın yerine eşsiz +5 giymek Sv 56'da ortalama 18, Sv 60–65'te 30 puan kazandırıyor.

#### Eksik basamaklar

Bir sınıfın uzun süre yeni sıradan silah bulamadığı yerler: (Bu ölçümden sonra düşük ve orta seviyeye sekiz silah eklendi: `03_ESYALAR.md` 3.15. Tablo ekleme öncesini gösterir.)

| Silah | Sıradan basamaklar (Sv) | Boşluk |
|---|---|---|
| Hançer | 1, 10, 18 | 18'den sonra hiç yok |
| Asa (büyücü) | 1, 4, 8, 11, 18, 43 | 18–43 arası |
| Şifacı silahları | 1, 3, 8, 12, 24, 29, 45 | 29–45 arası |
| Yay ve arbalet | 1, 5, 8, 18, 21, 29, 44 | 29–44 arası |
| Tek el kılıç | 1, 43 | 1–43 arası (aradaki seviyelerde tek el balta, mızrak ve topuz var) |

Ayrıca Sv 1'lik Meşe Asa, oyun sonunda Sv 43'lük Vaha Asası kadar iyi.

### 4. Yetenek ve nitelik puanı

#### Yetenekler, 1'e 1

Karakterlere rastgele yetenekler verip hangisinin kazandırdığına baktım.

|  | En çok kazandıranlar | En çok kaybettirenler |
|---|---|---|
| Sur Bekçisi | Taşkın Öfke (+15), Shock (+15), Wink (+3) | Provoke (−11), Taş Duruş (−7), Güç Toplama (−5), Binding (−4) |
| Zırh Yaran | Kırpma (+11), Taşkın Öfke (+10), Yarma (+9), Shock (+8) | Güç Toplama (−9), Güçlenme (−9), Vuruş (−8), Pain Killer (−7) |
| Ağu Ustası | Ölümcül Saplama (+36), Delip Geçme (+18), Thrust (+16), Cut (+16) | Kurt Gözü (−24), Arınma (−14), Korunma 2 (−13), Saklanma (−13) |
| Keskin Nişancı | Engerek Oku (+39), Fire Arrow (+24), Shadow Shot (+16), Zehirli Ok (+15) | Kurt Gözü (−32), Arınma (−15), Korunma 2 (−13), Kurt Gücü (−11) |
| Otacı | Ölümsüz Mühür (+6), Complete Heal (+6), Collision (+5) | Restore (−6), Greater Heal (−3), Demir Kalkan (−3) |
| Büyübozan | Helis (+23), Complete Heal (+19), Collision (+9), Group Complete Heal (+8) | Restore (−9), Sleep (−9), Atak Kır (−9), Zihin Bulandırma (−8) |
| Alazcı | Ateş Duvarı (+38), Fire Impact (+20), Göktaşı Düşüşü (+18), Ice Comet (+13) | Solid (−14), Hell Fire (−10), Ateş Direnci II (−9), Glacier Nova (−9) |
| Boran Bilgesi | Ice Comet (+19), Yıldırım Çarpması (+15), Ice Arrow (+12), Lightning Bolt (+12) | Solid (−12), Shock (−7), Lightning (−7), Chill (−7) |

#### Yetenekler, yaratığa karşı

|  | En çok kazandıranlar | En çok kaybettirenler |
|---|---|---|
| Sur Bekçisi | Sacrifice (+20) | Binding (−4) |
| Zırh Yaran | Taşkın Öfke (+6) | Güç Toplama (−4), Güçlenme (−3) |
| Ağu Ustası | Vampiric Touch (+11), Minor Healing (+11), Ölümcül Saplama (+7), Blood Drain (+7) | Kurt Gözü (−8), Gölge Pusu (−5), Arınma (−5) |
| Keskin Nişancı | Engerek Oku (+12), Minor Healing (+11), Patlayıcı Ok (+10) | Kurt Gözü (−8), Arınma (−7), Korunma 2 (−4) |
| Otacı | Ölümsüz Mühür (+19), Complete Heal (+15), Group Complete Heal (+14), Group Heal (+5) | Superioris (−8), Resist (−6), Steel Skin (−6) |
| Büyübozan | Group Complete Heal (+20), Complete Heal (+19), Group Heal (+4) | Can Sömürüsü (−7), Toplu Zırh Kır (−7), Sleep (−7) |
| Alazcı | Göktaşı Düşüşü (+7), Glacier Nova (+5) | belirgin yok |
| Boran Bilgesi | Zincir Yıldırım (+9), Yıldırım Halkası (+6), Glacier Nova (+5) | belirgin yok |

- **Kurt Gözü** iki sınıfta da en çok kaybettiren yetenek. Yalnız görünmez düşmana karşı işe yarıyor, geri kalan savaşlarda bir yuva harcıyor.
- **Tek yetenek çok şey belirliyor:** Engerek Oku, Ateş Duvarı ve Ölümcül Saplama tek başına 35 puandan fazla kazandırıyor. Bunları almayan karakter çok geride kalıyor.
- **Arınma, Saklanma, Restore ve Solid** gibi koruma ve yardım yetenekleri 1'e 1'de zarar ettiriyor. Takımda işe yarayabilirler.
- **Yaratığa karşı** yetenek seçimi az fark ettiriyor. En değerliler can yenileyenler.

#### Nitelik puanları

|  | Yaman: hazır puan | Can verilince | Kule 60: hazır puan | Can verilince | Kule 80: hazır puan | Can verilince |
|---|---|---|---|---|---|---|
| Otacı | %92 | %100 | %21 | %69 | %0 | %6 |
| Büyübozan | %81 | %92 | %85 | %98 | %8 | %33 |
| Alazcı | %44 | %90 | %8 | %65 | %0 | %2 |
| Boran Bilgesi | %52 | %92 | %10 | %71 | %0 | %0 |

- **Büyücüye Can şart.** Hazır kurulum büyücünün bütün puanını Büyü ve Zekâ'ya veriyor. Üçte birini Can'a verince Yaman'da kazanma iki katına yakın artıyor.
- **Kule'nin 80. katı yine kapalı.** Can verince de büyücüler ve Otacı orayı sıradan eşyayla geçemiyor. Sur Bekçisi de geçemiyor, yani bu yalnız onların sorunu değil.
- **Puanı oyuncu kendi dağıtıyor,** yani oyuncular bundan doğrudan etkilenmiyor. Ama oyundaki yapay büyücü rakipler ve takım arkadaşları bu yüzden gereğinden dayanıksız.
- 1'e 1 sonuçları değişmiyor, çünkü orada oyun büyücülere zaten bol Can veriyor.

### 5. Etkinlikler ve oynanmış karakterler

- **Eşit eşyayla etkinlikler fazla kolay.** Akın, Yarık, Mühür, Avcı Seferi ve Kristal Nöbeti savaşlarında kazanma neredeyse her sınıfta %100.
- **64 karakteri Sv 1'den 65'e oynattım.** Hepsi 19–21. günde 65 oldu ve hiçbiri oyundan bedava köz bulmadı. Silahları çoğunlukla +6'da kaldı.
- **Kristal Nöbeti'nde haksız kayıp var.** Tek başına giren oyuncu bütün savaşlarını kazandığı hâlde 384 Nöbet'in 244'ünü kaybetti. Yapay partilerden biri payını bitiremiyor.

Hepsinin ayrıntısı ayrı raporda: "64 karakter, 1'den 65'e".

### 6. Önerilerim

Hiçbirini uygulamadım.

1. **Gizli çarpanların sıçramalarını yumuşat.** Sv 19–20 ve 62–63'te değerler bir anda değil, birkaç seviyeye yayılarak değişsin. En büyük kazanç burada.
2. **Boran Bilgesi'ni 1'e 1'de güçlendir.** Anıt'taki üstünlüğü biraz azaltılabilir.
3. **Zırh Yaran'ı 1'e 1'de biraz kıs, takımda biraz güçlendir.** Ağu Ustası'nın 1'e 1'deki gücü de biraz azalabilir.
4. **Sıradan silah boşluklarını doldur.** Önce hançer (Sv 30 ve 45) ve büyücü asası (Sv 28 ve 36).
5. **Zayıf eşsizleri elden geçir:** Kekuri Yüzüğü, Sert Tırpan, Kahraman Asası, Kül Dilimi Kılıç, Çamuryaran Balta, Yüzbaşı Muhafız Kalkanı.
6. **Kabuk Siper'e bak.** Sv 3 kalkanı oyun sonuna kadar en iyisi kalıyor. İstemiyorsan seviyesini yükselt.
7. **Kristal Nöbeti'nde yapay partilerin payını oyuncuya kayıp yazma.**
8. **Yapay büyücülere Can puanı ver.** Yaman'daki zayıflıkları büyük ölçüde bununla kapanıyor.
9. **Kule'nin 80. katından sonrasına karar ver.** Sıradan eşyayla yalnız Keskin Nişancı ve Ağu Ustası rahat geçiyor, eşsiz eşyayla herkes geçiyor. Böyle olsun istiyor musun?

### Bilmen gerekenler

- **Şans payı:** 1'e 1 tablolarında genel ortalamalar yaklaşık ±2, seviye dilimleri ±5 puan. 4'e 4'te ±4, kim kimi yeniyor tablosunda ±10, Yaman ve Kule'de ±14.
- Skill sayfandaki 69 düzenlemeyi oyuna işlenmiş saydım.
- Yetenek ve eşya etkileri, rastgele kurulmuş karakterlerin savaşlarından hesaplandı.
- Savaşlar oyunun kural motorunda yapıldı. Ekranda ve telefonda denenmedi, yeni APK çıkarmadım.
