# O-5 / O-6 / O-10 Teknik Teslim Raporu (07.12.2026)

> **Kapsam ve Bağımsızlık Beyanı:** Bu teslim yalnız kullanıcı tarafından yetkilendirilen **O-5**, **O-6** ve **O-10** görsel/çizim katmanı görevlerini kapsar. Kendi çalışmamıza nihai bağımsız kabul VERİLMEZ; bağımsız görsel/regresyon doğrulaması Batu ve yetkili denetçilerdedir. R29, Sv65, H1 ve gizli holdout kapsam dışıdır.

## 1. Dal, Taban ve Değişen Dosyalar

- **Çalışma dalı:** `team-b/neon-o5-o6-o10` (ayrı dal; `team-b/integration`, `team-b/batu-devam` ve Opus dalına doğrudan yazılmadı)
- **Batu tabanı:** `e9c9fb97622d1ed8b37de852fb22f67e7adbd63b` (`origin/team-b/batu-devam`)
- **Opus O-2/O-7/O-8 referansı:** `a89b311e4f9860cfd40b37c6d3d55f00a4ab8abd` (`origin/claude/opus-55-developer-prep-5qkdws`) — `d9654fd` commit'i ile yalnız `oyun-son/js/combat.js` içindeki O-2, O-7 ve O-8 satırları birebir korundu.
- **Değiştirilen oyun kaynakları (yalnız 3 çizim/kamera dosyası):**
  1. `oyun-son/js/savas-arka.js` — `PROJ.minR` + `setProjector(pos, look, minR = 0)` ve `buildBackdrop` içinde `R = Math.min(80, Math.max(21, PROJ.minR || 0, dist))`. `depthTest = false` KULLANILMADI.
  2. `oyun-son/js/combat.js` — `DD_SAVAS_GORUNUM` (`birimOlcek: 1.40`, `mobOlcek: 1.56`, `bossOlcek: 1.16`, `bossX: -1.8`, `bossZ: 5.1`, `formYay: 1.12`), `spot()` boss konumu ve diziliş açıklığı, `place()` 2B/3B birim ve boss ölçeği, ilk dalga kamera kestirimi (`pred`) ile `O.h * 0.78` uyumu ve tüm dalgalar üzerinden `maxD + 5` projektör `minR` aktarımı. Opus'un O-2/O-7/O-8 satırlarına dokunulmadı.
  3. `oyun-son/js/savas-kamera.js` — Batu'nun dikey `412×915` (`html.rot`), `#bboss`, `focusBoss` ve `K.bbos` düzeltmeleri korundu; `measureSafe()` dikey güvenli bandı sıkılaştırıldı (`#bwho` yalnız görünürken pay alır) ve `pts()` içine 2B boss boyalı tepe payı (`O.h * 0.78 * k`) eklendi.
- **Dokunulmayan alanlar:** `oyun-son/shared/**` (0 değişiklik), hasar/olay sırası/denge tabloları, özgün karakter/boss varlıkları, `oyun-son/index.html`, `oyun-son/js/pk-*`, `oyun-son/css/pk-*`. Yeni grafik üretilmedi.

## 2. Kök Neden ve Çözüm Özeti

- **O-10 (Kurtadam ve diğer boss görünürlüğü):** `combat.js` ilk dalga kestirimi (`pred`) eski 3B ölçek formülüyle boss yüksekliğini `~6,58` abartıyor, `KAM.begin` projektörü `x ≈ 16` gerisine çekiyordu; boss `(-5.5, -6.27)` konumunda projektöre `24,46` birim uzakta kalarak `buildBackdrop` dikey perdesinin (`R = 23,51`, `depthWrite: true`) arkasına düşüyordu. Kalıcı geometrik çözüm: (a) tüm dalgalardaki en uzak birim/boss uzaklığına `+5` pay eklenerek `setProjector(r.pos, r.look, maxD + 5)` ile perde yarıçapı her zaman birimlerin arkasına alındı; (b) `bossX = -1.8`, `bossZ = 5.1 * kz` ile boss kadrajın içine çekildi.
- **O-5 (Boss konumu, büyüklüğü ve kadrajı):** 2B boss ölçeğine `bossOlcek = 1.16` çarpanı eklendi (`place()` satır 255'te kaybolan boss ayrımı giderildi), `savas-kamera.js` `pts()` ve `combat.js` `pred` boss boyalı tepesini (`O.h * 0.78`) ortak kullandı; boss başı `#bboss` çubuğunun altında kalmıyor.
- **O-6 (Savaş birim ölçeği ve diziliş/HUD):** `DD_SAVAS_GORUNUM` sözleşmesiyle kahraman (`birimOlcek: 1.40`), yaratık (`mobOlcek: 1.56`) ve diziliş açıklığı (`formYay: 1.12`) eklendi; `savas-kamera.js` dikey güvenli bandı optimize edilerek `1-3` savaşında kahraman boyu `880×406`'da `%51,0 → %56,9`, `667×375`'te `%59,7`, `1440×900`'da `%71,2` oldu; `.hud` çakışması `0`, `#skills` çakışması `0`.

## 3. Önce / Sonra Ölçüm Tablosu (Kaynak Sürümü: `kaynak.html`)

| Senaryo | Halk | Çözünürlük | Önce `heroHPct` | Sonra `heroHPct` | Önce `bossHPct` | Sonra `bossHPct` | Önce `bossDist / R` | Sonra `bossDist / R` | Sonra Boss Piksel Farkı | `.hud` Çakışma |
|---|---|---|---:|---:|---:|---:|---|---|---:|---:|
| `1-25` (Kurtadam) | Elentha | `880×406` | %39,7 | **%41,1–45,1** | %23,9 (gizli) | **%42,6–45,1** | 24,46 / 23,51 (`ARKADA`) | **18,38 / 23,38 (`ÖNDE`)** | **5.290 px** | 0 |
| `1-25` (Kurtadam) | Kragmir | `880×406` | — | **%39,2** | — | **%40,9** | — | **18,38 / 23,38 (`ÖNDE`)** | **5.161 px** | 0 |
| `1-25` (Kurtadam) | Elentha | `667×375` | — | **%45,1** | — | **%46,4** | — | **17,72 / 22,72 (`ÖNDE`)** | **5.437 px** | 0 |
| `1-25` (Kurtadam) | Kragmir | `667×375` | %44,8 | **%45,1** | %25,3 (gizli) | **%46,7** | 23,79 / 23,69 (`ARKADA`) | **17,72 / 22,72 (`ÖNDE`)** | **7.638 px** | 0 |
| `1-25` (Kurtadam) | Elentha | `1180×820` | — | **%54,0** | — | **%54,3** | — | **17,01 / 22,01 (`ÖNDE`)** | **45.246 px** | 0 |
| `1-25` (Kurtadam) | Kragmir | `1440×900` | — | **%53,0** | — | **%53,2** | — | **17,24 / 22,24 (`ÖNDE`)** | **52.792 px** | 0 |
| `1-25` (Kurtadam) | Elentha | `412×915` | — | **%38,9** | — | **%36,2** | — | **11,06 / 21,00 (`ÖNDE`)** | **17.085 px** | 0 |
| `1-3` (3 dalga) | Elentha | `880×406` | %51,0 | **%56,9** | — | — | `R = 21,0` | `R = 21,0` | — | 0 |
| `1-3` (3 dalga) | Kragmir | `667×375` | — | **%59,7** | — | — | — | `R = 21,0` | — | 0 |
| `1-3` (3 dalga) | Elentha | `1440×900` | — | **%71,2** | — | — | — | `R = 21,0` | — | 0 |

## 4. Tüm Boss Aşamaları Görünürlük Taraması (`14/14`, `880×406`, `kaynak.html`)

Ham kayıt: `ham/sonra/boss_sweep_sancak_880x406.json`.

- **14/14 boss aşaması** (`1-25`, `2-15`, `2-20`, `2-25`, `3-5`, `3-10`, `3-15`, `3-20`, `3-25`, `4-5`, `4-10`, `4-15`, `4-20`, `4-25`) `bossInFront = true` (`bossDistProj ∈ [18,38; 20,12] < R = 23,38`) ve `bossClipped = false`.
- **13/14 aşamada** otomatik piksel farkı `3.988 – 10.350 px`. `3-20` (Harpi Kraliçesi) ölçüm anında (`3,6 sn`) henüz opaklık geçişinde olduğu için `diffPx = 80` döndü; 160 ms sonra alınan `cekim/sonra/boss_3-20_880x406.jpg` çekiminde Harpi Kraliçesi'nin kanatları ve gövdesi tam opaklıkta, `#bboss` altında net görünür durumdadır.

## 5. O-7 / O-8 Regresyon, Açılış Kartı ↔ Boss Tanıtımı ve Uyum Kontrolleri

- **O-7 (`ham/sonra/o7_o8_1-3_sancak_880x406.json`):** `1-3` 3 dalga boyunca 100 ms örneklemede `#btgt` gizli sayısı **`0`** (regresyon yok).
- **O-8:** Açılış kartı ilk dalga düşmanları ve 4 HUD yerleştikten sonra gösteriliyor (regresyon yok).
- **`.bopen` ↔ `.bosscard` çakışması (`ham/sonra/bopen_bc_1-25_sancak_880x406.json`):** SwiftShader ortamında `.bopen` `[6,55–8,35 sn]`, `.bosscard` `[10,56–13,10 sn]` aralığında göründü; **`bothVisibleCount = 0`, `rectOverlapCount = 0`, `maxRectOverlapPx2 = 0`**. *Not:* `.bopen` duvar saati `setTimeout(..., 2100)` (`combat.js:203`), `bossIntro` beklemesi ise oyun saati `wait(0.1) + wait(1.5) = 1,6 sn` kullandığından, tam 60 fps gerçek donanımda `1x` hızda teorik ~0,5 sn örtüşme oluşabilir (Opus'un `t2_4.png` notuyla uyumlu); O-8 satırlarına dokunulmadı.
- **1.024 tarihsel replay (`node test/uyum/replay_kayit.mjs`):** **`1024/1024` eşit**, `hata_sayisi: 0`.
- **EN dizgi taraması (`node test/dil/en_kaynak.mjs oyun-son`):** **`cevrilmemis: 0`**.

## 6. Kaynak vs Paketli Sürüm Ayrımı ve Opus Import Haritası Notu

- **Tüm tarayıcı çekimleri ve ölçümleri salt kaynak sayfası (`SAYFA=kaynak.html`) üzerinden alınmıştır.** `oyun-son/index.html`, `oyun-son/js/pk-*.js` ve `oyun-son/css/pk-*.css` dosyalarına DOKUNULMADI; bu dalda bayat paketler bilerek taşınmadı/yenilenmedi.
- **Paket import haritası bulgusu (ayrı kayıt — kapsam genişletilmedi):** Batu'nun `e9c9fb9` dalındaki `oyun-son/index.html` import haritasında **230 girdi** ve bunların **13'ünde** `data:` yeniden dışa aktarım eşlemesi (`./js/audio.js`, `./js/i18n.js`, `./js/api.js`, `./js/combat.js`, `./js/engine3d.js`, `./js/p35-fx.js`, `./js/savas-birim2d.js`, `./js/ses-v51-harita.js`, `./js/ui-battle.js`, `./js/ui-core.js`, `./js/yaratik2d.js`, `./shared/battle.js`, `./shared/hero.js`) bulunduğu doğrulandı. Opus'un `a89b311` notunda bildirdiği `git archive` + `paketle.mjs` ile `data:` eşlemesinin 0'a düşmesi sorunu bu görev kapsamında değiştirilmedi; Batu paketi depodaki paketleme hattıyla üretmeli ve `index.html` üzerinde `data:` eşlemeleri ile `import('/js/ui-core.js')` yolunu entegrasyonda doğrulamalıdır.

## 7. Batu İçin Entegrasyon Talimatı

1. **Tek commit olarak al (B2 `shared/` çakışması yok):**
   - Bu daldaki `d9654fd` commit'i Opus'un `a89b311` `combat.js` O-2/O-7/O-8 hunks'ıdır (B2 entegrasyonuyla birlikte alınacaksa yalnız ikinci commit olan O-5/O-6/O-10 commit'ini `git cherry-pick` ile alın).
   - Etkilenen 3 dosya: `oyun-son/js/combat.js`, `oyun-son/js/savas-arka.js`, `oyun-son/js/savas-kamera.js`.
2. **Paket üretimi ve canlı doğrulama:**
   - Birleşik kaynaklardan `node tools/paket/paketle.mjs` ile paketi yeniden üretin (≤511 dosya ve `index.html` import haritası `data:` eşlemeleri kontrol edilerek).
   - Paketli `index.html` üzerinde `1-25` (Kurtadam), `3-20` (Harpi Kraliçesi), `4-25` (Adsız) ve `1-3` (3 dalga) için `880×406` ve `667×375`'te (Elentha + Kragmir) bağımsız görsel/B3 rubrik kontrolü yapın.
   - `bash test/calistir.sh` tam regresyonunu birleşik adayda çalıştırın.


---

## 8. Rev2 Düzeltme Turu (07.12.2026 — `5093d6d` Sonrası Kalan Kusurlar)

`5093d6d` incelemesindeki 5 hedef kusur O-10 kazanımı, O-7/O-8 davranışı, mekanikler ve paketleme sistemi korunarak kapatıldı:

1. **HUD çakışmaları (`3-5, 3-10, 3-15, 4-5, 4-10, 4-25`):** `oyun-son/js/combat.js` `hudAyir()` içinde `#bboss` altına indirilen veya üst tavana sıkışan çubukların mevcut `yer` çubuklarıyla çakışmayı yeniden çözmesi eklendi → etkilenen **8/8 boss aşamasında `hudOverlaps = 0`** (`ham/rev2/boss_affected_880x406.json`).
2. **Boss ↔ `#bboss` gerçek boyalı piksel örtüşmesi ve `3-25` / `4-25` UI ayrımı:** `olcum_araci.mjs` `checkBossPixelVisibility` saat duraklatmalı (`clock.scale = 0`) + `#bboss` gizli piksel farkı ile ham dörtgen (`quad`) ve gerçek boyalı piksel örtüşmesini ayırdı. `savas-kamera.js` `pts()` içinde boss tepe payı `0.88 * O.h` ve `K.bbos` aktifken `0.34` baş üstü payı verildi:
   - `1-25` Elentha `880×406`: `quad = 3.480 px²` (şeffaf üst tuval), **gerçek boyalı `paintedBbossPx = 0`**, `paintedSkillsPx = 0`, `bossDiffPx = 8.594 px` (`ham/rev2/1-25_sancak_880x406.json`).
   - `1-25` Kragmir `667×375`: `quad = 1.848 px²`, **gerçek boyalı `paintedBbossPx = 0`**, `paintedSkillsPx = 0`, `bossDiffPx = 7.962 px`.
   - `3-25` Elentha `880×406`: **gerçek boyalı `paintedBbossPx = 0`**, `paintedSkillsPx = 0`, `bossDiffPx = 11.565 px`.
   - `4-25` Elentha `880×406`: **gerçek boyalı `paintedBbossPx = 0`**, `paintedSkillsPx = 0`, `bossDiffPx = 10.660 px`.
3. **Boss ↔ yardımcı yaratık ayrımı:** `combat.js` içinde `bossX: -1.4`, `bossZ: 7.0` ve `BOSS_ESCORT` (`[[2.85, 1.85], [0.45, 3.65]]`) eklendi; boss yardımcıların ve `#bboss`'un sağında ayrı kulvara alındı (`cekim/rev2/1-25_sancak_880x406.jpg`, `3-25_sancak_880x406.jpg`, `4-25_sancak_880x406.jpg`).
4. **O-6 normal savaş büyümesi:** `savas-kamera.js` `measureSafe()` içinde köşe kartlarının (`#bp`/`#btgt`) orta alanı kapatmadığı dikkate alınarak dikey bant açıldı; `DD_SAVAS_GORUNUM` (`birimOlcek: 1.56`, `mobOlcek: 1.76`, `formYay: 1.18`) ile:
   - `1-3` Elentha `880×406`: `heroHPct` **`%51,0 → %66,0`** (`1,29×`), `mobHPcts` **`[%34,5; %28,1; %27,1] → [%50,5; %41,6; %40,9]`** (`1,46×–1,51×`), `hudOverlaps = 0`, `uiOverlaps = []`.
   - `1-3` Kragmir `667×375`: `heroHPct = %66,9`, `mobHPcts = [%52,8; %43,7; %41,6]`, `hudOverlaps = 0`, `uiOverlaps = []`.
5. **404 kaynak hatalarının nedeni:** Yerel HTTP sunucu günlüğünden (`python3 -m http.server`) doğrudan doğrulandı: 404 yanıtlarının **%100'ü tarayıcının otomatik istediği `GET /favicon.ico HTTP/1.1 404`** isteğidir (`oyun-son/favicon.ico` yok; `tools/p35/b3_cek.js:41` bu nedenle `/favicon/` yoksayar). Eksik oyun betiği, görseli, dokusu veya sesi yoktur.
6. **Uyum ve regresyon:** `node test/uyum/replay_kayit.mjs` **`1024/1024` eşit** (`hata_sayisi: 0`), `node test/dil/en_kaynak.mjs oyun-son` **`cevrilmemis: 0`**, O-10 `bossInFront = true` (8/8).
