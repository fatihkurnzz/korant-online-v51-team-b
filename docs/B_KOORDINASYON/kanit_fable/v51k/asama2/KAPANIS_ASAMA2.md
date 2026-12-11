# V51 — Aşama II (grafik / arayüz) durum kaydı — 11.12.2026

**Bu kayıt nihai kabul değildir.** Dal `team-b/batu-devam`, ürün ucu `ee92c7c`.
`independent_acceptance: false`, `p8_ready: false`. Bütün ölçümler açık geliştirici ölçümüdür; 90/100 ekran puanlaması bağımsız P8 işidir.

## Yapılanlar

| Konu | Durum | Kanıt |
|---|---|---|
| V16 REV02 (49 parça) | 34 kabul, 14 ret, 2 alınmadı; her kimlik için gerekçe | `V16_KARAR.md`; `tools/p35/v16_paketle.mjs` (SHA denetimi) |
| Yayın sınırı | 508 / 511 dosya; Yapıt 476 dosya | `test/statik/dosya_siniri.mjs` |
| Savaş Öncesi ekranı donması (gerçek hata) | çözüldü (`8896215`) | `kesif_hizliav` 158 denetim |
| 11 px yazı | çekimdeki 55 ekranda 0 bulgu (iki halk; 880×406, 667×375; TR + EN) | `V16_KARAR.md` |
| Taşma / kırpılma | Menü, Büyük Örs (4 sekme), Premium, Kristal Nöbeti, büyük ekranda Nöbet/Taş Yemini ve kenar etiketi düzeltildi; çekimde 0 bulgu | aynı |
| 44 px dokunma | tek bulgu İksirci "Parşömenler" (116×22): dokunma alanı `::after` ile 44 px üstü; görünür kutu küçük | aynı |
| HUD benzerliği | iki halkta tam ekran ve 6 bölge ≥ 90; oyuncu kartı oyun portresiyle 85,4 / 87,7 (portre dinamik veri, bilinen sınır) | `hud_olcum/` |
| Regresyon | `bash test/calistir.sh tarayici` tümü geçti (`e42017b`); sonrası için statik denetimler + HUD ölçümü | `../suite_e42017b_ozet.txt` |
| Yapıt | sürüm `1796959959-acfb`; tarayıcı doğrulaması 7/7, hata 0 | `docs/fable/kanit/yapit/` |

## Açık kalanlar (yapılmadı ya da kanıtlanmadı)

- **108 P35 ekranın tek tek 90/100 puanı**: 55 ekran × iki halk referansla yan yana gözden geçirildi ve görülen kusurlar düzeltildi; puan verilmedi (bağımsız P8).
  Düzen referanstan yapısal olarak ayrılan ekranlar duruyor: Kristal Nöbeti (üç sütun), Maden (sahne üstte, panel altta), Yetenek ağacı, Savaş Öncesi.
- **333 ek durum**: bu turda tek tek açılıp görülmedi. Eski katman CSS'lerinde (`temel.css`, `arayuz.css` vb.) 11 px altı bildirimler duruyor;
  çekilen ekranlarda üstleri yazılmış, çekilmeyen durumlarda görünebilir.
- Bildirimlerde keşif/etkinlik V16 simgeleri test verisinde satır olmadığı için canlı görülmedi.
- Oyuncu kartı HUD bölgesi oyun portresiyle 90 altı.
- B4 gerçek dağıtım ölçümü ve P7/P8 bağımsız kabul bu oturumun işi değil.

## Ek: sekme gezgini (çekim dışı alt durumlar)

`sekme_gezgini/gez.js`: 41 ekranın bütün pencere sekmeleri (yaklaşık 90 durum) × iki halk × 880×406 ve 667×375, paketli sürümde.
Sonuç: JS hatası 0; 11 px altı yazı 0 (ilk turda bulunan Örs "Su Ver" satırları ve Keşif süre etiketi düzeltildi; `p35-kit.css` dahil yeni katmanlarda 9–10,5 px bildirim kalmadı).
Kısa ekranda Posta Yaz "Gönder" ve Taş Yemini Başbuğ düğmeleri kaydırmadan görünür hâle getirildi.
Kalan işaretler kaydırılan listelerin alt satırlarıdır (Takvim etkinlik listesi ve 28 gün, Klan listesi, Günlük görev kartları).
Gezgin sayfa içi alt düğmeleri, açılır kutuları ve savaş içi durumları açmaz; 333 ek durumun tamamı değildir.

## Ek — sayfa içi eylem gezgini (11.12.2026)

`eylem_gezgini/gez2.js`: her ekran ve sekmede beyaz listedeki güvenli sayfa içi eylemlerin (ilk, ikinci, son öğe) tıklanması ve her tıklamadan sonra denetim.

| Koşu | Durum | JS hatası | 11 px altı yazı | Görünüm dışı düğme |
|---|---|---|---|---|
| Elentha 667×375 (`s667.txt`, düzeltme öncesi) | 168 | 0 | 0 | eşya ızgarası (kaydırılır), eşya kartı ikinci düğme satırı |
| Kragmir 667×375 (`o667.txt`, `ebcfe3d` paketi) | 168 | 0 | 0 | yalnız eşya ızgarası (kaydırılır) |
| Elentha 880×406 (`s880.txt`, `ebcfe3d` paketi) | 168 | 0 | 0 | yalnız Takvim 28 gün ızgarası (kaydırılır) |

Düzeltilen: kısa ekranda Karakter → eşya kartının dört eylem düğmesi tek satıra alındı (`ebcfe3d`). Kalan işaretler kaydırılabilir listelerin kısmen görünen satırlarıdır. Bu tarama puanlama veya bağımsız kabul değildir; savaş içi durumlar kapsam dışında kaldı.

Yetenek sekmesi alt şeridi (savaş düzeni yuvaları) `50e43d9` ile düzeltildi; iki halkta 880×406 ve 667×375 hedefli çekim: JS hatası 0, taşma 0. Yapıt `50e43d9` üzerinden yeniden üretildi, tarayıcı doğrulaması 7/7, canlı sürüm `1796964634-6df3` (476 dosya). `independent_acceptance` ve `p8_ready` false kalır.

## Ek — savaş içi durum gezgini (11.12.2026)

`savas_gezgini/gez3.js`: Aşama 1-1'e girer; Savaş Öncesi, bekleme, can/mana iksiri seçimi, temel saldırı, hız (2 durum), Oto İksir (2 durum), çekilme sorusu, Otomatik, sonuç (Zafer) ve Savaş dökümü durumlarında bütün görünür öğelerde 11 px yazı, 44 px düğme ve görünüm dışı düğme denetimi yapar.

Dört koşu (Elentha ve Kragmir, 667×375 ve 880×406; `50e43d9` paketi): her birinde 13 durum, JS hatası 0, 11 px altı yazı 0, 44 px altı düğme 0. Tek işaret Savaş dökümü penceresinin kaydırılan içeriğinin sonundaki düğmedir (pencere kaydırılır, üstte kapatma düğmesi görünür). Elentha 667×375'te çekilme sorusu, iksir, Otomatik (dalga 2) ve sonuç kareleri gözle görüldü.

Kapsam dışı kalanlar: yetenekli/çok birimli savaşlar, boss evreleri, yenilgi sonucu, Meydan/Nöbet/Kule savaşları.

## Ek — savaş gezgini 2: yetenekli savaş, boss, yenilgi (11.12.2026)

`savas_gezgini/gez4.js`: Öfke ağacına 60 puan verip otomatik düzen kurar; 1-5 (boss, Zafer) ve 4-20 (Mareşal Marven, Sv. 64 boss, Yenilgi) aşamalarında Savaş Öncesi, bekleme, altı yeteneğin seçimi, Otomatik (2 an) ve sonuç durumlarını denetler.

Bulunan ve düzeltilen kusurlar:

| Kusur | Düzeltme |
|---|---|
| Direnç özeti (vcoef) olan ya da tek mod düğmeli boss aşamalarında Savaş Öncesi orta sütunu alt satırlara taşıyordu; Oto düğmesi ve direnç özeti ekran dışındaydı (880 ve 667) | Orta sütun sıkışık ızgara: koşullar kısa satır, direnç özeti iki satırlık 44 px düğme, Oto aynı satırda |
| Boss çubuğunda "Evre" ve yüzde yazısı 10 px | 11 px |
| Birim üstü durum simgeleri 8,5 px | 11 px |
| Mana yetmeyen yetenekte "MP" yazısı 9 px | 11 px |
| Uzmanlık yolu "Bu yolu seç" düğmesi 38 px | 44 px |

Düzeltme sonrası koşular (`gez4_*.txt`): Elentha ve Kragmir 667×375'te 23'er durum (Zafer + Yenilgi), JS hatası 0, 11 px altı yazı 0, 44 px altı düğme 0. 880×406 koşuları 17'şer durum, aynı sonuç; bu iki koşuda 4-20 savaşı günlük hak önceki koşuda harcandığı için başlamadı (yalnız Savaş Öncesi denetlendi). Kalan işaretler Uzmanlık yolu listesinin kaydırılan satırlarıdır. Olağan Savaş Öncesi / Savaş İçi / Zafer ekranları iki halkta iki ölçüde yeniden çekildi: JS hatası 0, taşma 0.

Not: `savas_gezgini/{s667,s880}.txt` (ilk savaş gezgini) koşularında Elentha oturumu `ebcfe3d` paketi üzerine güncel `p35-v16.css` enjekte edilerek çalıştı; içerik `50e43d9` ile aynıdır.

Kapsam dışı kalanlar: çok birimli parti savaşları, Meydan/Nöbet/Kule savaşları, boss evre geçişi anı, 880×406'da yenilgi sonucu.

Yapıt `570f9a1` üzerinden yeniden üretildi; tarayıcı doğrulaması 7/7, canlı sürüm `1796973314-fafc` (476 dosya). `independent_acceptance` ve `p8_ready` false kalır.

## Ek — tam regresyon ve savaş gezgini 3: Meydan ve Zindan kipleri (11.12.2026)

Tam regresyon `570f9a1` üzerinde: `bash test/calistir.sh tarayici` → TÜMÜ GEÇTİ, 72 satır (`../suite_570f9a1_ozet.txt`).

`savas_gezgini/gez5.js`: Meydan (rakip seçimi → Savaş Öncesi → savaş → sonuç) ve Zindanlar sekmesindeki Avcı Seferi, Yeraltı Ocağı, Gök Yarığı, Mühürlü Oda kiplerinde kart, Savaş Öncesi, bekleme, Otomatik ve sonuç durumlarını denetler. Kül Kulesi bu karakterde kilitli olduğu için Savaş Öncesi açılmadı.

Bulunan ve düzeltilen kusurlar:

| Kusur | Düzeltme |
|---|---|
| Avcı Seferi Savaş Öncesi'nde av rotası seçici sıfır yüksekliğe sıkışmıştı; 880×406 ve 667×375'te görünmüyor ve kullanılamıyordu | Düşman kartı üstte kısa şerit, rota seçici altında kalan alanda (kaydırılır) |
| Kip Savaş Öncesi ekranlarında "Karakter" düğmesi portrenin ortasında düz koyu kutuydu | Nitelik şeridinin üstünde küçük çerçeveli düğme (24 px görünür; dokunma alanı `::after` ile 44 px) |
| Sıkışık orta sütunda iki satırlı koşul metni kutu kenarına taşıyordu | Satırlar en az yükseklikli, içerik kadar büyür |

Düzeltme sonrası koşular (`gez5_s667.txt` Elentha 667×375, `gez5_o880.txt` Kragmir 880×406): 27'şer durum, JS hatası 0, 11 px altı gerçek yazı 0, taşan düğme yalnız Meydan rakip listesinin kaydırılan satırları. Denetimin işaretlediği `.vs2-kr 81x24` yukarıdaki 44 px dokunma alanlı düğmedir; `0.0 [10]` simge içi metindir. Sonuçlar: Meydan Zafer, Avcı Seferi Kısmi Tamamlama, diğer üç kip Yenilgi. Olağan Savaş Öncesi iki halkta iki ölçüde yeniden çekildi: JS hatası 0, taşma 0.

Kapsam dışı kalanlar: Kül Kulesi (kilitli), Kristal Nöbeti savaşı (zamanlı etkinlik), canlı eşleşme, çok birimli parti savaşları.

Yapıt `18984ef` üzerinden yeniden üretildi; tarayıcı doğrulaması 7/7, canlı sürüm `1796984112-afeb` (476 dosya). Tam regresyon `18984ef` üzerinde yeniden koşulmadı (son tam koşu `570f9a1`). `independent_acceptance` ve `p8_ready` false kalır.
