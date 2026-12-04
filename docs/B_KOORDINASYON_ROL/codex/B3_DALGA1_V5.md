# B3 Dalga 1 · V5 teknik ölçüm

Aday `2d74f60bc902307092f99d7dd5aee6c25af19ca6`, onaylı hazırlık tabanı `8cc953d4b9b1fed1841ff127f6fdbc8c99fe9eda`. İlk adayın 45 kaydı kendi [checkpoint arşivinde](b3-dalga1-checkpoint/) korunuyor. V5 farklı kaynak ve yayın karmalarıyla ölçülüyor. [Yerel yayın paketi doğrulaması](b3-dalga1-v5-paket/).

İki halk × üç ekran ölçüsü × iki dilde 96 akış. Duraklama halinde aynı aday ve yayın kimliğiyle tek devam komutu:

```bash
bash test/tarayici/b3/devam.sh
```

## İlk gözlemler

Sancak 880×406 TR/EN Çanta, Örs, gerçek zafer ve gerçek yenilgi akışları
geçti. İki geri alma anahtarı da bu bağlamlarda çalıştı. 667×375 EN Çanta
bilgi/eylem kutusu kesişimi ilk adayda 2.418,05 CSS px², V5'te 97,01
CSS px². 880×406 EN'de zaferden Çanta'ya dönüldüğünde başarım şeridi
başlık kutusuyla 1.027,38 CSS px² kesişti. Bu değerler canlı DOM'dan
alındı. [Ham bağlamlar](b3-dalga1-v5/) · [Eşlenmiş ölçümler](B3_DALGA1_V5_KARSILASTIRMA.json).

Koşucu V5'te hedef durgunluğu izleyerek gerçek dokunma gönderir. Taban
eşlemesinde bu girdi farkı açıkça kayıtlıdır. Aynı ekran ve durum için
gözlenmeyen bir kontrol giderilmiş sayılmaz. [Kayıt noktaları](b3-dalga1-v5-checkpoint/).
