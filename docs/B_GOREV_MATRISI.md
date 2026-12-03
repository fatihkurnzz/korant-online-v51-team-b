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
| B1-01 | B1 | Neon | `team-b/b1-canta-ors-pilot` | `oyun-son/js/ui-*.js`, `oyun-son/css/*.css` (Çanta/Örs/dokunma hedefi/bildirim akışı) | İki halk 880×406 & 667×375, H-1, H-2, H-3, H-5, H-6, `stil_esdeger` 8518/8518, `en_kaynak` 0 | Sonnet (Opus alt ajanı) / Katkısız oturum | **Tamamlandı (`cb4d435`) — Bağımsız doğrulama bekleniyor** |
| B1-02 | B1 | Neon | `team-b/b1-kritik-ses` | `oyun-son/js/audio*.js`, `oyun-son/js/sfx.js`, `oyun-son/js/ui-ses.js`, `oyun-son/js/ui-esya.js` | `v51_ses_yaratik` 2 halk `ok:true` (EN altyazı), Örs 2400 ms tek olay, zafer ezgisi erken çıkış fade-out, `ses_denetim` 1057/1057 | Sonnet (Opus alt ajanı) / Katkısız oturum | **Tamamlandı (`968a6ca`) — Bağımsız doğrulama bekleniyor** |
| B1-03 | B1 | Codex | `team-b/codex-tests` | `test/denge/*`, `tools/denge/*` (sürümlü koşucu ve fikstür) | Eşit bütçe fikstürleri (5.184), kayıt noktalı/devam ettirilebilir R28/R29 (Sv12–65, 54×200, 45 aktör hamlesi) — `test/denge/B1-03.md` | Neon + GPT-6.2 | **Tamamlandı ve Entegre Edildi (`47c30ae`)** |
| B2-01 | B2 | Opus (Claude Code) | `team-b/opus-balance` | `oyun-son/shared/battle.js`, `skills.js`, `bots.js`, `paths.js` (savaş/AI/denge) | R28/R29 54 seviye, 200 bağımsız tohum, PvE/Avcı, boss, toplu savaş — girdiler: `docs/B2_01_OPUS_DENGE_GIRDILERI.md` | Codex (bağımsız tohum) + Sonnet | B1 çıkışı (Sonnet doğrulaması) ve B2 onayı bekleniyor |
| B2-02 | B2 | Codex | `team-b/codex-economy` | `oyun-son/shared/items.js`, `economy*`, `premium*`, `koz*` | Ekonomi/premium (40/36/32/28 gün), Köz ±%5, eşit bütçe PvP/PvE geri etkisi | Sonnet / Katkısız oturum | B1 çıkışı bekleniyor |
| B3-01 | B3 | Neon | `team-b/b3-108-ekran` | `oyun-son/js/ui-*.js`, `oyun-son/css/*`, `oyun-son/img/*` (Gemini varlıkları entegre edilir) | Çekirdek rota → 108/108 P35 (90–95 sadakat), 17 doğru durum, 9 Yashka | Sonnet / Katkısız oturum | B2 çıkışı bekleniyor |
| B4-01a | B4 | Codex | `team-b/codex-perf-paket` | `tools/paket/*`, `test/perf/*` | Yavaş 4G / 4× CPU (<10 sn, ideal <6 sn) ölçüm/paketleme, 445/511 dosya bütçesi | Neon + Sonnet | B3 çıkışı bekleniyor |
| B4-01b | B4 | Neon | `team-b/neon-perf-istemci` | `oyun-son/js/*`, `oyun-son/css/*` (`shared/battle.js` hariç; savaş dosyası gerekirse Opus incelemeli) | İstemci açılış/çizim performans yamaları ve birleşik regresyon | Codex + Sonnet | B3 çıkışı bekleniyor |
| B5-01 | B5 | Opus (Claude Code) | `team-b/artifact` | `tools/yapit/*` (mekanik değiştirmeden, H-4 dahil) | Yeni özel Yapıt 3'lü kanıt (manifest SHA, Chromium 880×406, gerçek Android nihai kabul) | Neon + Kullanıcı | B4 dondurması bekleniyor |

## Opus B0 Yapıt Pilotu Bulguları Takip Tablosu (H-1 – H-7)

| Bulgu Kodu | Önem | Özet | Hedef Görev / Faz | Tek Yazar | Durum | Kanıt |
|---|---|---|---|---|---|---|
| **H-1** | Yüksek | Çanta eylem düğmeleri (`Kuşan`, `Örs'te bas`, `Parçala`, `Sat`) 880×406 / 667×375 / 412×915 ekranlarında viewport dışında kalıyor | `B1-01` (B1) | Neon | **Düzeltildi (`cb4d435`) — Sonnet doğrulaması bekleniyor** | 2 halk × 2 ekran (`out: []`) |
| **H-2** | Orta | Çanta ve Örs dokunma hedefleri `<44×44 CSS px` | `B1-01` (B1) | Neon | **Düzeltildi (`cb4d435`) — Sonnet doğrulaması bekleniyor** | 2 halk × 2 ekran (`small: []`) |
| **H-3** | Orta | Örs ilk denemede pasif kalması (varsayılan olarak elindeki taşla basılabilen eşya seçimi + net rehberlik, mekanik değişmedi) | `B1-01` (B1) | Neon | **Düzeltildi (`cb4d435`) — Sonnet doğrulaması bekleniyor** | 2 halk × 2 ekran (`confirmEnabled: true`, `upgraded: true`) |
| **H-4** | Orta | `tools/yapit/uzanti_uyarla.py` `MANIFEST_SHA256.json` biçimini bozuyor (`kimlik`/`toplam` kayboluyor) ve `dogrula.mjs` `.m4a` arıyor | `B5-01` (B5) | Opus | Açık (B5 araç kapsamı) | `docs/B0_YAPIT_KANIT/butunluk.json` |
| **H-5** | Düşük | 667×375 sonuç ekranında "BAŞARIM 1" bildirimi "ZAFER" başlığının üstüne biniyor | `B1-01` (B1) | Neon | **Düzeltildi (`cb4d435`) — Sonnet doğrulaması bekleniyor** | `.p33-serit.savas-altta` alt bant (`seritTop > vh*0.5`) |
| **H-6** | Düşük | Öğretici hediye bildirimi Örs ekranına geçince de açık kalıyor | `B1-01` (B1) | Neon | **Düzeltildi (`cb4d435`) — Sonnet doğrulaması bekleniyor** | `clearToast()` ekran geçişinde (`toastAfterBag: ""`, `toastAfterOrs: ""`) |
| **H-7** | Risk | `.mp4` (AAC) sesler ve `.wasm` ikili dosyalar iOS/Safari ve gerçek Android WebView'de test edilmedi | `B5-01` (Nihai Kabul) | Kullanıcı + Opus | **Açık (Nihai kabule ertelendi — yapılmadı)** | `docs/B0_YAPIT_PILOTU.md` |


