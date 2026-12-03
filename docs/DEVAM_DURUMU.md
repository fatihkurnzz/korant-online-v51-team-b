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
- **B4:** Oynanabilir özel Yapıt teslimi ve ekip oynanabilirlik kabulü (`B4-01`).
- **B5:** Performans ve optimizasyon (**B4'ten B5'e geçiş için kullanıcı onayı şartı kaldırılmıştır; teknik bağımsız kabul yeterlidir**).
- **B6:** Nihai bağımsız denetim ve kabul (gerçek Android cihaz + iOS/Safari testi dahil).
- B ekibinde bağımsız doğrulama için **ayrı Sonnet oturumu** kullanılır. A ekibine dokunulmaz.

## Kalan Ertelenmiş / Açık Maddeler (Yapılmamış Testler Başarılı Sayılmaz)
1. **Gerçek Android Cihaz ve iOS/Safari Testi (H-7 — YAPILMADI, B6 Nihai Kabule Ertelendi):** Canlı Yapıt 458/511 dosya ve Chromium 880×406/667×375/412×915 öykünmesiyle doğrulandı; gerçek Android telefon indirme/kalıcılık ve WebView `.mp4`/`.wasm` testi B6 nihai kabul aşamasına ertelendi.
2. **Codex B0 R28/R29 Başlangıç Ölçümü (`d2c80dd` — TAMAMLANDI ve ENTEGRE EDİLDİ):** `docs/B0_R28_R29_KANIT/` değiştirilmeden `team-b/integration` dalına alındı. 5.927.040 savaş (4.838.400 ölçüm + 1.088.640 turnuva sayacı), 320 zorunlu ihlal (R28: 1, R29: 319), 108/108 ham `.json.gz` SHA doğrulaması Sonnet tarafından teyit edildi (`docs/B1_NIHAI_KAPANIS_DENETIMI.md`); turnuva tekil satırları saklanmamıştır. Bu koşu yeniden başlatılmaz.
3. **B1 Durumu (Kalan Engeller Kapatıldı — Sonnet Bağımsız Kapanış Onayı Bekleniyor; B2 Başlamadı):**
   - Sonnet'in 3 bağımsız denetim raporu ve ham kanıtları değiştirilmeden `team-b/integration` dalına alındı (`docs/B1_SONNET_BAGIMSIZ_DENETIM.md`, `docs/B1_SON_KABUL_DENETIMI.md`, `docs/B1_NIHAI_KAPANIS_DENETIMI.md`).
   - **Kalan engeller kapatıldı:** Y1 Örs eylem düğmeleri kaydırmasız 12/12 (`2 halk × 3 ekran × TR/EN`, 412×915 döndürülmüş eksen dahil) yatay/dikey kırpılma `0`, gerçek `tap` ve metin çakışması `0` doğrulandı (`docs/B1_FINAL_KANIT/ors_12/`); O2 `CLAUDE.md` eski faz atamaları ve `duman.js`/`sunucu_kip*.js` sabit `tavanSn` sınırları kaldırıldı; O3 matris K-1/K-2 eşlemesi düzeltildi.
   - **D1 Regresyon Kanıtı:** Elle düzenlenmiş `OZET_46_46.txt` kaldırıldı. Özgün `tam_regresyon.log` ve `tarayici_kalan.log` depodadır; ilk `sunucu_kip KALDI` özgün logu aynı dosya adına yapılan sonraki başarılı tekrar tarafından üzerine yazıldığı için erişilememektedir. **Sonnet'in bağımsız tek koşuluk 46/46 koşusu (`docs/B1_NIHAI_KAPANIS_KANIT/veri/d1/ozet.txt`, RC=0, PostgreSQL 7/7) esas alınır**; etkilenen kapılar (`stil_esdeger`, `paket_taze`, `duman`, `sunucu_kip`, Örs 12/12) yeni build üzerinde tekrar doğrulandı.
   - `B1-03` (`team-b/codex-tests`, `47c30ae`) ve `d2c80dd` B0 kanıtları entegredir; Opus için B2 girdi paketi hazır (`docs/B2_01_OPUS_DENGE_GIRDILERI.md`). B2 uygulaması B1 kapanışından sonra başlatılacaktır.






