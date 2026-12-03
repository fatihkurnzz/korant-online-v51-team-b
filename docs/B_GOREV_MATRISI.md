# Korant Online V51 — B Ekibi Görev ve Dosya Sahipliği Matrisi (B0 Başlangıç)

**Temel Commit:** `3a070cd` (`v51-kapanis-2026-12-02`, Motor 91)  
**Ana Entegrasyon Dalı:** `team-b/integration` (tek yazar: Neon)  
**Koordinasyon ve Denetim:** Dot ve GPT-6.2  
**Varlık Üretimi:** Gemini (bağımsız varlık üreticisi)  
**Opus / Sonnet:** Opus (Claude Code üzerinden hazır); **ayrı Sonnet oturumu yoktur, Opus Sonnet'i kendi alt ajanı olarak yönetir**.  
**Nihai Çalışma Planı:** **V4.2** (yalnızca B ekibi; A ekibine dokunulmaz).  
**Test Süresi Protokolü (2026-12-03, Kalıcı ve Genel Kullanıcı Kararı — bkz. `docs/B_SURE_KISITI_KALICI_KARAR.md`):** 3 dakika (180 sn) çalışma ve test süresi kısıtı geçmiş, mevcut ve gelecekteki tüm kapsam içi çalışmalar için **Neon, Codex, Opus, Sonnet** ve tüm alt ajanlar adına tamamen kaldırılmıştır. R28/R29 kriterleri, **54 seviye**, **200 bağımsız tohum**, **45 aktör hamlesi sınırı** ve diğer tüm oyun kabul kriterleri aynen korunur; uzun koşular **kayıt noktalı (checkpoint'li) ve devam ettirilebilir** test altyapısıyla yürütülür.

| Görev ID | Faz | Tek Yazar | Dal | Dosya Sınırı | Bağımlılıklar / Yeniden Test Kapsamı | Bağımsız Doğrulayıcı | Durum |
|---|---|---|---|---|---|---|---|
| B0-01 | B0 | Neon | `team-b/integration` | `docs/B0_*`, `docs/B_ORTAM_KANITI.md`, `docs/B_TAKIP/*`, `docs/B_GOREV_MATRISI.md`, `docs/DEVAM_DURUMU.md` | 22/22 alım, geri kurulum, 44/46 ham regresyon, 2 halk rota pilotu, GitHub aktarımı + `v51-kapanis-2026-12-02`, Opus özel Yapıt pilotu (`docs/B0_YAPIT_PILOTU.md`), Codex R28/R29 başlangıç ölçümü (`d2c80dd`, `docs/B0_R28_R29_KANIT/`), 3 dk kısıtı kaldırma | Dot / GPT-6.2 / Sonnet (Opus alt ajanı) | **Kapandı** (fiziksel Android/iOS testleri kullanıcı kararıyla kapsam dışıdır) |
| B1-01 | B1 | Neon | `team-b/integration` | `oyun-son/js/ui-*.js`, `oyun-son/js/p33-canli.js`, `oyun-son/css/*.css`, `oyun-son/js/i18n/en-ui.js` | İki halk 880×406 / 667×375 / 412×915 TR+EN, H-1/H-2/H-3/H-5/H-6, Y1–Y5, O1–O3, D1, `stil_esdeger`, `en_kaynak` | Sonnet (Opus alt ajanı) + GPT | **KAPANDI (`6854423` / Sonnet `c92b0b4` + GPT onayı; yeniden açılmaz)** |
| B1-02 | B1 | Neon | `team-b/integration` | `oyun-son/js/audio*.js`, `oyun-son/js/sfx.js`, `oyun-son/js/ui-ses.js`, `oyun-son/js/ui-esya.js` | `v51_ses_yaratik` 2 halk EN altyazı, Örs 2400 ms tek olay, zafer/yenilgi erken çıkış fade-out, `birim/ses_denetim` GECTI *(önceki `1057/1057` sayısı B ham kanıtlarında doğrulanmamıştır)* | Sonnet (Opus alt ajanı) + GPT | **KAPANDI (`6854423` / Sonnet `c92b0b4` + GPT onayı)** |
| B1-03 | B1 | Codex | `team-b/codex-tests` | `test/denge/*`, `tools/denge/*` (sürümlü koşucu ve fikstür) | Eşit bütçe fikstürleri (5.184), kayıt noktalı/devam ettirilebilir R28/R29 (Sv12–65, 54×200, 45 aktör hamlesi) — `test/denge/B1-03.md` + `docs/B0_R28_R29_KANIT/` (`d2c80dd`) | Neon + GPT-6.2 + Sonnet (Opus alt ajanı) | **KAPANDI (`47c30ae` + `d2c80dd`)** |
| B2-01 | B2 | Opus (Claude Code) | `team-b/opus-balance` | `oyun-son/shared/battle.js`, `skills.js`, `bots.js`, `paths.js` (savaş/AI/denge) | R28/R29 54 seviye, 200 bağımsız tohum, PvE/Avcı, boss, toplu savaş — girdiler: `docs/B_KOORDINASYON/TEKNIK_DAYANAK/01_SAVAS_ONCELIK_ANALIZI.txt`, `docs/B0_R28_R29_KANIT/` | Codex (çapraz kontrol) + Sonnet (Opus alt ajanı) + GPT/Dot | **READY (V4.2 — taban: `6854423`)** |
| B2-02 | B2 | Codex | `team-b/codex-economy` | `oyun-son/shared/items.js`, `economy*`, `premium*`, `koz*` | Ekonomi/premium (40/36/32/28 gün), Köz ±%5, eşit bütçe PvP/PvE geri etkisi — girdiler: `docs/B_KOORDINASYON/TEKNIK_DAYANAK/02_EKONOMI_MEKANIK_DENETIMI.txt` | Sonnet (Opus alt ajanı) + GPT/Dot | **READY (V4.2 — taban: `6854423`)** |
| B3-01 | B3 | Neon | `team-b/b3-hazirlik` → `team-b/b3-108-ekran` | `oyun-son/js/ui-*.js`, `oyun-son/css/*`, `oyun-son/img/*` (Gemini varlıkları entegre edilir) | Çekirdek kapısı → 108/108 P35 (90–95 sadakat, `RUBRIK.md`), 17 doğru durum, 9 Yashka, D2 Karakter sekme/yuva dokunma hedefleri | Sonnet (Opus alt ajanı) + GPT/Dot | **HAZIRLIK (`team-b/b3-hazirlik` paralel; üretim entegrasyonu B2 kabulü sonrası)** |
| B4-01 | B4 | Opus + Neon | `team-b/artifact` | `tools/yapit/*` (H-4 dahil), ekip oynanabilirlik düzeltmeleri | Oynanabilir özel Yapıt teslimi ve ekip uçtan uca oynanabilirlik kabulü — **B4 tamamlanınca ekip durur** | Sonnet (Opus alt ajanı) | B3 teknik kabulü bekleniyor |
| B5-01a | B5 | Codex | `team-b/codex-perf-paket` | `tools/paket/*`, `test/perf/*` | **Kullanıcı açıkça "B5'e geç" demeden başlamaz:** Yavaş 4G / 4× CPU (<10 sn, ideal <6 sn) ölçüm/paketleme | Neon + Sonnet (Opus alt ajanı) | B4 sonrası kullanıcının **"B5'e geç"** onayı beklenir |
| B5-01b | B5 | Neon | `team-b/neon-perf-istemci` | `oyun-son/js/*`, `oyun-son/css/*` (`shared/battle.js` hariç; savaş dosyası gerekirse Opus incelemeli) | **Kullanıcı açıkça "B5'e geç" demeden başlamaz:** İstemci açılış/çizim performans yamaları ve birleşik regresyon | Codex + Sonnet (Opus alt ajanı) | B4 sonrası kullanıcının **"B5'e geç"** onayı beklenir |
| B6-01 | B6 | Sonnet (Opus alt ajanı) | `team-b/integration` | Nihai denetim ve kabul kanıtları | **Nihai Bağımsız Denetim ve Kabul:** Tam regresyon, final Yapıt 3'lü kanıt (fiziksel Android ve iOS/Safari testleri kapsam dışıdır) | Sonnet (Opus alt ajanı) | B5 teknik kabulü bekleniyor |

> **Nihai Çalışma Planı V4.2 Notu (2026-12-03, Yalnızca B Ekibi):** `B0–B3` mevcut planı korunur. `B4` tamamlanınca **ekip durur**; kullanıcı açıkça **"B5'e geç"** demeden `B5` başlamaz. B ekibinde ayrı Sonnet oturumu yoktur; **Opus, Sonnet'i kendi alt ajanı olarak yönetir**. **Fiziksel Android ve iOS/Safari testleri tamamen kapsam dışıdır.** A ekibinin planına dokunulmaz.

## Opus B0 Yapıt Pilotu Bulguları Takip Tablosu (H-1 – H-7)

| Bulgu Kodu | Önem | Özet | Hedef Görev / Faz | Tek Yazar | Durum | Kanıt |
|---|---|---|---|---|---|---|
| **H-1** | Yüksek | Çanta eylem düğmeleri (`Kuşan`, `Örs'te bas`, `Parçala`, `Sat`) 880×406 / 667×375 / 412×915 ekranlarında viewport dışında kalıyor | `B1-01` (B1) | Neon | **Sonnet 3. denetiminde (`8b5d3d5`) KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **H-2** | Orta | Çanta ve Örs dokunma hedefleri `<44×44 CSS px` | `B1-01` (B1) | Neon | **Sonnet 3. denetiminde (`8b5d3d5`) `.x` ve `kxEquip` 24/24 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **H-3** | Orta | Örs ilk denemede pasif kalması (varsayılan olarak elindeki taşla basılabilen eşya seçimi + net rehberlik, mekanik değişmedi) | `B1-01` (B1) | Neon | **Sonnet 2. denetiminde KABUL** | `docs/B1_SON_KABUL_DENETIMI.md` |
| **H-4** | Orta | `tools/yapit/uzanti_uyarla.py` `MANIFEST_SHA256.json` biçimini bozuyor (`kimlik`/`toplam` kayboluyor) ve `dogrula.mjs` `.m4a` arıyor | `B4-01` (B4) | Opus | Açık (B4 Yapıt araç kapsamı) | `docs/B0_YAPIT_KANIT/butunluk.json` |
| **H-5** | Yüksek | Gerçek savaş sonucu ekranında Başarım şeridi `Devam` / `Savaş dökümü` / `ZAFER` öğelerini örtüyor | `B1-01` (B1) | Neon | **Sonnet 3. denetiminde (`8b5d3d5`) 6/6 TR maks kesişim 0 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **H-6** | Düşük | Öğretici hediye bildirimi Örs ekranına geçince de açık kalıyor | `B1-01` (B1) | Neon | **Sonnet 1./2. denetimlerinde KABUL** | `clearToast()` ekran geçişinde |
| **H-7** | Risk | `.mp4` (AAC) sesler ve `.wasm` ikili dosyalar fiziksel Android WebView ve iOS/Safari'de test edilmedi | — | — | **Kapsam Dışı (Kullanıcı kararı: fiziksel Android ve iOS/Safari testleri tamamen kapsam dışıdır; yapılmamıştır)** | `docs/B0_YAPIT_PILOTU.md` |

## Sonnet Bağımsız Denetim Bulguları Takip Tablosu (1., 2., 3. ve 4. Denetim)

Kaynak raporlar (değiştirilmeden `team-b/integration` dalına alındı): [`docs/B1_SONNET_BAGIMSIZ_DENETIM.md`](B1_SONNET_BAGIMSIZ_DENETIM.md), [`docs/B1_SON_KABUL_DENETIMI.md`](B1_SON_KABUL_DENETIMI.md), [`docs/B1_NIHAI_KAPANIS_DENETIMI.md`](B1_NIHAI_KAPANIS_DENETIMI.md), [`docs/B1_SON_KABUL_085db86_DENETIMI.md`](B1_SON_KABUL_085db86_DENETIMI.md).

| Bulgu Kodu | Önem | Özet | Hedef Görev / Faz | Tek Yazar | Durum | Kanıt |
|---|---|---|---|---|---|---|
| **K-1** | Kritik | **Özgün 1. denetim K-1:** Örs `.ors-line` / `.ors-cost` / `.arisk` metinlerinin yapışkan `.ors-btns` altında örtülmesi (2.–4. denetimde **Y1** olarak izlendi) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 4. denetiminde (`299bb86`) 12/12 bağımsız KABUL** | `docs/B1_SON_KABUL_085db86_DENETIMI.md` |
| **K-2** | Kritik | **Özgün 1. denetim K-2:** Gerçek `#win header .x` kapatma düğmesinin `667×375`'te `34×34` (<44×44) kalması ve ölü `.wclose` seçicisi (2. denetimde **Y4** olarak izlendi) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 44×44 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y1** | Yüksek | Örs metin örtülmesi (K-1) ve 3. denetimde yakalanan `.ors-l` alt kenarında eylem düğmesi dikey kırpılması (`667×375` TR+EN, `880×406` EN) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 4. denetiminde (`299bb86`) 12/12 bağımsız KABUL** | `docs/B1_SON_KABUL_085db86_DENETIMI.md`, `docs/B1_FINAL_KANIT/ors_12/` |
| **Y2** | Yüksek | Gerçek savaş sonucu ekranında `.p33-serit` Başarım şeridi `Devam` / `Savaş dökümü` düğmelerini örtüyor (880/667/412) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 6/6 TR KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y3** | Yüksek | Çanta eşya bilgi alanı (`.ivinfo`) ve açık pencerede başarım/seviye şeridi başlık çakışması | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 %100 görünür, 0 çakışma KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y4** | Yüksek | Ölü `.wclose` kaldırılması ve gerçek `#win header .x` ≥44×44 (K-2) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 44×44 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **Y5** | Yüksek | Karakter penceresinde `[data-a="kxEquip"]` kuşanma düğmesi ≥44×44 | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) 24/24 KABUL** | `docs/B1_NIHAI_KAPANIS_DENETIMI.md` |
| **O1** | Orta | EN dilinde `"Pazara koy"`, `"Pazar yeri"` ve `+6'ya` / `+5'te` Türkçe ek sızıntısı; `en_kaynak.mjs` pozitif/negatif kontrol | `B1-01` (B1) | Neon | **Kapandı — Sonnet 3. denetiminde (`8b5d3d5`) KABUL** | `docs/B1_FINAL_KANIT/en_kaynak_pos.json`, `en_kaynak_neg.json` |
| **O2** | Orta | `CLAUDE.md` eski faz atamaları + `duman.js` / `sunucu_kip*.js` (`UI_SAVAS_S` dahil) ve `tools/yapit/sandbox_test.js` sabit süre tavanları | `B1-01` (B1) | Neon | **Düzeltildi (tüm yapay tavanlar ilerleme/durgunluk bekçisine çevrildi; `b0_rota.js` tarihsel korundu, `tools/yapit/b0_rota_guncel.js` eklendi)** | `CLAUDE.md`, `test/tarayici/sunucu_kip.js`, `tools/yapit/sandbox_test.js`, `tools/yapit/b0_rota_guncel.js` |
| **O3** | Orta | Sonnet'in 1.–4. bağımsız denetim raporlarının/kanıtlarının alınması, K-1/K-2 matris eşlemesi ve GitHub log durumu | `B1-01` (B1) | Neon | **Tamamlandı (4 rapor değiştirilmeden alındı; K-1/K-2 ve `tam_regresyon.log`/`tarayici_kalan.log` durumu düzeltildi)** | `docs/B1_SON_KABUL_085db86_DENETIMI.md`, `docs/DEVAM_DURUMU.md` |
| **D1** | Düşük | 46/46 gerçek kabul kapısı + 1 bilgilendirme raporu; elle düzenlenmiş özetin kaldırılması ve Sonnet bağımsız 46/46 koşusunun esas alınması | `B1-01` (B1) | Neon | **Tamamlandı (`OZET_46_46.txt` kaldırıldı; Sonnet 46/46 RC=0 PG 7/7 esas alındı)** | `docs/B1_NIHAI_KAPANIS_KANIT/veri/d1/ozet.txt` |
| **D2** | Düşük | Karakter penceresinde yardımcı yuvalar/sekmeler (`kxSlot` 34×34, `sp` 22×22, `kxF` 28px) <44×44 | `B3-01` (B3) | Neon | **Açık (B1 kapsamı dışı; B3 108 ekran aşamasına ertelendi)** | `docs/B1_SON_KABUL_DENETIMI.md` |
| **B1-Ek** | — | Kragmir EN kuşanma/Örs kalıcılığı (`kalici2.js`) ve `arena_liste_esit` (`N=500`) bayat referans düzeltmesi | `B1-01` (B1) | Neon | **Kapandı — Sonnet 2. denetiminde KABUL** | `docs/B1_SON_KABUL_DENETIMI.md` |




