# Korant V51 grafik uygulama kararları

14 Aralık 2026 tarihli kullanıcı kararları önceki tasarım görsellerindeki çelişen öğelerin önündedir.

- Yerel kayıtla devam edilir. Giriş, şifre ve hesap açma ekranları gösterilmez. Çevrimiçi işlevler ertelendi. Sunucu ve eski kayıtlar korunur.
- Her parçada yüzde 85 onaylı tasarım ve yüzde 15 özgün katkı hedeflenir. Özgün katkıyı SSIM farkından hesaplama. Önceki turdan kabul taşıma.
- Karakter oluşturmada her iki halk, tüm sınıflar ve cinsiyetler için yüz seçimi kaldırıldı. Yüz galerisi, yüz tipi ve ileri/geri yüz okları geri getirilmez. Yeni karakterde mevcut oyunun sınıfa, halka ve cinsiyete göre belirlediği varsayılan yüz kullanılır. Saç, sakal ve renkler kullanılabilir. Önceden kaydedilmiş görünüşlere ve diğer ekranlardaki portrelere dokunulmaz.
- Dört savaşçı için B tam boy ve B sınıf portreleri geçerlidir. 05 ve R004 üzerindeki eski savaşçılara dönülmez. Ekran farkları ölçümden maskelenmez.
- Her ekran aynı durumdaki gerçek referansla yan yana incelenir. Gerekirse arayüz yeniden kurulur. Kusur, eksik kanıt, 0,85 altında maskesiz SSIM, 85/100 altında görsel puan veya yüzde 85 altında görünür REV04 katkısı varsa kabul açık kalır. HUD bileşenleri ayrı değerlendirilir.
- Grafik değişiklikleri yalnız `team-b/batu-devam` dalındaki `oyun-son/` ürününe kaydedilir. ZIP ve başka bir geliştiriciye aktarım iptal edildi. Oyun kuralları, kayıtlar ve diğer dallar korunur. Son uzak sürüm temiz kopyada sınanır.
