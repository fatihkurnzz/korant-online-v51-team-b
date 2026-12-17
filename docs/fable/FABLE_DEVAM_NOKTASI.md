# V7 kapanış devam noktası (17 Ara 2026, Fable V7 oturumu sonu)
Tam kayıt: `docs/fable/V7_TESLIM_KAYDI.md` (commit zinciri, kapanış tablosu, ölçümler §5–6). Kod `9da9708d`; sonrası yalnız belge.
Açık (öncelik sırasıyla):
1. B4 soğuk başkent 139 sn (sınır 30): `img/r4/astra.bin` + `kit.bin` (17,2 MB) başkenti bekletiyor → üreticide ilk kullanım ekranına göre kayıpsız böl, başkent yalnız kendi dilimini beklesin; `KALICI=1 node tools/perf/acilis_olc.js` ile yeniden ölç.
2. F04: K-03 Han günlük 2–4 hak ve ölçümü; Köz Sv30/50/65 güven aralıkları; H1 N64 / H2 K1–K4 yeniden koşusu; 65/180/365 gün defteri; Kısa Keşif, premium, Yakut, Karaborsa, Maden incelemesi; F01 Parçala defteri.
3. GK3-05 kalanı (Avcı derin ödül, avciDeepHero, Çetin/Yaman, Dev Solucan, PATH_KIT); Set Hız ikamesi.
4. v91–v93 replay 45/768 arena sapması (Meydan tablosu motor sürümü artırılmadan değişmiş).
5. Koşucular: `ilerleme.js` etkinlik bekçisi kare sayacını ilerleme sayıyor (gelmeyen seçicide askı); sunucu kipi tarayıcı turu çalıştırılamıyor; `olcu.js` sekme kırılması ölçütü iki satırlı sekmelerle uyumsuz; Yashka diyalog dokunma alanı 35–37 px.
6. Özel Yapıt: gerçek platformda yeniden açılışta kayıt sürekliliği ve telefonda açılış süresi doğrulanmadı (yalnız benzetim).
7. `icerik/adlar` (Başbuğ) ve EN kaynak taraması: önceden var, onay gerektirir.

# V7 devam noktası (17 Ara 2026, Fable V7 oturumu)
Başlangıç: `team-b/batu-devam` = Astra `27d44a448225adf16a67db23b720cfaf95604191` (sonrasında commit yok; 7c97e55d ataları içinde). Ek A: 50/50 bayt+SHA aynı (`node tools/v7/ek_a_denetim.mjs`).
Yapılan (bu commit): Yapıt paketleme engeli §7 — ana ürün değişmeden yalnız Yapıt çıktısında CSS görsel taşıyıcıları (`tools/yapit/uret.mjs` 5c: 630 → 448 dosya, ≤511),
rev04 kit görselinin çalışma anında kurulan `?v=` sorgusu (404 + REV04 geri alma) giderildi, `dogrula.mjs` taşıyıcı dilimlerini kaynakla ve kalan dinamik sorguyu denetler;
`ortam.js` kalıcı kayıt aynası (platform db, `data/users/<id>/`, A/B yuvası, 60 000 karakterlik parça, ilk üzerine yazımdan önce `~onceki` yedeği, önbellek "yok" yanıtına güvenmez).
Kanıt: sandbox tarayıcı (880×406, kısa koşu) sancak ve ocak gecti:true, 0 hata; `node tools/yapit/bulut_test.mjs <çıktı>` 6/6 senaryo (sahte db; gerçek platform ayrıca sınanmalı).
Sıradaki: F01 (Toz emekliliği; `git stash` 'f01-wip' taslağı, F04 defter ölçümü olmadan stok göçü yayımlanmaz) → F02–F07 → Unity üç denetim → temiz klon → yeni ÖZEL Yapıt (eski 2a8984e2 herkese açık olduğundan kullanılmaz).

# Devam noktası (1 Ara 2026)
Kaynak: bu depo, motor 91. Açık işler öncelik sırasıyla:
1. R29 kalanı: olağan dışı kurulum ÇİFTLERİ arası eşleşmeler (KUR kipini çift düzeyine genişlet) ve R28 sınırdaki 4 hücre → yeni kalibrasyon ve YENİ kabul tohumu.
   `START=1 SPEC=1 N=120 ITER=10 PITER=0` yeniden kalibrasyon (yeni kalibrasyon tohumu) ve YENİ kabul tohumuyla 54 seviye R28 + R29.
2. B-17: Sancak/Anıt Otacı–Büyübozan rol skoru (51–65 → 45–55); Kül Kulesi büyücü üstünlüğü.
3. B-23 Yashka portresi; B-24 dinleme kabulü ve lisans kayıtları; B-22 küçük ekran yazıları; B-25 güvenlik notları.
4. Gerçek cihaz testi; sunucu kipinde tarayıcıdan uçtan uca savaş; istemci performans ölçümü.
Tohum kullanımı (tüketildi): kalibrasyon 345/347/348/351 milyon, ön doğrulama 976–978 ve 987 milyon, kabul 980–981 (R28) ve 985–986 (R29) milyon.
