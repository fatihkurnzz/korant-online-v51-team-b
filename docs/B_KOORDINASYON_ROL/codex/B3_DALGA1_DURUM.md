# Codex · B3 Dalga 1

**RUNNING · Chromium taban/aday karşılaştırması.**
Dot başlangıç kaydı `eec4c9377f079f1deac18bf1021dc0c0fed30d53`.
Neon hazırlık tabanı `8cc953d4b9b1fed1841ff127f6fdbc8c99fe9eda`.
Ölçüm dalı `team-b/b3-test`, taban koşucu sürümü `1386710205502c1d43bac8da9834007d73a3d1e2`.
Neon'un ilk uygulama adayı `3f943b735f71eb454501f3ca4470adc5fbabff3e`.
Ayrı test paketinin tazelik denetimi geçti. [Paket kanıtı ve girdi karmaları](b3-dalga1-aday-paket/).

P35-009/010 Çanta, P35-019/020 Örs, P35-089/090 savaş sonucunun 36 temel
ölçümüne ek olarak 12 gerçek yenilgi, 12 canlı Devam dokunuşu, 12 canlı
Çanta bildirimi ve her iki geri alma yöntemi için 24 akış var. Teknik
koşucu ölçüm, ham kanıt ve kayıt noktalarını saklar. [Komut ve ölçütler](../../../test/tarayici/b3/README.md).

## İlk taban bulguları

- 667×375 savaş sonucunda Devam ve Savaş dökümü 34 CSS piksel yüksekliğe
  kadar düşüyor. 44×44 gereksinimi korunuyor. Ham tap izi ve ölçümler
  bağlam arşivinde.
- Sancak 667×375 EN Çanta bilgi metni eylem alanına taşıyor. İngilizce
  zafer sonucu seviye metninde “nitelik puanı” görünüyor.
- Her iki P35 geri alma yöntemi de denendi. `sahne.js:69` ayarları okuyor.
  Paketli girişte `v51-neon-ui-hooks.js:37` sınıfı koşulsuz ekliyor.
  [Taban kaynak satırı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/8cc953d4b9b1fed1841ff127f6fdbc8c99fe9eda/oyun-son/js/v51-neon-ui-hooks.js#L36-L38).
- Tamamlanan bağlamlar [taban kanıt dizininde](b3-dalga1-taban/).
  Yayınlanan ara özet, eksik bağlamları açıkça listeliyor.

## İlk aday karşılaştırması

- Sancak 667×375 EN Çanta eşya bilgisi/eylem kutusu kesişimi tabanda
  1.272,66 ve adayda 2.418,05 CSS px². Aynı adayın TR ölçümünde de
  254,53 CSS px² bulundu. Bu değerler kutu geometrisinden gelir.
- Çanta ve Örs ilk canlı aday kayıtlarında yeni köşe, rozet ve Örs
  varlıkları ağda görüldü. Yeni ana pencere çerçevelerinin kullanımı
  şüpheli. `p35-kit.css:99` atamasına karşı `v32-p2340.css:24`
  `border-image` değerini `!important` ile tanımlıyor. Kullanılan varlık
  sürümleri tam matrisin ağ kayıtlarından sayılacak.

## RESUME

Taban ve adayda aynı 12 bağlam doğrulanmış ekran kayıtlarından devam ediyor.
Adayın üretim girişini çalıştıran test paketi temiz kaynak adayından geçici
dizinde üretildi. Oyun kaynakları ve koordinasyon dosyaları Neon dalında kalır.
İki ölçüm tamamlanınca `karsilastir.py` ile aynı ekran/dil/ölçü/durum
kayıtlarını eşleştir.
Görsel puanlama bağımsız denetimde, ortak rubrikle yapılır. Asgari 90 ve
hedef 95 korunur. B2 bağımsız kabulünden önce B3 integration birleşimi
yapılmaz. Dalga 2 açık değildir.

Testler kullanılabilir. Şimdi ölçüm süreci dışında uyandırılacak oturum yok.
