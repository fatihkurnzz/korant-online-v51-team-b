# B EKİBİ DURUM — Neon tek yazar
Protokol SHA: `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` (`docs/B_KOORDINASYON/PROTOKOL.md`, V4.2)
B1 kabul SHA / güncel faz: Kabul edilen B1 kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f`, GPT onayı ile B1 KAPANDI) / Güncel Faz: **B2 (READY)**
Integration HEAD / aday: Belge-only V4.2 başlangıç commit'i `team-b/integration` HEAD (oyun kaynakları `6854423463f18d4d544b8460b22f137935c41d5f` ile birebir dondurulmuştur; Opus ve Codex aynı tabandan başlar)

| Rol | Dal/commit | Durum | Beklenen olay | Son checkpoint/kanıt | Sonraki komut |
|---|---|---|---|---|---|
| Neon | `team-b/integration` (belge-only başlangıç) → `team-b/b3-hazirlik` | RUNNING | B2 paralelinde `team-b/b3-hazirlik` dalında 86/48 varlık bayt doğrulaması ve Çekirdek prototipi | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), V4.2 `docs/B_KOORDINASYON/*` yayımlandı | B3 hazırlık dalını yürüt; Opus/Codex B2 adayları hazır olunca entegrasyon |
| Opus | `team-b/opus-balance` (taban: `6854423` / güncel belge-only HEAD) | READY | B2-01 savaş/AI/denge geliştirme + hedefli kalibrasyon (`battle.js`/`skills.js`/`bots.js`/`paths.js`) | `docs/B0_R28_R29_KANIT/` (`d2c80dd`), `docs/B_KOORDINASYON/TEKNIK_DAYANAK/01_SAVAS_ONCELIK_ANALIZI.txt` | `git fetch origin` sonrası B2-01 üretim dalını başlat |
| Codex | `team-b/codex-economy` (taban: `6854423` / güncel belge-only HEAD) | READY | B2-02 ekonomi/premium/Köz geliştirme (`items.js`, `katki.js`, ekonomi) + fikstür/koşucu desteği | `docs/B0_R28_R29_KANIT/` (`d2c80dd`), `docs/B_KOORDINASYON/TEKNIK_DAYANAK/02_EKONOMI_MEKANIK_DENETIMI.txt` | `git fetch origin` sonrası B2-02 üretim dalını başlat |
| Sonnet (Opus alt ajanı; ayrı kullanıcı oturumu yok) | `claude/opus-55-developer-prep-5qkdws` (`c92b0b4`) | ACCEPT (B1) / STANDBY (B2) | B2 birleşik dondurulmuş aday SHA + GPT/Dot holdout tohum commitment'ı | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), `SHA256_KANIT.txt` 12/12 OK | Opus tarafından B2 birleşik aday denetimi için çağrıldığında `docs/B_KOORDINASYON/ROLLER/04_SONNET_ALT_AJAN_GOREVI.txt` ile çalış |

## ŞİMDİ UYANDIRILACAK OTURUMLAR
- **Opus** (`team-b/opus-balance`, B2-01 READY)
- **Codex** (`team-b/codex-economy`, B2-02 READY)
- *(Neon kendi `team-b/b3-hazirlik` paralel hazırlığına otomatik devam eder; ayrı Sonnet oturumu yoktur.)*

## B4 → B5 izin kaydı
- B4 teknik kabul SHA / Yapıt / geri bildirim: Henüz başlamadı
- `WAIT_USER_B5` / kullanıcının açık "B5'e geç" komutu ve tarih: **`b5_permission: false`** — B4 tamamlandıktan sonra ekip durur; kullanıcının açık **"B5'e geç"** komutu ve güncel B4 teknik kabulü olmadan B5 başlamaz.

## Açık zorunlu kapılar
- **B2:** Opus (`B2-01`) + Codex (`B2-02`) birleşik adayında R28 ve R29 ayrı `54×200` (R29 en az 10 ayrı seçim tohumu, GPT/Dot bağımsız holdout), 45 solo aktör hamlesi, PvE/Avcı/boss/grup savaşları, Premium 40/36/32/28±1, Köz ±%5 (%95 GA), +5 Örs/Muska, 1024 replay, gerçek PG + güvenlik sözleşmesi, 46+ tam regresyon.
- **B3:** Dalga 1 Çekirdek Kapısı (Çanta/Örs/savaş sonucu) → Dalga 2 → Dalga 3; 108/108 (`≥90/100`, hedef 95, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış.
- **B4:** Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik kabulü → `WAIT_USER_B5`.
- **B5–B6:** Yalnız kullanıcının açık **"B5'e geç"** komutu sonrası.
- **Kapsam Dışı:** Fiziksel Android ve iOS/Safari testleri (H-7) kullanıcı kararıyla tamamen **KAPSAM_DISI**dır (yapılmamıştır ve kabul engeli değildir).

## Bağımsız karar ve kanıt devri
- **B0:** `d2c80ddd39ad4111e647144ed78b75573396147c` (4.838.400 ölçüm + 1.088.640 turnuva sayacı, 320 ihlal: R28 1 / R29 319, 108/108 ham SHA doğrulandı) — **KAPANDI**, yeniden koşulmaz.
- **B1:** `6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı — **KAPANDI**, yeniden açılmaz.
- **Notlar (N1–N5):** `docs/B_KOORDINASYON/FAZ_KAPILARI.md` içinde kayıtlı; `1057/1057` doğrulanmadı; `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi; yeni kabul koşularında etkin girdi SHA, komut, ortam, tohum ve ham çıktı manifesti zorunludur.
