# KORANT ONLINE V51 — B3 TEK ANA GÖREV / 108 EKRAN UYGULAMA PLANI (GPT REVİZYON ÖNERİSİ)

Tarih: 4 Aralık 2026. Hazırlayan: ana koordinasyon GPT. Durum: PLAN REVIEW; üretim veya bağımsız kabul değildir.
Dayanak: V4.2 (integration 42547f4b4a53c59fa896ad1279d9b020995ad5a1), Neon 36333a7a9c3b00a2919bd1223b32c97223068c61, GPT 696c1abb0aa975cca64481a476345baa0bc30cd5. Başlamadan fetch ve güncel başları doğrula; yeni aday varsa etkin girdi farkına göre bu planı eşitle. Bu belge PROTOKOL.md'nin veya RUBRIK.md'nin yerine geçmez.

## 1. Kullanıcı kararı ve yürütme biçimi
Tek kapsamlı B3 görev emri, tek sanat ihtiyacı organizasyonu, tek birleşik B3 faz teslimi. 108 ekranın tamamı; 17 özel doğru durum, 21 tarihsel çekim, 115 ses/animasyon ve 32 kapanış kontrolü. Kullanıcıya ekran başına/tur başına yeni talimat, ara ürün onayı veya yeniden paket yükletme yok. Aktif oturumda sıradaki izinli işi tamamla, geçerli sonuçları koru. Oturum/VM limiti veya bağımsız kapı beklemesi varsa checkpoint + RESUME ve sonraki gerçek komut; tek oturum/iş bitirme süresi garantisi verme. Neon tek UI/CSS sahibi ve entegratör; Codex hedefli test; Opus atanmış ses/animasyon/efekt; Sonnet yalnız Opus alt ajanı; GPT/Dot bağımsız nihai karar. B2 teknik kabulünden önce B3 integration'a alınmaz. B4/B5 ayrıdır.

## 2. Kaynak otoritesi ve eşleme
- Özgün 108 referans ZIP Drive ID 1eWGmXdwdrf8fiN0VoEWdj4nMrn0TYVAu; varlık girdisi ID 1DnsOAP8pVWUuD2jRM1S9PLX8CyCXygrt. B3 V5 ID 1MtCPNS8diqSArW5_hcgfunpybvPqxGp8. SHA-256 doğrula; dosya isimlerini koru.
- Özgün KORANT_P35_108_EKRAN_KABUL_MATRISI_UTF8.csv.txt (ID, rota, durum, referans hash, özgün kabul); P35_108_TAM_ESLEME_DEVAM_06_REV1.csv (mevcut dosya ve tam hash); MEVCUT_VARLIK_TAM_MANIFEST_DEVAM_06_REV1.csv; KANITLANMIS_YENI_IHTIYACLAR_DEVAM_06_REV1.csv; Neon B3_DALGA_PLANI.csv, B3_108_EKRAN_KATEGORI_VE_SANAT_PLANI.md; güncel source. Her satırın gerçek kaynak/varlık/DOM eşlemesini bunlardan al. Çelişkiyi dosya/madde ile açıkça çöz; tarihsel rota güncel kaynakla eşit değilse aynı işlevin güncel rotasını kayıtla, mekanik icat etme.
- 23 KORU, 67 YENIDEN_KULLAN, 10 CANLI_TEST_BEKLIYOR, 8 HEDEFLI_URETIM sınıfları tarihsel Rev1 kararlarıdır; yeni üretim adedi veya canlı kabul değildir. 86/48 byte kaydı korunur. Sekiz birincil hedef ve iki bağımlı KORU kullanımında zaten mevcut altı dosya: Ortak_kader_carki_disk.png, Ortak_kader_carki_ibresi.png, Ortak_pve_boss_dugum_cerceve.png, Ortak_diyalog_kutusu_9slice.png, Ortak_yetenek_dugum_aktif_v2.png, Ortak_yetenek_dugum_kilitli_v2.png. Eski sekizgen düğümler arşiv; Devam05 köşe v3 ve Yashka hit v2 korunur. P35-083/084 diyalog kutusuna bağımlı. Önce gerçek uygulama ve kalite kontrol, sonra varsa ispatlı yeni üretim.
- 53 Elentha + 53 Kragmir + 2 ortak; 54 çift varsayma (53 çift + 2 ortak). Alttaki tablo 108 ID'yi tam kapsar. Neon mevcut dalga atamalarını korur: Dalga1 6, Dalga2 46, Dalga3 56. Tablo sırası çalışma sırası değildir. Han pilotu mevcut CSV'de Dalga3: yalnız izole pilot/prototip olarak Dalga2 toplu yayılımından önce incelenir; Dalga3 canlı yayılımı için Dalga2 ACCEPT gerekir. Çelişkiyi ortak kayıtta Neon açıkça bağlar; kapsam/kapı değişmez.
- İç mekân gerçeği: Han, Ahır, Taht Salonu, Karaborsa, Maden, Klan Karargâhı, Büyük Örs, Zafer Anıtı. P35-043/044 klansız lobi, üye karargâhı ek durum. P35-097/098 ACT.monument; P35-023/024 Otağ harita sekmesi. Görsel benziyor diye bina rotası değiştirme.

## 3. Ekran bazında uygulanacak kararlar
ID aralığındaki tek sayılı satır Elentha, çift Kragmir; 065 ve 066 ortak. Her ID ayrı kanıt ve karar alır. Aşağıdaki tasarım notları mevcut işlevi değiştirme yetkisi vermez; özgün matris kabul koşulları da aynen geçerlidir.
| P35 ID | Ekran | Kaynak rota / durum | Kategori | Uygulama | Zorunlu hedefli kontrol |
|---|---|---|---|---|---|
| 001–002 | Ahır | ACT.ahir | İç mekân | 46% yan panel, binek kartı, besleme/stat; sahne ve NPC korunur. | Binek/boş/kilitli durum; gerçek işlem, göz ve geri. |
| 003–004 | Ansiklopedi/Rehber | ACT.rehber | Bağımsız okuma | Mevcut kitap/parşömen, sol indeks, kaydırılan metin; süs metni örtmez. | Aynı sayfa, kategori ve TR/EN. |
| 005–006 | Arkadaşlar | ACT.friends | Sosyal liste | Arama ve durum satırı; ortak kit, kompakt eylemler. | Boş/dolu liste, gerçek mevcut eylem. |
| 007–008 | Grafik ayarları | ACT.settings {tab:gfx} | Ayar | Seçenekler ve gerçek önizleme; ortak kit, net seçili durum. | Grafik sekmesi, kaydet/geri ve kalıcılık. |
| 009–010 | Bağımsız Çanta | ACT.bag | Çekirdek | V5 seçici kit, eşya ızgarası + kaydırılabilir stat + sabit eylem; bağlı/bağsız ayrımı. | 4/5 eylem koşulu, gerçek dokunma/kaydırma, canlı bildirim. |
| 011–012 | Balık Tut | ACT.balik | Mini oyun | Özgün balık sahnesi; gerçek evreye uygun zamanlama/ilerleme paneli. | Başlangıç/aktif/sonuç, gerçek eylem. |
| 013–014 | Başarımlar/Koleksiyon | ACT.achs | Koleksiyon | Kategori ve ilerleme kartları, kazanılmış/kilitli ayrımı. | Gerçek koleksiyon, ödül durumu ve bildirim. |
| 015–016 | Başkent HUD | Başkent, HUD V2.1 | Sahne | 42 onaylı sahne ve HUD21 korunur, yalnız kanıtlı kontrast/hotspot düzeni. | Bina sıcak noktaları, halka özgü arma, gerçek rota. |
| 017–018 | Bildirimler | ACT.notifs | Kompakt liste | Okunmuş/okunmamış durum, mevcut temizleme; sahne görünür. | Gerçek bildirim, kapatma, şerit çakışması 0. |
| 019–020 | Büyük Örs | ACT.anvil | Çekirdek iç mekân | 76% mevcut panel, mevcut boyalı ocak ve malzeme/koruma yuvaları; gerçek maliyet/risk. | Tüm 12 kombinasyon; EN maliyet, gerçek yükseltme ve geri. |
| 021–022 | Çevrimiçi Ödüller | ACT.onlineOpen | Ödül | Süre sayacı ve alındı/kilitli/aktif kartı; mevcut ödül miktarı. | Gerçek talep ve tekrar koruması. |
| 023–024 | Diyar Haritası | ACT.diyarMap (Otağ > Harita) | Otağ sekmesi | Özgün harita ve şeffaf çerçeve/işaretler; ayrı sahne veya rota icat etme. | Harita sekmesi, pin ve geri; isim/coğrafya sabit. |
| 025–026 | Diyarın Hali | ACT.worldInfo | Dünya bilgisi | Gerçek dünya/etkinlik bilgileri, saat ve bonus kartları. | Sayaç, durum ve bölge bağlantıları. |
| 027–028 | Duyurular | ACT.news | Kompakt okuma | Başlık/özet/listede okunabilirlik; mevcut içerik. | Boş/dolu öğe, kaydırma ve kapatma. |
| 029–030 | Han | ACT.han | İç mekân pilotu | 46% yan panel, özgün şömine/fener/NPC; hizmet/görev kartları. | Mekânı gör, geri, NPC, ses geçişi. |
| 031–032 | İksirci Maelis | ACT.iksir | Şehir üstü mağaza | Maelis portresi, iksir/parşömen sekmesi, gerçek ürün ve bedel. | Alım ve mevcut sekmeler; yeni iç mekân açma. |
| 033–034 | Kader Çarkı | ACT.wheel | Mini oyun | Mevcut disk/ibre, pivotlar [256,256]/[64,16]; dinamik ödül ve bedel. | Gerçek dönme/sonuç, tıklama, mekanik aynı. |
| 035–036 | Karaborsa | ACT.karaborsa | İç mekân | 60% panel, mevcut boyalı mekân, nadir teklif ve zamanlayıcı. | Teklif/boş/kilitli durum, gerçek fiyat ve geri. |
| 037–038 | Karakter oluşturma | Açılış > karakter oluştur | Açılış | Mevcut görünüm ve portre; iki halkın anatomisi/kimliği, sınıf/ad seçim hiyerarşisi. | Gerçek seçim/oluşturma, yeni 3B savaş yok. |
| 039–040 | Karakter seçme | Açılış > karakter seç | Açılış | Mevcut karakter görünümü ve liste; seçili karakter, Oyuna Gir. | Kayıt, seçme, doğru halk ve giriş. |
| 041–042 | Karakter/Ustalık | ACT.party; tab:eq ve gerçek ustalık sekmesi | Bağımsız pilot | Ekipman yuvaları ile ustalık kartlarını ayrı düzenle; referansın ustalık durumunu ayrıca çek. | Kuşanım, gerçek ustalık/kilitler, tab eşleşmesi. |
| 043–044 | Klan | ACT.clan (klansız lobi) | Sosyal lobi | Klansız lobi referansı; Klan Karargâhı üye iç mekânını farklı durum olarak koru. | Katıl/oluştur; üye lobi ile karıştırma. |
| 045–046 | Klan Obası HUD | clan.create + ACT.goKlan | Sahne | Mevcut oba, sancaklar ve hotspot; HUD21 ortak geometri. | Gerçek klan, oba geçişi ve geri. |
| 047–048 | Kral Otağı | ACT.otag | İç mekân | 60% panel, hükümdar ve oda; gerçek tahta/ulufe/adaylık/harita sekmeleri. | Gerçek sekmeler, Harita erişimi, NPC. |
| 049–050 | Kristal Nöbeti | ACT.nobet | Etkinlik | Mevcut nöbet evresi, katılım/parti ve sayaç; sahne davranışı korunur. | Gerçek koşul, ödül ve evre. |
| 051–052 | Maden | ACT.mine | İç mekân | 52% alt panel; madenci, vagon, cevher katmanları açık. | Gerçek kaynak/işlem, geri, animasyon ve erişim. |
| 053–054 | Menü çekmecesi | ACT.drawer | Kompakt modal | Özgün menü ikonları, ekranı boğmayan ızgara. | Tüm kısayollar, iç/dış kapatma. |
| 055–056 | Meydan Dövüş | ACT.meydan {tab:fight} | PvP seçim | Rakip kartı, gerçek giriş şartı ve savaş eylemi; sekme sabit. | Geçerli rakip seçimi ve yasal eşleşme. |
| 057–058 | Meydan Marketi | ACT.meydan {tab:shop} | Şan mağazası | Ürün, gerçek Şan fiyatı ve alım; mağaza kartı. | Satın alma, yetersiz bakiye, doğru para. |
| 059–060 | Meydan Şan Divanı | ACT.meydan {tab:san} | Kalıcı güçlendirme | Güncel Şan Dükkânı; kalıcı bonus satırları, maliyet, seviye. Sıralama/podyum YOK. | Gerçek bonus alımı ve mevcut kilitler. |
| 061–062 | Meydan Sezonu | ACT.season | Ödül yolu | Mevcut sezon sekme düzeni, ilerleme ve ödül yolu. | Sayaç, alınabilir/alınmış ödül. |
| 063–064 | Öğretici Orman | Açılış > öğretici orman | Diyalog/sahne | Özgün Kemikli Koru, mevcut diyalog 9-slice TRBL 32/48/32/48. | Aynı Şaman adımı; geç/atla, doğru durum. |
| 065 | Ortak Sunucu Seçimi | Açılış sunucu seçimi | Açılış | Ares dikey satır, onaylı sunucu kit, dinamik yazı ve TR/EN. | Seçili durum, giriş ve iki halk bağlamı. |
| 066 | Ortak Yükleme | Açılış yükleme | Açılış | Özgün yükleme ve ilerleme; açılış müziği korunur. | Gerçek yükleme, sunucu seçiminden ayrı durum. |
| 067–068 | Oyuncu Pazarı | ACT.pazar | Şehir üstü pilot | Kompakt arama/filtre, ilan satırı ve seçili teklif; şehir sahnesi korunur. | Gerçek ilan/boş liste, alış/satış ve fiyat. |
| 069–070 | PvE Bölgeler | ACT.gate {tab:zones} | İlerleme | Mevcut boss düğümü çerçevesi, gerçek bölgeler ve kilitler. | Bölge seçimi, ilerleme, yıldız ve kilit. |
| 071–072 | Dünya Baskını | ACT.gate {tab:events} | Etkinlik/ekonomi | Gerçek ortak baraj, kişisel katkı, H1 kabul edilmiş veri; eski %50 kuralını görselden kopyalama. | Gerçek katılım, sayaç, ödül/bakiye; B2 sonrası. |
| 073–074 | PvE Zindanlar | ACT.gate {tab:dungeons} | İlerleme | Mevcut zindan/kat kartları, hak/kilit/ödül. | Gerçek kat seçimi, hak ve giriş. |
| 075–076 | Posta | ACT.mail | Kompakt okuma | Mevcut parşömen/mühür, dinamik ödüllü mektup; alım ve liste. | Gerçek ödül alma ve geri. |
| 077–078 | Premium | ACT.premium | Üyelik | Üyelik yok/Bronz/Gümüş/Platin; onaylı güncel avantajlar ve izinli oyun içi akış. | Gerçek kademe/aktif süre; gerçek para ve TL fiyatı ekleme. |
| 079–080 | Profil | ACT.profile | Sosyal profil | İki halkta aynı işlevsel geometri, özgün avatar/unvan; dinamik istatistik. | Aynı alt durum, taşma ve doğru veri. |
| 081–082 | Promosyon Kodu | ACT.promoMenu | Kompakt form | Mevcut giriş/odak ve doğrulama sonucu; tek eylem. | Geçerli/geçersiz mevcut sonuç; geri. |
| 083–084 | Şaman Yashka | ACT.yashka | Diyalog | Özgün G4 kimlik, Devam05 pozları ve Devam06 diyalog kutusu bağımlılığı. | 9 aday pivot/kimlik, gerçek poz ve geçiş. |
| 085–086 | Savaş içi minimum HUD | Gerçek 1-1 OTO | Savaş | Mevcut 2B savaş, portre, can/mana ve yetenek şeridi; sahne görünür. | Gerçek savaş, efekt/eylem çakışması 0. |
| 087–088 | Savaş öncesi VS | ACT.stage 1-1 (VS) | Savaş açılışı | Mevcut yazısız arma, plaka, dinamik iki taraf adı/portre. | Gerçek 1-1 VS, başlat ve kontrast. |
| 089–090 | Savaş Sonucu | Gerçek 1-1 Zafer; ayrı gerçek Yenilgi | Çekirdek | Seçici V5 zafer/yenilgi ayrımı, dinamik ödül ve yıldız, kesilmeyen metin. | Gerçek Devam/döküm, bildirim, yenilgi EN, ses erken çıkış. |
| 091–092 | Sıralama | ACT.rank | Sosyal liste | Sıralama filtresi, satır/podyum yalnız burada veri uygunsa. | Gerçek sıra ve filtre, boş/dolu liste. |
| 093–094 | Sohbet | ACT.chatOpen | Kompakt sohbet | Kanal, mesaj, giriş ve kapatma; arka sahne korunur. | Gerçek kanal ve giriş, klavye/taşma. |
| 095–096 | Yedi Gün Takvimi | ACT.calendar {tab:n7} | Takvim | Mevcut etkinlik/saat ve gün etiketleri; tarihsel ödül görselini kopyalama. | Gerçek yedi gün sekmesi, gün geçişi. |
| 097–098 | Taş Yemini | ACT.monument | Zafer Anıtı özel mekânı | Özgün anıt sahnesi ve şampiyon/klan/başbuğ/halk durumları; mevcut gerçek içerik. | Gerçek anıt durumu, göz/geri ve bağlantılar. |
| 099–100 | Tüccar Halvor | ACT.tuccar | Şehir üstü ticaret | Özgün Halvor, ürün ve çanta ilişkisi, gerçek alış/satış fiyatı. | Alış/satış, yetersiz bakiye, mevcut rota. |
| 101–102 | Vahran Destanı | ACT.destan | Kitap/okuma | Özgün sekiz bölüm/ad/metin, bölüm seçimi ve kaydırma. | Aynı açık bölüm; hikâyeye dokunma. |
| 103–104 | Yakut Al | ACT.yakutMenu | Oyun içi mağaza | Mevcut oyun içi Yakut akışı; ödeme/gerçek para/sağlayıcı ekleme. | İzinli durum ve geri, satın alma yasağı korunur. |
| 105–106 | Yemin Pazarı HUD | ACT.goCarsi | Sahne | Onaylı pazar sahnesi, HUD21, bina levhaları. | Gerçek hotspot, geçiş, iki halk. |
| 107–108 | Yetenekler Ağacı | ACT.party {tab:skill} | İlerleme | Devam06 Rev1 yuvarlak köşeli kare şeffaf merkezli 192x192 v2 düğümler; ikon ve kilit ayrı. | Gerçek uzmanlık, düğüm/kilit, yatay/alt taşma yok. |

## 4. Tek sanat üretim organizasyonu
1. Çekirdek açıklarını kapat, bağımsız ACCEPT beklerken izinli salt-okunur envanter ve plan hazırlığını tamamla. B2 sonrası dondurulmuş tabanla etkin kaynak kimliklerini eşitle.
2. 108/108 ID'nin gerçek mevcut durumunu 880x406 ve 667x375, TR/EN ile karşılaştır. Doğru özel durum ve portrait kapsamını ekle; geçerli eski kanıtları yalnız etkin girdi eşitliği ile devret. Eksik dosya ile uygulama/CSS kusurunu ayır.
3. Tek bir üretim ihtiyaç listesi oluştur: her ihtiyaç için P35 ID/bağımlı ID, mevcut ekran ve özgün referans, mevcut asset ve hash, kusur, mevcut varlığın neden çözemediği, hedef dosya adı/halk, piksel ölçüsü, alfa/kenar/pivot veya 9-slice TRBL, hedef DOM katmanı ve kabul örneği. Bir ortak varlığın tüm kullanım ekranlarını bağla. Kanıtsız ihtiyaç, tam ekran raster mockup, metni/ikonları görsele gömme, mevcut onaylı sahne/arma/portreyi yeniden üretme yok.
4. Gemini'ye tek birleşik görev metni ve tek üretim partisi ver; tüm gerçekten eksik parçalar aynı görevdedir. Fiziksel ZIP'ler gerekiyorsa 30.000.000 bayt üstüne çıkmadan numaralanmış, tam SHA-256 manifestli bir mantıksal paket seti; kullanıcıya ayrı ayrı yeni tasarım kararları veya küçük üretim turları çıkarma. Gemini GitHub'a yazmaz. Kullanıcı yalnız zorunlu aktarımı yapar. Eksik ihtiyacın hiçbiri doğrulanmazsa üretim isteme. Gemini çalışırken Neon izinli CSS/DOM yuvaları ve prototipleri hazırlar. Gelen parçaları tek toplu girişte alfa/kenar/ölçek/gerçek kullanım kontrolüyle seç; başarısızı ayır; yalnız somut hata varsa istisnai düzeltme iste, bunu yeni toplu üretime dönüştürme.
5. Han, Oyuncu Pazarı, Karakter/Ustalık pilotları: her iki halk, aynı işlev ve ayrı malzeme; izole pilot delta denetimi. Dalga2/3 kapsamı ve kapıları korunur. Pilot ve her dalga arasında bağımsız teknik kabul istenir; kullanıcıdan ara onay veya yeni prompt istenmez. ACCEPT geldiğinde sonraki izinli iş otomatik olarak aktif oturumda sürdürülür, araçta otomatik uyandırma varsayılmaz.

## 5. Tasarım değişmezleri ve profesyonel kalite
- Elentha: eskitilmiş altın, lacivert, açık taş ve doğal gölge; Kragmir: koyu demir, bordo, siyah taş, sınırlı kor. Sancaklar kumaşa işlenmiş, dokuma hissi, yapıştırma/halo yok. İki halk ortak işlevsel geometri ve bilgi yoğunluğu; farklı amblem, portre ve malzeme.
- Tam ekranı kaplayan genel şablon yok; pencere ve modal mevcut işlevine göre kompakt. İç mekân pan/alt oranları başlangıç olarak korunur; içeriği boğmadan kanıtla, göz/geri işlevi korunur. Şehir üstü menülerde şehir arka planı değişmez. 42 sahne, onaylı özgün içerik, 2B geliştirme ve intro müziği korunur.
- Referans görsel tasarım hedefidir, veri kaynağı değildir. İsim, hikâye, mekanik, ödül, fiyat, beceri, sınıf, premium ve Köz verileri güncel kabul edilmiş kaynaktan; gerçek para/yayın/3B savaş yok. Mevcut eski ödeme ekranı ifadeleri yeni ödeme yetkisi vermez; kapsam dışı mekanik değişiklik yapma.
- 9-slice ve ortak tasarım token'ları yalnız uygun katmanlarda; tasarıma ait yazı dinamik DOM; dekoratif varlık etkileşimi örtmez. 44px hedef, okunaklı font, sıfır kritik kırpılma/çakışma, doğru durum. P35 geri alma ve mevcut B1 değişmezleri korunur. Örs maliyet/risk/eylem kaydırmadan erişilir. Bağımsız ekran puanı mevcut RUBRIK.md: 35/20/20/15/10, her ID en kötü zorunlu görünüm >=90 hedef95; ağırlık/threshold değişmez. Bu planın hedefi 10/10 hazırlık kalitesi, 100/100 canlı ekran garantisi değildir.

## 6. Test ve kanıt: tek kapsam, tekrar yok
- 108 x 2 yatay viewport x 2 dil = 432 temel kombinasyon; ortak diğer halk bağlamı, 412x915 mobil Chromium orient, 17 doğru durum ve 21 tarihsel çekim ekleri protokole göre. Gerçek DOM ve dokunma; direct ACT/.click yalnız durum hazırlığı, kabul için hit-testing/tap/gerçek sonucu ayrıca doğrula. Eksik DOM elemanı sıfır ölçüm sayılmaz. Çanta bağlı/bağsız 4/5 koşullu hedef, .ivhead .grow doğru seçim, kaydırma; canlı bildirim ve geçişte aktif/zamanlanmış temizleme; EN Örs ve yenilgi Akçe bağlamsal hatası, yenilgi metni, Devam/döküm, korunmuş müzik açıkları ilk sırada.
- Her ID/dil/viewport/durum için aday kaynak ve etkin transitive girdi SHA, build/asset hash, koşucu hash, komut, ortam, DPR, gerçek ekran, ölçüm, kanıt SHA, görsel puan ve bağımsız karar. Aynı etkin girdi ve yeterli kanıt eşitse tekrar yok. Değişen/eksik/ret alan delta tekrar. Negatif kontrol ve eksik durum BLOCKED; fake PASS yok.
- 115 ses/animasyon gerçek 1x A/V, loop/transition ve TR/EN; Opus yalnız atanmış dosyalar, Neon yalnız UI. 32 kapanış maddesi ve kaynak lisans zinciri mevcut protokol kapsamında; kapsam dışı fiziksel Android/iOS/Safari testini isteme. Chromium emülasyonu gerçek cihaz değildir.
- Dalga1 bağımsız ACCEPT olmadan Dalga2 canlı uygulama yok; Dalga2 ACCEPT olmadan Dalga3 yok. Sonnet denetimi + GPT/Dot kararları, tek faz teslimi içinde ara kontrol noktalarıdır. Bağımsız karar 108/108 gerekir; örneklem veya geliştirici kendi onayı yetmez. Son B3 kabulü B2 kabul tabanında, etkili kaynak farkları doğrulanarak yapılır.

## 7. Tek final B3 teslimi
Neon tek faz raporunda 108/108 ID + 17/17 + 21/21 + 115/115 + 32/32 durum, gerçek kanıt linki, kaynak SHA ve manifest; bağımsız ACCEPT/REJECT/BLOCKED; kalan kusur varsa tamamlandı deme. B3_KAPSAM.csv, DURUM.md, DOSYA_SAHIPLIK.csv, FAZ_KAPILARI.md ve KOSU_KAYDI.csv'yi yalnız Neon eşitler. B3 entegrasyonunu yalnız Neon gerçekleştirir; üretilmiş paketleri integration'da yeniden üretir. B2 mekanik/ekonomi sahipliklerini ihlal etme. B4/B5/B6 için V4.2 kapıları aynen geçerli.

## 8. Şu anki ilk işlem
36333a7 sonrası güncel çekirdek adayını ve önceki açık GPT raporunu doğrula; altı maddelik son düzeltme görevini bitir. Paralelde bu planın salt-okunur hazırlık/varlık envanterini düzenle. Yeni canlı dalga yalnız geçerli bağımsız kabul sonrası. Bu belgeyi Neon etkin kaynak/rota/asset hash eşlemesiyle kendi planına işler; değişiklikleri ve gerçek engelleri raporlar. GPT planı bağımsız inceleme ile hazırlamıştır; kaynakları değiştirmemiş ve canlı 108 ekranı kabul etmemiştir.
