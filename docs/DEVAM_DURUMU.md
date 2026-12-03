# Korant Online V51 — B Ekibi Devam Durumu

**Son Güncelleme:** 2026-12-03 (UTC)  
**Aktif Faz:** **B1 (Başlatıldı — B0 Koşullu Kapandı)**  
**Temel Oyun Commit'i:** `3a070cd` (`v51-kapanis-2026-12-02`, Motor 91)  
**Aktif Dal:** `team-b/integration` (B1 geliştirme dalları: `team-b/b1-canta-ors-pilot`, `team-b/b1-kritik-ses`, `team-b/codex-tests`)  
**Yürütücü / Tek Entegratör:** Neon

## Tamamlananlar (B0 — Koşullu Kapandı)
- 22/22 zorunlu dosya (21 ZIP + `KORANT_V51_B_EKIBI_DENETIM_PLANI_B03.md`) boyut, SHA-256 ve ZIP bütünlüğü doğrulandı.
- `EK_MANIFEST.json` (212/212), `TESLIM_MANIFEST.json` / `geri_kur.py` (4 özgün arşiv), `MANIFEST_SHA256.txt` ve `korant_v51.bundle` (`git fsck --full`) doğrulandı.
- `ffmpeg 6.1.1`, `postgresql`, Node `playwright` Chromium kuruldu ve doğrulandı.
- Değiştirilmemiş `3a070cd` üzerinde tam başlangıç regresyonu çalıştırıldı ve ham kayıtlarla doğrulandı: **44/46 gerçek kabul kapısı GEÇTİ**, **2/46 KALDI** (`v51_ses_yaratik` `sancak` ve `ocak` — `npcEn` EN dilinde susturma başarısız) + **1 bilgilendirme raporu** (`icerik/en_anahtar (rapor)`); `docs/B0_REGRESYON_HAM_KANIT.md` ve `docs/B0_REGRESYON_HAM_KAYITLAR/`. (`guvenlik.test` içinde `DATABASE_URL` yoksa 1 PostgreSQL alt testi SKIP; PG katmanı `Sunucu + PostgreSQL (7 test)` ile ayrı doğrulanır.)
- Opus özel Yapıt pilotu (`https://claude.ai/artifact/TNpaaZZK5QkHpi9cH3qSxF`, 458/511 dosya, 128,74 MiB, 8/8 akış × 8 senaryo Chromium öykünmesi, H-1..H-7 bulguları) `team-b/integration` dalına alındı (`docs/B0_YAPIT_PILOTU.md`, `docs/B0_YAPIT_KANIT/`).
- `docs/B_TAKIP/` altında 32 (32/32 kaynak_id ve başlık tamamlandı) / 108(17) / 115 sürümlü takip kopyaları hazır.
- GitHub kaynak aktarımı (`fatihkurnzz/korant-online-v51-team-b`, herkese açık), `v51-kapanis-2026-12-02` etiketi, Neon & Codex yazma doğrulaması tamamlandı.
- **3 dakika test süresi kısıtı kullanıcı onayıyla kalıcı olarak kaldırıldı** (`docs/B_SURE_KISITI_KALICI_KARAR.md`); tüm test koşucularından yapay duvar saati ve sabit CPU sınırları kaldırıldı (`--cpu 0 --tavan 0`, `ilerleme.js` varsayılan `tavanSn = 0`), gerçek kilitlenme bekçisi (`--durgun`) korundu, `test/birim/arena_liste_esit.mjs` `N=500` olarak korundu.
- Codex için `B1-03` deterministik test altyapısı görevi hazırlandı (`docs/B1_03_CODEX_GOREV.md`).

## Kalıcı Faz Planı (2026-12-03, Yalnızca B Ekibi)
- **B0–B3:** Mevcut plan korunur.
- **B4:** Oynanabilir özel Yapıt teslimi, kullanıcının oyunu deneyimlemesi ve istediği düzeltmeler (oynanabilirlik için zorunlu performans sorunları kapsam içi düzeltilir).
- **B5:** Performans ve optimizasyon (**kullanıcı B4'ü onaylamadan kapsamlı optimizasyon başlamaz**).
- **B6:** Nihai bağımsız denetim ve kabul (gerçek Android cihaz + iOS/Safari testi dahil).

## Kalan Ertelenmiş / Açık Maddeler (Yapılmamış Testler Başarılı Sayılmaz)
1. **Gerçek Android Cihaz ve iOS/Safari Testi (H-7 — YAPILMADI, B6 Nihai Kabule Ertelendi):** Canlı Yapıt 458/511 dosya ve Chromium 880×406/667×375/412×915 öykünmesiyle doğrulandı; gerçek Android telefon indirme/kalıcılık ve WebView `.mp4`/`.wasm` testi B6 nihai kabul aşamasına ertelendi.
2. **B1 Durumu (Zorunlu Son Düzeltmeler Tamamlandı — Sonnet Bağımsız Tekrar Denetimi Bekleniyor; B1 Henüz Kapatılmadı, B2 Başlamadı):**
   - Sonnet'in iki bağımsız denetim raporu, betikleri, ham verileri ve ekran görüntüleri değiştirilmeden `team-b/integration` dalına alındı (`docs/B1_SONNET_BAGIMSIZ_DENETIM.md`, `docs/B1_DENETIM_KANIT/`, `docs/B1_SON_KABUL_DENETIMI.md`, `docs/B1_SON_KABUL_KANIT/`).
   - **Y1–Y5, O1–O3, D1** kaynak kodunda giderildi ve Sonnet'in `ui.js`, `ui2.js`, `savas.js` (`H5=1`) betikleri + `test/tarayici/b1_son_dogrula.js` ile iki halkta (`sancak`/`ocak`) × 3 ekran ölçüsünde (`880×406`, `667×375`, `412×915`) TR ve EN olarak doğrulandı (`docs/B1_FINAL_KANIT/`).
   - **Birleşik Regresyon (`test/calistir.sh` + 9 tarayıcı kabul kapısı):** **46/46 gerçek kabul kapısı GEÇTİ**, `0` başarısız + **1 bilgilendirme raporu** (`icerik/en_anahtar (rapor)`); `guvenlik.test` içinde `DATABASE_URL` tanımlı olmadığı için 1 PostgreSQL alt testi `SKIP` (PostgreSQL katmanı `Sunucu + PostgreSQL` 7/7 ile ayrı doğrulandı). Ham kayıtlar: `docs/B1_FINAL_KANIT/regresyon/`.
   - `B1-03` (`team-b/codex-tests`, `47c30ae`) `team-b/integration`'a birleştirildi; Codex'in tam 54×200 başlangıç ölçümü devam ediyor (kesilmedi). Opus için B2 girdi paketi hazır (`docs/B2_01_OPUS_DENGE_GIRDILERI.md`).





