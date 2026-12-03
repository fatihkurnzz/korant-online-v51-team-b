# Korant Online V51 — B Ekibi Görev ve Dosya Sahipliği Matrisi (B0 Başlangıç)

**Temel Commit:** `3a070cd` (`v51-kapanis-2026-12-02`, Motor 91)  
**Ana Entegrasyon Dalı:** `team-b/integration` (tek yazar: Neon)  
**Koordinasyon ve Denetim:** Dot ve GPT-6.2  
**Varlık Üretimi:** Gemini (bağımsız varlık üreticisi)  
**Opus / Sonnet:** Opus (Claude Code üzerinden hazır); Sonnet, Opus'un alt ajanıdır.  
**Test Süresi Protokolü (2026-12-03, Kalıcı ve Genel Kullanıcı Kararı — bkz. `docs/B_SURE_KISITI_KALICI_KARAR.md`):** 3 dakika (180 sn) çalışma ve test süresi kısıtı geçmiş, mevcut ve gelecekteki tüm kapsam içi çalışmalar için **Neon, Codex, Opus, Sonnet** ve tüm alt ajanlar adına tamamen kaldırılmıştır. R28/R29 kriterleri, **54 seviye**, **200 bağımsız tohum**, **45 aktör hamlesi sınırı** ve diğer tüm oyun kabul kriterleri aynen korunur; uzun koşular **kayıt noktalı (checkpoint'li) ve devam ettirilebilir** test altyapısıyla yürütülür.

| Görev ID | Faz | Tek Yazar | Dal | Dosya Sınırı | Bağımlılıklar / Yeniden Test Kapsamı | Bağımsız Doğrulayıcı | Durum |
|---|---|---|---|---|---|---|---|
| B0-01 | B0 | Neon | `team-b/integration` | `docs/B0_*`, `docs/B_ORTAM_KANITI.md`, `docs/B_TAKIP/*`, `docs/B_GOREV_MATRISI.md`, `docs/DEVAM_DURUMU.md` | 22/22 alım, geri kurulum, 45/47 ham regresyon, 2 halk rota pilotu, GitHub aktarımı + `v51-kapanis-2026-12-02` etiketi, Opus özel Yapıt pilotu (`docs/B0_YAPIT_PILOTU.md`), 3 dk kısıtı kaldırma | Dot / GPT-6.2 | **Koşullu Kapandı** (gerçek Android cihaz testi nihai kabule ertelendi — yapılmadı) |
| B1-01 | B1 | Neon | `team-b/integration` | `oyun-son/js/ui-*.js`, `oyun-son/js/p33-canli.js`, `oyun-son/css/*.css`, `oyun-son/js/i18n/en-ui.js` | İki halk 880×406 / 667×375 / 412×915 TR+EN, H-1/H-2/H-3/H-5/H-6, Y1–Y5, O1, `stil_esdeger`, `en_kaynak` (pozitif+negatif) | Sonnet (Opus alt ajanı) | **Zorunlu son düzeltmeler uygulandı — Sonnet bağımsız tekrar denetimi bekleniyor** |
| B1-02 | B1 | Neon | `team-b/integration` | `oyun-son/js/audio*.js`, `oyun-son/js/sfx.js`, `oyun-son/js/ui-ses.js`, `oyun-son/js/ui-esya.js` | `v51_ses_yaratik` 2 halk EN altyazı, Örs 2400 ms tek olay, zafer/yenilgi erken çıkış fade-out, `ses_denetim` 1057/1057 | Sonnet (Opus alt ajanı) | **Sonnet 2. denetiminde ses fade-out ve Kragmir kalıcılığı doğrulandı; B1 genel onayı bekleniyor** |
| B1-03 | B1 | Codex | `team-b/codex-tests` | `test/denge/*`, `tools/denge/*` (sürümlü koşucu ve fikstür) | Eşit bütçe fikstürleri (5.184), kayıt noktalı/devam ettirilebilir R28/R29 (Sv12–65, 54×200, 45 aktör hamlesi) — `test/denge/B1-03.md` | Neon + GPT-6.2 | **Tamamlandı ve Entegre Edildi (`47c30ae`)** |
| B2-01 | B2 | Opus (Claude Code) | `team-b/opus-balance` | `oyun-son/shared/battle.js`, `skills.js`, `bots.js`, `paths.js` (savaş/AI/denge) | R28/R29 54 seviye, 200 bağımsız tohum, PvE/Avcı, boss, toplu savaş — girdiler: `docs/B2_01_OPUS_DENGE_GIRDILERI.md` | Codex (bağımsız tohum) + Sonnet | B1 çıkışı (Sonnet bağımsız onayı) ve B2 onayı bekleniyor |
| B2-02 | B2 | Codex | `team-b/codex-economy` | `oyun-son/shared/items.js`, `economy*`, `premium*`, `koz*` | Ekonomi/premium (40/36/32/28 gün), Köz ±%5, eşit bütçe PvP/PvE geri etkisi | Sonnet / Katkısız oturum | B1 çıkışı bekleniyor |
| B3-01 | B3 | Neon | `team-b/b3-108-ekran` | `oyun-son/js/ui-*.js`, `oyun-son/css/*`, `oyun-son/img/*` (Gemini varlıkları entegre edilir) | Çekirdek rota → 108/108 P35 (90–95 sadakat), 17 doğru durum, 9 Yashka, D2 Karakter sekme/yuva dokunma hedefleri | Sonnet / Katkısız oturum | B2 çıkışı bekleniyor |
| B4-01 | B4 | Opus + Neon | `team-b/artifact` | `tools/yapit/*` (H-4 dahil), kullanıcı geri bildirim düzeltmeleri | **Yeni Kalıcı B Ekibi Planı:** Oynanabilir özel Yapıt teslimi, kullanıcının oyunu deneyimlemesi ve istediği düzeltmeler (oynanabilirlik için zorunlu perf sorunları dahil) | Kullanıcı + Neon | B3 çıkışı bekleniyor |
| B5-01a | B5 | Codex | `team-b/codex-perf-paket` | `tools/paket/*`, `test/perf/*` | **Kullanıcı B4'ü onaylamadan başlamaz:** Yavaş 4G / 4× CPU (<10 sn, ideal <6 sn) ölçüm/paketleme, 445/511 dosya bütçesi | Neon + Sonnet | B4 kullanıcı onayı bekleniyor |
| B5-01b | B5 | Neon | `team-b/neon-perf-istemci` | `oyun-son/js/*`, `oyun-son/css/*` (`shared/battle.js` hariç; savaş dosyası gerekirse Opus incelemeli) | **Kullanıcı B4'ü onaylamadan başlamaz:** İstemci açılış/çizim performans yamaları ve birleşik regresyon | Codex + Sonnet | B4 kullanıcı onayı bekleniyor |
| B6-01 | B6 | Sonnet / Katkısız Oturum + Kullanıcı | `team-b/integration` | Nihai denetim ve kabul kanıtları | **Nihai Bağımsız Denetim ve Kabul:** Gerçek Android cihaz ve iOS/Safari testi (H-7), tam regresyon, final Yapıt 3'lü kanıt | Sonnet + Kullanıcı | B5 dondurması bekleniyor |

> **Kalıcı Faz Planı Notu (2026-12-03, Yalnızca B Ekibi):** `B0–B3` mevcut planı korunur. `B4` oynanabilir özel Yapıt teslimi ve kullanıcı deneyim/düzeltme fazı, `B5` performans ve optimizasyon fazı (kullanıcı B4'ü onaylamadan kapsamlı optimizasyon başlamaz; oynanabilirlik için zorunlu performans sorunları hariç), `B6` nihai bağımsız denetim ve kabul fazıdır. A ekibinin planı bu karardan etkilenmez.

## Opus B0 Yapıt Pilotu Bulguları Takip Tablosu (H-1 – H-7)

| Bulgu Kodu | Önem | Özet | Hedef Görev / Faz | Tek Yazar | Durum | Kanıt |
|---|---|---|---|---|---|---|
| **H-1** | Yüksek | Çanta eylem düğmeleri (`Kuşan`, `Örs'te bas`, `Parçala`, `Sat`) 880×406 / 667×375 / 412×915 ekranlarında viewport dışında kalıyor | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/ui/` |
| **H-2** | Orta | Çanta ve Örs dokunma hedefleri `<44×44 CSS px` | `B1-01` (B1) | Neon | **Düzeltildi (Y4/Y5 dahil) — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/ui/` |
| **H-3** | Orta | Örs ilk denemede pasif kalması (varsayılan olarak elindeki taşla basılabilen eşya seçimi + net rehberlik, mekanik değişmedi) | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet 2. denetiminde doğrulandı** | `docs/B1_SON_KABUL_DENETIMI.md` |
| **H-4** | Orta | `tools/yapit/uzanti_uyarla.py` `MANIFEST_SHA256.json` biçimini bozuyor (`kimlik`/`toplam` kayboluyor) ve `dogrula.mjs` `.m4a` arıyor | `B4-01` (B4) | Opus | Açık (B4 Yapıt araç kapsamı) | `docs/B0_YAPIT_KANIT/butunluk.json` |
| **H-5** | Yüksek | Gerçek savaş sonucu ekranında Başarım şeridi `Devam` / `Savaş dökümü` / `ZAFER` öğelerini örtüyor | `B1-01` (B1) | Neon | **Düzeltildi (Y2 — sol üst köşe, animasyon boyunca 0 çakışma) — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/h5/` |
| **H-6** | Düşük | Öğretici hediye bildirimi Örs ekranına geçince de açık kalıyor | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet 1./2. denetimlerinde doğrulandı** | `clearToast()` ekran geçişinde |
| **H-7** | Risk | `.mp4` (AAC) sesler ve `.wasm` ikili dosyalar iOS/Safari ve gerçek Android WebView'de test edilmedi | `B6-01` (Nihai Kabul) | Kullanıcı + Opus | **Açık (B6 nihai kabule ertelendi — yapılmadı)** | `docs/B0_YAPIT_PILOTU.md` |

## Sonnet Bağımsız Denetim Bulguları Takip Tablosu (1. ve 2. Denetim)

Kaynak raporlar (değiştirilmeden `team-b/integration` dalına alındı): [`docs/B1_SONNET_BAGIMSIZ_DENETIM.md`](B1_SONNET_BAGIMSIZ_DENETIM.md), [`docs/B1_SON_KABUL_DENETIMI.md`](B1_SON_KABUL_DENETIMI.md).

| Bulgu Kodu | Önem | Özet | Hedef Görev / Faz | Tek Yazar | Durum | Kanıt |
|---|---|---|---|---|---|---|
| **K-1** | Kritik | Kragmir İngilizce kuşanma/yükseltme kayıt kalıcılığı doğrulaması eksikti | `B1-01` (B1) | Neon | **Kapandı — Sonnet 2. denetiminde doğrulandı (`kalici2.js`)** | `docs/B1_SON_KABUL_KANIT/veri/` |
| **K-2** | Kritik | `birim/arena_liste_esit` bayat referans karması (N=500 korunarak yenilendi) | `B1-01` (B1) | Neon | **Kapandı — Sonnet 2. denetiminde doğrulandı** | `docs/B1_SON_KABUL_DENETIMI.md` |
| **Y1** | Yüksek | Örs `.ors-line` / `.ors-cost` / `.arisk` satırları yapışkan `.ors-btns` altında kalıyor; `Önizleme` 667×375'te kesiliyor | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/ui/` |
| **Y2** | Yüksek | Gerçek savaş sonucu ekranında `.p33-serit` Başarım şeridi `Devam` / `Savaş dökümü` düğmelerini örtüyor (880/667/412) | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/h5/` |
| **Y3** | Yüksek | Çanta eşya bilgi alanı (`.ivinfo`) stat/gereksinim/karşılaştırmaları `.ivacts` arkasında kalıyor; açık pencerede şerit başlığa biniyor | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/ui/` |
| **Y4** | Yüksek | Ölü `.wclose` seçicisi; gerçek `#win header .x` 667×375'te 34×34 (<44×44) | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/ui/` |
| **Y5** | Yüksek | Karakter penceresinde `[data-a="kxEquip"]` kuşanma düğmesi 76×38 / 72×38 (<44×44) | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/ui/` |
| **O1** | Orta | EN dilinde `"Pazara koy"`, `"Pazar yeri"` ve `+6'ya` / `+5'te` Türkçe ek sızıntısı; `en_kaynak.mjs` yakalamıyordu | `B1-01` (B1) | Neon | **Düzeltildi (pozitif + negatif kontrol) — Sonnet tekrar denetimi bekleniyor** | `docs/B1_FINAL_KANIT/en_kaynak_pos.json`, `en_kaynak_neg.json` |
| **O2** | Orta | `CLAUDE.md` Opus tek entegratör yetki çelişkisi; `ilerleme.js` 900/300 sn tavanları ve `bekci.mjs`/`calistir.sh` bayat süre/CPU açıklamaları | `B1-01` (B1) | Neon | **Düzeltildi — Sonnet tekrar denetimi bekleniyor** | `CLAUDE.md`, `test/tarayici/ilerleme.js`, `test/bekci.mjs`, `test/calistir.sh` |
| **O3** | Orta | Sonnet'in iki bağımsız denetim raporu, betikleri ve ham kanıtları `team-b/integration` dalında yoktu | `B1-01` (B1) | Neon | **Tamamlandı (değiştirilmeden alındı)** | `docs/B1_SON_KABUL_DENETIMI.md`, `docs/B1_SONNET_BAGIMSIZ_DENETIM.md` |
| **D1** | Düşük | `47/47` regresyon beyanı `icerik/en_anahtar (rapor)` bilgilendirme satırını kapı sayıyordu; `guvenlik.test` PG SKIP açıkça yazılmamıştı | `B1-01` (B1) | Neon | **Düzeltildi (46/46 gerçek kabul kapısı + 1 rapor + 1 PG SKIP notu)** | `docs/DEVAM_DURUMU.md`, `docs/B0_REGRESYON_HAM_KANIT.md` |
| **D2** | Düşük | Karakter penceresinde yardımcı yuvalar/sekmeler (`kxSlot` 34×34, `sp` 22×22, `kxF` 28px) <44×44 | `B3-01` (B3) | Neon | **Açık (B1 kapsamı dışı; B3 108 ekran aşamasına ertelendi)** | `docs/B1_SON_KABUL_DENETIMI.md` |



