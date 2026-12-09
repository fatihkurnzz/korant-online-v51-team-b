# Kaldığım Yer — Korant Online V51 (Neon → Claude Fable GitHub Devir Takibi)

> **09.12.2026 — BAĞLAYICI SON KULLANICI KARARI:** R28 geliştirme kapısı **KAPALI — KULLANICI_KABUL_ISTISNASI**. T3 Sv36 ilk hamle skoru 55,009; üst sınır 55; sapma 0,009 puan. Ham ölçüm FAIL ve 1 ihlal olarak aynen korunur; PASS'a çevrilmez. Bu tekil istisna için yeni kalibrasyon/tur yok. R29 T3 PASS (0 ihlal) korunur. Bu karar önceki 'kapı açık' ifadelerine üstün gelir; bağımsız kabul ve gizli holdout ayrı kalır. Dördüncü P8 denetçisi Grok 4.7 Uzman'dır (Grok Build değil); geçmiş katkılar beyan edilir. Fable mevcut dalından diğer gerçek açıkları tamamlar; Bronz XP hedefi 36±1 gün, mevcut 37,31; Hızlı Av/Keşif onaylı kurallarına göre, ses manifesti, canlı Yapıt ve dağıtım performansı, NI-3/K3/K4a/K4d ve mevcut HUD/başkent teslimi dahil. Muhafız işi Fable'a verilmez; yeni kapsam/harcama/kamusal yayın yok. Ara onay yok; nihai aday, geçerli kanıtlar ve özel Yapıt teslimi gerekir.

> **09.12.2026 — FABLE DEVRİ:** Tek giriş dosyası ve kopyala-yapıştır istem: [`FABLE_DEVIR_2026-12-09.md`](./FABLE_DEVIR_2026-12-09.md). Eski `CLAUDE_FABLE_DEVIR_PROMPTU.md` tarihsel.

> **09.12.2026 — TARİHSEL T2 (Claude Opus 5.5):** Opus REV04 devir paketi devralındı; **T2 tamamlandı: R28 PASS, R29 FAIL (3 mutlak ihlal)**. Opus `9206c28` + GPT `f318e7e` `team-b/batu-devam`'a birleşti (`72eb36e`, `KIT_URUN=1`); T2 kanıtı birleşik adaya 12/12 bayt eşdeğerlikle devralındı. REV04 hakları tükendi → B2 R29 kapısı kullanıcı kararında. Ayrıntı: [`r2829_entegrasyon/ENTEGRASYON_RAPOR.md`](./r2829_entegrasyon/ENTEGRASYON_RAPOR.md). Sıradaki aktör: **Fable**. `p8_ready:false`, `independent_acceptance:false`.

> **08.12.2026 — EN GÜNCEL (Claude Opus 5.5): Faz 3–7 tamamlandı, P8 öncesi DURULDU.** Dondurma: [`FAZ7_B6_ARA_P7_DONDURMA.md`](./FAZ7_B6_ARA_P7_DONDURMA.md) (ürün `a5cd693`, oyun-son ağacı `5367f2c`, yapıt manifest `750e5024…`). P7-A PG16 GEÇTİ; B4 brotli 25,4/5,8 sn GEÇTİ (sıkıştırmasız soğuk şerh); B5 `calistir.sh tarayici` TÜMÜ GEÇTİ; yapıt 7/7. BLOCKED: canlı Yapıt (K1), B2 kabul (Opus T2 59/108), ses manifest yeniden üretimi (dış kaynak dizini), holdout. Sıradaki aktör: **Fable** (§3 açık engeller). `p8_ready:false`, `independent_acceptance:false`.

> **08.12.2026 — GÜNCEL (Claude Opus 5.5): Faz 2 KAPANDI.** Madde 21–23, 26–38 `KOD_VE_OLCUM_TAMAM_P8_BEKLIYOR`; Madde 24–25 şerhli `BLOCKED` (canlı Artifact yayını bu oturumda yapılamıyor; paket+SHA256SUMS+talimat hazır). Canlı Playwright 21/21, Tur 17 12/12 (JS hatası 0), Node 14/14, yapıt 511 dosya statik+tarayıcı 7/7. Rapor: [`b3/FAZ2_URUN_DOGRULAMA_RAPOR.md`](./b3/FAZ2_URUN_DOGRULAMA_RAPOR.md), [`yapit/ERKEN_YAPIT_SERHLI_RAPOR.md`](./yapit/ERKEN_YAPIT_SERHLI_RAPOR.md). Yeni paket `pk-oyun-20ecb1d468.js`. Opus dalı `e012b4a` (T2 59/108'de durdu) TAMAMLANMADI → Opus birleşimi yok. Sıradaki: Faz 3 → Faz 7, P8 öncesi DUR. Genel UI kalite düzeltmeleri (Tur 17'deki 667/1280 dokunma alanları dahil) Fable'ındır.

- **Etkin Dal:** `team-b/batu-devam` (`fatihkurnzz/korant-online-v51-team-b`)
- **Son Kararlı Tamamlanan Faz:** Faz 0 (`40a059d`) + **Faz 1 (`0335b17` — Madde 1–20 `KOD_VE_OLCUM_TAMAM_P8_BEKLIYOR`, `independent_acceptance: false`)**
- **Güncel Aşama:** **Faz 2 Ara Checkpoint (WIP — Temiz P8 Adayı Değildir)** — kod, birim, EN, ses ve paketleme kapıları (`14` Node testi `RC=0`) geçti; canlı Playwright O-12/EN/P7A-LOCAL + Tur 17 tekrarı + erken `tools/yapit/*` doğrulaması **Claude Fable** tarafından tamamlanacak.
- **Devir Kanalı:** Yalnızca **GitHub (`team-b/batu-devam`)** üzerinden **Claude Fable**'a devir (Google Drive yasak/kullanılmaz). Kopyala-yapıştır devir istemi: [`CLAUDE_FABLE_DEVIR_PROMPTU.md`](./CLAUDE_FABLE_DEVIR_PROMPTU.md).

## Doğrulanmış Uzak Dal Başları (`git fetch` ile doğrulandı)
- `origin/team-b/gpt-koz-rev04`: `f318e7e` (`rev04: align historical test expectation with definitive status`)
- `origin/claude/opus-55-developer-prep-5qkdws`: `b2d0876` (`R28/R29 REV04: ölçüm defteri — T1 (tam doğrulama 1/2) başladı, durum in_progress`) — **HALEN `in_progress`; kör birleştirme yapma, Opus dosyalarına dokunma.**

## Bağlayıcı Orchestrator ve K1–K4 Kuralları
1. Aynı anda en fazla **2 paralel alt ajan**, yalnızca **salt okunur araştırma/kaynak taraması/log analizi** yapabilir.
2. Kod yazma, dosya düzenleme, `paketle.mjs`, `git commit`/`push`, PostgreSQL ve Chromium/Playwright koşuları **kesinlikle seri, aynı anda tek işlem** yürütülür.
3. B4 performans ölçümleri **boş VM'de, sıfır arka plan işçisi ve sıfır paralel alt ajanla** alınır.
4. K3 gereği tüm çalışmalar ve alt ajan çıktıları `KATKI_MATRISI.{json,md}` dosyasına işlenir; geliştirici/entegratör/alt ajan bağımsız B3/P8 kabulü veremez (`independent_acceptance: false`, `p8_ready: false`).
5. Claude Artifact canlı yayın erişimi yoksa erken Yapıt (`tools/yapit/*`) paketi + `SHA256SUMS.txt` + talimat bırakılır ve Madde 24–25 şerhli `BLOCKED` işaretlenir (K1).

## Faz 2 Ara Checkpoint Özeti (Tamamlananlar vs Kalanlar)
Ayrıntılı ham doğrulama raporu: [`b3/FAZ2_CHECKPOINT_DURUM.md`](./b3/FAZ2_CHECKPOINT_DURUM.md).

### Tamamlanan Kod, Paket ve Node Doğrulamaları (`RC=0`)
- **`P7A-AL`:** `oyun-son/shared/metaops.js` (`o.at = env.now;`), `oyun-son/js/ui-cevrimici.js` (`O.cid` değişiminde yeniden eşitleme, `isServerReady`, `isChecking` → `'Kontrol…'`, 3 sn hız sınırı, `visibilitychange`, `claiming` kilidi), `test/birim/cevrimici_odul.mjs` → **`6 test GECTI`**.
- **`P7A-LOCAL`:** `oyun-son/js/api.js` (`!LOCAL` koruması ile `/api/auth/logout` engellendi).
- **`E-ENERJI`:** `oyun-son/shared/content.js` (`levelUpBonus: 120` kırpmasız), `oyun-son/js/i18n/en-ui.js:337` (`120` enerji) → `b2_ekonomi_koruma.mjs` (**`4 test GECTI`**), `replay_kayit.mjs` (**`1024/1024, hata_sayisi: 0`**).
- **`K-12`:** `oyun-son/shared/world.js` (bot DM reddi, sahte `BOT_REPLIES` kaldırma, `extra = null`; gerçek sohbet/arkadaşlar ve Opus `bots.js` korundu).
- **`EN`:** `oyun-son/js/i18n/en-ui.js:4869` (`'Kontrol…': 'Checking…'`) → `en_tamamlama.mjs` (**`ok:662, bad:0`**), `en_kaynak.mjs` (**`cevrilmemis:0`**), `yetenek_en.mjs --kontrol` (**`yetenek:203, aciklama:186, yazildi:false`**), `en_anahtar.mjs` (**`buDegisiklikleBayatlayan:0`**).
- **`O-12`:** `oyun-son/js/ui-ses.js` + `oyun-son/js/ui-battle.js` (savaş sonucu otoriter ezgi + `'result'` çıkışında temiz fade-out).
- **`§14 & §15`:** Yalnızca `oyun-son/audio/{arka-plan,boss}.{mp3,ogg}` silindi (`intro.{mp3,ogg}`, `kizil-goz.{mp3,ogg}`, `masters/audio/intro_ozgun_master_128k.mp3`, `fonts/OFL-SourceSerif4.txt`, 42 sahne korundu); `oyun-son/js/sfx.js`, temiz `oyun-son/audio/v51/LICENSE-ACE-STEP-MIT.txt`, `docs/fable/kanit/ses/*` ve `test/ses/*` güncellendi → `ses_baglanti.mjs` (**`muzik:18`, 0 eksik**), `ses_denetim.mjs` (**`1053 geçti, 0 kaldı`**), `v51_ses.mjs` (**`301 geçti, 0 kaldı`**).
- **Paket & Statik:** `paketle.mjs` ile `oyun-son/index.html`, `js/pk-giris-001417f92d.js`, `js/pk-oyun-40657a32b0.js`, `tools/paket/durum.json` yenilendi → `paket_taze.mjs` (**`gecti:true`**), `dosya_siniri.mjs` (**`498 <= 511, gecti:true`**), `NODE_OPTIONS=--experimental-vm-modules node test/statik/importlar.mjs` (**`modul:276, hata:0`**), `referans.mjs` (**`toplam:498, eksik:1`** yalnız bilinen `minidizi.js`).

### Sıradaki Adımlar (Claude Fable Devraldıktan Sonra)
1. **Faz 2 Kalanları (Madde 21–38 kapanışı):**
   - Yeniden paketlenen `oyun-son/index.html` üzerinde canlı Chromium/Playwright doğrulaması yaz ve çalıştır:
     - `K-12` sohbet / arkadaş listesi, `P7A-AL` sayaç/erken AL yokluğu, `E-ENERJI` TR+EN Rehber `120`, `Karakter/Ustalık` (`667x375` `olce=0`), `Kader Çarkı` (`667x375` `olce=0`), **`O-12` savaş zaferi → Hub dönüşü ses fade-out** (not: ara koşuda `#win [data-a="stage"][data-id="1-1"]` sonrası `data-scr="vs"` zaman aşımına uğradı; `loadGate` sonrası bekleme/tekrar deneme gerekir), **`EN` `880x406` HUD**, **`P7A-LOCAL` `kaynak.html?local=1` `logout()` sıfır `/api/auth/logout` isteği**.
     - *Not:* `html.sehir2` modunda HUD'da 2 `[data-a="drawer"]` düğmesi vardır; görünür olan `.s2-lr [data-a="drawer"]`'dır (`getBoundingClientRect().width > 0`).
   - Yeni paket (`pk-oyun-40657a32b0.js`) ile `12` Tur 17 görünüm/dokunma regresyonunu yenile.
   - Seri olarak `node tools/yapit/uret.mjs`, `node tools/yapit/partiler.mjs`, `NODE_PATH=... PLAYWRIGHT_BROWSERS_PATH=... node tools/yapit/dogrula.mjs --tarayici` (`7/7` sandbox, `<=511`, her ZIP `<=30.000.000` B) koş; yayın yetkisi varsa özel Artifact yayınla, yoksa `docs/B_KOORDINASYON/kanit_neon/yapit/ERKEN_YAPIT_SERHLI_RAPOR.md` + `BLOCKED` (Madde 24–25) işle; `yapit_cikti/`'yi git'e ekleme.
2. **Faz 3 (Madde 41–70):** `origin/team-b/gpt-koz-rev04` (`f318e7e`) + `b2_girdi_esitligi_rev04.patch` ve **yalnızca tamamlanmış** Opus teslimini 3 yönlü doğrulayıp birleştir; B2 denge testlerini koş.
3. **Faz 4–7 (Madde 71–105):** P7-A gerçek PG16 (`55432`) sunucu/yük/güvenlik testleri → Boş VM'de B4 performans medyanları → B5 son doğrulama + `bash test/ses/yeniden_uret.sh` + yapıt paritesi → B6-Ara/P7 dondurma paketi (**P8–P10'a girmeden DUR**).
