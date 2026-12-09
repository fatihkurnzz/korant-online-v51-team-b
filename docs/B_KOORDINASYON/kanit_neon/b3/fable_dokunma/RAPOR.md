# Dokunma alanı düzeltmeleri — Fable (09.12.2026)

Kaynak: `team-b/batu-devam` `5843249` · paket `pk-oyun-20f97fa9e8.js`, `pk-stil-6c19792b93.css` · geliştirici ölçümü (tarayıcı emülasyonu), `independent_acceptance:false`.

| Ekran | Önce | Neden | Düzeltme | Sonra |
|---|---|---|---|---|
| VS, 667×375 | "Oto" 44×40 | Orta sütun 35 px taşıyor, düğme ganimet şeridine biniyordu | Dar ekranda not + düğme aynı satırda (`b3-g2.css` sonu) | 44×44, ihlal 0 |
| Diyar Haritası, 667×375 | İğne 39×39 | Dört dairesel alan üst üste | Dar ekranda kesişmeyen dikdörtgen alanlar (`ui-dunya.js ZHIT`, `b3-g5.css`) | ihlal 0 |
| Yetenek, 667×375 | Kilitli düğüm 45×39 | Açık ağacın yüksekliği satır adımına (46 px) denk değildi | Yükseklik tam satıra oturtuldu (`b3-g4.css` sonu) | ihlal 0 |
| Ana ekran, 1280×720 | Karakter 41×81 | Sohbet şeridi alt menüye biniyordu (1024×768'de de görsel çakışma) | 5:4–2:1 oranlarında şerit genişliği 418 birim (`b3-g5.css` sonu) | ihlal 0 |

**Tur 17 tam regresyon** (`tools/p35/tur17_kos.js`, 2 halk × 2 dil × 3 çözünürlük, 45 ekran): 12/12 giriş, **JS hatası 0, 44 px ihlali 0** (önce: 667'de 4, 1280'de 3 ekran). Açılmayan 3 ekran (Meydan sekmeleri) önceki koşudaki gibi Sv. 12 kilidi (test karakteri Sv. 3). Ham: [`tur17_sonuc.json`](./tur17_sonuc.json).

Dokunulmayan: 4 `sfx_ayak_*` (oyunda yürüme yok; `test/birim/ses_denetim.mjs` bu durumu doğrular).
