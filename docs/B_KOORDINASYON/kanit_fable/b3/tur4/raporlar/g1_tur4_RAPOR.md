# B3 Tur 4 — Grup 1 raporu (Çanta, Büyük Örs, Karaborsa, Tüccar Halvor, İksirci Maelis, Oyuncu Pazarı, Yakut Al, Premium, Promosyon Kodu)

Doğrulama: tur başında 9 ekran ortak katmanın yeni hâliyle 4 kombinasyonda çekildi (`g1/t4/c0/`). Her düzeltmeden sonra ilgili ekran ayrı tarayıcı oturumunda (sayfa sıfırdan yüklenip doğrudan ekrana girilerek, `cek1.sh`) yeniden çekildi ve görüntü açılarak bakıldı. Son durum `g1/t4/c3/`: 9 ekran × 4 kombinasyon, ek durumlar (Pazar seçim + 2. sayfa, Maelis 2. sayfa, Çanta "Sırala") da 4 kombinasyonda. 4 kombinasyon yan yana görüntüleri: `g1/t4/m4_<Ekran>.png` (c2; Örs/Pazar'ın son hâli c3'te).
**OLCE (<44 px) sonucu: 9 ekran + ek durumlar, 4 kombinasyonda BOŞ** (c3 ölçüm json'ları). Yeni eklenen bütün düğmeler ölçüldü: Pazar satırları/sayfalama, Çanta alt şerit, Maelis bölüm düğmesi (görünür 22 px, isabet alanı ::after ile 81×44, ölçümle doğrulandı). JS hatası yok; değişen 3 JS dosyası `.mjs` kopyasıyla `node --check`ten geçti.
Not: oyunun paket hâli (`pk-*`) eski JS'i taşır; JS değişiklikleri (Çanta şeridi, Pazar tablosu, Maelis çipi, Karaborsa stat satırı) ancak yeniden paketlemeden sonra pakette görünür.

## 1. Ekran × halk
**Oyuncu Pazarı (E/K)** — ZORUNLU RET KAPANDI (667'de kesik metin/çip yok). Satın al sekmesi baştan kuruldu (gerçek `market.list` verisi): sütun başlıklı tablo (Eşya | Sv. | Satıcı | Fiyat), satır = 44+ px dokunulabilir satır (nadirlik renkli sol şerit, seçili satır altın çerçeve), sayfalama (‹ 1 / N ›, "24 ilan"), sağda "SEÇİLİ EŞYA" paneli (simge, ad, nadirlik + Sv., ana statlar ad/değer satırları, yan statlar, set/su verilmiş, satıcı + kalan süre, fiyat + SATIN AL, bugünkü işlem). Satır sayısı ekran yüksekliğine göre tam satır (880: 4, 667: 3; kısmi satır yok). Sekme/süzgeç düğmeleri bayrak biçiminden düz kit sekmesine (E altın / K kızıl-turuncu). Panel gövdesi taşarsa altta altın "▾" işareti. Sat/İlanlarım sekmeleri ve Mücevherci Selin'in takı vitrini (eski `pzListHtml`) değişmedi. Açık: pencere tam ekran (sahne yalnız kenarda — ortak/grafik); 667'de panelde uzun eşyalarda 2–3 stat satırı ilk bakışta, kalanı kaydırmalı. Tahmin E 82–85, K 82–85 (emin değilim; büyük değişiklik). Ret: yok.
**Çanta (E/K)** — Alt şerit kuruldu: "107/120 Yuva" sayacı + "Sırala: Değer/Seviye/Yeni" (yalnız görünüm sırası) + "Toplu sat / parçala"; başlık bandı artık boş (plakaya sıkışma yok). Izgara 3 TAM satır (880 9×3, 667 6×3; satır satır kayar). Sağ panel: "Yan Statlar" satırları ilk bakışta görünür (boş kutu değil); statlar addan hemen sonra, kuşanan/satış/toz çipleri ardından; eylem düğmeleri tek boy 44 px; sekme/şerit/eylem yazıları ≥11 px (ortak notundaki 9,5/10 px giderildi). Kragmir şerit kızıl-demir. Açık: eşya simgeleri gri/tekdüze (grafik); 880'de "+9'te bir yan stat güçlenir" satırı panel altında soluk (kaydırma). Tahmin E 83–85, K 82–85. Ret: yok.
**İksirci Maelis (E/K)** — İlk sayfa tam: alt kenarda sıkışık "Parşömenler" başlığı kalktı; bölüm geçişi başlık şeridinin sağında "Parşömenler ▾" / "İksirler ▴" düğmesi (kaydırma; 2. sayfa doğrulandı). Etki çipi gerçek veriden: "+%30 Anında Can" (kırmızı), "+%40 Anında Mana" (mavi). 880'de "İKSİRLER" başlığı artık çerçeve altında kalmıyor. Açık: dükkân sahnesi/tezgâh (grafik, −10), portre zemini düz. Tahmin 80–83. Ret: yok.
**Premium (E/K)** — Kademe amblemleri: kullanılmayan mevcut v13 `premium-bronz/gumus/platin-arma` (kanatlı kalkan, 52 px). Pencere dikeyde ortalandı (üstteki boş bant kalktı). Fayda listesi ölçüldü: 667'de 11 px, 880'de 11,5 px (taşma yok, scrollHeight = clientHeight). Açık: referanstaki taç biçimi yerine kalkan arma; alt açıklama paragrafı kaydırma altında (önceden de öyle). Tahmin 86–88. Ret: yok.
**Büyük Örs (E/K)** — 667'de kaynak çipleri simgeleriyle (iki sıra, sağa yaslı); 880'de de Örs Tozu dahil 6 kaynak + akçe görünür (önceden 880'de Örs Tozu gizliydi). Dövme paneli zemini: kullanılmayan mevcut v13 `ors-ocak-sahne` (örs + kemerli ocak + mangallar), örs malzeme sırasının arkasında. Açık: "BÜYÜK ÖRS" başlığı ve Güçlendir/Su Ver/Parçala sekmeleri (ürün kararı — yapılmadı). Tahmin E 84–86, K 86–88. Ret: yok.
**Tüccar Halvor (E/K)** — Pencere dikeyde ortalı (üst boş bant yok). Portre mevcut v13 `portre-madalyon-cerceve` halkasında (yuvarlak madalyon). "Sıradanları sat" / "Seçiliyi sat" aynı aile, aynı 44 px yükseklik, eşit sütun. Satıcı repliği ve alt not daha açık/büyük. Açık: ürün simgeleri düz (grafik); rafta 2 ürün (oyunun gerçek rafı). Tahmin E 88–89, K 86–88. Ret: yok.
**Karaborsa (E/K)** — Kartta ana nitelik satırı (gerçek eşya verisi: "Saldırı 71", "Savunma 44", "Can 152"); eski fiyat (üstü çizili) ve nadirlik satırı daha büyük/okunur. "RAFI YENİLE" eklenmedi: oyunda elle raf yenileme mekaniği yok (raf 8 saatte bir kendiliğinden döner; uydurma düğme koymadım). Açık: Kragmir'de Nadir çerçeve mavi (derece rengi). Tahmin E 88–89, K 86–87. Ret: yok.
**Yakut Al (E/K)** — 667'de de sekme simgeleri (880 ile tutarlı); paket görselleri büyütüldü (azami 84 px); "Yakında" ve dipnot kontrastı arttı. Açık: sol sekme sütununun alt yarısı boş (3 sekme). Tahmin 88–89. Ret: yok.
**Promosyon Kodu (E/K)** — Açıklama "…paylaşılan kodu yaz." / "Her kod hesap başına bir kez kullanılır." diye iki dengeli satır (metin tek düğüm; sütun genişliğiyle). Kapatma: büyük kare kutu yerine köşede ince halkalı ✕ (isabet 44 px). Benim eski koyu perde kurallarım (.46/.72) kaldırıldı → ortak katmanın başkent sahnesi görünür. Açık: büyük tepe arması (grafik). Tahmin E 89–90, K 87–88. Ret: yok.

## 2. Değiştirilen dosyalar + kilitler
- `oyun-son/css/b3-g1.css` — sona "DÖRDÜNCÜ TUR" bölümü (4.1–4.9) + 2 eski Promosyon perde kuralı silindi.
- `oyun-son/js/ui-envanter.js` (kilit `kilit4/ui-envanter.js`): Çanta alt şeridi, `ACT.bagSrt`, görünüm sıralaması.
- `oyun-son/js/ui-town.js` (kilit `kilit4/ui-town.js`): Pazar tablo/sayfalama/Seçili Eşya (`pzRows`, `pzTablo`, `pzSecili`, `ACT.pzSec`, `ACT.pzSayfa`), Maelis etki çipi + `ACT.ikGit`.
- `oyun-son/js/ui-karaborsa.js` (kilit `kilit4/ui-karaborsa.js`): kart stat satırı.

## 3. Ortak dosya istekleri
- Yeniden paketleme (entegratör): yukarıdaki 3 JS değişikliği pakette görünsün.
- Devreden (tur 2'den): `js/ui-core.js` itemLine "Gerekli …" ile temel stat arasındaki " · " ayırıcısı (Çanta'da CSS text-indent ile gizli).
- Ürün kararı (yapılmadı): Örs başlığı "Büyük Örs" + Güçlendir/Su Ver/Parçala sekmeleri.

## 4. Yeni/değişen görünür TR dizgiler (aynen)
Çanta:
- `{n}/{m} Yuva`
- `Sırala: Değer`
- `Sırala: Seviye`
- `Sırala: Yeni`
Oyuncu Pazarı:
- `Eşya`
- `Sv.`
- `Satıcı`
- `Fiyat`
- `Seçili Eşya`
- `Bir ilana dokun: eşyanın bilgileri burada açılır.`
- `Satıcı: {ad}` (+ ` (sen)`)
- `Kalan: {süre}`
- `{fiyat} Akçe`
- `Satın al` (mevcut)
- `{a} / {b}` ve `{n} ilan`
- `Önceki sayfa`, `Sonraki sayfa`, `Sayfa` (aria-label)
- `Bugünkü işlem {x}/{y}` (mevcut dizgi, yalnız yeri değişti: arama satırından panele)
İksirci Maelis:
- `+%{n} Anında Can`
- `+%{n} Anında Mana`
- `Parşömenler ▾`
- `İksirler ▴`
Karaborsa: yeni dizgi yok (stat satırı mevcut `statText` etiketleri: "Saldırı 71" vb.).

## 5. Çekim durumu notları
ACT'ler değişmedi: bag, anvil (≥2400), karaborsa (≥2000), tuccar, iksir, pazar (≥1800), yakutMenu, premium, promoMenu; iç mekânlar arası `binaKapat`. Pazar satın al sekmesine kesin dönmek için `market {sub:'buy'}` (ACT.pazar son alt sekmeyi korur). Pazar 2. sayfa: `document.querySelector('#win .pz-sayfa button:last-child').click()`. Maelis 2. sayfa: `document.querySelector('#win .ik-git').click()`. Çanta sıralama: `document.querySelector('#win .ivsrt').click()`. Betik: `g1/t4/liste1.js`, `cek4.sh`, `cek1.sh`.

## 6. V15 grafik ihtiyacı
- Maelis: dükkân iç mekânı (raflar, imbik, tezgâh) 720×900 opak, halk farkı yok — mevcut varlık yok — Orta/Yüksek (−10 sahne).
- Çanta/Örs/Halvor: eşya ve Örs malzemesi simgelerinin renkli, nadirlik zeminli boyalı seti (ortak) — Orta.
- Premium: taç biçimli kademe amblemi isteniyorsa 3 taç 256×160 alfa — Düşük (şimdilik v13 arma yeterli olabilir).
- Ortak (tek satır): tam ekran pencerelerde (Pazar, Çanta, Yakut) sahnenin yalnız kenarda görünmesi; büyük tepe arması (Promosyon).
Mevcut varlıkla çözülenler (bu tur): Örs dövme ocağı = `--v13-ors-ocak-sahne` (EK-A A02); Premium kademe amblemleri = `--v13-premium-bronz/gumus/platin-arma` (A09); Halvor madalyon portre = `--v13-portre-madalyon-cerceve` + mevcut halvor yüzü (A18); Halvor satış düğmesi = `--v13-buton-ikincil`.

## 7. Kapatılan zorunlu retler
- Oyuncu_Pazari Elentha + Kragmir: "667×375'te liste satırlarında metin/çip kesik ('Savun…', 'Krit', 'Set: Siper O')" → satırlar artık Eşya/Sv./Satıcı/Fiyat sütunları; ad ve satıcı sarılır, kısaltma/üç nokta yok; çipler satırdan kalktı (Seçili Eşya panelinde tam satır). Kanıt (4 kombinasyon):
  - `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t4/c3/sancak_880x406_Pazar.png`
  - `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t4/c3/ocak_880x406_Pazar.png`
  - `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t4/c3/sancak_667x375_Pazar.png`
  - `/tmp/claude-0/s/353143847047/scratchpad/b3/g1/t4/c3/ocak_667x375_Pazar.png`
  - seçim + 2. sayfa: `.../g1/t4/c3/<halk>_<W>x<H>_PazarSec.png`; ölçüm: `.../g1/t4/c3/*_olcum.json` (boş)
