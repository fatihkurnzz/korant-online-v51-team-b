# Tarayıcı duman sonucu tazelik düzeltmesi — 08.12.2026

Kaynak: ürün 40a059d, test/calistir.sh blob 4fafa1e406f0c59dcf85ab98a3749c1153b085f4 satır 99–102; test/tarayici/duman.js blob 230feaa0d035785f61b9c15daea2cf32c557c839. Kaynaklar doğrudan okundu. Yerel Node v22.16.0 ve Bash ile iki halkın gerçek duman hüküm döngüsünün birebir kesiti, sahte test süreci ve sentetik JSON üzerinde denendi. Tam ürün, gerçek Chromium, PostgreSQL veya savaş koşusu değildir.

Eski döngü: iki halkta da önceki geçerli JSON varken yeni alt süreç RC7 ile hiç çıktı yazmadan sonlandı. Hüküm GECTI ve dış RC0: yanlış PASS yeniden üretildi.

[duman_taze_kanit.patch](duman_taze_kanit.patch) (d45ad58) yalnız iki halk duman hüküm döngüsünü değiştirir. Eski JSON'u kaldırır, gerçek alt süreç RC0, taze JSON, doğru halk ve 880×406, hatasız dizi, gerçek boolean savaş sonucu ve boş olmayan hub durumunu birlikte zorunlu kılar. Çıktı yok/bozuk/yanlış ise KALDI. Yama yerel kaynak kesitinde git apply --check ve git apply ile doğrulandı; tam depo çalışma ağacında uygulanmadı. İlk tek taraflı bağlam yaması uygulanmadı; iki taraflı bağlamla düzeltilen son yama kesitte geçti.

Sentetik test 11/11 (her biri iki halk, beklenen dış RC ve iki hüküm kontrolü):
1. RC7, eski JSON var, yeni çıktı yok: KALDI.
2. RC0, yeni çıktı yok: KALDI.
3. Bozuk JSON: KALDI.
4. Yeni geçerli JSON, RC7: KALDI.
5. Yanlış halk: KALDI.
6. Yanlış çözünürlük: KALDI.
7. Hata dizisi dolu: KALDI.
8. Savaş sonucu false: KALDI.
9. Hub boş: KALDI.
10. Savaş sonucu string "true": KALDI.
11. Yeni geçerli JSON, RC0: GECTI.

Eski döngüde bir yanlış PASS yeniden üretimi + yeni döngüde 11/11 senaryo. Bu yama önerisi yönetim dalında; ürün dalına GPT tarafından uygulanmadı. Tek entegratör Neon gerçek birleşik kaynakta diff ve git apply --check yaparak gerekirse uyarlamalı, normal zorunlu B5 regresyonunda gerçek kanıtı üretmelidir. Yeni pilot veya ayrı kabul kampanyası yok; eski geçerli kanıtlar otomatik silinmez. GPT kendi katkısına bağımsız kabul vermez. Diğer P9-D riskleri önceki raporda açık, nihai aday/muhafız beklenir.