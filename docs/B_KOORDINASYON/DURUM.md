# B EKİBİ DURUM — Neon tek yazar
Protokol SHA: `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` (`docs/B_KOORDINASYON/PROTOKOL.md`, V4.2)
B1 kabul SHA / güncel faz: Kabul edilen B1 kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f`, GPT onayı ile B1 KAPANDI) / Güncel Faz: **B2 (READY)**
Integration HEAD / aday: Belge-only V4.2 başlangıç commit'i `team-b/integration` HEAD (oyun kaynakları `6854423463f18d4d544b8460b22f137935c41d5f` ile birebir dondurulmuştur; Opus ve Codex aynı tabandan başlar)

| Rol | Dal/commit | Durum | Beklenen olay | Son checkpoint/kanıt | Sonraki komut |
|---|---|---|---|---|---|
| Neon | `team-b/integration` (belge-only) / `team-b/b3-hazirlik` (`8cc953d`) | STANDBY (B3 hazırlık tamam; B2 adayları bekleniyor) | Codex NI-2(a) koşucu + Köz/Sv65 + `savas_otorite.test.mjs` ve Opus NI-2(a) kalibrasyon adayları | `8cc953d` (86/86+48/48+108/108 doğrulama, 11 WebP / 200 KB), `docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md`, `KOSU_KAYDI.csv` holdout taahhüdü | Dot koşucu dondurma sonrası Opus+Codex B2 adaylarını entegre et; B2 erken kabul yok |
| Opus | `team-b/opus-balance` (`3227a66` / `0d026c0`) | **UNBLOCKED / READY** | NI-1 (`oyun-son/shared/meydan-denge.js`) atandı; NI-2 `(a)` tanımıyla yeni düzenekte kalibrasyonu tamamla (B2-A2 doğrudan üretime alınmaz; jamadar/arbalet çift telafi yok) | `3227a66`, `0d026c0` (BULGULAR K1–K7, `NEON_ISTEK.md`, `CODEX_CAPRAZ.md`) | `git fetch origin` → Codex/Dot NI-2(a) dondurulmuş koşucusuyla B2-01 kalibrasyonunu ve mühürlü aday SHA'yı üret |
| Codex | `team-b/codex-economy` (`fa943c6`, checkpoint `c7b3f01`) | **UNBLOCKED / READY** | NI-1 (`test/sunucu/savas_otorite.test.mjs` etkisiz assertion düzeltmesi) + NI-2/CX-3 `(a)` koşucu düzeltmesi (deterministik `örnek×yuva` tohumlu yan stat → Dot dondurma) + **Köz toplam katkısı** ve **Sv65 Nadir +7/+5** açık görevleri (jamadar/arbalet çift telafi yok) | `fa943c6`, `c7b3f01` (Sv65 ekonomi, PG/Premium/Örs, R29 pilotu, Köz/Jamadar kanıtları) | `git fetch origin` → NI-2(a) koşucularını ve `savas_otorite.test.mjs`'i düzelt; Köz toplam katkısı ve Sv65 Nadir +7/+5 için güvenilir çözüm üret |
| Sonnet (Opus alt ajanı; ayrı kullanıcı oturumu yok) | `claude/opus-55-developer-prep-5qkdws` (`c92b0b4`) | ACCEPT (B1) / STANDBY (B2) | B2 birleşik dondurulmuş aday SHA + Dot onaylı NI-2(a) koşucusu + ikame holdout taahhüdü (`ba30599b...71f75`) | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), `SHA256_KANIT.txt` 12/12 OK | Opus tarafından B2 birleşik aday denetimi için çağrıldığında `docs/B_KOORDINASYON/ROLLER/04_SONNET_ALT_AJAN_GOREVI.txt` ile çalış |

## ŞİMDİ UYANDIRILACAK OTURUMLAR
- **Codex** (`team-b/codex-economy`, **UNBLOCKED**):
  1. **NI-2/CX-3 `(a)` (öncelikli — Opus'un yeni düzenek kalibrasyonu ve Dot dondurması için):** `test/denge/r28_actual.mjs` ve `tools/denge/meydan_kalibre.mjs` koşucularında nadir/eşsiz eşya yan statlarını gerçek oyun dağılımına uygun, deterministik `örnek×yuva` tohumlarıyla örnekleyecek şekilde düzelt; eşit bütçe, `54×200`, seçim tohumları, özgün eşikler ve `45` solo aktör hamlesini koru; B0 tarihsel kanıtına dokunma.
  2. **NI-1:** `test/sunucu/savas_otorite.test.mjs` içindeki etkisiz assertion'ı düzelt.
  3. **Açık B2-02 görevleri:** **Köz toplam katkısı** (kabul bandı `0,95–1,05`, %95 GA) ve **Sv65 Nadir +7/+5** başarısızlıkları için güvenilir çözüm geliştir; jamadar/arbalet için çift taraflı telafi yapma.
- **Opus** (`team-b/opus-balance`, **UNBLOCKED**):
  1. **NI-1:** `oyun-son/shared/meydan-denge.js` dosyası Opus'a atandı (Rehber metni, `cap 0.2` ve `ww=0` korunur).
  2. **NI-2 `(a)`:** GPT teknik tercihi `(a)` onaylandı; **B2-A2 doğrudan üretime alınmayacak**. Codex koşucu güncellemesi + Dot ölçüm tanımı dondurmasıyla yeni düzenekte B2-01 kalibrasyonunu tamamla; jamadar/arbalet için çift taraflı telafi yapma.
- *(Neon `team-b/b3-hazirlik` `8cc953d` hazırlığını tamamladı; B2 teknik kabulü olmadan B3 entegrasyonu yapılmaz. Ayrı Sonnet oturumu yoktur.)*

## B4 → B5 izin kaydı
- B4 teknik kabul SHA / Yapıt / geri bildirim: Henüz başlamadı
- `WAIT_USER_B5` / kullanıcının açık "B5'e geç" komutu ve tarih: **`b5_permission: false`** — B4 tamamlandıktan sonra ekip durur; kullanıcının açık **"B5'e geç"** komutu ve güncel B4 teknik kabulü olmadan B5 başlamaz.

## Açık zorunlu kapılar
- **B2 (ERKEN KABUL YOK):** Karar belgesi `docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md`; etkin ikame bağımsız holdout taahhüdü `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` (`KOSU_KAYDI.csv`, eski `83c6ca1b...` silinmeden `GEÇERSİZ` işaretlendi, tohumlar istenmez). Opus (`B2-01`) + Codex (`B2-02`) birleşik adayında Dot onaylı NI-2 `(a)` ölçüm tanımıyla R28 ve R29 ayrı `54×200` (R29 ≥10 seçim tohumu, eşit bütçe, özgün eşikler), 45 solo aktör hamlesi, PvE/Avcı/boss/grup, Premium 40/36/32/28±1, **Köz toplam katkısı ±%5 (%95 GA) ve Sv65 Nadir +7/+5**, +5 Örs/Muska, 1024 replay, gerçek PG + `savas_otorite.test.mjs` güvenlik sözleşmesi, 46+ tam regresyon.
- **B3:** Dalga 1 Çekirdek Kapısı (Çanta/Örs/savaş sonucu) → Dalga 2 → Dalga 3; 108/108 (`≥90/100`, hedef 95, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış. (`team-b/b3-hazirlik` `8cc953d` hazır; B2 kabulü öncesi integration'a alınmaz.)
- **B4:** Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik kabulü → `WAIT_USER_B5`.
- **B5–B6:** Yalnız kullanıcının açık **"B5'e geç"** komutu sonrası.
- **Kapsam Dışı:** Fiziksel Android ve iOS/Safari testleri (H-7) kullanıcı kararıyla tamamen **KAPSAM_DISI**dır (yapılmamıştır ve kabul engeli değildir).

## Bağımsız karar ve kanıt devri
- **B0:** `d2c80ddd39ad4111e647144ed78b75573396147c` (4.838.400 ölçüm + 1.088.640 turnuva sayacı, 320 ihlal: R28 1 / R29 319, 108/108 ham SHA doğrulandı) — **KAPANDI**, yeniden koşulmaz.
- **B1:** `6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı — **KAPANDI**, yeniden açılmaz.
- **Notlar (N1–N5):** `docs/B_KOORDINASYON/FAZ_KAPILARI.md` içinde kayıtlı; `1057/1057` doğrulanmadı; `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi; yeni kabul koşularında etkin girdi SHA, komut, ortam, tohum ve ham çıktı manifesti zorunludur.
