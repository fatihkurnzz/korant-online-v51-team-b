# H1 tam açık prova — ESKİ mimari (000c82b), yalnız ALTYAPI provası

- Kip `acik_prova`, 16×64 = 1.024 yörünge, N = 64 (prova değeri), açık geliştirici tohumları (`../../TOHUM_KAYDI.json`).
- `durum.json`: koşu bitti, altyapı geçerli, `kabul_kaniti = false` (açık prova). İki gerçek kesinti (harness süre sınırı) ve bir bilinçli
  kesinti sonrası aynı komutla devam: `isletim.jsonl` (3 `basla`, 5 `yarim_deneme_silindi`), 677 koşuldu + 347 yeniden kullanıldı.
- Bu koşu P2-H öncesi tek katmanlı girdi biçimindedir (`girdi.json`, `korant-h1-girdi/1`); yeni iki katmanlı doğrulayıcıyla doğrulanmaz.
  Etkin girdiler değiştiği için nihai adayda yeni mimariyle tam açık koşu YENİLENECEK.
- Sonuç değerleri (`analiz.json`) **parametre seçimi için çözümlenmedi** (P2-H). Ham kanıt: `ham.tar.gz.part00..` (`cat ham.tar.gz.part* > ham.tar.gz`),
  yörünge kayıt noktalarının SHA-256'sı `tamam_sha256.txt`, dosya karmaları `SHA256SUMS`.
