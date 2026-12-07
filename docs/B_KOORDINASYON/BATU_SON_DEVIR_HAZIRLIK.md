# Batu — son birleşik teslim hazırlığı (07.12.2026)

**Durum: HAZIRLIK / ETKİN DEĞİL.** Kullanıcı, son geliştirici teslimleri geldiğinde mevcut Batu oturumuna tek kısa mesajla kalan tüm geliştirme sorumluluğunu verecek. Şimdilik Batu'nun çalışması kesilmez, aktif dallara yazılmaz. Bu belge kullanıcı adına mesaj göndermez ve yeni görev açmaz.

## 1. Yetki ve geçiş
- Şimdiki sahiplik: Batu B3 ve tek ana entegratör; Opus Medium B2; Antigravity Orchestrator Neon son hedefli düzeltmeler ve ayrı geliştirici test desteği. Sarı devri tamamlandı. Gemini V15 üretim teslimi bildirildi.
- Son teslimler, kaynak erişimi ve kesin SHA'lar doğrulandıktan sonra kullanıcı kısa birleşik mesajı gönderir. Opus ve Orchestrator devredilen alanlarda yazmayı bırakır. Bu mesaj kalan tüm geliştirme, entegrasyon, optimizasyon, geliştirici testi ve özel oynanabilir teslim sorumluluğunu Batu'ya veren açık yetki kaydıdır. P2-B/P4/P5 tekrarına, ara onaya ve dış koordinasyon döngüsüne gerek yok.
- Batu son geçerli kendi checkpoint'inden devam eder; paralel alt ajanlar kullanabilir. Mevcut bağlayıcı teknik şartlar, yetki sınırları ve gerçek ürün/ölçüm kararları korunur. Çözülemeyen zorunlu kapı başarı gösterilmez. Özel birleşik test adayında geliştirme sürdürülebilir; bağımsız kabul ve kamuya yayın ayrı kalır.
- Güncel ortak yönetim kaydı integration'dadır; devir sırasında bu commit'teki yedi yönetim/durum dosyası ve bu kayıt Batu'nun güncel dalına kaynak kodu değiştirmeden taşınır veya sabit SHA üzerinden bağlayıcı atıf yapılır. Eski dal kopyaları ve geçmiş devir şablonları geçişten sonra güncel yetki kaynağı değildir.

## 2. Son doğrulanan Git uçları (teslim SHA DEĞİL)
| Dal | SHA | Durum |
|---|---|---|
| team-b/batu-devam | 002df1592d110c5c4ccae55a7616823a2f80afc6 | Tur 5 devam kaydı, B3 açık |
| claude/opus-55-developer-prep-5qkdws | 61a62b70022f5642effb034f87d5c79bbf59513e | R29 Tur 4 artımlı koşucu düzeltmesi, nihai aday henüz doğrulanmadı |
| team-b/neon-o5-o6-o10 | a859c66961488a8e99669f6a1cea1635cedf1252 | Rev2 kanıtı, son ek görev bekleniyor |

Son teslimde bunları güncel kesin kaynak/kanıt SHA'larıyla değiştir; hareketli dalı körlemesine birleştirme. Özellikle combat.js, savas-kamera.js, en-content.js ortak değişikliklerini koru. Üretilmiş pk-* ve index çıktıları kaynak birleştirmesi yerine birleşik kaynaktan yeniden üretilir. Özgün 117 arşiv dosyası b1ef931 geçmişinde korunur; gereksiz yeniden commit/yayın yok. Ham kanıtlar, etkin girdi manifesti, checkpoint ve geri yükleme erişimi teslimin parçasıdır; .gitignore nedeniyle geçici loglar otomatik korunmaz.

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

## 4. Karar uzlaştırma kuyruğu (yeni ürün kararı yok)
- H1 snapshot resmi null (3/8/64), Ö2 resmi koşucu v1/v2, Sv65 mevcut [1,15;1,30] kapısı: yetkili karar veya izinli çözüm gerekli. Mevcut ölçüt ve tohum ayrımı değişmez.
- K-1/U-1 Ustalık iki zorunlu ret, K-2 Karaborsa, K-3 özgün ork kimliği, K-4 korumalı sahneler, K-5 adlar, K-6 Örs, K-7 Çark, K-8 Ahır, K-9 Meydan, K-10 EN terimleri, K-11 armalar, K-12/U-2 sohbet: Batu dalındaki V15_IHTIYAC_LISTESI.md §6 kaynak kayıt. Doğrulanmış önceki kullanıcı kararları yeni teslimde eşleştirilir; açık kararlar kendiliğinden verilmez. Ustalık ekranı kapsam dışı veya PASS gösterilmez. V15 ayrı adayları özgün varlıkların üzerine yetkisiz yazılmaz.
- B0/B1 kapalı; 108 ekranın her biri ≥85, hedef 90; tüm teknik kapılar ve ham kanıt disiplini geçerli. Önce oynanabilirlik, sonra optimizasyon. Bilinen açık kusurları tamamlanmış gösterme.

## 5. Gönderim önkoşulları
- [ ] Opus son teslimi ve yazma sahipliğinin sona ermesi.
- [ ] Orchestrator son teslimi ve yazma sahipliğinin sona ermesi.
- [ ] Dört kaynak ZIP için Batu'nun gerçek erişimi ve bütünlük kontrolü.
- [ ] Son SHA/kanıt/eksik listesi, güncel yönetim kayıtları ve önceki kararların uzlaştırılması.
- [ ] Kullanıcının mevcut Batu oturumuna tek son mesajı. Bu belge gönderildiğini iddia etmez.
