# R28/R29 birleşik aday eşdeğerlik denetimi — ÖN KAYIT

- **Kayıt anı:** 2026-12-08T22:40:41Z — T2 koşusu sürerken (60/108), T2 sonucu görülmeden.
- **Amaç:** T2 adayı `78323f9` ile birleşik aday (`team-b/batu-devam` + Opus `9206c28` + GPT `f318e7e`) arasında R28/R29 ölçüm girdilerinde fark yalnız `oyun-son/shared/{content,metaops,world}.js` (Faz 2 ürün değişiklikleri: E-ENERJI +120, P7A-AL, K-12). Koşucular `world.js`'i yüklemez; `content.js` ve `metaops.js`'i yükler. Bu farkların savaş sonucunu değiştirmediği, T2 kayıt noktalarının **aynı komut, aynı ortam, aynı tohumla** birleşik ağaçta yeniden koşulup ham çıktı SHA-256'sının T2 `raw_sha256` ile karşılaştırılmasıyla sınanır. Bu bir ölçüm değil, bayt eşdeğerlik denetimidir; deftere yazılmaz, hak kullanmaz.
- **Önceden seçilen kayıt noktaları (12):** r28 ve r29 × Sv12, Sv17, Sv34, Sv43, Sv64, Sv65 (T1'deki altı ihlal hücresinin seviyeleri + alt uç).
- **Başarı ölçütü:** 12/12 `raw_sha256` eşit. Tek fark bile → T2 kanıtı birleşik adaya devralınamaz, fark kaydedilir.
