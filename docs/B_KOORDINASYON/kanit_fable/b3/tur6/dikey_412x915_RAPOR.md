# B3 — Dikey 412×915 denetimi ve düzeltmesi (dal team-b/batu-devam, taban HEAD 8e54eeb)

Çalışma dizini: `/tmp/claude-0/s/353143847047/scratchpad/b3/dikey6/`

## 1. Tasarlanan dikey davranış (kod + ölçümle doğrulandı)
- `oyun-son/js/orient.js` + `css/temel.css:485-490` ("v10-yon"): dokunmatik (`pointer: coarse`) ve `innerHeight > innerWidth` ise `html.rot` açılır;
  `body` `rotate(90deg) translateY(-100%)` ile döner, mantıksal ekran 915×412 olur (`--lw:915px`). Engel katmanı/çevirme ipucu bilinçli olarak YOK
  (dosya başı yorumu: "oyun dik telefonda da hemen yatay açılır"). CSS kurallarındaki vw/vh ve width/height ortam sorguları döndürmede yer değiştirir.
- Yazı kutuları döndürülmüş kipte oyunun kendi yatay klavyesini açar (`ui-klavye.js`, `#vk`).
- Çekimde doğrulama: 412×915 + hasTouch → `html.rot` açık, `--lw=915px`, `body transform = matrix(0,1,-1,0,412,0)`.
- Sonuç: dikey 412×915 = 90° döndürülmüş 915×412 yatay. Doğru karşılaştırma tabanı 915×412 yataydır.

## 2. Ölçüm yöntemi
- `tools/p35/cek.js` + `devir/araclar/liste.js` (45 ekran) + `OLCE=olce.js`, iki halk, 412×915 dpr1 → `once/`.
- Aynı liste 915×412 (hasTouch, döndürme yok) → `yatay915/`.
- Dikey görüntüler 90° geri döndürülüp (`geri/`) 915×412 ile piksel farkı alındı; 90 görüntünün tamamı panolarda açıldı (`pano/tum0..7.png`),
  farkı en yüksek 10 ekran yan yana + fark haritasıyla (`pano/fark0..2.png`).
- olce.js döndürülmüş koordinatta DOĞRU ölçüyor: 90° dönüş eksen hizalı kutuyu eksen hizalı bırakır, olce yalnız istemci ekseninde `elementFromPoint` taraması yapar
  ve iki boyutun ikisini de ≥43.5 ister (simetrik). Kanıt: dikey ölçüm listesi, G×Y yer değiştirince 915×412 listesiyle iki halkta birebir aynı.
  Elle sınama: Rehber ✕ `getBoundingClientRect` 44×44, merkezde `elementFromPoint` = düğmenin kendisi (`dokunus_sonuc.txt`).

## 3. 45 ekranın özeti (iki halk)
- 45/45 ekran (a): tasarım gereği döndürülmüş, düzen 915×412 ile eşdeğer. Fark oranı ≤%5,2; farkların tamamı içerik/zaman kaynaklı (Meydan rastgele rakipleri,
  Pazar ilanları, sunucu saati, sohbet mesajları, Nöbet'in o anki durumu "sürüyor/kayıt açık") ve döndürülmüş metnin alt-piksel yumuşatması. Kesilme/çakışma farkı yok.
  Nöbet "NÖBET SÜRÜYOR" durumu (yalnız dikey çekimde yakalandı) tam çözünürlükte incelendi: çakışma yok (`pano/nobet_zoom.png`).
- Pencere içi kaydırmalı içerik (Rehber metni, Bildirim 4. satır, Meydan Market 2. sıra) 915×412'de de aynı şekilde altta devam ediyor; dikeyde kaydırma çalışıyor (Rehber'de dokunmatik sürükleme scrollTop 0→154/199).
- Dokunma <44: yalnız Karakter (party/eq = kabuldeki Karakter_Ustalik; kxSlot 38×37, kx-plus 42×22, statReset 81×32, kxPick 52×38) ve Profil (pfGo "Karakter" 81×28,
  premiumMenu "Üyelik" 81×28). İkisi de 915×412 yatayda BİREBİR aynı → dikeye özgü değil. Karakter_Ustalik yasak ekran ve bu hedefler 880/667 kayıtlarında da biliniyor (t5b_kabul/dokunma/OZET.md).
  Profil'in iki düğmesi 880/667 kayıtlarında yok; yalnız ≥915 genişlikte → bkz. §7.

## 4. Liste dışı dikeye özgü (b) kusurlar — bulundu ve düzeltildi
Ortak kök neden: döndürülmüş kipte `getBoundingClientRect()` istemci (dikey) ekseninde döner, kod bunu mantıksal yatay eksenle (`innerHeight`, `style.top/bottom`) karıştırıyordu.
Düzeltme: ilgili işlevde yerel bir yardımcı kutuyu `html.rot` iken mantıksal eksene çevirir (`left=r.top, top=innerWidth-r.right, right=r.bottom, bottom=innerWidth-r.left`;
`ui-hub.js planNudges` ve `ui-duyuru.js/ui-kalicilik.js lrect` ile aynı dönüşüm). `html.rot` yokken yardımcı özgün DOMRect'i döndürür → yatay davranış değişmez.

| # | Kusur (dikey 412×915) | Dosya | Önce (HEAD) | Sonra |
|---|---|---|---|---|
| 1 | Ana ekran bina levhalarının 9/12'si (Kral Edran, Kral Otağı, Taş Yemini, İksir ve Parşömen, Kader Çarkı, Karaborsa, Ahır, Zafer Anıtı, Işınlanma Kapısı) ekran dışında | `js/ui-hub.js` `h21Yerlesim()` | levha y=855–991 (ekran 412) | 12 levha konumu 915×412 ile birebir aynı |
| 2 | Tost: ana ekranda görünmüyor; Çanta'da "Toplu sat/parça" düğmesinin, onay modalında başlığın üstüne biniyor | `js/ui-core.js` `toastBottom()` | bottom 511,7 / 71,5 / 235,5 px | 94,5 / 27 / 125,5 px (=915×412) |
| 3 | Savaş kamerası güvenli alanı yanlış eksenden: kadraj dar, birimler 915×412'ye göre küçük | `js/savas-kamera.js` `measureSafe()` | W=412,H=915, yt .447 yb −.436 | W=915,H=412, yt .608 yb −.534 (=915×412) |
| 4 | Savaş duyuru bandı çakışma denetimi yanlış eksende (bant yatayla farklı yere iniyor) | `js/ui-battle.js` bant yerleşim bloğu | top 240 px | top 181 px (=915×412) |

Kanıt: `pano/senaryo_once.png`, `pano/senaryo_sonra.png`, `pano/bant.png`; sayılar `sen_once/*_sonuc.json`, `sen_sonra/*_sonuc.json`, `bant_eski/`, `bant_yeni/`;
"önce" koşuları HEAD dosyaları Playwright yönlendirmesiyle sunularak (çalışma ağacına dokunmadan) yeniden üretildi (`eski/`, `senaryo.js` ESKI=…).
Oyun klavyesi (Promosyon kodu): dikeyde `#vk` açılıyor, yazı kutusu klavyenin üstünde görünür → tasarım gereği (a).
Onay modalı ve tost döndürülmüş katmanın içinde (yanlış yönlenmiş katman yok).

## 5. orient.js 350 ms susturucu bulgusu
- `FABLE_DEVIR_KAYDI.md:105`'teki hata HEAD'de ZATEN düzeltilmiş (`8fbefe7`, orient.js:149-155: yalnız aynı pointerId'li/≤80 ms tıklama yutuluyor).
- Yeniden üretim (`dokunus.js`, CDP dokunma olayları, dikey, Rehber: ≥10 px sürükleme → 60/200 ms sonra ✕'e tek dokunuş):
  eski sürüm (`8fbefe7^`): iki gecikmede de ilk dokunuş YUTULDU (pencere açık kaldı); HEAD: iki gecikmede de ilk dokunuş pencereyi KAPATTI; sürüklemesiz kontrol: kapattı.
- orient.js'e dokunulmadı. Devir kaydındaki satır "kapandı (8fbefe7)" olarak güncellenebilir.

## 6. Düzeltilemeyen / dokunulmayan
- Karakter_Ustalik 44 px altı hedefleri: yasak ekran; dikeye özgü değil (880'de de var).
- Profil pfGo/premiumMenu 81×28 (§7).

## 7. Kullanıcı kararı gerekenler
- Çevirme ipucu: oyun kendini döndürdüğü için EKLENMEDİ. "Telefonu yan çevirin" ipucu istenip istenmediği ürün kararıdır.
- Profil "Karakter"/"Üyelik" düğmeleri: isabet alanı 28 px, yalnız mantıksal genişlik ≥915'te (dikey 412×915 ve yatay 915×412 eşit); 880/667'de sorun yok.
  Dikeye özgü olmadığından ve 915 yatayda da aynı olduğundan `html.rot`'a daraltılmış bir yama yatay 915'i açık bırakırdı; ayrı (genişliğe bağlı) bir düzeltme olarak ele alınmalı.

## 8. Değişen dosyalar
- `oyun-son/js/ui-hub.js` (h21Yerlesim: 3 kutu okuması)
- `oyun-son/js/ui-core.js` (toastBottom: 2 satır)
- `oyun-son/js/savas-kamera.js` (measureSafe: W/H ve 3 kutu okuması)
- `oyun-son/js/ui-battle.js` (bant yerleşimi: 6 kutu okuması + vw/vh)
- CSS değişikliği yok (b3-fable.css'e gerek kalmadı; kusurlar JS'te inline hesaplanan değerlerdi). orient.js değişmedi.
- `node --check` (.mjs kopyası) dördünde de geçti (`mjs/`).

## 9. Yatay regresyon (880×406, 667×375) — devralan ajan tamamladı
- Devralmada çalışma ağacı: yalnız §8'deki 4 JS dosyası değişik (`git status`); diff okundu, tam ve tutarlı (yarım değişiklik yok), korundu.
  HEAD md5'leri `md5_once.txt` ile eşleşiyor; `node --check` (.mjs) dördünde yeniden geçti. Yasak yollar ve CSS/orient.js'te değişiklik yok.
- Piksel farkı: `reg/eski` (HEAD dosyaları Playwright yönlendirmesiyle, `ESKI=eski/`) ↔ `reg/yeni` (çalışma ağacı); ocak 880, sancak 880, sancak 667 × 60 çekim = 180.
  Yarıda kalan sancak 667 "yeni" koşusu `reg/liste3.js` (Bolge'den sonrası) ile tamamlandı. Sonuç `reg/fark.txt`: 97/180 piksel-özdeş;
  kalanların hepsi içerik/zaman kaynaklı (Meydan rastgele rakipler, Pazar ilanları, sohbet mesajları, Nöbet o anki durumu, saat, bildirim rozeti, yürüyen NPC'ler).
  En yüksek farklı 24 çekim önce/sonra/fark haritasıyla açıldı: `pano2/reg0..3.png`, yakın plan `pano2/balik_zoom.png`, `pano2/balik880_zoom.png`.
- Sayısal denetim (`reg/say/`, sancak 880 ve 667, HEAD↔yeni): ana ekran 12 levha konumu ve tost `bottom` (ana ekran 93,75/85,05 px) BİREBİR aynı.
- `sancak_880x406__k_Balik` farkında Kral Edran/Han levhaları kaymış görünüyordu; 15 dönüşlük sayısal ölçüm (`reg/say2/`) bunun HEAD'de de olan
  rastlantısal bir durum olduğunu gösterdi (HEAD: _k_Iksir'de, yeni: _k_Balik'te 1/15 kez king y 29→15, han y 245→272). Değişiklikten kaynaklanmıyor;
  mevcut (kapsam dışı) bir kararsızlık olarak not edildi.
- Kod düzeyinde: dört düzeltmede de `html.rot` yokken yardımcı özgün DOMRect'i / innerWidth-innerHeight'i döndürüyor → yatay yol semantik olarak değişmedi.

## 10. Ek gözlem
- Promosyon kodu (dikey, oyun klavyesi açık): yazı kutusu görünür, "Kullan/Vazgeç" düğmeleri klavyenin altında kalıyor; gönderim klavyedeki "Tamam" ile.
  Tasarım gereği (yatayda yerel klavye de aynı alanı örter) sayıldı, düzeltilmedi.
