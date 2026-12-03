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

## Nihai Çalışma Planı V4.2 (2026-12-03, Yalnızca B Ekibi)
- **B0–B3:** Mevcut plan korunur.
- **B4:** Oynanabilir özel Yapıt teslimi ve ekip oynanabilirlik kabulü (`B4-01`). **B4 tamamlanınca ekip durur; kullanıcı açıkça "B5'e geç" demeden B5 başlamaz.**
- **B5:** Performans ve optimizasyon — yalnızca kullanıcının açık **"B5'e geç"** onayı ile başlar.
- **B6:** Nihai bağımsız denetim ve kabul. **Fiziksel Android ve iOS/Safari testleri tamamen kapsam dışıdır.**
- Ayrı Sonnet oturumu olmayacaktır; **Opus, Sonnet'i kendi alt ajanı olarak yönetir**. A ekibine dokunulmaz.

## Kapsam Dışı / Açık Maddeler (Yapılmamış Testler Başarılı Sayılmaz)
1. **Fiziksel Android ve iOS/Safari Testleri (H-7 — KAPSAM DIŞI):** Kullanıcı kararıyla fiziksel Android ve iOS/Safari testleri tamamen kapsam dışıdır (yapılmamıştır ve başarılı sayılmaz). Canlı Yapıt 458/511 dosya ve Chromium 880×406/667×375/412×915 öykünmesiyle doğrulandı.
2. **Codex B0 R28/R29 Başlangıç Ölçümü (`d2c80dd` — TAMAMLANDI ve ENTEGRE EDİLDİ):** `docs/B0_R28_R29_KANIT/` değiştirilmeden `team-b/integration` dalına alındı. 5.927.040 savaş (4.838.400 ölçüm + 1.088.640 turnuva sayacı), 320 zorunlu ihlal (R28: 1, R29: 319), 108/108 ham `.json.gz` SHA doğrulaması Sonnet tarafından teyit edildi (`docs/B1_NIHAI_KAPANIS_DENETIMI.md`); turnuva tekil satırları saklanmamıştır. Bu koşu yeniden başlatılmaz.
3. **B1 Durumu (Y1 12/12 Bağımsız KABUL; Kalan O2 Tavanları ve Kanıt Notları Kapatıldı — B2 Başlamadı):**
   - Sonnet'in 4 bağımsız denetim raporu ve ham kanıtları değiştirilmeden `team-b/integration` dalına alındı (`docs/B1_SONNET_BAGIMSIZ_DENETIM.md`, `docs/B1_SON_KABUL_DENETIMI.md`, `docs/B1_NIHAI_KAPANIS_DENETIMI.md`, `docs/B1_SON_KABUL_085db86_DENETIMI.md`).
   - **Y1 12/12 bağımsız KABUL (`299bb86`)**; O3 ve V4.2 kullanıcı kararları `1ebdb7a` üzerinde düzeltildi. Kalan O2 yapay süre tavanları (`test/tarayici/sunucu_kip.js` içindeki `UI_SAVAS_S` ve `tools/yapit/sandbox_test.js` içindeki `tavanSn` sabitleri) ilerleme/durgunluk temelli bekçilere dönüştürüldü; tarihsel `docs/B0_YAPIT_KANIT/arac/b0_rota.js` değiştirilmedi (yeniden kullanım için `tools/yapit/b0_rota_guncel.js` güncel kopyası oluşturuldu). Kanıtı bulunmayan `1057/1057` ses denetimi beyanı doğrulanmamış olarak işaretlendi.
   - **D1 Regresyon Kanıtı:** Elle düzenlenmiş `OZET_46_46.txt` kaldırıldı. Neon'un `tam_regresyon.log` ve `tarayici_kalan.log` dosyaları `.gitignore` (`*.log`) kuralı nedeniyle **GitHub deposunda bulunmamaktadır** (depoda yalnızca `docs/B1_FINAL_KANIT/regresyon/` altındaki `.json` ve `.txt` çıktıları yer alır); ilk `sunucu_kip KALDI` özgün logu da aynı dosya adına yapılan sonraki başarılı tekrar tarafından üzerine yazıldığı için erişilememektedir. **Sonnet'in bağımsız tek koşuluk 46/46 koşusu (`docs/B1_NIHAI_KAPANIS_KANIT/veri/d1/ozet.txt`, RC=0, PostgreSQL 7/7) esas alınır**; etkilenen testler (`sunucu_kip.js`, sözdizimi) yeni değişiklik üzerinde tekrar doğrulandı.
   - `B1-03` (`team-b/codex-tests`, `47c30ae`) ve `d2c80dd` B0 kanıtları entegredir; Opus için B2 girdi paketi hazır (`docs/B2_01_OPUS_DENGE_GIRDILERI.md`). B2 uygulaması B1 kapanışından sonra **Nihai Çalışma Planı V4.2** ile başlatılacaktır.






