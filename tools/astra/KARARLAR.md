# Korant V51 grafik uygulama kararları

14 Aralık 2026 tarihli kullanıcı kararları önceki tasarım görsellerindeki çelişen öğelerin önündedir.

- Yerel kayıtla devam edilir. Giriş, şifre ve hesap açma ekranları gösterilmez. Çevrimiçi işlevler ertelendi. Sunucu ve eski kayıtlar korunur.
- Türkçe tasarla ve test et. Mevcut dil desteğini koru. VS hazırlığı, savaş sahnesi, savaş HUD’u, animasyonlar ve efektlerde yüzde 70 onaylı tasarım ve yüzde 30 özgün tasarım payı hedefle. Diğer alanlarda hedef yüzde 85 ve yüzde 15. Özgün katkıyı SSIM farkından hesaplama. Önceki turdan kabul taşıma.
- Karakter oluşturmada her iki halk, tüm sınıflar ve cinsiyetler için yüz seçimi kaldırıldı. Yüz galerisi, yüz tipi ve ileri/geri yüz okları geri getirilmez. Yeni karakterde mevcut oyunun sınıfa, halka ve cinsiyete göre belirlediği varsayılan yüz kullanılır. Saç, sakal ve renkler kullanılabilir. Önceden kaydedilmiş görünüşlere ve diğer ekranlardaki portrelere dokunulmaz.
- Dört savaşçı için B tam boy ve B sınıf portreleri geçerlidir. 05 ve R004 üzerindeki eski savaşçılara dönülmez. Ekran farkları ölçümden maskelenmez.
- Her ekran aynı durumdaki gerçek referansla yan yana incelenir. Her HUD bileşeni ayrı değerlendirilir. Maskesiz SSIM, görsel kalite ve görünür REV04 hedefleri savaşta 0,70, 70/100 ve yüzde 70, diğer ekranlarda 0,85, 85/100 ve yüzde 85. Başkentteki savaş düğmesi başkent kapsamındadır.
- Tüm nicel ölçütlerde yüzde ve puanlar için en çok 2 puan, SSIM için 0,02, diğer ölçüler için hedefin en çok yüzde 2’si kadar sapma kabul edilir. Ham ölçümü koru ve toleransla geçenleri ayır. İşlev kusuru, eksik kanıt veya tolerans dışı ölçüm varsa kabul açık kalır.
- Grafik değişiklikleri yalnız `team-b/batu-devam` dalındaki `oyun-son/` ürününe kaydedilir. ZIP ve başka bir geliştiriciye aktarım iptal edildi. Oyun kuralları, kayıtlar ve diğer dallar korunur. Son uzak sürüm temiz kopyada sınanır.
