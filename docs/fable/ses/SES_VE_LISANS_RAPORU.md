# Korant Online — ses varlıkları ve lisans kayıtları denetimi (Faz 3 / g_ses, 1 Aralık 2026)

**Dal:** `f3/g_ses` (üst kayıt `d4a1dc4`). Oyun kodu ve verisine (`oyun-son/`, `sunucu/`) yazılmadı; yalnız `docs/fable/ses/` ve `test/ses/` eklendi.

**Okumadan önce iki uyarı**
1. **Her sayı bir ölçümdür, dinleme kabulü DEĞİLDİR.** Hiçbir ses dinlenmedi. "Tık olabilir", "boşluk var" ifadeleri ölçülen sayının yorumudur,
   duyulduğu anlamına gelmez. Dinleme için: `DINLEME_KONTROL_LISTESI.md`.
2. **Lisans bölümü hukuki değerlendirme değildir.** Yalnız depoda ve teslim girdilerinde yazılı hangi kaydın var olduğunu gösterir.
   Lisans uydurulmadı; kanıt yoksa `LISANS_BELIRSIZ`. "Kullanıcı beğendi/onayladı" hak yerine geçmez.

Ham veri: `SES_MANIFEST.json` (varlık başına teknik bilgi + bağlantı + lisans), `BAS_SON_SESSIZLIK.json`, `lisans_kayitlari/` (teslim manifestlerinin
depodaki kopyaları), `test_kosu/` (test çıktıları). Yeniden üretim: `bash test/ses/yeniden_uret.sh [--testler]`.

## 0. Kısa sonuç

| Konu | Bildirilen | Gerçek (ölçülen) |
|---|---|---|
| Müzik | 18 | **18** V51 kimliği (14 döngü + 4 kısa ezgi) — **+ 4 eski müzik** (`intro`, `kizil-goz`, `arka-plan`, `boss`) bu sayının dışında: toplam 22 müzik kimliği |
| Ortam + savaş/arayüz sesi | 70 | **70** = 22 ortam döngüsü + 48 SFX parçası; kodla bağlanan SFX dosya kimliği **44** (4 `sfx_ayak_*` bilerek bağsız) |
| NPC seslendirmesi | 36 | **36** = 2 halk × 6 kişi × 3 an; 36/36 metinli, harita noktalı, tetikleyicili. **Şaman Yashka'nın repliği yok** |
| Dosya (çalışma zamanı) | — | **94** dosya, 53,5 MB: eski müzik 8, V51 müzik 36, ortam 44, SFX sprite 2, NPC sprite 4 |
| Eksik dosya / yetim dosya / yinelenen | — | **0 / 0 / 0** (karma ve çözülmüş PCM düzeyinde); iki yakın-kopya SFX çifti (§1.4) |
| Test | — | `ses_denetim` 1056/0 · `v51_ses` 301/0 · `ses_dongu` 58/58 çözme, dikiş sorunsuz · `ses_grafik` 9/9 · `v51_ses_yaratik` sancak + ocak geçti |
| Lisans (128 varlık kimliği) | — | **BELGELI 70 · KISMI 20 · LISANS_BELIRSIZ 38** (NPC 36 + `arka-plan` + `boss`) |

## 1. Manifest doğrulaması

### 1.1 Dosya envanteri (`oyun-son/audio/`, ffprobe + sha256)

| Grup | Dosya | Biçim | Kanal / örnekleme | Bit hızı | Süre |
|---|---|---|---|---|---|
| Eski müzik (`intro`, `kizil-goz`, `arka-plan`, `boss`) | 8 | `.ogg` Opus ×4, `.mp3` ×4 (44,1 kHz) | stereo | 28–96 kbps | 105,7–174,8 sn |
| V51 müzik `m01–m14`, `s01–s04` | 36 (18 × `.ogg` + `.m4a`) | Opus / AAC-LC | stereo 48 kHz | 32–116 kbps | döngü 129–136 sn · kısa ezgi 9,0–9,5 sn |
| Ortam `amb_*` | 44 (22 × 2) | Opus / AAC | stereo 48 kHz | 69–135 kbps | 25,3–32,0 sn |
| SFX sprite (`sfx`) | 2 | Opus / AAC | stereo 48 kHz | 92–109 kbps | 54,0 sn, 48 parça (0,22–1,65 sn) |
| NPC sprite (`npc-elentha`, `npc-kragmir`) | 4 | Opus / AAC | **mono** 48 kHz | 67–93 kbps | 56,8 / 46,7 sn, 18 + 18 parça (1,46–4,17 sn) |

Her dosyanın kodek/bit hızı/süre/etiket/sha256 değeri `SES_MANIFEST.json → dosyalar[]`; her kimliğin dosyası ve ölçümü `kimlikler.*`.

### 1.2 Kimlik ↔ dosya bağı
- **Kimlik → dosya (eksik):** 18 müzik × 2 biçim, 22 ortam × 2 biçim, 3 sprite × 2 biçim, 4 eski müzik × 2 biçim = 94 beklenen yol; hepsi diskte. **Eksik 0.**
- **Dosya → kimlik (yetim):** 94 dosyanın 94'ü bir kimliğe bağlı. **Yetim 0.** `audio/arka-plan.*` ve `audio/boss.*` yalnız dosyalar kapalıyken
  (`?v51ses=0` ya da V51 biçimi çalınamazsa) çalar; yetim değil, yedektir.
- **Harita ↔ gerçek süre:** `ses-v51-harita.js` ile 80 dosya (müzik 36 + ortam 44, iki biçim) arasında 50 ms'den büyük fark **yok**; 84 sprite parçasının hiçbiri dosya
  süresinin dışına taşmıyor, parçalar örtüşmüyor.
- **Kod → harita:** 47 SFX adı + 22 ortam adı + 5 kısa ezgi adı eşlemesinin hepsinin hedefi haritada var (`kontrol` bölümü boş).
  47 SFX adı 44 dosya kimliğine iner (üç çift ses paylaşıyor: `hit.axe`/`hit.mace`, `rar.1`/`rar.2`, `ui.coins`/`ui.sale`).
- **Bağsız:** `sfx_ayak_su/tahta/tas/toprak` (oyunda yürüme yok; bilerek).
- **Kodda geçip kayıtta olmayan ses yolu:** yok (`audio/mp4|ogg|wav` MIME dizgeleri dışında). `sw.js`/`index.html` hiçbir ses dosyasına başvurmuyor (önden inmez).
- **Ölü anahtar:** `V51_MOD_MUZIK` içinde `feud`, `duel`, `pk` kip tablosunda yok (zararsız).
- **Sentez-yalnız adlar:** kayıtlı 119 ses adının **67'sinin dosyası yok**, kodla sentezlenir (ör. `hit.bow`, `hit.staff`, `imp.fire/ice/bolt`, `swing.sword/axe/mace/staff/bow`, `bt.whirl`,
  `bt.burn/stun/freeze`, `bt.buff`, `bt.start`, `bt.wave`, `ui.tap/tab/toggle/modal/toast`, `anvil.strike/drop/break/safe`, `hub.*`, ortam içi tek seferlik `amb.*` olay sesleri; döngüler `amb.title`, `amb.portal` ayrıca sentez). Tam liste: `baglanti.sentez_yalniz_adlar`.
  Bu, 70 parçalık paketin savaş yeteneklerinin tümünü kapsamadığı anlamına gelir; dosya sesleriyle sentez sesler aynı oyunda karışık çalar (üslup uyumu dinlemeyle doğrulanmalı).

### 1.3 Açılış müziği ve master
| Denetim | Sonuç |
|---|---|
| `masters/audio/intro_ozgun_master_128k.mp3` var | **Evet** (MP3 128 kbps, 44,1 kHz, 154,64 sn; −12,3 LUFS, −0,2 dBTP) |
| Master SHA-256 | `9fabfbc0d7abb89784b7a3df1a0718b09742a9f261d2cf49fa35669181e63a5d` |
| `masters/OKU.md` kaydı | Aynı karma (9fabfbc0…e63a5d) — **eşit** |
| Teslim girdisi `GIRDILER/FABLE_ORIJINAL_ACILIS.mp3` | Aynı karma — **bayt bayt aynı**; teslim manifesti (`intro_original_audit.arsiv_intro_mp3`) de aynı karmayı yazıyor |
| Master git geçmişi | Tek kayıt (`076329b`, eklenme); sonradan değişmedi |
| Oyundaki `audio/intro.mp3` / `intro.ogg` | `8750d50e…816e` / `cbdad913…34f9` — `test/birim/v51_ses.mjs` sabitleriyle **eşit**; git `076329b` (30.11: "aynı özgün kayıt master'dan yeniden kodlandı") |
| Oyundaki intro ↔ master ilişkisi | Aynı kayıt: ilinti 0,997 (mp3) / 0,988 (ogg); −1,5 dB kazanç çıkarılınca kalan fark 19,3 / 13,8 dB sinyal-gürültü (kayıplı yeniden kodlama için olağan); süre farkı 0 ms |

**Açıklama (önceki denetimdeki "değişmedi" ifadesi):** oyundaki `intro.*` dosyaları ilk teslimdekilerle (mp3 sha `e4faf070…64ce`) **aynı değildir**; 30.11'de master'dan
yeniden kodlandı (OKU.md komutları: −1,5 dB, Opus 56k / MP3 96k, kırpma giderildi). "Değişmedi" yalnız beste/kayıt ve master için doğrudur;
bu turda da master ve intro karmaları kayıtlarla eşit, dosyalara dokunulmadı.

### 1.4 Yinelenen ve yakın-kopya
- Aynı sha256: yok. Aynı çözülmüş PCM (ogg): yok. NPC parçaları arasında ilinti > 0,9 olan çift yok. Müzik başlangıçları (20 sn) arasında ilinti > 0,5 olan çift yok.
- **Yakın-kopya SFX (normalleştirilmiş çapraz ilinti):** `sfx_ui_altin_ganimet` ≈ `sfx_ui_pazar_islem` (**0,999**: pratikte aynı ses, iki kimlik, iki kullanım — ödül ve pazar işlemi);
  `sfx_yaratik_olum` ≈ `sfx_yaratik_vurulma` (0,99).
- Ses paylaşan kod adları: `hit.axe`/`hit.mace` (`sfx_savasci_agir_darbe`), `rar.1`/`rar.2` (`sfx_ui_nadir_dusus`), `ui.coins`/`ui.sale` (`sfx_ui_pazar_islem`).

### 1.5 Çalışma zamanı dosyası ↔ teslim kaydı
- Teslim paketlerinin kendi bütünlüğü: ortam/SFX 140 dosya, müzik 36 dosya, NPC 72 dosya manifest karmalarıyla **uyumlu**; `npc_neon` klasöründe 4 dosya (`npc_elentha_tuccar_veda`,
  `npc_kragmir_tuccar_karsilama` ogg+m4a, `npc_kragmir_demirci_onay`) manifestten farklı karmalı — bu 4 düzeltme `NEON_SES_VE_LISANS_MANIFESTI.json → npc_4_fixes` içinde ayrıca belgeli.
- Müzik: çalışma zamanı kopyaları teslimle **bayt bayt aynı değil** (Opus 32k / AAC 64k yeniden kodlama, kullanıcı kararı F-013; m02/m09 `.m4a` akış kopyası). Zincir: `_tasarim/v51-teknik/ses_hazirla_raporu.json`
  `kaynak_*_sha256` = manifest karmaları (36/36 eşit); PCM ilintisi teslimle 0,95–0,99 (ilk 30 sn).
- SFX/NPC sprite parçaları teslim dosyalarıyla PCM ilintisiyle eşleşiyor: SFX 48/48 (0,93–1,00; en düşük `yildirim_carp` 0,93), NPC 36/36 (≥ 0,99). Sprite dosyaları teslimde yok, bu ilinti tek bağdır.

## 2. Eşleme ve tetikleyiciler (statik kod okuması + çalıştırılmış kod; tarayıcıda örneklendi)

Tam tablo (105 bağlam): `SES_MANIFEST.json → baglanti.sahne`; önceki ayrıntılı anlatım `docs/fable/SES_DENETIMI.md` §1, §2, §6 (bu turda koddan yeniden üretilen sonuçlar aynı).

### 2.1 Sahne → müzik / ortam (`sfx.js sceneLoops` / `v51Muzik`, dosyalar açıkken)
| Bağlam | Müzik | Ortam |
|---|---|---|
| Yükleme | `intro` (g 0,83; 1 sn giriş) | — |
| Açılış (taraf seçilmeden) | **yok** | `amb.title` (yalnız sentez) |
| Fragman | `kizil-goz` (g 0,8; 0,4 sn) | — |
| Başkent Elentha / Kragmir | `m01` / `m02` (24 bağlam her biri: 4 evre × 4 hava + çarşı + iç mekân) | `amb_<halk>_gunduz` (şafak/gündüz), `_gece` (alacakaranlık/gece) + `amb.portal` (sentez) + yağmur/rüzgâr/sis |
| Yemin Pazarı | `m01` / `m02` | `amb_yemin_pazari` + hava |
| Han içi | `m14_han` | `amb_han` |
| Ahır, Örs, Maden, Klan karargâhı, Taht, Karaborsa, Balık | `m01`/`m02` (2,2 kHz süzgeçli) | `amb_ahir/ors/maden/klan_karargahi/taht_salonu/karaborsa/balikcilik` |
| Savaş `stage` bölge 1–3 gündüz / gece, bölge 4 | `m05_pve_farm` / `m04_acik_dunya_karanlik` | `amb_acik_dunya_kesif` |
| Zindan: depth / rift / seal / kule | `m06_zindan` | `amb_zindan_zocak / zyarik / zmuhur / zkule` |
| Dipsiz Kuyu, Akın | `m03_acik_dunya_kesif` | `amb_zindan_zkuyu` / `amb_acik_dunya_kesif` |
| Destan, Yemin, Dev Solucan | `m13_hikaye_destan` | `amb_acik_dunya_kesif` |
| Meydan, Canlı Meydan | `m09_pvp_arena` | `amb_acik_dunya_kesif` |
| Sancak, Anıt | `m10_sancak_anit` | `amb_acik_dunya_kesif` |
| Hisar kuşatması | `m11_hisar_kusatma` | `amb_acik_dunya_kesif` |
| Kristal Nöbeti | `m12_kristal_nobeti` | `amb_acik_dunya_kesif` |
| Dünya baskını, klan Boss'u | `m08_dunya_baskini` | `amb_acik_dunya_kesif` |
| Boss evresi: stage, depth, rift, kule, well, akin, seal | `m07_boss` | kipin ortamı |
| Boss evresi: diğer kipler | kipin kendi müziği | kipin ortamı |
| Sonuç ekranı | **müzik döngüsü yok**; `s01_zafer` / `s02_yenilgi` tek seferlik (kanal: savaş) | savaş ortamı sürer |

14/14 döngü müziği, 22/22 ortam ve 4/4 kısa ezgi en az bir bağlamda çalıyor (kimseye bağlanmayan yok). Tarayıcıda (Playwright, Chromium) doğrulanan: başkent `m01`/`m02` akıyor
(`currentTime` ilerliyor), bölge-1 savaşı `m05_pve_farm` + `amb.battle`, zafer `s01_zafer`.

### 2.2 Geçişler, veri yolu seviyeleri, kısma (`js/audio.js`, `js/sfx.js` — kod + `ses_grafik` ölçümü)
| Konu | Değer | Kanıt |
|---|---|---|
| Müzik giriş | doğrusal 0→g, **2,5 sn** (eski 4 parça: intro 1 sn, fragman 0,4 sn, tema 2,5 sn, boss 0,8 sn) | `sfx.js` LOOPS `fade` |
| Müzik çıkış | `setTargetAtTime` τ = fade/4, öğe 2,6 sn sonra bırakılır → eski + yeni ≤ 2,6 sn birlikte (çapraz solma) | `audio.js` |
| Ortam giriş / çıkış | doğrusal **1,5 sn** / `endLoop` fade **0,8 sn** (τ = fade/4) | `audio.js:466, 595` |
| Döngü noktası (ortam) | `AudioBufferSource`, `loop=true`, **`loopStart` = 40 ms**, son 40 ms ilk 40 ms ile eşit güçte karıştırılır (`dikisYumusat`) | `audio.js:291–302` |
| Döngü noktası (müzik) | `HTMLAudioElement`, `loop=true` (tamamen çözülmez) | `audio.js:540` |
| Kanal varsayılanları | ana 0,7 · arayüz 0,8 · savaş 0,8 · ortam 0,5 · müzik 0,5 · seslendirme 0,85 (5 kanal) | `AUDIO_DEFAULTS` |
| Dosya taban kazançları (`fg`) | arayüz 0,55 · savaş 0,75 · ortam 0,7 · müzik 0,9; döngü müziği g 0,93; kısa ezgi 0,8; NPC 0,95 | `sfx.js:395` |
| Kısma (NPC konuşurken) | müzik ×0,501 (−6,0 dB), ortam ×0,631 (−4,0 dB); arayüz ve seslendirme etkilenmez; giriş τ 0,06 sn, çıkış τ 0,25 sn | `audio.js:160`; `ses_grafik` 9/9 |
| İç mekân süzgeci | müzik 20 kHz → **2,2 kHz** alçak geçiren, τ 0,18 sn (ölçülen: 2204 / 19995 Hz) | `audio.js:164`; `ses_grafik` |
| Biçim seçimi | Opus `.ogg` önce, AAC `.m4a` yedek | `DOSYA_UZ` |
| Eşzamanlı sınırlar | toplam 20 ses; kanal başına ui 7 / savaş 12 / ortam 10 / müzik 4 / seslendirme 2; öğe havuzu 4; çözülmüş PCM sınırı 64 MB | `Gate`, `MEDIA_CAP`, `BUF_SINIR` |

### 2.3 Savaş yeteneği → SFX (`sfx.js`; 203 yetenek koddan sürüldü, `baglanti.yetenek_sfx`)
- **Yetenek başı:** 184/203 yetenek bekleme süreli → `bt.special` = `sfx_savasci_hucum`.
- **Hazırlık sesi (castSound):** `cast.buff` (`sfx_rahip_kutsama`) 118 yetenek · `cast.arcane` (`sfx_buyucu_buyu_odak`) 23 · `cast.heal` (`sfx_rahip_sifa_isigi`) 13 · `cast.fire` (`ates_topu`) 17 · `cast.ice` (`buz_patlamasi`) 13 · `cast.bolt` (`yildirim_carp`) 19.
- **İsabet sesi (hitSound):** silaha bağlı `hit.<silah>` 139 yetenek (kılıç → `kilic_kesik`; balta, gürz → `agir_darbe`; hançer → `hancer_kesik`; **yay ve asa: dosya yok, sentez**) · `imp.arcane` (`rahip_kutsal_darbe`) 15 ·
  `imp.fire/ice/bolt` 17/13/19 (**dosya yok, sentez**).
- **Hareket:** savurma `swing.<silah>` (yalnız hançer dosyalı: `suikastci_cift_darbe`; kılıç, balta, gürz, asa, yay sentez) · `stomp` → `boss_yer_sarsintisi` · `whirl` sentez · meteor ek olarak `bt.meteor` (sentez).
- **Etki:** `heal` → `rahip_grup_sifa` · kritik → `suikastci_kritik_sapla` · emilen hasar → `savasci_kalkan_blok` · `revive` → `rahip_diriltme` · `cleanse` → `rahip_temizle` · `resist`/`ward` → `suikastci_kacinma` ·
  `strip`, kötü durum → `buyucu_karanlik_lanet` · kalkan durumları → `buyucu_mana_kalkan` · `taunt` → `savasci_savas_narasi` · zehir → `suikastci_zehir_uygula` · `phase` → `boss_faz_gecisi` ·
  yaratık: `yaratik_saldiri/vurulma/olum` · kahraman: `savasci_zirh_darbe` / `oyuncu_olum_dirilis` · Boss: `boss_kukreme`, `boss_tehlike_uyari` (enrage). Yanma/sersemleme/donma ve güçlendirme (`bt.burn/stun/freeze/buff`) sentez.
- Arayüz: menü aç/kapa, kuşanma, ödül, nadir düşüş (`rar.1/2`), görev, klan bildirimi, Örs (başarı/başarısızlık/gerilim), pazar, hata (`ui.error` = `sfx_ui_yetersiz_mana`: **ad "yetersiz mana", kullanım genel hata**).
- Ulaşılabilirlik: `ses_denetim.mjs` 203 yetenek × 6 silah × yaratık/kahraman, her fx türü ve durum etkisiyle 44 bağlı SFX kimliğinin 44'ünün gerçekten istenebildiğini doğruluyor (geçti).

### 2.4 NPC → replik (`js/npc-ses.js`, `baglanti.npc_*`)
| Kişi | Karşılama (giriş) | Onay (işlem başarılı) | Veda |
|---|---|---|---|
| Tüccar | bina `tuccar`, `c_silah`, `c_zirh`, `c_taki`, `c_sarf` | `shop.buy`, `item.sell` | pencere/modal kapanınca (ziyaret ≥ 1,5 sn, karşılama çalmışsa) |
| Demirci | `anvil` | `anvil.craft`, `anvil.reforge` | aynı |
| Han sahibi | `han` | `han.drink` | aynı |
| Görev veren | `ACT.quests` (görev penceresi) | `quest.claim`, `weekly.claim`, `quest.bonus` | aynı |
| Klan yetkilisi | `clanhq`, `k_salon`, `k_hq` | `clan.donate`, `clan.claim`, `clan.quest` | aynı |
| Muhafız | `gate` | `battle.start` | (savaşa girerken ziyaret biter, veda çalmaz) |

36 = 2 halk × 6 × 3. Kimlik biçimi `npc_<elentha|kragmir>_<kişi>_<karsilama|onay|veda>`; Elentha 18 parça (`npc-elentha`), Kragmir 18 (`npc-kragmir`).
Kurallar: yalnız Türkçede (`lang() === 'tr'`; EN'de sessiz — tarayıcıda doğrulandı), aynı anda tek replik (yenisi eskisini keser), karşılama kişi başına 120 sn'de, onay 8 sn'de, veda 4 sn'de bir; kapatma `?npcses=0` / `dd_npcses=0`.
Tarayıcıda (iki halk): Demirci karşılama + veda çaldı.

**Şaman Yashka:** 36 replik arasında **Yashka yok**; arketipler tüccar/demirci/han/görev/klan/muhafız. Yashka'nın çarşı binası (`yashka`) `BINA_KISI`'de değil; diyaloğu (`ui-anit.js`) yalnız yazı. Yashka için ses
hiç üretilmemiş (teslim kaydında da yok). **Seslendirenin cinsiyetine dair dosya adı/metadata ipucu yok:** manifestlerde cinsiyet, seslendiren, model sesi alanı yok; yalnız `source_recording` adı var
ve o da yalnız iki dosya: `Hoş geldin yolcu.mp3` (18 Elentha repliği) ve `Kragmir pazarına hoş geldin.mp3` (18 Kragmir repliği). Kaba temel frekans tahmini (özilinti; cinsiyet kanıtı DEĞİLDİR):
Elentha 104–264 Hz, Kragmir 127–343 Hz ortancası — tek tip bir ses değil, tahmin gürültülü.

## 3. Test sonuçları (bu turda çalıştırıldı; günlükler `test_kosu/`)

| Test | Komut | Sonuç |
|---|---|---|
| Birim: ses bağlantı denetimi | `node --experimental-default-type=module test/birim/ses_denetim.mjs oyun-son` | **1056 geçti, 0 kaldı** (8 sn) |
| Birim: V51 ses bağlama | `test/birim/v51_ses.mjs oyun-son` | **301 geçti, 0 kaldı** (2 sn; açılış müziği karmaları ve master karması dahil) |
| Tarayıcı: ses döngüsü (Chromium, kendi Range sunucusu 8775) | `test/tarayici/ses_dongu.js … 4` | **58/58 çözme** (22 ortam + 4 kısa ezgi + 3 sprite, iki biçim, 0 hata); `dikisKotu` boş: 44/44 ortam dikişinde yumuşatılmış sıçrama olağan p99'un altında; akış döngüsü boşluğu (ilk 4 parça × 2 biçim) **6,5–20,2 ms (ortanca 10,6)** |
| Tarayıcı: ses grafiği (8807) | `test/tarayici/ses_grafik.js` | **9/9** (5 kanal, kısma −6/−4 dB, süzgeç 2,2 kHz) |
| Tarayıcı: V51 ses + yaratık, sancak (8807) | `test/tarayici/v51_ses_yaratik.js sancak` | **geçti** (`ok: true`, JS/ağ hatası yok; ~108 sn) |
| Tarayıcı: V51 ses + yaratık, ocak (8807) | `… ocak` | **geçti** (~104 sn) |

Notlar: (a) `calistir.sh` tamamı koşturulmadı; yalnız onun ses + yaratık adımları (aynı komutlar, aynı kapılar) koşturuldu (tüm betik saatler sürer, ses dışı adımlar bu işin dışında).
(b) `v51_ses_yaratik` günlüğünde `adim.giris: false` (karşılama düğmesi bulunamadı) görünüyor ama test `ok: true` ile sürüyor; ses doğrulamalarını etkilemedi, test gözlemi olarak not.
(c) Bu testler bağlantı ve çözme/ölçüm testidir; "kulağa doğru gelir" kanıtı değildir.

## 4. Ölçümler (ffmpeg ebur128, `numpy`; ÖLÇÜMDÜR, dinleme DEĞİLDİR)

**Etkin düzey = ölçü + 20·log10(kayıttaki kazanç)** (bütünleşik LUFS; SFX/NPC için kapısız K-ağırlıklı ve en yüksek 400 ms değerleri). Aykırı = grup ortancasından > 3 LU.

| Grup | n | Ham aralık (LUFS) | Ortanca (etkin) | Sapma aralığı | ±3 LU dışı |
|---|---|---|---|---|---|
| V51 müzik döngüsü (g 0,93) | 14 | −16,0 … −15,8 | −16,6 | −0,05 … +0,15 | yok |
| Kısa ezgi (fg 0,8) | 4 | −14,6 … −14,2 | −16,2 | −0,35 … +0,05 | yok |
| Ortam | 22 | −29,0 … −21,8 (yağmur dosyası ×0,55 ile) | −27,0 | −1,95 … +1,65 | yok |
| SFX (44 parça; kapısız / en yüksek 400 ms) | 44 | −23,4 … −14,0 | −17,6 / −15,4 | −4,84 … +3,52 | iki ölçüde birden **yok**; tek ölçüde var (aşağıda) |
| NPC (36 parça, ikili-mono +3 dB) | 36 | −15,5 … −12,3 | −13,7 / −10,7 | −2,24 … +0,90 | yok |

**SFX aykırı adayları (tek ölçüde > 3 LU; çoğu 0,22–0,35 sn'lik çok kısa parça — ölçü kısıtı):**
`sfx_boss_yer_sarsintisi` −4,84 (kapısız; anlık −1,84) · `sfx_buyucu_buz_patlamasi` +2,88 / **+4,25** (anlık) · `sfx_suikastci_hancer_kesik` **+3,52** (kapısız; anlık +0,44) ·
`sfx_ui_menu_ac` −1,16 / **−4,82** · `sfx_ui_menu_kapa` −1,88 / **−6,20** · `sfx_ui_kusanim` −1,09 / −3,77 · `sfx_ui_yetersiz_mana` −1,89 / −4,96 · `sfx_ui_ors_basarisiz` **−3,73** / −2,59.
Not: `V51_FG_DUZELT` kazançları (`cast.bolt` ×1,57, `bt.buff.golge` ×1,5) ve ortam düzeltmeleri (`amb.wx.rain` ×0,55, `amb.icm.balik` ×2) önceki turun kararı; etkin düzeyler bunlarla hesaplandı.

**Tepe (çözülmüş):**
- Örnek tepesi > 0 dBFS (yalnız **eski üç Opus**, master yok): `kizil-goz.ogg` **+1,0 dBTP / +0,92 dBFS**, `arka-plan.ogg` +0,7 / +0,64, `boss.ogg` +0,6 / +0,63. Aynı dosyaların `.mp3` kopyaları −0,5…−0,6 dBTP. (Web Audio kayan noktalı çözdüğü ve kazanç düğümlerinden geçtiği için yolda kırpılmaz; doğrudan çalma/tamsayı çözmede kırpar.)
- −1 dBTP'ye yakın: `m09_pvp_arena.ogg` −0,7 · `m04_acik_dunya_karanlik.m4a` −0,2 · `s03_seviye_atlama.m4a` −0,1 (örnek tepesi −0,14). V51 `.m4a` m02/m09 (S-09 sonrası) −1,5/−1,4 dBTP.
- SFX/NPC parçalarında tepe > −1 dBTP yok (SFX ≤ −4,0; NPC −1,2…−2,6).

**Döngü dikişi (ham dosyada, motor yumuşatması ÖNCESİ; oran = dikişteki örnek sıçraması / çevre p99; > 2 ve > 0,02 = olası tık):**
- Ortam: **29/44** dosyada olası tık (en yüksek: `amb_zindan_zkuyu.ogg` 40,4 · `amb_han.ogg` 38,8 · `amb_hava_sis.ogg` 31,0 · `amb_ahir.m4a` 28,2 · `amb_maden.ogg` 25,3). Motor 40 ms eşit güç karışımı + `loopStart` uyguluyor;
  tarayıcı testi 44/44'ünde yumuşatılmış sıçramanın olağan p99'un altında olduğunu gösterdi. Duyulur mu: dinleme gerekir.
- V51 müzik (öğe döngüsü, karıştırmasız): olası tık / seviye basamağı işaretli dosyalar: `m14_han.ogg` oran 5,6 · `m13_hikaye_destan.ogg` 2,5 · `m07_boss.ogg` 2,5 · `m01_elentha_baskent.ogg` 2,4 · `m08_dunya_baskini.ogg` 2,2 · `m09_pvp_arena.ogg` 2,1 · `m12_kristal_nobeti.ogg` 1,8 (seviye 3,6 dB);
  **`m02_kragmir_baskent`: başı ile sonu arasında 13,7 dB (ogg) / 14,5 dB (m4a) RMS farkı** (en büyük seviye basamağı); `m4a` dosyalarında `m10/m11/m12` 3,2–4,1 dB.
- **Baş/son sessizlik** (`BAS_SON_SESSIZLIK.json`, |x| < 1e-3): V51 müzik döngülerinin hiçbirinde > 20 ms sessizlik yok. Eski parçalarda var: `intro` başta 86 ms, **sonda 2,57 sn**; `boss` 75 ms / **2,28 sn**; `arka-plan` 90 ms / 0,60 sn;
  `kizil-goz` 116 ms / 0,27 sn (döngü olarak çalınırlarsa dönüşte duraklama olur; intro yükleme ekranında kısa süre çalar). Kısa ezgilerde 15–64 ms (olağan).
- `.m4a`: edit list yok sayılırsa her dosyada başta 1024 örnek (21 ms) ön dolgu (Safari davranışı ölçülmedi).
- Sprite parçaları: SFX/NPC içinde son 5 ms'de tepe > −30 dBFS olan (sönmeden kesilmiş olabilir) yalnız `sfx_ui_ors_gerilim` (−25,7) ve `npc_elentha_klan_yetkilisi_veda` (−28,8). Tüm parçalarda `.ogg`/`.m4a` düzey farkı ≤ 1,5 LU.

## 5. Eşleme tablosu özeti (kimlik → dosya) — tam tablo `SES_MANIFEST.json → kimlikler`
- **Müzik:** `mus.v51.<id>` → `audio/v51/muzik/<id>.ogg|.m4a` (14); kısa ezgiler `bt.victory` → `s01_zafer`, `bt.defeat` → `s02_yenilgi`, `ui.levelup` → `s03_seviye_atlama`, `ui.horn` + `id.siege` → `s04_cagri_borusu`.
- **Ortam:** 22 kod adı → 22 dosya, bire bir (`amb.sancak.day` → `amb_elentha_gunduz` … `amb.z.zocak` → `amb_zindan_zocak`).
- **SFX:** 47 kod adı → 44 sprite parçası (`audio/v51/sfx#<başlangıç>,<süre>`); 4 parça bağsız.
- **NPC:** `audio/v51/npc-<halk>#<başlangıç>,<süre>`; 36 parça, 36 metin.
- **Eski müzik:** `mus.intro` → `audio/intro`, `mus.fragman` → `audio/kizil-goz`, `mus.tema` → `audio/arka-plan` (yedek), `mus.boss` → `audio/boss` (yedek), `mus.battle` (sentez, dosya yok).

## 6. Lisans / kullanım hakkı

**Ölçüt.** `BELGELI`: kaynak **ve** hak beyanı ikisi de yazılı kayıtta, kayıt dosyaya karma/PCM ile bağlı (güven: kaydı yazan tarafın beyanı; bağımsız doğrulanmadı).
`KISMI`: yazılı, çelişkisiz kayıt var ama eksik (yalnız model lisansı ya da yalnız teslim kaynağı; üretim günlüğü ve çıktı hakkı yok).
`LISANS_BELIRSIZ`: kayıt yok, ya da kayıt çelişkili / belgesiz girdiye dayanıyor (beyan kanıt sayılmadı).

**Dağılım (128 varlık kimliği):** BELGELI **70** · KISMI **20** · LISANS_BELIRSIZ **38**. Dosya bazında (94): BELGELI 46 · KISMI 40 · LISANS_BELIRSIZ 8.

| Varlık grubu | Adet | Kaynak / üretici (belgeli) | Lisans / kullanım hakkı (belgeli) | Kanıt yolu | Durum |
|---|---|---|---|---|---|
| Ortam döngüleri (`amb_*`) | 22 | "100% Original Procedural DSP & Foley Synthesis (Korant Online V51 Audio Engine V2)"; `paid_tools_used: false` | "CC0 / Commercial Game Use Permitted Without Attribution ($0, Zero Third-Party Copyright)" | `lisans_kayitlari/ortam_sfx_LICENSE_MANIFEST.json`; `NEON_SES_VE_LISANS_MANIFESTI.json` (`licenses.sfx_amb`); karma 44/44 uyumlu | **BELGELI** (üretici beyanı) |
| SFX parçaları (`sfx_*`, 4 ayak sesi dahil) | 48 | aynı | aynı | aynı; sprite parçası teslimle PCM ilintisi 48/48 | **BELGELI** (üretici beyanı) |
| V51 müzik `m01–m14` (14) + `s01–s04` (4) | 18 | "ACE-Step 1.5 XL" ile üretildiği beyan (`github.com/ace-step/ACE-Step-1.5`) | "MIT License (Commercial Use Permitted)" — **modelin lisansı**; çıktı hakkı için ayrı kayıt yok | `lisans_kayitlari/muzik_ogg_LICENSE_MANIFEST.json`, `muzik_m4a_…`, `NEON_…` (`licenses.music`), `_tasarim/v51-teknik/ses_hazirla_raporu.json` (karma zinciri) | **KISMI** |
| `intro` (özgün açılış) | 1 | Kullanıcının teslim ettiği özgün kayıt (`FABLE_ORIJINAL_ACILIS.mp3` = `masters/…master_128k.mp3`); bestecisi/üreticisi **yazılı değil** | **Yok** (OKU.md "beste/kayıt değiştirilmez" der; sahiplik/lisans metni yok) | `masters/OKU.md`; `docs/v51-son/00_TESLIM_V51_SON_OPUS.md:63`; `NEON_…` (`intro_original_audit`) | **KISMI** (kaynak belgeli, hak belgesiz) |
| `kizil-goz` (fragman/tema) | 1 | "Kullanıcının verdiği parça" (`sfx.js`); etiketler: title "Under the Crimson Eye", album "Chronicles of the Divided Realm", genre "Cinematic Dark Folk" — sanatçı/araç etiketi yok | **Yok** | `oyun-son/js/sfx.js`; dosya etiketleri; `CLAUDE.md:236`; master depoda ve teslimde yok | **KISMI** (kaynak belgeli, hak belgesiz) |
| `arka-plan`, `boss` (yalnız yedek) | 2 | **Kayıt yok** ("dış sürümle" gelmiş: `KORANT_V51_TESLIM_01of04.zip`, `CLAUDE.md:102`) | **Kayıt yok** | — | **LISANS_BELIRSIZ** |
| NPC replikleri | 36 | Paket beyanı "ACE-Step 1.5 XL"; ham kaynak yalnız adla: `Hoş geldin yolcu.mp3` (18), `Kragmir pazarına hoş geldin.mp3` (18) — **ham MP3'ler teslimde yok; seslendiren/model kökeni yazılı değil** | "MIT (Commercial Use Permitted, $0)" — modelin lisansı; ses/ses benzerliği hakkı yok | `lisans_kayitlari/npc_LICENSE_MANIFEST.json`; çelişen kayıt: `ortam_sfx_LICENSE_MANIFEST.json → not_produced_pending_items` ve `…NPC_SESLENDIRME_SENARYO_VE_KAYIT_PLANI.json` (36 replik "URETILMEDI — harici seslendirme veya onaylı TTS gerektirir"); `Korant V51 Fable Nihai Birlesik Teslim Envanteri` "AÇIK GÖREV" | **LISANS_BELIRSIZ** (risk YÜKSEK) |

**NPC için gerekçe (en riskli grup):** aynı gün (29.11) teslim edilen iki paket çelişiyor — 70 parçalık paket 36 repliği "üretilmedi, harici seslendirme ya da onaylı TTS gerekir" diye kaydederken sonraki paket aynı 36 replik için ACE-Step (bir müzik üretim modeli) ve iki ham MP3 beyan ediyor;
ham MP3'ler hiçbir yerde yok. İki manifest de dinlemeyle ilgili birbirine zıt: NPC manifesti "36 replik dinlenerek doğrulandı" diyor, `NEON_SES_VE_LISANS_MANIFESTI.json` "öznel dinleme yapılamadı" diyor. Beyan, kanıt sayılmadı.

**Diğer kayıt bulguları**
- Tüm manifestler "teslim eden tarafın beyanı"dır; üretim istemi, tohum, günlük ya da bağımsız hak belgesi yok. `NEON_SES_VE_LISANS_MANIFESTI.json` içindeki not da "ticari izin belgesi eksik/belirsiz olan girdiler … belirsiz kayıt olarak işaretlenmiştir" diyor.
- `docs/fable/FABLE_NIHAI_RAPOR.md` ve `matris.py` P34-B10 "müzik lisans belgesi / lisans-üretim kayıtları" maddesini açık (kullanıcıda) bırakmıştı. Bu turda manifestlerin kopyaları depoya kondu (`docs/fable/ses/lisans_kayitlari/`, zip içeriğiyle karma eşit) — kayıt var, hak belgesi hâlâ yok.
- `oyun-son/js/sfx.js` başlığındaki "hiçbir ses başka eserden alınmadı" beyanı kodla üretilen sentez sesler içindir; dosya sesleri (V51) için ayrı kayıt yukarıdadır.
- Etiket/metadata: V51 dosyalarında yalnız kodlayıcı (`Lavc59/60`, `Lavf`) etiketi var; sanatçı, telif, lisans, ISRC alanı hiçbir dosyada yok. Yalnız `kizil-goz.*` başlık/albüm/tür taşıyor.
- Bu liste hukuki görüş değildir. Özellikle: MIT lisanslı bir modelin çıktılarının ticari kullanımı, vokal içeren çıktılarda ses benzerliği, kullanıcı tarafından verilen müziklerin sahipliği — yazılı kullanıcı beyanı ya da sözleşme gerektirir.

## 7. Yapılamayanlar ve sınırlar
- **Dinleme kabulü:** hiçbir parça dinlenmedi (melodi, telaffuz, denge, dikişin duyulup duyulmadığı, sentez + dosya karışımının üslup uyumu, NPC seslerinin karakterle uyumu). Liste: `DINLEME_KONTROL_LISTESI.md`.
- **Tarayıcı kapsamı:** yalnız Playwright Chromium (headless). Safari/iOS (m4a ön dolgusu, otomatik çalma kilidi), Firefox, gerçek cihaz belleği ölçülmedi. Müzik akış döngüsü boşluğu yalnız ilk 4 parçada ölçüldü (6,5–20,2 ms).
- **Kapsam dışı koşular:** `test/calistir.sh`'in tamamı koşturulmadı (yalnız ses adımları); tüm 105 bağlam ve tüm yetenek→ses eşlemeleri tarayıcıda tek tek sürülmedi — bunlar koddan (`sceneLoops`, `skillCtx`) ve birim testinden gelir.
- **Boss kükremesi / animasyon eşzamanı** (önceki denetim A-05: 2,3 oyun-sn erken) bu turda yeniden ölçülmedi; kod değişmediği için geçerli sayıldı.
- **Lisans:** yazılı kaynakların ötesine geçilemedi: ACE-Step'in gerçek kullanımı, ham NPC kayıtları (`Hoş geldin yolcu.mp3` vb.), `kizil-goz`/`arka-plan`/`boss`'un kökeni, açılış müziğinin bestecisi, V51 Audio Engine V2 betiği bulunamadı.
  Yazılı kullanıcı beyanı gereken noktalar: `intro`, `kizil-goz` sahipliği; NPC seslendirme kaynağı ve ses hakkı; ACE-Step çıktıları için model/ağırlık sürümü ve kullanım koşulları; `arka-plan`/`boss` kökeni (kullanılmıyorsa kaldırma seçeneği).
- **Öneri (uygulanmadı, kapsam dışı):** (1) NPC sesleri için kaynak/hak belgesi alınana ya da yeniden seslendirilene kadar sürümde `?npcses=0` varsayılanı düşünülmeli; (2) `arka-plan`, `boss` yedek dosyalarının kökeni belgelenmeli ya da kaldırılmalı;
  (3) sentez-yalnız 67 ada (özellikle `hit.bow/staff`, `imp.*`, `bt.burn/stun/freeze`, `swing.*`) dosya sesi üretimi düşünülmeli; (4) `m02` baş/son seviye basamağı ve eski parçaların kuyruk sessizliği kaynak düzeyinde incelenmeli.

## 8. Önceki denetimle (`docs/fable/SES_DENETIMI.md`) uyum
Sayılar, eşlemeler, test sonuçları (1056, 301, 9/9, 58/58) ve ölçüm değerleri aynı çıktı; bu tur bağımsız betikle (`test/ses/`) yeniden ölçüldü ve fark çıkmadı. Eklenenler: (a) lisans manifestlerinin depoya kopyası ve zip karmalarıyla doğrulanması,
(b) NPC kaynak kaydındaki çelişkinin ve iki ham MP3'ün tespiti, (c) "intro değişmedi" ifadesinin netleştirilmesi (master değişmedi; oyun kopyaları 30.11'de master'dan yeniden kodlandı), (d) baş/son sessizlik ölçümü,
(e) sentez-yalnız 67 adın listesi, (f) iki yakın-kopya SFX çifti, (g) Yashka'nın repliği olmadığı.

---

## Ek A — Dosya bazında teknik özet ve lisans durumu (94 dosya; otomatik üretildi, `SES_MANIFEST.json → dosyalar`)
| Dosya | Tür | Kodek · kanal · Hz | Süre sn | LUFS | dBTP | Bağlı kimlik | Lisans |
|---|---|---|---|---|---|---|---|
| `arka-plan.mp3` | eski_muzik | mp3 · 2 · 44100 | 174.8898 | -13.0 | -0.5 | eski_muzik:mus.tema | LISANS_BELIRSIZ |
| `arka-plan.ogg` | eski_muzik | opus · 2 · 48000 | 174.8528 | -12.5 | 0.7 | eski_muzik:mus.tema | LISANS_BELIRSIZ |
| `boss.mp3` | eski_muzik | mp3 · 2 · 44100 | 105.7176 | -14.2 | -0.6 | eski_muzik:mus.boss | LISANS_BELIRSIZ |
| `boss.ogg` | eski_muzik | opus · 2 · 48000 | 105.6805 | -13.8 | 0.6 | eski_muzik:mus.boss | LISANS_BELIRSIZ |
| `intro.mp3` | eski_muzik | mp3 · 2 · 44100 | 154.6449 | -14.2 | -1.6 | eski_muzik:mus.intro | KISMI |
| `intro.ogg` | eski_muzik | opus · 2 · 48000 | 154.605 | -13.8 | -1.2 | eski_muzik:mus.intro | KISMI |
| `kizil-goz.mp3` | eski_muzik | mp3 · 2 · 44100 | 157.649 | -12.7 | -0.5 | eski_muzik:mus.fragman | KISMI |
| `kizil-goz.ogg` | eski_muzik | opus · 2 · 48000 | 157.6065 | -12.2 | 1.0 | eski_muzik:mus.fragman | KISMI |
| `v51/amb/amb_acik_dunya_kesif.m4a` | ortam | aac · 2 · 48000 | 32.0 | -25.7 | -8.8 | amb:amb_acik_dunya_kesif | BELGELI |
| `v51/amb/amb_acik_dunya_kesif.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -25.6 | -9.9 | amb:amb_acik_dunya_kesif | BELGELI |
| `v51/amb/amb_ahir.m4a` | ortam | aac · 2 · 48000 | 28.7 | -27.6 | -9.7 | amb:amb_ahir | BELGELI |
| `v51/amb/amb_ahir.ogg` | ortam | opus · 2 · 48000 | 28.7065 | -27.5 | -11.0 | amb:amb_ahir | BELGELI |
| `v51/amb/amb_balikcilik.m4a` | ortam | aac · 2 · 48000 | 32.0 | -25.5 | -8.4 | amb:amb_balikcilik | BELGELI |
| `v51/amb/amb_balikcilik.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -25.4 | -9.5 | amb:amb_balikcilik | BELGELI |
| `v51/amb/amb_elentha_gece.m4a` | ortam | aac · 2 · 48000 | 32.0 | -27.5 | -9.9 | amb:amb_elentha_gece | BELGELI |
| `v51/amb/amb_elentha_gece.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -27.5 | -10.7 | amb:amb_elentha_gece | BELGELI |
| `v51/amb/amb_elentha_gunduz.m4a` | ortam | aac · 2 · 48000 | 32.0 | -26.3 | -9.1 | amb:amb_elentha_gunduz | BELGELI |
| `v51/amb/amb_elentha_gunduz.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -26.2 | -9.5 | amb:amb_elentha_gunduz | BELGELI |
| `v51/amb/amb_han.m4a` | ortam | aac · 2 · 48000 | 32.0 | -28.1 | -6.6 | amb:amb_han | BELGELI |
| `v51/amb/amb_han.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -28.1 | -9.8 | amb:amb_han | BELGELI |
| `v51/amb/amb_hava_ruzgar.m4a` | ortam | aac · 2 · 48000 | 28.7 | -26.1 | -10.0 | amb:amb_hava_ruzgar | BELGELI |
| `v51/amb/amb_hava_ruzgar.ogg` | ortam | opus · 2 · 48000 | 28.7065 | -26.0 | -9.6 | amb:amb_hava_ruzgar | BELGELI |
| `v51/amb/amb_hava_sis.m4a` | ortam | aac · 2 · 48000 | 32.0 | -26.9 | -9.4 | amb:amb_hava_sis | BELGELI |
| `v51/amb/amb_hava_sis.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -26.8 | -10.9 | amb:amb_hava_sis | BELGELI |
| `v51/amb/amb_hava_yagmur.m4a` | ortam | aac · 2 · 48000 | 32.0 | -21.6 | -7.4 | amb:amb_hava_yagmur | BELGELI |
| `v51/amb/amb_hava_yagmur.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -21.8 | -7.7 | amb:amb_hava_yagmur | BELGELI |
| `v51/amb/amb_karaborsa.m4a` | ortam | aac · 2 · 48000 | 32.0 | -27.4 | -10.1 | amb:amb_karaborsa | BELGELI |
| `v51/amb/amb_karaborsa.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -27.4 | -9.6 | amb:amb_karaborsa | BELGELI |
| `v51/amb/amb_klan_karargahi.m4a` | ortam | aac · 2 · 48000 | 32.0 | -28.1 | -9.8 | amb:amb_klan_karargahi | BELGELI |
| `v51/amb/amb_klan_karargahi.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -28.1 | -10.4 | amb:amb_klan_karargahi | BELGELI |
| `v51/amb/amb_kragmir_gece.m4a` | ortam | aac · 2 · 48000 | 32.0 | -27.2 | -9.3 | amb:amb_kragmir_gece | BELGELI |
| `v51/amb/amb_kragmir_gece.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -27.2 | -10.3 | amb:amb_kragmir_gece | BELGELI |
| `v51/amb/amb_kragmir_gunduz.m4a` | ortam | aac · 2 · 48000 | 32.0 | -26.9 | -9.5 | amb:amb_kragmir_gunduz | BELGELI |
| `v51/amb/amb_kragmir_gunduz.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -26.9 | -9.8 | amb:amb_kragmir_gunduz | BELGELI |
| `v51/amb/amb_maden.m4a` | ortam | aac · 2 · 48000 | 32.0 | -28.8 | -9.6 | amb:amb_maden | BELGELI |
| `v51/amb/amb_maden.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -28.8 | -11.0 | amb:amb_maden | BELGELI |
| `v51/amb/amb_ors.m4a` | ortam | aac · 2 · 48000 | 32.0 | -26.9 | -9.1 | amb:amb_ors | BELGELI |
| `v51/amb/amb_ors.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -26.9 | -8.0 | amb:amb_ors | BELGELI |
| `v51/amb/amb_taht_salonu.m4a` | ortam | aac · 2 · 48000 | 25.3 | -26.7 | -11.1 | amb:amb_taht_salonu | BELGELI |
| `v51/amb/amb_taht_salonu.ogg` | ortam | opus · 2 · 48000 | 25.3065 | -26.7 | -11.3 | amb:amb_taht_salonu | BELGELI |
| `v51/amb/amb_yemin_pazari.m4a` | ortam | aac · 2 · 48000 | 28.6 | -26.7 | -10.3 | amb:amb_yemin_pazari | BELGELI |
| `v51/amb/amb_yemin_pazari.ogg` | ortam | opus · 2 · 48000 | 28.6065 | -26.6 | -10.5 | amb:amb_yemin_pazari | BELGELI |
| `v51/amb/amb_zindan_zkule.m4a` | ortam | aac · 2 · 48000 | 25.3 | -27.5 | -11.3 | amb:amb_zindan_zkule | BELGELI |
| `v51/amb/amb_zindan_zkule.ogg` | ortam | opus · 2 · 48000 | 25.3065 | -27.4 | -11.4 | amb:amb_zindan_zkule | BELGELI |
| `v51/amb/amb_zindan_zkuyu.m4a` | ortam | aac · 2 · 48000 | 32.0 | -29.0 | -10.5 | amb:amb_zindan_zkuyu | BELGELI |
| `v51/amb/amb_zindan_zkuyu.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -29.0 | -10.7 | amb:amb_zindan_zkuyu | BELGELI |
| `v51/amb/amb_zindan_zmuhur.m4a` | ortam | aac · 2 · 48000 | 32.0 | -27.2 | -9.4 | amb:amb_zindan_zmuhur | BELGELI |
| `v51/amb/amb_zindan_zmuhur.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -27.1 | -9.9 | amb:amb_zindan_zmuhur | BELGELI |
| `v51/amb/amb_zindan_zocak.m4a` | ortam | aac · 2 · 48000 | 32.0 | -28.2 | -9.2 | amb:amb_zindan_zocak | BELGELI |
| `v51/amb/amb_zindan_zocak.ogg` | ortam | opus · 2 · 48000 | 32.0065 | -28.3 | -9.8 | amb:amb_zindan_zocak | BELGELI |
| `v51/amb/amb_zindan_zyarik.m4a` | ortam | aac · 2 · 48000 | 28.7 | -25.5 | -9.3 | amb:amb_zindan_zyarik | BELGELI |
| `v51/amb/amb_zindan_zyarik.ogg` | ortam | opus · 2 · 48000 | 28.7065 | -25.5 | -9.7 | amb:amb_zindan_zyarik | BELGELI |
| `v51/muzik/m01_elentha_baskent.m4a` | muzik_v51 | aac · 2 · 48000 | 134.4 | -16.1 | -3.6 | muzik:m01_elentha_baskent | KISMI |
| `v51/muzik/m01_elentha_baskent.ogg` | muzik_v51 | opus · 2 · 48000 | 134.4065 | -16.0 | -3.2 | muzik:m01_elentha_baskent | KISMI |
| `v51/muzik/m02_kragmir_baskent.m4a` | muzik_v51 | aac · 2 · 48000 | 136.2 | -16.0 | -1.5 | muzik:m02_kragmir_baskent | KISMI |
| `v51/muzik/m02_kragmir_baskent.ogg` | muzik_v51 | opus · 2 · 48000 | 136.2065 | -15.9 | -1.3 | muzik:m02_kragmir_baskent | KISMI |
| `v51/muzik/m03_acik_dunya_kesif.m4a` | muzik_v51 | aac · 2 · 48000 | 131.157 | -16.1 | -4.7 | muzik:m03_acik_dunya_kesif | KISMI |
| `v51/muzik/m03_acik_dunya_kesif.ogg` | muzik_v51 | opus · 2 · 48000 | 131.1565 | -15.9 | -4.1 | muzik:m03_acik_dunya_kesif | KISMI |
| `v51/muzik/m04_acik_dunya_karanlik.m4a` | muzik_v51 | aac · 2 · 48000 | 133.802 | -15.9 | -0.2 | muzik:m04_acik_dunya_karanlik | KISMI |
| `v51/muzik/m04_acik_dunya_karanlik.ogg` | muzik_v51 | opus · 2 · 48000 | 133.8065 | -16.0 | -2.1 | muzik:m04_acik_dunya_karanlik | KISMI |
| `v51/muzik/m05_pve_farm.m4a` | muzik_v51 | aac · 2 · 48000 | 132.202 | -15.9 | -3.6 | muzik:m05_pve_farm | KISMI |
| `v51/muzik/m05_pve_farm.ogg` | muzik_v51 | opus · 2 · 48000 | 132.2065 | -16.0 | -4.8 | muzik:m05_pve_farm | KISMI |
| `v51/muzik/m06_zindan.m4a` | muzik_v51 | aac · 2 · 48000 | 132.714 | -15.8 | -2.2 | muzik:m06_zindan | KISMI |
| `v51/muzik/m06_zindan.ogg` | muzik_v51 | opus · 2 · 48000 | 132.7065 | -16.0 | -2.9 | muzik:m06_zindan | KISMI |
| `v51/muzik/m07_boss.m4a` | muzik_v51 | aac · 2 · 48000 | 132.01 | -16.0 | -3.9 | muzik:m07_boss | KISMI |
| `v51/muzik/m07_boss.ogg` | muzik_v51 | opus · 2 · 48000 | 132.0065 | -15.9 | -4.8 | muzik:m07_boss | KISMI |
| `v51/muzik/m08_dunya_baskini.m4a` | muzik_v51 | aac · 2 · 48000 | 131.2 | -15.9 | -2.5 | muzik:m08_dunya_baskini | KISMI |
| `v51/muzik/m08_dunya_baskini.ogg` | muzik_v51 | opus · 2 · 48000 | 131.2065 | -16.0 | -3.6 | muzik:m08_dunya_baskini | KISMI |
| `v51/muzik/m09_pvp_arena.m4a` | muzik_v51 | aac · 2 · 48000 | 132.85 | -15.9 | -1.4 | muzik:m09_pvp_arena | KISMI |
| `v51/muzik/m09_pvp_arena.ogg` | muzik_v51 | opus · 2 · 48000 | 132.8565 | -15.8 | -0.7 | muzik:m09_pvp_arena | KISMI |
| `v51/muzik/m10_sancak_anit.m4a` | muzik_v51 | aac · 2 · 48000 | 135.765 | -15.9 | -1.8 | muzik:m10_sancak_anit | KISMI |
| `v51/muzik/m10_sancak_anit.ogg` | muzik_v51 | opus · 2 · 48000 | 135.7565 | -15.9 | -3.8 | muzik:m10_sancak_anit | KISMI |
| `v51/muzik/m11_hisar_kusatma.m4a` | muzik_v51 | aac · 2 · 48000 | 131.264 | -15.9 | -2.9 | muzik:m11_hisar_kusatma | KISMI |
| `v51/muzik/m11_hisar_kusatma.ogg` | muzik_v51 | opus · 2 · 48000 | 131.2565 | -15.9 | -4.2 | muzik:m11_hisar_kusatma | KISMI |
| `v51/muzik/m12_kristal_nobeti.m4a` | muzik_v51 | aac · 2 · 48000 | 133.056 | -15.9 | -3.1 | muzik:m12_kristal_nobeti | KISMI |
| `v51/muzik/m12_kristal_nobeti.ogg` | muzik_v51 | opus · 2 · 48000 | 133.0565 | -15.9 | -4.1 | muzik:m12_kristal_nobeti | KISMI |
| `v51/muzik/m13_hikaye_destan.m4a` | muzik_v51 | aac · 2 · 48000 | 129.216 | -16.0 | -2.7 | muzik:m13_hikaye_destan | KISMI |
| `v51/muzik/m13_hikaye_destan.ogg` | muzik_v51 | opus · 2 · 48000 | 129.2065 | -16.0 | -4.0 | muzik:m13_hikaye_destan | KISMI |
| `v51/muzik/m14_han.m4a` | muzik_v51 | aac · 2 · 48000 | 129.301 | -16.0 | -2.0 | muzik:m14_han | KISMI |
| `v51/muzik/m14_han.ogg` | muzik_v51 | opus · 2 · 48000 | 129.3065 | -16.0 | -3.5 | muzik:m14_han | KISMI |
| `v51/muzik/s01_zafer.m4a` | muzik_v51 | aac · 2 · 48000 | 9.514 | -14.6 | -3.7 | muzik:s01_zafer | KISMI |
| `v51/muzik/s01_zafer.ogg` | muzik_v51 | opus · 2 · 48000 | 9.5065 | -14.3 | -3.6 | muzik:s01_zafer | KISMI |
| `v51/muzik/s02_yenilgi.m4a` | muzik_v51 | aac · 2 · 48000 | 9.514 | -14.5 | -4.1 | muzik:s02_yenilgi | KISMI |
| `v51/muzik/s02_yenilgi.ogg` | muzik_v51 | opus · 2 · 48000 | 9.5065 | -14.2 | -3.6 | muzik:s02_yenilgi | KISMI |
| `v51/muzik/s03_seviye_atlama.m4a` | muzik_v51 | aac · 2 · 48000 | 9.514 | -14.7 | -0.1 | muzik:s03_seviye_atlama | KISMI |
| `v51/muzik/s03_seviye_atlama.ogg` | muzik_v51 | opus · 2 · 48000 | 9.5065 | -14.6 | -1.5 | muzik:s03_seviye_atlama | KISMI |
| `v51/muzik/s04_cagri_borusu.m4a` | muzik_v51 | aac · 2 · 48000 | 9.002 | -14.5 | -4.5 | muzik:s04_cagri_borusu | KISMI |
| `v51/muzik/s04_cagri_borusu.ogg` | muzik_v51 | opus · 2 · 48000 | 9.0065 | -14.2 | -4.8 | muzik:s04_cagri_borusu | KISMI |
| `v51/npc-elentha.m4a` | npc_sprite | aac · 1 · 48000 | 56.759 | -16.2 | -1.5 | npc_sprite:elentha | LISANS_BELIRSIZ |
| `v51/npc-elentha.ogg` | npc_sprite | opus · 1 · 48000 | 56.7652 | -16.2 | -1.2 | npc_sprite:elentha | LISANS_BELIRSIZ |
| `v51/npc-kragmir.m4a` | npc_sprite | aac · 1 · 48000 | 46.686 | -16.0 | -1.5 | npc_sprite:kragmir | LISANS_BELIRSIZ |
| `v51/npc-kragmir.ogg` | npc_sprite | opus · 1 · 48000 | 46.6929 | -15.9 | -1.4 | npc_sprite:kragmir | LISANS_BELIRSIZ |
| `v51/sfx.m4a` | sfx_sprite | aac · 2 · 48000 | 54.02 | -17.8 | -4.3 | sfx_sprite | BELGELI |
| `v51/sfx.ogg` | sfx_sprite | opus · 2 · 48000 | 54.0265 | -17.8 | -4.0 | sfx_sprite | BELGELI |

Lisans durumu ölçütü ve kanıt yolları: §6. NPC ve SFX sprite dosyalarının satırı, içerdiği parçaların en zayıf durumunu gösterir. Parça bazında ölçüm ve lisans: `SES_MANIFEST.json → kimlikler.sfx / kimlikler.npc`.

---

## 08.12.2026 — Sonraki kullanıcı kabulü ve lisans kapanış eki

REV04_TEKNIK_GECIS.md §14 ve 3e1fce7 kararının tamamlayıcı kapanışıdır. Kapsam: ses/müzik köken ve lisans belgelemesi; koşullu ticari kullanım kaydı. Kaynak: [Korant Online V51 — Ses ve Müzik Üretim ve Ticari Kullanım Kayıtları, Revizyon 8](https://docs.google.com/document/d/1qSFhhCb3YK5ra2JqtkXCIIlw72eUlLUMNRKYKCroHUU/edit) (08.12.2026, bu oturumda metni okundu) ve kullanıcının son açık teyidi.

- Özgün açılış (İntro Müziği.mp4, ilk Drive kaydı 22.11.2026 08:37 UTC) ve Under the Crimson Eye (Müzik_under_the_crimson_eye.mp4, 15.11.2026): kullanıcı ve Gemini sohbet kayıtlarına göre Gemini/Lyria 3 üretimi. Paylaşım kaydı: https://share.gemini.google/XmfkCwKzDawX. İlk uzun dosya denemesi sonuçsuz; 08.12.2026 tarihinde ayrı ayrı yüklenen 45 sn kesitlerin her ikisi için 0:00–0:45 ses ve görsel SynthID pozitif sonucu raporlandı. [Intro_SynthID_45sn.mp4](https://drive.google.com/file/d/15ujx3wTibODF47FldvU1we9-8WBdUXo8/view) ve [Kizil_Goz_SynthID_45sn.mp4](https://drive.google.com/file/d/1Cay0Ey3FJmNYZOG8irL8WvBRCKl7egUx/view) (Rev8 ikinci kesiti video_1.mp4 olarak adlandırır; kullanıcı bunun Kızıl Göz kesiti olduğunu teyit etti). Sonuçlar Gemini raporuna dayanır; koordinatör SynthID testini bağımsız çalıştırmadı. Pozitif kesit sonucu Google AI kökenini destekler, bütün dosyanın veya kesin model sürümünün teknik ispatı yahut müstakil telif garantisi değildir. Erişilemeyen ikinci hesap için ek köken araştırması kullanıcı kararıyla kapalı. Google koşulları: https://policies.google.com/terms (raporda 22.05.2024 güncellemesine atıf); üçüncü taraf hakları ve üretim tarihinde geçerli koşullar saklıdır.
- 18 V51 müzik/ezgi ve 36 NPC repliği: ACE-Step 1.5 XL / MIT üretim beyanı kullanıcı tarafından teyit edildi. Mevcut `docs/fable/ses/lisans_kayitlari/muzik_ogg_LICENSE_MANIFEST.json`, `muzik_m4a_LICENSE_MANIFEST.json`, `npc_LICENSE_MANIFEST.json` korunur. Model lisansı üçüncü taraf girdilerine veya ses hakkına otomatik izin sağlamaz. Kullanıcı köken teyidi ve mevcut manifestler bu kapsamda kabul edildi; yeni araştırma/üretim veya manifest yeniden oluşturma görevi yok.
- 01.12.2026 tarihli bağımsız denetimin 70 BELGELI / 20 KISMI / 38 LISANS_BELIRSIZ sınıflandırması tarihsel anlık görüntüdür; yeniden yazılmaz. 38 = 36 NPC + 2 eski yedek müzik; 38 eski varlık silinmez.
- **Ürün entegrasyonunda kalan iki işlem (AÇIK):** (1) REV04_TEKNIK_GECIS.md §14 uyarınca yalnız eski arka-plan ve boss yayın kopyaları kaldırılır, mevcut V51/sentez yedeği ve hedefli ses regresyonu korunur; (2) ACE-Step 1.5 XL resmi MIT LICENSE metni uygun LICENSES/ veya THIRD_PARTY_NOTICES dizinine eklenir, yayın manifestine dahil edilip doğrulanır (https://github.com/ace-step/ACE-Step-1.5). Batu mevcut birleşik entegrasyon sırasıyla tamamlar; bu kayıt iki işlemin yapıldığını veya yayın paketinin nihai PASS olduğunu göstermez.
- **Karar:** Lisans köken belgelemesi KAPALI / DOĞRULANDI (kullanıcı kabulü, bildirilen SynthID ve mevcut kayıtlar; koşullu ticari kullanım). Ürün entegrasyonu/nihai kabul AÇIK. Yeni görev, ara onay, müzik üretimi veya gereksiz araştırma açılmaz. Geçerli test, yetki ve yayın sınırları değişmez.

Bağlayıcı karar: [REV04_TEKNIK_GECIS.md §15](../../B_KOORDINASYON/REV04_TEKNIK_GECIS.md). Yukarıdaki 01.12.2026 denetim metni ve sınıflandırmalar tarihsel kanıt olarak aynen korunmuştur.
