# Korant Online V51 — 441 ekranın görsel ön denetimi

10 Aralık 2026 | GPT koordinasyon | P8 veya bağımsız kabul değildir.

## Kaynak ve yöntem
- KORANT_V51_TAM_EKRAN.zip, SHA-256: `cc992a8718b2e3965a2576063add86b6adea4cc09c75fc436da33706c3d99936`. ZIP bütünlüğü geçti. 108 ana ve 333 ek JPEG, boyut dağılımı: {(880, 406): 441}.
- KAPSAM.md: yerel Yapıt kopyası; Chromium 880×406 DPR1; ana ekranlar çoğunlukla dev ile Sv65, öğretici/ilk savaş ayrı yeni oyuncu. Kaynak SHA ile güncel Yapıt eşleşmesi bu paketten kanıtlanamaz.
- 441 kare **30 temas paftasında** tek tek gözle görüldü (108 ana 660px genişlik, 333 ek 440px genişlik); E032/E033/E021/E022/M087/M088/E241/E242 ayrıca 880×406 özgün piksellerle paftalandı. Tüm görüntülerde tam çözünürlüklü metin okuma veya DOM ölçümü yapılmadı.
- Aşağıda 37 inceleme ailesi var; bunların tümü kesin hata değil. Kesin: karede somut görsel kusur/önceki karar kalıntısı. Görsel: kalite/yerleşim iyileştirme veya kaydırma kontrolü. Doğrula: hareket, koşul veya canlı eşleme gerekir. Kapsam: envanter eşleme.
- Ekran ID'leri yanındaki CSV'de özgün ZIP yollarına bağlıdır. Bir satırın görünür alt kısmının kesilmesi her zaman erişilemez kontrol anlamına gelmez; kaydırma ve hit alanı canlı kontrol edilir.
- SSIM, ekran puanı, 44px DOM, TR/EN kapsamı, ses, ekonomi, savaş dengesi ve işlevsel PASS bu görüntülerden verilmez.

## Bulgular
### G01 — Açılış ve yükleme (Kesin)
- Gözlem: Sunucu seçim paneli, üst sol derleme yazısı ve Korant Online / Yerel kip bindirmesi; yüklemede ayrı eski logo/arma.
- Çözüm/inceleme: Onaylı eski sunucu seçim arka planını sunucu seçim öğeleri olmadan açılış olarak kullan; yükleme ekranının ayrı görevini koru, taşma ve gereksiz yazıları kaldır.
- Kareler: `M001-M002 E023-E024 E030`

### G02 — Karakter oluşturma ve seçme (Kesin)
- Gözlem: Elentha zeminindeki kanatlı kuş/güneş ve taraf düğmesindeki eski güneş, karakter seçimindeki Sunucu düğmesi.
- Çözüm/inceleme: Yanlış motifi temizle; onaylı çift başlı kartal ve alevli göz kalır. Karakter seçimi işlevi kalır.
- Kareler: `M005-M008 E025-E029`

### G03 — İlk Alım Paketi (Kesin)
- Gözlem: Karakter seçiminin arkasında açık kalan İlk Alım Paketi penceresi; çarşı/klan HUD simgesi ve mağaza satırı.
- Çözüm/inceleme: Onaylı kaldırmayı tüm girişlerden ve otomatik popup yolundan tamamla; meşru ilk Yakut alımı bonusu korunur.
- Kareler: `M025-M026 M085-M086 E021-E022 E049-E050 E316-E317 E324-E325`

### G04 — Menü (Kesin)
- Gözlem: Duyurular ve Diyar Haritası ikonları boş; alt eylemler çerçeveye dayanıyor; Sunucu bilgileri öğesi duruyor.
- Çözüm/inceleme: Eksik ikonları bağla, alt eylemleri sığdır, kaldırılacak sunucu seçim öğelerini temizle. Menü kapanışı statik kareden kanıtlanamaz; canlı regresyon yap.
- Kareler: `M009-M010 E009-E010`

### G05 — Profil (Kesin)
- Gözlem: Alt sekme başlıklarının büyük bölümü pencere altında kesilmiş.
- Çözüm/inceleme: İlk görünümde temel gezinme ve eylemler tamamen görünür olsun.
- Kareler: `M011-M012 E055-E056`

### G06 — Portre ve karakter görünümü (Doğrula)
- Gözlem: Aynı Denetçi Savaşçı profil/VS portresi ile karakter seçim modeli farklı saç/yüz görünümünde; başkent portresi de farklı çizim.
- Çözüm/inceleme: Kimlik, sınıf, cinsiyet ve seçilen görünüm için görsel eşleme kontrolü; alternatif sanat portresi bilinçliyse bunu kusur sayma.
- Kareler: `M005-M008 M011-M014 M067-M068 E061-E062 E241-E242 E262-E263`

### G07 — HUD ve sahne etiketi (Görsel)
- Gözlem: Küçük kaynak göstergeleri, bina etiketleri, alt gezinme ve sohbet metinleri; aydınlık/karanlık bölgelerde kontrast değişiyor.
- Çözüm/inceleme: Dinamik veride okunabilirlik ve hit alanı; mevcut başkent sanatını ve HUD hedefini koru. Kesin px/SSIM bu paftadan ölçülmedi.
- Kareler: `M013-M014 M025-M026 M085-M086 E034-E035 E049-E050 E316-E317`

### G08 — Otağ Hazine (Kesin)
- Gözlem: Sağdaki istatistik kutuları harf harf kırılıyor; içerik çok dar ve alt açıklama kesiliyor.
- Çözüm/inceleme: Yatay taşmayı kaldır; kartları tek/iki sütunla okunur düzenle. Kullanıcının Hafta başı/Tek uluf ve açıklama düzeltmesini uygula.
- Kareler: `E032-E033`

### G09 — Otağ Başbuğ (Kesin)
- Gözlem: TAHT BOŞ metniyle tahtta oturan kral aynı anda; aday kartları alt kenara sıkışmış.
- Çözüm/inceleme: Taht dolu/boş durumunu sahne ile eşle; oy verme satırları ve önceki Oy verdin talebini doğrula.
- Kareler: `E040`

### G10 — Diyar Haritası (Görsel)
- Gözlem: Harita küçük minyatür olarak gösteriliyor; başlık/puan çubukları birbirine yakın.
- Çözüm/inceleme: Harita ve seçim denetimlerine daha çok alan ver; iç mekân kimliği korunur.
- Kareler: `M015-M016 M021-M022 E041-E042`

### G11 — Diyarın Hâli (Görsel)
- Gözlem: Bonus/hava tablosunda çok küçük metin ve 2 dilim daha/2 bonus daha kontrolleri düşük vurgu.
- Çözüm/inceleme: Mevcut bilgileri koruyarak okunur satırlar, daha belirgin genişletme denetimi.
- Kareler: `M017-M018`

### G12 — Uzmanlık ve Taş Yemini (Kesin)
- Gözlem: Uzmanlık yolu kartlarının altı ekran dışında; Taş Yemini şampiyon kartı ve eylemleri alt çerçeveye sıkışmış.
- Çözüm/inceleme: Uzmanlık seçenekleri ve eylemler erişilebilir/okunur; taş yemini ana kartı ve eylemler yerleşsin. Kaydırılabilirlik canlı doğrulanır.
- Kareler: `M031-M032 M035-M036 E079-E080 E081-E086`

### G13 — Yetenek ağacı ve Karakter (Görsel)
- Gözlem: Düğüm/sayı yoğunluğu, minik bağlantılar, karakter panelinde sıkışık nitelik satırları; daha fazla içerik aşağıda.
- Çözüm/inceleme: Mevcut ağaç ve mekanikleri koru; seçili düğüm ve gereken puan okunur olsun, kaydırma/ayrıntı erişimini doğrula.
- Kareler: `M039-M040 E061-E064 E093-E094`

### G14 — Günlük/haftalık görev (Kesin)
- Gözlem: Kartların Ödülü al/Git düğmeleri alt çerçevede kısmen kesilmiş. 10 günlük görev eklenirse mevcut düzen daha sıkışabilir.
- Çözüm/inceleme: Kompakt satır ya da güvenli kaydırma, sabit bonus ve erişilebilir eylemler; kullanıcı kararı olan 10 hafif görev korunur.
- Kareler: `E069-E072`

### G15 — Ana görev / görev defteri (Görsel)
- Gözlem: Ana görev dalları dar, bazı düğümlerde adlar sıkışık; görev defteri alt satır kısmi.
- Çözüm/inceleme: Açıklamalar ve ilerleme daha okunur, kaydırma açık; gerçek görev bağlantı kusurları kaynakla doğrulanır.
- Kareler: `E065-E068`

### G16 — Ansiklopedi ve koleksiyon (Görsel)
- Gözlem: Üst filtre ve eşya kartları yoğun, alt liste kesit halinde; 1.247 eşya çeşidi ve 698 koleksiyon tabanı farkı açıklanmıyor.
- Çözüm/inceleme: Liste kaydırma ve filtre kullanımı net; toplamların anlamı açıklanır. Ekrandaki dev ile tamamlanmış yaratık sayısı gerçek erişilebilirliğin kanıtı değil.
- Kareler: `M027-M030 E073-E076 E089-E092`

### G17 — Destan (Görsel)
- Gözlem: Bölüm listesinin yalnız ilk dört satırı görünür; hikâye popupı küçük görüntü ve yoğun metin içeriyor.
- Çözüm/inceleme: 8 bölümün erişimi ve okunabilirliği, revize V2 metinleri; sahne ve hikâye korunur.
- Kareler: `M037-M038 E077-E078 E087-E088`

### G18 — Sinematik ve öğretici (Görsel)
- Gözlem: Bazı geçiş karelerinde altyazı düşük kontrast/soluk, Geç düğmesi çok küçük görünümde; KORANT ONLINE alt başlıkta harf biçimi kontrol gerektiriyor.
- Çözüm/inceleme: Sinematik sahneleri ve özgün süreyi koruyarak altyazı kontrastı, Türkçe yazım ve Geç dokunma hedefi. Geçiş kararmasını tek başına hata sayma.
- Kareler: `E095-E124`

### G19 — Öğretici savaş mesajları (Kesin)
- Gözlem: Sol üstteki öğretici balonu HUD ve savaş alanına çok yakın; birden çok aşamada aynı otomatik/temel saldırı metni tekrar; iksir adımı tam/doluya yakın can anlarında görünüyor.
- Çözüm/inceleme: Duruma uygun öğretim ve balon konumu; doğru zamanda iksir, gerçek oyuncu kararları; OTO korunur.
- Kareler: `E125-E208`

### G20 — Savaş içi yerleşim (Doğrula)
- Gözlem: Bazı çok düşmanlı karelerde modeller, hedef çemberleri ve HP barları üst üste; bazı hamle yazıları model/efekt üstünde kayboluyor.
- Çözüm/inceleme: Hareketin doğal yakınlaşması ile kalıcı örtüşmeyi ayır; sabit pozisyon ve hedef seçimi okunur, barlar ayrışsın.
- Kareler: `M065-M066 E141-E144 E145-E172 E176-E208 E236-E238 E245-E246 E249-E254 E264-E267`

### G21 — VS ekranı (Kesin)
- Gözlem: OTO düğmesi olası ganimet satırına biniyor; kaldırılması istenen 3 yıldızla seri savaş açıklaması duruyor. İlk düşman gücü 466, oyuncu 272, tek yaratık Can 37/Saldırı 10 olarak sunuluyor.
- Çözüm/inceleme: OTO sağ alt eylemlerin soluna; açıklama kaldırılır, seri savaş mekaniği korunur. Toplam dalga gücü ise açık etiketle.
- Kareler: `M067-M068 E255-E256 E262-E263`

### G22 — Boss VS (Kesin)
- Gözlem: Olası ganimet satırında Topuz/Asa etiketi ve bitişik eşya kartları üst üste.
- Çözüm/inceleme: Ganimet kartları ve tooltipler ayrı; taşma/çok ödül için kontrollü kaydırma.
- Kareler: `E241-E242`

### G23 — Zafer, yenilgi ve savaş dökümü (Görsel)
- Gözlem: Başarım/seviye mesajları sonuç ekranı başlığına yakın; eğitim mesajı sonuç üstünde. Yenilgi dökümü alt grafik ve satırları kısmi görünüyor.
- Çözüm/inceleme: Bildirim kuyruğu ve sonuç eylemleri ayrışır; dökümün tamamına kaydırmayla erişim doğrulanır. Zafer/yenilgi sanatını koru.
- Kareler: `M069-M070 E135-E136 E175 E239-E240 E243-E244 E247 E260-E261`

### G24 — Çanta ve Örs (Görsel)
- Gözlem: Çanta yoğun ızgara ama işlevler görünür; seçili eşya metinleri küçük. Örs ana karelerinde taş/toz kaynakları, onay ve yükseltme görünür; diğer Örs işlevleri görünmüyor.
- Çözüm/inceleme: Mevcut başarılı tasarım korunur; erişilemeyen Taş Üret/Su Ver/bakım kaynak ve canlı incelemeyle doğrulanır.
- Kareler: `M043-M044 M047-M048`

### G25 — Maden (Görsel)
- Gözlem: Vagon/kristal parçaları sahnenin üstünde yapıştırılmış veya havada görünümünde; alt takas satırı çok dar.
- Çözüm/inceleme: Maden mekaniği aynen; varlıkların perspektif/temas gölgesi ve takas okunabilirliği.
- Kareler: `M053-M054`

### G26 — Tüccarlar (Görsel)
- Gözlem: Silah/Zırh/Takı kartları üstünde uzun metin ve küçük AL butonları; Halvor sıkışık envanter/alt satış eylemleri.
- Çözüm/inceleme: Ticaret işlevleri korunur; kart düzeni ve dokunma hedefleri, gerçek fiyat/stock okunur.
- Kareler: `M055-M056 E209-E216`

### G27 — Kristal Nöbeti (Kesin)
- Gözlem: En alttaki sıradaki nöbet eylemi çerçeve tarafından kısmen kesiliyor; ödül/kurallar alanı çok yoğun.
- Çözüm/inceleme: Zaman/katılım ana eylemi görünür; bilgi kartlarını okunur yap. Ödül ekonomisi ayrı denetim.
- Kareler: `M057-M058 E225-E226`

### G28 — Bölgeler ve zindanlar (Görsel)
- Gözlem: Bölge düğümleri harita kenarında kısmi; Diyar Haritası düğmesi rota alanına taşıyor. Zindan kilitli gri sahnelerde metin/ganimet kontrastı zayıf.
- Çözüm/inceleme: Kaydırma/rota ve seçili aşama ayrımı; koyu metin bantları; kilit bilgisi okunur.
- Kareler: `M059-M064 E221-E224 E229-E235 E268-E275`

### G29 — Meydan Şan Dükkânı ve sezon (Kesin)
- Gözlem: Yükselt eylemleri alt sınırda kısmen kesilmiş; sezon lig sekmeleri alt kenarda yarı görünür.
- Çözüm/inceleme: Sabit kullanılabilir eylemler veya açık kaydırma; mevcut lig/ödül kuralı değiştirilmez.
- Kareler: `M071-M078 E001-E008 E280-E283`

### G30 — Oyuncu Pazarı (Kesin)
- Gözlem: Satın Al/Sat/İlanlarım sekmeleri yerel kip uyarı metninin üstüne geliyor. Alt liste ve ayrıntı yoğun.
- Çözüm/inceleme: Sekme ve uyarıyı ayrı satıra taşı; gereksiz deneme yazılarını sadeleştir ama yerel kip bilgisi dürüst kalır.
- Kareler: `M087-M088 E296-E297`

### G31 — Klan ve Oba (Görsel)
- Gözlem: Klan alt sekmeleri, tesis listesi, hazine bağış düğmeleri ve sancak renk/ikon ızgarası pencere sınırında sıkışık. Klansız görünüm genel açıklama.
- Çözüm/inceleme: Bağış/üyeler/tesis/sancak seçimleri görünür ve kaydırılabilir; bina kimliği açık; sahne ve klan işlevi korunur.
- Kareler: `M083-M086 E290-E291 E298-E313 E316-E317`

### G32 — Posta, Sohbet, Arkadaşlar, Sıralama (Görsel)
- Gözlem: Boş sayfalarda büyük boş alan; sistem postası ek ayrıntıları ve son sıralama satırı kısmi; aynı eski arma ve yerel kip bantları yaygın.
- Çözüm/inceleme: Boş durumlara anlamlı yönlendirme; listeler ve posta ekleri görünür; gerçek/yerel ayrımı korunur.
- Kareler: `M079-M082 M089-M092 E051-E052 E276-E279 E288-E289 E292-E295`

### G33 — Zafer Anıtı (Doğrula)
- Gözlem: E286/E287 iki halk görünümünde aynı Elentha galip; ilgili ödül kartları farklı (zafer/intikam). İki kare galip değişimini göstermez.
- Çözüm/inceleme: Kazanan halkın dinamik etiketi ve ödül kartlarının çakışmasızlığı önceki kullanıcı bildirimi için iki ayrı kazanan durumuyla doğrulanır. Mevcut karede galip adı tutarlı; tek başına hata kanıtı değil.
- Kareler: `E286-E287`

### G34 — Premium, Kervan, Yakut Kartı (Kesin)
- Gözlem: Premium alt satın alma düğmeleri/kart sonu kısmi; Kervan alt fiyat/eylemleri ve Yakut Kartı alt kısmı kesilmiş. Çok sayıda Yakında kartı.
- Çözüm/inceleme: Eylemleri okunur/erişilebilir yap; gerçek ödeme kapalı kalsın, deneme açıklaması dürüst ama sade; Bronz/Gümüş/Platin gerçek avantajları eksiksiz yazılır.
- Kareler: `M097-M098 M103-M104 E322-E329`

### G35 — Bildirim ve Duyurular (Kesin)
- Gözlem: Türkçe ekranda Artifact; örnek bakım duyurusu ve örnek metin; alt bildirim satırı çerçeveye yakın.
- Çözüm/inceleme: TR dil bütünlüğü, gerçek içerik, kontrollü kaydırma; cihaz sınırlaması açıklansın.
- Kareler: `M105-M108 E330-E333`

### G36 — Ayarlar (Görsel)
- Gözlem: Hesap, erişilebilirlik, bildirim ve ses sekmelerinde alt satırlar pencere altında kısmi; kaydırma yönü her zaman açık değil.
- Çözüm/inceleme: Ayarların tamamına kolay erişim ve görünür eylemler; statik görselden ses Dene işlevi doğrulanmaz.
- Kareler: `M003-M004 E011-E020 E332-E333`

### G37 — Envanter eşleme (Kapsam)
- Gözlem: Diyar Haritası ve Kral Otağı ana kimlikleri aynı Harita sekmesini gösteriyor. Meydan Dövüş ana kimliği Şan Dükkânı ile aynı. Gerçek ek Başbuğ ve Meydan rakip seçim kareleri var.
- Çözüm/inceleme: Kapsam kaydını düzelt; E040/E284/E285 ile yakın işlev eşlemesini açıkça göster. 108 sayısı bağımsız işlev doğrulaması değildir.
- Kareler: `M015-M016 M021-M022 M071-M072 M075-M076 E040 E284-E285`

## Korunacak başarılı görsel işler
Başkent ve Oba sahnelerinin sanat yönü; Yashka ve kral diyalogları; Han, Ahır, Maelis, Karaborsa iç mekânları; Çanta/Örs ana düzeni; Balık Tut, Çark ve Yedi Gün takvimi; 2B kahraman ve yaratık sanatları; zafer/yenilgi plaka kimliği; Elentha mavi/altın ve Kragmir koyu kırmızı/demir ayrımı. Bunlara sadece somut kusur varsa dokun; 90/100 görsel hedefi bu ön incelemede puanlanmadı.

## Kapsam sınırı
Dünya Baskını ve Anıt Savaşı savaş içi, Hisar/gerçek çok oyunculu grup savaşları, Destan tüm bölüm oynatımı paket dışı/kısmi. Canlı Yapıt kimliği, kaynakla eşleşme, fiziksel cihaz, diğer çözünürlükler ve EN burada doğrulanmadı. Kayıtlı dev karakterlerdeki başarım/kolay açılma gerçek oyun ilerlemesini kanıtlamaz. Fable'a önceki birleşik ön denetimle tekilleştirilerek aktarılır; yalnız güncel adayda kalan kusurlar giderilir. Sonnet'e yeniden toplu ekran çekimi verilmez.
