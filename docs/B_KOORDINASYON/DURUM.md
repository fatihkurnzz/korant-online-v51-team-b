# B EKİBİ DURUM — Neon tek yazar
Protokol SHA: `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` (`docs/B_KOORDINASYON/PROTOKOL.md`, V4.2)
B1 kabul SHA / güncel faz: Kabul edilen B1 kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f`, GPT onayı ile B1 KAPANDI) / Güncel Faz: **B2 (READY)**
Integration HEAD / aday: Belge-only V4.2 başlangıç commit'i `team-b/integration` HEAD (oyun kaynakları `6854423463f18d4d544b8460b22f137935c41d5f` ile birebir dondurulmuştur; Opus ve Codex aynı tabandan başlar)

| Rol | Dal/commit | Durum | Beklenen olay | Son checkpoint/kanıt | Sonraki komut |
|---|---|---|---|---|---|
| Neon | `team-b/integration` (belge-only) / `team-b/b3-hazirlik` (`8cc953d`) | STANDBY (A1 koşullu onay işlendi; mutlak Köz hedefi H1/H2 GPT/kullanıcı onayı + Opus/Codex B2 adayları bekleniyor) | Mutlak Köz arz hedefi (H1/H2) kullanıcı/GPT onayı (`B2_KOZ_MUTLAK_HEDEF_TEKLIFI.md`) + Opus `0c24d83` mühürlü adayı + Codex A1 kapanışı | `8cc953d` (B3 hazırlık), `d1a35e4` (NI-2a donduruldu), `B2_KOZ_MUTLAK_HEDEF_TEKLIFI.md`, Codex'e hedefli `modes.js`/`state.js` atandı | Mutlak Köz hedefi onaylanınca özgün kabul kapısını güncelle; Opus+Codex tamamlanmadan birleşik kabulü başlatma |
| Opus | `team-b/opus-balance` (`122560c`; K8–K9 `B2-A4`) | **RUNNING (NI-2a DONDURULDU)** | Dondurulmuş `0c24d83` NI-2(a) koşucusu ve `meydan-denge.js` atamasıyla B2-01 (`N=200` inceltme + KUR fren + R29) kalibrasyonunu tamamla (B2-A2 doğrudan üretime alınmaz; jamadar/arbalet çift telafi yok) | `122560c` (K8 uçurum duyarlılığı, `B2-A4` örneklenen zar hazırlık adayı) | `git fetch origin` → `0c24d83` ile B2-01 kalibrasyonunu ve mühürlü aday SHA'yı üret |
| Codex | `team-b/codex-economy` (`865c529`) | **UNBLOCKED / RUNNING (GPT A1 koşullu onay + hedefli `modes.js`/`state.js` atandı)** | Sabit noktalı birikim (`katki.js` + `modes.js` L542-548 + `state.js` L30, eski kayıt/`kozp` uyumlu) + Sv30/50/65 Nadir `+7/+5` tüm `%95 GA ⊆ [1,15, 1,30]` + XP `40/36/32/28 ± 1` + `8` blok (`512` yörünge) güçlendirilmiş ölçüm (eski sistem kıyaslaması raporda korunur; nihai mutlak arz hedefi H1/H2 kullanıcı/GPT onayıyla kilitlenecek) | `0c24d83`+`6f23ca0` (Dot KESİN KABUL), `b6bd019`+`354326f` (NI-1), `865c529` (54.618 katmanlı doğrulama, sabit nokta prototipi) | `git fetch origin` → A1 sabit nokta uygulamasını ve Sv30/50/65 Nadir `+7/+5` kalibrasyonunu ilerlet; nihai arz ölçeğini GPT/kullanıcı H1/H2 onayıyla kilitle |
| Sonnet (Opus alt ajanı; ayrı kullanıcı oturumu yok) | `claude/opus-55-developer-prep-5qkdws` (`c92b0b4`) | ACCEPT (B1) / STANDBY (B2) | Opus + Codex tamamlanmış birleşik aday SHA (dondurulmuş `0c24d83` koşucusu + `02835df` ikame holdout `ba30599b...71f75`, tohumlar kapalı) | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), `SHA256_KANIT.txt` 12/12 OK | Opus ve Codex adayları birleşmeden çağrılmaz; birleşim sonrası `04_SONNET_ALT_AJAN_GOREVI.txt` ile çalış |

## ŞİMDİ UYANDIRILACAK OTURUMLAR
- **Codex** (`team-b/codex-economy`, **UNBLOCKED — GPT A1 KOŞULLU ONAY**):
  - Hedefli dosya sahiplikleri verildi (`DOSYA_SAHIPLIK.csv`): `oyun-son/shared/modes.js` (yalnız Dünya Baskını `settle` Köz bloğu L542–548) ve `oyun-son/shared/state.js` (yalnız `kozr: 0` alanı L30).
  - Sabit noktalı birikimi (eski kayıt ve `kozp` uyumlu), rol adaletini, pozitif katılımı, içbükey azalan getiriyi ve ekipmanın gerçek katkı avantajını koruyarak uygula; **Sv30/50/65 Nadir `+7/+5` `%95 GA`'larının tamamını `[1,15, 1,30]` içine** al; **XP `40/36/32/28 ± 1`** korunsun; **eski `%50` sistemiyle kıyaslamayı rapordan kaldırma**.
  - Nihai mutlak Köz arz hedefi (`B2_KOZ_MUTLAK_HEDEF_TEKLIFI.md`: H1 `0,30` veya H2 `0,15` Köz/oyuncu/65 gün; `8` blok / `512` yörünge, `±%5` %95 GA) kullanıcı/GPT onayı gelene kadar özgün kabul kapısı açıktır.
- **Opus** (`team-b/opus-balance`, **RUNNING — NI-2(a) DONDURULDU**):
  - Dondurulmuş `0c24d83` düzeneğinde B2-01 kalibrasyonunu (`N=200`, KUR fren, R29) tamamlayıp mühürlü aday SHA'yı yayımla (**B2-A2 doğrudan üretime alınmayacak**; jamadar/arbalet çift telafi yok).
- *(Neon `team-b/b3-hazirlik` `8cc953d` hazır; mutlak Köz hedefi kullanıcı/GPT onayı ve Opus+Codex mühürlü adayları gelmeden B2 birleşik kabulünü başlatmaz. Ayrı Sonnet oturumu yoktur.)*

## B4 → B5 izin kaydı
- B4 teknik kabul SHA / Yapıt / geri bildirim: Henüz başlamadı
- `WAIT_USER_B5` / kullanıcının açık "B5'e geç" komutu ve tarih: **`b5_permission: false`** — B4 tamamlandıktan sonra ekip durur; kullanıcının açık **"B5'e geç"** komutu ve güncel B4 teknik kabulü olmadan B5 başlamaz.

## Açık zorunlu kapılar
- **B2 (ERKEN KABUL YOK — NI-2a DONDURULDU, A1 KOŞULLU ONAY, ÖZGÜN KÖZ KAPISI AÇIK):** Karar belgeleri `B2_OLCUM_TANIMI_NI2.md` (Dot KESİN KABUL `0c24d83`+`6f23ca0`) ve `B2_KOZ_MUTLAK_HEDEF_TEKLIFI.md` (H1/H2 kullanıcı/GPT onayı bekleniyor); etkin ikame bağımsız holdout taahhüdü `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` (`02835df`, tohumlar kapalı). Opus (`B2-01`) + Codex (`B2-02`) adayları tamamlanmadan birleşik kabul başlatılmaz; birleşimde dondurulmuş `0c24d83` ile R28 ve R29 ayrı `54×200`, 45 solo aktör hamlesi, PvE/Avcı/boss/grup, Premium `40/36/32/28 ± 1`, **Köz arzı `±%5` (%95 GA) + Sv30/50/65 Nadir `+7/+5` tüm GA `[1,15, 1,30]` (eski sistem kıyaslaması raporda korunur)**, +5 Örs/Muska, 1024 replay, gerçek PG + `savas_otorite.test.mjs`, 46+ tam regresyon.
- **B3:** Dalga 1 Çekirdek Kapısı (Çanta/Örs/savaş sonucu) → Dalga 2 → Dalga 3; 108/108 (`≥90/100`, hedef 95, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış. (`team-b/b3-hazirlik` `8cc953d` hazır; B2 kabulü öncesi integration'a alınmaz.)
- **B4:** Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik kabulü → `WAIT_USER_B5`.
- **B5–B6:** Yalnız kullanıcının açık **"B5'e geç"** komutu sonrası.
- **Kapsam Dışı:** Fiziksel Android ve iOS/Safari testleri (H-7) kullanıcı kararıyla tamamen **KAPSAM_DISI**dır (yapılmamıştır ve kabul engeli değildir).

## Bağımsız karar ve kanıt devri
- **B0:** `d2c80ddd39ad4111e647144ed78b75573396147c` (4.838.400 ölçüm + 1.088.640 turnuva sayacı, 320 ihlal: R28 1 / R29 319, 108/108 ham SHA doğrulandı) — **KAPANDI**, yeniden koşulmaz.
- **B1:** `6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı — **KAPANDI**, yeniden açılmaz.
- **Notlar (N1–N5):** `docs/B_KOORDINASYON/FAZ_KAPILARI.md` içinde kayıtlı; `1057/1057` doğrulanmadı; `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi; yeni kabul koşularında etkin girdi SHA, komut, ortam, tohum ve ham çıktı manifesti zorunludur.
