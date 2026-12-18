# A2-06 … A2-09 · salt okunur analiz (ürün adayı `00ccf9f6`, dal `team-b/batu-devam`)

İlk çözümleme `e28ff7a3` üzerinde yapıldı. `git diff --stat e28ff7a3 00ccf9f6 -- oyun-son/shared test/denge` boş: aradaki dört commit (NEON-V3-03, A2-03 testi, A2-07 arşivleyici, EN/sunucu ayrımı) kural ve ölçüt dosyalarına dokunmaz, bu yüzden aşağıdaki sayılar yeni aday için de geçerlidir. Bu belge karar değil, etki/seçenek/öneri kaydıdır.

Kapsam: yalnız öneri. Ekonomi, oyuncu hakları, denge ve resmî eşikler değişmez; yeni resmî koşu yok. Gizli tohum/holdout dosyalarına bakılmadı.
Kaynak bulgular: `origin/team-b/p8-v7-astra2:docs/P8_V7/fa0c9c20…/ASTRA2.md` (A2-06…09), Fable durumu
`origin/team-b/p8-v7-fable:docs/P8_V7/e28ff7a3…/FABLE.md` satır 34–37 (dördü de AÇIK).

---

## A2-06 · R29 kanıtı ile güncel sürüm arasındaki kapsam farkı (yalnız kayıt)

Bu bölüm bilerek seçenek/öneri içermez; R29 sonucunun değişip değişmeyeceği hakkında hüküm yoktur.

**Açık R29 kanıtı:** `docs/B_KOORDINASYON/rev04_r2829/ek2/T3/` (commit `09cd995f`, "R28/R29 T3 sonucu: FAIL (R29 PASS ihlal 0; R28 1 ihlal)").
`manifest.json`: `revision REV04/KS1`, kaynak commit `0705a072` (2026-12-09, "R29: A4 son kontrolleri 9/9 RC=0 (T3 öncesi)"),
`N 200`, `NT 40`, 54 seviye, protokoller `r28, r29`, `mode dev_open`, `dev_open_seeds true`, Node v22.23.5, `LC_ALL=C.UTF-8 TZ=UTC`,
`affix_scheme ni2a/sha256-level-sample-slot/v1`. `0705a072` HEAD'in atasıdır; aradaki 567 commit'in 26'sı `oyun-son/shared` veya `test/denge`'ye dokunur.

**Girdi SHA-256 karşılaştırması** (`manifest.json` `inputs`, 94 yol ↔ HEAD çalışma ağacı):

| Durum | Sayı | Not |
|---|---:|---|
| Aynı | 38 | R29 ölçüt/koşucu dosyalarının hepsi: `test/denge/{KS1_KABUL_TANIMI,R28_HEDEFLERI,R29_META_OLCUTU,R29_META_OLCUTU_v2}.json`, `evidence/fixtures_{alt,default,offense}.json`, `kabul.py`, `kabul_altyapi.mjs`, `r28_actual.mjs`, `r28_ozet.py`, `tools/denge/meydan_kalibre.mjs`, `tools/denge/r29_secici.mjs`; ayrıca 25 shared dosyası (katki, solo, grup, mana, roster …) |
| Farklı | 53 | `battle, calc, hero, items, paths, skills, kitsecici, meydan-denge, bots, rng, state, game, content …` (tam liste: aşağıdaki komut) |
| Eksik | 3 | `shared/mastery.js`, `shared/pvpcalc.js`, `shared/sandik.js` (kaldırıldı) |

Astra "81 ortak yolun 53'ü farklı veya eksik" diyor; burada 94 yol / 53 farklı + 3 eksik. Fark sayım tabanından (Astra `fa0c9c20` ürününü ve
"ortak" yolları saydı; burada manifestin tüm 94 yolu HEAD ile kıyaslandı). Yeniden üretim:
`python3 -c` ile `manifest['inputs']` her yol için `sha256(open(p,'rb').read())` (çıktı: `ek/r29_fark.txt`).

**SHA farkı ≠ savaşa etkili fark.** Savaşla ilgili olanlar ayrı ayrı:

| Öğe | Kanıt commit'i (`0705a072`) | Aday (`e28ff7a3` = `00ccf9f6` kural bakımından) | Kaynak |
|---|---|---|---|
| `ENGINE_V` | 93 | **94** (V7 GK3-03: salt Hız hamlesi düello dışı kiplerde de elenir; "soloPvp değişmez" yorumu) | `oyun-son/shared/battle.js:35`, `dropSpdOnly` |
| `KIT_URUN` / `KIT_SURUMLERI` | 1 / [1,2] | 1 / [1,2] (yalnız eşitlik kıranı `localeCompare` → `kimlikSira`, A2-05) | `shared/kitsecici.js:15-16,28` |
| Meydan tabloları (`MEYDAN_UZMAN`, `MEYDAN_KURULUM`) | — | **bayt-eş** (JSON eşit); `duelMultSpec(v yok)` 8×8×54 hücrede azami fark 0 | `shared/meydan-denge.js`; v91/v92 için eski tablo kapısı eklendi (`meydan-denge-eski.js`) |
| Ustalık (`masteryMods`) | stat çarpanı | **kaldırıldı** (`mastery.js` yok; hp/atk/mag/def/spd/crit çarpanı gitti) | `shared/hero.js` statlar |
| Sol el silahı (K-01) | yalnız Savaşçı `atk` ×0,5 | `OFF_KEYS`: Savaşçı/Rahip `atk,mag,pdmg`, Suikastçı `pdmg` ×0,5 | `shared/hero.js:118-121` |
| K-02 asa/ölü stat/mpRec, `power()` Hız askıda sabit 100 | — | değişti | `shared/items.js`, `hero.js` `power` |
| Rün tahtası (`runes`, Mühürlü Oda) | yok | eklendi (yalnız `runes===1`) | `battle.js` `resolveRunes` |
| Kül Öfkesi `ofke` alanı | yok | eklendi (yalnız Baskın boss) | `battle.js` enrage |
| Yol açıklamaları (`paths.js desc/uses`) | — | metin değişti | `shared/paths.js:14-24` |

Komutlar: `git log --oneline 0705a072..HEAD -- oyun-son/shared test/denge` (26 commit; savaşa dokunanlar `1d2f54d3` K-01/K-02/v94,
`36230107`, `06fb88ad` v91/v92 tablo kapısı, `3746da80`, `0710f069` rün, `83c66c0c` kimlik sırası); `git diff --stat 0705a072 HEAD -- oyun-son/shared test/denge` → 58 dosya, +913/−653.

Kayıt: tarihsel R29 ölçümü N200/NT40, `dev_open` kipindedir; ölçüt ve koşucu dosyaları değişmemiştir, ancak motor (v94), stat hesabı
(ustalık kaldırma, K-01, K-02) ve eşitlik sırası değişmiştir. Bu yüzden tarihsel ölçüm güncel adayın R29 kanıtı olarak kullanılamaz;
resmî ölçüm P9-D/muhafız kapsamındadır (FABLE.md satır 34: "AÇIK / BLOCKED").

---

## A2-07 · Han/Keşif ile erken Sv65

**Etki** (`docs/fable/kanit/v7/f04/han/ozet.json`, `SONUC.md`; açık geliştirici ölçümü, 1.024 koşu, 128 eş, 32 eş/kademe; hedef 40/36/32/28 ±1):

| Hak | Rota | Normal | Bronz | Gümüş | Platin |
|---|---|---|---|---|---|
| 0 | Keşifsiz (H1) | 39,45 | 36,26 | 31,62 | 27,66 |
| 0 | k4x4 | **38,88** | 35,26 | **30,94** | 27,23 |
| 2 (ürün) | Keşifsiz | 39,13 | 35,70 | **30,94** | 27,35 |
| 2 (ürün) | k4x4 | **38,57** | 35,01 | **30,38** | **26,73** |

- Sapma tek yönlü (erken, 1,06–1,62 gün); geç kalan hücre yok. Kaynağı yalnız Han değil, Keşif XP'si: Han'sız bile k4x4 Normal −1,12, Gümüş −1,06.
- Ön kayıt (`f04/ON_KAYIT.md §3`) adım 3'e düştü: N=2, eğri değişmez (`shared/han.js` `DRINKS.exp.perDay = 2`).
- Kısıt: `xpShare 0,02` **kullanıcı kararıyla** korunuyor (`0b6a0457`, 2026-12-11: "Keşif XP versin ama az … k4x4 kademe 2'deki 0,05 günlük aşım kabul"); `shared/kesif.js:18`. Kabul edilen aşım 0,05 gündü; şimdi 1,06–1,62 gün.
- Arşiv açığı (eski mühürlü arşivde 58 satırda `kesif` yok) bu teslimde giderildi: `tools/kabul/han/han_arsivle.py` alanları adla seçer, eksik alanda durur; tam arşiv `docs/fable/kanit/v7/f04/han/kosular_tam.jsonl.gz` (1.024 satır, 0 eksik `kesif`; ortak 12.230 alan değeri eski arşivle eşit). Eski 58 satır ve mühürlü dosyalar değişmedi. `ozet.json` ham dosyalardan üretildiği için tablo bu açıktan etkilenmez.

**Seçenekler**
1. **Hedef tanımını kayda bağlamak:** 40/36/32/28 hedefinin "Keşifsiz etkin oyuncu" (H1 politikası) için olduğu, Keşif+Han tam kullanımında ≤1,6 gün erken varışın kabul edildiği yazılı ürün kararı. Kod/ekonomi değişmez.
2. **Kademeyle orantılı Keşif çarpanı (EK-1):** `KESIF.premMult` kademeye göre (ör. 1,33/1,67/2). Bronz/Gümüş üyelerin mevcut "Premium 2×" hakkını düşürür → oyuncu hakkı değişikliği, ürün kararı + etiket/ni3_denetim V3 güncellemesi gerekir. (Bu görevde yasak; yalnız seçenek olarak.)
3. **Keşif XP'sini Sv65 yakınında azaltmak / XP eğrisi adımı:** `xpShare` 0,02 alt sınırın altına ya da R24 eğrisi; ön kayıt adım 2 tahminde uyan (N,f) bulamadı, ayrıca kullanıcı kararı (0b6a0457) ile çelişir.

**Öneri:** Seçenek 1. Ürün davranışı ve haklar korunur; sapma büyüklüğü sayılarla (yukarıdaki tablo) karar kaydına bağlanır. Arşiv düzeltmesi bu teslimde yapıldı; karar tam veriye dayanabilir.
**Kullanıcı/tasarım kararı gerekenler:** (a) hedefin Keşifsiz oyuncu için tanımlandığının kabulü ve kabul edilen azami erken varış (ör. ≤1,7 gün); (b) 0b6a0457'deki "0,05 gün aşım kabul" kararının 1,06–1,62 güne genişletilip genişletilmeyeceği; (c) EK-1 (kademe çarpanı) istenip istenmediği.

---

## A2-08 · Düşük profil Baskın barajı (defter ön koşulu)

**Etki** (`docs/fable/kanit/v7/f04/defter/`; kaynak `9709beb7`; 12 profil + 16 rota, hepsi rc 0):
- Resmî özet `test/pve/b2_h1_ledger_ozet.py:53-55` (`if scenario=='low': assert not row['source']['raid_mail'] …` ve `barrier` yok) `ozet.err`'de `AssertionError` ile durdu → Ö5 **GEÇMEDİ (ön koşulda)**.
- `defter_ozet_tani.json` (yalnız teşhis; iki satır gevşetilmiş kopya, `ozet_tani.diff`): `complete=true`, `gate3=true`, `normal_route.gate=true`, sıfır Köz alan hücre 0.
- Düşük profilde 365. günde Baskın postası Köz: Normal 0, Bronz 4, Gümüş 0, Platin 18 (180. günde Bronz 0, Platin 4). Düşük Platin'de +10'a ilk varış 107. gün (Normal 315, Bronz 314, Gümüş 315).
- İlk baraj = `raidTarget(40)` × %33 = 80.000 × 40 × 0,33 ≈ 1,056 milyon (`shared/baskin.js:19-21,57`). SONUC.md: oyuncunun haftalık Baskın hasarı R23'e göre kademe 0/1/3 için +%11/+%14/+%28 (en yüksek 915 bin–1,107 milyon); kaynak V7 F03 savaş düzeltmeleri (K-01, K-02, GK3-03), katkı payları ayrıştırılmadı.
- Oyuncu zararı yok; bozulan şey modelin "düşük profil tek başına baraj aşamaz" varsayımı (hiçbir ürün belgesinde kural olarak yok).

**Seçenekler**
1. **Model varsayımını güncellemek (araç değişikliği, ön kayıtla):** `b2_h1_ledger_ozet.py` düşük senaryoda `raid_mail`'e izin verir ama sınırlar (ör. 365 günde ≤ X Köz, Normal ve Gümüş 0 korunur). Ürün değişmez; yeni eşik ön kayıtla, sonuç okunmadan yazılmalı (aksi halde PASS avcılığı).
2. **Ürün kuralı olarak "tek oyuncu baraj aşamaz":** `BASKIN.perPlayer`/`minPop` ayarı → ekonomi/denge değişikliği; bu görevde yasak, ayrıca orta/yüksek profilleri etkiler.
3. **Ayrıştırma ölçümü (geliştirici, resmî değil):** K-01/K-02/GK3-03 katkısını tek tek kapatıp yalnız düşük profil haftalık hasarını ölçmek; karar için bilgi üretir, hüküm vermez.

**Öneri:** Önce 3 (açık geliştirici teşhisi, mevcut ham ile ya da tek profil), sonra 1'i ön kayıtla. Resmî özet aracı değişene kadar Ö5 açık kalır; teşhis kopyası kabul sayılmaz.
**Karar gerekenler:** Düşük katılımlı oyuncunun ilk barajı tek başına aşması (Bronz/Platin'de nadir, 4–18 Köz/yıl) ürün olarak kabul mü? Kabulse araçtaki varsayımın yeni tanımı (ön kayıtlı); değilse Baskın ayarı tasarım kararı (bu kapsamın dışı).

---

## A2-09 · Gümüş/Platin erişimi ve Parçala'sız defter

**Etki**
- `shared/content.js:256-259`: XP bonusu Normal/Bronz/Gümüş/Platin = 0 / 0,13 / 0,27 / 0,47. Gümüş/Platin `yakut: false` (yalnız gerçek para).
- `shared/daily.js:118-121` `premium.buy`: `!PREMIUM[tier].yakut` → `real-money-only`; yalnız Bronz yakutla alınır.
- İstemci: `js/api-temel.js:3` `LOCAL = true`; `js/api.js:230` yerelde ödeme `pay-off`; `js/ui-odeme.js:49,141` "Yerel oyunda gerçek parayla satın alma kapalı". → **Bu üründe Gümüş/Platin edinilemez.**
- Ölçümler ise bu kademeleri sentetik satın almayla kuruyor: `tools/kabul/han/han_hak_olc.mjs:40` (`M.applyPurchase(p, P, env.now)`), H1 kademe ortalamaları Gümüş 31,625, Platin 27,664 (`f04/h1/analiz.json`). Bu sayılar mekaniğin doğruluğunu gösterir, edinilebilirliği değil.
- Parçala: `shared/game.js:172-177` `item.dismantle` (kademe taşı + küçük akçe). Uzun dönem defterleri kullanmıyor: `test/pve/b2_h1_ledger.mjs:105-114` "break" görevini `item.sell` ile doldurur (`game.js:164-167` `item.sell` da `bump('break')` yapar); `docs/fable/kanit/v7/f01_defter_karsilastirma.txt` (EKONOMI_65, 40 gün) de Parçala kullanmaz. `item.dismantle` yalnız `test/birim/b06_ors.mjs` ve `test/sunucu/guvenlik.test.mjs`'de sınanıyor.

**Seçenekler**
1. **Kapsam kaydı:** Gümüş/Platin satırlarını "ödeme açıldığında geçerli, bu yerel üründe erişilemez" diye işaretlemek; adalet yargısını Normal/Bronz ile sınırlamak. Kod değişmez.
2. **Parçala içeren açık geliştirici defteri:** mevcut defter politikasına "satmak yerine Parçala" kolu (Sat akçesi > Parçala akçesi, Parçala beklenen taş < 1 — Astra katalog kontrolü) ekleyip 65/180/365 kesitlerinde taş/akçe farkını ölçmek; resmî değil, ön kayıtlı.
3. **Ürün kararı:** Gümüş/Platin'e ödemesiz (yakut/etkinlik) yol açmak → ekonomi/hak değişikliği, bu görevde yasak.

**Öneri:** 1 + 2. Uzun dönem adalet hükmü "ödemesiz erişilebilir kademeler + Parçala kolu" ile verilir; Gümüş/Platin ölçümleri bilgi amaçlı kalır.
**Karar gerekenler:** (a) Yerel üründe Gümüş/Platin'in yalnız gelecekteki ödeme yolu olarak kapsamda kalıp kalmadığı; (b) uzun dönem adalet kabulünün hangi kademeleri kapsadığı; (c) Parçala kolunun ön kayıtlı ölçütü (ör. Parçala kullanan oyuncunun +7/+10 günü Sat kullanandan en çok N gün geç).

---
Ek dosyalar: `ek/r29_fark.txt` (94 girdinin durumu).
