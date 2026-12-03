# B EKİBİ DURUM — Neon tek yazar
Protokol SHA: `f870f13b5e5493dc1602b229bb5fd2a946a5f93ad6bae4e0d27a0966eace7268` (`docs/B_KOORDINASYON/PROTOKOL.md`, V4.2)
B1 kabul SHA / güncel faz: Kabul edilen B1 kaynak tabanı `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f`, GPT onayı ile B1 KAPANDI) / Güncel Faz: **B2 (READY)**
Integration HEAD / aday: Belge-only V4.2 başlangıç commit'i `team-b/integration` HEAD (oyun kaynakları `6854423463f18d4d544b8460b22f137935c41d5f` ile birebir dondurulmuştur; Opus ve Codex aynı tabandan başlar)

| Rol | Dal/commit | Durum | Beklenen olay | Son checkpoint/kanıt | Sonraki komut |
|---|---|---|---|---|---|
| Neon | `team-b/integration` (belge-only) / `team-b/b3-hazirlik` (`8cc953d`) | STANDBY (Köz H1 kesin ürün kararı işlendi; Opus+Codex B2 adayları bekleniyor; B2 AÇIK) | Opus `0c24d83` mühürlü B2-01 adayı + Codex H1 3-kapılı mühürlü B2-02 adayı | `8cc953d` (B3 hazırlık), `d1a35e4` (NI-2a donduruldu), `B2_KOZ_URUN_KARARI_H1.md` (H1=`0,30` kesin karar, 3 kapı, `16×64=1.024` Sonnet doğrulaması) | Opus ve Codex mühürlü adayları gelince birleşik aday SHA'yı dondur; bu karar B2'yi kapatmaz |
| Opus | `team-b/opus-balance` (`122560c`; K8–K9 `B2-A4`) | **RUNNING (NI-2a DONDURULDU)** | Dondurulmuş `0c24d83` NI-2(a) koşucusu ve `meydan-denge.js` atamasıyla B2-01 (`N=200` inceltme + KUR fren + R29) kalibrasyonunu tamamla (B2-A2 doğrudan üretime alınmaz; jamadar/arbalet çift telafi yok) | `122560c` (K8 uçurum duyarlılığı, `B2-A4` örneklenen zar hazırlık adayı) | `git fetch origin` → `0c24d83` ile B2-01 kalibrasyonunu ve mühürlü aday SHA'yı üret |
| Codex | `team-b/codex-economy` (`865c529`) | **UNBLOCKED / RUNNING (H1=`0,30` KESİN ÜRÜN KARARI — 3 KABUL KAPISI AÇIK)** | `B2_KOZ_URUN_KARARI_H1.md` 3 kapısını kapat: (1) kişisel katkı blok `%95 GA ⊆ [0,285; 0,315]` (eski `%50` eşlenmiş raporda kalır), (2) uzmanlık en yüksek/en düşük `≤ 1,50` + 8×4×2 dağılım + Sv30/50/65 Nadir `+7/+5` `[1,15; 1,30]` + XP `40/36/32/28 ± 1`, (3) botsuz düşük/orta/yüksek sunucu `65/180/365` defter + baraj=`0` Normal 65g `≥1` tam Köz tekrarlanabilir rotası (kaynak/Örs kuralı değiştirilmez) | `0c24d83`+`6f23ca0` (Dot KESİN KABUL), `b6bd019`+`354326f` (NI-1), `865c529` (54.618 katmanlı doğrulama, sabit nokta prototipi) | `git fetch origin` → `B2_KOZ_URUN_KARARI_H1.md` doğrultusunda sabit nokta + 3 kapıyı kapatıp mühürlü B2-02 aday SHA'sını yayımla |
| Sonnet (Opus alt ajanı; ayrı kullanıcı oturumu yok) | `claude/opus-55-developer-prep-5qkdws` (`c92b0b4`) | ACCEPT (B1) / STANDBY (B2) | Dondurulmuş birleşik aday SHA + `0c24d83` + ikame holdout (`ba30599b...71f75`) + **Köz H1 `16` yeni bağımsız blok × `64` = `1.024` yörünge** (birim=blok, gizli tohumlar) | `docs/B1_KAPANIS_6854423_DENETIMI.md` (`c92b0b4`), `SHA256_KANIT.txt` 12/12 OK | Birleşik aday SHA, koşucular, takvim, ağırlıklar ve ölçütler dondurulunca `04_SONNET_ALT_AJAN_GOREVI.txt` + `B2_KOZ_URUN_KARARI_H1.md` ile çalış |

## ŞİMDİ UYANDIRILACAK OTURUMLAR
- **Codex** (`team-b/codex-economy`, **UNBLOCKED — H1=`0,30` KESİN ÜRÜN KARARI**):
  - `docs/B_KOORDINASYON/B2_KOZ_URUN_KARARI_H1.md` kesinleşti (H2 reddedildi; hedefli `modes.js` L542–548 ve `state.js` L30 sahipliği geçerli).
  - Üç kabul kapısını tamamla: (1) kişisel katkı blok `%95 GA ⊆ [0,285; 0,315]` (eski `%50` eşlenmiş raporda kalır), (2) uzmanlık en yüksek/en düşük `≤ 1,50` (yalnız ölçekleme yetmez; 8×4×2 dağılım ayrı), Sv30/50/65 Nadir `+7/+5 ∈ [1,15; 1,30]`, XP `40/36/32/28 ± 1`, (3) botsuz düşük/orta/yüksek sunucularda `65/180/365` gün kaynak–harcama–bakiye defteri + baraj=`0` Normal 65g `≥ 1` tam Köz tekrarlanabilir rotası (kaynak/Örs kuralı değiştirilmez).
- **Opus** (`team-b/opus-balance`, **RUNNING — NI-2(a) DONDURULDU**):
  - Dondurulmuş `0c24d83` düzeneğinde B2-01 kalibrasyonunu (`N=200`, KUR fren, R29) tamamlayıp mühürlü aday SHA'yı yayımla (**B2-A2 doğrudan üretime alınmayacak**; jamadar/arbalet çift telafi yok).
- *(Neon `team-b/b3-hazirlik` `8cc953d` hazır; Opus+Codex mühürlü adayları gelmeden B2 birleşik kabulünü başlatmaz. Ayrı Sonnet oturumu yoktur.)*

## B4 → B5 izin kaydı
- B4 teknik kabul SHA / Yapıt / geri bildirim: Henüz başlamadı
- `WAIT_USER_B5` / kullanıcının açık "B5'e geç" komutu ve tarih: **`b5_permission: false`** — B4 tamamlandıktan sonra ekip durur; kullanıcının açık **"B5'e geç"** komutu ve güncel B4 teknik kabulü olmadan B5 başlamaz.

## Açık zorunlu kapılar
- **B2 (ERKEN KABUL YOK — NI-2a DONDURULDU, KÖZ H1=`0,30` KESİN KARAR, B2-02 VE B2 AÇIK):** Karar belgeleri `B2_OLCUM_TANIMI_NI2.md` (`0c24d83`+`6f23ca0`) ve `B2_KOZ_URUN_KARARI_H1.md` (`H1 = 0,30` yalnız Dünya Baskını kişisel katkı; H2 red); etkin ikame holdout `ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75` (`02835df`, tohumlar gizli). Birleşik aday SHA'da: R28/R29 ayrı `54×200`, 45 solo aktör hamlesi, PvE/Avcı/boss/grup, XP `40/36/32/28 ± 1`, **Köz H1 3 kapısı (`[0,285; 0,315]` blok `%95 GA`, uzmanlık `≤ 1,50`, Sv30/50/65 Nadir `+7/+5 ∈ [1,15; 1,30]`, `65/180/365` defter + baraj=`0` Normal 65g `≥1` Köz rotası; Sonnet `16×64 = 1.024` yörünge; eski `%50` eşlenmiş raporda kalır)**, +5 Örs/Muska, 1024 replay, PG+`savas_otorite.test.mjs`, 46+ tam regresyon.
- **B3:** Dalga 1 Çekirdek Kapısı (Çanta/Örs/savaş sonucu) → Dalga 2 → Dalga 3; 108/108 (`≥90/100`, hedef 95, `RUBRIK.md`), 17 doğru durum, 21 tarihsel çekim, 115 ses/animasyon, 32 kapanış. (`team-b/b3-hazirlik` `8cc953d` hazır; B2 kabulü öncesi integration'a alınmaz.)
- **B4:** Özel Yapıt (H-4 dahil), `sandbox_test.js` + `b0_rota_guncel.js` gerçek uçtan uca koşuları, ekip oynanabilirlik kabulü → `WAIT_USER_B5`.
- **B5–B6:** Yalnız kullanıcının açık **"B5'e geç"** komutu sonrası.
- **Kapsam Dışı:** Fiziksel Android ve iOS/Safari testleri (H-7) kullanıcı kararıyla tamamen **KAPSAM_DISI**dır (yapılmamıştır ve kabul engeli değildir).

## Bağımsız karar ve kanıt devri
- **B0:** `d2c80ddd39ad4111e647144ed78b75573396147c` (4.838.400 ölçüm + 1.088.640 turnuva sayacı, 320 ihlal: R28 1 / R29 319, 108/108 ham SHA doğrulandı) — **KAPANDI**, yeniden koşulmaz.
- **B1:** `6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı — **KAPANDI**, yeniden açılmaz.
- **Notlar (N1–N5):** `docs/B_KOORDINASYON/FAZ_KAPILARI.md` içinde kayıtlı; `1057/1057` doğrulanmadı; `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi; yeni kabul koşularında etkin girdi SHA, komut, ortam, tohum ve ham çıktı manifesti zorunludur.
