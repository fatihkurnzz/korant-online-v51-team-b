# Ortak dosya istekleri (iki Fable paralel çalışma)

Kural: iki oturum aynı dosyayı eşzamanlı değiştirmez. Sahibi olmayan oturum değişikliği YAPMAZ; buraya kapsam ve olay/alan/sürüm sözleşmesiyle yazar. Sahibi uygular ya da gerekçesiyle reddeder; satırın durumunu günceller.
Sahiplik: **Fable 2 (B2)** = `oyun-son/shared/**`, `js/combat.js`, `js/world.js`, savaş çekirdeği, sunucu uyarlamaları, B2 testleri/koşucuları. **Fable 1 (B3)** = arayüz (`js/ui-*.js`, `js/ui-core.js`, `js/ic-mekan.js`, `js/sahne.js`), `css/**`, görseller, ses, animasyon, yazı tipleri, V15.

## B3 → B2 (Fable 1'in istekleri; hiçbiri hasar, zamanlama ya da denge değiştirmez)

| No | Dosya | İstek | Sözleşme | Neden | Durum |
|---|---|---|---|---|---|
| O-1 | `js/combat.js` / `js/world.js` | Savaş sahnesinde 2B birimlerin ekrandaki ölçeği ve kamera kadrajı P35 `Savas_Ici_Minimum_HUD` referansına göre küçük kalıyor. | Yalnız çizim katmanı: birim düzlemi ölçek çarpanı ve kamera uzaklığı tek sabitten okunabilir olsun (ör. `DD_SAVAS_GORUNUM = { birimOlcek, kameraUzaklik }`, varsayılan = bugünkü değer). Savaş mantığı, sıra, hasar, süre aynı kalır. | B3 rubriğinde sahne/ölçek düşümü; CSS ile çözülemiyor. | AÇIK |
| O-2 | `js/combat.js` | Dalga arasında düşman çerçevesi (`#bwho` düşman kartı) kısa süre kayboluyor; kabul çekiminde HUD eksik görünüyor. | Dalga geçişinde düşman çerçevesi DOM'da kalsın, yeni dalganın ilk hedefiyle güncellensin; yeni olay gerekmez. | Zorunlu çekim durumu "savaş içi HUD tam" olmalı. | AÇIK |
| O-3 | `shared/` (aşama ödül tabloları) | VS ekranında "Olası Ganimet" önizlemesi için salt okunur veri. | `stageLootPreview(stageId)` → `[{ id, tip, derece }]` (en çok 4 kayıt; olasılık göstermeden). Hesap mevcut düşme tablosundan türetilir, tablo değişmez. | P35 `Savas_Oncesi_VS` referansındaki ganimet şeridi; arayüz kendi başına uyduramaz. | AÇIK |
| O-4 | sunucu / `shared/` | Sohbet "Çevrimiçi" sütunu için kanal üye listesi. | Mevcut sohbet durumuna `online: [{ ad, sv, halk }]` alanı (yerel kipte yapay oyuncu listesi). Yeni çok oyunculu altyapı gerektiriyorsa REDDET. | P35 `Sohbet` referansı. | AÇIK (düşük öncelik) |

## B2 → B3 (Fable 2'nin istekleri)

| No | Dosya | İstek | Sözleşme | Neden | Durum |
|---|---|---|---|---|---|
| — | — | — | — | — | — |

## Entegrasyon notu
`pk-*`, `index.html` ve paket manifestleri taşınmaz; nihai paket birleşik kaynaklardan `node tools/paket/paketle.mjs` ile yeniden üretilir. Yayın sınırı 511 dosya (bugün 492).
