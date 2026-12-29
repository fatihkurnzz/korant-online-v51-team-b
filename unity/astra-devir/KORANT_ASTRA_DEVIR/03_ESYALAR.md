# 3. Eşyalar

## 3.1 Dosyalar
| Dosya | İçinde |
|---|---|
| `veri/esyalar.json` | 483 eşyanın her derecesi, her artısı, su verilmiş ve verilmemiş hâli: 10.528 satır |
| `tablolar/esyalar/silahlar.csv`, `kalkanlar.csv`, `zirhlar.csv`, `takilar.csv` | Aynı bilgi tablo olarak |
| `tablolar/esyalar/*_KATALOG.md` | Okunur katalog (su verilmemiş hâl) |
| `tablolar/esyalar/esya_kaynaklari.csv` | Her eşyanın nereden düştüğü ve şansı |
| `veri/gorev_setleri.json`, `tablolar/esyalar/gorev_setleri.csv` | Görev setlerinin her parçası ve değerleri (3.16) |
| `veri/yan_statlar.json`, `veri/takim_bonuslari.json`, `veri/yukseltme.json` | Yan stat aralıkları, takım bonusları, yükseltme sabitleri |

Sayım: 115 silah, 14 kalkan, 160 zırh parçası, 194 takı (68 asıl, 126 zayıf benzer; 3.14). **Değerleri formülden yeniden üretmeye çalışma; tablodaki sayıyı kullan.** Formüller yalnız açıklama içindir.

## 3.2 Kimlikler
- `w:tür:n` silah, `s:tür` başlangıç silahı ve kalkanı, `a:sınıf:kademe:parça` zırh, `j:tür:n` takı, `j:ad:n` boss takısının zayıf benzeri (3.14), `u:ad` eşsiz (beyden ya da özel yaratıktan).
- Tek bir eşya nesnesi şunları taşır: kimlik, derece (0 Standart, 1 Nadir, 2 Eşsiz), artı, su verilmiş mi (0/1), yan stat zarının sayısı.

## 3.3 Yuvalar ve kuşanma
| Yuva | Ne takılır |
|---|---|
| Sağ el | Her silah |
| Sol el | Kalkan ya da ikinci tek el silah |
| Baş, gövde, omuz, el, ayak | Zırh parçaları |
| 2 küpe, kolye, 2 yüzük, kemer | Takılar |

- **Çift el silah** sol eli kapatır.
- **Tek el silah ve sol el boş:** sağ elin saldırısı ve büyüsü x1,5 (ek element hasarı büyümez). Sol eldeki eşyanın şartı tutmuyorsa sol el boş sayılır, çarpan yine geçer.
- **Sol elde ikinci silah:** Savaşçı ve Şifacı saldırının, büyünün ve ek element hasarının yarısını alır. Suikastçı saldırının tamamını, ek element hasarının yarısını alır.
- **Kuşanma seviyesi** karakter seviyesidir. Takıların kuşanma seviyesi 1'dir; "düşme seviyesi" yalnız nereden düştüğünü anlatır.
- **Kuşanma şartı** (Güç ya da Çeviklik) artıyla birlikte büyür. Sayılan değer: sınıfın taban niteliği + dağıtılan puan + şartsız eşyaların verdiği nitelik. Şartı olan eşyaların niteliği şarta sayılmaz.
- Şartı tutmayan eşya takılı kalabilir ama **hiçbir değer vermez**.

## 3.4 Silah türleri
| Tür | Sınıf | El | Hangi silah savunmasına takılır |
|---|---|---|---|
| Tek el kılıç | Savaşçı | 1 | Kılıç savunması |
| Tek el balta | Savaşçı | 1 | Balta savunması |
| Tek el mızrak | Savaşçı | 1 | Mızrak savunması |
| Tek el gürz | Savaşçı | 1 | Topuz savunması |
| Çift el kılıç | Savaşçı | 2 | Kılıç savunması |
| Çift el balta (teber) | Savaşçı | 2 | Balta savunması |
| Çift el mızrak | Savaşçı | 2 | Mızrak savunması |
| Uzun mızrak | Savaşçı | 2 | Mızrak savunması |
| Çift el gürz | Savaşçı | 2 | Topuz savunması |
| Hançer | Suikastçı | 1 | Hançer savunması |
| Yay | Suikastçı | 2 | Ok savunması |
| Arbalet | Suikastçı | 2 | Ok savunması |
| Topuz | Şifacı / Şaman | 1 | Topuz savunması |
| Şifacı gürzü | Şifacı / Şaman | 1 | Topuz savunması |
| Şifacı asası | Şifacı / Şaman | 1 | Topuz savunması |
| Asa | Büyücü | 2 | Asa savunması |

Kalkan (Savaşçı, Şifacı) savunma, silah savunmaları ve direnç verir.

## 3.5 Statların anlamı
| Stat | Birim | Etkisi |
|---|---|---|
| Saldırı | düz | Fiziksel hasarın temeli |
| Büyü Gücü (büyü saldırısı) | düz | Büyü hasarı, şifa ve kalkanın temeli |
| Savunma | düz | K / (K + savunma) ile hasarı düşürür |
| Can, Mana | düz | Azami değere eklenir |
| Güç, Dayanıklılık, Çeviklik, Zekâ, Büyü Gücü niteliği | puan | `04_SINIFLAR_VE_YETENEKLER.md` 4.3 |
| Vuruş başına ek element hasarı | düz | Her değen vuruştan sonra ek hasar; efektin elementine göre dirence takılır |
| Alev Hasarı, Yıldırım Hasarı, Element gücü | düz | Aynı elementli ağacın büyü gücüne eklenir; Yanık ve kilit şansını da büyütür |
| Kılıç, balta, mızrak, hançer, ok, topuz savunması (**anti-def**) | yüzde | O silah sınıfıyla gelen vuruşu azaltır |
| Ateş, yıldırım, zehir, büyü direnci | **puan** | 1 puan = %0,35 (20 puan = %7) |
| Kilit direnci | yüzde | Sersemleme ve Donma şansını azaltır |
| Kaçınma, yansıtma | yüzde | Yalnız fiziksel ve elementsiz vuruş |
| Can çalma, saldırı yüzdesi | yüzde | |
| İsabet | yüzde | Kaçınmanın tersi (`acc`): fiziksel vuruşta hedefin kaçınmasından düşer. Etki şansına ve büyüye işlemez. Kuşanılan eşya, yan stat ve set bonusu toplanır. Elf Kemeri %20-26, İskelet Kemer ve Kurukafa Dizisi %50 verir |
| Hız | düz | **Askıda, etkisiz** |

Hiçbir eşya buz direnci, asa savunması ya da savunma delme vermez. Kurallarda yerleri vardır, ileride eşya eklenirse çalışır.

**Veri dosyasında yazım:** dirençler 0,20 = 20 puan olarak durur. `direncPuani` ve `direncGercekYuzde` alanları çevrilmiş hâlidir. Silah savunmalarında 0,20 = %20'dir.

**Tavanlar:** her direnç ve her silah savunması tek tek en çok %40. Bir vuruşta toplanan kesinti de en çok %40. Savunma delme ve hasar azaltma en çok %50.

## 3.6 Silah efektleri
| Efekt | Element | Not |
|---|---|---|
| Alev | Ateş | Ateşe zayıf yaratığa düz vuruş da x1,25 |
| Şimşek | Yıldırım | Yıldırıma zayıf yaratığa düz vuruş da x1,25 |
| Zehir | Zehir | Zayıflığı olan yaratık yok |
| Karışık element | yok | Dirence takılmaz |

Efektin ek hasarı artıyla büyür: örneğin Sancak Palası +1'de 10, +9'da 90. Hesabı `02_SAVAS_KURALLARI.md` 2.8'dedir. Efekt silahın kendisine aittir; artı yükselince yeni efekt kazanılmaz.

## 3.7 Dereceler ve yan statlar
| Derece | Zırhta değer çarpanı | Yan stat adedi |
|---|---|---|
| Standart | 1 | 0 |
| Nadir | 1,3 (katsayılar 1,5) | 2 |
| Eşsiz | 1 | 3 |

Silah, kalkan, takı ve eşsizlerde değer tablodan gelir, derece ana değeri değiştirmez; yalnız yan stat adedini değiştirir.

Yan stat havuzu: hız (kapalı), kritik, kritik hasarı, isabet, kilit direnci, güç yüzdesi (saldırı ve büyü), can yüzdesi, savunma yüzdesi. Bir eşyada aynı yan stat iki kez çıkmaz. **Hız askıda olduğu için yeni eşyada hiçbir kademede hız çıkmaz**; havuz fiilen 7 stattır. Değer = orta x (0,8 - 1,2). Eşya +3, +6 ve +9'a ulaşınca taşıdığı yan statlardan rastgele biri yeni bir zar kadar artar (takı +3'te durur, onda yalnız ilki olur). Zarlar eşyanın kendi sayısından üretilir; aynı eşya her açılışta aynı değerleri gösterir.

Orta değerler (kademe 0-7):

| Yan stat | Kademe 0 | Kademe 1 | Kademe 2 | Kademe 3 | Kademe 4 | Kademe 5 | Kademe 6 | Kademe 7 |
|---|---|---|---|---|---|---|---|---|
| Hız (askıda) | 2 | 2 | 3 | 3 | 4 | 5 | 5 | 6 |
| Kritik şansı | %2 | %2,3 | %2,6 | %2,9 | %3,2 | %3,5 | %3,8 | %4,1 |
| Kritik hasarı | %5 | %6 | %7 | %8 | %9 | %10 | %11 | %12 |
| Kilit direnci | %3 | %3,6 | %4,2 | %4,8 | %5,4 | %6 | %6,6 | %7,2 |
| İsabet (hedefin kaçınmasını düşürür) | %3 | %3,6 | %4,2 | %4,8 | %5,4 | %6 | %6,6 | %7,2 |
| Güç yüzdesi (saldırı ve büyü) | %3 | %3,4 | %3,8 | %4,2 | %4,6 | %5 | %5,4 | %5,8 |
| Can yüzdesi | %3 | %3,5 | %4 | %4,5 | %5 | %5,5 | %6 | %6,5 |
| Savunma yüzdesi | %3 | %3,5 | %4 | %4,5 | %5 | %5,5 | %6 | %6,5 |


## 3.8 Takım bonusları
Aynı sınıf ve kademenin zırhından 2, 4 ve 5 parça takınca bonus gelir; üçü birikir.
- 2 parça: Savaşçı ve Suikastçı saldırı, Şifacı can, Büyücü büyü yüzdesi: %4 + kademe başına %1.
- 4 parça: kademe ve sınıfa göre can çalma, kritik hasarı, hasar azaltma, iyileştirme, kritikte yanık, isabet ya da kilit direnci. Dört takımın 4 parça bonusu **yoktur** (tabloda "-"): Ağır Levha (Savaşçı), Zımbalı Gölge (Suikastçı), Kabuk Otacı (Şifacı / Şaman) ve Gümüş Kâhin (Büyücü). Bunlar hız veriyordu, hız kapalı olduğu için kullanıcı kaldırdı (27 Aralık); 2 ve 5 parça bonusları durur. Yerlerine kendiliğinden bonus koyma.
- 5 parça: can ve savunma yüzdesi: %5 + kademe başına %0,8.

| 4 parça bonusu | Kademe 0 | Kademe 1 | Kademe 2 | Kademe 3 | Kademe 4 | Kademe 5 | Kademe 6 | Kademe 7 |
|---|---|---|---|---|---|---|---|---|
| Savaşçı | Can çalma %5 | Kritik hasarı %14 | Hasar azaltma %5 | İyileştirme %12,5 | Kritikte yanık şansı %42 | - | İsabet %14 | Direnç %15 |
| Suikastçı | İyileştirme %8 | Kritikte yanık şansı %33 | - | İsabet %11 | Direnç %12 | Can çalma %8 | Kritik hasarı %24 | Hasar azaltma %7,5 |
| Şifacı / Şaman | İsabet %8 | Direnç %9 | Can çalma %6,2 | Kritik hasarı %18 | Hasar azaltma %6 | İyileştirme %15,5 | Kritikte yanık şansı %48 | - |
| Büyücü | Kritik hasarı %12 | Hasar azaltma %4,5 | İyileştirme %11 | Kritikte yanık şansı %39 | - | İsabet %13 | Direnç %14 | Can çalma %9,2 |


## 3.9 Yükseltme
En çok artı: silah, kalkan ve zırhta **+9**, takıda **+3**. Silah, kalkan ve zırh +1'den, takı +0'dan başlar. Sınır 26 Aralık'ta +10'dan +9'a indi (kullanıcı kararı): +9 eşya yükseltilemez, bir sonraki artısı ve şansı gösterilmez. Eski kayıttaki +10 silah, kalkan ve zırh +9 sayılır ve kayıt açılınca +9 yazılır.

| Hedef artı | Temel şans | Tav Közü ile | Taş adedi | Başarısız olursa |
|---|---|---|---|---|
| +1 | %100 | %100 | 1 | başarısız olmaz |
| +2 | %100 | %100 | 1 | başarısız olmaz |
| +3 | %100 | %100 | 1 | başarısız olmaz |
| +4 | %80 | %100 | 1 | eşya yok olur |
| +5 | %70 | %100 | 1 | eşya yok olur |
| +6 | %60 | %70 | 2 | eşya yok olur |
| +7 | %30 | %40 | 3 | eşya yok olur |
| +8 | %5 | %15 | 5 | eşya yok olur |
| +9 | %2 | %5 | 8 | eşya yok olur |

- **Kullanıcı kararı (27 Aralık 2026):** oranlar tablodaki gibidir ve başarısız olan deneme eşyayı **yok eder**. Artı düşmesi ve "aynı kalma" yoktur. Kuşanılmış eşya yok olursa yuvası boşalır.
- Tav Közü'nün oranı ayrı bir sütundur, çarpanla hesaplanmaz. Şans zaten %100 ise köz kullanılamaz. Köz eşyayı yok olmaktan korumaz, yalnız şansı yükseltir. Bir denemede **1 köz** harcanır.
- **Kullanıcı kararı (28 Aralık 2026): Tav Közü oyuna yalnız gerçek parayla girer.** Oyuncu közü iki yoldan alır: Mağaza'dan gerçek parayla ya da Pazar'da başka oyuncudan akçeyle. Ganimet, sandık, çark, görev, giriş ödülü, etkinlik ve yapıt köz **vermez**; akçe ya da yakutla çalışan dükkânlarda da satılmaz. Yeni bir ödül yazarken köz koyma.
  - Mağaza paketleri (fiyat önerisi, kullanıcı değiştirebilir): 5 köz ₺49 · 20 köz ₺149 · 50 köz ₺299 · 120 köz ₺599. Gerçek ödeme yerel oyunda kapalıdır; köz ancak sunucu ödemeyi doğrulayınca verilir.
  - Pazar: köz deste olarak ilana konur, fiyatı satıcı yazar. Yapay satıcıların birkaç ilanı vardır, tanesi yaklaşık 250.000 akçedir. Yapay oyuncular köz satın almaz.
- **Kırılma Muskası oyundan kaldırıldı; kurma.** Eşyayı koruyan hiçbir malzeme yoktur. Oyuncunun elindeki eski muskalar kayıt açılınca bire bir Tav Közü olur; bu, eski kaydı korumak içindir, yeni bir köz kaynağı değildir.
- Taş, akçe ve köz **her denemede** harcanır; başarısız olunca geri gelmez.
- Tek eşyayı arka arkaya basarak sağ çıkarma ihtimali (+1'den, közsüz / her adımda közlü): +5 %56 / %100, +6 %34 / %70, +7 %10 / %28, +8 %0,5 / %4,2, +9 %0,01 / %0,21.
- Ekranda basmadan önce şans ve "tutmazsa eşya yok olur" uyarısı açıkça yazmalıdır.
- **Sis havasında** (dünyanın hava durumu; savaş durumu değildir) şans, kendisinin %5'i kadar artar; artış en çok 3 puandır.
- Ücret = yuvarla(40 x (kademe + 1) x (şimdiki artı + 1)² x derece payı (1 / 2 / 6)). Ork halkında (Kragmir) %10 indirim vardır. Her satırın ücreti `sonrakiArti.ucretAkce` alanındadır.
- Taş türü eşyanın **derecesine** göredir: Standart Kaba, Nadir İnce, Eşsiz Usta bileği taşı ister. Taş yalnız parçalamadan, ganimetten, ödülden ve tüccardan gelir; **tozdan taş yapımı kaldırıldı**, oyunda toz diye bir malzeme yoktur.
- `a:` zırhında ana değerlerin artı çarpanı: +0'dan +9'a 1 · 1,06 · 1,12 · 1,18 · 1,26 · 1,34 · 1,44 · 1,58 · 1,78 · 2,05. Öbür eşyalarda her artının değeri tabloda ayrı yazar.

**Su verme kaldırıldı.** Oyuncu artık hiçbir eşyaya su veremez; bu işlemi **kurma**. Eskiden su verilmiş eşyalar değerlerini korur, bu yüzden veride `suVerilmis: true` satırları durur (ana değerleri x1,6; tablo değerli eşyalarda yalnız saldırı ya da büyü, savunma, zekâ ve element gücü, `a:` zırhında savunma ve büyü). Yeni oyuncuda böyle bir satır hiç kullanılmaz.

**Satış** = 10 x (kademe + 1) x derece payı (1 / 4 / 40) x (1 + eklenen artı).

**Parçalama** eşyanın kendi derecesindeki bileği taşından verir. Beklenen adet = yuvarla((2 + kademe) x derece payı (1 / 4 / 40) x (1 + eklenen artı x 0,5)) ÷ (Standart 10, Nadir 30, Eşsiz 90). Tam kısmı kesin gelir, küsuratı bir taş daha gelme şansıdır. Yanında satış fiyatının %20'si kadar akçe gelir (en az 1). Her satırın sonucu `parcalama` alanındadır.

## 3.10 Düşme
| | Olağan | Azılı | Yüzbaşı | Bey |
|---|---|---|---|---|
| Eşya | %3 | %25 | %100 | %100 |
| Eşya düşünce Nadir olma | %22 | %40 | %55 | %100 |
| Kaba taş | %1,2 | %10 | %50 | %100 |
| İnce taş | %0,3 | %3 | %20 | %30 |
| Usta taş | - | %0,2 | %2 | %5 |
| Ek Kaba taş (ayrı zar) | yaklaşık %1,2 | yaklaşık %12 | kesin 1 | kesin 1 |
| Mühür | %0,4 | %3 | %10 | - |

- Ek Kaba taş üstteki "Kaba taş" satırından ayrı atılır, ikisi birden gelebilir. Yüzbaşı ve beyde yaklaşık %10 şansla bir taş daha gelir.
- Beyden ayrıca eşsiz %1 (beyin birden çok eşsizi varsa pay aralarında bölünür) ve bir bey nişanı. Belirli eşsizler belirli yaratıklardan ayrıca düşer; azılısında şans 5 kattır. Tam liste `esya_kaynaklari.csv`.
- **Hangi eşya:** önce yaratığın seviyesinden kademe bulunur (3.13). Sonra eşit şansla bir grup seçilir: 7 silah ve kalkan ailesi, her sınıfın her zırh parçası (4 x 5) ve her takı türü ayrı birer gruptur. Grubun içinden de eşit şansla bir eşya seçilir; yalnız 3.11’deki 17 silah 100 kat az gelir. Hazır şanslar `esya_kaynaklari.csv` içindedir.
- **Çetin** turda eşya x1,5, ince taş x2, usta taş x3, eşsiz x2, bey nişanı 2. **Yaman** turda x2, x3, x6, x4, bey nişanı 3. Kaba taş ve mühür şansı değişmez.
- Düşen eşyanın Nadir olma şansı da artar: Çetin'de olağan %45, azılı %65, yüzbaşı ve bey %100; Yaman'da olağan %65, öbürleri %100.
- 60 bey nişanı biriktiren, o beyin eşsizlerinden birini **seçerek** alır; nişanlar harcanır.
- 42 silah ve 4 kalkan **listededir** (`listede: true`); öbür silah ve kalkanlar dolgudur. Listedekiler tüccarda satılmaz (1. seviye olanı hariç), yalnız düşer ve takas edilir. Listedeki silah kendi kademesinden iki kademe üstüne kadar düşer; 50. seviye ve üstü yaratıklardan her kademesi düşer. Dolgu silahın yalnız o kademedeki en yükseği düşer ve en çok iki kademe geride kalır.

## 3.11 Eşsiz eşyalar: kullanıcının kuralı
Kullanıcının sözüyle kural şudur:

1. Bazı eşyalar eşsizdir ve **oyunun başında da takılabilir**. Kuşanma seviyesinin düşük olması hata değildir, yükseltme.
2. **Çok nadirdir.** Ancak oyuna çok emek veren oyuncular bulabilir.
3. **Yükseltmesi zordur**, bu yüzden artısı düşük kalır. Ölçü: bir oyuncu normal silahını +7 yapmışken eşsizini **+5** yapabilmiş olmalıdır (örnek: Sancak Palası +5, 43. seviye normal kılıç +7).
4. Seviyesi düşük ama gücü yüksek eşyalar **eşsiz sayılır**.

**Düşme (kullanıcı kararı, 29 Aralık):** aşağıdaki 17 silah olağan silahtan **100 kat az** gelir. Havuzdan çekilen eşya bu 17’den biriyse yalnız %1 şansla verilir; tutmazsa yerine aynı gruptan, orada yoksa başka gruptan sıradan bir eşya gelir. Düşen eşyanın toplam sayısı azalmaz. Kural eşya havuzunu kullanan her yerde geçerlidir: yaratık ganimeti, günlük ve kip ödülleri, karaborsa, Pazar’ın yapay satıcıları. Kod: `Kurallar_silah.cs`, `NadirOran`, `NadirSilah`, `GanimetSec`. `esya_kaynaklari.csv` içindeki şanslar bu kurala göredir.

Gerçek eşsizlerin (`essiz: true`) düşme şansı değişmedi; erken takılanlarda olağan turda en çok %1’dir.

**Yükseltme:** 3. madde için ayrı bir şans yoktur; bütün eşsizlerin yükseltme şansları normal eşyayla aynıdır (3.9). Gerçek eşsizler pahalı Usta taşı ister. Bu 17 silah ise kendi derecesinin taşını ister (Standart Kaba, Nadir İnce), yani yükseltmesi sıradan silahtan zor değildir. Yeni şansları kullanıcı belirleyecek (`07_ACIK_SORULAR.md` madde 8). O zamana kadar tablodaki sayıları kullan.

### Kural 4'e göre eşsiz sayılanlar
Bu 17 silahın kaydında `essiz: false` yazar; `essizKarari` alanı "eşsiz sayılır" der. Statları, dereceleri ve fiyatları **değişmedi**; yalnız düşme şansları azaldı. Sayılar Nadir +7 değeridir; ikinci sayı vuruş başına ek element hasarı ya da büyünün element gücüdür.

| Eşya | Kimlik | Sınıf | Tür | Kuşanma Sv | Ana değer (+7) | Ek (+7) |
|---|---|---|---|---|---|---|
| Öz Asası | `w:staff:5` | Büyücü | Asa | 21 | Büyü Gücü (büyü saldırısı) 86 | Alev Hasarı (büyünün ateş gücü) 50, Yıldırım Hasarı (büyünün yıldırım gücü) 50 |
| Kor Kertenkele | `w:staff:6` | Büyücü | Asa | 35 | Büyü Gücü (büyü saldırısı) 91 | Alev Hasarı (büyünün ateş gücü) 78 |
| Mabet Asası | `w:pstaff:4` | Şifacı / Şaman | Şifacı asası | 17 | Saldırı 64 | - |
| Güneş Asası | `w:pstaff:6` | Şifacı / Şaman | Şifacı asası | 20 | Saldırı 60 | - |
| Bileşik Yay | `w:bow:5` | Suikastçı | Yay | 10 | Saldırı 105 | Vuruş başına ek element hasarı 70 |
| Boynuz Arbalet | `w:xbow:5` | Suikastçı | Arbalet | 15 | Saldırı 87 | Vuruş başına ek element hasarı 70 |
| Boynuz Yay | `w:bow:6` | Suikastçı | Yay | 15 | Saldırı 116 | Vuruş başına ek element hasarı 70 |
| Çelik Arbalet | `w:xbow:7` | Suikastçı | Arbalet | 25 | Saldırı 105 | Vuruş başına ek element hasarı 70 |
| Av Bıçağı | `w:dagger:1` | Suikastçı | Hançer | 29 | Saldırı 76 | Vuruş başına ek element hasarı 70 |
| Kıymık Hançer | `w:dagger:7` | Suikastçı | Hançer | 34 | Saldırı 88 | Vuruş başına ek element hasarı 90 |
| Eğri Pala | `w:sword:2` | Savaşçı | Tek el kılıç | 20 | Saldırı 89 | Vuruş başına ek element hasarı 90 |
| Satır Balta | `w:axe1:5` | Savaşçı | Tek el balta | 20 | Saldırı 108 | Vuruş başına ek element hasarı 70 |
| Derin Yara Balta | `w:axe1:7` | Savaşçı | Tek el balta | 20 | Saldırı 79 | Vuruş başına ek element hasarı 100 |
| Yalman Balta | `w:axe2:7` | Savaşçı | Çift el balta (teber) | 27 | Saldırı 149 | Vuruş başına ek element hasarı 100 |
| Ocak Yaran Gürz | `w:mace2:7:1` | Savaşçı | Çift el gürz | 30 | Saldırı 169 | Vuruş başına ek element hasarı 140 |
| Başbuğ Topuzu | `w:club1:7` | Savaşçı | Tek el gürz | 35 | Saldırı 106 | Vuruş başına ek element hasarı 70 |
| Örs Darbesi | `w:mace2:7` | Savaşçı | Çift el gürz | 35 | Saldırı 170 | Vuruş başına ek element hasarı 70 |


### Aday olanlar (kullanıcıya sor)
Bu 8 eşya da yaşıtı normallerden belirgin güçlüdür, ama seviyeleri düşük değildir. `essizKarari` alanı "aday" der.

| Eşya | Kimlik | Sınıf | Tür | Kuşanma Sv | Ana değer (+7) | Ek (+7) |
|---|---|---|---|---|---|---|
| İksir Rün Asası | `w:staff:7` | Büyücü | Asa | 47 | Büyü Gücü (büyü saldırısı) 121 | Alev Hasarı (büyünün ateş gücü) 40 |
| Sarsan Topuz | `w:pclub:7` | Şifacı / Şaman | Şifacı gürzü | 55 | Saldırı 100 | Vuruş başına ek element hasarı 70 |
| Çelik Yay | `w:bow:7` | Suikastçı | Yay | 40 | Saldırı 113 | Vuruş başına ek element hasarı 70 |
| Serap Hançeri | `w:dagger:6` | Suikastçı | Hançer | 41 | Saldırı 84 | Vuruş başına ek element hasarı 70 |
| Eğri Hançer | `w:dagger:5` | Suikastçı | Hançer | 45 | Saldırı 93 | Vuruş başına ek element hasarı 70 |
| Sancak Muhafızı | `w:shield:6:1` | Savaşçı, Şifacı / Şaman | Kalkan | 41 | Savunma 365 | - |
| Partizan Mızrak | `w:spear1:6` | Savaşçı | Tek el mızrak | 47 | Saldırı 111 | Vuruş başına ek element hasarı 70 |
| Karanlık Tırpan | `w:lance:4` | Savaşçı | Uzun mızrak | 54 | Saldırı 175 | Vuruş başına ek element hasarı 70 |


## 3.12 Tüccar
Tüccar Halvor akçeyle satar. Her maldan günde en çok 3 tane alınır (Kaba taş 5).

**Kitin takımı (`u:set7_`) tüccarda satılmaz** (kullanıcı kararı, 27 Aralık); yalnız beylerden düşer.

| Raf | Ne satar |
|---|---|
| Silah ve kalkan | Her türün, oyuncunun kuşanabildiği en yüksek seviyeli **dolgu** silahı. Seviyenin 30'dan çok gerisinde kalan tür rafta olmaz |
| Zırh | Oyuncunun kademesindeki (en çok 5) `a:` zırhlarından her gün rastgele 12 parça |
| Bileği taşı | Kaba taş, 1.500 akçe |
| İksir | Can ve mana iksiri, 1, 5 ya da 10 tane |
| Parşömen | Enerji (+20, günde 2, 60 + 8 x seviye akçe), Meydan hakkı (+1, günde 1, 120 + 10 x seviye akçe) |

- Satılan eşya hep Standart derecededir ve en düşük artısındadır (kitin takımı kendi derecesinde).
- **Fiyat** = satış fiyatı x 6 x 1,4 x parça payı, 5'in katına yuvarlanır, en az 10. Parça payı: silah 1; gövde 0,9, omuz 0,72, baş 0,54, el ve ayak 0,45.
- **İksir fiyatı** = (10 + 2,6 x seviye + 0,1 x seviye²), manada x0,9; 5'in katına yuvarlanır, en az 10.
- Tüccar her eşyayı 3.9'daki satış fiyatından alır. Takılı eşya satılamaz.

## 3.13 Kademe ve eşya seviyesi
- **Kademe:** silah ve kalkanda kuşanma seviyesinin onlar basamağı (en çok 7). Zırhta 0-5 arası, kuşanma seviyeleri 1, 10, 20, 30, 40, 50. Yaratığın düşürdüğü kademe de aynı ölçüyle seviyesinden bulunur.
- **Eşya puanı** = yuvarla(10 x (kademe + 1) x pay x (1 + 0,08 x artı)); su verilmişse ayrıca x1,3.
  - Zırh ve takıda pay, derecedir: Standart 1, Nadir 1,25, Eşsiz 1,6.
  - Silah ve kalkanda pay = 8 x (eşyanın gücü / grubun ortalama gücü) / (kademe + 1). Listedeki eşyada ayrıca derece payıyla çarpılır. Güç, +1'deki saldırı (kalkanda savunma) ile element hasarının toplamıdır. Ortalama, aynı gruptaki listedeki eşyalardan alınır. Gruplar: tek el (kılıç, balta, mızrak, gürz), çift el (kılıç, balta, mızrak, uzun mızrak, gürz), yay ve arbalet, Şifacı silahları (topuz, asa), kalan her tür kendi başına.
- **Eşya seviyesi** = yuvarla(takılı eşyaların puan toplamı / 13). Çift el silahın puanı iki kez sayılır. Yalnız güç göstergesi ve birkaç kip çarpanında kullanılır (`05`, `06`); savaş hesabına girmez.

## 3.14 Boss takılarının zayıf benzerleri
Kullanıcı bunları düşük seviyelerde kullanmak için istedi. 42 eşsiz takının her birinden üç tane vardır, toplam 126.

| Kimlik sonu | Adın başı | Kuvvet | Kademe |
|---|---|---|---|
| `:0` | Kırık | %30 | 0 |
| `:1` | Eski | %40 | 2 |
| `:2` | Onarılmış | %60 | 3 |

- Örnek: `u:roc` Cesaret Yüzüğü'nün benzerleri `j:roc:0` Kırık, `j:roc:1` Eski, `j:roc:2` Onarılmış Cesaret Yüzüğü.
- **Her değer, asıl takının aynı artıdaki değerinin yüzdesidir**, buçuk yukarı yuvarlanır. Yüzdeli değerler ve direnç puanları da tam sayıya yuvarlanır; sıfıra düşen değer yazılmaz. Asıl takıyı değiştirirsen benzerlerini de yeniden hesapla.
- Eşsiz değildirler: Standart ve Nadir dereceleri vardır (Nadir'de 2 yan stat). Yan statlar küçültülmez, kademeye göre gelir.
- Kuşanma seviyesi 1, en çok +3. Kendi resimleri yoktur; asıl takının resmini kullanırlar.
- **Yalnız ana görev ödülü olarak gelirler (3.16).** Yaratıklardan düşmezler, satılmazlar, çarkta ve rakiplerde yokturlar. `dusmeSeviyesi` boş, `benzer.dusuyor` false'tur. Nereden ve ne şansla düşeceklerini kullanıcı söyleyecek (`07_ACIK_SORULAR.md`); kendin karar verme.
- Veri dosyasında `benzer: {asil, kuvvetYuzde, dusuyor}` alanıyla ayrılırlar.

## 3.15 Ara seviye silahları (28 Aralık)
Kullanıcı düşük ve orta seviyedeki boşluklar için istedi. Sekiz sıradan silah (Standart ve Nadir); mevcut silahların değerleri değişmedi. Her biri kendi türündeki bir sonraki silahtan her artıda daha zayıftır.

| Kimlik | Ad | Sv | Saldırı +1…+8 |
|---|---|---|---|
| `w:xbow:1:1` | Nişancı Arbaleti | 14 | 48 · 52 · 56 · 60 · 63 · 67 · 72 · 79 |
| `w:mace:1` | Yolcu Topuzu | 18 | 33 · 36 · 40 · 44 · 46 · 49 · 54 · 60 |
| `w:sword:2:1` | Süvari Kılıcı | 21 | 52 · 54 · 57 · 59 · 62 · 64 · 68 · 73 |
| `w:dagger:2:1` | Kemik Saplı Hançer | 26 | 42 · 44 · 47 · 49 · 53 · 56 · 60 · 65 |
| `w:staff:4:1` | Ardıç Asa | 26 | 47 · 51 · 53 · 56 · 59 · 61 · 64 · 69 |
| `w:mace:3` | Tapınak Tokmağı | 34 | 37 · 40 · 44 · 48 · 52 · 55 · 60 · 66 |
| `w:dagger:5:1` | Sürgün Hançeri | 35 | 44 · 46 · 50 · 52 · 55 · 59 · 63 · 69 |
| `w:staff:4:2` | Rün Asası | 35 | 50 · 54 · 56 · 59 · 63 · 65 · 68 · 73 |

Kendi çizimleri yoktur; aynı türdeki bir silahın çizimini kullanırlar (`BenzerTaki.SilahAsli`). Tüccarda satılır, kendi kademesinde düşer ve yapay rakiplerde çıkar; o kademedeki öteki silahların düşme payı bu yüzden biraz azalır.

## 3.16 Görev setleri (28 Aralık)
Ana görevler her karaktere 15, 25 ve 45. seviye için birer tam takım verir. Kod: `Kurallar_GorevSeti.cs`.

- **Değer:** Eşsiz derece (3 yan stat), +5; takılar +3 (takının sınırı). Zırhın olağan Eşsiz hâli olmadığından görev zırhının savunması Standart +5’in 1,6 katıdır (`GorevZirhCarpani`).
- **Seviye şartı yoktur.** Parça, ödülü alındığı an takılır (kullanıcı kararı; `KusanmaSeviyesi`). Aynı eşya başka yoldan gelirse kendi seviyesini ister.
- **Yükseltilemez, takas edilemez, pazara konamaz.** Kayıtta `gs` alanı takımın seviyesidir. Satınca ya da parçalayınca işlenmemiş Standart eşya kadar eder; koleksiyona ve "+N yap", "eşsize sahip ol" görevlerine sayılmaz.
- Çantada yer yoksa ödül alınamaz ve görev açık kalır. Bu görevleri önceden bitirmiş karakterlere parçalar kendiliğinden gelir; yer yoksa bekler.
- Yay iki elle tutulur: Suikastçı’nın hançeri yayla birlikte değil, onun yerine takılır.

| Takım | Sınıf | Zırh (5 parça) | Silah | Takı |
|---|---|---|---|---|
| 15 | Savaşçı | Deri Savaşçı +5 | İkiz Balta +5 | 2 × Kırık Cesaret Yüzüğü +3, Kırık Kurukafa Dizisi +3, 2 × Kırık Savaşçı Küpesi +3, Kırık Savaşçı Kolyesi +3 |
| 15 | Suikastçı | Deri Gölge +5 | Nişancı Arbaleti +5 + İnce Hançer +5 | 2 × Kırık Yaşam Yüzüğü +3, Kırık Elf Kemeri +3, 2 × Kırık Kokatris Küpesi +3, Kırık Çeviklik Tılsımı +3 |
| 15 | Şifacı | Kapitone Otacı +5 | Dikenli Gürz +5 + Yuvarlak Kalkan +5 | 2 × Kırık Felankor Yüzüğü +3, Kırık Cam Kemer +3, 2 × Kırık Rahip Küpesi +3, Kırık Rahip Kolyesi +3 |
| 15 | Büyücü | İpek Kâhin +5 | Büyücü Asası +5 | 2 × Kırık Büyü Yüzüğü +3, Kırık Işıklı Yaşam Kemeri +3, 2 × Kırık Ölü Kral Küpesi +3, Kırık Element Kolyesi +3 |
| 25 | Savaşçı | Zincir Savaşçı +5 | 2 × Süvari Kılıcı +5 | 2 × Eski Cesaret Yüzüğü +3, 2 × Eski Savaşçı Küpesi +3, Eski Savaşçı Kolyesi +3, Eski Kurukafa Dizisi +3 |
| 25 | Suikastçı | Zımbalı Gölge +5 | Arbalet +5 + Gölge Hançeri +5 | 2 × Eski Yaşam Yüzüğü +3, 2 × Eski Kokatris Küpesi +3, Eski Çeviklik Tılsımı +3, Eski Elf Kemeri +3 |
| 25 | Şifacı | Pul Otacı +5 | Hacı Asası +5 + Badem Kalkan +5 | 2 × Eski Felankor Yüzüğü +3, 2 × Eski Rahip Küpesi +3, Eski Rahip Kolyesi +3, Eski Cam Kemer +3 |
| 25 | Büyücü | Kadife Kâhin +5 | Simya Asası +5 | 2 × Eski Büyü Yüzüğü +3, 2 × Eski Ölü Kral Küpesi +3, Eski Element Kolyesi +3, Eski Işıklı Yaşam Kemeri +3 |
| 45 | Savaşçı | Tam Levha +5 | Kemik Satırı +5 | 2 × Onarılmış Cesaret Yüzüğü +3, Onarılmış Kurukafa Dizisi +3, Onarılmış Savaşçı Kolyesi +3, 2 × Onarılmış Savaşçı Küpesi +3 |
| 45 | Suikastçı | Pul Gölge +5 | Avcı Yayı +5 + Sürgün Hançeri +5 | 2 × Onarılmış Yaşam Yüzüğü +3, Onarılmış Elf Kemeri +3, Onarılmış Çeviklik Tılsımı +3, 2 × Onarılmış Kokatris Küpesi +3 |
| 45 | Şifacı | Levha Otacı +5 | Kemik Ezen Topuz +5 + Büyük Badem Kalkan +5 | 2 × Onarılmış Felankor Yüzüğü +3, Onarılmış Cam Kemer +3, Onarılmış Rahip Kolyesi +3, 2 × Onarılmış Rahip Küpesi +3 |
| 45 | Büyücü | Gümüş Kâhin +5 | Vaha Asası +5 | 2 × Onarılmış Büyü Yüzüğü +3, Onarılmış Işıklı Yaşam Kemeri +3, Onarılmış Element Kolyesi +3, 2 × Onarılmış Ölü Kral Küpesi +3 |

| Görev | Koşul | Takım | Verdiği |
|---|---|---|---|
| `m02` Donan | Çanta’dan bir eşya kuşan; eşya gücü artırır. | 15 | Yüzük |
| `m03` Yetenek Puanı | Karakter ekranında bir stat puanı dağıt; stat puanı 2. seviyeden itibaren gelir. 10. seviyede açılan yetenek ağacına verilen puan da sayılır. | 15 | Çizme |
| `m04` İlk Kapı | Vahran Ovası’nın 5. aşamasındaki kapı kaptanını yen. | 15 | Kemer |
| `m05` Örs’ün Sesi | Örs’te bir geliştirme denemesi yap; başarı gerekmez. | 15 | Eldiven |
| `m06` Hurda Ayıkla | Çanta’da ya da Parçala ekranında 5 eşya parçala ya da sat; akçe ve bazen Bileği Taşı kazan. | 15 | Küpe |
| `m07` Cevher Topla | Maden’de biriken cevheri topla. | 15 | Miğfer |
| `m09` Yol Görmüş | Seviyeni 10’a çıkar. | 15 | Kolye |
| `m10` Sözünü Tut | Günlük görevlerden birinin ödülünü al. | 15 | Omuzluk |
| `m21` Uzmanlık Yolu | Uzmanlık yolunu seç (10. seviyede açılır). | 15 | **Silah** |
| `m13` Meydana Çık | Meydan’da bir dövüş yap (12. seviyede açılır). | 15 | Yüzük |
| `m17` Meydan Eri | Meydan’da toplam 3 dövüş tamamla; zafer şart değil. | 15 | Küpe |
| `m11` Baş Avı | Bir Boss yen; kapı kaptanları ve Boss’lar günde bir kez ödül verir. | 15 | Gövdelik |
| `m12` Vahran Fatihi | Vahran Ovası’nı bitir: 25. aşamanın Boss’unu yen. | 25 | Çizme |
| `m20` Kader Çeviren | Kader Çarkı’nı bir kez çevir. | 25 | Yüzük |
| `m25` Küldeki Ayak İzleri | Sınır karakolunun izcileri gri cübbeli gölgeler görmüş. Kül Geçidi’nin 5. aşamasına ulaş. | 25 | Miğfer |
| `m26` Sessiz Kılıçlar | Gölgelerin peşindeki yaratıkları sustur: toplam 100 düşman devir. | 25 | Omuzluk |
| `m28` Cübbenin Sahibi | Kül Geçidi’nin 15. aşamasını geç; cübbelilerin izini sür. | 25 | Eldiven |
| `m30` Kemik Fal | Yashka’nın falı için 3 farklı Boss türü yen. | 25 | 2 Küpe |
| `m24` Kül Geçidi | Kül Geçidi’ni bitir: 2. bölgenin son Boss’unu yen. | 25 | Gövdelik, Kolye |
| `m29` Şamanın Çağrısı | Yashka seni bekliyor: seviyeni 25’e çıkar. | 25 | **Silah** |
| `m31` Derinden Gelen Ses | Avcı Seferi’nde 10 adımı tamamla; ses aşağıdan geliyor. | 25 | Yüzük |
| `m19` Avcı Seferi | Avcı Seferi’nde 5 adım ilerle (25. seviye, Kapı → Zindanlar). | 25 | Kemer |
| `m36` Bahar Komutanı | Kızıl Bahar Meydanı’nın 10. aşamasını geç. | 45 | Yüzük |
| `m39` Mühürlerin Ardı | Mühürlü Oda’yı 3 kez kazan. | 45 | Yüzük |
| `m40` Barışın Bekçisi | Kızıl Bahar Meydanı’nın 20. aşamasını geç. | 45 | Kemer |
| `m34` Meydanın Tozu | Meydan’da 10 zafer kazan; ordunun gözü sende. | 45 | Kolye |
| `m41` Taht Salonu | Kral seni huzuruna çağırıyor: Kızıl Bahar Meydanı’nı bitir. | 45 | Miğfer |
| `m45` Sisin Eşiği | Sisli Çukur’un 1. aşamasını geç. | 45 | Eldiven |
| `m46` Kemik Yığını | Toplam 250 düşman devir; çukur dolu. | 45 | Çizme |
| `m48` Ateşsiz Kazanın Kokusu | Sisli Çukur’un 8. aşamasını geç. | 45 | Omuzluk |
| `m37` Çatlak Dikilitaş | Kızıl Ay gecesi yarılan Taş Yemini’nin sırrı seni bekliyor: seviyeni 40’a çıkar. | 45 | Gövdelik, **Silah** |
| `m43` Kızıl Bahar’ın Ardından | Destan VI — Kızıl Bahar bölümünü tamamla. | 45 | 2 Küpe |

Her parçanın gerçek değerleri: `veri/gorev_setleri.json` ve `tablolar/esyalar/gorev_setleri.csv`. Eşsiz derece silahın saldırısını ve takının ana değerlerini büyütmez, yalnız 3 yan stat ekler; yalnız zırhın savunması büyür.

**15 seti yayıldı (kullanıcı kararı, 29 Aralık):** parçalar takı ve zırh dönüşümlü gelir. Ölçümde son parça Sv 10 yerine Sv 16’da, 13. dakika yerine 26. dakikada geldi. Setin parçaları değişmedi, yalnız verildikleri görevler değişti. 25 setinin dağılımı da buna göre kaydı.

**Ölçüm (28 Aralık, bu iki karardan önce; 32 setli ve 32 setsiz karakter, evcil hayvansız):** takımın son parçası ortanca olarak 25’te Sv 25, 45’te Sv 42’de geldi. Setli karakter setsizden Sv 15’te %119, Sv 30’da %76, Sv 45’te %30, Sv 50’de %16 güçlüydü; Sv 60’tan sonra fark kalmadı. O gün 45 silahını deneyen 28 karakterin 6’sı takmıştı; 17 silah nadirleştikten sonra 20’si taktı (29 Aralık). Ayrıntı: `11_OYNANIS_VE_TEKRAR_OLCUM.md`.
