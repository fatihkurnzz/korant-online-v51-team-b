# V16 REV02 — doğrulanmış grafik kaynak devri (10.12.2026)
Kaynak Gemini arşivi: KORANT_V16_REV02_GEMINI_NIHAI_GRAFIK_TESLIM.zip, 20.770.568 bayt, SHA-256 afa259330f49d91373a92874460a2186df4736bafe83a56184ca31446e470fd6, 111 dosya. 10 ham ikili parça (ilk 9 × 2.097.150 bayt, son 1.896.218 bayt); Git blob karmaları yerel parçalarla eşleşti. Paket geliştirme referansıdır, yayın dosyası değildir. Google Drive gerekmez.

## Geri kurulum
Bu dizini integration'dan al (oyun dalına tüm integration'ı körlemesine merge etme). Bu dizin içinde:
```bash
sha256sum -c PARCA_SHA256SUMS.txt
cat V16_REV02.part{01,02,03,04,05,06,07,08,09,10} > /tmp/KORANT_V16_REV02_GEMINI_NIHAI_GRAFIK_TESLIM.zip
printf '%s  %s\n' 'afa259330f49d91373a92874460a2186df4736bafe83a56184ca31446e470fd6' '/tmp/KORANT_V16_REV02_GEMINI_NIHAI_GRAFIK_TESLIM.zip' | sha256sum -c -
unzip -t /tmp/KORANT_V16_REV02_GEMINI_NIHAI_GRAFIK_TESLIM.zip
mkdir -p /tmp/korant-v16-rev02
unzip -q /tmp/KORANT_V16_REV02_GEMINI_NIHAI_GRAFIK_TESLIM.zip -d /tmp/korant-v16-rev02
(cd /tmp/korant-v16-rev02 && sha256sum -c SHA256SUMS.txt)
```
Manifest ve 108/441 çizelgeler, 9-dilim JSON, entegrasyon notu, dört varlık paftası ve iki QA paftası arşiv kökündedir. Orijinal arşiv değiştirilmedi.

## GPT kabul kapsamı
ZIP CRC, SHA-256, 109/109 iç karma, varlık manifestinin 98 dosya karması, 49 PNG/WebP çiftinin çözünürlük ve alfa eşitliği, 13/13 JSON/manifest ölçü ve güvenli alan tutarlılığı, 108 benzersiz P35 ID, 441/441 özgün kare ID/yol eşleşmesi, yeni varlık referanslarının varlığı kontrol edildi. Dört varlık ve iki QA paftası görsel olarak incelendi. 49 mevcut WebP toplam 3.719.892 bayt; 50 manifest ID (41 hariç). Açılış 41 çıkarılmış; 42 yalnız Elentha opsiyonel. Kaynak entegrasyona uygun, nihai canlı ekran kabulü değil.
- Önceki büyük beyaz zemin kalıntıları azaltılmış/temizlenmiş; V16-14 altında kalan gri temas tabakası ve V16-05 ince kenar, V16-15 açık kristal kenarı gerçek sahnede küçük boyutla kontrol edilir. Gerekirse entegrasyon sırasında düzelt; Kragmir'e mavi kristal dekoru zorla yapıştırma.
- 13 çerçevenin yeni JSON/manifest ölçüleri esas; PAFTA_03 üzerinde V16-32/34/38/40 eski etiketler kalmış. Örn. 34 güncel 22 42 22 42, 32 56×4, 40 44×4. Son QA paftası ve JSON kullanılır. VS merkez süsleri 260–440 önerilen genişlikte dahi bozulma/okunabilirlik yaratıyorsa gerçek ekran ölçüsüne uygun border-image-width/katman/alternatif mevcut varlık; sabit öneri yüzünden 667×375 yerleşimini bozma. Statik pafta canlı CSS testi değildir.
- Manifestteki 43 ZORUNLU_V16_VARLIK etiketi Gemini'nin önerisidir. **43 dosyayı zorla ekleme.** Kullanıcı hedefi kalite ve gerçek kusur çözümü, ana yayında dosya sayısı serbesttir. Aynı amaca hizmet eden mevcut iyi varlık korunur; güvenli atlas/bundle veya değiştirme ile gerçekten gerekenler alınır. V16-45/46/48/49/50 opsiyonel, özelliklerin işlevsel uygulanması ise zorunlu.
- Bütün V16 ID'leri (41 hariç) için uygulama/koruma/ret gerekçesi, canlı ekran ve değişiklik kanıtı. PNG kaynak, pafta, CSV/MD/JSON ve aktarma parçaları oyuncuya yayımlanmaz; yalnız işlevde kullanılan WebP veya güvenli paketlenmiş karşılığı. Mevcut 506 sayısı eski adayın ölçümü; güncel yayın ağacını ölç.
- Özgün açılış kompozisyonu ve müzik korunur. Onaylı 2737/2739 HUD, Diyar Haritası, Vahran Destanı V2, Yashka, halk kimliği ve başarılı V13/V14/V15 varlıkları korunur. Son canlı 90/100 her ekran, ana HUD ve her bileşen ≥90 SSIM, gerçek 11px/44px koşulları ve regresyon ayrı.
