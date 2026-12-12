# KORANT ONLINE V51 — EKONOMİ VE İLERLEME ÖN DENETİM RAPORU (`02`)

**Ön Denetim Statüsü:** `independent_acceptance: false`, `p8_ready: false` (Bu belge nihai P8 kabulü değildir; mekanik/ekonomi bağımsız ön denetiminin 2. bölüm raporudur.)  
**Sabitlenen Ürün SHA'sı (`team-b/batu-devam`):** `838032c7fb0c1309d8942c4b77d17b9a8b303c00`  
**Koordinasyon SHA'sı (`team-b/integration`):** `94d3f0b0f85f52ce0e389636d7583805973d94e`  
**Rapor Dalı:** `team-b/neon-mekanik-on-denetim`  
**R28 Kuralı:** R28 ham ölçümü (`55,008929 > 55`) ve kullanıcının `0,009` istisnası aynen korunmuştur; yeni R28 kalibrasyonu başlatılmamıştır.

---

## 1. Kapsam ve Kanıt Özeti

Bu rapor; XP/enerji eğrisi, 4 abonelik kademesi (`Normal/Bronz/Gümüş/Platin`), Keşif + Hızlı Av, bütün para/kaynak akışları, NPC/Pazar/Karaborsa/Maden arbitrajı, Örs Markov + 25.000 Monte Carlo kuyruk dağılımları, [`guard.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/guard.js) fiyat sınırları, günlük görev/Çark/Koleksiyon/Çevrimiçi ödül döngüleri, `H1 16×64` / `N64` arşivi, `H2 K1–K4` / `b2_h1_equal` kıstası ve `12` profil (`65/180/365` gün) + `16` Normal rota `b2_h1_ledger` koşumlarını kapsar.

| Kanıt Dosyası | Yöntem / Koşul | RC | Katkı Durumu | Temel Çıktı |
| :--- | :--- | :---: | :---: | :--- |
| [03a_kaynak_gider_arbitraj.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03a_kaynak_gider_arbitraj.json) | `gercek_simulasyon` | `0` | `YOK` | `0` NPC sonsuz kâr döngüsü, Kağıt zırh slot sapması (`+3.166` brüt) `botBuyCeil` ile engelli, Maden Lv10, Karaborsa arbitrajı |
| [03b_ors_markov.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03b_ors_markov.json) | `gercek_simulasyon` (`25k` MC) | `0` | `YOK` | T7 Rare `+7`/`+9`, T5/T7 Unique `+10` tam Markov ve MC p50/p95/p99 kuyrukları |
| [03b_guard_pazar_tavan_838032c7.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03b_guard_pazar_tavan_838032c7.json) | `gercek_simulasyon` | `0` | `YOK` | `guard.js` `+10` `priceBounds.max`, kendi `fairValue` değerinin altında kalıyor (`3M < 4,71M`; `20M < 30,14M`) |
| [03c_xp_enerji_kesif.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03c_xp_enerji_kesif.json) | `gercek_simulasyon` | `0` | `YOK` / `+120` `KATKI_CATISMASI` | `totalXpTo65=6.876.043`, `Bronz %13`, `+120` taşma, `10` görev vs `7/10` ve `10/10`, Çark birikmez, Koleksiyon `698/149`, kapalı işleyiciler |
| [xp_policy_hizli_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/xp_policy_hizli_838032c7.txt) & [xp_policy_cap70_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/xp_policy_cap70_838032c7.txt) | `gercek_simulasyon` | `0` | `YOK` | `POLICY_CAP=100` `29-30 / 26-27 / 23-24 / 20-21` gün (~10-12 gün erken); `POLICY_CAP=70` `otaci 42/33`, `alaz/yaran 30` |
| [03c_kesif_pay_ozet_838032c7.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03c_kesif_pay_ozet_838032c7.json) | `gercek_simulasyon` (`4` rota) | `0` | `YOK` | `aktif` F2P Lv64'te kalıyor; `k15` (`252 XP/sa`) `k4`'e (`158,25`) göre `1,59x` avantajlı |
| [b2_ekonomi_koruma_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/b2_ekonomi_koruma_838032c7.txt), [katki_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/katki_838032c7.txt), [arti_tavani_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/arti_tavani_838032c7.txt), [cevrimici_odul_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/log/cevrimici_odul_838032c7.txt) | `gercek_simulasyon` (mevcut birim testleri) | `0` | `katki`/`arti_tavani`/`cevrimici` `KATKI_CATISMASI` kontrolüne tabi | `4/4 OK`, `36/0`, `5/5 OK`, `6/6 OK` |
| [03d_h1_n64_ve_k1k4_dogrulama.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_h1_n64_ve_k1k4_dogrulama.json) | `kaynak_incelemesi` | `0` | `YOK` | `b6/h1_n64` `23/23` SHA eşleşti (`kapi1 mean=0,300359`); `d1_s1_3` -> `838032c7` arası `36` dosya değişmiş; eski H1 betikleri kaymış |
| [03d_b2_h1_equal_838032c7.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_b2_h1_equal_838032c7.json) | `gercek_simulasyon` (`1536` satır) | `0` | `b2_h1_population.mjs` `YOK` | `K1=1,0000` (sabit `payUnits`); `K2` Lv50'de `1,3494` (`50/standard4=1,4942`) |
| [03d_defter_12p_16r_838032c7.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_defter_12p_16r_838032c7.json) | `gercek_simulasyon` (`28` iş, `developer_fixture_only`) | `0` | **`KATKI_CATISMASI`** (`b2_h1_ledger*` Neon `62e29ce4ff`) | `complete: true`, `gate3: true`, `zero_received: 0`, `normal_route 16/16`; `monthly: 0`; düşük profillerde ağır RNG/Akın bağımlılığı |

---

## 2. Temel Ekonomi ve İlerleme Ölçüm Tabloları

### 2.1. Dört XP Kademesi, Enerji Politikası ve Keşif Rotaları

* `totalXpTo65`: `6.876.043` (`xpCurveId: "p35-r23"`)  
* Premium bonusları: XP `[%0, %13, %27, %47]`, Akçe `[%0, %10, %20, %30]`, Drop `[%0, %5, %10, %20]` (`Bronz = 500 Yakut`, `Gümüş = ₺149`, `Platin = ₺299` yalnız nakit).

| Koşul / Rota | Normal (gün) | Bronz (gün) | Gümüş (gün) | Platin (gün) | Kaynak / Not |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Kontrat Hedefi** | `40 ±1` | `36 ±1` | `32 ±1` | `28 ±1` | Bağlayıcı XP sözleşmesi |
| **Tarihsel `b6/h1_n64` (`256` iz/kademe)** | `39,28125` | `36,78906` | `31,625` | `27,60938` | `03d_h1_n64_ve_k1k4_dogrulama.json` |
| **Gerçek `POLICY_CAP=100` (`ENERGY.dailyBattleCap=100`)** | `29–30` | `26–27` | `23–24` | `20–21` | `sur 30/27/24/20`, `otaci 30/27/24/21`, `alaz 29/27/23/20`, `yaran 29/26/23/20` |
| **Sentetik `POLICY_CAP=70` (`sur`)** | `41` | `37` | `32` | `28` | `fights: 2895 / 2611 / 2255 / 1970`, `endAkce: 4,42M / 3,34M / 3,59M / 3,00M` |
| **Sentetik `POLICY_CAP=70` (`otaci`)** | **`42`** | `37` | **`33`** | `28` | `42` ve `33`, `±1` bandı dışında |
| **Sentetik `POLICY_CAP=70` (`alaz` / `yaran`)** | `41` / `39` | `36` / `37` | **`30`** / **`30`** | `27` / `27` | Gümüş `30`, `-2` gün sapma |
| **Keşif `aktif` (`40g`, `POLICY_CAP=70`, Sancak)** | `null` (`Lv64`) | — | — | `28` (`sur`), `27` (`alaz`) | F2P Lv64 (`cxp 6,79M–6,84M < 6,88M`) |
| **Keşif `k15x4` (`1sa/g`, `POLICY_CAP=70`)** | `null` (`Lv64`) | — | — | `28` (`sur`), `27` (`alaz`) | F2P `kcxp 8.705–9.297` (`%0,13`), `kakce 83.720–84.490` |
| **Keşif `k4x4` (`16sa/g`, `POLICY_CAP=70`)** | `40` (`sur`), `39` (`alaz`) | — | — | `28` (`sur`), `27` (`alaz`) | `kcxp 85.976–119.972`, `kakce 824k–1,19M` |
| **Keşif `k15x16` (`4sa/g`, `POLICY_CAP=70`)** | `40` (`sur`/`alaz`) | — | — | `27` (`sur`/`alaz`) | `kcxp 34.568–48.092`, `kakce 336,7k–464,9k` |

### 2.2. Örs Markov + Monte Carlo ve [`guard.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/guard.js) Pazar Tavanları

* `UP_CHANCE = [1, 1, 1, 0.9, 0.85, 0.6, 0.45, 0.35, 0.25, 0.15]`, `UP_STONES = [1, 1, 1, 1, 1, 2, 3, 5, 8, 12]`, `SAFE_PLUS = 5`, `EMBER_MULT = 1.2`, `FOG_UP = { rel: 0.05, cap: 0.03 }`.

| Eşya / Hedef | Politika | Beklenen Deneme | Akçe (Harç+Taş) | Harcanan Taş / Mühür / Köz | Düşme | MC p50 / p95 / p99 (Akçe) | `guard` `fairValue` / `priceBounds` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **T7 Rare Zırh `+7` (Nötr / Kragmir `%20`)** | `dry` | — | `208.232,9` / `169.524,1` | `14.689,3` taş maliyeti | — | — | `fair 100.924` (`50.462–302.772`) |
| **T7 Rare Zırh `+9`** | `dry` | `57,28` | `1.885.188,6` | `187,29` taş / `0` / `0` | `20,73` | p50 `1,36M` / p95 `5,31M` / p99 `8,10M` (`4,29x`) | `fair 905.616` (`452.808–2.716.848`) |
| **T7 Rare Zırh `+9`** | `charm_only` / `charm_and_ember` | `15,03` / `12,96` | `519.457,4` / `435.681,7` | Mühür `9,08` / `7,57`; Köz `0` / `12,96` | `0,0` | p99 `1,29M` (`2,49x`) / — | — |
| **T7 Rare `+10` (`a:warrior:7:helm` / `w:sword:7`)** | `guard` analizi | — | `upCost 4.710.355` | — | — | — | `fair 4.710.835 > max 3.000.000` (`min 2.355.418`) |
| **T5 Unique `+10`** | `dry` / `charm_and_ember` | `269,66` / `18,51` | `23.360.824,6` / `2.041.369,5` | `1.030,58` / `117,57` taş; `13,12` mühür | `113,56` / `0` | — | — |
| **T6 Unique `+10` (`u:fplate_w_helm`)** | `guard` analizi | — | `upCost 26.739.003` | — | — | — | `fair 26.755.803 > max 20.000.000` (`min 13.377.902`) |
| **T7 Unique `+10` (`u:chitin_w_helm`)** | `dry` | `269,66` | **`30.117.182,2`** | `1.030,58` Usta Taş (`92.752,5` toz) | `113,56` | p50 `21,09M` / p95 `88,82M` / p99 **`133,22M`** (`4,42x`, max `1.068` düşme) | `fair 30.136.382 > max 20.000.000` (`min 15.068.191`) |
| **T7 Unique `+10` (`u:chitin_w_helm`)** | `charm_only` | — | `3.114.716,2` | `15,75` mühür | `0,0` | p99 `8,46M` | `max 20.000.000` |
| **T7 Unique `+10` (`u:chitin_w_helm`)** | `charm_and_ember` | `18,51` | `2.604.254,6` | `13,12` mühür, `18,51` köz, `117,57` taş | `0,0` | p99 `6,92M` (`2,66x`) | `max 20.000.000` |

### 2.3. Birleştirilmiş 12 Profil (`65/180/365`g) ve 16 Normal Rota Ekonomi Defteri (`KATKI_CATISMASI` — `developer_fixture_only`)

> **Önemli Şerh:** [`b2_ekonomi.py`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/pve/b2_ekonomi.py), [`b2_h1_ledger.mjs`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/pve/b2_h1_ledger.mjs), [`b2_h1_ledger_run.py`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/pve/b2_h1_ledger_run.py) ve [`b2_h1_ledger_ozet.py`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/pve/b2_h1_ledger_ozet.py) dosyaları Neon (`62e29ce4ff`) katkısı olduğu için bu tablodaki veriler **`KATKI_CATISMASI`** işaretlidir. Açık sentetik tohumlar (`991300001` ve `1431000001..1461000001`) kullanılmıştır; P9-D gizli holdout girdilerine erişilmemiştir (`humans.json` `developer_fixture_only`).

| Profil | 65g İlk `+7/+8/+9/+10` | 65g Harcama (Köz / Akçe / Mühür / Düşme) | 65g Bakiye (Köz / Akçe) | 180g Bakiye (Köz / Akçe) | 365g Bakiye (Köz / Akçe / UstaTaş / Mühür) | 365g Toplam Köz Kaynakları (`pers / raid / mon / akin / depth / nobet / drop`) |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `low-0` | `41 / — / — / —` | `16` / `769k` / `2` / `10` | `1` / `4,10M` | `0` / `6,80M` | `16` / `12,56M` / `685` / `0` (d315 `+10`) | `2 / 0 / 0 / 115 / 0 / 0 / 2` |
| `low-1` | `39 / 40 / — / —` | `20` / `895k` / `2` / `12` | `1` / `5,75M` | `28` / `12,31M` | `93` / `24,91M` / `678` / `0` (d107 `+10`) | `2 / 0 / 0 / 116 / 0 / 0 / 10` |
| `low-2` | `33 / 40 / — / —` | `15` / `1,06M` / `2` / `15` | `1` / `4,31M` | `0` / `7,51M` | `16` / `14,23M` / `444` / `0` (d315 `+10`) | `2 / 0 / 0 / 114 / 0 / 0 / 1` |
| `low-3` | `29 / 30 / 31 / —` | `23` / `1,11M` / `2` / `16` | `0` / `5,11M` | `0` / `9,94M` | `17` / `19,27M` / `520` / `0` (d314 `+10`) | `2 / 0 / 0 / 118 / 0 / 0 / 11` |
| `middle-0` | `41 / 43 / 56 / 65` | `25` / `1,26M` / `4` / `10` | `13` / `3,54M` | `112` / `8,57M` | `273` / `16,87M` / `796` / `28` | `2 / 104 / 0 / 115 / 1 / 60 / 16` |
| `middle-1` | `39 / 40 / 41 / —` | `25` / `1,18M` / `5` / `12` | `20` / `5,52M` | `45` / `9,11M` | `71` / `14,76M` / `928` / `2` (d352 `+10`) | `2 / 109 / 0 / 116 / 9 / 72 / 25` |
| `middle-2` | `34 / 36 / 41 / —` | `31` / `1,41M` / `7` / `14` | `16` / `4,07M` | `31` / `6,53M` | `146` / `13,89M` / `887` / `10` (d257 `+10`) | `2 / 114 / 0 / 117 / 9 / 72 / 18` |
| `middle-3` | `30 / 36 / 41 / —` | `32` / `1,47M` / `6` / `16` | `19` / `4,93M` | `43` / `9,20M` | `73` / `15,55M` / `863` / `2` (d352 `+10`) | `2 / 104 / 0 / 118 / 3 / 75 / 28` |
| `high-0` | `41 / 43 / 56 / 65` | `25` / `1,26M` / `4` / `10` | `58` / `3,61M` | `237` / `8,77M` | `533` / `17,28M` / `848` / `28` | `2 / 364 / 0 / 115 / 1 / 60 / 16` |
| `high-1` | `39 / 40 / 41 / —` | `25` / `1,18M` / `5` / `12` | `65` / `5,59M` | `165` / `9,30M` | `326` / `15,17M` / `979` / `2` (d352 `+10`) | `2 / 364 / 0 / 116 / 9 / 72 / 25` |
| `high-2` | `34 / 36 / 41 / —` | `31` / `1,41M` / `7` / `14` | `61` / `4,15M` | `151` / `6,72M` | `396` / `14,29M` / `937` / `10` (d257 `+10`) | `2 / 364 / 0 / 117 / 9 / 72 / 18` |
| `high-3` | `30 / 36 / 41 / —` | `32` / `1,47M` / `6` / `16` | `64` / `5,00M` | `168` / `9,40M` | `333` / `15,96M` / `915` / `2` (d352 `+10`) | `2 / 364 / 0 / 118 / 3 / 75 / 28` |

* **`16` Normal Rota Özeti (`normal_route`, 65 gün):** `observed: 16`, `received_one_any: 16`, `received_one_from_akin_alone: 16`, `received_one_from_akin_before_any_ember_spend: 16`, `held_one_at_day_65: 8`, `gate3: true`. `14/16` rota ilk közü `drops` üzerinden 1–16. günlerde (`1-1`..`4-20`, Lv`6–48`), `2/16` (`1447000001`, `1453000001`) ise ilk kez 18. günde `akin` (`Lv 50–51`, `score 560`) üzerinden aldı; 65g toplam harcanabilir köz `16–25`.

---

## 3. Tespit Edilen Ekonomi ve İlerleme Bulguları (`EKO-01` .. `EKO-09`)

### `EKO-01` — Gerçek Günlük Enerji Tavanı (`POLICY_CAP=100`) Altında `Lv65` Varışı Kontrattan `10–12` Gün Erken; `POLICY_CAP=70` Altında Dahi Otacı/Alaz/Yaran `±1` Dışı Kalıyor
* **Önem:** `YÜKSEK` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`pay.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/pay.js), [`game.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/game.js), [`03c_xp_enerji_ve_kesif_hizliav.mjs`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/betikler/03c_xp_enerji_ve_kesif_hizliav.mjs)
* **Gerçek Formül:** `totalXpTo65=6.876.043` (`p35-r23`), Premium XP `%[0, 13, 27, 47]`, günlük gerçek `ENERGY.dailyBattleCap=100` (oyun içi doğal tavan).
* **Test Koşulu ve Ham Ölçüm:**
  * `POLICY_CAP=100`: `sur 30/27/24/20`, `otaci 30/27/24/21`, `alaz 29/27/23/20`, `yaran 29/26/23/20`.
  * `POLICY_CAP=70` (`DAYS=45`): `sur 41/37/32/28`, `otaci 42/37/33/28`, `alaz 41/36/30/27`, `yaran 39/37/30/27`.
* **Beklenen vs Gerçekleşen:** Beklenen `40/36/32/28 ±1`; gerçek günlük savaş kapasitesiyle oynayan tüm kademeler hedefi `~10–12` gün erken aşmaktadır. `POLICY_CAP=70` kısıtında bile `otaci` (`42`, `33`) ve `alaz`/`yaran` (`30`) `±1` dışında kalmaktadır (`Bronz %13` ise `POLICY_CAP=70` tutturulmasında `37/36` olarak ±1 içinde).
* **Oyuncuya Etkisi:** Gerçek günlük savaş hakkını (`100`) kullanan oyuncular içerik sonuna planlanandan ~2 hafta önce ulaşır; F2P vs Platin makası ise Keşif yapılmadığında F2P için 40. günde Lv64'te kalma (`aktif` rota) riskiyle tersine döner.
* **Çözüm Önerisi:** XP politikası testlerinin yapay `POLICY_CAP=70` yerine gerçek `ENERGY.dailyBattleCap=100` + Keşif kombinasyonuyla kalibre edilmesi veya günlük enerji/XP tablosunun gerçek oyun akışıyla hizalanması gerekir.

### `EKO-02` — Seviye Atlamada Mevcut Enerjiye Üst Sınırsız `+120` Eklemesi ve Erken Enerji Stoklanması (`KATKI_CATISMASI`)
* **Önem:** `ORTA` | **Katkı Çatışması:** `KATKI_CATISMASI` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`metaops.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/metaops.js), [`hero.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/hero.js), [`03c_xp_enerji_kesif.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03c_xp_enerji_kesif.json)
* **Gerçek Formül:** Her seviye atlamada tavan (`120`) uygulanmadan mevcut enerjiye düz `+120` eklenir (`addEnergy`).
* **Test Koşulu ve Ham Ölçüm:** `20 -> 140`, `120 -> 240`, `200 -> 320`, tek hamlede 2 seviye atlamada `120 -> 360`; `kesif_pay_k15x4` Platin 3–4. günlerde biriken enerji `2.963–2.977` düzeyine ulaşıyor.
* **Beklenen vs Gerçekleşen:** Kural sözleşmesiyle uyumlu ("mevcut enerjiye +120"); ancak tavan aşımı saatlik yenilenmeyi durdurduğu için ilk gün hızlandırmasından sonra enerji havuzu 2 haftada eriyor.
* **Oyuncuya Etkisi:** İlk 3–4 günde devasa enerji patlaması (Lv`1 -> Lv37`) ve erken seviye tavanına yığılma yaratır.
* **Çözüm Önerisi:** Sözleşme gereği korunmalı ancak ayrı bağımsız doğrulayıcı tarafından P8 kapısı öncesi onaylanmalıdır (`KATKI_CATISMASI`).

### `EKO-03` — Keşif Kısa Süre Çarpanı (`k15 = 1,59x` XP / `1,60x` Akçe/sa) ve Premium `2x` Çarpanı Sürekli Mikro-Yönetimi Ödüllendiriyor
* **Önem:** `ORTA` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`kesif.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/kesif.js), [`03c_kesif_pay_ozet_838032c7.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03c_kesif_pay_ozet_838032c7.json)
* **Gerçek Formül:** `share: 0.25`, `xpShare: 0.02`, ağırlıklar `w: { k15: 1.6, k1: 1.3, k4: 1.0, k8: 0.8, k24: 0.6 }`, `premMult: 2`.
* **Test Koşulu ve Ham Ölçüm:** F2P saatlik getiri `k15 = 252 XP / 2.480 Akçe/sa`, Premium `508 XP / 4.964 Akçe/sa`; `k4` (`1,0`) `158,25 XP / 1.550,75 Akçe/sa`. 40 günlük `kesif_pay` koşumunda `aktif` ve `k15x4` (`1sa/g`) F2P oyuncuları `Lv64`'te kalırken (`first65: null`), `k15x16` (`4sa/g`) `40.` günde Lv65'e ve `336,7k–341,3k` `kakce` gelirine ulaşıyor.
* **Beklenen vs Gerçekleşen:** Kısa keşif avantajı kasıtlı tasarımla mevcut; ancak `k4` (`16sa/g` tam dolum `824k–845k kakce`) yerine `15` dakikalık döngü (`%59–%60` yüksek verim) ile `premMult: 2` birleşimi Platin kullanıcıya saat başına `3,2x` verim farkı veriyor.
* **Oyuncuya Etkisi:** Günde 16 kez `15dk` alarm kuran veya otomasyon kullanan oyuncular (`k15x16`) hem Lv65 kapısını geçiyor hem ciddi Akçe avantajı elde ediyor.
* **Çözüm Önerisi:** `k15` (`1.6`) ve `k24` (`0.6`) arasındaki `2,67x` verim makası anti-bot/ergonomi açısından izlenmeli.

### `EKO-04` — Örs `+10` Kurumsal Kuyruk Maliyeti (`30,12M` / p99 `133,22M`) Karşısında [`guard.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/guard.js) Pazar Tavanları `fairValue`'nun Altında Kalıyor (`20M` / `3M`)
* **Önem:** `YÜKSEK` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`items.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/items.js), [`guard.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/guard.js), [`03b_ors_markov.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03b_ors_markov.json), [`03b_guard_pazar_tavan_838032c7.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03b_guard_pazar_tavan_838032c7.json)
* **Gerçek Formül:** `guard.priceBounds`, hesapladığı `fairValue`'yu nadir (`grade=0`) eşyada `3.000.000`, benzersiz (`grade=2`) eşyada `20.000.000` Pazar tavanıyla kırpar.
* **Test Koşulu ve Ham Ölçüm:**
  * `u:chitin_w_helm` (`T7 Unique +10`): Markov `dry` = `30.117.182,2` Akçe (MC p95 `88,82M`, p99 `133,22M`, `1.030,58` Usta Taş / `92.752,5` toz, `113,56` düşme); `charm_and_ember` = `2.604.254,6` Akçe (`13,12` mühür, `18,51` köz, MC p99 `6,92M`). [`guard.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/guard.js) çıktı değerleri: `fairValue = 30.136.382`, `priceBounds = { min: 15.068.191, max: 20.000.000 }` (`fairExceedsMax: true`).
  * `u:fplate_w_helm` (`T6 Unique +10`): `fairValue = 26.755.803 > max 20.000.000`.
  * `a:warrior:7:helm` & `w:sword:7` (`T7 Rare +10`): `fairValue = 4.710.835 > max 3.000.000` (`%36,3` zorunlu iskonto).
  * `u:beykemeri` (`kind: 'jewel'`, `maxPlus: 2`): `+0..+2` için `fairValue 14.400..27.600` (`max 72k..138k`), yasadışı `+5` için `null` döner.
* **Beklenen vs Gerçekleşen:** Pazar fiyat bandı bir eşyanın sistemin kendisinin hesapladığı `fairValue` değerini listeleyebilmesine izin vermelidir; mevcut tavan `T6/T7 Unique +10` ve `T7 Rare +10` eşyalarının yasal maliyetinin altında satılmasını zorunlu kılar. Ayrıca T7 Rare `+9`'da `guard.upgradeCost` (`905.136`) ile tam Markov düşme+taşcraft toplamı (`1.885.188,6`) arasında da ~2 kat ayrışma vardır.
* **Oyuncuya Etkisi:** `+10` basılmış nadir ve benzersiz eşyalar Pazar'a konulamaz veya maliyetinin altında elden çıkarılır; piyasada `+10` ticareti kilitlenir.
* **Çözüm Önerisi:** Pazar nadirlik tavanlarını (`3M` / `20M`) `fairValue` ve korumalı basım ekonomisine uyumlu biçimde güncellemek.

### `EKO-05` — Kağıt Zırh Slot Alış Fiyatı Ölçeklemesi ile Sabit `refPrice=9600` Çelişkisi
* **Önem:** `ORTA` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`items.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/items.js), [`bots.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/bots.js), [`03a_kaynak_gider_arbitraj.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03a_kaynak_gider_arbitraj.json)
* **Gerçek Formül:** Kağıt zırh (`PAPER`) NPC alış fiyatı slot çarpanıyla değişirken tüm parçalar ortak `refPrice = 9.600` paylaşır.
* **Test Koşulu ve Ham Ölçüm:** `npcBuySellInfiniteLoopProfitsCount: 0`, `baseSellGtRefCount: 0`. `linen_hp_gloves` / `boots` alış `6.050` -> vergi sonrası Pazar neti `9.216` (`+3.166` brüt marj), `helm` `7.260` (`+1.956`), `chest` `12.095` (`-2.879` zarar). `botBuyCeil` botların bunu suistimal etmesini engeller.
* **Beklenen vs Gerçekleşen:** NPC/bot sonsuz kâr döngüsü yoktur; ancak eldiven/çizme ile göğüslük arasında Pazar referans değerlemesi asimetriktir.
* **Oyuncuya Etkisi:** Kağıt göğüslük alış fiyatının bile altında `refPrice` aldığı için Pazar'da satılamaz hale gelebilir; eldiven/çizme yapay yüksek banda sahiptir.
* **Çözüm Önerisi:** Kağıt zırh `refPrice` hesabını da slot katsayısıyla ölçeklendirmek.

### `EKO-06` — `Gümüş/Platin` Nakit Duvarı, Yakut Shop vs Karaborsa Arbitrajı ve Maden `Kragmir` Üstünlüğü
* **Önem:** `ORTA` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`pay.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/pay.js), [`karaborsa.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/karaborsa.js), [`storePrices.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/config/storePrices.js), [`03a_kaynak_gider_arbitraj.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03a_kaynak_gider_arbitraj.json)
* **Gerçek Formül ve Ham Ölçüm:**
  * `Bronz` `500 Yakut` (oyun içi Yakutla erişilebilir; 40g `kesif_pay` F2P birikimi `1.150–1.315 Yakut`), ancak `Gümüş` (`₺149`) ve `Platin` (`₺299`) yalnız gerçek parayla açılır (`yakut100 ₺49` .. `yakut7500 ₺2.499`, `kart30 ₺149`, `starter ₺49`).
  * Yakut Dükkanı `seal = 50Y`, `stone2 = 60Y` satarken Karaborsa `i:7` (`2 seal = 70Y -> 35Y/seal`, `%30` ucuz) ve `i:8` (`300 toz = 50Y`) sunar.
  * Maden Lv10 (`24sa`): `Kragmir` F2P `330/sa` (`23.760/24sa`), `Sancak` F2P `300/sa` (`21.600`), `Kragmir` Platin `379,5/sa` (`27.324`). `40` günde Lv10 maden yükseltme maliyeti `185.250` Akçe olup `1->3 Akçe` takasıyla `718.821–725.409` Akçe brüt (`+533k–540k` net) üretir (`60->stone0`, `200->stone1`).
* **Oyuncuya Etkisi:** Ücretsiz oyuncu `Bronz`'u karşılayabilir ve `Kragmir`/Karaborsa üzerinden verimlilik kazanır; ancak `Platin`'in Keşif `2x` + `%47` XP + `%30` Akçe + günlük `3` Hızlı Av bileşimi yalnız TL harcayanlara açık kalır.
* **Çözüm Önerisi:** Karaborsa `i:7` ve Yakut Dükkanı mühür fiyatlandırması kasıtlı rotasyon değilse hizalanmalı; `Gümüş/Platin` için yüksek Yakut/sezon bileti köprüsü değerlendirilmelidir.

### `EKO-07` — Günlük `10` Görev / `7/10` Toplu Ödül / `10/10` Başarım, Birikmeyen Çark, Koleksiyon, Çevrimiçi Ödül ve Kaldırılan İşleyiciler Doğrulandı
* **Önem:** `BİLGİLENDİRME_TASARIM` | **Katkı Çatışması:** `YOK` (birim loglarından `katki`/`arti_tavani`/`cevrimici` `KATKI_CATISMASI` ayrımı korunur) | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`daily.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/daily.js), [`collection.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/collection.js), [`metaops.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/metaops.js), [`03c_xp_enerji_kesif.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03c_xp_enerji_kesif.json)
* **Ham Ölçüm:**
  * Günlük Görev (`10` görev): `QUEST_BONUS_NEED=7`; 7 görevde `{ dailyBonus: 1, dailyAll: 0, avTok: 1 }`, 10/10 tamamlandığında ayrı başarım `{ dailyBonus: 1, dailyAll: 1 }`.
  * Hızlı Av: `probes=5`, `cd=300s` (`hav-cd`), `premFree=3/gün` (birikmez), `HIZLI_AV_JETON.tavan=5`, `hav-nocd` jetonu korur.
  * Kader Çarkı: `WHEEL_FREE.perDay=1`, `bag-full` hakkı yakmaz, 5 atlanan gün sonrası `left=1` (kesinlikle birikmez).
  * Koleksiyon: `698` taban / `149` benzersiz (`15` eşik erişilebilir).
  * Çevrimiçi Ödül: `5` adım, `gapMs=90000` (`not-yet` erken alım kilidi; `cevrimici_odul_838032c7.txt`: `6/6 OK`).
  * Kaldırılanlar: `ad.claim -> ads-off`, `rank.claim -> closed`, `ofc` / `idle` / `mastery -> removed`.
  * Mevcut ekonomi koruma testleri: `b2_ekonomi_koruma` `4/4 OK`, `katki` `36/0`, `arti_tavani` `5/5 OK`.
* **Sonuç:** Sözleşme maddeleriyle tam mekanik tutarlılık doğrulandı.

### `EKO-08` — H1 `16×64`/`N64` Müşterek Paketi Tam SHA Doğrulamalı; Ancak Eski H1 Koşucuları `838032c7`'de Kaymış ve `H2 K2` Lv50'de `1,3494` Açılımını Sürdürüyor
* **Önem:** `YÜKSEK` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon` + `kaynak_incelemesi`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`b2_h1_population.mjs`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/pve/b2_h1_population.mjs), [`03d_h1_n64_ve_k1k4_dogrulama.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_h1_n64_ve_k1k4_dogrulama.json), [`03d_b2_h1_equal_838032c7.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_b2_h1_equal_838032c7.json)
* **Ham Ölçüm:**
  * `b6/h1_n64` (`23/23` SHA eşleşti, `ham.tar.gz.part00..03` dahil, `analiz == dogrulayici`): `kapi1 mean = 0,300359`, `sd = 0,005156`, `ci95 = [0,297612, 0,303106]` (`[0,285, 0,315]` bandında), XP `[39,28125 / 36,7890625 / 31,625 / 27,609375]`.
  * Eski H1 kapı betikleri (`h1_kos.py`, `h1_dogrula.py`, `holdout_on_kontrol.py`, `kabul.py`) `b6/h1_n64`'ten bu yana sürüklenmiştir (`drift`). `d1_s1_3` vs `838032c7` kıstasında `44` ortak girdi özdeş, `36` dosya farklıdır (`mastery.js`/`sandik.js` silindi -> `null`).
  * `d1_s1_3 A2` `K1`: `L30=1,1636`, `L50=1,1605`, `L65=1,1028` (`[1,08, 1,30]` içinde, eski `1,15` üst bandı `false`); `K2=1,1836` (`50/standard4=1,4963`).
  * Güncel `838032c7` canlı `b2_h1_equal` (`1.536` satır, `allValid: true`): eşit savaş sayısında dövüş başı `K1 platToNormalRatio = 1,0000` (`payUnits` kademe bağımsız), `K2 maxToMinRatio` Lv30 `1,0981`, Lv50 **`1,3494`** (`50/standard4 = 1,4942`), Lv65 `1,2180`.
* **Oyuncuya Etkisi:** Ücretli oyuncular eşit savaş sayısında temel ödül oranını (`K1=1,0`) bozmazken, uzmanlık/yapılandırma farkı (`K2`) orta seviyelerde (`Lv50`) `%34,9` ekonomik makas yaratıyor (`50` vs `standard4` farkı `%49,4`). Eski H1 koşucuları ise güncel `838032c7` doğrulamasında doğrudan kullanılamaz.
* **Çözüm Önerisi:** Eski H1 betiklerini `b2_*` + güncel ortak modüllere göre senkronize edip Lv50 uzmanlık (`K2`) yayılımını daraltmak.

### `EKO-09` — 12 Profil / 16 Rota Defterinde Gate 3 Geçerli (`zero_received: 0`); Fakat Düşük Profillerde Köz Tamamen Akın+Drop'a Dayanıyor (`monthly: 0`) ve `b2_h1_ledger*` Neon Katkısı (`KATKI_CATISMASI`)
* **Önem:** `ORTA` | **Katkı Çatışması:** **`KATKI_CATISMASI`** (`b2_ekonomi.py`, `b2_h1_ledger*.{mjs,py}` Neon `62e29ce4ff`) | **Kanıt:** `gercek_simulasyon` (`developer_fixture_only`, açık sentetik tohumlar)
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`b2_h1_ledger_run.py`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/pve/b2_h1_ledger_run.py), [`03d_defter_12p_16r_838032c7.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_defter_12p_16r_838032c7.json), [`03d_defter_manifest_838032c7.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi/03d_defter_manifest_838032c7.json)
* **Ham Ölçüm:**
  * `28/28` iş (`12` profil × `365g` + `16` rota × `65g`) `RC=0` ile tamamlandı (`complete: true`, `gate3: true`, `zero_received: 0`).
  * `normal_route`: `16/16` ilk 65 günde köz aldı ve `0` öncül harcamayla yalnızca `akin` üzerinden 18. günde (`Lv 50–52`, `score 560`) alabilecek durumdadır (`8/16` gün 65'te bakiye ≥1).
  * `sources.monthly = 0` tüm `12` profil × `65/180/365g` satırlarında `0`'dır; `personal` payları `65g = 0,361–0,398` (`0` tam), `180g = 1,122–1,273` (`1` tam), `365g = 2,364–2,665` (`2` tam) olarak neredeyse ihmal edilebilir düzeydedir.
  * `low-*` (`population=40, attendees=0`) hiç `raid_mail`, `nobet`, `depth`, `arena` közü almıyor (`365g` akışının `%88–94`'ü `akin`: `114–118`). Buna karşın `high-*` `365g` sonunda `364` `raid_mail` közüyle `326–533` köz stokluyor (`high-0` vs `low-0`: `33,3x` bakiye farkı).
  * Tek-eşya bazlı defterde bile bireysel Örs varyansı çok yüksektir: `low-1` (`35` köz, `2,15M` Akçe) `107.` günde `+10` olurken `high-1`/`high-3` (`262`/`257` köz, `12,1M–12,2M` Akçe, `133–140` seviye düşüşü) `352.` güne kadar beklemektedir. Ayrıca tek yuva sonrası kalan `365g` Akçesi (`12,56M–24,91M`), tam 8-slot `T7 Unique +10` `dry` (`30,12M`/parça) veya p95/p99 (`88,8M–133,2M`/parça) ihtiyacıyla kıyaslandığında korumalı (`charm+ember`: `2,60M`/parça) basıma zorunlu bağımlılık göstermektedir.
* **Oyuncuya Etkisi:** Yalnız oynayan veya küçük klandaki (`low`) oyuncu `monthly` ve `raid_mail` desteğinden yoksun kaldığı için köz ilerleyişini neredeyse sadece `akin`'dan karşılar; klan/mühür koruması olmadan `+10` denemeleri birkaç haftadan 1 yıla sarkar.
* **Çözüm Önerisi:** Tek-satır harici `8`-slot bütünleşik yükseltme simülasyonu ve katkısız bağımsız doğrulayıcı koşumu ile P9-D holdout denetiminin yürütülmesi gerekir.
