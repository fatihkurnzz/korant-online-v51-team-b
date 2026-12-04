# B3 — Gemini tek birleşik 6 parça teslimi: girdi ön kabulü

Karar: ASSET_INPUT_ACCEPT (6/6), canlı ekran veya Dalga 1/2 kabulü değil.
Girdi talimatı: KORANT_B3_GEMINI_TEK_BIRLESIK_URETIM_PAKETI.zip (Neon 875bdc9; SHA-256 e883fce057c1d85629a84510253986f9dd701b11ac361dbaa22ec16c83940860).
Kullanıcının yüklediği teslim: KORANT_B3_GEMINI_TEK_BIRLESIK_TESLIM_6PARCA.zip, 228027 bayt, SHA-256 94e38657913297ec9d4d91331ff083d7e44597cbf2768d0da220be99ea350911.
ZIP CRC temiz; 7/7 SHA-256 (6 RGBA PNG + isteğe bağlı önizleme); 6/6 dosya adı, çözünürlük, RGBA ve gerçek şeffaf kenarlar uyumlu. Tüm dış piksel satır/sütunları alfa=0. Önizleme çalışma zamanı varlığı değildir.

| Dosya | Piksel | Kaynak TRBL | Karar |
|---|---|---|---|
| Elentha_liste_satir_9slice.png | 640×96 | 18/28/18/28 | Girdi kabul |
| Kragmir_liste_satir_9slice.png | 640×96 | 18/28/18/28 | Girdi kabul |
| Ortak_ilerleme_ray_9slice.png | 512×40 | 8/16/8/16 | Girdi kabul |
| Ortak_ilerleme_dolgu_altin_9slice.png | 512×40 | 8/16/8/16 | Girdi kabul |
| Elentha_kompakt_baslik_9slice.png | 640×84 | 16/64/16/64 | Girdi kabul |
| Kragmir_kompakt_baslik_9slice.png | 640×84 | 16/64/16/64 | Girdi kabul |

GPT gerçek PNG'leri görsel inceledi; mevcut kit ile iki halkın renk/malzeme uyumu yeterli. Liste/başlık 160, 280, 520 px genişliklerinde (48/42 px yükseklik), ilerleme rayı 400×24 px ve dolgu %0/5/10/25/50/75/100 statik 9-slice/kırpma simülasyonu yapıldı. Kaynak köşeleri korunuyor. Başlıkta 160 px tam boy kaynak dilim kullanımı sadece 32 px orta alan bırakıyor; dar mobil kullanımda CSS hedef kenar ölçeğini uygun küçült, gerçek metin alanını ölç, gerekirse sade mevcut kit kullan. Altın dolgu tam ray genişliğinde çizilip dinamik clip/mask ile içeride açılmalı; %0 görünmez; küçük değerlerde min-width yanlış ilerleme göstermesin; ray sınırına taşmasın. Dekoratif uçlar etkileşim/başlık metnini örtmesin, ayrı canlı DOM simgeleri korunur. Kaynak TRBL değerleri değiştirilmez; hedef CSS dilim genişliği bağımsız ölçeklenebilir.

Neon kaynak dosya adları ve hash'i koruyarak WebP türevlerini yalnız kendi yetkili B3 dalında hazırlar; alfa ve piksel farkı/kenar doğrulaması, kaynak→türev hash eşlemesi. Önizleme PNG çalışma zamanına alınmaz. Yeni üretim talebi yok. 108 ekran / özel durum / ses kapsamı değişmez. Codex 7a9b13a teknik devir, bağımsız çekirdek kapısı hâlâ açık. Dalga2 canlı yayılımı ve integration kapıları V4.2 uyarınca kapalı; izinli offline hazırlık yapılabilir. Bu inceleme statik raster denemesi, gerçek Chromium DOM veya oyun içi görsel kabul değildir. Oyun kaynakları değiştirilmedi.