# Batu — son birleşik teslim hazırlığı (07.12.2026)

> **07.12.2026 — BAĞLAYICI KULLANICI KARARI (U-2/K-12/O-4, mobil test ve erken prova):** Çevrimiçi oyuncu listesi ürün kapsamından çıkarıldı; sohbet/kanallar ve diğer mevcut sosyal işlevler korunur. Batu birleşik geliştirme adayında liste/sütun/başlık, boş yer tutucu ve yalnız bu işleve ait bağları kaldırır; mevcut gerçek sohbeti bozmaz, yeni presence veya sahte oyuncu üretmez. P35 Sohbet Elentha/Kragmir ekranları korunur; özgün referanslar değişmez, yalnız kaldırılan listeye ilişkin fark artık puan düşümü, zorunlu ret veya açık görev değildir. Kalan düzen gerçek sohbet verisiyle doldurulur ve normal rubrikle değerlendirilir. Eski U-2/K-12/O-4, V15, B3_DEVAM, görev/çekim/test kayıtlarındaki liste şartları bu kararla aşılır; tarihsel kanıt ve puanlar geriye dönük değiştirilmez. Gerçek Chromium mobil emülasyonu (dokunmatik, 880×406, 667×375, ek 412×915; TR/EN ve gerekli gerçek durumlar) zorunlu, H-7 fiziksel Android/iOS/Safari kapsam dışı kalır. Erken oynanabilirlik provası birleşik B2+B3+V15 adayında B4'ten önce Batu'nun kısa geliştirici smoke kontrolüdür: iki halkta giriş, temel oyun döngüsü, savaş, çanta/Örs, ödül/ilerleme, kayıt ve temel UI/A/V; engelleyici hata düzeltilir, mevcut kanıta kısa sonuç kaydedilir. Ayrı faz, pilot, görev mesajı, dış denetim, kapsamlı tekrar veya kullanıcı onayı değildir; B5 tam E2E ve bağımsız nihai kabul korunur. Diğer teknik eşikler, kaynak koruma ve mevcut sahiplik değişmez. Aktif geliştirici dalları bu kayıtla değiştirilmez; son birleşik devirde Batu güncel kapsamı uygular.

**Durum: HAZIRLIK / ETKİN DEĞİL.** Kullanıcı, son geliştirici teslimleri geldiğinde mevcut Batu oturumuna tek kısa mesajla kalan tüm geliştirme sorumluluğunu verecek. Şimdilik Batu'nun çalışması kesilmez, aktif dallara yazılmaz. Bu belge kullanıcı adına mesaj göndermez ve yeni görev açmaz.

## 1. Yetki ve geçiş
- Şimdiki sahiplik: Batu B3 ve tek ana entegratör; Opus Medium B2; Antigravity Orchestrator Neon son hedefli düzeltmeler ve ayrı geliştirici test desteği. Sarı devri tamamlandı. Gemini V15 üretim teslimi bildirildi.
- Son teslimler, kaynak erişimi ve kesin SHA'lar doğrulandıktan sonra kullanıcı kısa birleşik mesajı gönderir. Opus ve Orchestrator devredilen alanlarda yazmayı bırakır. Bu mesaj kalan tüm geliştirme, entegrasyon, optimizasyon, geliştirici testi ve özel oynanabilir teslim sorumluluğunu Batu'ya veren açık yetki kaydıdır. P2-B/P4/P5 tekrarına, ara onaya ve dış koordinasyon döngüsüne gerek yok.
- Batu son geçerli kendi checkpoint'inden devam eder; paralel alt ajanlar kullanabilir. Mevcut bağlayıcı teknik şartlar, yetki sınırları ve gerçek ürün/ölçüm kararları korunur. Çözülemeyen zorunlu kapı başarı gösterilmez. Özel birleşik test adayında geliştirme sürdürülebilir; bağımsız kabul ve kamuya yayın ayrı kalır.
- Güncel ortak yönetim kaydı integration'dadır; devir sırasında güncel integration'daki yönetim/durum dosyaları, RUBRIK.md ve bu kayıt (CLAUDE.md, FABLE_BASLA.md, docs/B_GOREV_MATRISI.md, docs/B_KOORDINASYON/{PROTOKOL.md,FAZ_KAPILARI.md,FABLE_SON_STRATEJI.md,FABLE_DEVIR_KAYDI.md,KORANT_ONLINE_V51_NIHAI_PLAN_VE_PROMPTLAR_REV03.md,DURUM.md,RUBRIK.md,BATU_SON_DEVIR_HAZIRLIK.md}) Batu'nun güncel dalına kaynak kodu değiştirmeden taşınır veya sabit SHA üzerinden bağlayıcı atıf yapılır. Eski dal kopyaları ve geçmiş devir şablonları geçişten sonra güncel yetki kaynağı değildir.

## 2. Son doğrulanan Git uçları (teslim SHA DEĞİL)
| Dal | SHA | Durum |
|---|---|---|
| team-b/batu-devam | 002df1592d110c5c4ccae55a7616823a2f80afc6 | Tur 5 devam kaydı, B3 açık |
| claude/opus-55-developer-prep-5qkdws | 61a62b70022f5642effb034f87d5c79bbf59513e | R29 Tur 4 artımlı koşucu düzeltmesi, nihai aday henüz doğrulanmadı |
| team-b/neon-o5-o6-o10 | fd27d02f162a9847caf1a769f5816b4fcd5a5e29 | Rev3 kaynak/kanıt teslimi alındı; birleşik doğrulama açık |
| team-b/neon-test-destek | c085d8d50fcfecd4a4a829eb66567593758a5192 | B2 ortam hazırlığı ve paket teşhisi teslim; nihai aday testi bekliyor |

Son teslimde bunları güncel kesin kaynak/kanıt SHA'larıyla değiştir; hareketli dalı körlemesine birleştirme. Özellikle combat.js, savas-kamera.js, en-content.js ortak değişikliklerini koru. Üretilmiş pk-* ve index çıktıları kaynak birleştirmesi yerine birleşik kaynaktan yeniden üretilir. Özgün 117 arşiv dosyası b1ef931 geçmişinde korunur; gereksiz yeniden commit/yayın yok. Ham kanıtlar, etkin girdi manifesti, checkpoint ve geri yükleme erişimi teslimin parçasıdır; .gitignore nedeniyle geçici loglar otomatik korunmaz.

### 2.1 Orchestrator Rev3 teslim doğrulaması (07.12.2026)
- Görsel kaynak: [eed9a46](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/eed9a462de6a1a58cd41d4ac55649507e07da860), 5 oyun dosyası; kanıt: [fd27d02](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/fd27d02f162a9847caf1a769f5816b4fcd5a5e29), 20 JSON/19 JPG, ölçüm aracı ve manifest. GPT uzaktan commit ve seçili ham JSON'ları okudu; testleri yeniden çalıştırmadı.
- 14 farklı boss aşaması: 15 örnek (3-10 iki kez); tümünde boss görünür, ön planda, kırpılma yok, HUD 0, dokunma 44px, boyalı yardımcı/yetenek örtüşmesi 0. İlk taramada 6 geometrik boss/bboss kutu kesişimi ve 3-10 sönümünde 8 boyalı piksel var; sonraki 3-10 örneği 0, kalan tarama 7/7 geometrik çakışmasız. Bütün geçişlerde sıfır örtüşme iddiası yapılmaz. O-7 gizlenme 0; O-8 1x/2x/3x örtüşme 0; p33 geniş ekran ve sonuç modalı seçili ham kayıtları uygun. Görsel görev teslimi alındı; birleşik canlı paket kontrolü Batu'ya kalır.
- Kaynak dalı motor 92, Opus motor 93; combat.js ve diğer ortak değişiklikler kayıpsız birleştirilir. Rev3 paket üretmedi. 1024 replay/EN 0 geliştirici bildirimi, birleşik adayın sonucu değildir.
- Test desteği [c085d8d](https://github.com/fatihkurnzz/korant-online-v51-team-b/commit/c085d8d50fcfecd4a4a829eb66567593758a5192) yalnız 5 kanıt/belge dosyası. Ortam JSON'u PG16.15, iki test DB, Node pg, SciPy, FFmpeg, H1 CLI ve motor 93 replay 1024/1024 bildiriyor. H1 açık 1024 prova ve gerçek PG tam regresyonu geçerli Opus aday SHA'sından sonra yapılacak; hazırlık tamamlanmış test değildir.
- Paket teşhisi ham JSON: eksik test/tools kopyası 0 dış yüz data: eşlemesi, ACT.stage undefined, tazelik testi yanlış biçimde true; tam kopya 13 eşleme, ACT.stage function. Üretim kaynakları değişmedi. Batu tam kaynak ağacından paketler; paket tazelik denetimi ve hedef kök/manifest bağını güçlendirir, gerçek dış yüz listesiyle canlı bağları doğrular (13 tarihsel gözlem, yeni sabit kabul eşiği değil). Eksik kopya yanlış PASS vermemeli.

## 3. Kaynak erişimi
Özgün P35 108 referans, V13, V14 ve V15 nihai paketi ayrı yetkili teslimde verilecek. V15 üretici bildirimi: 31 kalem, 206 WebP, 366 dosya, 29.013.384 bayt, SHA-256 28b5b8460f36c4a42fead8c1decf63a76ac0f8e7033b15fa2e7a51e034cd4953. Bu kayıt erişim ve canlı entegrasyon kabulü değildir. Batu'nun erişimi henüz doğrulanmadı. Her ZIP ≤30.000.000 bayt; özel kaynak ve büyük ZIP açık depoya yüklenmez. Özel Yapıt/kalıcı teslim erişimi doğrulanmalı.

**07.12.2026 GPT yerel ZIP bayt doğrulaması:** Dört dosya kütüphaneden gerçek baytlarıyla alındı. Her birinde CRC hatası ve yinelenen dosya yok; üç paket manifestinin tamamı eşleşti. P35 108/108 JPEG, 1536×864. Bu doğrulama Batu'nun ortamından erişim kanıtı değildir.

| Dosya | Bayt | SHA-256 | Denetim |
|---|---:|---|---|
| KORANT_P35_108_ORIJINAL_1536x864_GEMINI_GORSEL.zip | 28147352 | f14c9326b03c50e990853d1af9452ad2d114b7a6c833d355a2e17e1c8876c157 | 108/108 |
| KORANT_P35_108_MASTER_V13_FABLE_NIHAI_TESLIM.zip | 26956749 | 0f8625846f9138e8d08cbf9d9e270ec86affe4c45a47a6cb8f134d69a7390ab1 | 235/235 |
| KORANT_P35_V14_SAVAS_VE_ORTAM_ANIMASYON_PAKETI.zip | 10915066 | 6e119f0fdfaf261616e5e19d3fa369ca1f2a60f2691b5857f47ab8030b00afd7 | 161/161 |
| KORANT_V15_GEMINI_NIHAI_TESLIM (1).zip | 29013384 | 28b5b8460f36c4a42fead8c1decf63a76ac0f8e7033b15fa2e7a51e034cd4953 | 365/365 |

V15'in kütüphanedeki (1) ekli adı son dosyayı tanımlar; 28.589.834 baytlık önceki aynı adlı teslim kullanılmaz. Dosyalar açık repoya konmadı.

## 4. Karar uzlaştırması — 07.12.2026 (yeni ürün/ölçüm yetkisi verilmedi)

Dayanak: kullanıcı 07.12.2026 V15 talimatları; Batu dalı `002df159` [V15 ihtiyaç listesi §6](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/002df1592d110c5c4ccae55a7616823a2f80afc6/docs/B_KOORDINASYON/kanit_fable/b3/V15_IHTIYAC_LISTESI.md#L130); teknik B2 REV02 ve Opus `61a62b70` kayıtları. Önceki kararlar yeni onay gerektirmez. K-12/U-2/O-4 için yukarıdaki yeni kullanıcı kararı bağlayıcıdır; diğer geçici kurallar yeni kullanıcı ürün kararı değildir. Teknik işlerde mevcut kapsam içinde ilerlenir. Ekran puanı veya zorunlu ret kendiliğinden değiştirilmez.

| V15 karar ID | Geçerli karar / sınır | Kalan iş / durum |
|---|---|---|
| K-1 / U-1 Ustalık | Kullanıcı kapının kapatılmamasını istedi. Mevcut yetki dışında yeni Ustalık mekaniği eklenmez. | AÇIK: doğru ekran durumu ve 44px/667 teknik kusurları; kapsam dışı veya PASS gösterilmez. |
| K-2 Karaborsa | Mevcut tüccar ve mevcut mekanik korunur; yeni raf yenileme kuralı yetkisi yok. | Yetkili UI iyileştirmeleri sürer; ürün farkı karar bekler. |
| K-3 özgün ork kimliği | Kullanıcı özgün yeşil ten/ork kimliğinin korunmasını istedi. Onaylı V15 yeni anahtarları ve madenci/temel beceri ikonu teslimi ayrı; Yashka/Thrak/korumalı açılış kaynağına yeni değiştirme yetkisi yok. | Canlı eşleme ve kimlik doğrulaması; korumalı özgün değişiklik gerekiyorsa ayrı ürün kararı. |
| K-4 özgün sahneler | Kullanıcı özgün ahır dosyasının değiştirilmemesini istedi. 42 özgün sahne korunur; sıcak ışık ayrı aday. | Özgünlere yazmadan aday entegrasyonu; yerinde değiştirme yetkisi yok. |
| K-5 pencere adları | Bağlayıcı mevcut oyun adları korunur. | Referansın farklı adı tek başına isim değiştirme izni değildir; açık fark kaydedilir. |
| K-6 Örs | Mevcut Örs mekanikleri korunur. | Mevcut gerçek eylemlere bağlanan UI iyileştirmesi teknik iş; olmayan kip/işlem eklenmez. |
| K-7 Kader Çarkı | Yeni günlük ücretsiz çevirme hakkı onaylanmadı. | Mevcut eylemlerin arayüzü iyileştirilebilir; yeni ödül/ekonomi kuralı karar bekler. |
| K-8 Ahır | Mevcut veri ve mekanik korunur. | Gerçek mevcut veriyle ayrım mümkünse teknik UI işi; yeni binek/yoldaş kuralı uydurulmaz. |
| K-9 Meydan | Düğmenin yeri için yeni ürün kararı gerekmeyen teknik yerleşim kapsamı kullanılabilir. | 44px, kadraj ve P35 puanı korunarak geliştirici değerlendirir. |
| K-10 EN terimleri | Belgelenmiş korunan terimler değişmez. | Diğer çeviri kusurları teknik iş; Yakut için koruma/çeviri sözleşmesi kaynaktan doğrulanır. |
| K-11 armalar | Kullanıcı sancak/çerçeve grafiklerinin armasız teslimini istedi; özgün armalar korunur, yeni arma tasarımı yok. | Batu doğru özgün halk armasını canlı bindirir; korumalı açılış kaynağına izinsiz yazılmaz. |
| K-12 / U-2 / O-4 sohbet | **KARAR KAPALI — Çevrimiçi oyuncu listesi ürün kapsamından çıkarıldı.** Sohbet ve diğer mevcut sosyal işlevler korunur. | Batu liste ve boş yerini kaldırır; yeni presence/sahte oyuncu yok. P35 liste farkı puan düşümü/ret değildir. Uygulama ve TR/EN canlı doğrulaması açık; yeni ürün kararı beklenmez. |

B2 kararları (birbirinden bağımsız):
- **Sv65 D-1 — AÇIK:** mevcut eşit yasal bütçe fikstürü, H1=0,30 ve [1,15;1,30] korunur. Sabit skor/pozitif taban/içbükey ödeme varsayımları altında raporlanan üst sınır 1,14505; bu, bütün olası mekanik çözümlerin imkânsızlık ispatı değildir. Opus [D-1 seçenek kaydı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/61a62b70022f5642effb034f87d5c79bbf59513e/docs/B_KOORDINASYON/kanit_fable2/sv65/D1_KURAL_ICI_ARAMA.md) S1–S5 uygulanmadı. Fikstür/eşik/H1 değişikliği otomatik değil; başarısız ödeme eğrisi taraması tekrarlanmaz.
- **Ö2 — ürün kit v2 geliştirmesi yetkili, resmî koşucu seçimi AÇIK:** REV02 §2; resmî koşucu kendi kendine değiştirilmez. Eski/yeni semantik, SHA, karşılaştırma ve bağımsız ölçüm planı karar için saklanır.
- **H1 snapshot — AÇIK:** tanım `snapshot_savas.resmi = null`; 3/8/64 seçenekleri. 64 sadece açık mühendislik provasıdır. Önceki kayıt bulunamazsa önceden görülen sonuçları beyan ederek istatistiksel gerekçeli yetkili seçim yapılır. Prova sonucu resmî parametre seçiminde kullanılmaz.
- **R29 D-2 — teknik geliştirme işi:** Tur 4 artımlı koşusu sürüyor. Kabul eşiği değişmez. Geçerli aday SHA henüz yok; H1 açık prova ve aday regresyonu erken başlatılmaz.
- Bağımsız kabul ortamı ve resmî teslim erişimi ayrı operasyon konularıdır; geliştirme promptuna ek görev olarak yüklenmez.
- B0/B1 kapalı; 108 ekranın her biri ≥85, hedef 90; tüm teknik kapılar ve ham kanıt disiplini geçerli. Önce oynanabilirlik, sonra optimizasyon. Bilinen açık kusurları tamamlanmış gösterme.

## 5. Gönderim önkoşulları
- [ ] Opus son teslimi ve yazma sahipliğinin sona ermesi.
- [x] Orchestrator görsel Rev3 ve B2 ortam/teşhis teslimleri GitHub'da doğrulandı.
- [ ] Opus kesin geçerli adayında Orchestrator'a ayrılmış H1 açık prova ve tam regresyon teslimi; aday çıkmazsa açık engel ve kalan iş kaydı. Tüm devredilen alanlarda yazma sahipliğinin sona ermesi.
- [ ] Dört kaynak ZIP için Batu'nun gerçek erişimi ve bütünlük kontrolü.
- [ ] Son SHA/kanıt/eksik listesi, güncel yönetim kayıtları ve önceki kararların uzlaştırılması.
- [ ] Kullanıcının mevcut Batu oturumuna tek son mesajı. Bu belge gönderildiğini iddia etmez.
