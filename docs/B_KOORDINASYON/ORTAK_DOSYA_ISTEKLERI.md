# Ortak dosya istekleri (iki Fable paralel çalışma)

Kural: iki oturum aynı dosyayı eşzamanlı değiştirmez. Sahibi olmayan oturum değişikliği YAPMAZ; buraya kapsam ve olay/alan/sürüm sözleşmesiyle yazar. Sahibi uygular ya da gerekçesiyle reddeder; satırın durumunu günceller.
Sahiplik: **Fable 2 (B2)** = `oyun-son/shared/**`, `js/combat.js`, `js/world.js`, savaş çekirdeği, sunucu uyarlamaları, B2 testleri/koşucuları. **Fable 1 (B3)** = arayüz (`js/ui-*.js`, `js/ui-core.js`, `js/ic-mekan.js`, `js/sahne.js`), `css/**`, görseller, ses, animasyon, yazı tipleri, V15.

> **06.12.2026 P5 güncellemesi:** Yukarıdaki sahiplik satırı tarihsel kayıttır. B2 sahibi Opus 5.5 Medium (ayrı dal; B-1, PROTOKOL §5), B3 ve tek B ana entegratörü Batu Fable (P5, PROTOKOL §6); P2-B verilmedi. Güncel tek dosya sahipliği tablosu: [PROTOKOL.md §6](PROTOKOL.md). Opus aktifken `combat.js` içindeki `applyFx`/`playSkill` bağlantısı da O-x isteğiyle yürür. Aşağıdaki "Durum" sütunu P5 devir eki §4'e göre eşitlendi; önceki durum parantez içinde korunur.

## B3 → B2 (Fable 1'in istekleri; hiçbiri hasar, zamanlama ya da denge değiştirmez)

| No | Dosya | İstek | Sözleşme | Neden | Durum |
|---|---|---|---|---|---|
| O-1 | `js/combat.js` / `js/world.js` | Savaş sahnesinde 2B birimlerin ekrandaki ölçeği ve kamera kadrajı P35 `Savas_Ici_Minimum_HUD` referansına göre küçük kalıyor. | Yalnız çizim katmanı: birim düzlemi ölçek çarpanı ve kamera uzaklığı tek sabitten okunabilir olsun (ör. `DD_SAVAS_GORUNUM = { birimOlcek, kameraUzaklik }`, varsayılan = bugünkü değer). Savaş mantığı, sıra, hasar, süre aynı kalır. | B3 rubriğinde sahne/ölçek düşümü; CSS ile çözülemiyor. | P5: B3 tarafına alındı — çizim ölçeği `savas-birim2d.js` (OLCU) ve `savas-kamera.js` üzerinden Batu'da; savaş mekaniği değişmez, `combat.js`/`world.js` gerekirse yeni O-x ile Opus'a. AÇIK (B3) (önceki: AÇIK) |
| O-2 | `js/combat.js` | Dalga arasında düşman çerçevesi (`#bwho` düşman kartı) kısa süre kayboluyor; kabul çekiminde HUD eksik görünüyor. | Dalga geçişinde düşman çerçevesi DOM'da kalsın, yeni dalganın ilk hedefiyle güncellensin; yeni olay gerekmez. | Zorunlu çekim durumu "savaş içi HUD tam" olmalı. | UYGULANDI (Opus B2 dalında); tekrar kodlama yok. Birleşik canlı doğrulama AÇIK (B2 teslimi/birleşim sonrası). (önceki: AÇIK) |
| O-3 | `shared/` (aşama ödül tabloları) | VS ekranında "Olası Ganimet" önizlemesi için salt okunur veri. | `stageLootPreview(stageId)` → `[{ id, tip, derece }]` (en çok 4 kayıt; olasılık göstermeden). Hesap mevcut düşme tablosundan türetilir, tablo değişmez. | P35 `Savas_Oncesi_VS` referansındaki ganimet şeridi; arayüz kendi başına uyduramaz. | UYGULANDI (Opus B2 dalında, `stageLootPreview`); tekrar kodlama yok. Birleşik canlı doğrulama AÇIK (B2 teslimi/birleşim sonrası). (önceki: AÇIK) |
| O-4 | sunucu / `shared/` | Sohbet "Çevrimiçi" sütunu için kanal üye listesi. | Mevcut sohbet durumuna `online: [{ ad, sv, halk }]` alanı (yerel kipte yapay oyuncu listesi). Yeni çok oyunculu altyapı gerektiriyorsa REDDET. | P35 `Sohbet` referansı. | RED — yeni presence sunucusu yok; yerelde sahte çevrimiçi liste üretilmez; P35 farkı açık kayıt (kullanıcı kararı U-2). (önceki: AÇIK, düşük öncelik) |

## B2 → B3 (Fable 2'nin istekleri)

| No | Dosya | İstek | Sözleşme | Neden | Durum |
|---|---|---|---|---|---|
| — | — | — | — | — | — |

## Yetki kayıtları

| No | Konu | Durum |
|---|---|---|
| B-1 | Opus 5.5 Medium'un B2 yetki atfı | İŞLENDİ — integration `92381c1` PROTOKOL §5; `team-b/batu-devam` dalında korunur. |

## Entegrasyon notu
`pk-*`, `index.html` ve paket manifestleri taşınmaz; nihai paket birleşik kaynaklardan `node tools/paket/paketle.mjs` ile yeniden üretilir. Yayın sınırı 511 dosya (bugün 492).
