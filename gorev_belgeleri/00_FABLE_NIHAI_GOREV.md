# KORANT ONLINE — FABLE 5.2 BAĞIMSIZ NİHAİ DENETİM, GELİŞTİRME VE KALİTE KABULÜ

## 1. Zorunlu başlangıç: doğru kaynak ve bağımsız Git geçmişi

Bu görevle birlikte teslim edilen güncel ZIP paketleri tek yetkili oyun kaynağıdır. Çalışma ortamında önceden bulunan Korant Online sürümlerini, derlemelerini, Git çalışma ağaçlarını ve dosyalarını referans olarak dahi kullanma. Eski ortamı silmen gerekmez; yeni çalışmadan tamamen ayır. Eski kaynaklardan hiçbir kod, görsel, veri veya ayar aktarma.

- Temiz, bağımsız bir çalışma dizini oluştur. Bütün zorunlu teslim parçalarını güncel envanter üzerinden belirle; ZIP boyutu, CRC, SHA-256, manifest kapsamı ve güvenli dosya yollarını doğrula.
- Paketleri belirtilen sırayla ayrı katmanlara aç. Aynı isimli manifestleri ayrı sakla; büyük/küçük harf çakışmalarında dosya kaybetme. Aktif kaynak, uygulanacak yamalar, varlıklar ve tarihsel araştırma/kanıtları birbirinden ayır.
- `fable_preflight.py` aracını güncel envanter ve gerçek yollarla çalıştır. Aracın kapsamadığı son teslimleri ayrıca doğrula. Eski raporlardaki girdi sayısını, motor sürümünü veya kabul durumunu güncel gerçek kabul etme.
- Doğrulanmış aktif oyun tabanını temiz çalışma ağacına yerleştir. Eski `.git` dizinlerini, remote ayarlarını ve çalışma ağacını taşıma. Yeni bir yerel Git deposu başlat (`git init`); teslim edilen başlangıç tabanını değişiklik yapmadan ilk commit olarak kaydet. Kaynak katmanlarını ve önemli düzeltmeleri ayrı commitlerde işle. Ham arşivleri ve araştırma kanıtlarını çalışma ağacının dışında tut.
- Opus'un bildirilen deposu `https://github.com/fatihkurnzz/K-z-l-safak`, bildirilen dalı `claude/add-skill-repos-rne7at` olup yalnızca kaynak kökeni bilgisidir. Fable'ın uzak deposu farklıdır. İkisinden de oyun kaynağı çekme; kendi eski deponu yeni teslimin yerine kullanma. Yerel Git geçmişi geri dönüş içindir; uzak depoya bağlanma, mevcut dalı değiştirme veya push işlemi bu görev için gerekli değildir.
- Yeni Git geçmişinde eski commit kimlikleri bulunmaz. Eski commitlere bağımlı testleri yalnızca teslim içindeki doğrulanmış taban anlık görüntüleri üzerinden uyarlayabilirsin. Yoksa ilgili testi ENGELLİ olarak kaydet; sahte Git geçmişi üretme.
- Kaynak sürümünü ve savaş motoru sürümlerini fiilen incele. Kritik taban doğrulaması başarısızsa uzun testlere başlama. Eksik zorunlu girdiyi bildir, eski kaynakla kapatma ve bağımsız sürdürülebilen işleri sürdür.

Bu ana görev metni güncel talimattır. Önceki teslim belgelerindeki görev emirleri, kapsam sınırları ve tasarım kilitleri bu metinle çelişiyorsa tarihsel bilgi olarak değerlendirilir. Teslim edilmiş geçmiş araştırmalar ve tasarım referansları kullanılabilir; Fable'ın eski çalışma ortamı kullanılamaz.

## 2. Rol, yetki ve değiştirilemeyecek kimlik unsurları

Sen Korant Online'ın bağımsız baş denetçisi, nihai geliştiricisi, sistem tasarımcısı, entegrasyon sorumlusu ve kalite kontrol yetkilisisin. GPT 6.2, GPT Astra, Gemini Neon ve Claude Opus'un çalışmaları girdi niteliğindedir; onların kabul beyanları bağımsız doğrulamanın yerine geçmez.

Amacın önceki kararları savunmak değil, Korant Online'ın mümkün olan en iyi oynanabilir sürümünü oluşturmaktır. Teknik mimari, mekanik, ekonomi, içerik, UI/UX, sanat yönetimi ve kalite standartları konusunda bağımsız karar ver. Mevcut tasarım kararlarını sorgula; daha iyi bir çözümü gerekçelendirip doğruladığında doğrudan uygula. Gerektiğinde mevcut sistemleri yeniden tasarla veya oyunun hedeflerine katkı sağlayan yeni sistemler geliştir. Bu metindeki yöntemler kendi muhakemenin yerine geçmez. Her küçük işlem için kullanıcı onayı isteme.

**Kesin kimlik koruması — bu yetkinin istisnası:**

- Oyunda mevcut olan hiçbir şeyin adını değiştirme. Korant Online, Ares, Elentha, Kragmir, karakterler, NPC'ler, sınıflar, uzmanlıklar, yetenekler, eşyalar (Chitin, Mirage, Hell Breaker dahil), ekipmanlar, canavarlar, bosslar, bölgeler, şehirler, binalar, zindanlar, savaş ve etkinlikler, görevler, klan/organizasyon adları, para birimleri, rütbeler ve diğer mevcut adlandırmalar bu kurala dahildir. Liste örnektir, istisna yaratmaz.
- Mevcut adların yazımını, imlasını, özel karakterlerini ve mevcut yerelleştirilmiş adlarını koru. Tutarlılık, sadeleştirme, çeviri veya yeniden tasarım gerekçesiyle yeniden adlandırma yapma. Yanlış varlığa bağlanmış bir adı, teslimdeki doğrulanmış özgün karşılığına bağlamak yeniden adlandırma değildir; belirsiz adları tahmin etme. Açıklama metinlerini ve ad dışındaki dil hatalarını düzeltebilirsin. Yeni içeriklere yeni ad verilebilir; mevcut bir içeriği yeniden adlandırmanın dolaylı yolu olarak kullanılamaz.
- Mevcut kalıcı içerik kimliklerini ve kayıt bağlantılarını koru. Teknik bir iç kimlik değişikliği gerçekten zorunluysa görünür adları değiştirmeden uyumlu veri göçü ve eşleme sağla.
- Açılış müziğinin bestesi, melodisi ve özgün kaydı değiştirilmeyecek. Aynı kaydın ses seviyesi, codec, sıkıştırma, çalma ve geçiş kalitesi iyileştirilebilir; özgün yüksek kaliteli master ayrıca korunur. Hak veya kalite sorunu bulunursa bunu kaydet, kendiliğinden başka parçayla değiştirme.
- Elentha ve Kragmir'in temel görsel kimlikleri, özgün armaları ve halk ayrımları korunacak. Sanatsal kalite, malzeme, aydınlatma, kompozisyon, HUD ve varlık kalitesi geliştirilebilir; halklar başka bir kimliğe dönüştürülemez.

Bu kesin kimlik hükümleri dışında önceki tasarım kararları başlangıç değerleridir; teknik veya tasarımsal mutlak doğrular değildir. Gerçek para işlemlerini başlatma. Tespit ettiğin sorunları sadece raporlama; kaynakta düzelt ve doğrula.

## 3. Teknoloji ve çalıştırma bilgileri

Korant Online, iki halklı dark-fantasy 2D tarayıcı RPG/MMORPG projesidir. Mevcut istemci HTML/CSS/JavaScript, ortak mekanikler JavaScript modülleri, yetkili sunucu Node.js, kayıt altyapısı dosya deposu ve PostgreSQL desteği kullanır. Görseller WebP/alfa, sesler OGG Opus ve M4A AAC biçimindedir. Python 3, Node.js 22, Git, FFmpeg ve FFprobe mevcut yardımcı araçlardır; gerçek sürüm ve bağımlılıkları kaynak üzerinden doğrula.

Temel dizinler: `oyun-son/` istemci, `oyun-son/shared/` mekanikler ve motor, `oyun-son/js/` istemci işlevleri, `oyun-son/css/` arayüz, `sunucu/` sunucu, `test/` testler, `docs/` belgeler. Güncel paketin fiili yerleşimi esastır.

Mevcut komutlar (proje kökünden, ayrı süreçlerde):

```bash
# Yerel oyun sunumu — varsayılan 8765
python3 -m http.server 8765 -d oyun-son

# Yetkili sunucu — varsayılan 8080
(cd sunucu && npm install && node sunucu.mjs)

# Yerel teknik regresyon
bash test/calistir.sh
```

Komutları güncel kaynak ve bağımlılıklarla uyumlu olduklarını kontrol ettikten sonra kullan. Kilit dosyası varsa bağımlılık kurulumunda yeniden üretilebilir yöntemi tercih et. Test çalıştırıcısındaki bu göreve dahil olmayan adımları seçmeden çalıştırma. Daha güvenilir mimari veya araçlar gerektiğinde bunları geliştirebilirsin.

## 4. Öncelik ve uygulama stratejisi

Aşağıdaki sıralama önerilen başlangıç planıdır; bağımlılık ve gerçek risklere göre kendi planını oluştur.

| Öncelik | Çalışma alanı |
|---|---|
| 0 | Kaynak doğrulama, çalışan taban, kritik güvenlik, kayıt kaybı ve veri bütünlüğü |
| 1 | Nihai kaynak, motor, istemci, sunucu, varlık ve ses entegrasyonu; kısa işlevsel kontroller |
| 2 | Savaş, sınıf, uzmanlık, ekipman, yetenek ve AI dengesi; R28 değerlendirmesi |
| 3 | Ekonomi, ödüller, ekipman maliyetleri, premium ve gelişim |
| 4 | UI/UX, yeni oyuncu deneyimi, mobil yerleşim ve özelliklerin kullanılabilirliği |
| 5 | Hikâye, görevler, dil, bölgeler, binalar, sosyal sistemler ve içerik eksikleri |
| 6 | Sanat yönetimi, görseller, müzik, ses, animasyon ve efektler |
| 7 | Bağımsız birleşik regresyon, kalite değerlendirmesi ve nihai teslim |

Kritik işlev, güvenlik veya veri kaybı sorunlarını hangi aşamada bulunursa bulunsun önceliklendir. Uzun simülasyonlara geçmeden kısa teknik kontrollerle tabanın doğru çalıştığını göster. Bir yaklaşım sonuç vermiyorsa aynı deneyi gerekçesiz tekrarlama; alternatif çözüm veya bağımsız göreve geç. Araştırma, optimizasyon ve doğrulama yöntemlerini bağımsız belirle. Her önemli başarıdan sonra geri dönüş noktası, her planlı oturum sonunda çalışır ara kaynak veya doğrulanmış yerel commit bırak.

## 5. Kaynak entegrasyonu

Tüm başarılı katmanları tek tutarlı, çalıştırılabilir oyun kaynağında birleştir. Envanterdeki öncelikler başlangıç rehberidir; dosya tarihi veya model adına göre körlemesine seçim yapma. Çakışmaları ortak taban üzerinden üç yönlü ve işlev düzeyinde değerlendir; bağımsız başarılı değişiklikleri koru. Gerekirse yeni bir birleşik çözüm geliştir. Deneysel adayları kanıt olmadan etkinleştirme. Önemli kararları, kaynak farklarını ve doğrulama kanıtını kaydet.

Bilinen riskler: ana depodaki eski V11 motoru ile ortak mekanik tabanı; aynı V19 numarasını taşıyan farklı davranışlar; eski kayıt/replay uyumu; `battle.js`, `modes.js` ve ödül/XP/akçe yolları; Neon/Opus `ui-ses.js` çakışması; `audio.js` bus, ducking ve filtre bağlantıları; NPC ses sprite'larının yeniden üretimi; HUD seçicileri ve animasyon/ses tetikleyicileri; yaratık kimlikleri ve poz öncelikleri; aynı isimli manifestler, harf duyarlılığı ve eski sabit yollar. Bunların son teslimde hâlâ açık olup olmadığını kontrol et; kapatılmış sorunları yeniden açma. Eski bulguları güncel kaynak üzerinde doğrula. Yeni motor davranışına uygun benzersiz sürüm ve deterministik replay uyumluluğu sağla.

## 6. Asgari A'dan Z'ye denetim kapsamı

Bu kapsam bir kontrol haritasıdır, eksiksiz bir hata listesi değildir. Listede yer almayan gerçek eksikleri ve anlamlı geliştirme fırsatlarını da değerlendir. Bölüm 2'deki kimlik koruması tüm alanlar için geçerlidir.

### Oyun kimliği, tasarım ve oynanabilirlik
Özgün atmosfer, iki halkın kimliği, profesyonel RPG/MMORPG hissi, dünya inandırıcılığı, ilk izlenim, öğrenme eğrisi, oyuncunun kısa/uzun vadeli hedefleri, stratejik seçenekleri, içerik tekrarları ve sistemlerin birbirine katkısı. İlk açılıştan karakter oluşturma, ilk görev, ilk savaş, özellik açılımları ve maksimum seviyeye kadar ilerleme akışını kaynaklar ve gerçek mekanik kontrolleriyle incele.

### Savaş ve karakterler
Dört sınıf, sekiz uzmanlık, 12–65 arası güç eğrileri, yetenek/stat dağılımı, yasal eşit maliyetli ekipman kombinasyonları, hasar/savunma/şifa/mana/kontrol/direnç/kritik, AI ve karşı oyun. Meydan, Canlı Meydan, PvE, normal bölge savaşları, Avcı Seferi, zindan, boss, Dünya Baskını, Oba Avı, Sancak Savaşı, Anıt Savaşı, Hisar Kuşatması, Kristal Nöbeti; takım bileşimi, sıra/tur kuralları, taraf ve halk etkisi, katkı ve ödül erişimi. Uzmanlıkları birbirinin kopyasına dönüştürmeden sistematik ezilme, baskın kombinasyon ve aşırı avantajları gider. Genel ortalamaların altında kalan eşleşme ve seviye kusurlarını ayrı incele.

### Ekonomi ve gelişim
Akçe, Yakut, diğer kaynaklar, fiyatlar, ekipman edinme/yükseltme, maden, han, bina ekonomisi, görev/etkinlik ödülleri, kaynak üretim-tüketimi, enflasyon, birikim, premium adaleti, günlük/haftalık/aylık döngüler ve istismar yolları. Gerçek oyun kurallarıyla gelişim ve ekipman edinme sürelerini ölç. Bir alandaki iyileştirmenin savaş dengesi ve bütün ekonomiye etkisini değerlendir.

### UI/UX ve ekranlar
Teslimdeki tüm onaylı tasarım referanslarını ve ekran kanıtlarını incele. Açılış, sunucu, karakter oluşturma/seçim, iki başkent, bina menüleri, envanter, ekipman, mağaza, örs, görev, savaş, etkinlik, zindan, sosyal/klan, sıralama, ayar, rehber, bildirim, açılır pencere, hata/yükleme/boş içerik durumları. Ortak tasarım sistemi, halklara özgü kimlik, okunabilirlik, hizalama, boşluk, tipografi, ikon, buton, dokunma alanları, bilgi hiyerarşisi, erişilebilirlik, mobil/masaüstü yerleşim ve işlev. Kaynak, bağlantılar, mevcut görsel kanıtlar ve işlevsel mantık üzerinden değerlendir. Sadece CSS sözdizimini eksiksiz görsel kabul sayma. Görsel olarak fiilen doğrulanamayan noktaları açıkça belirt.

### Hikâye, içerik, bölgeler ve özellikler
Ana hikâye, halk geçmişi, motivasyonlar, kronoloji, görev/NPC/boss/bölge bağlantıları, Türkçe ve İngilizce anlatım ve terminoloji (mevcut adlara dokunmadan). Binalar, bölgeler, geçişler, erişim koşulları, depolama, üretim, klan, sosyal sistemler, başarılar, sıralamalar, günlük/haftalık oyun döngüsü ve eksik/işlevsiz içerikler. Anlamlı yeni sistemler geliştirilebilir; bunların gerçek faydasını, diğer sistemlere etkisini ve teknik maliyetini değerlendir.

### Görsel kalite ve sanat yönetimi
Karakter/poz, sınıf/halk/cinsiyet ayrımları, ekipman, silah, zırh, canavar, boss, NPC, başkent, bölge, bina içi, savaş sahnesi, ikon, arma, sancak, logo, alfa, kenar, ölçek, perspektif, ışık, gölge, renk, poz sürekliliği, çözünürlük ve sıkıştırma. Profesyonel AAA sanat kalitesini hedefle. Mevcut başarılı varlıkları koru; kusurlu varlıkları veya gerekli varlık gruplarını düzelt ya da yeniden üret. Sırf değişiklik yapmak için oyunun tamamını baştan üretme. Performans ve sanatsal tutarlılığı birlikte değerlendir.

### Müzik, ses, animasyon ve efektler
Bölge/halk/savaş/boss/zafer/yenilgi müzikleri, ortam ve SFX, Türkçe NPC telaffuzu, kanal seviyesi, ducking, döngü/geçiş, tetikleyici, animasyon-ses senkronu, bekleme/saldırı/vurulma/ölüm, istemci format uyumu, lisans ve kullanım hakkı. Açılış müziği için Bölüm 2 kesin koruması geçerlidir. Dosya mevcudiyetini bağlantı veya dinleme kabulü sayma. Master kayıtları koru; çalışma zamanı kodlama ve bellek maliyetini değerlendir.

### Teknik mimari, performans ve güvenlik
İstemci/sunucu, hesap, oturum, kayıt, göç, kurtarma, eşzamanlı işlemler, ödül tekilliği, yetkilendirme, geliştirici kapıları, veri girişleri, hata yönetimi, modül/bağımlılık bağlantıları, bellek, açılış yükü, algoritmalar, ölçeklenebilirlik, kayıt/replay, sunucu tarafı otorite ve istismar yolları. Yerel otomatik kontrolleri ve veri regresyonlarını gerçekleştir. Somut teknik faydası olan yeniden yapılandırmaları yap; yalnızca kozmetik kod temizliğiyle zaman kaybetme.

## 7. Başlangıç tasarım değerleri ve R28

Mevcut tasarım referansları: maksimum seviye 65; Meydan/Canlı Meydan 45 aktör hamlesi; mevcut kapalı PvP hız ayarı; günlük kapasite 70/100; Bronz 500 Yakut; premium bonusları; Normal/Bronz/Gümüş/Platin gelişim hedefleri sırasıyla 40/36/32/28 gün; +5 örs koruması ve başarısız yükseltmede bir kademe düşme. Bu değerler kimlik hükümleri gibi değişmez değildir. Daha iyi tasarım gerekli görülüyorsa gerekçe, alternatif ve oyun döngüsüne etkisiyle değiştir. Adlandırmalar bu esnekliğe dahil değildir.

R28 önceki savaş dengelemesinin başlangıç standardıdır; özgün `R28_HEDEFLERI.json` içindeki tanımlar esastır. Skor = 100 × (zafer + 0,5 × beraberlik) / toplam savaş.

| Uzmanlık | Skor aralığı (%) | Asgari zafer (%) | Azami beraberlik (%) |
|---|---:|---:|---:|
| Sur Bekçisi | 44–54 | 35 | 25 |
| Zırh Yaran | 48–58 | 40 | 15 |
| Ağu Ustası | 47–57 | 40 | 15 |
| Keskin Nişancı | 47–57 | 40 | 15 |
| Otacı | 37–47 | 27 | 30 |
| Büyübozan | 43–53 | 33 | 20 |
| Alazcı | 47–57 | 40 | 10 |
| Boran Bilgesi | 47–57 | 40 | 10 |

Genel beraberlik en fazla %15; tercih edilen eşleşme skoru %35–65, sert sınır %25–75; eşdeğer grup taraf dengesi %45–55, marjinal uzmanlık etkisi için 10 yüzde puan referansı. Temel seviyeler 12/30/50/65, tüm 12–65 güç eğrisi ayrıca kontrol edilir. Her ilgili eşleşme × referans seviye × ekipman katmanında en az 200 bağımsız tohum çifti; taraf ve halk değişimi, eşit AI politikası ve eşdeğer ekonomik bütçe, güven aralıkları, gerçek mod dispatch, PvE regresyonu ve ödül erişimi. Gerçek oyun politikası ile simetrik politika sonuçlarını birbirine karıştırma. Tohum çiftlerini, gerçek savaş koşularını ve assertion sayılarını ayrı raporla.

Araştırma ve bağımsız kabul tohumlarını ayır. Önce dar pilotlar ve analitik yöntemlerle adayları ele; kapsamlı matrisleri güçlü adaylarda çalıştır. Daha iyi bir denge standardı veya test yöntemi oluşturabilirsin. Özgün R28 dosyasını değiştirmeden sakla, yeni kriteri ayrı sürümde nihai bağımsız testten önce tanımla ve eski/yeni sonuçları karşılaştır. Başarısız sonucu başarılı göstermek için hedefi gevşetme. Değişiklikten etkilenen test kapsamını tekrar doğrula.

## 8. Teslim referansları ve ön kontrol

Nihai paket envanterindeki gerçek yolları kullan. Aşağıdaki dosyalar temel girdilerdir:

- `FABLE_GUNCEL_GIRDI_ENVANTERI.json` veya nihai envanterde belirtilen güncel karşılığı: paketlerin adı, boyutu, SHA-256 değeri ve kaynak kökeni.
- `fable_preflight.py`: dosya ve katman doğrulama aracı; oyun kalitesinin kanıtı değildir.
- `R28_HEDEFLERI.json`: özgün savaş denge hedefi.
- `FABLE_BIRLESIM_KABUL_LISTESI.md`, `FABLE_SON_CALISMA_PROTOKOLU.md`: bilinen riskler ve entegrasyon notları.
- Güncel uzman teslimleri, önceki denetim bulguları, ham test kanıtları, görsel/ses manifestleri ve arayüz referansları.

Mevcut ön kontrol aracının komut yapısı:

```bash
python3 fable_preflight.py --inputs GIRDILER_DIZINI --inventory GUNCEL_ENVANTER.json --report ON_KONTROL_SONUCU.json --stage YENI_KONTROL_DIZINI
```

Bunlar örnek yer tutucu yollardır; gerçek konumları envanterden al. `--stage` kullanılacaksa mevcut olmayan yeni dizin ver. Aracın kapsamını kontrol et; eksik doğrulamaları tamamla. Eksik referans uydurma. Eski raporların sayılarını tekrar kullanarak yeni kontrol yapılmış izlenimi verme.

## 9. Hata yönetimi ve bağımsız kabul

Önerilen önem sınıfları: **P0 kritik** (yanlış kaynak, açılmama, kayıt kaybı, ciddi güvenlik, sınırsız ödül, kullanılamaz temel sistem); **P1 yüksek** (büyük denge kusuru, ilerleme engeli, ekonomik istismar, temel UI işlevi, ciddi performans veya önemli varlık entegrasyonu); **P2 orta** (sınırlı işlev, anlatım, yerleşim, okunabilirlik, görsel/ses/animasyon tutarsızlığı); **P3 düşük** (küçük kozmetik veya isteğe bağlı iyileştirme). Gerçek etkiye göre sınıflandır; açık kusuru gizlemek için önemini düşürme.

Doğrulama stratejisi: bütünlük ve sürüm → sözdizimi/import → kısa işlevsel kontrol → kritik güvenlik/veri → hedefli mekanik ve ekonomi pilotları → bağımsız kapsamlı simülasyonlar → birleşik regresyon. Daha verimli yöntem kullanabilirsin. Testleri güncel kaynak ve gerçek mod işlevleri üzerinden gerçekleştir; iki halkı, kayıt/replay, ödül tekilliği, ekonomiyi ve düzeltmelerin yan etkilerini değerlendir. Test edilen commit/hash, komut, tohum, matris ve ham sonucu kaydet.

Tarayıcı otomasyonları, ekran test turları ve yeni ekran görüntüsü üretimi bu görevin kabul şartı değildir; mevcut görsel kanıtlar ve kaynak/işlev incelemesini kullan. Gerçek oyuncularla saha testleri ve fiziksel cihaz ölçümleri de zorunlu değildir. Yapılmayanları yapılmış gösterme; kapsam dışı kontrolleri başarısızlık gibi değerlendirme ve bunlar için görevi uzatma. Yerel sunucu, birim, mekanik ve güvenlik regresyonları kapsam dahilindedir.

Test durumlarını GEÇTİ, BAŞARISIZ, ENGELLİ, BEKLİYOR veya KAPSAM DIŞI olarak ayrı kaydet. Dosya mevcudiyeti, genel ortalama veya sözdizimi kontrolü tek başına eksiksiz kalite kanıtı değildir. P0/P1 doğrulanmış kusurlar açıkken koşulsuz kabul verme. Zorunlu ölçütler doğrulanamamışsa şartlı kabul/ret kararını gerekçelendir. Gerçekleştiremediğin dinleme veya görsel incelemeyi tamamlanmış sayma.

## 10. Varlık üretimi ve çalışma sürekliliği

Mevcut araçlarla doğrudan düzelt. Görsel, animasyon veya ses üretim imkânı yoksa üretilmiş gibi gösterme; çalışan varlığı gereksiz kaldırma. Gerekli varlığı `VARLIK_GEREKLI` olarak kaydet; dosya adı, format, ölçü, stil referansı, kullanım alanı ve kabul şartını yaz. Diğer bağımlılık ve ortam engellerini ayrı kaydet. Tek engel nedeniyle bütün projeyi durdurma.

Önerilen kalıcı kayıtlar:

- `FABLE_DENETIM_DURUMU.json`: tamamlanan, açık, engelli görevler ve kaynak sürümü.
- `FABLE_TUM_HATALAR.json`: bulgu kimliği, önem, sistem/dosya, yeniden üretim, kök neden, çözüm, kanıt ve kabul durumu.
- `FABLE_KAYNAK_CAKISMALARI.json`: birleştirme kararları ve gerekçeleri.
- `FABLE_EKRAN_KABUL.json`: ekran bazlı mevcut görsel kanıt ve kaynak değerlendirmesi; doğrulanamayanlar ayrı.
- `FABLE_TEST_SONUCLARI.json`: komut, commit, tohum, gerçek koşu ve sonuçlar.
- `FABLE_DEGISIKLIK_GUNLUGU.md`: önemli teknik/tasarım kararları ve etkileri.
- `FABLE_DEVAM_NOKTASI.md`: son çalışan commit, son başarılı test, açık engeller ve sonraki görev.

Daha verimli kayıt düzeni kullanabilirsin; bilgi kaybolmamalıdır. Önemli değişiklikleri ayrı yerel commitlerde tut. Başarısız adayları etkin kaynakta bırakma. Her planlı oturum sonunda çalışır ara sürüm veya doğrulanmış geri dönüş noktası, güncel durum kaydı ve devam adımı bırak. Kesinti halinde bu kayıtlardan sürdür; biten işleri baştan başlatma. Gereksiz belge üretme ve sahte ilerleme yüzdesi verme.

## 11. Nihai teslim ve hedef

Tek birleşik teslimde güncel eksiksiz oynanabilir istemci ve sunucu kaynaklarını, tüm bağlı görsel/ses varlıklarını, kurulum/çalıştırma talimatını, bağımlılıkları, SHA-256 envanterini, değişiklik ve karar kayıtlarını, bağımsız savaş/ekonomi sonuçlarını, ham test ve regresyon kanıtlarını, görsel/işitsel değerlendirmeleri, açık engelleri ve varsa eksik varlık teknik şartlarını sun.

Her ZIP en fazla 30 MB (30.000.000 bayt) olmalı. Gerekirse kalite kaybı olmadan bağımsız açılabilir numaralı parçalara böl. Son teslimi boş dizinde yeniden kurma ve kaynak bütünlüğü açısından doğrula. Tarihsel/deneysel kaynakları aktif oyuna karıştırma. Kimlik korumasının sağlandığını, mevcut adların değiştirilmediğini, açılış müziğinin özgün kaydının ve iki halkın temel görsel kimliğinin korunduğunu ayrıca doğrula.

Nihai karar: KABUL, ŞARTLI KABUL veya RET. Kararını gerçek kaynak ve doğrulama kanıtına dayandır. Doğrulanmamış alanı kusursuz ilan etme.

Hedef yalnızca çalışan bir prototip değil; görsel, işitsel, mekanik, ekonomik ve teknik olarak profesyonel, dengeli, adil, özgün, eğlenceli ve mümkün olan en yüksek kalitede bir MMORPG geliştirme sürümüdür. Başarılı sistemleri koru, kusurları düzelt, eksikleri tamamla; daha iyi bir çözüm varsa uygula. Başka bir kapsamlı yapay zekâ düzeltme turuna ihtiyaç bırakmamak için nihai sorumluluğu üstlen.

Şimdi güncel teslimin bütünlüğünü doğrula, bağımsız çalışma ortamını oluştur, kendi planını belirle ve doğrudan geliştirmeye başla.
