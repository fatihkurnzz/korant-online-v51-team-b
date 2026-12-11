# V51 — Aşama II (grafik / arayüz) durum kaydı — 11.12.2026

**Bu kayıt nihai kabul değildir.** Dal `team-b/batu-devam`, ürün ucu `f017d8e`.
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
| Yapıt | sürüm `1796957956-962b`; tarayıcı doğrulaması 7/7, hata 0 | `docs/fable/kanit/yapit/` |

## Açık kalanlar (yapılmadı ya da kanıtlanmadı)

- **108 P35 ekranın tek tek 90/100 puanı**: 55 ekran × iki halk referansla yan yana gözden geçirildi ve görülen kusurlar düzeltildi; puan verilmedi (bağımsız P8).
  Düzen referanstan yapısal olarak ayrılan ekranlar duruyor: Kristal Nöbeti (üç sütun), Maden (sahne üstte, panel altta), Yetenek ağacı, Savaş Öncesi.
- **333 ek durum**: bu turda tek tek açılıp görülmedi. Eski katman CSS'lerinde (`temel.css`, `arayuz.css` vb.) 11 px altı bildirimler duruyor;
  çekilen ekranlarda üstleri yazılmış, çekilmeyen durumlarda görünebilir.
- Bildirimlerde keşif/etkinlik V16 simgeleri test verisinde satır olmadığı için canlı görülmedi.
- Oyuncu kartı HUD bölgesi oyun portresiyle 90 altı.
- B4 gerçek dağıtım ölçümü ve P7/P8 bağımsız kabul bu oturumun işi değil.
