# Korant Online V51 · Unity çalışma planı

**Geliştirme sürüyor.** İlk grup I19 ve I05. V4 kapsamı 30 iş, 59 senaryo ve 9 risk. Tek canlı takip kaydı çalışma dizinindeki KorantTakip/Isler.csv. Devirdeki çalışma kitabı ve CSV kopyaları ilk durumun arşividir. Test edilen motor davranışı, gerçek cihaz ve bağımsız kabul ayrı izlenir.

**Teknik hedef** · İki halkta yeni ve kayıtlı oyuncu, kendi görünüşü ve haklarıyla şehre girebilmeli, çantayı kullanabilmeli, öğreticiyi ve gerçek savaşı tamamlayabilmeli, ödülünü yalnız bir kez alıp uygulamayı kapattıktan sonra aynı yerden devam edebilmeli. Bu ilk doğrulama kalan ekranların kabulü yerine geçmez.

## Hedef ve sınırlar

Türkçe, şifresiz, yerel kayıtlı yatay mobil oyunu Astra'nın iki halk için geliştirdiği fantastik Orta Çağ sanat diliyle Unity'ye taşı. Çalışma dalı `unity/v51-astra-27d44a44`. Fable dalı ve web ürünü salt okunur karşılaştırma kaynağıdır. Ana dala yazma, açık yayın, ücretli işlem ve çevrimiçi sunucu çalışması yok. Ekonomi, hesaplar, savaş kuralları, öğretici, oyuncu hakları ve kullanıcı kararıyla kaldırılan özellikler korunur. Önceki devir tablosu tarihsel kayıttır. Bu plan iş sırasını ve kabul yöntemini belirler.

**Başarı iki aşamada izlenir.** Bağımsız Unity çalışması mevcut kurallar sürümüne karşı doğrulanır. Fable teslimi sonrası değişen kurallar ve son kayıt biçimi uzlaştırılıp son uzak sürüm cihazda doğrulandığında nihai teslim yapılır. Bir aşamadaki başarı diğerinin yerine geçmez.

Fable’ın ilerleme bildirimleri ve ara dal sürümleri son teslim sayılmaz. Son teslimden sonra gizli holdout ve bağımsız son kontroller için ayrı sonuç beklenir. Gizli girdiler açılmaz. Bu sonuçlar ve nihai teslim kanıtları doğrulanmadan bütünleştirme, nihai kurulum ve kabul açık kalır.

## Kim neyi yönetiyor?

| Sorumlu | Karar ve çıktı | Sınır |
|---|---|---|
| Astra · proje yönetimi | Öncelik, bağımlılık, zaman ve kaynak kullanımı, kapsam kaybı, risk, düzeltme ve kanıt | Kullanıcıya rutin teknik karar taşıma. Mekanik, gizlilik ve yetki sınırlarını koru. |
| Astra · Unity geliştirme | Yerel Android oyunu, UI, veri bağlantıları, 3B, ses, kayıt aktarımı, otomasyon | Sadece Unity çalışma ağacı ve kendi dalı. Fable’ın teslimini beklemeden uyarlanabilir işleri yap. |
| Astra · geliştirici kontrolü | Önce hata arayan kontroller, sonra doğal oyuncu turu, gerçek cihaz ve görsel kabul | Kendi kontrolünü bağımsız denetim sayma. Gizli girdilere erişme. |
| Fable · V7 | Web oyunu, ortak kurallar, hak göçü, paketler, özel Yapıt ve üç uyum sonucu | Kendi dalında kalır. Unity C#, sahne veya Android üretimi beklenmez. |
| Grafik kaynağı | Mevcut onaylı görseller önce gelir. Eksikleri Astra tamamlar. Yeni üretici teslimi beklenmez. | Malzeme ve modelin hakkını, iskeletini ve telefondaki sonucunu doğrulamadan kullanıma hazır sayma. |

**İki kişilik teslim.** Fable’a tek mesajdan sonra yeniden ulaşılması beklenmez. Astra, `team-b/p8-v7-fable` dalındaki `docs/P8_V7/ADAY.md` ile uzak ürün SHA’sını karşılaştırır. Aday dizinindeki `FABLE.md`, `UNITY_CAPRAZ.md` ve `DEVIR.md` kayıtlarını inceler. Eksik teslimde mevcut ürün, kaynak farkı ve doğrulanabilir kanıtla ilerler. Eski raporlar kendi sürümlerinde kalır. Fable’ın Unity incelemesi yalnız sınadığı SHA için geçerlidir.

Astra, web düzeltmelerini P9-R kapsamında hedefli sınar. Ortak katkı içeren denetim bağımsız kabul sağlamaz. Tek P9-D için nihai dondurma öncesi muhafaza, ayrı ortam ve dış ön kayıt gerekir. Koşucu ile gerçek girdi bağı, kesin ürün SHA’sı ve aynı sürümde bağımsız P9-R kanıtı eksikse gizli koşu ve kabul açık kalır. Teknik işler sürer.

## Eşzamanlı çalışma ve birleştirme

- **Sınır.** Fable, kendi kopyasında `team-b/batu-devam` üzerinden çalışır. Astra, `/workspace/korant-unity` içinde kendi dalını kullanır. Unity ayrı klondadır. Çalışma alanındaki kopyalar aynı diski kullanır. Fable başka bilgisayardaysa yalnız uzak depo ortaktır. Ortak temizlik, dal değiştirme, zorla gönderim, toplu stash ve başkasının önbelleğini silme yok. Testlerde ayrı geçici dizin ve sentetik kayıt kullan. Aynı dosyaya sabit bağla bağlı kopyaya yazma.
- **Taban.** Fable ilerledikçe hareket eden dalı oyuna otomatik çekme. Çalışma sırasında mevcut sabit web sürümünü kullan. Bir kurala bağımlı işte mevcut veriyi göster ve değişebilecek kısmı tek bağlantıda tut. Bir ilerleme bildirimini son teslim sayma.
- **Ortak çıktılar.** 8f32a800 itibarıyla 59 değişmiş dosyanın tamamı Unity altında. Dokuz ortak JS kopyası, liste.json ve efekt eşlemesi Fable’ın V7 kapsamında da üretebileceği 11 yoldur. Bunlar olası kesişimdir. İki dalda gerçek çakışma oluştuğu anlamına gelmez. Fable'ın kendi dalındaki üretim komutları normaldir.
- **Teslim anı.** Fable’ın bildirdiği tam SHA, 27d44a44 ile soy bağı, ürün manifesti ve üç sonuç kontrol edilir. JS güncelliği, efekt eşlemesi ve Node–Jint eşliği ayrı izlenir. Eksik sonucu aynı sürüm üzerinde yeniden üret. Araç engelini geçti sayma. Önce kendi çalışmanı kaydet. Temiz, yalıtılmış kopyada ortak tabandan iki tarafın farkını çıkar. Yalnız Unity yönünde bütünleştir. Fable dalına geri yazma.
- **Üretim.** Kaynak çakışmasını önce anlam açısından çöz. Oyunun ortak JS kodu kural kaynağıdır. StreamingAssets/js/shared, js/liste.json ve efekt eşlemesini satır satır birleştirme. İki tarafın gerçek farkını denetle. Gerekince temiz kopyada `node unity/tools/js_esitle.mjs` ve `node unity/tools/EfektTest/efekt_eslemesi.mjs` kullan. İkisini de `--denetle` ile doğrula. Kimlikler, değişen görseller ve sürümlü tekrarları kontrol et. Yeni, beklenmedik bir çakışmada yalnız etkilenen işi ayır. Geri dönüşte son iyi Unity kaydını ve göç öncesi yedeği koru.
- **Otomasyon.** Mevcut unity-motor iş akışı dal referansına göre ayrılır. Aynı hesabın işlem kotası veya kuyruğu ortak olabilir. Her küçük değişiklikte uzak derleme tetikleme. GitHub Android işi lisansa bağlıdır. Bu dalda `CiDerleme.Android`, `CiDerleme.AndroidYerel` yolunu çağırır. Örnek sahne ayrı olarak `CiDerleme.AndroidKesit` ile derlenir. İş akışında arşiv adı KorantKesit-Android kalır. Ürün için Yerel ve YerelSavas sahneleri bu sırada paketlenir. Derleme sonrası ARM64 kitaplıkları ve çevrimdışı JS dosyaları denetlenir. `dotnet run --project unity/tools/MotorTest -c Release -- --apk-test` yalnız sentetik paket denetimidir. İmza, cihaz açılışı ve kayıtla yükseltme ayrıca doğrulanır. Fable'ın web paketi veya GitHub'da yeşil işaret tek başına Unity kabulü değildir.

## Uygulayıcı için günlük çalışma yöntemi

1. Her iş grubunda dal, son kayıt, işlenmemiş dosyalar ve kullanılabilir alanı kontrol et. Açık işin satırı, ilgili kaynak farkı ve son kanıt yeterliyse geçmiş konuşmayı ve arşivleri yeniden tarama. İlk kayıt altına alınacak çalışma çanta ve örstür.
2. Aynı anda tek değişiklik grubuna odaklan. Önce riskli koşulu, beklenen sonucu ve etkilenen menüleri belirle. Kayıt ve hak kaybı, yanlış ödül, derleme ya da temel ilerleme engeli ilk sıradadır. Ardından birçok ekranı etkileyen ortak düzen, sonra tekil ayrıntılar gelir. Uzun test çalışırken bağımsız bir inceleme yapılabilir.
3. Önce mevcut araç ve bileşeni kullan. Gerçek sorunu en küçük kapsamda düzelt. Eski bir test yeni kaynakla çelişirse önce kuralı ve değişiklik geçmişini doğrula. Eşiği geçmek için testi veya yetkileri gevşetme. Aynı hata tekrarlanırsa neden değişmeden aynı komutu tekrar çalıştırma.
4. Veriyi, gerçek sahneyi ve cihazı ayrı değerlendir. Etkilenen testleri çalıştır. Ortak kabuk için iki halkta birer örnek ve riskli ekranlar, tekil değişiklik için ilgili akış yeterlidir. Görsel karar gerekiyorsa gerçek kareye bak. Son kabulde tüm kapsamı kontrol et. Önceki kanıtı yalnız ilgili girdileri değişmediyse taşı.
5. İlgili dosyaları tek değişiklik grubunda kaydet. Farkı ve izlenmeyen dosyaları incele. Normal gönderimi yalnız `HEAD:refs/heads/unity/v51-astra-27d44a44` hedefine yap. Uzak SHA’yı kontrol et. Yarım işi, kalan testi ve sonraki adımı tek kayıtla koru. Başarısız sürümde son sağlam tabanı koru. Dış paketleri, kayıtları ve kanıt arşivlerini ürün ağacına ekleme.
6. Her grubun sonunda yalnız tamamlanan sonuç, kanıt, gerçek engel ve sıradaki işi güncelle. Durum sorulursa kısa yanıtla. Sahne sayısını, dosya sayısını, test sayısını veya eski web kabulünü oyunun bitiş yüzdesi olarak kullanma. İlk cihaz turu ve farklı karmaşıklıkta ekran örnekleri olmadan kesin süre verme.
7. Erişim kısıtında işi aşamalara ayır. Editör yoksa olay, veri, envanter ve testleri sürdür. Rig yoksa soket, kamera ve olay sözleşmesini doğrula. Cihaz yoksa profil sonuçlarını açık bırak. Fable yoksa mevcut tabanda çalış. Ücret, açık yayın, yeni sistem veya başkasının alanına müdahale gerektiğinde sınırı aşma.

## V4 aktarımı ve I19

- Unity tabanı `8f32a800d9821cd3fcd15f2cbb44b5fc9017f0d2`, web atası `27d44a448225adf16a67db23b720cfaf95604191`. İlk ölçümde 32,03 GB boş alan. 874 girdi, altı yerel dosya, 662 ürün dosyası, 88 koruma, 130 başvuru, 1.852 paket parçası ve 781 sanat kaynağı doğrulandı. 255 eski web kaydı 209 görüntüyle eşleşti. Unity görsel kabulü açık.
- `dotnet run -c Release --project unity/tools/MotorTest -- --canta` sentetik dünyada T19, T52, T53 ve T41’in eski hak bölümünü sınar. İki halk ve 16 başlangıç görünüş kimliği, 0/1/15/16/119/120 eşya, aynı taban, kalkan ve çift el, boş son sayfa, işlem önizlemesi, ret, onay iptali, tek harcama, seviye düşüşü ve kapatıp açma. Gerçek dokunma ve telefon kesintisi henüz sınanmadı.
- Çanta, Büyük Örs ve profil üzerinden açılan eşya ayrıntısında satış ve parçalama değerlerini niteliklerin altında doğrula. Takılı ve bağlı örneklerde aynı bilgiyi göster. Takılıyken işlem açılmamalı. Eski sürümde Örs Tozu, V7’de Akçe ve olası taş miktarları görünmeli. Set ve yan nitelik sayfalarından dönüşü de sına.
- Büyük Örs onayından Önizle ile tam tabloyu, varsa set ve yan nitelikleri seçili muska ve közün oranlarıyla incele. Ayrıntıda harcama kapalıdır. Geri aynı seçime dönmeli, Vazgeç seçimleri silmeli. Hava dilimi veya kayıt değişirse onay geri yüklenmemeli. İki parmakla eski Onayla dokunuşunu ve Android geri tuşunu da sına.
- Büyük Örs onayında seçilen eşyanın ilk iki nitelik değişimi gösterilir. Değişmeyen değerler ve katsayılar atlanır. Muska veya köz değişince aynı eşyanın özeti kalmalı, Önizle tüm nitelikleri göstermeli. Sis değişimi ve geç dönen yanıt eski onayı açmamalı. Başarı ve kayıp veya aynı kalma oranlarının toplamı %100 olmalı. Sis, muska ve köz geçişlerini dene. Yetersiz kaynak uyarısı önceliklidir. 186 Güç ile takılı +2 Demirdiş Kargı için başarıda gereken 188 Güç ve etkinin duracağı onaydan önce görünmeli. 188 Güç ile uyarı kalkmalı. Sonuçtaki örnek numarasını, seviye değişimini ve harcamayı kayıtla karşılaştır. Aynı simgeli 16 eşyada güçlendirmeden sonra sıra değiştiğinde Çanta ve Örs seçilen örneğin yeni sayfasını açmalı.
- Çantadan örse seçili örnekle geçilir. Kuşan, Çıkar, Sat, Parçala ve Güçlendir komutları mevcut kurallara gider. Örste yalnız güçlendirme sunulur. Uğur Muskası ve Tav Közü her denemeye kapalı başlar. Stok, başarı ve kayıp olasılıkları seçimle güncellenir. Hava dönemi değişince bekleyen onay iptal edilir. T19/T41/T53 için iki halkta örs seçimlerini ve kayıt dönüşünü `dotnet run -c Release --project unity/tools/MotorTest -- --canta` ile sına. Çantada Ayrıntı ve örste Önizle, seçilen örneğin mevcut değerlerini ve başarıdan sonraki nitelik ve kuşanma şartlarını gösterir. Editörde uzun bir eşyanın ikinci nitelik sayfasından geri dönüp aynı çanta sayfası ve yuvanın korunduğunu, iki malzeme düğmesini ve vazgeçmeyi doğrula. Mevcut tabanda Parçala Örs Tozu verir. Ortak modülde `parcalaBeklenen` varsa onayda Akçe ve olası taş adedi, sonuçta komutun verdiği gerçek ödül görünür. Çanta doluyken savaş ganimeti de motorun bildirdiği dönüşümü gösterir.
- V7 uyumunu yalıtılmış kopyada `--canta`, `--sonuc` ve `--aktar` ile denetle. Eski motorun sentetik v1 ve v2 örneklerini almak için eski web tabanında `node unity/tools/MotorTest/web_kaydi.mjs > /tmp/korant-ornek.json` çalıştır. V7 kopyasında `KORANT_TEST_ESKI_ORNEK=/tmp/korant-ornek.json dotnet run -c Release --project unity/tools/MotorTest -- --aktar` ile aynı kayıtları aç. İki girişte Toz dönüşümü ve bakım iadesinin bir kez uygulanmasını, r=1, unvan, sayaçlar, eski savaş sürümü ve tek sonucu denetle. T41/T53 için son Fable sürümünde ayrıca Su Ver, Taş Üret ve Bakım reddini, kayıt aktarımını ve cihazda görünümü doğrula.
- T19/T52 için sağ ve sol el ile iki yüzük ve iki küpe yuvasının açık seçimini sına. Kuşanan eşya yalnız tek ve boş bir yuvaya uyuyorsa doğrudan işlem yapılır. Diğer durumlarda çıkacak eşyalar kimlikleriyle gösterilir. İki halkta kalkan, çift el, aynı adlı iki örnek, vazgeçme ve yeniden yükleme motor testinde yer alır. Unity’de düğme geçişini ve onayın bir kez tüketildiğini ayrıca doğrula.
- T54 için `node unity/tools/karakter_sahnesi.mjs` ardından `--denetle`. 683 REV04, 16 NB3, W041/W042/W046 ve 702 tam anahtar. Karakter katmanları, başkent arayüzü, 40 sefer rakibini de kapsayan 146 yaratık portresi, 8 VS görseli ve iki halkın anıt sancakları dahil toplam 946 sahne girdisi. Çanta, örs, pazar, dükkân ve ganimet adları web dil katmanından gelir. Ad veya katalog değişirse `node unity/tools/esya_adlari.mjs` ve ardından `--denetle` çalıştır. Editörde doku ve gerçek ekran ayrıca incelenecek.
- Makinede .NET 8, Node 24, Python 3.12, FFmpeg ve Java 21 çalışma zamanı var. javac bulunamadı, tam JDK doğrulanmadı. Unity 6000.0.47f1, lisans, Android Build Support, SDK/NDK, adb ve cihaz doğrulanamadı. Yerel motor testleri ve sözdizimi denetimi bu açıkları kapatmaz.
- Tek savaş konseptinde kamera ekibin arkasında yüksek üç çeyrek açıdadır. Elentha erkek B savaşçısı iki elli rünlü kılıcı bekleme ve toparlanmada önde çapraz yukarı tutar. Sağ el balçağın altında, sol el kabzanın sonuna yakın, yüz açık ve uç zeminden ayrık kalır. Oluşturma, seçim, önizleme ve savaş aynı kurala bağlıdır. Tek el ve kalkanı gerçek donanım belirler. Dört beden ve 16 görünüş, 146 yaratık için 35 örnek ve 111 karşılaştırma adayı vardır. Uygun iskelet, ağ, malzeme ve hareket paylaşılır. Kimlik ve hak birleştirilmez. P0 için 35 sanat isteği hazırlanmış, teslim ve rig kabulü bekleniyor.

## Yürütme sırası

1. **Önce erişim ve en riskli iki iş.** Kaynakları koruduktan sonra Unity derleme yolunu, 3B kaynak envanterini ve kayıt örneği ihtiyacını kontrol et. Karşılanamayan dış gereksinimleri hemen ayır. Bunları beklerken veri, arayüz, ses ve otomasyon işlerine devam et.
2. **Bir gerçek akışı uçtan uca doğrula.** Mevcut yerel oyunda karakter seçimi → başkent → çanta → savaş kartı → sefer → savaş → sonuç → başkent → kapat/aç. Ayrı demo oluşturma. Editör varsa ilk görsel ve performans sorunlarını burada düzelt. Erişim yoksa yalnız sınanabilen kod ve veriyi doğrula.
3. **Ortak parçaları genişlet.** Tek tema sistemi, menü, diyalog ve giriş davranışları. Ardından aşağıdaki ekran ailelerini sırayla tamamla. Savaş, ses ve kayıt testlerini ilgili ekranla birlikte bağla.
4. **Son kontrol.** Aynı commit'in temiz kopyasında tüm otomatik testler, gerçek Unity ve Android derlemesi, cihaz testleri, erişim ve kayıt devamlılığı. Fable teslimi gelince yalnız değişen kapsamı uzlaştır, sonra tam son doğrulamayı tekrarla.

## Dokuz iş alanı ve bitiş koşulları

### 1. Unity altyapısı
- [ ] Unity 6000.0.47f1, paket kilidi, URP, renk uzayı, ışık, kamera, giriş ve otomatik sahne kurulumunu doğrula. Yerel oyun girişini derle. Örnek sahneye düşmeyi hata say.
- [ ] Android Build Support, SDK, NDK, JDK, lisans ve depolama yeterliliğini kontrol et. Mevcut CI ve `CiDerleme.AndroidYerel` yolunu kullan. Yetkisiz lisans veya ücretli hizmet kullanma.
- [ ] Sahne yükleme, kesinti, tekrar deneme ve geri dönüşte tek kamera, ses dinleyici ve giriş sistemi kalmasını sağla. Kaynak aktarımı ve önbelleği doğrula.

### 2. Astra ve Gemini kaynakları
- [ ] Web paketlerini anahtar, kaynak özeti, kullanım, tema, Unity yolu ve durumla eşleştir. Tekrarlı dosyaları ayır. 4.723 görsel girdisi ön sayımdır. Tam kullanım veya benzersiz kaynak sayısı sayma.
- [ ] Onaylı Gemini parçaları REV04 kapsamındadır. Tam kimlik önceliğini, atlası, dokuz dilimi, alfa kenarlarını, dokuları, Android sıkıştırmasını ve Türkçe fontları sınayıp eski grafiklere sessiz dönüşleri tespit et.
- [ ] Sprite Atlas V2 ile ilk aşamada Ortak (3), Elentha (13) ve Kragmir (13) arayüz görsellerini ayrı paketle. Tam ekran arka planları dışarıda tut. Editörde atlasları üret, dokuz dilim sınırlarını ve sahnenin paketlenmiş sprite kullandığını doğrula.
- [ ] Çanta ve örste 702 eşya simgesini birlikte görünme ve bellekte kalma süresine göre grupla. Mevcut eşya anahtarlarını ve sayfa bazlı yüklemeyi koru. Önce ortak simgelerde doğrudan doku yüklemeyi atlas destekli sprite kullanımıyla karşılaştır. Aynı cihaz ve kayıtla sayfa geçiş süresini, doku belleğini ve çizim çağrılarını ölç. Kaynak dokunun ayrıca yüklenmediğini ve simgelerin doğru kaldığını doğrula.
- [ ] Başlık sol üstte, tek kapatma simgesi sağda. Açılır menüde mevcut sahne görünür, dış alan karartılmaz. Boşluk, çarpı ve geri hareketi uygun katmanı kapatır. Arkadaki işlemi yanlışlıkla tetikleme. Ayrı mekânlar kendi sahnesini kullanır.
- [ ] Ortak düğme, sekme, satır, yazı hiyerarşisi ve dokunma durumları. Elentha ve Kragmir renkleri ve armaları aynı düzeni paylaşır. Diyaloglarda konuşmacı kimliği ve mekân tutarlı kalır.

### 3. Ekran aileleri
Her ailede web işlevi, Unity bağlantısı, boş/dolu/kilitli/hata durumları, ilerleme ve görsel kanıt takip edilir. Menüye ulaşma tek başına bitiş değildir.
- [ ] Açılış, yükleme, karakter seçimi ve tek oluşturma ekranı. Halk değişince arka plan ve figür değişir. Elentha ve Kragmir, dört sınıf, iki cinsiyet, mevcut saç, sakal, renk ve portre haklarını kontrol et. Yerel girişte saç, sakal ve renkler ile ad önerisi ve denetimi bağlı. T11 için dokunma, klavye, portre, çizim kalitesi ve cihazda kayıt devamlılığı açık. Onaylı B savaşçıları, Ares ve Kral unvanı korunur. Yüz seçimi, boynuzlu maske, hesap girişi ve şifre geri gelmez.
- [ ] İki başkent, 12 HUD parçası, dünya haritası, görev defteri, öğretici, diyaloglar. 88 koruma ve 48 poz kaydını başvuru olarak koru. `dotnet run -c Release --project unity/tools/MotorTest -- --rehber` Elentha savaşçısı ve Kragmir büyücüsüyle yerel kuralları sınar. Her turda Halvor, silah bedeli ve kuşanma, Bran, kurtarma günlüğü, yetenekler, günlük ödül, yerel sohbet, Bitir, tek ödül, dört yeniden açılış ve Sefer bağlantısı kontrol edilir. Hamleleri motor seçer. Unity’de ilk diyalogdan itibaren gerçek dokunma, savaş çubuğu, rehberi kapatıp açma, konum, bitiş kartı ve sonraki pencerenin odağını iki halkta elle doğrula.
- [ ] Karakter, çanta, eşya ayrıntısı, ekipman, yetenek, uzmanlık ve unvanlar.
- [ ] Savaş girişi, sefer haritası ve dört bölge, zorluk hafızası, keşif, zindanlar, Mühürlü Oda, Meydan ve VS. Mühürlü Oda özel 7×7 akışında kalır. Aktif Kristal Nöbeti korunur. Kaldırılan otomatik çiftçilik ve eski Nöbet geri gelmez.
- [ ] EK7 Yemin Pazarı, iki halkın klan obaları, karargâh ve ayrı görev/dükkân sekmeleri, Büyük Örs, geliştirme, tüccarlar, mağazalar, han, evcil hayvanlar, balıkçılık, hazine, anıt.
- [ ] Takvim, ödüller, profil, sıralama, arkadaşlar, posta, doğrudan kanal seçen sohbet ve mobil klavye. Yerelde mümkün olmayan çevrimiçi işlevleri taklit etme.
- [ ] Ayarlar, erişilebilirlik, bildirim, onay, hata, zafer, yenilgi ve ödül ekranları. Gereksiz tekrarlanan başlıkları ve kapatma satırlarını kaldır.

### 4. 3B savaş sunumu
- [ ] Özgün Korant kamerası, takım ve karşı taraf yerleşimi, hedef halkaları, sıra, can ve mana, durum simgeleri, kritik hasar, iyileşme, otomatik oyun ve hız. Mevcut sözleşme bir temel saldırı, en çok beş aktif beceri ve iki iksir yuvasıdır. Son Fable sürümünde tekrar doğrula. Solo akışta tek kahraman, gerçek grupta motorun verdiği kadro kullanılır. Konseptteki dört kişi oyun kuralı oluşturmaz.
- [ ] Yakın ve menzilli saldırılar, büyü, darbe, ölüm, zafer, dalga ve boss girişleri, kamera yakınlaşması, azaltılabilir sarsıntı, alan ışığı ve sonuçtan dönüş. Sunumu savaş olaylarına bağla. Hız değişiminde hasar, sıra veya ödül tekrarlanmasın.

### 5. 3B üretim
- [ ] Unity bölümündeki tek GLB geçici Xbot modelidir. Web paketlerinde 14 gömülü GLB, 7 karakter ve 11 hareket olmak üzere 32 eski aday var. Bunları yalnız hak, biçim, kalite ve iskelet uyumu açısından incele. Eski görünümleri otomatik geri getirme. 171 kimlik 171 yeni model siparişi anlamına gelmez. İki halk ve iki cinsiyet, dört sınıf, başlangıç ve gelişmiş zırhlar, silah, kalkan, saç, sakal, yaratıklar, boss ve savaş çevrelerini kimliklere bağla.
- [ ] Ortak iskelet, tutuş noktaları, ölçek, malzeme, hareket klipleri, animasyon olayları, mobil detay seviyeleri ve döndürülebilir ekipman önizlemesini doğrula. İlk uyum testinden sonra aynı yapıyı yaygınlaştır.
- [ ] Eksik veya kusurlu parçaları Astra’nın çalışma listesinde izle. Her satırda kimlik, referans, kullanım, boyut, şeffaflık, görünüş ve kabul koşulu olsun. 2B konsept, iskeletli 3B model ve hareket dosyası ayrı çıktılardır. Üretim ve kullanım haklarını kontrol et.

#### Çanta ve Büyük Örs’te iki parmak

Bir parmak Onayla üzerindeyken diğer parmakla muska, köz veya takı yuvasını değiştir. İlk parmak kalktığında komut gönderilmemeli. Yeni teklif için yeniden dokun. Toplu seçimde Sat veya Parçala basılıyken ikinci parmakla seçim değiştir. Eski dokunuş yeni listeye uygulanmamalı. Sayfa değiştirince, vazgeçince ve uygulama odağı kaybolunca aynı kontrolü yap. Android’de iki bırakma sırası, hızlı dokunuş, fare ve klavyeyle doğrulama açık.

#### Çanta üzerinden ekipman denemesi

Çantanın başlığında Tür düğmesi Hepsi, Silah, Zırh, Takı, Boşta ve Kuşanılı arasında geçer. Silahlar kalkanı da içerir. Sırala düğmesi Değer, Seviye ve Yeni arasında geçer. Sıralamada seçili örneğin sayfası izlenir. Örste farklı türden bir eşya seçilirse dönüşte görünmesi için filtre Hepsi olur. Çanta ve örsten çıkınca ilk ayarlara dönülür.

**Büyük Örs** kuşanılan eşyaları önce gösterir. Sonra nadirlik, kademe ve artı düzeyine göre sıralar. Eşit örneklerde çanta sırası korunur. Çantadan seçtiğin parça, sis değişiminde ve güçlendirmeden sonra kimliğiyle izlenir. Geçerli seçim yoksa eldeki taş ve akçeyle güçlendirilebilen ilk eşya açılır. Hiçbiri uygun değilse ilk eşya görünür. Seçili parçanın taşı eksikse uygun başka bir eşyanın sayfası ve numarası gösterilir. Bu uyarı seçimi değiştirmez.

**Toplu** tüm sayfalardaki boşta eşyaları açar. Standartları seç veya Nadirleri de seç, başlangıç artısında ya da altında olan, su verilmemiş eşyaları seçer. Eşsizler eski kayıtta derece alanı düşük olsa bile elle seçilir. Hızlı seçim önceki işaretlerin yerine geçer. Dokunarak ekleme ve çıkarma mümkündür. Sat veya Parçala onayında adet, varsa işlenmiş veya eşsiz sayısı ve toplam bedel gösterilir. Vazgeçince işaretler korunur. Örs Tozu kullanan kurallarda toz, F01 kurallarında Akçe ve her kademe için olası taş aralığı gösterilir. Kesin sonuç motor yanıtından gelir.

**Pazar** seçilen örneğin ilan fiyatı girişine gider. Kuşanılmış veya bağlı eşyalarda ilan açılamaz. Yaş, seviye, fiyat, günlük hak, yuva, ücret ve vergi için mevcut pazar kontrolleri kullanılır. Gönderimden önce eşya numarası ve net gelir tekrar gösterilir.

Çantada bir eşya seçip **Dene** ile takılı hâli ve deneme sonucunu karşılaştır. İki uygun yuva varsa ikisini de seçebilirsin. Takılı bir eşyada çıkarma denemesi sunulur. Çantadan açtığın denemede Geri seni çantaya götürür.

**Kuşan** onayı açıksa **Dene** seçtiğin yuvayı gösterir. Farklar ve Setler arasında geçiş yapabilir, diğer yuvayı deneyebilir ve **Şimdi** ile takılı hâle bakabilirsin. Geri son denenen yuvanın onayını açar. Eşya yalnız **Onayla** ile kuşanılır. Vazgeç ile çantaya dönersin. Deneme ekranından komut gönderilmez. Tek ve boş yuvaya doğrudan kuşanma korunur.

Çantada **Ayrıntı**, Büyük Örs’te **Önizle** veya profilde takılı parçayı aç. Zırh setinde simgenin yanındaki **Set 2/5** gibi bir sayaç etkin parçaları gösterir. Sayaca dokununca beş yuvadaki durum ve takılı parçaların güçlendirme seviyeleri açılır. Seçili satır incelenen eşyanın yuvasıdır. Aynı yuvada bu setten başka bir örnek varsa altta belirtilir. Başka kademeden zırh giyilen bir yuva bu sette eksik görünür. **Nitelikler** ile kaldığın sayfaya dönersin.

Yan niteliği olan eşyalarda son sayfada her yan niteliğin değerini ve hangi artılarda güçlendiğini görürsün. Geçmişi boş olan satırda çizgi görünür. +3, +6 ve +9 arasından yalnızca eşyanın ulaşabileceği bir sonraki artış gösterilir. Örneğin sınırı +2 olan bir takıda +3 artışı beklenmez. Eski kayıttaki Hız değeri, ilgili sürümde askıdaysa metinde belirtilir. Set görünümünden geri dönünce yan nitelik sayfası korunur.

**Farklar** denemeden önce ve sonra etkin olan eşyaların katkılarını karşılaştırır. Örneğin iki elli bir kılıcı denerken hem sağ el hem kalkan hesaba katılır. Güçlendirme sonrası nitelik şartı eksik kalan parça, çantada ve Büyük Örs’te seçildiğinde **Etkisiz** görünür. Bu parçayı çıkarma denemesinde katkısı tekrar düşülmez. Yüzdeler, işaretli değişimler ve yeni yan özellikler dörder satır gösterilir. Karakterin nihai gücü, set bonusları ve savaş katsayıları bu hesaba girmez. **Eşyalar** ile örnek listesine dönülür.

**Setler** etkilenen zırhları sınıf ve kademeye göre gruplar. Aynı kademenin farklı adlı parçaları birlikte sayılır. Her grupta şimdiki ve deneme sonrası etkin parça sayısını, 2, 4 ve 5 parça etkilerini görürsün. Kademe değiştirirken diğer seti görmek için sayfa çevir. Açılan ve kapanan bonuslar ayrı sayılır. Sürümde Hız askıdaysa o etki özete katılmaz. Bu görünümde ekipman ve kayıt değişmez.

`MotorTest --canta` iki halkta 13 yuvayı, aynı tabanın farklı örneklerini, iki el ve kalkan değişimini gerçek kuşanma sonucuyla karşılaştırır. Ayrıca DPI, yavaşlama, hareket azaltma ve hedef boyutu hesabını sınar. 1024² ve düşük kademede 512² sınırları, renk ve derinlik için piksel başına sekiz bayt varsayımıyla 8 ve 2 MiB eder. Gerçek sürücü ve URP bellek kullanımı cihazda ölçülecek.

Yerel sahne kurulurken boş katmana `Preview` adı verilir. Savaş görsel haritasındaki karakter prefabının köküne `DonanimTakimi` ekle. Halk, sınıf, cinsiyet ve silahlar dahil sabit yerel kadrajı tanımla. Her yuva ve tabanı iskelet üzerindeki parçaya bağla. Görünmeyen takıları açıkça işaretle. Tüm seçenekler eşleşene kadar portre sabit kalır ve değişen eşyalar listelenir. Geçici Xbot kullanılmaz.

Unity ve cihaz kontrolü açık. Özgün modelle parça temasını, ten ve saç uyumunu, yönü, iki kez dokunmayı, kutu dışını, saydam kenarları ve aynı çanta sayfasına dönüşü doğrula. Frame Debugger ile sabit kameranın yeniden çizmediğini, Profiler ile kalite ve yön değişiminde eski hedefin ve kapatınca tüm önizleme kaynaklarının bırakıldığını kontrol et.

### 6. Ses ve geri bildirim
- [ ] Ön sayımdaki 42 dosya ve 84 klibi dinleyip olaylara eşleştir. Açılış, halklar, şehir, savaş, silah, büyü, yaratık, menü, ekipman ve ödülü kapsa.
- [ ] Ses grupları, mesafe, sahne geçişi, eşzamanlı ses sınırı, kesinti ve isteğe bağlı titreşim. Sessiz ayar yeniden açılışta korunsun.

### 7. Mobil performans
- [ ] Ana inceleme 880×406. Yerleşim değiştiğinde 667×375, 568×320, geniş ve çentikli profillerde taşma, dokunma, klavye, geri tuşu, güvenli alan ve arka plandan dönüşü sına. Her ekrana ayrı sabit düzen yazma.
- [ ] Düşük, orta, yüksek ve ultra profilleri ile 30/60 FPS seçenekleri. İlk ölçüm hedefleri 3 GB Android için 30 FPS ve 700 MB toplam / 250 MB doku, 4 GB ve üstü için 60 FPS ve 900 MB toplam / 300 MB doku. Üç soğuk ve üç sıcak açılış, 30 dakika yoğun kullanım ve 20 aç-kapa turuyla ölç. Bunlar ölçülmüş sonuçlar değildir. Gerçek cihazda kare süreleri, bellek tepe değeri, yükleme, ısınma ve pil ölç. Ön yükleme, nesne havuzları, görünmeyen kaynakların bırakılması ve efekt yoğunluğunu sonuçlara göre ayarla.

### 8. Kayıt güvenliği
- [ ] Web deposu ve Unity uygulama alanı ayrıdır. Kaynakta dd_local_world_v2 bulunuyor. Son şemayı doğrula. İzinli dışa aktarım varsa yalnız oyun kaydı, yedek ve gerekli tercihleri al. Tarayıcı deposunun tamamını veya anahtarları aktarma. Erişilemeyen özel Yapıt kaydını taşınmış sayma. Şema, Unity içe aktarımı, çift aktarım, yedek ve geri alma kontrolü yap. Gerçek kayıt üzerine deneme yapma. Kesik yazma, bozuk veri, ileri sürüm, çift aktarım ve telefon kapanması testleri.
- [ ] Aktarım öncesi ve sonrasında karakter kimlikleri, eşya örnekleri, donanım, para, haklar, görevler, öğretici, zamanlayıcılar ve ödül geçmişini karşılaştır. Node tekrar testi gerçek kayıt göçü yerine geçmez.
- [ ] Fable son SHA ve veri biçimi geldiğinde tabanla dosya ve davranış farklarını çıkar. Mevcut kaynak bölge başına 25 aşama, dört bölge ve üç zorluk içeriyor. Önceki 100 aşama beklentisiyle farkı açık tut. 300 yapılandırma testi 300 oynanmış savaş sayılmaz. Mekaniği tek taraflı değiştirme.

### 9. Kabul ve teslim
- [ ] Tek kapsam listesinde ekran/akış, halk, durum, kaynak sürümü, cihaz, sonuç, açık kusur ve kanıt bağlantısı yer alsın. Eksik ekran ve bağlantıları otomatik karşılaştır, Türkçe özel karakter ve taşmaları denetle.
- [ ] Fable V7 ve onaylı sanat planıyla aynı dağılımı kullan. Gerçek Unity görüntüsünde yerleşim 25, sahne 15, malzeme 15, tipografi 10, halk kimliği 5, işçilik 15, ekranlar arası tutarlılık 15 puan. Hareket ve dokunma için çalışan akış gerekir. Önceden daha iyi olan yüzeyi geriletme. Hedef 90/100. 87 dahil, 90 altı toleranslı, 87 altı açık. Puanları uydurma veya ekranlar arasında ortalamayla kapatma.
- [ ] REV04 ve onaylı Gemini görselleri için zorunlu katkı yüzdesi veya alt sınır yok. Kaynakları tek sanat diline uyum, işçilik, okunabilirlik ve cihaz performansına göre seç. Kaynak kimliğini ve kullanım haklarını doğrula. Yeni 3B sahneleri zorla 2B görsele benzetme. SSIM yalnız teşhis içindir. Eski otomatik eşikleri ayrı göster. Kayıt, işlev, oyuncu hakkı veya koruma kaybında ve engellenen etkileşimde tolerans yok.
- [ ] İlgili kaynak, durum, referans ve cihaz değişmediyse kanıtı kullan. Ortak bileşen değiştiğinde etkilenen aileleri yeniden sına. Hazırlanmış kayıtlarla normal oyuncu testini ayır. Son oyuncu turunda geliştirici kilit açma veya kaynak verme kullanma.
- [ ] Anlamlı gruplarda normal push. Son uzak SHA eşleşmesini ve temiz kopyayı doğrula. Depo kökünde `bash unity/tools/yerel_dogrula.sh`, editör ve Android desteği bulunduğunda `UNITY_EDITOR=/gercek/yol/Unity bash unity/tools/yerel_dogrula.sh --android`. ARM64 IL2CPP, kurulum, güncelleme, sürüm, açılış ve kayıt devamlılığını kontrol et. Gizli anahtarları depoya koyma.
- [ ] Fable, model, editör ve cihaz bağımlılıklarını ayrı bildir. Kapsam dışı işleri ve doğrulanmamış sonuçları tamamlanmış gösterme. Son durum, commit, kanıt ve kalan bağımlılıkları tek özetle bildir.

### Savaş kaydını açma

`dotnet run -c Release --project unity/tools/MotorTest -- --oda` geçici kayıt kopyasında rünlü Mühürlü Oda ile normal savaş ayrımını ve hız kısıtını sınar. Önceki örnek yalnız tahtanın kendi hamlelerini denetliyordu. Rün işaretinin C# kayıt nesnesine aktarılması da zorunlu. Webdeki FAST_OFF listesi ve ortak savaş kuralı korundu. Kısıtlı karşılaşmada kayıtlı hız tercihini değiştirmeden 1× kullan. Yerel oyuncuda demoyu kapat. Atlamada motorun seçimini oyuncu yerine değiştirme. Gerçek Mühürlü Oda hakkıyla giriş, hareket temposu, demo sonrası manuel kontrol, ödül eşliği ve cihazda kesinti testi açık.

### Genel menü ve geri dönüş

`dotnet run -c Release --project unity/tools/MotorTest -- --harita` ile genel menüde beş satırın 44 pikseli karşılamadığı yüksekliklerde dört satıra geçişi sına. Geri dönüşte önceki sayfanın ilk kaydı görünür kalır. Çanta, örs ve profil kendi kapasitelerini kullanır. Cihazda açık yazı, onay, sayfa değiştirme ve dokunma davranışını ayrıca denetle.

### I21 · Yetenek ayrıntıları

Yetenekler bölümünde altın renkli ada dokununca beceri bilgisi açılır. Hedef, bekleme süresi, seviyeye göre mana bedeli, açılış koşulu ve etki metni ortak kurallardan gelir. Açık pasifler yuva kullanmaz. Düzeni yalnız sağdaki Tak ve Çıkar düğmeleri veya onaylanan öneri değiştirir. Ayrıntı açıkken satır sayısı değişirse Geri aynı becerinin bulunduğu sayfaya döner.

Temel saldırı adı sağ eldeki silaha göre savaş çubuğuyla eşleşir. Rapor silah sınıfını saklamadığı için silaha göre değişen vuruşlarda “Temel saldırı” yazılır. Büyücü ve yaratık hamleleri kendi adlarını korur.

`MotorTest --uzman` iki halkın dört sınıfında iki yolu, silah adlarını, etki metnini ve bedelleri denetler. Unity ve Android üzerinde dolu düzende beceri okuma, geri dönüşte satır konumu, sağ düğme ve öğretici geçişini doğrula.

### I25 · Mühürlü Oda

Seviye kilidi açıldığında taş olmasa da giriş kartı incelenebilir. Haftalık düzen, rünlerin etkileri, taş sayısı ve seviyeye uygun olası bosslar burada gösterilir. Portre örnektir. Oyuncu bedeli onaylayınca ortak motor rakibi seçer ve tek taş harcar. Yarım kalan oda savaş kaydından açılır. Sonuçtan çıkıldığında kart güncel taş sayısıyla tekrar açılır.

`--oda` iki halkta seviye eşiklerini, dolu çantayı, keşfi, nöbeti, eski onayı, değişmeyen tahta dizisini, kayıt dönüşünü ve ikinci ödeme reddini sınar. Rün tahtası güvenli alan değişince taş seçimini koruyarak yeniden ölçülür. En az 500 piksel genişlik ve 308 piksel yükseklikte her rün için en az 44 piksel ayrılır. 300–307 piksel yükseklikte yedi sıra tam yüksekliği paylaşır. Android’de dokunma, kesinti ve sonuçtan dönüş kontrolü açık.

### I25 · Gök Yarığı ve Kül Kulesi

Zindanlar menüsünden karşılaşma kartına girilir. Gök Yarığı bildiriminden de karta gidilebilir. Her iki kartta karakter, kurallar ve giriş onayı bulunur. Rakip simgesi yaratık grubunu temsil eder. Asıl dalgaları savaş başlangıcında ortak motor seçer. Savaş sonuçlandığında güncel karta dönülür. Yeraltı Ocağı da kendi kat listesine döner.

Gök Yarığı cumartesi 00.00 TSİ açılır, pazartesi 00.00 TSİ kapanır. Hafta sonu giriş hakkı, haftalık düzen, parça türleri ve Kader Çarkı bağlantısı ortaktır. Kül Kulesi katları kalıcıdır. Sıradaki Adsız, denetim direnci ve ilk geçiş ödülleri ortak kule modülünden okunur. Taş türü ve adedi kullanılan sürüme bağlıdır.

`--zindan` iki halkta üç gerçek Gök Yarığı girişi, tekrar reddi, kapanma sınırı, kule zaferi ve yenilgisi, yarım savaşın açılması ve sezon sonrasını geçici kayıtlarla sınar. Kule ödülleri 50, 100 ve 130. katlarda geçerli kurala göre karşılaştırılır. Bu katların ödül önizlemesi savaş ve denge kabulü sağlamaz. Android'de kartlar, müzik, arka plana geçiş ve dönüş açık.

### I25 · Yeraltı Ocağı

Zindanlar içinden sıradaki katı, ödülleri ve haftalık düzeni incele. Katlar onarlı aralıklara ayrılır. Geçilen ve ilerideki katların ödülleri okunabilir. Giriş yalnızca sıradaki kat içindir. Günlük ortak sefer hakkı, enerji, nöbet, keşif, seviye, dolu çanta ve sürmekte olan savaş denetlenir. Sezonun son katından sonra yeni kat sunulmaz.

Seri iniş önceki sezonda ulaşılan kata kadar açılır. Onayda her denemenin bedeli ve en çok kaç kat inilebileceği gösterilir. Enerji, ödül ve kat ilerlemesini ortak `depth.sweep` işlemi belirler. Sonuç ekranında kazanılan katlar, yenilgi, enerji, günlük sınır, dolu çanta veya önceki sezon sınırı gösterilir. Geri tuşu güncel Ocak durumunu getirir.

`--ocak` iki halkta 60 önizlemeyi, sezon değişimini, tekli savaşı ve seri inişi sınar. Zafer yolu için geçici envanterde +10 ekipman kullanılır. Bu deneme denge kabulü sağlamaz. Cihazda sayfalar arası geri dönüş, kademe ve ödül metinleri, onay sırasında arka plana geçme ve sezon dönüşü açık.

### I12 / I24 · Zafer Anıtı

Başkentteki altın işaret günlük ödülün hazır olduğunu gösterir. Anıt, tamamlanan haftanın sonucunu ve iki halkın puanlarını `zafer.view` yanıtından alır. Sefer belgesi yoksa ortak kuralların gösterdiği örnek savaş tarihinin yanında "Örnek savaş" yazar. Gerçek belgede kahraman listesi boşsa örnek adlar gösterilmez. Büyük Sefer düğmesi bu haftanın puanlarını açar.

Ödül tablosu ortak `ZAFER` verisinden gelir. Ödülün TSİ gece yarısındaki yenilenme saati ile etkin lütfun bitişi ayrı gösterilir. Gün veya etki değiştiğinde pano yenilenir. `--zafer-aniti` iki halkta geçici oyuncu katkılarını Büyük Sefer belgesine işler, hafta değişimini, beraberliği, altı ödül teslimini, kaydın yeniden açılmasını ve çift talep reddini sınar. Cihazda levha, dokunma, arka plandan dönüş ve gerçek çizim açık.

### I24 / I25 · Taş Yemini

Başkentteki Taş Yemini veya Zindanlar üzerinden altı kart açılır. Haftalık ortak baskın ilk kartta kalır. Ödüller, şampiyon, lider klan, iki halkın kralları ve Büyük Sefer ayrı kartlardadır. Unvanların süresi ve sahipleri ortak anıt kaydından okunur. Kral kartı seçim sonucunu ve boş tahtı da gösterir. Büyük Sefer kendi sorgusuyla açılır.

Baskın onayı dalga sayısını ve mevcut seviyenin ödüllerini gösterir. Onaydan sonra 2,6 saniyelik tören açılır. Oyuncunun halkı ilk el izini bırakır. İkinci el ve mühür ardından belirir. Hareket azaltma açıksa mühür ilk karede tamamlanır. Dokunmak töreni atlar. Geri tuşu, odak kaybı veya arka plana geçiş bekleyen girişi iptal eder. Dönem değişirse güncel pano açılır. Savaş başlangıcı yalnız bir kez gönderilir. Etkin keşif, nöbet, devam eden savaş, seviye ve haftalık hak kontrol edilir. Yenilgiden sonra tekrar denenebilir. İlk zafer çerçevesinin kazanılması sonuçta gösterilir. Haftalık hak pazartesi 00.00 TSİ yenilenir.

`--yemin` tören süresini, iptali, atlamayı ve tek giriş kuralını sınar. Geçici kayıtlarda 30. seviyenin 87 nitelik puanını dağıtır. İlk yenilgiden sonra test envanterindeki +10 eşyaları kuşanır. İki haftalık zaferi, savaş sırasında yeniden açılışı, mükerrer teslim reddini ve tek çerçeveyi denetler. Denge değerlendirmesi kapsam dışındadır. `--otag` gerçek seçim akışını ve tahtı sınar. Cihazdaki dokunma, görsel tören, savaş sunumu ve sonuç ekranı açık.

### I24 · Sıralama ve Büyük Sefer

Şehir menüsünde Topluluk → Sıralama üzerinden oyuncu veya klan tablosunu aç. Seçenekler ile tablo türünü, halk filtresini ve dönemi değiştir. Genel sıralama Meydan puanını veya toplam klan gücünü gösterir. Günlük, haftalık ve aylık sıralama dönem içinde kazanılan puanı veya gücü gösterir. Bu üç dönem UTC takvimini kullanır.

Dünya motorunun döndürdüğü sıra korunur. Sırama git ve Klanıma git yalnız ilgili kayıt tablodaysa görünür. Oyuncu satırı profile, klan satırı tanıtıma gider. Kazanılmış çerçeveler korunur. Kaldırılan dönem ödülleri için teslim düğmesi yoktur.

Seçenekler → Halklar ile Büyük Sefer puanlarını, kişisel katkıyı, iki halkın kalıcı etkilerini, geçen haftayı ve etkin bonusu incele. Büyük Sefer pazartesi 00.00 TSİ itibarıyla yenilenir. Bekleyen katkıyı ortak war.view işlemi kaydeder. Meydan’daki günlük halk yarışı ayrı kalır.

`--siralama` iki karakter, iki klan, 32 tablo görünümü, yapay üyeler, filtreler, kapanışlar ve eski çerçeveyi sınar. Cihazda kendi satırına atlama, geri dönüş ve uzun adların çizimi açık.

### I24 · Klan üyeliği ve yetkiler

Klan yönetiminde üye alımını doğrudan katılım veya başvuru olarak değiştir. Davetleri ve bekleyen başvuruları Klan bul ekranında, gelen başvuruları yetkili karakterle karargâhta aç. Davet için aynı halktan uygun bir yerel oyuncunun kartını kullan. Üyeler ekranında rütbe, çıkarma ve devir işlemleri hedefin kimliğine bağlıdır. Yetki ve kota bilgileri ortak klan kurallarından gelir. Üyelik girişte eşitlenince doğru ekrana dönülür.

`dotnet run -c Release --project unity/tools/MotorTest -- --klan-yetki` iki halk için üçer karakterle başvuru, davet, eski onayın reddi, rütbe sınırı, reislik devri ve son üyenin ayrılmasını sınar. Seviye ve Akçe geçici kopyada hazırlanır. Üyelikler, bağışlar ve Oba Nişanları oyun komutlarından gelir. Davet limitini üç günün son milisaniyesinde ve süre dolduğunda kontrol et. `--klan` mevcut keşif, karargâh, bağış, görev ve dükkân akışını ayrıca sınar.

Unity ve cihazda özellikle uzun adları, son üye uyarısını, Vazgeç düğmesini, üyelik kaybından sonra geri dönüşü ve karakter değişiminde yetkilerin yenilenmesini denetle.

Klan kartı üye listesini, tanıtımı ve başvuru eşiğini gösterir. Duyuru yalnızca üyeler içindir. Yönetimde her düzenleme tek alan gönderir. Boş metni onaylamak o alanı siler. `--klan-yetki` yetkisiz değişikliği, 400 karakteri, altı dolu satır sınırını, yüksek güç eşiğini ve kayıt dönüşünde alanların ayrılığını denetler. Unity klavyesinde çok satırlı girişten sayısal güç alanına, sonra da tek satırlı sohbete geçişi sına.

Karargâh tesislerinde hazine, maliyet, süre, mevcut etki ve sonraki seviye görünür. `--klan-yetki` iki halkta aynı 20.000 Akçelik kayıttan beş ayrı ilk yükseltme başlatır. Yetkisiz işlem, yetersiz hazine, ikinci ödeme ve seviye sınırını denetler. Kontrollü saatte 599.999 ve 600.000 ms anlarını karşılaştırır. Demirhane tamamlandığında üyenin Büyük Örs önizlemesi ile işlemde kesilen Akçe eşleşmelidir. Uygulamanın arka plandan dönüşü ve sayaç yenilemesi cihazda açık.

Oba Avı ekranı dört sandığın hasar eşiğini, ödülünü ve alma durumunu gösterir. `--klan-yetki` iki halkta kuruluş gününde sandık almayı, ertesi gün katılan oyuncunun hasar vermeden ödül alamamasını ve Tepegöz savaşından sonra hakkın açılmasını sınar. Kayıt yeniden açıldığında aynı sandık ikinci kez alınamaz.

Topluluk ekranındaki kademe bağlantısı yapay üyeler hasar vermeden önce seçim yapılabilmesi için `ping` sonrası yerel klan kaydını okur. Yetki ve seviye denetimi `clan.hunt` komutunda kalır. Oba Avı ve Hisar ekranından bugünkü sıralama, tahmini ödüller, önceki avın ilk beşi ve posta açılır. İki halkta üç kademede savaş, ilk hasar kilidi, 1–8 katılımcı, gün değişimi ve tek seferlik posta `--klan-yetki` kapsamındadır. Klan seviyeleri yalnız test kopyasında hazırlanır. Cihazda gün değişiminde açık onayın kapanmasını ve sayfa dönüşünü denetle.

Sancak Direği → Sancak ve pelerin ekranında herkes mevcut tasarımı ve bir sonraki pelerin boyunu görür. Reis amblem, renk çifti ve pelerin rengini taslakta birleştirir. Geri al kayıtlı tasarıma döner. Kaydet ve Onayla tek `clan.banner` gönderir. `--klan-yetki` altı boy, taslak, ret, kayıt dönüşü, reis değişimi, üye savaş kaydındaki pelerin ve ayrılmayı sınar. Unity ve cihazda katmanları, ekran boyutu değişirken taslağı, onaydan vazgeçmeyi ve karakter geçişini kontrol et. Savaş kaydındaki veri, üç boyutlu pelerinin çizildiğini kanıtlamaz.

`Assets/_Korant/Arma/Resources/KorantArma.png` hazır gelir. Ortak amblem sırası, boylar veya çizim değişince Node ve sharp 0.35.5 ile `node unity/tools/klan_arma.mjs` çalıştır. Ardından aynı komuta `--denetle` ekle. 29 katman ve 32 amblem tek dokudadır. game-icons.net amblemleri Lorc, Delapouite ve Carl Olsen tarafından CC BY 3.0 ile sunulmuştur. Kaynak ve uyarlama bilgileri oyunda Sancak Direği → Amblem kaynakları ekranındadır.

“Klan bul” ve “Başvurular ve davetler” ekranları son `clan.search` sonucunu yerel olarak süzer. Her görünüm aramasını ayrı tutar. Klan kartından geri dönünce liste yenilenir. Pencere kapandığında veya klana katılınca filtreler silinir. `--klan-yetki` Türkçe I ve İ ayrımını, ayrı yazılmış Ş ve Ğ işaretlerini, tekil sonuç sayısını, geri çekme ve davet işlemlerini sınar. Cihazda arama, klavyeden geri dönüş ve karakter değişimi açık.

Karargâhtan bağış sıralaması, seviye ayrıcalıkları ve klan günlüğü açılır. Sıralama yalnızca katkısı olan ilk on üyeyi gösterir. Seviye tablosu tesis eklenmeden önceki üye sınırlarını gösterir. Günlük saatleri TSİ ile yazılır. Uzun olay metninin tamamı Oku ile açılır.

### I22 · Yemin Pazarı

İlanı açmadan önce eşya örneği, geçerli fiyat aralığı, hemen kesilecek ücret, süre ve satılırsa postaya gelecek tutar gösterilir. Hesaplar ortak fiyat ve vergi kurallarını kullanır. Alıcı onayı satıcı, fiyat, nadirlik ve kalan bakiyeyi gösterir. Süre dolunca İlanlarım ekranında çantada yer yoksa iade bekler. Satış bedeli postadan alınınca ilan yuvası açılır.

`dotnet run --project unity/tools/MotorTest -c Release -- --pazar` iki halkı sırayla satıcı yapar. Başlangıç çantası ve bakiyeleri geçici kayıtta hazırlanır, yapay alıcılar kapalıdır. Üç günlük açılış, bağlı ve kuşanılmış eşyalar, fiyat alt ve üst sınırları, ilan ücreti, geri çekme, günlük hak, posta ve ikinci ödeme engeli sınanır. 48 saatin dolmasına 1 ms kala ilan açıktır. Tam çantada iade, boşluk açıldıktan sonra tek kez tamamlanır.

Oyuncu ilanları son liste yanıtı üzerinde Türkçe ad, tür, nadirlik ve sınıfla süzülür. Silahlar kalkanları da kapsar. Sıralama yeni ilan, düşük ve yüksek fiyat seçeneklerini sunar. İncele, ilandaki eşyanın kendi niteliklerini, gereksinimlerini, satıcısını ve kalan süreyi gösterir. Geri dönüş ve sıralama ilan kimliğini izler. Süresi geçen veya listeden çıkan bir ilanın onayı başka eşyaya taşınmaz. `--pazar` aynı ad ve fiyattaki iki örneği farklı nitelik tohumlarıyla denetler. Cihazda arama klavyesi, geri tuşu, sayaç ve ekran dönüşü açık.

Eski +3 takı bugünkü +2 tavanını aşınca ortak kural sonlu ilan fiyatı üretmeyebilir. Bu durumda Bilgi satırı nedeni açıklar. Eşyanın artısı ve nitelik tohumu değişmez. Son kural tesliminde fiyat aralığını yeniden denetle. Cihazda fiyat girişi, geri dönüş ve süre dolumunda onay deneyi açık.

### I22 · İskele

Atış bekleme süresi, şamandıra penceresi, çubuk hızı, yeşil alan genişliği ve günlük hak ortak kurallardan gelir. Defter keşfedilen türleri, yakalama sayılarını ve en ağır balıkları kovadan ayrı izler. Satış öncesinde tek türün veya bütün kovanın bedeli gösterilir. Ek ödül doğrudan çekiş sonucundan okunur.

`dotnet run --project unity/tools/MotorTest -c Release -- --iskele` iki halkta erken ve geç dokunmayı, atış sırasında yeniden yüklemeyi, gece sınırını, ödülün tek kez teslimini, satışları ve yükseltmeleri sınar. Kontrollü başlangıç bakiyesi ve üyelik sonu yalnız geçici test kaydındadır. Motor testi, uygulama yeniden başlatıldığında açık çubuğun geri geldiğini kanıtlamaz. Telefonda dokunma, arka plana geçiş, uygulamayı kapatma ve ses geçişi açık.

### I22 · Otağ ve Irk Hazinesi

Kral Edran veya Kral Volgar Demirdiş ile konuşurken **Otağ ve Hazine** düğmesi yönetim ekranını açar. Topluluk menüsünde de aynı yol bulunur. Otağda seçilmiş kral, adaylık koşulları, depozito, haftalık oy, ferman, hazine, son 50 ulufe ve posta yer alır. Yetkili oyuncu listeden veya kendi halkındaki başka bir karakterin kartından ulufe verebilir. Yapay oyuncu için onayda posta oluşmayacağı belirtilir. Tutarı, alıcıyı ve yetkiyi ödeme anında ortak motor yeniden denetler.

`dotnet run --project unity/tools/MotorTest -c Release -- --otag` iki halk için geçici karakterler ve başlangıç hazinesi hazırlar. Seviye, yaş ve bakiyeler test verisidir. Adaylık, oy, tahta geçiş, depozito iadesi, ferman ve ödeme ortak motor işlemleridir. Sonucun öngörülebilmesi için seçimde yapay oyuncular kapalıdır. Yapay alıcı önizlemesi ayrı bir kayıt kopyasında sınanır. Alıcı postası diske yazılıp yeniden açılır ve aynı ödeme tekrar denenir. Bu kontrol Android kurulumu veya gerçek oyuncu kaydıyla yapılmamıştır.

### I22 · Diyar Haritası

Sefer ve Otağ üzerinden Vahran haritası açılır. Dört işaret ve yanlarındaki satırlar aynı aşama kilidini, karakterin açık zorluğunu ve bölge hedefini kullanır. Dar alanda metin listesine dönülür. Hâkimiyet ekranında bu haftanın puanları, geçen haftanın sonucu ve etkin bonuslar görünür. Nüfus ekranı halkların güncel dengesiyle karakterin son Bereket durumunu ayrı gösterir.

`--diyar` iki halkın geçici kayıtlarıyla üç kademeyi, eski kademe hakkını, yeniden yüklemeyi, hafta sınırını, beraberliği, yedi yatay alanı ve dar listeye geçiş ölçütünü sınar. Yıldızlar, bekleyen puanlar ve dengesiz nüfus örneği test verisidir. Gerçek galibiyet, Unity çizimi ve cihaz dokunuşu henüz doğrulanmadı.

### I22 · Han, Ahır ve Karaborsa

Han içinde etkin içeceğin kalan savaş hakkı ve etkisi görünür. İçecek değişiminde oyuncu silinecek etkiyi onaylar. Çorba, azami enerjiye kadar gerçek kazanımı ve günlük hakkı gösterir. Ahırda yalnız kendi halkının yoldaşları incelenebilir. Pasif nitelikler, destek hamlesi, ödeme seçeneği, deneyim ve ortak günlük besleme hakkı aynı kayıttan okunur. Karaborsa dokuz rafın eski fiyatını, indirimini ve yeni fiyatını sunar. Onayda eşya derecesi, seviye koşulu ve nitelikler görünür.

`--mekan` iki halkta geçici karakterler ve sınır durumları için hazırlanmış kayıtlarla çalışır. Etki bitişini, gün değişimini ve raf yenilemesini son milisaniyenin iki yanında sınar. Gerçek cihazdaki dokunuşlar ve oyuncunun özgün kaydıyla devam henüz doğrulanmadı.

### I22 · İksirci, Tüccar ve Maden

Maelis'in Can ve Mana iksirleri tekli, beşli veya onlu alınabilir. Ücret, kapasite, parşömen stoğu ve seviye koşulu ortak kurallardan gelir. Halvor'un öğretici satışı sınıf silahına bağlıdır. Sonrasında Halvor malzeme ve genel satış, Demirhan silah ve kalkan, Korhan zırh, Selin takı ilanları ve takı satışı sunar. Silah ve zırh rafları sınıfa göre süzülür. Takı ilanlarına oyuncu pazarı koşulları uygulanır.

Tek eşya görünümünde Akçe ve Yakut yanında sabit tabanda Örs Tozu, V7 taş kuralında Kaba Bileği Taşı görünür. 120 eşyalı çantada boş bir filtre seç. Dolu uyarısını, satış veya parçalama sonrasında boşalan yeri ve güncel bakiyeyi denetle. Toplu seçimde bedelleri, Örste malzeme teklifini ayrı denetle.

Toplu satışta seçilen örnekler tek tek işaretlenir. Kuşanılanlar dışarıda kalır. Standart seçimi artılı, su verilmiş ve yüksek nadirlikteki örnekleri eklemez. Satış yalnız tek onayla yapılır. Maden, hava etkisini ve sekiz saatlik sınırı gösterir. İlk cevherin saati stok işlevinden bulunur. Sonrasında oyuncu Yenile ile miktarı güncelleyebilir. Toplama bedeli ve takas miktarı işlem anında motor tarafından hesaplanır.

`--dukkan` iki halkı, geçici bakiyeleri, günlük sınırları, satışta örnek korumasını ve kayıt dönüşünü kapsar. Gerçek oyuncu kaydı ve cihaz görünümü açık kalır.

### I22 · Saat ve hava tahmini

Öğretici bitince şehir adının yanındaki saat ve hava adına dokunarak tahmini aç. Şehir adına dokunmak menüyü açmayı sürdürür. Saat, cihazın saat diliminden bağımsız olarak TSİ gösterir. Pano geçerli altı saatin kazancını ve bedelini, ardından gelecek dilimi gösterir. Tüm tahmin ile bugünün kalan dilimlerine ve yarına bakılabilir.

Saat ve tahmin ortak oyun takvimini izler. Etki ve oranlar doğrudan oyun kurallarından okunur. Açık pano dilim değiştiğinde kendini yeniler. Şehirdeki saat için her dakika dünya sorgusu yapılmaz. Önbelleğin kapsamadığı bir saate dönülürse eski hava yerine Tahmin görünür.

`--hava` iki halkta Node ve Jint sonuçlarını 12 sınırın öncesi ve sonrasında karşılaştırır. Maden, örs, gün devri, kayıt bütünlüğü ve UTC+3 saatini sınar. Gerçek cihazda başlık, arka plandan dönüş ve dokunma açık.

### I23 · Görev panoları ve Kader Çarkı

Kemikli Koru’da atlama onayını geri tuşuyla iptal et ve aynı satıra dön. Atlamayı onaylayınca ödül özetini bir kez göster. Savaşçının silahı varsa “Çantada aç” ile doğru örneği seç. Oyuncu kuşanmadan donanım değişmemeli. Yeniden girişte ödül kartı tekrarlanmamalı. Açık savaşa dönüldüğünde atlama seçeneği kapalı kalmalı.

Öğretici sonrasında başkentte ana görevin hedefi ve ilerlemesi portre altında görünür. Açma düğmesi yalnız teslim bekleyen günlük görevleri sayar. Genişletince hazır olanlar önce gelir, ardından ilerleme oranı en yüksek olanlar görünür. Eşitlikte içerik sırası korunur. Dört günlük hedef için yer yoksa iki hedef ve Tümü düğmesi kalır. Açık veya kapalı tercihi cihazda dd_qtrk anahtarına yazılır.

Hazır veya kilitli günlük hedef, panoda ilgili satırı açar. Ana görev hazırsa adımın ayrıntısı açılır. İzleyici ödül vermez. Gün değişince boşta duran şehir görünümü yenilenir. Açık menü kendi zamanlayıcısını kullanır. Cihazda gün devri, dar ekran ve yeniden açılış kontrol edilecek.

Şehirde Görevler simgesindeki rozet, öğretici bittikten sonra hazır ana ve günlük ödülleri sayar. Günlük giriş ve toplu ödül de sayıya dahildir. Haftalık ve aylık teslim sayıları defterde ayrı gösterilir. Tüm görevler görünümü ana seferi ve 21 dönem görevini altışar kartla gösterir. Günlük bonus zincirleri haftalık ve aylık panoda kalır.

Karttan açılan panoda ilgili görev kimliği bulunur, dört veya beş satırlık düzende doğru sayfa açılır ve hedef işaretlenir. Oyuncu ödülü panoda alır. Geri dönüşte defterin önceki sayfası açılır. Dönem sınırında eski isteği yürütmeden önce liste yenilenir.

Günlük toplu ödülün ilerlemesi, ortak kurallardan gelen eşikte durur. Giriş ödülü sayılmaz. Gün içinde erişime açılan görev ilerleme sağlayabilir. Hafta ve ay başında belirlenen listenin dışında kalan görevlerin başında Ek yazar. Ödül tesliminde gerçek işlem yanıtı gösterilir. Hızlı Av jetonları doluysa oyuncu, toplu ödülü almadan önce uyarılır.

Git düğmesi savaş önizlemesini veya ilgili ekranı açar. Uygun günlük Boss yoksa Sefer açılır. Parçalama Çanta ekranında yapılır. Kader Çarkı günlük hakkı ve biriktirilmiş parçaları ayrı gösterir. İki ödül listesindeki oranlar oyun tablolarından hesaplanır. Parça kullanımı onay ister. Dolu çantada çevirme kapalıdır.

`--gorev` geçici kayıtlarda iki halkın görev bağlantılarını, hakları, çarkı, ödüllerin birer kez teslimini ve jeton sınırını sınar. `--takvim` takvim ve dönem geçişlerini denetler. Cihazda geri dönüş, dokunma, çark sunumu, ödül metinleri ve gün değişirken açık onayın kapanması ayrıca kontrol edilecek.

### I23 / I25 · Keşif ve Hızlı Av

Keşif, süre başına Akçe ve deneyim öngörüsünü ortak kuraldan okur. Başlangıçtaki üyelik çarpanı ve bitiş zamanı kayıtla birlikte korunur. Erken dönüş onay ister. Süre dolduğunda aynı keşif kimliğiyle ödül teslimi yapılır.

Sefer, günlük jeton satırı ve Keşif üzerinden Hızlı Av açılır. Bekleme sırasında karşılaşma ekranından da erişilir. Uygunluk yalnız `quick.info` sorgusundan gelir. Oyuncu onayladığında gösterilen aşama kimliğiyle `quick.run` çalışır. Sonuçta yıldız, deneyim, Akçe, kalan enerji ve ganimet gösterilir. Ortak bekleme, görevden kazanılan bir jeton veya varsa günlük üyelik hakkı kullanılarak ayrı onayla kaldırılabilir. Üyelik başlatılmaz.

`--hizli-av` iki halkın geçici kayıtlarında erken dönüş, bitiş sınırı, tekrar teslim, üyeliğin bitmesi, yüksek seviyede gerçek motor savaşı, ortak bekleme, jeton ve enerji yenilenmesini sınar. Unity ve Android'de onay açıkken arka plandan dönme, süre dolumunda dokunma, sonuç sesi ve düşük donanımda uygunluk sorgusunun gecikmesi açık.

### I23 · Ana görev ağacı

Görev Defteri ortak kuralların seçtiği sıradaki hedefe götürür. Ana görevler 16 bölüme ayrılır. Ödülü hazır görevler ayrı listelenir. Görev ayrıntısında bölüm, tür, ilerleme, ödül ve bitmemiş ön koşullar yer alır. Kilitli bir göreve dokunarak eksik adımlara ulaşılabilir. Ödülü alınan görev de listede kalır. Ayrıntıda temel ödül, teslim anında ise motorun gerçekten verdiği miktar görünür.

`--ana-gorev` iki halk için geçici kayıtlarda 64 göreve erişimi, ön koşulları, hedefleri ve tek teslimi sınar. Adsız için altı koşul tek tek eksiltilir. Test girdileri 64 görevin tümünün oynanarak bitirildiği anlamına gelmez. Cihazda bölümler arası geri dönüş, kaydırma, ödül sonrası sıra ve ses ayrıca sınanacak.

Hurda Ayıkla ve Kırık Mızraklar için açık görev ayrıntısı ve Görev Defteri takibi doğrudan çantaya gider. Parçala ödülü etkin kurala göre açıklanır. Sat akçe verir. Test iki halkta da satışın ve parçalamanın aynı sayacı ilerlettiğini, yeniden açılışta ödülün hazır kaldığını ve ikinci ödemenin reddedildiğini sınar.

### I27 · Kural kimliklerinin sıralanması

`--uyum` kural kimliklerinin Jint varsayılan sırasını Node tarafında sabit ICU en-US karşılığıyla kıyaslar. Türkçe adlar ve aynı 29.025 çift ayrıca iki tarafta açık tr-TR etiketiyle karşılaştırılır. Kural kimlikleriyle karşılaştırıcılı dizi sıralaması ayrı kaydedilir. Ortamın varsayılanına bırakılan web çağrıları Türkçe sistemlerde hâlâ farklı sonuç verebilir. Bu denetim Fable ürünündeki sıralama kararını veya Türkçe Windows doğrulamasını kapatmaz.

### I25 · Vahran Destanı

`dotnet run -c Release --project unity/tools/MotorTest -- --destan` iki halkta sekiz bölümün kilitlerini, okuma sayfalarını, karşı halkın anısını, üç bulmacayı ve tek ödülü sınar. Hazırlanmış ilerleme ile I. bölümde zafer ve tekrar, VII. bölümde rün sonrası yenilgi gerçek motor hamleleriyle yürür. İlk hamleden sonra dünya serileştirilip yeniden açılır. Diğer savaşların sonuçları bu deneye dahil değildir.

`node unity/tools/destan_resimleri.mjs --denetle` dört kaynak paketi, sekiz bölüm ve mobil JPEG özetlerini karşılaştırır. Yeniden üretim için aynı komutu bayraksız, FFmpeg ile çalıştır. Yalnız açık bölümün çizimi bellekte tutulur.

Editör ve Android’de bölüm müziği, Türkçe metinler, görüntü netliği, geri tuşu, savaştan sonsöze geçiş, arka plana alma ve bellek tüketimi açık. Rün çözümü kayda geçer. Savaşı başlatmak için oyuncu onayı gerekir.

### I26 · Cihazdaki ses ve erişilebilirlik tercihleri

Karakter oluşturma, seçim ve şehir menüsünden Ayarlar açılır. Ses ve Erişilebilirlik sekmelerinin varsayılanları ayrıdır. Tercihler cihazda kalır. Canlı Meydan için mevcut süre anahtarı kullanılır. İki kat süre bir sonraki hamleyle başlar. Hız değişimine kapalı kipler 1× kalır. Serbest savaşlarda 0,7× seçeneği, 1×, 2× ve 3× hızlar bulunur. Kamera takibi, sarsıntı, %35 büyük çubuklar ve yatay yön bağımsız seçilir.

Erişilebilirlik → Ses ve efektler sayfasında tek kanal ses, hareketi azaltma, vuruş parlaması ve ışıma ayrı ayrı seçilir. Varsayılanlar yalnız görünür sayfayı sıfırlar. Tek kanal seçildiğinde şehir ve savaş dinleyicileri ses kanallarının ortalamasını iki kulağa da verir. Hareket azaltma önceki kamera ayarlarını saklar, takip ve sarsıntıyı durdurur, mermi izini gizler ve parçacıkları azaltır. Merminin kendisi, hedef, isabet süresi ve hasar bilgisi korunur. Vuruş parlaması kapalıysa anlık efekt ışığı yakılmaz ve efekt parlaklığı sınırlanır. Işıma yalnız orta ve yüksek kalitede kullanılabilir.

`dotnet run -c Release --project unity/tools/MotorTest -- --erisim` on tercih, eski hız, süre ve kip kilitleriyle 64 ses ve efekt birleşimini sınar. `dotnet run -c Release --project unity/tools/SavasTest` oynatma süresini ve olay sırasını karşılaştırır. `dotnet test -c Release unity/tools/SavasArayuzTest` büyük çubukları çentikli ve dar alanlarda sınar.

Android’de yön değişimi, arka plandan dönüş, Canlı Meydan sayacı, cihaz tercihlerinin yeniden açılışta kalması ve sabit kamera ile Cinemachine ayrı kontrol edilecek. Kalabalık savaşta çubukların hedefle ilişkisi ve dokunma doğruluğu açık. Kulaklıkla şehirden savaşa geçiş, stereo dönüşü, URP ışıması ve vuruş parlaması cihazda ayrıca sınanacak.

### I19 / I26 · Okuma ve renk işaretleri

Ayarlar → Okuma sekmesinde normal, büyük (%112) ve çok büyük (%125) metin, yüksek kontrast ve renk işaretleri vardır. Bu sekmenin sıfırlaması ses ve savaş ayarlarını korur. Menü metinleri alana sığacak şekilde küçülebilir. Yüzdeler özgün puntoya uygulanır. Savaşta uçan sayı ve etki yazıları aynı ölçeği kullanır. Yüksek kontrast yerel menü metinlerine uygulanır.

Çanta ve Büyük Örs'te seçili hücrenin köşeleri işaretlidir. Üstteki kilit bağlı eşyayı, soldaki S zırh setini, sağdaki noktalar yan nitelik sayısını gösterir. Eşya ayrıntısında bu bilgileri yazıyla denetle. Bağlı eşya pazara konamaz. Kuşanılmamışsa doğrudan satılabilir veya parçalanabilir. Renk işaretleri açıldığında eşyanın bir çizgisi Standart, iki çizgisi Nadir, üç çizgisi Eşsiz anlamına gelir. Sefer ganimetlerinde de aynı işaretler kullanılır. Önizlemede ünlem eksik şartı, yıldız değişen değeri gösterir. Savaşta türü bilinen olumlu ve olumsuz etkiler artı ve eksiyle başlar.

`--okuma` on iki ayar birleşimini, `--canta` iki ekranda tüm eşya derecelerini sınar. `SavasArayuzTest` eksik tanım ve olumlu veya olumsuz etkide işaret seçimini denetler. Unity ve cihazda Türkçe metin sığdırma, küçük simgeler, dinamik yazılar, kontrast, çubuklarla çakışma ve kare süresi açık.

### I26 · Ses altyazıları ve etkinlik hatırlatmaları

Ayarlar → Bildirim bölümünde ses altyazıları başlangıçta kapalıdır. Açıldığında ses kapalıyken de Türkçe replikler ve oyun uyarıları görünür. Replik ve kısa uyarı süreleri ayrı tutulur. Büyük Örs sonucu, muska koruması ve seviye kaybı dahil işlem yanıtından okunur. Ayrı klibi olmayan örs olayları mevcut başarı veya başarısızlık sesini kullanır. Yeni dalga ve halk çalgıları için ayrı kayıt yoktur.

Şehirde etkinlik hatırlatmaları başlangıçta açıktır. Öğreticiyi bitiren oyuncu Dünya Baskını, klan üyesiyse Hisar Kuşatması ve Meydan sezonu sonu için 60 ve 5 dakika kala üst şeritten ilgili ekrana geçebilir. Yerel takvim 30 saniyede bir okunur. Gecikmede kalan dakika gösterilir, son 50 ve 3 dakikaya girildiğinde ilgili uyarı artık çıkmaz. Altı saniyelik şerit her tarih ve eşikte cihaz başına bir kez gösterilir. Tercihler ve altı son tarih karakter kaydından ayrı tutulur. Android arka plan bildirimi gönderilmez.

`MotorTest --bildirim` iki halkta takvimi ve kayıt bütünlüğünü, ArayuzTest replikleri ve kısa uyarıları, SavasTest atlanan dalgaları sınar. Sesle eşzamanlılık, ekran katmanları, dokunma ve duraklatmadan dönüş Unity ve Android üzerinde kontrol edilecek.

### I26 · Karakterin bildirim merkezi

Şehirde üst şeritteki Bildirimler düğmesi ve Topluluk → Bildirimler aynı listeyi açar. Etkinlik bandı altı saniye boyunca düğmenin yerini alır. Sayaç şehre dönüşte ve şehirde her 30 saniyede bir depo kopyasında `notif.peek` ile hesaplanır. Liste `notif.list` yanıtından kurulur. Yeni kayıt varsa gösterimden sonra aynı zaman damgasıyla `notif.read` gönderilir. İlk listede Yeni işaretleri kalır. Sessize alınan kategorilerin iletileri listede görünür, sayaca eklenmez. Karakterin on kategori tercihi oyun kaydında kalır.

Oku → İlgili ekrana git yalnız tanınan tür ve hedef çiftlerinde çalışır. Kervan mevcut Yakut Kartı'nın günlük hakkını ve varsa eski bakım bilgisini açar. Kart hakkı yalnız oyuncu Teslim al dediğinde verilir. Eski motor süren hakkı, V7 ise F01 kaydındaki iade tutarını gösterir. Bakım ekranı salt okunurdur. İadeyi yalnız ortak motorun kayıt göçü yapar. Ödeme akışı yoktur.

`MotorTest --bildirim` 21 hedef eşlemesini, iki karakteri, eski ekranı, kayıt dosyasını yeniden açmayı, kategori sessizliğini, arkadaşlık isteğinin korunmasını ve tek teslimi sınar. Hedef eşleme denetimi ekranlara cihazda dokunma kontrolünün yerini tutmaz. Cihaz bildirimleri ve sessiz saatler açık.

### I26 · Duyurular ve Diyar akışı

Şehirde Bildirimler ile Duyurular ayrı düğmelerdir. İki sayaç şehirde aynı geçici depo kopyasında 30 saniyede bir yenilenir. Etkinlik bandı iki düğmenin yerini kısa süreliğine alır. Topluluk üzerinden iki bölüme de gidilebilir. P28 gereği şehirde otomatik Diyar akışı sorgusu veya olay şeridi yoktur.

Duyurular son 30 haberi gösterir. Liste görüntülendiğinde yeni haberler o karakter için liste zamanına kadar okundu sayılır. Diyar akışı doğrudan açıldığında haberlerin okunma zamanı korunur. En yeni 20 olay ortak motorun verdiği tarihe göre sıralanır. Genel sohbetteki sabit duyuru ve Halk sohbetindeki ferman veya ulufe ayrı alanlardan gelir. Gün ve saatler TSİ ile gösterilir. Uzun metinlerde kaydırma ve konum çizgisi bulunur.

`MotorTest --duyuru` geçici yerel belgelerle iki karakteri, sayaçları, boş listeyi, uzun gövdeyi, son 30 ve 20 sınırlarını, ilk okuma işaretlerini ve sabit duyurunun 299999 ile 300000 ms anlarını sınar. Yönetim arayüzü ve uzaktan haber gönderimi eklenmedi. Kaydırma, odak, uzun yazı ve iki düğme için Unity ile cihaz kontrolü açık.

### I26 · Şehirde tek elle oynama

Ayarlar → Yerleşim bölümünde Sola, Orta ve Sağa seçenekleri bulunur. Orta ilk yerleşimi korur. Sola ve Sağa, altı kısayolu sıralarını değiştirmeden savaş düğmesinin yanına taşır. Sohbet şeridi karşı kenarda kalır. Gizle seçilince şehir adına dokunarak Topluluk → Sohbet üzerinden kanallara, Posta üzerinden mektuplara ulaşılır. İki tercih yalnız bu cihazda saklanır. Varsayılanlar sadece bu sekmeyi sıfırlar.

Önizleme, şehir ve levha yerleşimi aynı güvenli alan hesabını kullanır. `MotorTest --harita` iki halkı, üç yönü, açık ve gizli sohbeti, en az 44 piksellik hedefleri, tercihlerin okunmasını ve bozuk değerleri sınar. `MotorTest --topluluk` şehir menüsünden alternatif yolları denetler. Android’de başparmak erişimi, ayarlardan dönüş, önizleme ve kalıcı tercihler açık.

### I26 · Android cihaz bildirimleri

Şehir → Bildirimler → Bildirim türlerini yönet → Cihaz bildirimleri. Varsayılan kapalıdır. Yalnız Aç veya İzin ver seçildiğinde Android bildirim izni istenir. Hem bu kurulumdaki karakter tercihi hem oyun kaydındaki `notif.dev` hem de sistem izni gerekir. Aktarım tek başına bildirim başlatmaz. Karakter seçimine dönüşte eski alarmlar ve gösterilen bildirimler iptal edilir. Bildirime dokununca oyun açılır.

Enerji, maden, günlük ve haftalık yenilenme, keşif ve isteğe bağlı Meydan ile Gök Yarığı zamanları ortak kurallardan gelir. Etkin bakım yalnız eski kural tabanında planlanır. Cihazın yerel saatinde varsayılan sessiz dönem 23.00–08.00, günlük sınır dörttür. Android gecikmeli teslimde saati ve sınırı tekrar denetler. Kesin alarm veya ağ izni gerekmez. Yeniden başlatılan cihazda oyun açılıp karaktere girilince plan yeniden kurulur.

`MotorTest --bildirim` iki halk, plan içeriği, kategori, saat dilimi, günlük tavan ve izin durumlarını denetler. `unity/tools/AndroidTest/UyariTest.java` teslim kurallarını JVM üzerinde sınar. Unity Gradle çıktısı, Android 13 ve üzeri izin penceresi, kanal kapatma, bildirim simgesi, dokunarak açılış ve arka planda gerçek teslim cihazda sınanacak.

### I27 · Komut kapsamı

`dotnet run --project unity/tools/MotorTest -c Release -- --basarim` iki halkta on grubu ve tüm kademe metinlerini web kurallarına göre sınar. Hedef sırası mevcut ilerlemeyle belirlenir. Unvan ve kalıcı bonuslar kaydedilmiş kademelere bağlıdır. Sonradan azalan sayaç kazanılmış bir kademeyi geri almaz.

`dotnet run --project unity/tools/MotorTest -c Release -- --koleksiyon` iki halkta web kataloğuyla ad ve simge eşleşmesini, eski rozetlerin birleşmesini, dokuz eşiğin hemen altını ve tam sınırını denetler. Ödül alındıktan sonra kayıt yüklenir, tekrarlanan talebin reddi ve net bakiyeler sınanır.

`dotnet run --project unity/tools/MotorTest -c Release -- --ansiklopedi` iki halkta bütün yaratık ve eşya ayrıntılarını okur. Arama, yanlış kayda ait yanıt, sınıf ayrımı, iz önizlemesi, kişisel sayaçlar ve on kaynak türü sınanır. Okuma sonunda yerel depo bayt düzeyinde aynı kalmalıdır. Ansiklopedi açılırken şehirdeki olağan eşitleme bu ölçümün dışındadır.

`node unity/tools/act_listesi.mjs --denetle` sabit web kaynağındaki doğrudan `ACT.ad` atamalarını ve tanım yerlerini kontrol eder. Bir komut birden fazla ekran yoluna gidebilir. Bir atamanın varlığı, özelliğin açık olduğunu veya cihazda denendiğini göstermez. Kural tabanı değiştiğinde komut ve tanım yeri farklarını incele, ardından listeyi yeniden üret.

| Web yolu | Unity karşılığı | Açık kontrol |
|---|---|---|
| `achs`, `achCat`, `titleGoal`, `titleLock` | Başarımlar ve unvanlar → Hedefler. Tümünde en yakın hedefler önde, gruplarda oyun sırası korunur. Kilitli unvan doğrudan hedefine gider. | Cihazda son sayfadan hedefe geçiş ve geri dönüş |
| `titles`, `titlePicker`, `titleSet`, `badgeBonus` | Profilden unvan seçimi, hedefte seçme ve kaldırma, kalıcı bonusların etkin sınırları. Sezon unvanları ayrı kalır. | Cihazda kayıt dönüşü ve sezon sonu |
| `collectionOpen`, `collectionCat`, `collectionMissing`, `collectionPage` | Başarımlar ve unvanlar → Vahran Koleksiyonu. Sekiz grup, tamamlanma çubukları, eksikleri süzme, rozet ve Ansiklopedi bağlantıları | Cihazda son sayfa, bölüm ve ayrıntıdan geri dönüş |
| `collectionRewards`, `collectionClaim` | Dokuz tek seferlik ödül, kayıtlı haklar, alındı ve kilit durumları. İçerik ortak kural tablosundan alınır. | Gerçek kayıttan devam, ses ve çifte dokunma |
| `codex`, `cxZone`, `cxRead`, `mob`, `goStage`, `exchange` (önizleme) | Ansiklopedi → bölge, Türkçe ad araması, özellikler, kişisel ganimet, iz harcamadan inceleme ve aşamalara geçiş | Cihazda klavye, kaydırma ve geri dönüş |
| `exchange`, `exchangePick`, `exchangeDo` | Açık boss aşamasında İz Takası, eşsiz seçim kartları, harcanacak ve kalacak izlerle ayrı onay. Savaş hakkı bittiğinde yeterli iz varsa takas erişimi sürer. | Cihazda çift dokunma, ses, geri dönüş ve yeniden açılış |
| `cxType`, `cxSlide`, `cxCls`, `cxItem` | Eşya kataloğunda tür sayfaları, sınıf süzgeci, başlangıç ve en yüksek nitelikler, ayrı kaynak sekmesi | Cihazda yazı büyütme ve bellek |
| `bag`, `bagF`, `bagSrt`, `bagPick`, `bagOne` | Çanta başlığında sayfa ve filtreden bağımsız doluluk, altı tür ve üç sıralama, aynı örneği izleme, tek eşya satma ve parçalama | Dokunma ve boş filtre |
| `breakWin`, `pick`, `pickGrade`, `sell`, `dismantle` | Çanta → Toplu, tüm sayfalarda seçme, tutar ve tek onay | Cihazda sayfa, vazgeçme ve açılış |
| `bagGo`, `marketPick` | Çanta → Pazar, seçili örneğin fiyat aralığı ve onaylı ilan. Örs ve kuşanma çantada | Cihazda klavye ve geri dönüş |
| `erisim`, `aeSes`, `aeTog`, `aeSet` | Ayarlar sekmeleri, altı savaş ve yön tercihi, dört ses ve efekt seçeneği, üç okuma tercihi, ses altyazıları, el yönü ve sohbet şeridi | Diğer seçenekler, odak ve cihaz doğrulaması |
| `news`, `tab` (feed) | Duyurular, Diyar akışı, Genel ve Halk sabitleri | Cihazda uzun metni kaydırma ve sekmeden geri dönüş |
| `notifs`, `notifCat`, `notifGo`, `notifQuiet` | Şehir → Bildirimler, türler, okuma, cihaz planı ve sessiz saat | Android izin, arka planda teslim ve sesli uyarı |
| `payCard` | Kervan ve bildirim üzerinden etkin kartın günlük hakkı | Cihazda gün devri ve kayıt devamlılığı |
| `hatirlatDenetle` → `mnBaskin`, `clanHisar`, `meydan` | Şehirden etkinlik ekranına dokunarak geçiş | Gerçek cihazda takvim ve güvenli alan |
| `destan`, `destanSel`, `destanPlay`, `destanGo`, `destanPick`, `destanOutro`, `destanMemory`, `destanBack` | Destan, bölüm okuyucu, seçimler, sonsöz, karşı halkın anısı ve listeye dönüş | Cihazda savaş dönüşü, ses ve kayıttan devam |
| `p23Hava`, `realmWeather` | Şehir saati → Hava durumu → Tüm tahmin. Etkiler, bedel ve altı saatlik dönemler | Cihazda şehir başlığı, gün geçişi ve arka plandan dönüş |
| `qboxToggle` | Başkentte görev izleyicisini açma ve küçültme, hazır günlük sayısı, hedef ve ilerleme | Cihazda tercih, yazı boyutu ve dokunma |
| `questLog`, `logReturn`, `qlOpen` | Görev Defteri → Tüm görevler. İlgili dönem panosunda seçilen göreve gitme, eski sayfaya geri dönüş ve hazır ödül rozeti | Cihazda gösterge, gün sınırı ve boyut değişimi |
| `mqSel`, `mqGo`, `mqTrack`, `mqClaim` | Görev Defteri, Ana görevler, bölüm, ayrıntı ve hazır ödüller | Eksik ön koşuldan dönüş ve gerçek bildirim |
| `kesif`, `kesifSure`, `kesifCik`, `kesifDon`, `kesifAl` | Keşif → Süre ve öngörü → Dönüş veya teslim | Üyelik ve süre sınırı |
| `havKos`, `havAtla` | Hızlı Av → Aşama onayı, sonuç veya bekleme | Jeton, günlük hak ve arka plan geçişi |
| `quests`, `questGo`, `gift`, `questClaim`, `questBonus`, `weeklyClaim`, `weeklyBonus`, `monthlyClaim`, `monthlyBonus` | Görev panoları → Git veya Al | Görevden dönüş, dönem devri ve bildirim |
| `wheel`, `wheelPool`, `wheelFreeInfo`, `spin`, `wheelBack` | Kader Çarkı → Oranlar, Çevir ve Geri | Parça onayından vazgeçme, görsel sunum ve gece yarısı |
| `iksir`, `ikSec`, `ikAdet`, `tcPot`, `ikScroll` | Maelis → Paket veya parşömen → Onay | Dolu stok ve gece yarısı |
| `npcMerchant`, `npcBuy`, `tuccar`, `npcSilah`, `npcZirh`, `npcTaki`, `tcSub`, `tcCls`, `tcBuy` | Halvor veya Tezgâhlar → Sınıf seçimi ve alış | Kilitli pazar, takı filtresi ve zırh devri |
| `tcPick`, `tcPickG`, `tcPlain`, `tcSell` | Çantadan sat → Tek tek veya Standart seçimi → Onay | Birden çok sayfa, iptal ve geri tuşu |
| `mine`, `mineCollect`, `mineUp`, `mineTrade` | Maden → Topla, Yükselt veya Madenci takası | Hava değişimi, üyelik sonu ve arka plandan dönüş |
| `han`, `hanIc`, `hanOnay`, `hanVazgec` | Han → İçecek veya çorba → Onayla veya Vazgeç | Etki biterken ve gece yarısı açık onay |
| `ahir`, `ahirSec`, `ahirAc`, `ahirKusan`, `ahirBesle` | Ahır → Yoldaş ayrıntısı → Aç, Kuşan, Çıkar veya Besle | İki halkta geri dönüş, pasif değerler ve destek hamlesi |
| `karaborsa`, `kbBuy` | Başkent veya Yemin Pazarı → Karaborsa → Raf onayı | Çanta doluyken malzeme, yenilenme anında eski onay |
| `diyarMap` | Sefer veya Otağ → Diyar Haritası → Bölge, Hâkimiyet, Nüfus ve Bereket | Cihazda işaret, geri dönüş, dar alan ve hafta değişimi |
| `rRun`, `rVote`, `rVoteGo`, `rDecree` | Otağ → Haftalık seçim ve ferman | Cihazda metin, oy onayı ve hafta geçişi |
| `rGrant`, `rGrantGo` | Irk Hazinesi veya oyuncu kartı → Ulufe ver → Posta | Cihazda tutar, geri tuşu ve teslim |
| `marketSell`, `marketBuy` | Pazar ve İskele → İlanlarım veya Oyuncu ilanları | Cihazda fiyat, onay ve posta dönüşü |
| `zaferAniti`, `zaferAl` | Zafer Anıtı → Son sonuç, kahramanlar, günlük ödül, lütuf süresi ve Büyük Sefer | Cihazda başkent işareti, gün ve hafta geçişi, geri dönüş |
| `monument`, `yeminGo`, `yeminRite` | Taş Yemini → Şampiyon, lider klan, krallar, Büyük Sefer, haftalık baskın onayı ve atlanabilir tören | Cihazda simgeler, odak kaybı, geri tuşu, hareket azaltma ve savaşa geçiş |
| `rankMenu`, `rank`, `rkPer`, `rkFac`, `rkFind` | Topluluk → Sıralama. Oyuncu ve klan tabloları, dönem, halk filtresi, kendi satırına atlama ve Büyük Sefer | Cihazda satır odağı, boyut değişimi ve filtre dönüşü |
| `guildClear` | Klan bul → Ara → Temizle | Cihazda klavye ve filtre dönüşü |
| `klSym`, `klPair`, `klCape`, `klBannerSave` | Sancak Direği → Sancak ve pelerin | Cihazda renk, amblem, boy ve tek onay |
| `klHunt` | Topluluk veya Oba Avı → Av kademesi | İlk hasardan önce seçim ve gün değişimi |
| `clanClaim` | Oba Avı ve Hisar → Sandık al | Cihazda gün değişimi ve ödül görünümü |
| `klFac` | Karargâh → Karargâh tesisleri | Cihazda onay, süre dolumu ve arka plandan dönüş |
| `clanApply`, `clanUnapply`, `clanJoin`, `clanDecline`, `klInvite` | Klan bul ve oyuncu kartı | Süresi geçen davet ve kayıt dönüşü |
| `clanPage`, `klNotice`, `klNoticeSave` | Klan bul → Tanıtım ve üyeler, Klan yönetimi → Duyuru, tanıtım veya en düşük güç | Klavye geçişleri ve uzun metinler |
| `klAccept`, `klReject`, `klOpen`, `klMember`, `klRank`, `klKick`, `klTransfer`, `clanLeave` | Karargâh → Yönetim, Başvurular veya Üyeler | Yetki kaybı, işlem onayı ve eski sayfaya dönüş |
| `mode` ile `akin`, ardından `vsStart` | Zindanlar veya Giriş takvimi → Akın → Katıl | Açılış ve kapanışta eski onay, sıralama ve sonuç sesi |
| `mnBaskin`, `baskin`, `baskinDetail`, `baskinGo` | Zindanlar veya Giriş takvimi → Dünya Baskını → Saldır | Karaduman, katkı dökümü ve ödül postasına dokunma |
| `liveFind`, ardından `vsStart` | Meydan → Canlı Meydan → Rakip ara → Düello | 15/30 saniye, arka plandan dönüş ve tek hamle |
| `feudGo`, ardından `arenaVs` | Meydan → Kan Davası → Rövanş → İlk rakip → Onay | Savunma raporundan seçim, vazgeçme ve geri dönüş |
| `mzBuy` ve `hallUp` | Meydan → Meydan Marketi veya Şan Dükkânı | Gün değişiminde eski onayı iptal et, Şan ve ürün adlarını cihazda kontrol et |
| `reports`, `repOpen`, `repSub`, `repList` | Posta → Savaşlarım veya Savunmalarım, Meydan → Savunmalarım, Kariyer → Zafer | Uzun tur kayıtları, geri dönüş ve saldıranı Kan Davası'nda bulma |
| `meydan` savunma sekmesi, `arenaEvents` | Meydan → Savunma kahramanın, bugünkü ve dünkü halk puanları → Ödüller | Ekipman değişimi sonrası savunma değerleri ve gece geçişi |
| `season`, `seasonTitle` | Meydan → Sezon veya Kariyer → Meydan puanı | Haftalık sayaç, kapanış postası, unvan ve önceki sıralama |
| `mode` ile `rift` ve `kule`, `modInfo` | Zindanlar → Gök Yarığı veya Kül Kulesi. Karşılaşma kartı, kurallar, hak, ödül, onay ve sonuç | Cihazda kart, zaman sınırları, geri dönüş ve müzik |
| `mode` ile `depth`, `depthFloors`, `depthSweep` | Zindanlar → Yeraltı Ocağı. Katlar, haftalık düzen, tekli savaş ve seri iniş | Cihazda onay iptali, sezon geçişi, rapor ve yeniden açma |
| `mode` ile `well`, ardından `avciRoute` | Zindanlar → Avcı Seferi | Altı iz düğmesi, ayrıntıdan dönüş ve kısmi sonuç kartı cihazda sınanacak |

Sabit kaynakta Mini Dizi anahtarı `SERIES_ACIK=false`. Geçici V7 karşılaştırmasında bulunmayan beş `series*` adı bu kapalı özelliğe aittir. Seri savaşın `battle.sweep` yolunu ayrı tut. Fable son tesliminde etkin yolları yeniden karşılaştır.

### Avcı Seferi

`dotnet run -c Release --project unity/tools/MotorTest -- --avci` iki halkta sekiz rotanın tüm dalga kurulumlarını Node ile karşılaştırır. Dört örnek savaşı ilk hamleden sonra yeniden açar. Tam ve kısmi sonuçları, taşları, kayıtları, son hakkı ve ikinci ödülün reddini sınar.

Unity ve cihazda üç aşamanın her birinde iki izi değiştir. Seçilmiş izlerin renk ve metinle ayırt edildiğini, 9–10. dalga zırh delme uyarısını, haftanın etkisini, yaratık havuzlarını ve son dalga kaptanını kontrol et. Ayrıntılardan ve giriş onayından geri dönünce rota ve hakları doğrula.

### Savunma raporları ve sezon

`dotnet run -c Release --project unity/tools/MotorTest -- --rapor` aynı yerel dünyadaki iki karakterin saldırı ve rövanşını oynatır. Savaşlar ve savunmalar için özet, iki tarafın birim dökümü ve tur kaydı açılır. Rapor kimliği ve zamanı birlikte denetlenir. Bir başkasının raporuna erişim, eski kayıt yuvası, yedi günlük liste sınırı ve başarılı savunma puanının Meydan açılınca bir kez verilmesi sınanır.

Kapanış deneyi için iki karakterin puanları ile 9 ve 10 maçlık geçmişi geçici kayıtta hazırlanır. Ortak motor sıralamayı, yumuşak puan sıfırlamasını, ödül postasını ve unvanı belirler. İkinci teslim reddedilmelidir. Cihazda sezon açıkken pazartesi sınırından geçişi, uzun raporun son sayfasından geri dönmeyi ve arka plandan dönünce hakların güncellenmesini ayrıca sına.

Savunma ekranı Meydan'a kayıt olan savunma düzeninin gücünü ve özelliklerini gösterir. Günlük yarış bilgisi aynı rakip sorgusundan gelir. Rövanş hazırlığında ikinci bir rakip sorgusu yapılmaz. `--rapor` sınaması ek oyuncu botlarını kapatır. İlk senaryoda iki savaştan Elentha 6, Kragmir 0 puan alır. İkinci senaryo için ilk saldırı sonrasında karakter seviyeleri geçici kopyada ters çevrilir. Rövanşı Kragmir kazanır ve gün 3–3 biter. Her iki senaryoda gerçek kuralların gönderdiği katılım postalarını ve oyuncu bakiyelerini denetle.

### Kan Davası ve Şan

`dotnet run -c Release --project unity/tools/MotorTest -- --meydan` iki halkta rövanş seçimiyle savaş başlangıcını ayrı sınar. Seçim ücretsizdir. İlk sıradaki rakibe karşı savaş onaylanınca tek hak düşer. Sınırı dolan veya kaydı silinen rakip seçilemez. Gerçek savaşta kaybetmeyen karakterin önceki yenilgisi test kaydında hazırlanır.

Yedi market ürününün Şan maliyetini ve teslimini, ek hakları, gün devrini ve üç kalıcı bonusu kontrol et. `a_dust` sabit sürümde 150 Örs Tozu, geçici V7 kopyasında 15 Kaba Bileği Taşı verir. Kimliği ve günlük sayacı korunur. Son teslimde kayıt göçünü ayrıca denetle. Sınama için hazırlanan seviye ve Şan bakiyesi gerçek oyuncu kaydına yazılmaz.

### Canlı Meydan

`dotnet run -c Release --project unity/tools/MotorTest -- --meydan` iki halkla 13.00 ve 21.00 TSİ eşleşmelerini, 29/30 seviye sınırını, ortak Meydan hakkını, rakip kısıtlarını, ayrı puanları ve ilk hamleden dönüşü sınar. Yerel eşleşme mevcut oyun motorunu kullanır. Yeni bir çevrimiçi hizmet kurulmaz.

Unity ve cihazda Canlı Meydan ekranında süreyi 15 saniyeden 30 saniyeye uzat. Hamle beklerken sürenin azaldığını, süre dolduğunda tek bir otomatik seçim yapıldığını, sonraki turda elle oynanabildiğini ve arka plandan dönüşte hamlenin tekrarlanmadığını doğrula. Normal Meydan ve parti sayacını ayrıca denetle.

### Dünya Baskını

`dotnet run -c Release --project unity/tools/MotorTest -- --baskin` iki halkın aynı geçici kayıtta Karaduman’a saldırmasını, yarıda dönüşü, ortak hasarı, Köz payını, gün ve hafta geçişini, iki ödül postasını ve yinelenen teslimin reddini sınar. Başlangıç havuzu ilk barajın bir puan altındadır. Ekipman ve başlangıç Köz bakiyesi sentetiktir. Savaş, hak, sıralama ve ödül işlemleri ortak oyun kaynaklarından gelir.

Unity ve cihazda Karaduman portresini, kuralları, iki halkın katkılarını, haftalık barajları, Kül Öfkesi açıklamasını ve baskın müziğini denetle. Sonuçtan katkı dökümüne ve baskın ekranına dön. Posta ödüllerini aldıktan sonra çevrimdışı yeniden açılışta bakiyeleri doğrula.

### Akın

`dotnet run -c Release --project unity/tools/MotorTest -- --akin` iki halkta 11/12 seviye sınırını, altı açılış ve kapanışı, TSİ gün devrini, UTC sıralama dönemini, keşif ve nöbet kilitlerini sınar. Dört geçici yerel dünyada son hak kullanılır. Savaş ortasında kayıt kapatılıp açılır. Puan, ödül, sıralama ve kayıt Node kaynağıyla karşılaştırılır.

Unity ve cihazda Zindanlar ve Giriş takvimi yollarını aç. Kapanışta eski onayın düştüğünü, sıralama ve kişisel rekorun doğru döneme ait olduğunu kontrol et. Son dalgayı tamamlamadan puan kazandığında sonuç ve sesin etkinlik ödülüyle uyuştuğunu doğrula.

### Sancak Savaşı

`dotnet run -c Release --project unity/tools/MotorTest -- --meydan` iki halkta Meydan yolunu, 39/40 seviye kilidini, Sancak ve Meydan haklarının ayrımını, ilk hamleden dönüşü, üç kontrol noktasını, Şan ödülünü ve gün devrini sınar. Beraberlik kartı için ayrıca örnek veri kullanılır. `SavasTest` tam oynatma ile atlama sonrasındaki skoru olaylarla karşılaştırır.

Unity ve cihazda Meydan üzerinden Sancak Savaşı’nı aç. Üç rauntta takımın yenilenmesini, 1× hızı, kontrol noktası duyurularını, eski kayıttan dönüşte skorun korunmasını ve sonuçta üç noktanın ayrı gösterimini denetle.

### Anıt Savaşı

`dotnet run -c Release --project unity/tools/MotorTest -- --anit` iki halkta 19. seviye kilidini ve beş kuşakta 13 savaşı sınar. Sentetik başlangıç kayıtlarından üretilen Node olayları, puanlar, anıt hasarı, ilk hamleden dönüş, son ödül ve kalıcı kayıt C# köprüsüyle karşılaştırılır. Tekrar ödül ve son günlük hak denemeleri de kapsanır.

Unity ve cihazda Şaman Yashka ve Zindanlar üzerinden iki etkinliği ayrı ayrı aç. Haftalık Taş Yemini yolunun korunduğunu denetle. Anıt Savaşı’nda sancak yönlerini, onaydan geri dönüşü, anıtı elle hedeflemeyi, can ve puan göstergelerini, dirilmeyi, müziği ve 1× hızı kontrol et. Uygulamayı kapatıp savaşa dön. Sonuçtan sonra kalan hak ve Şan kaydını doğrula.

### Kristal Nöbeti

`dotnet run -c Release --project unity/tools/MotorTest -- --nobet` iki halkın yerel dünyasında tekli mücadeleyi, ortak odayı ve sandığı sınar. 65. seviye başlangıç karakterleri sentetiktir. Tam etkinlik senaryosunda dalgalar, Lav Yürek, katkılar ve sandık oyun komutlarıyla oluşur. Ayrı bitiş örnekleri haftalık sınırı denetler.

Unity’de Şaman Yashka veya Zindanlar yolundan gir. İki yerel karakteri aynı partiye kaydet. Lobiden çıkışta nöbet kaydının korunduğunu, uygulamayı yeniden açınca doğru karakterin odaya döndüğünü, 25 saniyelik sayacı ve sıra değişimini denetle. Savaş sırasında arka plana geç, yenilenen sırayı ve sonuçtan nöbete dönüşü izle. Süresi dolmuş hamleye, ikinci katkıya ve ikinci teslimata izin verilmemeli. Eski odalarda kayıtlı hamleler o sürümün rastgele sayı düzeniyle oynatılır. Gerçek cihaz, sahne ve çevrimdışı kayıt aktarımı ayrıca açık.

### Oto İksir ve kalan kullanım

`dotnet run -c Release --project unity/tools/MotorTest -- --iksir` tek oyunculu düşük can örneğinde Oto İksir açık ve kapalı seçimini, elle içme, bekleme ve kalan stoğu sınar. Tercih, otomatik hamle seçilmeden önce savaş motoruna geçer. Elle içme iznini motor verir. Sayılar her oyuncu sırasında bekleyen birimden gelir. Yerel savaşta örnek kurulumun oyuncu ve beceri adları kullanılmaz. Mana için geçici savaşta 24/160 ve 23/160, boş stok ve tercih değişikliği sınanır.

`dotnet run -c Release --project unity/tools/SavasTest` Kristal Nöbeti örneğindeki üç üyenin sıra, sınıf, beceri ve iksir bilgilerini ayrı denetler. Başlangıç savaşçısında kilitli beceriler yalnız gösterim içindir. Adlar `oyun-son/js/adlar-tr.js` kaynağından `node unity/tools/beceri_adlari.mjs` ile üretilir. Temel saldırı adı silaha göre gelir. Açılış seviyelerini ortak motor belirler.

### Kesintiden sonra tek sonuç

- Açık bir seferle karaktere dön. Kayıtlı sefer kartında bölge, aşama, zorluk, rakip ve kaydedilen hamle sayısı görünmeli. İlk öğretici dövüşü de 1-1 kimliğini kullanır. Kemikli Koru, Mühürlü Oda ve diğer kiplerde kart açılmamalı. Karakterler ekranına çıkarken portre bırakılmalı.
- Seferde veya ortak odada kayıtlı hamlelerden dönerken açılış ve önceki adımlar ilk kareden önce sessizce uygulanır. Son kayıtlı hamlenin sonucu görünür. Yeni savaşın girişini ve diğer kiplerin temposunu koru. Editörde ve cihazda çift ses, eski hasar sayıları, dalga geçişi ve ilk yeni seçimi denetle.
- `dotnet run -c Release --project unity/tools/MotorTest -- --sonuc` iki halk için ilk ve son hamleden sonra yeniden açılışı, her hamlenin kayıtlı olaylarını, sonuç yanıtı alınmadan kapanışı ve aynı sonuç tekrar gönderildiğinde kayıt eşliğini sınar. Ayrı bir kopyada son yazım geçici dosyada bırakılır. Aynı saat ve tohumla toparlanan dünya kesintisiz kayıtla karşılaştırılır.
- `dotnet run -c Release --project unity/tools/MotorTest -- --ilk-sefer` iki halk, dört sınıf ve iki cinsiyet için 16 ayrı yerel kayıtla öğreticiden ilk seferin sonucuna kadar ilerler. Olağan koşuda iki temsilî karakter kullanılır.
- `dotnet run -c Release --project unity/tools/MotorTest -- --rehber` iki halkta satın alınan öğretici silahını sıralı çantada kimliğiyle bulur ve deneme ekranında önerilen yuvaya takar. Başkentte, sefere dönüşte ve sonuçtan sonra aynı örneği, yuvayı ve güçlendirme seviyesini denetler. İlk hamleden önce ve sonra kaydı yeniden açar. Giriş bedelinin bir kez düşmesini, hamlenin olaylarını, sırayı, ödülü ve ekipmanı denetler.
- Bunlar yerel motor kontrolleridir. Unity sahnesinde 667×375 düzeni, oyuncunun kurduğu grup ve Android’de zorla kapanış ile yeniden açılış testi açık.

### I10 · Oyuncunun seçtiği yerel oyun kaydı

İlk açılışta boş dünyada **Kayıt yükle** ile tek bir Korant JSON dosyası seçilir. Android sistem dosya seçicisi yalnız o belgeyi okumak için geçici erişim alır. Editörde aynı işlem JSON dosyası açar. Önizlemede sürüm ve karakter sayısı görünür. **Vazgeç** kayıt yazmaz. **Yükle** dünyayı mevcut kayıt kuyruğu üzerinden yazar. Kaynak dosya korunur. Dolu dünyaların üzerine yazma ve hesap birleştirme kapalıdır.

- Android’de belge sağlayıcısının yanıtı beklenirken **Vazgeç** veya cihazın geri düğmesi okumayı iptal eder. Geç gelen dosya onaya taşınmaz. Yeni seçim ayrı bir istekle başlar. Sistem seçicisi açılırken uygulamanın odağı kaybetmesi tek başına iptal sebebi değildir. `unity/tools/AndroidTest/BelgeTest.java` akış, iptal ve boyut sınırını JVM’de denetler. Android’de yavaş sağlayıcı, arka plandan geri dönüş ve yeniden seçim ayrıca doğrulanır.
- Sabit tabanın `dd_local_world_v2` değerindeki `{v,dump}` dışa aktarımı desteklenir. V1 tek oyunculu hesap ve V2 yerel hesap ayrı sınanır. Tarayıcı deposu, oturum veya başka bir sunucu hesabı alınmaz. Dosya UTF-8 ve en çok 32 MiB olmalıdır. Web oyununun JSON.stringify çıktısının dışındaki anahtar tekrarları, sayı veya kodlama değişiklikleri reddedilebilir.
- Yerel açılış ve aktarımda kayıt içeriği denetlenir. V7 `e9ad90a` ile XP, Akçe ve Yakut sayısal veya `null` olabilir. Aktarımda bu alanlara yeni değer yazılmaz. Web biçim denetimi seviye için de `null` kabul eder. Unity’de geçerli seviye gerektiren karakter aktarımı, kayıp seviyeyi geri getiren bir kural bulunmadığı için bu durumda durur ve kaynak korunur. Eşyalar liste, kahramanlar ve günlük durum nesne olmalı. Eksik isteğe bağlı eski alanlar korunur. Bozuk ortak belge reddedilir. Sağlam özetli son yuvanın içeriği bozuksa otomatik geri alma uygulanmaz. Açılış durur, iki dosya korunur. Sağlam yedeğe dönüş için fiziksel bütünlük denetimi ayrı kalır.
- Geçici dünyada karakterlerin ve eşya örneklerinin kimlikleri, donanım bağlantıları, hesap, ortak belgeler ve açık savaş hamleleri denetlenir. Karakter kartlarını ortak hesap kuralları oluşturur. Aktarım sırasında oyun zamanı ilerletilmez. İlk girişte mevcut web kurallarının göçleri uygulanır. Eski parti göçünde silinecek yarım savaş varsa aktarım durur.
- Boş dünyaya ilk web aktarımında iki geçici dosya ayrı sıra numaralarıyla yazılır. Diskten geri okunan baytlar doğrulandıktan sonra önce etkin olmayan yuva, ardından diğeri değiştirilir. İki taşıma da bitmeden başarı gösterilmez. Son taşıma kesilirse oyunu yeniden açıp karakter listesini kontrol et. Kaynak dosyayı sakla. Sonraki oyun kayıtları önceki sağlam yuvayı koruyarak dönüşümlü yazılır.
- `dotnet run -c Release --project unity/tools/MotorTest -- --aktar` iki ayrı Node örneği üretir. Hesap, öğretici, eski üyelik süresi, iade hakkı, eşya, açık savaş ve çift yükleme iki yeniden açılışta tam dünya karşılaştırmasıyla denetlenir. Yarım yazım ve yazma engeli ayrı geçici dizinde sınanır.
- Editörde ve Android’de dosya seçme, iptal, yükleme, gerçek depolama doluluğu, uygulamanın arka plana geçmesi ve zorla kapatılması açık. İzinli gerçek kayıt, Fable’ın son biçimi ve hak eşliği ayrıca doğrulanacak. Kaynak dosyaları depoya veya günlüklere ekleme.

### I09 ve T36 · Karakter değişimi ve bekleyen kayıt

Her yerel dünya yanıtı isteğin başladığı ekranın kimliğini taşır. Karakter değişince önceki başarı ve ret yanıtları gösterilmez. Uygulama arka plana geçerken sıradaki işlemler için ana iş parçacığı en fazla 250 ms bekler. Süre dolarsa işlem iptal edilmez ve başarı varsayılmaz. Android işlemi sonlandırmadan önce tamamlanma garantisi yoktur.

`dotnet run -c Release --project unity/tools/MotorTest -- --oturum` iki karakterde aynı oluşturma komutunun tekrarı, eski ekran yanıtı, yazım hatası ve yeniden açılışı sınar. Öğretici ödülü alındığında dünya hâlâ açıkken iki kayıt yuvası geçici bir dizine kopyalanır. Eşyalar, donanım, seviye, para ve öğretici hem kopyada hem yeniden girişte karşılaştırılır. Cihazda uygulama değiştirme ve işletim sistemi tarafından kapatma denemeleri ayrıca gereklidir.

### I16 · Savaşta hedef seçimi

Sahne dokunuşu yalnız motorun izin verdiği hedeflere gider. Kamera ışını önce birimin sekizgen gövdesiyle kesişir. Birden çok kesişimde öndeki seçilir. Iskada en yakın göğüs noktası 70 mantıksal pikselden yakınsa seçilir. Küçük yaratıklarda asgari alan Unity’deki 1,8 m referansına göre ölçeklenir. 12 mantıksal piksel ve üzeri kaydırma ya da seçim değişirken basılı kalan sahne dokunuşu hamle göndermez.

Saldır veya Kullan düğmesi düşmanda geçerli hedef kartını, yoksa ilk izinli rakibi seçer. Müttefikte en düşük can oranı, diriltmede ilk izinli düşmüş müttefik kullanılır. İkinci beceri dokunuşu diriltmeyi de tamamlar. Eski savaş arayüzünde düğmenin bağlantısı yoksa sahne kurulumu arayüzü yeniden üretir. İki halkta gerçek prefab, art arda dokunma, can çubuğu, kamera hareketi ve Android ile doğrulama açık.

Seçili becerinin mana bedeli ve hedef yönergesi çubuğun üstündedir. Yönergede gösterilen birim, Saldır veya Kullan düğmesinin seçeceği birimdir. Ayrıntı düğmesi ya da bilgi satırı, ortak `describe` metnini açıp kapatır. Açıklama hamle göndermez, süreyi durdurmaz ve seçim değişince kapanır. Açık oyun kaynağındaki hedef türleri ve metinler motor köprüsüyle karşılaştırılır. İki temada metin boyutlarını, panel açıkken süre aşımını ve dokunuşların sahneye geçmediğini cihazda doğrula.

### I16 · T39 savaş ekranı ve ödüller

Savaş dökümü doğrudan biten savaşın raporunu kullanır. Birimler ve Tur kaydı sekmelerinde sayfalar ayrı tutulur. Önceki ve Sonraki düğmeleri sekiz satır ilerler. Kapat, X ve Android Geri önce dökümü kapatır. Sonuç kartında aynı ganimet ve sefer seçenekleri kalır. Rapor gelmediyse arşivden başka bir savaş seçilmez.

`MotorTest --rapor` zafer ve yenilgi metinlerini arşivdeki karşılıklarıyla satır satır denetler. Editörde ve cihazda uzun tur kaydının sonuna git, sekme değiştir ve güvenli alanı döndür. Sonra ödüle dönüp Tekrar ve Devam ile yeni giriş onaylarını denetle. Döküm açıkken alt kontrollerin işlem yapmadığını, metinlerin sığdığını ve Türkçe karakterleri iki halkta doğrula.

Normal seferin sonuç kartı aşamayı ve zorluğu gösterir. Boss dışındaki karşılaşmalarda Tekrar, zaferden sonra aynı bölge ve zorlukta sıradaki aşama açıksa Devam görünür. İki düğme de karşılaşma önizlemesini açar. Oyuncu giriş bedelini orada onaylar. Geri ile seçilen aşamanın sayfasına, ardından bölge ve zorluk listelerine dönülür. Öğretici kendi dönüşünü korur.

`MotorTest --sefer` 300 girişte sentetik zafer ve yenilgi yollarını denetler. `--ilk-sefer` iki halkın 16 başlangıç seçiminde gerçek motor sonucundan iki önizlemeyi açar, enerji ve ödülü yeniden yükler. Cihazda ayrıca iki düğmeye peş peşe dokunmayı, X ve donanım geri tuşunu, ödül satırını değiştirirken ekranın döndürülmesini ve yalnız onaylanan girişin bedelini kontrol et.

Can çubuğunun altında birimin etkin durumları görünür. Beşten fazla durumda ilk dört simge ve kalan sayı gösterilir. Beceri seçiliyken Ayrıntı içinden Etkiler açılır. Önce oyuncu, sonra seçilen hedef ve diğer canlı birimler listelenir. Her sayfada en çok dört etki adı bulunur. Motorun bildirmediği tur sayıları gösterilmez. Editörde ve Android’de iki halk için simgelerin oranlarını, durum değişirken açık sayfanın yenilenmesini ve yeniden kullanılan çubukların temizlenmesini kontrol et.

`dotnet test -c Release unity/tools/SavasArayuzTest` güvenli alanı, sekiz yuvayı, dalga, boss ve duyuru yerleşimini denetler. Elentha ve Kragmir için zafer ve yenilgi ölçüleri 667×375 ve 880×406 kaynaklarından alınır. Kart küçüldüğünde sonuç düğmeleri ve ganimet kartı en az 44 mantıksal piksel dokunma alanını korur. 500×300 ve üzerindeki güvenli alanlarda beceri, iksir ve savaş kontrol düğmeleri için en az 44 fiziksel piksel ayrılır. 500–558 piksel genişlikte kenar ve yuva aralıkları birlikte değişir. 500×300 altı için bu alt sınır doğrulanmadı. `dotnet run -c Release --project unity/tools/MotorTest -- --sonuc` ganimet satırlarını, çanta doluyken toza dönüşen eşyayı ve iki halkta ödülün bir kez kaydedildiğini sınar.

Unity’de HUD prefablarını yeniden üret. Dar ve geniş ekranda iki halkın gerçek savaş sonucunda akçe, deneyim, ilk geçiş notu ve eşya sayısını kontrol et. Birden fazla ganimette eşya kartına dokunarak tüm satırları dolaş. Android’de çentik yönünü değiştir, sonuç açıkken alttaki kontrollerin çalışmadığını ve dönüşte kaydın korunduğunu doğrula. Metin kesilmesi, gerçek dokunma, animasyon ve bağımsız görsel kabul açık.

### I13 · Kragmir Kor Baltası

Özgün Blender modelinin tek malzemeli FBX dosyası ve sekiz tonlu paleti `Assets/_Korant/Savas/KorBaltasi` altında. Editörde **Korant → Kragmir → Kor Baltası oluştur** komutu, URP Lit veya Standard kullanarak yeni bir malzeme ve prefab üretir. Her çalıştırma ayrı kopya oluşturur. Üretim otomatik olarak sahneye veya karakter haritasına yazmaz.

Prefabın kökü sağ el kemiğinin doğrudan çocuğu olmalı. Sağ avuç merkezini ve yerel +Y sap yönünü hizala. CiftElTutus üzerinde Destek ve Efekt hazır gelir. Sol Avuç alanına karakterin sol el kemiğinin doğrudan altındaki kavrama merkezini ata. Sağ elden desteğe 32 cm, efekt noktasına 53 cm olmalı. Gövde rengi değişince silahın paleti korunmalı. Editör ve cihazda üç kamera, el teması, zırh çakışması ve aydınlatmayı kontrol et. Bu model yalnız Kragmir balta varyantı için adaydır.
