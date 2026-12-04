# B EKİBİ DURUM — Neon tek yazar
Protokol SHA: `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` (`docs/B_KOORDINASYON/PROTOKOL.md`, V4.2)
B1 kabul SHA / güncel faz: Kabul edilen B1 kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f`, GPT onayı ile B1 KAPANDI) / Güncel Faz: **B2 (READY)**
Integration HEAD / aday: Belge-only V4.2 başlangıç commit'i `team-b/integration` HEAD (oyun kaynakları `6854423463f18d4d544b8460b22f137935c41d5f` ile birebir dondurulmuştur; Opus ve Codex aynı tabandan başlar)

| Rol | Dal/commit | Durum | Beklenen olay | Son checkpoint/kanıt | Sonraki komut |
|---|---|---|---|---|---|
| Neon | `team-b/integration` (belge-only) / `team-b/b3-hazirlik` (`8cc953d`) | STANDBY (Codex `516f610`/`c3e0bed` incelendi; Opus mühürlü adayı bekleniyor; B2 AÇIK) | Opus mühürlü B2-01 aday SHA'sı (`team-b/opus-balance`) | `8cc953d` (B3 hazırlık), `d1a35e4` (NI-2a donduruldu), `e13eead` (H1 kararı), Codex `516f610` (`1071/1071` SHA OK) + `c3e0bed` (`57/57` SHA OK) + `NEON_H1_BIRIM_UYUM.patch` denetlendi | Opus mühürlü adayını teslim edene kadar birleşik kabulü başlatma; birleşimde `NEON_H1_BIRIM_UYUM.patch` + paket üretimi + gerçek PostgreSQL dahil eksiksiz tam regresyon (RC=0, atlama=0) |
| Opus | `team-b/opus-balance` (`0dd53d9`; `B2-A5` → `B2-A8` sürüyor) | **RUNNING (NI-2a `0c24d83` alındı; mühürlü aday hazırlanıyor)** | `B2-A8` → KUR freni → R28/R29 + PvE/Avcı/boss/grup/1024 replay → mühürlü B2-01 aday SHA (B2-A2/A3/A6/A7 reddedildi; jamadar/arbalet çift telafi yok) | `0dd53d9` (dondurulmuş `0c24d83` 5/5 SHA doğrulandı, K10–K11, `B2-A5`) | İkinci N=200 inceltme (`B2-A8`) + KUR + R28/R29 geliştirici doğrulamasını tamamlayıp mühürlü B2-01 aday SHA'yı yayımla |
| Codex | `team-b/codex-economy` (kaynak `516f610`, kanıt `c3e0bed`) | **READY_FOR_MERGE (Geliştirici adayı mühürlü; bağımsız kabul AÇIK)** | Neon birleşik aday SHA'sı (Opus mühürlü adayı sonrası) + Sonnet `16×64 = 1.024` H1 bağımsız doğrulaması | `516f610` (`katki.js`/`modes.js`/`state.js` sahiplik uyumlu; `1071/1071` SHA OK), `c3e0bed` (`KOZ_H1_RAPOR.md`, `57/57` SHA OK): Kapı 1 `0,30105` [`0,29793–0,30417`], Kapı 2 uzman `1,170` (maks hücre `1,471`), Nadir `+7/+5` Sv30/50/65 `[1,258–1,273 / 1,248–1,265 / 1,164–1,178]`, XP `39,08/36,70/31,50/27,67`, Kapı 3 `12×365` defter + Normal düşük 14. gün `Sv48 4-3` tekrarlanabilir rota | Opus mühürlü adayı gelene kadar bekle; birleşimde gerçek PG dahil tam regresyon zorunlu (`NEON_H1_BIRIM_UYUM.patch` Neon'da) |
| Sonnet (Opus alt ajanı; ayrı kullanıcı oturumu yok) | `claude/opus-55-developer-prep-5qkdws` (`c92b0b4`) | ACCEPT (B1) / STANDBY (B2) | Opus + Codex birleşik dondurulmuş aday SHA + `0c24d83` + ikame holdout (`ba30599b...71f75`) + **Köz H1 `16×64 = 1.024` yörünge** (birim=blok, gizli tohumlar) | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), `SHA256_KANIT.txt` 12/12 OK | Opus ve Codex birleşik aday SHA'sı dondurulana kadar başlatılmaz |

## ŞİMDİ UYANDIRILACAK OTURUMLAR
- **Opus** (`team-b/opus-balance`, **RUNNING**): `0dd53d9` üzerinden `B2-A8` + KUR freni + R28/R29 + PvE/Avcı/boss/grup/1024 replay geliştirici doğrulamasını tamamlayıp mühürlü B2-01 aday SHA'yı yayımla.
- *(**Codex** `516f610` / `c3e0bed` geliştirici adayını mühürledi; **Neon** `team-b/b3-hazirlik` `8cc953d` hazır ve Opus mühürlü adayını bekliyor. Opus teslim edene kadar birleşik kabul başlatılmaz; B2 erken kapatılmaz.)*

## B4 → B5 izin kaydı
- B4 teknik kabul SHA / Yapıt / geri bildirim: Henüz başlamadı
- `WAIT_USER_B5` / kullanıcının açık "B5'e geç" komutu ve tarih: **`b5_permission: false`** — B4 tamamlandıktan sonra ekip durur; kullanıcının açık **"B5'e geç"** komutu ve güncel B4 teknik kabulü olmadan B5 başlamaz.

## Açık zorunlu kapılar
- **B2 (ERKEN KABUL YOK — CODEX `516f610`/`c3e0bed` MÜHÜRLÜ, OPUS `0dd53d9` SÜRÜYOR, TÜM BAĞIMSIZ KAPILAR AÇIK):** Karar belgeleri `B2_OLCUM_TANIMI_NI2.md` (`0c24d83`+`6f23ca0`) ve `B2_KOZ_URUN_KARARI_H1.md` (`H1 = 0,30`); ikame holdout `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` (`02835df`, tohumlar gizli). Birleşimde Neon `NEON_H1_BIRIM_UYUM.patch` (`test/birim/katki.mjs` + `test/birim/xp_goc.mjs`, denetlendi) + paket üretimi + **gerçek PostgreSQL dahil eksiksiz tam regresyon (0 atlama, RC=0)** çalıştıracak; ardından dondurulmuş birleşik SHA üzerinde R28/R29 ayrı `54×200`, 45 solo aktör hamlesi, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, **H1 bağımsız `16×64 = 1.024` doğrulaması** + 3 H1 kapısı, +5 Örs/Muska, 1024 replay ve güvenlik sözleşmesi bağımsız kabulden geçecek.
- **B3:** Dalga 1 Çekirdek Kapısı (Çanta/Örs/savaş sonucu) → Dalga 2 → Dalga 3; 108/108 (`≥90/100`, hedef 95, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış. (`team-b/b3-hazirlik` `8cc953d` hazır; B2 kabulü öncesi integration'a alınmaz.)
- **B4:** Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik kabulü → `WAIT_USER_B5`.
- **B5–B6:** Yalnız kullanıcının açık **"B5'e geç"** komutu sonrası.
- **Kapsam Dışı:** Fiziksel Android ve iOS/Safari testleri (H-7) kullanıcı kararıyla tamamen **KAPSAM_DISI**dır (yapılmamıştır ve kabul engeli değildir).

## Bağımsız karar ve kanıt devri
- **B0:** `d2c80ddd39ad4111e647144ed78b75573396147c` (4.838.400 ölçüm + 1.088.640 turnuva sayacı, 320 ihlal: R28 1 / R29 319, 108/108 ham SHA doğrulandı) — **KAPANDI**, yeniden koşulmaz.
- **B1:** `6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı — **KAPANDI**, yeniden açılmaz.
- **Notlar (N1–N5):** `docs/B_KOORDINASYON/FAZ_KAPILARI.md` içinde kayıtlı; `1057/1057` doğrulanmadı; `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi; yeni kabul koşularında etkin girdi SHA, komut, ortam, tohum ve ham çıktı manifesti zorunludur.
