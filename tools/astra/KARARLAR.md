# Korant V51 grafik uygulama kararları

Güncel kullanıcı kararları, önceki görsellerdeki çelişen öğelerin önündedir.

- 16.12.2026 • Ana oyunun yayın dosyası sayısı serbesttir. Dosya kotası için varlık silme, kalite düşürme veya paket birleştirme. Özel Yapıt uyarlamasını Fable ayrı yürütür.
- Yerel kayıtla devam edilir. Giriş, şifre ve hesap açma ekranları gösterilmez. Çevrimiçi işlevler ertelendi. Sunucu ve eski kayıtlar korunur.
- Türkçe tasarla ve test et. Mevcut dil desteğini koru. Tüm ekranlarda %63 referans ve %37 tasarım özgürlüğü geçerlidir. İyi çalışan parçaları koru. Değişiklikleri okunabilirlik, dokunma rahatlığı, sahneyle uyum ve ortak menü diline göre seç. Özgün katkıyı SSIM farkından hesaplama.
- Karakter oluşturmada her iki halk, tüm sınıflar ve cinsiyetler için yüz seçimi kaldırıldı. Yüz galerisi, yüz tipi ve ileri/geri yüz okları geri getirilmez. Yeni karakterde mevcut oyunun sınıfa, halka ve cinsiyete göre belirlediği varsayılan yüz kullanılır. Saç, sakal ve renkler kullanılabilir. Önceden kaydedilmiş görünüşlere ve diğer ekranlardaki portrelere dokunulmaz.
- Dört savaşçı için B tam boy ve B sınıf portreleri geçerlidir. 05 ve R004 üzerindeki eski savaşçılara dönülmez. Ekran farkları ölçümden maskelenmez.
- Açılır pencerelerde canlı sahneyi karartma veya değiştirme. Sol üstte plakasız altın başlık, sağ üstte ortak X kullan. Boşluğa dokunma ve X güvenli kapatır. Girilen mekânlar ayrı sahnelerdir.
- Görsel kalite tabanı 80/100. Yerleşim 25, sahne 15, malzeme 15, tipografi 10, halk kimliği 5, premium hissi 15 ve oyun genelinde tutarlılık 15 puan. Sırıtan katmanları, taşmaları ve işlev hatalarını gider.
- Aynı durumdaki referansla yan yana incele. Karşılaştırılabilir ekranlarda ve HUD bileşenlerinde maskesiz SSIM hedefi 0,63. Görünür REV04 hedefi %63. Doğrulanmış Gemini teslimleri REV04 kaynağıdır. NB3 için tek kayıt [kaynak kararları](../rev04/esleme/nb3-karar.json). Yalnız ekranda görünen katkıyı say. Paket adedi veya arşiv varlığı tek başına kanıt sayılmaz.
- Tolerans SSIM için 0,03, kalite ve REV04 için 3 puandır. Ham geçişi, toleransla geçişi ve farklı canlı durumlara dayanan ayrı kabulü ayır. Kaynak, paket, durum, boyut ve referans değişmediyse geçerli kanıtı kullan. Oyuncu akışını geliştirici kısayollarından ayrı doğrula.
- Grafik değişiklikleri yalnız `team-b/batu-devam` dalındaki `oyun-son/` ürününe kaydedilir. ZIP ve başka bir geliştiriciye aktarım iptal edildi. Oyun kuralları, kayıtlar ve diğer dallar korunur. Son uzak sürüm temiz kopyada sınanır.
