# B3 Dalga 1 uygulama ve test başlangıcı
Yetki: 4 Aralık 2026 kullanıcı kararı; bu iş B2’den bağımsızdır. V4.2 etkin ortak protokolü `team-b/integration` üzerinden oku. Dal: `team-b/b3-dalga1`; hazırlık tabanı `8cc953d`. `docs/B_KOORDINASYON_ROL/neon/B3_CEKIRDEK_TASARIM_SPEC.md` ve `B3_DALGA_PLANI.csv` uygulanır.

## Neon: uygulama
Çanta P35-009/010, Örs P35-019/020, gerçek savaş sonucu P35-089/090. Mevcut onaylı 108 referans / 86 varlıktan bu altı ekrana bağlı girdileri kullan. Faction `sancak` / `ocak` kimliklerini ve Çanta/Örs/sonuç davranışını koru. Çekirdek kabulünden önce Dalga 2 yok. Gemini ancak bu altı ekranın gerçek teknik varlık eksiği doğrulanırsa.

## Codex: teknik test ve otomasyon
B2 koşucularına, `team-b/codex-economy` dalına, oyun kaynaklarına veya ortak koordinasyon dosyalarına yazma. Kendi B3 test dalında, ilk Dalga 1 UI adayını beklemeden ayrı Playwright testlerini/kanıt şemasını B1 uyumlu taban üzerinde hazırla. Neon aday verince test et ve taban/aday farkını raporla. Ayrı test alanı önerisi: `test/b3/`; Neon'un tek-sahip kaydına uy. Başarısızlığı veya eksik durumu işaretle; statik görüntüyü, test fikstürünü veya mockup'ı canlı kabul kanıtı sayma.

- İki halk × üç viewport (880×406, 667×375 ve B1 412×915) × TR/EN = 12 bağlam. Her bağlamda üç ekran zinciri (36 temel ekran/bağlam); gerçek zafer, gerçek yenilgi, başarım/bildirim animasyonu ve diğer zorunlu durumlar ayrı kanıt. Sonuç üretmek için ekran DOM'u/ödül sonucu elle enjekte edilmez.
- Çanta: gerçek dokunmayla aç/kapat/seç/kuşan; stat, karşılaştırma ve gereksinim eylemlerle veya bildirimle örtüşmesin. Örs: önizleme/yükseltme akışı, başarı oranı/maliyet/risk görünür kalsın. Savaş: Devam ve Savaş dökümü animasyon boyunca çalışsın; ganimet ve sonuç durumu doğru olsun. 44×44 CSS piksel zorunlu hedefler, sıfır kritik kırpılma/çakışma, karma dil ve kırık görsel yok; geri alma anahtarı ve açılış müziği korunur. Fiziksel cihaz testi yok; Chromium emülasyonunu bu adla kaydet.
- Ekran kimliği, dil, boyut, gerçek durum, aday SHA, giriş/varlık karması, PNG/trace/DOM ölçümü, komut, ortam ve SHA-256 manifesti. Asgari 90, hedef 95 her ekran için; teknik geçişi görsel puan diye raporlama. İşleyişteki geri döndürülebilir engelleri gider; kullanıcı giriş noktasından test et, doğrulayamadığını yaz.

Önizleme ve ham kanıt yayımlanınca bağımsız görsel kontrol; bu kayıt tek başına geliştirme sonucu veya kabul değildir. B2 bağımsız kabulünden önce integration birleşimi yasak.
