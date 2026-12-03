# B EKİBİ DURUM — Neon tek yazar
Protokol SHA: `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` (`docs/B_KOORDINASYON/PROTOKOL.md`, V4.2)
B1 kabul SHA / güncel faz: Kabul edilen B1 kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f`, GPT onayı ile B1 KAPANDI) / Güncel Faz: **B2 (READY)**
Integration HEAD / aday: Belge-only V4.2 başlangıç commit'i `team-b/integration` HEAD (oyun kaynakları `6854423463f18d4d544b8460b22f137935c41d5f` ile birebir dondurulmuştur; Opus ve Codex aynı tabandan başlar)

| Rol | Dal/commit | Durum | Beklenen olay | Son checkpoint/kanıt | Sonraki komut |
|---|---|---|---|---|---|
| Neon | `team-b/integration` (belge-only) / `team-b/b3-hazirlik` (`8cc953d`) | STANDBY (NI-2a DONDURULDU; Köz için GPT kararı + Opus B2-01 adayı bekleniyor) | Toplam Köz için GPT kararı (`B2_KOZ_KARAR_TEKLIFI.md`) + Opus `0c24d83` mühürlü adayı + Codex Köz kapanışı | `8cc953d` (B3 hazırlık), `d1a35e4` (NI-2a donduruldu), `B2_KOZ_KARAR_TEKLIFI.md` (GPT'ye sunuldu; onaysız kural değişikliği yok) | GPT Köz kararını işleyip gerekli dosya sahipliklerini ata; Opus+Codex tamamlanmadan birleşik kabulü başlatma |
| Opus | `team-b/opus-balance` (`122560c`; K8–K9 `B2-A4`) | **RUNNING (NI-2a DONDURULDU)** | Dondurulmuş `0c24d83` NI-2(a) koşucusu ve `meydan-denge.js` atamasıyla B2-01 (`N=200` inceltme + KUR fren + R29) kalibrasyonunu tamamla (B2-A2 doğrudan üretime alınmaz; jamadar/arbalet çift telafi yok) | `122560c` (K8 uçurum duyarlılığı, `B2-A4` örneklenen zar hazırlık adayı) | `git fetch origin` → `0c24d83` ile B2-01 kalibrasyonunu ve mühürlü aday SHA'yı üret |
| Codex | `team-b/codex-economy` (`865c529`; `KOZ_KOK_RAPOR.md`, `KOZ_NEON_KARAR.md`) | **BLOCKED (Toplam Köz için GPT kararı bekleniyor)** | GPT Köz kararı (`B2_KOZ_KARAR_TEKLIFI.md`) ve gerekirse Neon `modes.js`/`state.js` hedefli ataması sonrası toplam Köz + Sv65 Nadir +7/+5 kapanışı | `0c24d83`+`6f23ca0` (Dot KESİN KABUL), `b6bd019`+`354326f` (NI-1), `865c529` (54.618 katmanlı doğrulama, sabit nokta prototipi) | GPT Köz kararı ve Neon dosya ataması gelince Köz kalibrasyonunu kapatıp mühürlü B2-02 aday SHA'sını yayımla |
| Sonnet (Opus alt ajanı; ayrı kullanıcı oturumu yok) | `claude/opus-55-developer-prep-5qkdws` (`c92b0b4`) | ACCEPT (B1) / STANDBY (B2) | Opus + Codex tamamlanmış birleşik aday SHA (dondurulmuş `0c24d83` koşucusu + `02835df` ikame holdout `ba30599b...71f75`, tohumlar kapalı) | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), `SHA256_KANIT.txt` 12/12 OK | Opus ve Codex adayları birleşmeden çağrılmaz; birleşim sonrası `04_SONNET_ALT_AJAN_GOREVI.txt` ile çalış |

## ŞİMDİ UYANDIRILACAK OTURUMLAR
- **Opus** (`team-b/opus-balance`, **UNBLOCKED — NI-2(a) DONDURULDU**):
  - Dot `0c24d83` koşucusuna ve `6f23ca0` ham kanıtına **KESİN KABUL** verdi; NI-2(a) ölçüm tanımı donduruldu.
  - `oyun-son/shared/meydan-denge.js` atamasıyla birlikte dondurulmuş `0c24d83` düzeneğinde B2-01 kalibrasyonunu tamamlayıp mühürlü aday SHA'yı yayımla (**B2-A2 doğrudan üretime alınmayacak**; jamadar/arbalet çift telafi yok).
- **Codex** (`team-b/codex-economy`, **RUNNING**):
  - NI-2(a) koşucusu (`0c24d83`+`6f23ca0`) Dot tarafından kesin kabul edilip donduruldu; NI-1 (`b6bd019`+`354326f`) dalda hazır.
  - Açık görevler olan **Köz toplam katkısı** (shard 2/4 `8d87e84` devam ediyor) ve **Sv65 Nadir +7/+5** çözümünü tamamlayıp mühürlü B2-02 aday SHA'sını yayımla.
- *(Neon `team-b/b3-hazirlik` `8cc953d` hazır; Opus ve Codex adayları tamamlanmadan birleşik kabulü başlatmaz. Ayrı Sonnet oturumu yoktur.)*

## B4 → B5 izin kaydı
- B4 teknik kabul SHA / Yapıt / geri bildirim: Henüz başlamadı
- `WAIT_USER_B5` / kullanıcının açık "B5'e geç" komutu ve tarih: **`b5_permission: false`** — B4 tamamlandıktan sonra ekip durur; kullanıcının açık **"B5'e geç"** komutu ve güncel B4 teknik kabulü olmadan B5 başlamaz.

## Açık zorunlu kapılar
- **B2 (ERKEN KABUL YOK — NI-2a DONDURULDU):** Karar belgesi `docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md` (Dot KESİN KABUL: `0c24d83` + `6f23ca0`); etkin ikame bağımsız holdout taahhüdü `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` (`02835df`, tohumlar kapalı; eski `83c6ca1b...` silinmeden `GEÇERSİZ`). Opus (`B2-01`) + Codex (`B2-02`) adayları tamamlanmadan birleşik kabul başlatılmaz; birleşimde dondurulmuş `0c24d83` ile R28 ve R29 ayrı `54×200` (R29 ≥10 seçim tohumu, eşit bütçe, özgün eşikler), 45 solo aktör hamlesi, PvE/Avcı/boss/grup, Premium 40/36/32/28±1, **Köz toplam katkısı ±%5 (%95 GA) ve Sv65 Nadir +7/+5**, +5 Örs/Muska, 1024 replay, gerçek PG + `savas_otorite.test.mjs`, 46+ tam regresyon.
- **B3:** Dalga 1 Çekirdek Kapısı (Çanta/Örs/savaş sonucu) → Dalga 2 → Dalga 3; 108/108 (`≥90/100`, hedef 95, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış. (`team-b/b3-hazirlik` `8cc953d` hazır; B2 kabulü öncesi integration'a alınmaz.)
- **B4:** Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik kabulü → `WAIT_USER_B5`.
- **B5–B6:** Yalnız kullanıcının açık **"B5'e geç"** komutu sonrası.
- **Kapsam Dışı:** Fiziksel Android ve iOS/Safari testleri (H-7) kullanıcı kararıyla tamamen **KAPSAM_DISI**dır (yapılmamıştır ve kabul engeli değildir).

## Bağımsız karar ve kanıt devri
- **B0:** `d2c80ddd39ad4111e647144ed78b75573396147c` (4.838.400 ölçüm + 1.088.640 turnuva sayacı, 320 ihlal: R28 1 / R29 319, 108/108 ham SHA doğrulandı) — **KAPANDI**, yeniden koşulmaz.
- **B1:** `6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı — **KAPANDI**, yeniden açılmaz.
- **Notlar (N1–N5):** `docs/B_KOORDINASYON/FAZ_KAPILARI.md` içinde kayıtlı; `1057/1057` doğrulanmadı; `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi; yeni kabul koşularında etkin girdi SHA, komut, ortam, tohum ve ham çıktı manifesti zorunludur.
