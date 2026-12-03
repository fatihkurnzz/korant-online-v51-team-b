# Korant Online V51 — B Ekibi Görev ve Dosya Sahipliği Matrisi (B0 Başlangıç)

**Temel Commit:** `3a070cd` (`v51-kapanis-2026-12-02`, Motor 91)  
**Ana Entegrasyon Dalı:** `team-b/integration` (tek yazar: Neon)  
**Koordinasyon ve Denetim:** Dot ve GPT-6.2  
**Varlık Üretimi:** Gemini (bağımsız varlık üreticisi)  
**Opus / Sonnet:** Opus (Claude Code üzerinden hazır); Sonnet, Opus'un alt ajanıdır.  
**Test Süresi Protokolü (2026-12-03, Kalıcı ve Genel Kullanıcı Kararı — bkz. `docs/B_SURE_KISITI_KALICI_KARAR.md`):** 3 dakika (180 sn) çalışma ve test süresi kısıtı geçmiş, mevcut ve gelecekteki tüm kapsam içi çalışmalar için **Neon, Codex, Opus, Sonnet** ve tüm alt ajanlar adına tamamen kaldırılmıştır. R28/R29 kriterleri, **54 seviye**, **200 bağımsız tohum**, **45 aktör hamlesi sınırı** ve diğer tüm oyun kabul kriterleri aynen korunur; uzun koşular **kayıt noktalı (checkpoint'li) ve devam ettirilebilir** test altyapısıyla yürütülür.

| Görev ID | Faz | Tek Yazar | Dal | Dosya Sınırı | Bağımlılıklar / Yeniden Test Kapsamı | Bağımsız Doğrulayıcı | Durum |
|---|---|---|---|---|---|---|---|
| B0-01 | B0 | Neon | `team-b/integration` | `docs/B0_*`, `docs/B_ORTAM_KANITI.md`, `docs/B_TAKIP/*`, `docs/B_GOREV_MATRISI.md`, `docs/DEVAM_DURUMU.md` | 22/22 alım, geri kurulum, başlangıç regresyonu, 2 halk rota pilotu, GitHub aktarımı + `v51-kapanis-2026-12-02` etiketi, Neon & Codex yazma doğrulaması | Dot / GPT-6.2 | Tamamlandı (canlı Yapıt pilotu ve tam R28/R29 açık) |
| B1-01 | B1 | Neon | `team-b/b1-canta-ors-pilot` | `oyun-son/js/ui-*.js`, `oyun-son/css/*.css` (yalnız Çanta/Örs/dokunma hedefi) | İki halk 880×406 & 667×375, Çanta düğme taşması, 44×44 px, Örs +5 koruma + kayıt kalıcılığı | Sonnet (Opus alt ajanı) / Katkısız oturum | B1 izni bekleniyor |
| B1-02 | B1 | Neon | `team-b/b1-kritik-ses` | `oyun-son/js/audio*.js`, `oyun-son/js/ui-battle.js` | `v51_ses_yaratik` (`npcEn` EN susturma), Örs 2400/2000 ms tek olay, zafer ezgisi | Sonnet (Opus alt ajanı) / Katkısız oturum | B1 izni bekleniyor |
| B1-03 | B1 | Codex | `team-b/codex-tests` | `test/denge/*`, `tools/denge/*` (sürümlü koşucu ve fikstür) | Eşit bütçe fikstürleri ve deterministik koşucu dondurma | Neon + Katkısız oturum | B1 izni bekleniyor (Codex yazma doğrulandı) |
| B2-01 | B2 | Opus (Claude Code) | `team-b/opus-balance` | `oyun-son/shared/battle.js`, `skills.js`, `bots.js`, `paths.js` (savaş/AI/denge) | R28/R29 54 seviye, 200 bağımsız tohum, PvE/Avcı, boss, toplu savaş | Codex (bağımsız tohum) + Sonnet | B1 çıkışı bekleniyor (Opus hazır) |
| B2-02 | B2 | Codex | `team-b/codex-economy` | `oyun-son/shared/items.js`, `economy*`, `premium*`, `koz*` | Ekonomi/premium (40/36/32/28 gün), Köz ±%5, eşit bütçe PvP/PvE geri etkisi | Sonnet / Katkısız oturum | B1 çıkışı bekleniyor |
| B3-01 | B3 | Neon | `team-b/b3-108-ekran` | `oyun-son/js/ui-*.js`, `oyun-son/css/*`, `oyun-son/img/*` (Gemini varlıkları entegre edilir) | Çekirdek rota → 108/108 P35 (90–95 sadakat), 17 doğru durum, 9 Yashka | Sonnet / Katkısız oturum | B2 çıkışı bekleniyor |
| B4-01a | B4 | Codex | `team-b/codex-perf-paket` | `tools/paket/*`, `test/perf/*` | Yavaş 4G / 4× CPU (<10 sn, ideal <6 sn) ölçüm/paketleme, 445/511 dosya bütçesi | Neon + Sonnet | B3 çıkışı bekleniyor |
| B4-01b | B4 | Neon | `team-b/neon-perf-istemci` | `oyun-son/js/*`, `oyun-son/css/*` (`shared/battle.js` hariç; savaş dosyası gerekirse Opus incelemeli) | İstemci açılış/çizim performans yamaları ve birleşik regresyon | Codex + Sonnet | B3 çıkışı bekleniyor |
| B5-01 | B5 | Opus (Claude Code) | `team-b/artifact` | `tools/yapit/*` (mekanik değiştirmeden) | Yeni özel Yapıt 3'lü kanıt (manifest SHA, Chromium 880×406, Android) | Neon + Kullanıcı | B4 dondurması bekleniyor |

