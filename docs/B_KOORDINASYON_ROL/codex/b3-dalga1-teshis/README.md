# Dalga 1 ek tarayıcı teşhisi

Ana matrisin başarısız veya eksik ham kayıtları korunur. Bu arşiv, yoğun
Chromium çalıştırmasında aşama dokunuşu ve başarım şeridi zamanlaması
yüzünden eksik kalan adımlara odaklanır. Arşivde üç yöntem, komutlar,
kaynak yamaları ve değiştirilmemiş sonuçlar vardır. Her alt koşunun kendi
SHA-256 dosyası bulunur. Arşiv kökündeki `SHA256SUMS.tgz` iç manifesttir.

- `action-evidence` ve `timing-evidence` hazırlık tabanı `8cc953d` üzerinde.
  Erken tetiklenen zamanlama ölçümünde Sancak 880×406 TR Devam dokunuşu
  gerçek başarım şeridi sırasında doğrulandı. Aynı çalıştırmanın geometri
  örneği eksik kaldı. Diğer zamanlama başarısızlıkları ham dosyalardadır.
- `retry-smoke` Neon `3f943b7` adayının gerçek giriş paketini kullanır.
  Sancak 667×375 EN zafer ve yenilgi, fiziki dokunuşları bekleyen koşucuyla
  gerçek savaşta görüldü. Sonuç eylemleri 34 CSS piksel ve İngilizce zafer
  ekranındaki “nitelik puanı” metni yeniden üretildi. Zaferin başarım
  şeridi bu tekrarda doğrulanamadı.
