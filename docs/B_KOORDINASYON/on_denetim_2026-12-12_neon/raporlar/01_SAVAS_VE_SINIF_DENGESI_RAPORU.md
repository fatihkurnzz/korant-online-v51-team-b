# KORANT ONLINE V51 — BÖLÜM 1: SAVAŞ, SINIF, EKİPMAN, R28/R29 VE PVE/GRUP DENETİMİ

**Denetim Türü:** Bağımsız mekanik ve denge ön denetimi (`independent_acceptance: false`, `p8_ready: false` — nihai P8 kabulü DEĞİLDİR)  
**Sabitlenen Ürün SHA:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` (`team-b/batu-devam`; üst dal `c10df3363b086b0b4bcaf952c3b28a3847bdef2f` ile `oyun-son/`, `sunucu/`, `test/`, `tools/` farkı boş — yalnız `unity/` farkı var)  
**Koordinasyon SHA:** `94d39f0b0f85f52ce0e389636d7583805973d94e` (üst `f2cf7a30` bakım belgeleriyle çakışma yok)  
**Motor Sürümü:** `ENGINE_V = 93`  
**R28 Kullanıcı İstisnası:** `ek2/T3` üzerindeki ham sonuç (`Sv36 ilk_hamle_skor = 55,008929 > 55,0` üst sınırı) ham hâliyle korunmuştur; kullanıcının `+0,009` istisnası uygulanmış ve **yeni R28 kalibrasyonu başlatılmamıştır**.  
**Fable Görev Ayrımı:** REV04 değişen görsel katman, animasyon, savaş VFX ve nihai Yapıt performansı bu raporun kapsamı dışındadır; yalnız mekanik etkiler ölçülmüştür.

---

## 1. Yürütülen Komutlar ve Çekirdek Kanıt Özeti

| İş / Betik | Tür | Komut | RC | Temel Sonuç / Ham Ölçüm | Kanıt Dosyası |
|---|---|---|---|---|---|
| `arena_liste_esit` | Mevcut birim test (`gercek_simulasyon`) | `node --experimental-default-type=module test/birim/arena_liste_esit.mjs oyun-son` | **1** | Kırık test: `pvp.js`'ten kaldırılmış `FARM`, `farmFocus`, `farmActive` export'larını import ediyor | `kanit/mevcut_testler/ozet_devam_838032c7.tsv` |
| `kabul_test_fast` | Mevcut kabul birimleri | `python3 -u -m unittest -v kabul_test.ClusterStatsTest ... WatchdogTest` | 0 | **17/17 OK** (`11,067 sn`) | `kanit/mevcut_testler/ozet_devam_838032c7.tsv` |
| `KS1AcceptanceTest` | Mevcut KS1 birim paketi (7 yöntem) | Batch A (4/4) + Batch B (2/3) + Batch B3 (`test_overall_draw_and_first_move_unrounded_boundaries`) | 0 | **7/7 OK** (Batch A `482,534s`, B3 `317,197s`) — **KATKI_CATISMASI** | `kanit/mevcut_testler/ozet_devam_838032c7.tsv` |
| `meydan_degismez` | T3 (`0705a072`) vs `838032c7` Arena paritesi (`gercek_simulasyon`) | `node --experimental-default-type=module test/pve/meydan_degismez.mjs /tmp/md_t3/oyun-son oyun-son ...` | 0 | 400 Arena + 100 Canlı = **500 savaşta `diffs: 0`**, `toplamKarma: cf46bc8f419c58b1bb92fa3bce57a0765feb76ba215a34eba9e99f31d08770c7` | `kanit/mevcut_testler/log/meydan_degismez_t3_vs_8380.json` |
| `02a_yetenek_ve_formul_denetimi.mjs` | Bağımsız mekanik denetim (`gercek_simulasyon` + `kaynak_incelemesi`) | `node docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/betikler/02a_yetenek_ve_formul_denetimi.mjs` | 0 | 203 yetenek; 137 oynanabilir aktif `FAILED_PVE: []`; 24 erişilemez; 8/8 ölü `PATH_KIT`; `otaci`/`bozan` Arena `pve:true` sızıntısı; `SPEED_OFF=true` doğrulaması | `kanit/savas/02a_yetenek_ve_formul.json` |
| `02b_ekipman_ve_kurulum_denetimi.mjs` | Bağımsız ekipman & eşleşme denetimi (`gercek_simulasyon` + `kaynak_incelemesi`) | `node docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/betikler/02b_ekipman_ve_kurulum_denetimi.mjs` | 0 | 698 taban; 4 ad çakışması; `rSpear` 0 Common/KO zırh; 111 `spd` eşyası & 4 ölü 4-parça `SET_FX`; `SP_REFORGE r=1` gerilemesi; `bozan` `Iron Impact` yasadışı; ikili silah/sınıf baskınlığı | `kanit/savas/02b_ekipman_ve_kurulum.json` |
| `02c_t3_bagimsiz_ozet.py` | T3 (`0705a072`) 108 `.json.gz` ham veri doğrulaması | `python3 docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/betikler/02c_t3_bagimsiz_ozet.py` | 0 | `analiz.json` ile birebir eşlik: R28 `FAIL` (`Sv36 ilk_hamle_skor = 55,008929 > 55`), R29 `PASS` (`NT=40, N=200`, `0` ihlal, `H_parity_mismatches=0`) | `kanit/savas/02c_t3_ozet.json` |
| `02c_r28_r29_parite_ve_stres.mjs` | Açık tohum `[310M/320M/330M/340M]` parite, `r=1` stres ve bonus simülasyonu (`gercek_simulasyon`) | `node docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/betikler/02c_r28_r29_parite_ve_stres.mjs` | 0 | 29.568 açık seçme/ölçüm (`seedOverlap: 0`); `r=1` Rare+7 stresi `sur` %25–30,36, `alaz` %58,93–76,79, `bozan` %62,5–66,07; Lv10 Pet+Divan vs bot %93,75–%100 | `kanit/savas/02c_r28_r29_parite_ve_stres.json` |
| `02d_pve_boss_grup_denetimi.mjs` | 100×3 aşama, 23 evre bossu, Kule 1–120, Avcı, Baskın, Grup (`gercek_simulasyon`) | `node docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/betikler/02d_pve_boss_grup_denetimi.mjs` | 0 | T0 bölge ort. %97,0–%99,5 (4 sert düğüm); 23 bossta evre tetikleme; Kule Kat 100+ %0’a çöküş; Avcı derin rota %18,8–%37,5; Baskın `HitCap <= 0.30*maxHp` geçti | `kanit/savas/02d_pve_boss_grup.json` |
| `02d_mevcut_pve_teshis.sh` | Mevcut PvE/grup teşhis koşuları (`[360M–380M]`) | `bash docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/betikler/02d_mevcut_pve_teshis.sh` | 0 | `grup_rol` 27/56 rol & 23/56 taraf PASS; `hisar_teshis` `q0.3` %0–%25; `nobet_coop` 10/12; `nobet_solo` 85/96 (`11` `>10pp`, `13` `sat0`, `32` `sat100`) | `kanit/savas/02d_mevcut_pve_ozet.json` |
| `kule_kontrol` | Mevcut Kule CC kaybı kontrolü | `node --experimental-default-type=module test/pve/kule_kontrol.mjs oyun-son` | 0 | `kuleCcRes` (%85→%95) doğrulandı (`kat 100`: bozan %0, alaz %13) | `kanit/mevcut_testler/ozet_devam_838032c7.tsv` |

---

## 2. R28, R29, KS1, NT40 ve Açık Seçim/Ölçüm Ayrımı

### 2.1. T3 (`0705a072`) vs Güncel Ürün (`838032c7`) Etkin Girdi Paritesi
- `01b_kanit_gecerlilik_ve_katki.py` kontrolü (`kanit/kanit_gecerlilik_ozeti.json`), T3 (`0705a072`) anındaki 94 dosyanın **38'inin `838032c7` itibarıyla değiştiğini** saptamıştır (`SP_REFORGE`, `hero.js`, `items.js`, `bots.js`, `battle.js`, `kesif.js` vb.). Dolayısıyla T3 manifest dosya karması tek başına geçerli değildir.
- Ancak **`test/pve/meydan_degismez.mjs`** doğrudan T3 ile `838032c7` arasında `400` Meydan + `100` Canlı Meydan = **500 `r=0` PvP savaşını** yürüterek **`diffs: 0`** (`toplamKarma: cf46bc8f...`) kanıtlamıştır. Yani `r=0` (+4 standard ve +7 rare) PvP motoru/fikstür davranışı T3 ile bayt-düzeyinde aynıdır; asıl büyük sapma `r=1` (`SP_REFORGE`) ve ekonomi tarafındadır.

### 2.2. T3 Ham Sonuçları (`02c_t3_ozet.json`)
- **R28 (`2.419.200` savaş):**
  - `status: FAIL` — tek ihlal `[36, "ilk_hamle_skor", "", 55.00892857142857]` (`44.800` savaş, beraberlik `%0,0982`, %95 GA `[53,0422; 56,9756]`, `elentha: 50,0`). **Kullanıcının `+0,009` istisnası kapsamında ham değer aynen korunmuş, yeniden kalibrasyon yapılmamıştır.**
  - `ks1_ozet`: `esleme_birincil_dis: 0`, `esleme_mutlak_dis: 0`, `esleme_tercih_dis: 125` (ör. Sv65 `alaz-boran/standard4 = 28,0%`, Sv63 `bozan-alaz/standard4 = 71,5%`, Sv21 `nisanci-otaci/standard4 = 70,375%`), `uzmanlik_tekil_birincil_dis: 1`, `makro_ihlal: 0`.
  - Makro ortalamalar (`54` seviye): `sur 50,02`, `yaran 53,99`, `agu 52,07`, `nisanci 51,56`, `otaci 42,37`, `bozan 48,59`, `alaz 50,65`, `boran 50,75`.
- **R29 (`2.419.200` savaş, `NT=[40]`, `N=[200]`):**
  - `status: PASS`, `ihlaller: []`, `H_parity_mismatches: 0`, `selector_ties_levels: []`.
  - `ks1_ozet`: `esleme_birincil_ic: 3023/3024` (`1` tekil birincil dış), `esleme_mutlak_dis: 0`, `esleme_tercih_dis: 163`, `uzmanlik_tekil_birincil_dis: 1`, `makro_ihlal: 0`. En uç eşleşme: Sv51 `agu-nisanci/standard4 = 79,0%` (`sert: false`), Sv64 `sur-nisanci/standard4 = 75,75%`, Sv13 `agu-otaci/standard4 = 74,0%`.

### 2.3. Açık Geliştirici Seçim-Ölçüm Ayrımı (`02c_r28_r29_parite_ve_stres.mjs`)
- Seçim tohumları `310000000+` ve ölçüm tohumları `320000000+` bütünüyle ayrık çalıştırıldı (`seedOverlap = 0`, 6 seviyede `29.568` savaş).
- Küçük açık geliştirici örnekleminde (`NT=2, N=4`) seçilen profillerle ölçümde dahi uç dalgalanmalar gözlendi (Sv12 `boran 32,81%`, `otaci 35,94%`, `sur 61,83%`; Sv64 `alaz 62,95%`, `sur 40,18%`; Sv65 `boran 61,38%`, `otaci 38,84%`), bu da T3 R29 `N=200` geçer sonuçlarının yüksek varyanslı alt hücrelerde yüksek `N`'e bağımlı olduğunu ve nihai adayda P9-D'nin ayrı ölçülmesi gerektiğini teyit eder.

---

## 3. Tespit Edilen Savaş ve Sınıf Bulguları (`SAV-01` .. `SAV-14`)

### `[SAV-01]` YÜKSEK — Gerçek Meydan Kurulumuna `pve: true` Ölü Yetenek Sızması (`otaci` & `bozan`)
- **Kaynak SHA:** `838032c7` · **Katkı Çatışması:** Hayır (Bağımsız bulgu) · **Kanıt Türü:** `gercek_simulasyon` + `kaynak_incelemesi`
- **Dosya & Formül:** [`oyun-son/shared/hero.js:51-77`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/hero.js#L51-L77) (`bestLoadout` / `fixLoadout`), [`oyun-son/shared/battle.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/battle.js) (`pve: true` yetenek kilidi)
- **Komut & RC:** `node .../02a_yetenek_ve_formul_denetimi.mjs` → `RC=0` (`kanit/savas/02a_yetenek_ve_formul.json`)
- **Ham Ölçüm:** Gerçek `apply(p, { type: 'battle.start', mode: 'arena' })` çağrısı Lv65 `otaci` için `h.act = ["sifa8", "kutsama12", "kutsama11", "kutsama15", "kutsama16"]` / örnek dövüşte `["sifa8", "kutsama13", "kutsama19", "kutsama15", "kutsama16"]` seçti; `kutsama15` ve `kutsama16` (`pve: true`) Meydan motorunda bloklandığı için **2/5 aktif yuva ölü**, oyuncunun varsayılan diziliminde **sıfır PvP saldırı yeteneği** kaldı (`otaciSkillsUsed: ["p_basic", "sifa8", "kutsama13", "kutsama19"]`, rakibe %23,3 HP ile kaybetti). Aynı sızıntı `bozan` kurulumunda `lanet16` ile **1/5 ölü yuva** üretti. Test edilen 6 `pve: true` yeteneğin tamamı (`kutsama14..16`, `lanet14..16`) PvP'de kilitlidir.
- **Beklenen vs Gerçekleşen:** Varsayılan dizilim PvP'ye girerken `pve: true` yetenekleri dışlamalıydı; bunun yerine `fixLoadout` tek genel `act` listesine PvE-özel yetenekleri koyup PvP'de oyuncuyu eksik aktif yuvayla bırakıyor.
- **Oyuncuya Etkisi:** Varsayılan dizilimle oynayan veya savunmaya yerleşen `otaci` ve `bozan` oyuncuları Meydan/Canlı Meydan'da 1–2 yetenek yuvasını sessizce kaybediyor.
- **Çözüm Önerisi:** PvE ve PvP için ayrı dizilim önerisi/otomatik doldurma veya PvP kurulum anında `pve: true` yetenekleri açıkça filtreleyen uyumluluk kuralı uygulanmalı.

### `[SAV-02]` YÜKSEK — `r=1` Su Verme (`SP_REFORGE`) Rare+7'de R28/R29 Dengesini Çökertiyor ve KO Zırhlarını Donduruyor
- **Kaynak SHA:** `838032c7` · **Katkı Çatışması:** Hayır (Bağımsız bulgu; `items.js` `65e861d9` T3 sonrası eklendi) · **Kanıt Türü:** `gercek_simulasyon` + `kaynak_incelemesi`
- **Dosya & Formül:** [`oyun-son/shared/items.js:609`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/items.js#L609) (`SP_REFORGE = Set(['atk','def','int','fire','bolt','elx'])`, `REFORGE = { minPlus: 7, mult: 1.6 }`)
- **Komut & RC:** `node .../02b_ekipman_ve_kurulum_denetimi.mjs` (`RC=0`), `node .../02c_r28_r29_parite_ve_stres.mjs` (`RC=0`)
- **Ham Ölçüm:**
  1. `02c` `r1Stress` (Rare+7 ile her iki tarafa `r=1` uygulanmış `330M` açık stres, seviye başına `n=224` savaş):
     - **`sur`** puanı **Sv30 `%25,00`**, **Sv50 `%30,36`**, **Sv65 `%25,00`** seviyelerine çöktü.
     - **`alaz`** puanı **Sv30 `%76,79`**, **Sv50 `%58,93`**, **Sv65 `%67,86`** ile aşırı baskınlaştı (`MAGE_AC_IGNORE=0.8` sayesinde büyüler `1.6x` artan zırh `def`'ini delerken `HP` ölçeklenmiyor).
     - **`bozan`** bütün test seviyelerinde **`%62,50` / `%66,07` / `%62,50`** üzerine çıktı; `agu` Sv30 `%33,93`, `yaran` `%39,29–%46,43` geriledi.
  2. **`02b` `specialReforgeAudit`**: 60 KO/Paper zırhının tamamı (`chitin_*`, `fplate_*`, `crimson_*`, `crystal_*`, `linen_*`, `wool_*`) ve `u:ayazsiperi` (`Dread Shield`), `SP_REFORGE` setinin `str`/`dex`/`vit`/`mp` anahtarlarını dışlaması nedeniyle `+7 r=0` → `+1 r=1` geçişinde ana nitelik bonusunu `15 → 2`'ye (`Dread Shield` `vit 11 → 5`, `rFire/rBolt 0.48 → 0.30`) düşürüyor ve **`+7 r=1`'de dahi yalnızca `def` 1,6× büyürken `str/dex/vit/mp` `15 → 15` olarak donuyor (`stagnatedAt7r`)**. `u:lance:0` Raptor (`pdmg 35 → 5 → 35`), `w:mace2:7` Iron Impact (`pdmg 70 → 10 → 70`) ve `w:dagger:6` Mirage Dagger (`21 → 3 → 21`) da element hasarını düşürüp `+7 r=1`'de sabitliyor.
  3. Common `r=1` (+7) vs `r=0` (+7) düellolarında (`n=32`): Warrior **`32–0 (%100)`**, Priest **`31–1 (%96,88)`**, Rogue **`30–2 (%93,75)`**, Mage **`25–7 (%78,13)`**.
- **Beklenen vs Gerçekleşen:** Su verme son oyun ana güç artışı olarak bütün uzmanlık sınıflarını dengede tutmalı ve özel eşyalara net ilerleme sağlamalıdır. Oysa R28/R29 yalnızca `r=0` üzerinden kalibre edilmiştir ve `r=1`'de büyücüler zırhı delerek tankları ezer, özel zırhlar ise ikincil istatistikte büyüyemez.
- **Oyuncuya Etkisi:** +7 su verilmiş oyun sonunda `sur` ve `yaran` oyuncuları `alaz`/`bozan` karşısında ciddi şekilde kırılır; KO zırh setine `r=1` basan oyuncu yeniden `+7`'ye çıkana dek ana stat kaybı yaşar.
- **Çözüm Önerisi:** R29/KS1 kalibrasyon katmanına `rare7+r1` (`REFORGE`) katmanı dahil edilmeli; `SP_REFORGE` kapsamı ile `MAGE_AC_IGNORE=0.8` karşısındaki `HP` vs `DEF` ölçeklemesi yeniden dengelenmelidir.

### `[SAV-03]` YÜKSEK — Tüm 8 Uzmanlığın `PATH_KIT` Tanımı Var Olmayan Yeteneklere Bakıyor (`ppas` Daima `null`) + 24 Erişilemez Yetenek
- **Kaynak SHA:** `838032c7` · **Katkı Çatışması:** Hayır · **Kanıt Türü:** `kaynak_incelemesi` + `gercek_simulasyon`
- **Dosya & Formül:** [`oyun-son/shared/hero.js:30`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/hero.js#L30) (`if (s.pm || s.master) return false`), [`oyun-son/shared/hero.js:40-48`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/hero.js#L40-L48) (`PATH_KIT`)
- **Komut & RC:** `node .../02a_yetenek_ve_formul_denetimi.mjs` → `RC=0`
- **Ham Ölçüm:** 8/8 uzmanlıkta `PATH_KIT[path].kit` (`sur_a1..4`, ..., `boran_a1..4`) ve `PATH_KIT[path].pas` (`sur_p1..3`, ..., `boran_p1..3`) içindeki **tüm aktif (32/32) ve pasif (24/24) kimlikler `SKILLS` tablosunda bulunmamaktadır (`actExistsInSkills: false`, `pasExistsInSkills: false`)**. Sv1–65 ilerleme taramasında 8 uzmanlığın tamamında `ppasLoadout: null` kalmaktadır. Ek olarak 203 yeteneğin **24'ü (%11,8) hiçbir oyuncuya açılamaz**: `w_k5`, `w_k6` (`lvl 99 > 65`) ve 22 `km(...)` uzmanlık/ustalık yeteneği (`hero.js:30` tarafından engelli).
- **Beklenen vs Gerçekleşen:** Uzmanlık yolu pasifi/otomatik dizilim kitleri gerçek yeteneklere bağlanmalı veya kaldırılmış ustalık artıklarından arındırılmalıdır.
- **Oyuncuya Etkisi:** Hiçbir oyuncu yol-pasifi (`ppas`) kazanamamakta, `fixLoadout`'un `PATH_KIT` kolu tamamen boşa düşüp yalın skor sıralamasına düşmektedir.
- **Çözüm Önerisi:** Ölü `PATH_KIT` haritası gerçek uzmanlık yetenekleriyle güncellenmeli veya ölü referanslar temizlenmelidir.

### `[SAV-04]` ORTA-YÜKSEK — `SPEED_OFF = true` Nedeniyle 16 Yetenek, 111 Eşya ve 4 Set Bonusu Ölü + Güç Puanı Şişmesi
- **Kaynak SHA:** `838032c7` · **Katkı Çatışması:** Hayır · **Kanıt Türü:** `gercek_simulasyon` + `kaynak_incelemesi`
- **Dosya & Formül:** [`oyun-son/shared/battle.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/battle.js) (`SPEED_OFF = true`), [`oyun-son/shared/hero.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/hero.js) (`power()`), [`oyun-son/shared/items.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/items.js) (`SUBS`, `SET_FX`)
- **Komut & RC:** `node .../02a_yetenek_ve_formul_denetimi.mjs` & `02b_ekipman_ve_kurulum_denetimi.mjs` → `RC=0`
- **Ham Ölçüm:**
  - `H500` (`spd=500`) vs `H50` (`spd=50`) sırası `["H50", "H500", "H50", "H500", ...]` — kesin 1:1 dönüşümlü; `w_k2` (`spdUp`) kullanıldıktan sonra dahi sıra değişmiyor.
  - **16 hız yeteneği/özelliği (`speedRefsCount: 16`) işlevsiz no-op.**
  - 698 eşya tabanının **111'i `spd` taşıyor**, alt-istatistik yuvarlama havuzunun **%12,5'i (`1/8`) boşa gidiyor**, ve **4 Common 4-parça `SET_FX`** (`warrior:t5 req50 +9 spd`, `rogue:t2 req20 +6 spd`, **son oyun `priest:t7 req63 +11 spd`**, `mage:t4 req40 +8 spd`) savaşta sıfır etki üretiyor.
  - Buna karşın `hero.power()` taban `spd`'yi (`96–110+`) hâlâ savaş gücü skoruna ekliyor (`spdPowerInflation`: Sv65 `sur +96`, `agu +110`, `otaci +100`, `alaz +102` hayalet güç).
- **Beklenen vs Gerçekleşen:** Hız kapatıldığına göre eşya güç puanı, set bonusları ve alt-stat zarları savaşmayan bir istatistiği ödüllendirmemelidir (özellikle Lv63 Priest son-seviye seti).
- **Oyuncuya Etkisi:** Oyuncu +Hız alt-statlı veya `priest:t7` setli eşyayı daha güçlü zannedip kuşanıyor; özellikle klan `minPower` ve eşleştirme gücü yapay olarak şişiyor.
- **Çözüm Önerisi:** `power()` içinden `spd` katkısı ve eşya/set `SUBS`/`SET_FX` havuzundan ölü `spd` bonusları çıkarılmalı (ya da başka savaşılan istatistiğe dönüştürülmeli); yetenek/eşya metinleri güncellenmeli.

### `[SAV-05]` ORTA-YÜKSEK — `grup.js` İçinde Sancak ve Anıt Savaşlarında `otaci`/`bozan` Çarpanları Yok + Grup Denge Hücrelerinin %51,8'i Hedef Dışı
- **Kaynak SHA:** `838032c7` · **Katkı Çatışması:** Kısmi (mevcut teşhis betiği; formüller bağımsız okundu) · **Kanıt Türü:** `gercek_simulasyon` + `kaynak_incelemesi`
- **Dosya & Formül:** [`oyun-son/shared/grup.js:1-64`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/grup.js#L1-L64), `test/pve/grup_rol.mjs`
- **Komut & RC:** `bash .../02d_mevcut_pve_teshis.sh` (`N=16 OFF=360000000`) & `02d_pve_boss_grup_denetimi.mjs` → `RC=0`
- **Ham Ölçüm:** `GRUP.banner` ve `GRUP.anit` içinde **`otaci` ve `bozan` çarpanları `1,0` (tanımsız)** (`priestHasExplicitMultiplierInBanner: false`, `priestHasExplicitMultiplierInAnit: false`), oysa Hisar (`siege`) tanımlı (`otaci 1,081`, `bozan 1,026`). `grup_rol.mjs` çalıştırmasında **56 hücrenin yalnız 27'sinde (%48,2) rol eşitliği, 23'ünde (%41,1) taraf eşitliği geçti** (ör. `banner L40 agu/nisanci q0.8`: `rol=31,25% MISS`; `anit L20 sur/yaran q0.3`: `rol=34,38% MISS`).
- **Beklenen vs Gerçekleşen:** 5v5 grup modlarında her iki rahip uzmanlığı dahil tüm sınıflar hedef bant içinde dengeli olmalıydı.
- **Oyuncuya Etkisi:** Sancak/Anıt 5v5 savaşlarında eşya kalitesi düşük/yüksek geçişlerde `agu` vs `nisanci` veya `alaz` vs `boran` eşleşmeleri %31–%62 bandına kaymaktadır.
- **Çözüm Önerisi:** Grup modları (`banner`, `anit`, `siege`) için grup kalibrasyonunun rahip yolları dahil tamamlanması.

### `[SAV-06]` ORTA — Eşit Bütçede Silah ve Kurulum Baskınlıkları + `bozan` Lv65 KO Kuşanım Kilidi
- **Kaynak SHA:** `838032c7` · **Katkı Çatışması:** Hayır · **Kanıt Türü:** `gercek_simulasyon` + `kaynak_incelemesi`
- **Dosya & Formül:** [`oyun-son/shared/hero.js:140`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/hero.js#L140), [`oyun-son/shared/items.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/items.js) (`OFF_ATK=0.5`, `GRIP=0.5`, `BOW_ATK=0.9`, `w:dagger:7` `KO_EXEMPT`)
- **Komut & RC:** `node .../02b_ekipman_ve_kurulum_denetimi.mjs` → `RC=0`
- **Ham Ölçüm:**
  - **Rogue ikili bıçak (`w:dagger:7` Shard + offhand %100 `hero.js:140`) vs Bow (`w:bow:7`)**: İkili hançer **`%84,38` (`27-5`)**; ikili `w:jamadar:7` vs Xbow **`%68,75` (`22-10`)** (`BOW_ATK=0.9` + offhand yokluğu).
  - **Warrior ikili kılıç (`OFF_ATK=0.5`) vs `1H+GRIP` (`GRIP=0.5`)**: İkili kılıç **`%87,50` (`28-4`)**; iki el balta (`axe2`) vs topuz (`mace2`) **`%68,75` (`22-10`)**; kalkan (`shield`) vs ikili kılıç (`war_dual_vs_shield`: dual=%31,25 → **kalkan %68,75**); KO BiS `boran` vs `yaran` **`%15,63` (`5-27`)**, `nisanci` vs `boran` **`%15,63` (`5-27`)**, `otaci` vs `bozan` **`%100` (`32-0`)**.
  - **`bozan` Lv65 KO `chitin_p` + `Iron Impact` yasadışı (`legal: false`):** Lv65 toplam serbest nitelik puanı (`192`) aynı anda KO Priest Chitin (`int/str` şartı) + `w:mace2:7 Iron Impact` (`188 str` gereksinimi) koşullarını karşılamıyor (`gearScore: 22` çıplak düşüş).
  - **Gerçek hesap bonusu vs çıplak bot (`02c` `realVsBotGap`, `n=32`):** Lv10 Pet + Lv10 Şan Divanı'na sahip Lv65 kahraman, R28/R29 çıplak bot fikstürünü **`yaran %100`**, **`agu %96,88`**, **`otaci %96,88`**, **`boran %93,75`** yeniyor. Irk yoldaşı karşılaştırmasında (`Aslan` vs `Ejder`, Lv65 `n=32`) Sancak Aslanı `boran`/`otaci`'da `%59,38`, `sur`/`agu`'da `%56,25`, `alaz`'da `%53,13`; Kragmir Ejderi yalnız `yaran`'da önde (`Aslan %43,75`).
- **Oyuncuya Etkisi:** Aynı bütçeli silah/uzmanlık tercihlerinde okçu (tek tabanca/yay) ve GRIP tek-el savaşçı büyük dezavantajda kalıyor; oyun içi pet+divan bonusları PvP meta dengesini tamamen değiştiriyor.
- **Çözüm Önerisi:** Yay/Arbalet (`BOW_ATK`) ve `GRIP` katkıları ikili silah verimiyle dengelenmeli; `Iron Impact` str gereksinimi veya Priest hibrid puan bütçesi gözden geçirilmeli.

### `[SAV-07]` ORTA — `MAGE_AC_IGNORE = 0.8` Yüksek Zırha Karşı Üstel Hasar Avantajı Sağlıyor
- **Kaynak SHA:** `838032c7` · **Kanıt Türü:** `gercek_simulasyon`
- **Dosya & Formül:** [`oyun-son/shared/battle.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/battle.js) (`MAGE_AC_IGNORE = 0.8`)
- **Ham Ölçüm (`02a` `defSweep`):** Aynı `500` saldırı/büyü gücünde Warrior vs Mage temel vuruş oranı: `def=0 -> 1,00x (500/500)`, `def=200 -> 1,4572x (443/304)`, `def=500 -> 1,9688x (378/192)`, `def=1000 -> 2,5546x (304/119)`, **`def=2000 -> 3,2687x (219/67)`**.
- **Oyuncuya Etkisi:** Yüksek `+p` ve `r=1` ile zırh yükseldikçe fiziksel sınıfların hasarı erirken büyücü zırhı %80 yok sayıp `alaz`/`bozan` üstünlüğünü katlıyor (`SAV-02` kök nedeni).

### `[SAV-08]` ORTA — `rSpear` (Mızrak Direnci) Hiçbir Common veya KO Zırhında Bulunmuyor
- **Kaynak SHA:** `838032c7` · **Kanıt Türü:** `kaynak_incelemesi` (`02b_ekipman_ve_kurulum.json`)
- **Ham Ölçüm:** 698 eşya tabanı içinde **hiçbir Common veya KO zırhı `rSpear` vermemektedir**; tüm oyunda yalnızca **6 eşsiz** kalkan/kemer/kolye (`u:ayazsiperi` 0,20, `u:beykemeri` 0,12, `u:ironneck` 0,12, `u:ironbelt` 0,12, `u:glassbelt` 0,12, `u:sos` 0,08) `rSpear` taşır.
- **Oyuncuya Etkisi:** Takı/özel kemer dışı ekipman diziliminde Mızrak karşı savunması yapılamaz.

### `[SAV-09]` DÜŞÜK — 4 Adet Birebir Çakışan İngilizce Eşya Görüntü Adı (`nameCollisions`)
- **Kaynak SHA:** `838032c7` · **Kanıt Türü:** `kaynak_incelemesi` (`02b_ekipman_ve_kurulum.json`)
- **Ham Ölçüm:** İngilizce (`EN`) sözlükte 4 çift farklı taban birebir aynı adı paylaşıyor: `Mage Earring` (`j:ear:1:1` req10 vs `u:mageear` req1 eşsiz), `Ring of Life` (`j:ring:5:1` req50 vs `u:rol` req1 eşsiz), `Flame Ring` (`u:alazyuzugu` req35 vs `u:flamering` req1 eşsiz), `Ring of Courage` (`u:hakanmuhru` req65 vs `u:roc` req1 eşsiz).
- **Oyuncuya Etkisi:** Pazar, Ansiklopedi ve envanterde aynı adlı bambaşka iki eşya karıştırılabilir.

### `[SAV-10]` DÜŞÜK — Kırık Resmî Birim Testi (`test/birim/arena_liste_esit.mjs`, RC=1)
- **Kaynak SHA:** `838032c7` · **Kanıt Türü:** `kaynak_incelemesi` + test yürütmesi
- **Ham Ölçüm:** `node --experimental-default-type=module test/birim/arena_liste_esit.mjs oyun-son` → `SyntaxError: The requested module '../../oyun-son/shared/pvp.js' does not provide an export named 'FARM'` (`RC=1`). Ayrıca `referans.mjs` ölü `shared/pvpcalc.js`, eksik `fonts/OFL.txt` ve `SERIES_ACIK=false` altındaki eksik `video/bolum-*.mp4` bildirdi.
- **Çözüm Önerisi:** Kaldırılmış `FARM`/`farmFocus`/`farmActive` test dosyasını güncel kuralla hizalamak veya arşivlemek.

### `[SAV-11]` ORTA — PvE Sefer, Çetin/Yaman, Boss Evreleri, Kül Kulesi, Avcı Seferi ve Nöbet Denge Bulguları
- **Kaynak SHA:** `838032c7` · **Kanıt Türü:** `gercek_simulasyon` (`02d_pve_boss_grup_denetimi.mjs` & `02d_mevcut_pve_teshis.sh`)
- **Ham Ölçüm:**
  1. **100×3 Aşama T0 (Normal):** Bölge ortalamaları Zone 1 `%99,5`, Zone 2 `%99,5`, Zone 3 `%97,0`, Zone 4 `%98,8`. Ancak 4 aşamada tekil uzmanlık %0’a düşüyor (`2-5` `otaci %0`, `3-13` `alaz %0`, `3-17` `agu %0`, `4-7` `boran %0`).
  2. **Çetin (T1) & Yaman (T2) `soloWaves` (Lv65):** Çetin `2-5`'te ort. `%62,5` (`agu %0`, `bozan %0`, `nisanci %50`, `alaz %50`); Yaman `2-5` `%68,8` (`alaz %0`, `boran %0`, `agu %50`), `2-25` `%81,3` (`otaci %0`, `bozan %50`), `1-5` `%81,3` (`alaz %0`, `agu %50`).
  3. **Boss Evreleri (23 boss):** `erlik` (1/1), `bozdag` (2/2), ve Zone 2–4 tüm 20 sefer bossu (`werewolf`..`red_dragon` 1/1) gerçek `t.phases` olayını savaşta tetikledi; Zone 1 başlangıç bossu `devsolucan` (`0/1`) evre eşiğine inemeden 1–2 vuruşta düştü. Etkinlik bossları `lavyurek` ve `karaduman` `event: true` kapsamındadır.
  4. **Kül Kulesi (`kule.js`, Lv65 q=0,85):** Kat 1–50 neredeyse `%100`; Kat 70'te `otaci %0`, `agu/nisanci/bozan %50`; Kat 80'de `agu/otaci/bozan/alaz %0`; Kat 90 (`ccRes=0,90`) yalnız `sur 0,75`, `boran 0,75`, `alaz 1,0`; Kat 100 (`ccRes=0,95`) `alaz 1,0`, `boran 0,75`, `yaran 0,25`, kalan 5 uzmanlık **`%0`**; Kat 110 yalnızca `boran %25`; Kat 120 **8/8 uzmanlık `%0`**. (Kat 100+ derin duvar niteliğinde ve sınıfa aşırı duyarlı.)
  5. **Avcı Seferi (`avci.js`):** Standart rota vs Derin rota (`route[2]=1`, `pen=0.55`): Lv25 `%81,3` (`9,56` dalga) → `%25,0` (`8,31`), Lv40 `%62,5` → `%37,5`, Lv55 `%50,0` → `%18,8`, Lv65 `%68,8` (`9,13`) → `%31,3` (`8,50`).
  6. **Dünya Baskını `baskinOfke`:** L50 (`ofke: null`, `maxHit 355`), L55 (`e:36, s:0,0333, h:0,3`, `cap:1668`, `maxHit:373`), L65 (`e:36, s:0,1, h:0,3`, `cap:1943`, `maxHit:511`) — tüm vuruşlar `%30 maxHp` sınırına sadık; katkı sistemi `kozp` (`5/4/6`) ve `kozr` (`579/1004/115`) döndü.
  7. **Hisar Kuşatması PvE (`hisar_teshis.mjs`):** Düşük eşyada (`q0.3`) zafer oranları çöküyor: Sv50 `sur/bozan %0`, `otaci %5`, `alaz %25`; Sv65 `sur %0`, `bozan/alaz %10`, `otaci %15` (`q0.8` Sv65: `sur %75`, `otaci %60`, `alaz %55`, `bozan %40`).
  8. **Kristal Nöbeti (`nobet_solo` & `nobet_coop`):** Solo `96` hücrede `85/96` `±10pp` içinde, **`11` hücre `>10pp`** (ör. `L60 q0.3 otaci/bozan wave: %20 vs %53,33 [-33,33pp]`, `L46 q0.3 sur/yaran boss: %0 vs %26,67 [-26,67pp]`, `L50 q0.3 alaz/boran wave: %53,33 vs %26,67 [+26,67pp]`), `13` hücre %0, `32` hücre %100 doygun. Coop `10/12` `±10pp` içinde (`L50 q0.3 wave +20pp`, `L65 q0.3 boss -13,33pp`).

---

## 4. Katkı Çatışması ve Yeniden Doğrulama Sınırı
- `test/denge/{kabul.py,kabul_altyapi.mjs,KS1_KABUL_TANIMI.json}` ve `tools/denge/{r29_secici.mjs,meydan_kalibre.mjs}` dosyaları **Neon'un geçmiş geliştirme katkısı içerdiğinden [`KATKI_CATISMASI`]** statüsündedir (`kanit/katki_catisma_matrisi.json`). Ham sonuçlar ve T3 parite kontrolleri bu raporda kaydedilmiş olsa da bağımsız nihai P8 onayı ayrı doğrulayıcıya (Opus / GPT 6.2) bırakılır.
- **P9-D Gizli Holdout:** Açılmamıştır; yukarıdaki `02c` yeni ölçümleri tamamen açık `[310M–340M]` geliştirici tohumlarıdır.
