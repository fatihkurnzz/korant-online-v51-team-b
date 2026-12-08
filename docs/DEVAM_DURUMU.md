# Korant Online V51 — B Ekibi Devam Durumu

**Son Güncelleme:** 2026-12-05 (fiilî devir; tarihsel B0/B1 kanıtları korunur)  
**Aktif Faz:** **B2 açık — integration üzerinde V5-FABLE etkin**  
**Temel Oyun Commit'i:** `3a070cd` (`v51-kapanis-2026-12-02`, Motor 91)  
**B1 Kabul Edilen Dondurulmuş Kaynak Tabanı:** `6854423463f18d4d544b8460b22f137935c41d5f` (Sonnet kapanış raporu `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı)  
**Aktif Dal:** `team-b/integration` (Ortak koordinasyon: `docs/B_KOORDINASYON/PROTOKOL.md`, `DURUM.md`, `DOSYA_SAHIPLIK.csv`, `FAZ_KAPILARI.md`, `KOSU_KAYDI.csv`)  
**Yürütücü / Tek Entegratör:** Fable (tek yetkili ve tek sorumlu).

## Tamamlananlar (B0 — Kapandı; Fiziksel Cihaz Testleri V4.2 ile Kapsam Dışı)
- 22/22 zorunlu dosya (21 ZIP + `KORANT_V51_B_EKIBI_DENETIM_PLANI_B03.md`) boyut, SHA-256 ve ZIP bütünlüğü doğrulandı.
- `EK_MANIFEST.json` (212/212), `TESLIM_MANIFEST.json` / `geri_kur.py` (4 özgün arşiv), `MANIFEST_SHA256.txt` ve `korant_v51.bundle` (`git fsck --full`) doğrulandı.
- `ffmpeg 6.1.1`, `postgresql`, Node `playwright` Chromium kuruldu ve doğrulandı.
- Değiştirilmemiş `3a070cd` üzerinde tam başlangıç regresyonu çalıştırıldı ve ham kayıtlarla doğrulandı: **44/46 gerçek kabul kapısı GEÇTİ**, **2/46 KALDI** (`v51_ses_yaratik` `sancak` ve `ocak` — `npcEn` EN dilinde susturma başarısız) + **1 bilgilendirme raporu** (`icerik/en_anahtar (rapor)`); `docs/B0_REGRESYON_HAM_KANIT.md` ve `docs/B0_REGRESYON_HAM_KAYITLAR/`. (`guvenlik.test` içinde `DATABASE_URL` yoksa 1 PostgreSQL alt testi SKIP; PG katmanı `Sunucu + PostgreSQL (7 test)` ile ayrı doğrulanır.)
- Opus özel Yapıt pilotu (`https://claude.ai/artifact/TNpaaZZK5QkHpi9cH3qSxF`, 458/511 dosya, 128,74 MiB, 8/8 akış × 8 senaryo Chromium öykünmesi, H-1..H-7 bulguları) `team-b/integration` dalına alındı (`docs/B0_YAPIT_PILOTU.md`, `docs/B0_YAPIT_KANIT/`).
- `docs/B_TAKIP/` altında 32 (32/32 kaynak_id ve başlık tamamlandı) / 108(17) / 115 sürümlü takip kopyaları hazır.
- GitHub kaynak aktarımı (`fatihkurnzz/korant-online-v51-team-b`, herkese açık), `v51-kapanis-2026-12-02` etiketi, Neon & Codex yazma doğrulaması tamamlandı.
- **3 dakika test süresi kısıtı kullanıcı onayıyla kalıcı olarak kaldırıldı** (`docs/B_SURE_KISITI_KALICI_KARAR.md`); tüm test koşucularından yapay duvar saati ve sabit CPU sınırları kaldırıldı (`--cpu 0 --tavan 0`, `ilerleme.js` varsayılan `tavanSn = 0`), gerçek kilitlenme bekçisi (`--durgun`) korundu, `test/birim/arena_liste_esit.mjs` `N=500` olarak korundu.
- Codex için `B1-03` deterministik test altyapısı görevi hazırlandı (`docs/B1_03_CODEX_GOREV.md`).

## Nihai çalışma planı (V5-FABLE — fiilî devir sonrası)
- [FABLE_BASLA.md](../FABLE_BASLA.md), [PROTOKOL.md](B_KOORDINASYON/PROTOKOL.md), [FAZ_KAPILARI.md](B_KOORDINASYON/FAZ_KAPILARI.md) ve [son strateji](B_KOORDINASYON/FABLE_SON_STRATEJI.md) geçerli. B0/B1 kapalı; B2 → B3 → B4 optimizasyon → B5 özel Yapıt/E2E → B6 Fable nihai doğrulama. Ara kullanıcı/dış ajan onayı yok. B2 ve dalga teknik kapıları, gizli holdout ve diğer değişmez şartlar korunur.
- Eski V4.2 sıra ve rol/onay hükümleri yalnız tarihsel; teknik şartlar korunur.

## Tamamlanan Fazlar, Kapsam Dışı Maddeler ve Aktif Durum
1. **Fiziksel Android ve iOS/Safari Testleri (H-7 — KAPSAM DIŞI):** Kullanıcı kararıyla fiziksel Android ve iOS/Safari testleri tamamen kapsam dışıdır (yapılmamıştır ve başarılı sayılmaz). Tarihsel B0 raporlarındaki eski "açık/ertelendi" notları (N2) değiştirilmeden korunur ve bu V4.2 hükmüyle geçersiz kılınır.
2. **Codex B0 R28/R29 Başlangıç Ölçümü (`d2c80dd` — TAMAMLANDI ve ENTEGRE EDİLDİ):** `docs/B0_R28_R29_KANIT/` değiştirilmeden `team-b/integration` dalına alındı. 5.927.040 savaş (4.838.400 ölçüm + 1.088.640 turnuva sayacı), 320 zorunlu ihlal (R28: 1, R29: 319), 108/108 ham `.json.gz` SHA doğrulaması Sonnet tarafından teyit edildi; turnuva tekil satırları saklanmamıştır. Bu koşu yeniden başlatılmaz.
3. **B1 — KAPANDI (`6854423463f18d4d544b8460b22f137935c41d5f` / Sonnet `c92b0b4b72c651fae004bff822f56007be89c23f` + GPT onayı):**
   - Sonnet'in 5 bağımsız denetim raporu ve ham kanıtları değiştirilmeden `team-b/integration` dalına alındı (`docs/B1_SONNET_BAGIMSIZ_DENETIM.md`, `docs/B1_SON_KABUL_DENETIMI.md`, `docs/B1_NIHAI_KAPANIS_DENETIMI.md`, `docs/B1_SON_KABUL_085db86_DENETIMI.md`, `docs/B1_KAPANIS_6854423_DENETIMI.md` — `SHA256_KANIT.txt` 12/12 OK). B1 yeniden açılmaz.
   - **Notlar (N1–N5):** N1 dış süreç yedek tavanları (`dogrula.mjs` Opus B4, `uret.mjs` Codex B3), N2/N4 tarihsel kayıtlar değiştirilmeden V4.2'ye bağlandı, N3 bu dosyada giderildi, N5 `sunucu_kip_uisavas.json` commit kimliği eksikliği not edildi ve yeni sırada B5'te `sandbox_test.js`/`b0_rota_guncel.js` gerçek uçtan uca koşulacak. `1057/1057` doğrulanmadı.
   - **D1 Regresyon Kanıtı:** `tam_regresyon.log` ve `tarayici_kalan.log` `.gitignore` (`*.log`) nedeniyle GitHub deposunda bulunmamaktadır; **Sonnet'in bağımsız tek koşuluk 46/46 koşusu (`docs/B1_NIHAI_KAPANIS_KANIT/veri/d1/ozet.txt`, RC=0, PostgreSQL 7/7) esas alınır**.
4. **B2 — AÇIK:** (08.12.2026 R28/R29 REV04 ek yetki: aday A3 `78323f9`, H3/H4 0 ihlal; T2 59/108'de durduruldu, devam talimatı `docs/B_KOORDINASYON/rev04_r2829/ek/00_DEVIR.md`) Son adaylar ve açıklar DURUM.md ve FABLE_BASLA.md içinde. Fable tek sorumlu; dış veya ara onay yok.
