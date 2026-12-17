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
