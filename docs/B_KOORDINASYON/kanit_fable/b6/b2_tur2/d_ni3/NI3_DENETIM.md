# NI-3 — Rehber/Ansiklopedi içerik denetimi (yalnız okuma, düzeltme YOK)

- Depo: `team-b/batu-devam`, HEAD `b5c45d71bebe4aeaff382ff91bee2755c787d060`. 2026-12-07.
- Kapsam: Köz (Tav Közü), Örs, Dünya Baskını günlük hakkı (3) ve premium oranları. Okunan dosyalar: `oyun-son/js/ui-rehber.js`, `js/ui-baskin.js`, `js/ui-esya.js`, `js/ui-town.js`, `js/ui-kalicilik.js`, `js/ui-battle.js`, `js/i18n/en-ui.js`, `js/i18n/en-content.js`, `shared/{items,baskin,katki,content,clan,drops,modes,rules,game}.js`.
- Yöntem: elle yazılmış metin ile kural kaynağını (sabitler ve sunucu kodu) karşılaştırma. `js/**` başka ajanın alanında olduğu için hiçbir dosya değiştirilmedi. Bu liste, düzeltmeyi yapacak ajan için hazırlandı.

## Kural kaynağı (doğru değerler)

| Kural | Kaynak | Değer |
|---|---|---|
| Örs başarı | `shared/items.js:395` UP_CHANCE | 1,1,1,0,9,0,85,0,6,0,45,0,35,0,25,0,15 |
| Ayrı kırılma | `shared/items.js:396` UP_BREAK | hepsi 0; `upOdds` brk her zaman 0 (`items.js:411-417`) |
| Güvenli sınır | `items.js:394` SAFE_PLUS | 5. +5 ve altında başarısızlıkta eşya aynı kalır, +6 ve üstünde tek kademe düşer. |
| Muska | `game.js:199` | +5 ve altında `charm-useless` hatası verir; +6 ve üstünde düşüşü önler. |
| Köz | `items.js:399` EMBER_MULT | ×1,2. Köz zorunlu değil (Közsüz Örs mümkün). |
| Köz kaynakları | Dört kaynak | Baskın katkı payı (`katki.js`, her 1,00 = 1 Köz); baskın baraj ödülü 2+5 (`baskin.js:24,26`); Akın ≥500 puan +1 (`rules.js:13`, `modes.js:647`); nadir drop e 0,002 / c 0,03 / b 0,05 (`drops.js:54`). |
| Baskın hakkı | `baskin.js:16` | `tries: 3` |
| Premium | `content.js:218-223` | XP/akçe/drop: Bronz %10/10/5, Gümüş %27/20/10, Platin %47/30/20. Yalnız Bronz `yakut:true`. |
| Köz katkı tavanları | `katki.js` KATKI.cap | H/A/M 0,1, C 0,05, destek toplamı 0,15 (boss canı oranı). Hasar (D) tavansız. Ödeme fonksiyonu asimptotik. |

## Çelişkiler ve eksikler

Sınıf açıklaması:
- **Ç** = metin kuralla çelişiyor.
- **E** = metin eksik ya da yanıltıcı ölçüde genel.
- **Ö** = ölü/kalıntı metin.

| # | Dosya:satır | Sınıf | Metin | Kural / sorun |
|---|---|---|---|---|
| 1 | `js/ui-baskin.js:58` (KOZ_KURAL) ve `js/i18n/en-ui.js:604` (EN karşılığı) | Ç | "Her ek katkının getirisi biraz daha azdır (sert tavan yok)." | Ödeme eğrisinin sert tavanı yok; bu kısım doğru. Ancak şifa/kalkan/önlenen/kontrol bileşenlerinin sert tavanı var (`katki.js` KATKI.cap: H/A/M 0,1, C 0,05, toplam destek 0,15). Metin bütün katkılar için "sert tavan yok" izlenimi veriyor; destek yolu oyuncusu için yanıltıcı. |
| 2 | `js/ui-rehber.js:227-228` (Dünya Baskını satırı ve bölümü) | E | Baskın: hak 3 (doğru), baraj ve posta ödülü anlatılıyor. | Savaş başı Köz katkı payı (Köz'ün ana kaynağı) Rehber'de hiç geçmiyor. Baraj ödüllerinin Tav Közü içerdiği (1. kademe 2, 3. kademe 5) de yazmıyor. KOZ_KURAL yalnız baskın ekranında görünüyor. |
| 3 | `js/ui-rehber.js:130` | E | "Tav Közü başarı şansını ×1.2 yapar." | Çarpan doğru. Köz'ün nereden geldiği (baskın katkı payı, baraj, Akın ≥500, nadir drop) Örs bölümünde yok. Köz'ün zorunlu olmadığı (Közsüz Örs) açıkça yazmıyor. Ondalık `1.2` ve `1.05` noktayla basılıyor; `ui-esya.js:71` aynı değeri `1,2` gösteriyor. |
| 4 | `js/ui-kalicilik.js:202` (Akın etkinlik kartı) | E | "şan ve taş verir. Günde 3 hak." | Hak 3 doğru (`modes.js:636`). Ancak ≥500 puanda +1 Tav Közü (`rules.js:13` emberAt, `modes.js:647`) yazmıyor. `ui-battle.js:250` Akın kuralları da yalnız `stoneAt` eşiğini sayıyor; emberAt yok. |
| 5 | `js/ui-rehber.js:127` | E | "en çok +${MAX_PLUS}" (+10) | KO takılarında Örs tavanı `SPECIAL.maxP` (`items.js:387`, +2). Rehber genel +10 diyor ve istisnayı anmıyor. |
| 6 | `js/ui-rehber.js:128` | Ö (şu an zararsız) | `UP_BREAK[p] ? "%X kırılır (+5'e döner)" : ''` | UP_BREAK hep 0 olduğundan basılmıyor. Ama metin dalı, aynı bölümdeki "ayrı kırılma yoktur" kuralıyla (`:129`) çelişen eski kuralı taşıyor. UP_BREAK sıfırdan farklı bir değere dönerse Rehber kendi içinde çelişir. |
| 7 | `js/ui-esya.js:36`, `:39`, `:114`; `js/ui-erisim.js:57` (`anvil.break`) | Ö | "Kırılma! Eşya +X seviyesinden +5 döndü." | Sunucu `break` sonucu üretmiyor (`upOdds` brk=0, `game.js` bu sonucu yazmıyor). Kalıntı metin; oyuncuya görünmüyor. |
| 8 | `shared/clan.js:73` (klan sandığı Muska açıklaması) | E | "Örste seviye kaybını önler" | +6 ve üstü koşulu yok. `content.js:182,190` ve Rehber `:130` "+6 ve üstünde" diyor. +5 ve altında Muska reddediliyor (`game.js:199`). |
| 9 | `js/ui-town.js:74` | E | Muska "Boss'lardan, Kervan'dan ve klan sandığından gelir." | Karaborsa (`karaborsa.js:18`), haftalık tümü-bitti ödülü (`meta.js:27`) ve çark (`content.js:209`) eksik. Küçük. |
| 10 | `shared/items.js:386` (kod yorumu, oyuncuya görünmez) | Ö | "KO takıları +3 (SPECIAL maxP)" | Aynı dosyanın `:390` satırı tavanın +3'ten +2'ye indirildiğini söylüyor. Yorum eskimiş. |

## Çelişki bulunmayanlar (doğrulandı)

- Baskın hakkı 3 metinde canlı okunuyor (`BASKIN.tries`):
  - `ui-rehber.js:227`
  - `ui-baskin.js:41`
  - `shared/baskin.js:76`

  Elle yazılmış "3" yok, çelişki yok.
- Premium tablosu (`ui-rehber.js:243`) `PREMIUM`dan canlı okunuyor. Node ile basılan değerler kaynakla eşit (Bronz 10/10/5, Gümüş 27/20/10, Platin 47/30/20). Kayan nokta bozulması yok.
- "Bronz Yakutla alınır; Gümüş ve Platin yalnızca gerçek parayla" (`:244`, EN `en-ui.js:4205`) `yakut` alanıyla tutarlı.
- Örs kuralları kodla ve `test/birim/b2_ekonomi_koruma.mjs` ile tutarlı (`ui-rehber.js:128-130`, EN `en-ui.js:4104-4105`, `ui-esya.js:70,77`):
  - +5 ve altında başarısızlık eşyayı değiştirmez.
  - +6 ve üstünde tek kademe düşer.
  - Muska +6 ve üstünde işe yarar.
  - Eşya yok olmaz.
- Sis kuralı (×1,05, en çok +3 puan) `FOG_UP` ile eşit.
- `en-content.js` içinde Köz/Örs/premium kuralı taşıyan metin yok; yalnız ad çevirileri ve "Tav Közü yok." hata metni var.

## Öneri (uygulanmadı)

- 1–4 ürün metni düzeltmesi olarak UI ajanına (js/** sahibi) iletilmeli. Değişecek dosyalar `ui-baskin.js`, `ui-rehber.js`, `ui-kalicilik.js`, `ui-battle.js` ve `en-ui.js` karşılıkları.
- 8 `shared/clan.js` içinde; Opus dosyası değil, ama ürün verisi. Bu turda değiştirilmedi.
- 6, 7, 10 temizlik.
