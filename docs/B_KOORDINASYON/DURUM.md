# B EKİBİ DURUM — Neon tek yazar
Protokol SHA: `8253d3349c5b8b5f58ff6016a1a9825c2ae5d880bf087cc582358a3fb116f768` (`docs/B_KOORDINASYON/PROTOKOL.md`, V4.2)
B1 kabul SHA / güncel faz: Kabul edilen B1 kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f`, GPT onayı ile B1 KAPANDI) / Güncel Faz: **B2 (READY)**
Integration HEAD / aday: Belge-only V4.2 başlangıç commit'i `team-b/integration` HEAD (oyun kaynakları `6854423463f18d4d544b8460b22f137935c41d5f` ile birebir dondurulmuştur; Opus ve Codex aynı tabandan başlar)

| Rol | Dal/commit | Durum | Beklenen olay | Son checkpoint/kanıt | Sonraki komut |
|---|---|---|---|---|---|
| Neon | `team-b/integration` (belge-only) / `team-b/b3-dalga1` (`70f068e` v3) | STANDBY (B2 birleşimi BLOKE — düzeltilmiş Codex Köz adayı + Opus mühürlü B2-01 adayı bekleniyor) / B3 Dalga 1 `v3` hazır | Düzeltilmiş ve yeniden doğrulanmış Codex H1 Köz adayı + Opus mühürlü B2-01 aday SHA'sı (`team-b/opus-balance`) | `e24f778` (v2, GPT teknik ön kabulü), `70f068e` (v3: Gemini 2-paket entegrasyonu, EN `AKÇE→GOLD`, `94/94` SHA OK), `516f610` eski kanıtları korundu | Düzeltilmiş Codex Köz adayı ve Opus mühürlü B2-01 adayı gelmeden B2 birleşimini başlatma; B3 çekirdek bağımsız kabulü olmadan Dalga 2'ye geçme; B2 kabulü öncesi B3'ü ana dala birleştirme |
| Opus | `team-b/opus-balance` (`bddae7a`; `B2-A8 + KUR3 + motor v92` sürüyor) | **RUNNING (NI-2a `0c24d83` alındı; mühürlü aday hazırlanıyor)** | `B2-A8` + `KUR3` + `B2-A9` → R28/R29 + PvE/Avcı/boss/grup/1024 replay → mühürlü B2-01 aday SHA | `bddae7a` (K12 analizi, motor v92, `B2-A8 + KUR3`, replay `1024/1024`) | Geliştirici doğrulamasını tamamlayıp mühürlü B2-01 aday SHA'yı yayımla |
| Codex | `team-b/codex-economy` (`516f610`/`c3e0bed` korundu — **DÜZELTME GEREKLİ**, GitHub #2) | **REVISION_REQUIRED (Dot kesin ürün kararı — `516f610` doğrudan birleşime hazır DEĞİL)** | `516f610` ve eski kanıtları koruyarak ayrı düzeltme adayında azalan getiriyi geçerli katkı aralığının tamamına uygulama + eşik geçişi testi + etkilenen H1 geliştirici kapılarının yeniden doğrulaması | GitHub #2 Dot kararı (`katki.js` `KATKI.lo` altı/geçişi düzeltmesi; yalnız metin değişikliği yetmez; H1=0,30, kabul bantları, 16×64 ve gizli holdout değişmez); hedefli sahiplik `katki.js`/`modes.js`/`state.js`/`test/pve/b2_h1_contract.test.mjs` korunur | Ayrı düzeltme adayını ve yeniden doğrulanmış ham kanıtlarını yayımla |
| Sonnet (Opus alt ajanı; ayrı kullanıcı oturumu yok) | `claude/opus-55-developer-prep-5qkdws` (`c92b0b4`) | ACCEPT (B1) / STANDBY (B2) | Opus + düzeltilmiş Codex birleşik dondurulmuş aday SHA + `0c24d83` + ikame holdout (`ba30599b...71f75`) + **Köz H1 `16×64 = 1.024` yörünge** (birim=blok, gizli tohumlar) | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), `SHA256_KANIT.txt` 12/12 OK | Birleşik aday SHA'sı dondurulana kadar başlatılmaz |

## ŞİMDİ UYANDIRILACAK OTURUMLAR
- **Opus** (`team-b/opus-balance`, **RUNNING**): `bddae7a` üzerinden B2-01 geliştirici doğrulamasını tamamlayıp mühürlü aday SHA'yı yayımla.
- **Codex** (`team-b/codex-economy`, **REVISION_REQUIRED**): GitHub #2 Dot kesin kararı gereği `516f610` ve eski kanıtları koruyarak ayrı düzeltme adayında geçerli katkı aralığının tamamında azalan getiri + eşik geçişi testi + etkilenen H1 geliştirici kapılarını yeniden doğrula.
- *(**Neon** `team-b/b3-dalga1` `70f068e` v3 adayını yayımladı; düzeltilmiş Codex Köz adayı ve Opus mühürlü B2-01 adayı gelmeden B2 birleşimi başlatılmaz; B2 erken kapatılmaz.)*

## B4 → B5 izin kaydı
- B4 teknik kabul SHA / Yapıt / geri bildirim: Henüz başlamadı
- `WAIT_USER_B5` / kullanıcının açık "B5'e geç" komutu ve tarih: **`b5_permission: false`** — B4 tamamlandıktan sonra ekip durur; kullanıcının açık **"B5'e geç"** komutu ve güncel B4 teknik kabulü olmadan B5 başlamaz.

## Açık zorunlu kapılar
- **B2 (ERKEN KABUL YOK — CODEX `516f610` DÜZELTME BEKLİYOR [GitHub #2], OPUS `bddae7a` SÜRÜYOR, TÜM BAĞIMSIZ KAPILAR AÇIK):** Karar belgeleri `B2_OLCUM_TANIMI_NI2.md` (`0c24d83`+`6f23ca0`) ve `B2_KOZ_URUN_KARARI_H1.md` (`H1 = 0,30`); ikame holdout `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` (`02835df`, tohumlar gizli). GitHub #2 Dot kararı gereği `516f610` doğrudan birleşime alınmaz; Codex ayrı düzeltme adayında geçerli katkı aralığının tamamında azalan getiri ve eşik geçişi testini düzeltip etkilenen H1 kapılarını yeniden doğrulayacaktır. Birleşimde Neon paket üretimi + **gerçek PostgreSQL dahil eksiksiz tam regresyon (0 atlama, RC=0)** çalıştıracak; ardından dondurulmuş birleşik SHA üzerinde R28/R29 ayrı `54×200`, 45 solo aktör hamlesi, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, **H1 bağımsız `16×64 = 1.024` doğrulaması** + 3 H1 kapısı + tüm aralık azalan getiri negatif kontrolü, +5 Örs/Muska, 1024 replay ve güvenlik sözleşmesi bağımsız kabulden geçecek.
- **B3:** Dalga 1 Çekirdek Kapısı (`team-b/b3-dalga1` `e24f778` v2 GPT teknik ön kabulü; `70f068e` v3 Gemini 2-paket + EN `AKÇE→GOLD` güncel aday; bağımsız çekirdek kabulü AÇIK) → Dalga 2 → Dalga 3; 108/108 (üç dalgada, Rev3 dahil, ekran başına `≥85/100`, hedef `90/100`, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış. (Dalga 2 kabul kapısı değişmez; B2 kabulü öncesi integration'a alınmaz.)
- **B4:** Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik kabulü → `WAIT_USER_B5`.
- **B5–B6:** Yalnız kullanıcının açık **"B5'e geç"** komutu sonrası.
- **Kapsam Dışı:** Fiziksel Android ve iOS/Safari testleri (H-7) kullanıcı kararıyla tamamen **KAPSAM_DISI**dır (yapılmamıştır ve kabul engeli değildir).

## Bağımsız karar ve kanıt devri
- **B0:** `d2c80ddd39ad4111e647144ed78b75573396147c` (4.838.400 ölçüm + 1.088.640 turnuva sayacı, 320 ihlal: R28 1 / R29 319, 108/108 ham SHA doğrulandı) — **KAPANDI**, yeniden koşulmaz.
- **B1:** `6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı — **KAPANDI**, yeniden açılmaz.
- **Notlar (N1–N5):** `docs/B_KOORDINASYON/FAZ_KAPILARI.md` içinde kayıtlı; `1057/1057` doğrulanmadı; `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi; yeni kabul koşularında etkin girdi SHA, komut, ortam, tohum ve ham çıktı manifesti zorunludur.
