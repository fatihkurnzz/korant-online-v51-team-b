# Neon devri

Kaynak adayı `33982bff01aad4227860c38392795d9cd4610d2a`. Geliştirici durumu **BLOCKED / REVIEW**. Sv65 Nadir +7/+5 ölçümü hedefin altında. Dot/GPT kararına ve Opus'un mühürlü B2-01 savaş adayının aynı fikstürlerdeki etkisine kadar B2 birleşim kapısı açık.

1. Ekonomi dalını fetch edin. `c3e0bed..1a17983` üretim farkı yalnız `oyun-son/shared/katki.js`. Tam ekonomi dalını taşırken eski baskın kapatması ve `kozr` varsayılanı için atanmış `modes.js` ve `state.js` bölümlerini koruyun. Önceki ekonomi dalı zaten ağaçtaysa `1a17983` düzeltme commit'i üretim farkını taşır. Normal rota koşucusunun güncel hâli 33982bf üzerindedir. Ortak dosya çatışmalarını Neon çözer.
2. Güncel [iki birim testi yamasını](NEON_H1_BIRIM_UYUM.patch) `git apply --check` ile doğrulayıp uygulayın. Katkı testi bonus başlangıcını `minSc` noktasına taşıyor, eski 0,32 çevresini ve tam alt birimleri denetliyor. XP göçü testi yalnız `kozr` varsayılanının eklenmesine izin veriyor. Geçici aday ağacında katkı 41/41 ve XP göçü RC=0.
3. Birleşime izin verildiğinde `node tools/paket/paketle.mjs oyun-son` ile paketleri üretin ve `node test/statik/paket_taze.mjs oyun-son` ile doğrulayın. Bu iki komut geçici aday ağacında RC=0. Birleşik SHA üzerinde gerçek PostgreSQL ile `bash test/calistir.sh` çalıştırın. Standart tam regresyon için 0 atlama ve RC=0 zorunlu.
4. Opus değişiklikleri Sv65 ham katkısını etkiliyorsa aynı fikstür, tohum ve ölçütle ekipman kapısını yeniden ölçün. Diğer üretim girdileri değişirse etkilediği kapıları doğrulayın. Açık Sv65 bulgusunu ve birleşik SHA'yı ortak kayda taşıyın. Bağımsız Sonnet 16×64 doğrulamasının birleşik dondurulmuş SHA kaydı Opus'a, nihai kabul GPT/Dot'a ait.

Üretim kaynakları ve kanıtlar için [aday manifesti](ADAY_DOSYALARI.sha256) ve [ham kanıt manifesti](SHA256SUMS).
