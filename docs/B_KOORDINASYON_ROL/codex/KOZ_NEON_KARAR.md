# Neon · B2-02 Köz mekanizma kararı

Durum **İNCELEME**. Kaynak ham kanıt `9f3b14e`, dondurulmuş NI-2(a)
koşucusu `0c24d83`. Eski kuralın dört ilerleme grubunda 519/21/68/91
ödül olayı var. İlk grubun iki Platin Sur yörüngesi toplamın 425'ini üretti.
Her grup aynı 64 oyuncu katmanını, 1.152 baskın gününü ve 73.728 savaşı içeriyor.

- **İç hassasiyet seçeneği.** Bir Köz = 1.024.000 tam sayı birim.
  Mevcut `kozp` binlik alanda kalır. Ek tam sayı kalanı eski kayıt için sıfır.
  Eski binlik pay, harcanmış Köz ve günlük hak aynen korunur. Yeni birikim
  aynı işlemde sonuçlandırılır. Kullanıcı arayüzü sözleşmesi için mevcut
  alanlara dokunmadan uyumlu test prototipi ölçülecek.
- **Ürün kuralı gerektiren deneme.** Yüksek katkıya yeniden hızlanan getiri
  uygulayan veya ödülü yeniden %50 ham hasara bağlayan eğriler, kullanıcıya
  açık “her ek katkının getirisi biraz daha azdır” ve rol adaleti
  sözleşmesini etkiler. Bunlar yalnız çevrimdışı karşılaştırma kapsamındadır.
  Üretim uygulaması öncesi Neon ürün kararı ve ilgili dosya ataması gerekir.
- Kampanya içi ödül bütçesini başka oyuncuların eski eşik başarılarına
  bağlayan seçenek de bireysel ödül sözleşmesini değiştirir ve ayrı karar
  ister. Üretim uygulaması yapılmadı.
- Depo bağlantısı mevcut `oyun-son/shared/modes.js` üzerinden yapılır.
  Bu dosya B2-02 sahiplik kaydında yer almıyor. Hassas birikim adayı
  geliştirici koşusunda kanıtlanırsa ortak bağlantı için açık Neon
  ataması/entegrasyonu gerekir.
