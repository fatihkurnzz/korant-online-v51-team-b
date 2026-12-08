# Faz 2 Ara Checkpoint Durumu (`team-b/batu-devam` — Claude Fable GitHub Devri)

> **DURUM: Faz 2 Ara Checkpoint (WIP) — Temiz P8 Adayı Değildir (`independent_acceptance: false`, `p8_ready: false`)**  
> Bu kayıt, Neon tarafından geliştirici ön doğrulaması kapsamında GitHub (`team-b/batu-devam`) üzerinden **Claude Fable**'a devir anındaki doğrulanmış ilerlemeyi ve kalan açık doğrulamaları eksiksiz özetler. Hiçbir maddeye bağımsız kabul verilmemiştir.

## 1. Taban ve Uzak Dal Durumu (`git fetch` ile doğrulandı)
- **Etkin Geliştirme Dalı:** `team-b/batu-devam` (`fatihkurnzz/korant-online-v51-team-b`)
- **Faz 0 Tabanı:** `40a059d` (`40a059d4367711a120ff1e65d1b50568ce6f8de9`)
- **Faz 1 Üst Kaydı (Ebeveyn / Parent SHA):** `0335b17` (Madde 1–20 `KOD_VE_OLCUM_TAMAM_P8_BEKLIYOR`; bkz. `GOREV_TAKIP.json`)
- **Uzak GPT REV04 Dalı (`origin/team-b/gpt-koz-rev04`):** `f318e7e` (`rev04: align historical test expectation with definitive status`) — Faz 3'te entegre edilecek.
- **Uzak Opus Dalı (`origin/claude/opus-55-developer-prep-5qkdws`):** `b2d0876` (`R28/R29 REV04: ölçüm defteri — T1 (tam doğrulama 1/2) başladı, durum in_progress`) — **HALEN TAMAMLANMAMIŞ (`in_progress`); kör birleştirme yapılmadı, Opus dosyalarına dokunulmadı.**

## 2. Bu Faz 2 Ara Checkpoint İçindeki Kod, Ses, Dil ve Paket Değişiklikleri
- **`P7A-AL` (Çevrimiçi Ödül):** `oyun-son/shared/metaops.js` (`o.at = env.now;`), `oyun-son/js/ui-cevrimici.js` (`O.cid` karakter değişiminde yeniden eşitleme, `isServerReady`, `isChecking` → `'Kontrol…'`, 3 sn hız sınırlı `tick(force)`, `visibilitychange`, çift-tıklamaya karşı `claiming` kilidi), `test/birim/cevrimici_odul.mjs` (6 birim testi).
- **`P7A-LOCAL` (Yerel Çıkış):** `oyun-son/js/api.js` (`!LOCAL` koruması ile yerel kipte `/api/auth/logout` HTTP 501 isteği önlendi).
- **`E-ENERJI` (Seviye Atlama Enerjisi +120):** `oyun-son/shared/content.js` (`levelUpBonus: 120`), `oyun-son/js/i18n/en-ui.js:337` (`30 → 120`; dükkân `+30` paketi korundu).
- **`K-12` (Sahte Bot Sohbeti Kapatma):** `oyun-son/shared/world.js` (bot DM reddi, sahte `BOT_REPLIES` kaldırma, `extra = null`; gerçek oyuncu sohbeti ve arkadaş listesi korundu; Opus `shared/bots.js` değiştirilmedi).
- **`EN` (İngilizce Tamamlama):** `oyun-son/js/i18n/en-ui.js:4869` (`'Kontrol…': 'Checking…'`).
- **`O-12` (Zafer Ezgisi ve Çıkış Fade-Out):** `oyun-son/js/ui-ses.js` (`lastBattleResultId`, `playBattleResult`, `hooks.battleResult`, `battle.finish` + `err?.info?.done` koruması, `'result'` sahnesinden çıkınca müzik sönümleme), `oyun-son/js/ui-battle.js` (`hooks.battleResult?.(b?.id, r);`).
- **`§14 & §15` (Eski Müzik Değişimi ve ACE-Step MIT Bildirimi):**
  - Yalnızca `oyun-son/audio/arka-plan.{mp3,ogg}` ve `oyun-son/audio/boss.{mp3,ogg}` kaldırıldı.
  - **Korunan varlıklar (`ls -la` doğrulandı):** `oyun-son/audio/intro.{mp3,ogg}`, `oyun-son/audio/kizil-goz.{mp3,ogg}`, `masters/audio/intro_ozgun_master_128k.mp3`, `oyun-son/fonts/OFL-SourceSerif4.txt`, 42 özgün sahne, Neon V4 272.832 savaş kanıtı.
  - `oyun-son/js/sfx.js` güncellendi (`HUB_URL`/`BOSS_URL` kaldırıldı; `mus.tema` → `seq('mus.hub.sancak')`, `mus.boss` → `seq('mus.boss')`).
  - Temiz `oyun-son/audio/v51/LICENSE-ACE-STEP-MIT.txt` eklendi.
  - `docs/fable/kanit/ses/{olcum_ham.json,olcum_ozet.json,tablo_dosyalar.md}` ile `test/ses/ses_baglanti.mjs`, `test/statik/dosya_siniri.mjs`, `test/birim/ses_denetim.mjs`, `test/ses/ses_manifest.py` yeni ses sınırlarına göre güncellendi.
- **Yeniden Paketleme (`paketle.mjs`):** `oyun-son/index.html`, `tools/paket/durum.json`, `oyun-son/js/pk-giris-001417f92d.js`, `oyun-son/js/pk-oyun-40657a32b0.js` güncellendi (eski hashli `pk-giris-f6c1b8a5cf.js` ve `pk-oyun-4413229160.js` kaldırıldı).

## 3. Devir Öncesi Seri Doğrulama Çıktıları (Node Birim / EN / Ses / Statik — Tümü `RC=0`)
Ham tam günlük (VM yerel yedeği): `/home/antigravity/korant-kanit/faz2/pre_handover_checks.txt`

| Komut | Çıktı Özeti | RC |
|---|---|---|
| `node test/birim/cevrimici_odul.mjs` | `cevrimici_odul: 6 test GECTI` | `0` |
| `node test/birim/b2_ekonomi_koruma.mjs` | `b2_ekonomi_koruma: 4 test GECTI` | `0` |
| `node test/uyum/replay_kayit.mjs` | `"gecti": true, "guncel_motor": 93, "toplam": 1024, "esit": 1024, "hata_sayisi": 0` | `0` |
| `node test/birim/en_tamamlama.mjs` | `{"ok":662,"bad":0,"npc":112,"npcTekil":105,"yukleme":29,"altyazi":36}` | `0` |
| `node test/dil/en_kaynak.mjs oyun-son` | `{"toplamParca":7961,"turkceKalan":116,"kapsamDisi":116,"cevrilmemis":0}` | `0` |
| `node test/dil/yetenek_en.mjs oyun-son --kontrol` | `{"yetenek":203,"aciklama":186,"eskiSatir":186,"yazildi":false}` | `0` |
| `node test/icerik/en_anahtar.mjs oyun-son` | `en-content: {anahtar:2481,bayat:827,buDegisiklikleBayatlayan:0}; en-ui: {anahtar:3720,bayat:533,buDegisiklikleBayatlayan:0}` | `0` |
| `node test/ses/ses_baglanti.mjs oyun-son <out>` | `{"muzik":18,"muzik_dongu":14,"muzik_kisa":4,"amb":22,"sfx":48,"npc":36,"npc_metin":36}` (`0` eksik hedef/hiç çalmayan) | `0` |
| `node test/birim/ses_denetim.mjs oyun-son <out>` | `1053 geçti, 0 kaldı` | `0` |
| `node test/birim/v51_ses.mjs` | `kapali GECTI ...`, `aac GECTI ...`, `301 geçti, 0 kaldı` | `0` |
| `node test/statik/paket_taze.mjs` | `"gecti": true, "girdi": 295, "kaynak_karmasi": "5355b6ecd9bb8005", "ikili_dosya": 158, "surumlu_basvuru": 419, "hata": []` | `0` |
| `node test/statik/dosya_siniri.mjs` | `"gecti": true, "yayin_dosya": 498, "sinir": 511, "hata": []` | `0` |
| `NODE_OPTIONS=--experimental-vm-modules node test/statik/importlar.mjs` | `{"modul":276,"hata":0}` (`--experimental-vm-modules` zorunlu) | `0` |
| `node test/statik/referans.mjs` | `{"toplam":498,"kalip":169,"yok":3,"dogrudan":326,"eksik":1}` (`EKSIK shared/minidizi.js video/bolum-*.mp4`) | `0` |

## 4. Henüz Tamamlanmamış / Claude Fable Tarafından Yapılacak İşler
1. **Canlı Chromium/Playwright Faz 2 Doğrulaması (TAMAMLANMADI):**
   - Yeniden paketlenen `oyun-son/index.html` üzerinde canlı doğrulama yarım kaldı:
     - İlerleyen adımlar (K-12 sohbet, P7A-AL sayaç, E-ENERJI TR Rehber +120, Karakter/Ustalık `667x375` `olce=0`, Kader Çarkı `667x375` `olce=0`) ilk geçişte çalıştı;
     - Ardından `O-12` zafer ezgisi → Hub dönüşü testinde `#win [data-a="stage"][data-id="1-1"]` tıklandıktan sonra `locator('#win:not([hidden])[data-scr="vs"] [data-a="vsStart"]')` 10 sn zaman aşımına uğradı (`loadGate('zones')` / `stgSigdir` yeniden çizim veya tıklama zamanlaması incelemesi gerekir).
     - `EN` mod (`880x406` HUD + EN Rehber `gives 120 energy`), `P7A-LOCAL` (`kaynak.html?local=1` üzerinde sıfır `/api/auth/logout` HTTP isteği + yerel Menüde `logoutMenu` gizli) ve `O-12` canlı tarayıcı adımları henüz tamamlanmadı.
   - *Önemli UI Notu:* `html.sehir2` modunda HUD içinde iki `[data-a="drawer"]` bulunur: ilk olan `.lrail .lbtn[data-a="drawer"]` gizlidir, görünür olan `.s2-lr [data-a="drawer"]`'dır (`getBoundingClientRect().width > 0` ile seçilmelidir).
2. **Tur 17 (12 Koşu) Regresyon Tekrarı (TAMAMLANMADI):**
   - Yeni `pk-oyun-40657a32b0.js` paketiyle 12 Tur 17 görünüm/hata/dokunma koşusu (`2` halk × `2` dil × `3` çözünürlük) henüz yenilenmedi.
3. **Erken Yapıt (`K1`) Paketleme & Sandbox Doğrulaması (TAMAMLANMADI — Madde 21–26):**
   - `node tools/yapit/uret.mjs`, `node tools/yapit/partiler.mjs`, `NODE_PATH=... PLAYWRIGHT_BROWSERS_PATH=... node tools/yapit/dogrula.mjs --tarayici` (`7/7` sandbox, `<=511` dosya, her ZIP `<=30.000.000` bayt; `yapit_cikti/` git'e konmaz!) çalıştırılmalı.
   - Claude Artifact canlı yayın yetkisi varsa özel erken Yapıt yayınlanıp doğrulanır; yetki yoksa K1 gereği `SHA256SUMS.txt` + yayın paketi + `docs/B_KOORDINASYON/kanit_neon/yapit/ERKEN_YAPIT_SERHLI_RAPOR.md` hazırlanır ve Madde 24–25 `BLOCKED` işaretlenir, diğer fazlar durdurulmaz.
4. **Tam Ses Manifesti Yeniden Üretimi (`bash test/ses/yeniden_uret.sh`):**
   - `test/ses/ses_manifest.py` güncellenmiştir; tam FFmpeg/PCM ses manifesti yenilemesi B5 kapanışında veya Faz 2 son kontrolünde çalıştırılmalıdır.
5. **Faz 3–7:** GPT REV04 (`f318e7e`) + Opus tamamlanmış teslimi 3 yönlü bütünleştirme & B2 → P7-A PG16 → Boş VM'de B4 → B5 → B6-Ara/P7 donma paketi (P8–P10'a girmeden DUR).
