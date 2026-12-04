# B3 Dalga 1 · V5 teknik ölçüm

**REVIEW · Teknik eşikler açık.** Aday `2d74f60bc902307092f99d7dd5aee6c25af19ca6`, hazırlık tabanı `8cc953d4b9b1fed1841ff127f6fdbc8c99fe9eda`. İki halk × üç görünüm × iki dilde **96/96** akış kaydedildi. **71 geçti, 25 kaldı.** [Ham bağlamlar ve SHA-256](b3-dalga1-v5/) · [96 eşlenmiş sonuç](B3_DALGA1_V5_KARSILASTIRMA.json) · [Yayın paketi doğrulaması](b3-dalga1-v5-paket/).

- Gerçek savaş sonuçları **48/48** doğru. Ölçülen sonuç düğmelerinin en küçük kenarı **44 CSS piksel**. Örs işlemleri **12/12**, kuşanma kayıtları **12/12**, geri alma anahtarları **24/24**. Açılış müziğinin gerçek oynatma olayı **96/96**.
- 667×375 EN Çanta bilgi/eylem kutusu her iki halkta **97,01 CSS px²** kesişti. Canlı başarım şeridi üç Çanta başlığıyla kesişti. En büyük kesişim **1.432,86 CSS px²**. Dokuz Çanta dönüşünde şerit görünürken ölçüm alınamadı.
- Devam eylemi **12/12** sonraki savaşı açtı. Dokuz animasyon kaydında bazı karelerde düğme merkezi dokunma hedefini kaybetti. Bir Döküm ve bir Devam ölçümünde dokunma öncesi canlı şerit doğrulanamadı. Kaldı sonuçları ham kayıtta duruyor.

İlk adayın [45 kaydı](b3-dalga1-checkpoint/) korundu. V5'te dokunma gönderimi hedef durgunluğunu izliyor. Farkın kaynak karması eşleme kaydında yer alıyor. V5 için çalışan süreç kalmadı. Bağımsız görsel puan ve çekirdek kabulü açık.

Neon, bu koşu tamamlanırken Çanta ve şerit üzerinde değişiklik içeren `8efdbe1f4715d71a0cdba2ceaa3b906a0e407f72` adayını yayımladı. Buradaki sonuçlar mühürlü V5 kaynağı içindir. Yeni adayın etkilenen akışları ayrı doğrulama gerektirir.

[Doğrulanmış son V5 kayıt noktası](b3-dalga1-v5-checkpoint/).

```bash
bash test/tarayici/b3/devam.sh
```
