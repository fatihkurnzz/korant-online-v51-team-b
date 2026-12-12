# KORANT ONLINE V51 — ETKİNLİKLER, DÖNGÜLER, TR/EN PARİTESİ VE SUNUCU ÖN DENETİM RAPORU (`03`)

**Ön Denetim Statüsü:** `independent_acceptance: false`, `p8_ready: false` (Nihai P8 kabulü değildir; 3. bölüm mekanik/etkinlik/sürüm tutarlılığı ön denetim raporudur.)  
**Sabitlenen Ürün SHA'sı (`team-b/batu-devam`):** `838032c7fb0c1309d8942c4b77d17b9a8b303c00`  
**Koordinasyon SHA'sı (`team-b/integration`):** `94d3f0b0f85f52ce0e389636d7583805973d94e`  
**Rapor Dalı:** `team-b/neon-mekanik-on-denetim`  
**Görev Ayrımı (Fable REV04):** Fable'ın sürmekte olan `REV04` görsel, animasyon, savaş efekti ve nihai performans çalışmalarına kabul/ret verilmemiştir; yalnız mekanik sonuç doğuran gerçek kusurlar kaydedilmiştir.

---

## 1. Kapsam ve Yürütülen Testler

| Kanıt Dosyası | Yöntem | RC | Katkı Çatışması | Özet Sonuç |
| :--- | :--- | :---: | :---: | :--- |
| [04a_etkinlikler_ve_eski_id.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04a_etkinlikler_ve_eski_id.json) | `gercek_simulasyon` | `0` | `YOK` (ilgili çekirdek işleyiciler) | Etkinlik yaşam döngüleri, `nobet.leave` yeniden giriş kilidi, `kesif.claim` eski/yanlış ID hatası, Hisar `1/3` vergi paylaşımı, kaldırılan işleyiciler |
| [04b_donguler_kilitler_tr_en.json](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04b_donguler_kilitler_tr_en.json) | `gercek_simulasyon` | `0` | `YOK` | `duyuru.js` `21:00 TRT` kör noktası, `rankper.perKey` 3sa UTC kayması, `64` düğümlü MQ DAG (`4` minLvl tersliği), çanta/nüfus kapısı, `21` bozuk + `3` 200-kr kesik EN anahtar |
| [guvenlik_test_838032c7.txt](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/log/guvenlik_test_838032c7.txt) | `gercek_simulasyon` + `engelli_test` | `0` | `YOK` | `30` alt testten **`29` PASS, `0` FAIL, `1` SKIP** (`PostgreSQL # SKIP DATABASE_URL yok`) |

---

## 2. Etkinlik Yaşam Döngüsü ve Eski/Yanlış İşlem Kimliği Matrisi (`04a`)

| Sistem / Etkinlik | Giriş / Enerji / Bedel | Yenilgi / Terk / Yeniden Giriş | Eski / Yanlış İşlem Kimliği Davranışı | Durum |
| :--- | :--- | :--- | :--- | :---: |
| **Sancak Savaşı (`banner`)** | `startOk: true`, `dailyCount: 1` | `abandonOk: true`, `reenterOk: true`, bitiş `winner: "A"`, `turns: 165`, `sanDelta: 70` | Çift bitirme / bayat hamle: `"no-battle"` (`done: true`) | `PASS` |
| **Anıt Savaşı (`anit`) & Akın (`akin`)** | Açılış pencereleri doğru (`09:08:20Z`, `09:15:00Z`) | `finishOk: true`, `winner: "A"`, Akın skor `560` | — | `PASS` |
| **Kuyu (`well`) & Gök Yarığı (`depth`)** | `energyCost: 0`, `wellBest: 10`, `depthAfter: 1` | — | Ön temassız süpürme: `"no-sweep"` | `PASS` |
| **Kanlı Yemin (`yemin`) & Zafer (`zafer`)** | `frameTYGranted: true`, Sancak `1200 Akçe + 25 En.` vs Ocak `500 + 15` | Aynı hafta tekrar Yemin: `"yemin-done"`; aynı gün Zafer: `"daily-limit"` | — | `PASS` |
| **Dünya Baskını (`baskin`)** | `2` hak (`payUnits 7159/5618`, `kozp 6/12`, `embers 11`), 3. hak: `"daily-limit"` | Hamlesiz AFK bitiş: `"battle-rejected"` | — | `PASS` |
| **Kristal Nöbeti (`nobet` + `coop`)** | Giriş `100.000 Akçe` (`joinFeePaid == expectedFee`) | `leaveBeforeStartOk: true`, `leaveRefundAkce: 0`; **`nobet.join` -> `"joined"`**, **`coop.join` -> `"not-joined"`** | Yabancı `coop.view`: `"not-member"`, yanlış oda ID `view`/`done`: `"no-room"`, erken `done`: `"not-over"`, sandıksız `claim`: `"no-chest"` | **KUSUR (`ETK-02`)** |
| **Hisar Kuşatması & Klan** | `4` kuşatma (`B,B,A,A -> A`), sahip `"OcakBeyi"`, `clan.donate` tamam | — | `splitTax(3000)`: `0` müttefik `2000/0/1000`, `1` müttefik `1000/1000/1000` (tasarım tutarlı) | `PASS` (tasarım) |
| **Keşif (`kesif.claim`)** | Aktifken savaş engelli: `"kesif"` | Erken iptal çalışıyor | Aktif `id=3` iken eski `id=2`: **`callOk: true`, `returnedId: 3`, `+6.203 Akçe`, `+633 XP`**; `99999` ve `"yanlis_kimlik"` de aktif keşfi kapatıyor! | **KUSUR (`ETK-01`)** |
| **Posta / Görev / MQ / Koleksiyon / Takvim / Promo / Pazar** | `online.claim i:3 -> "not-yet"`, `cal1Ok -> cal2 "claimed"`, Pazar `selfBuy -> "own-listing"` | `market.sell` -> `buy` çalışıyor | Yanlış ID ve `__proto__`: `"no-mail"`, `"bad-quest"`, `"locked"`, `"bad-reward"`, `"bad-calendar"`, `"bad-code"`, `"no-listing"` | `PASS` |
| **Kaldırılan İşleyiciler** | `ofc.claim`, `idle.collect`, `mastery.up`, `mastery.reset` -> `"removed"`; `ad.claim` -> `"ads-off"`; `rank.claim` -> `"closed"` | — | Kapalı | `PASS` |

---

## 3. Tespit Edilen Bulgular (`ETK-01` .. `ETK-07`)

### `ETK-01` — `kesif.claim` İstemciden Gelen İşlem Kimliğini (`action.id`) Doğrulamadan Aktif Keşfi Kapatıyor; Eski veya Sahte Kimlik Yeni Keşfi Tahsil Ediyor
* **Önem:** `YÜKSEK` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`kesifops.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/kesifops.js#L50-L58), [`04a_etkinlikler_ve_eski_id.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04a_etkinlikler_ve_eski_id.json)
* **Gerçek Formül:** `kesif.claim`, `player.kesif` nesnesinin varlığını kontrol eder ama `action.id` alanını `player.kesif.id` ile karşılaştırmaz.
* **Test Koşulu ve Ham Ölçüm:**
  * Aktif keşif `id=3` iken eski keşfin kimliği `id=2` ile gönderilen istek: `callOk: true`, `returnedId: 3`, `activeKesifAfterCall: null`, `akceDeltaOnStaleId: +6.203`, `xpDeltaOnStaleId: +633`.
  * Aktif keşif `id=4` iken sahte sayısal kimlik `99999`: `callOk: true`, `returnedId: 4`, `akceDeltaOnWrongId: +620`.
  * Aktif keşif `id=5` iken dize kimlik `"yanlis_kimlik"`: `callOk: true`, `returnedId: 5`.
  * (Aynı keşif ikinci kez iddia edildiğinde `kesif == null` olduğu için `"no-kesif"` döner; yani tek keşiften çift ödül yoktur, fakat sıradaki keşfi erken/istenmeden kapatır.)
* **Beklenen vs Gerçekleşen:** Beklenen eski/yanlış `action.id` için ret (`bad-kesif-id` vb.); gerçekleşen bir sonraki aktif keşfin istemeden tahsil edilip sonlandırılması.
* **Oyuncuya Etkisi:** İki keşif arka arkaya başlatıldığında gecikmiş/yeniden denenmiş bir ağ isteği (veya istemci takibi), yeni başlayan keşfi oyuncunun iradesi dışında kapatıp kısa süreli verimini bozabilir.
* **Çözüm Önerisi:** `kesifops.js` içinde `action.id !== undefined && Number(action.id) !== player.kesif.id` durumunda `bad-id` hatası döndürmek.

### `ETK-02` — `nobet.leave` Ayrılma Sonrası `nobet.key` Alanını Bırakarak Çelişkili Yeniden Giriş Kilidi Üretiyor (`'joined'` vs `'not-joined'`)
* **Önem:** `ORTA` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`nobet.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/nobet.js), [`world.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/world.js), [`04a_etkinlikler_ve_eski_id.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04a_etkinlikler_ve_eski_id.json)
* **Gerçek Formül ve Ham Ölçüm:** `nobet.join` `100.000 Akçe` (`expectedFee == 100000`) keser. `nobet.leave` `leaveRefundAkce: 0` ile çıkışı tamamlar (`p.nobet.left = 1` yazar, `p.nobet.key` kalır). Oyuncu tekrar `nobet.join` gönderdiğinde `"joined"` (`Bu nöbete zaten kayıtlısın.`), `coop.join` gönderdiğinde ise `"not-joined"` (`Kristal Nöbeti'ne kayıtlı değilsin.`) hatası alır.
* **Beklenen vs Gerçekleşen:** Tek slot kuralı yeniden girişi yasaklıyorsa mesajın `"nobet-left"` gibi açık olması gerekir; aksi halde `"zaten kayıtlısın"` mesajı verip aynı anda odaya almayan çelişkili durum oluşmaktadır.
* **Oyuncuya Etkisi:** Yanlışlıkla Nöbetten ayrılan oyuncu `100.000 Akçe`'yi kaybeder ve odaya alınmadığı halde sistem tarafından "zaten kayıtlısın" uyarısı görür.
* **Çözüm Önerisi:** `nobet.join` kontrolünde `p.nobet?.left` varsa belirgin bir `"left"` / `"slot-closed"` kodu döndürmek (veya çıkış iade politikasını netleştirmek).

### `ETK-03` — [`duyuru.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/duyuru.js) Tarama Penceresi `21:00 TRT` Akşam Canlı Meydan Duyurusunu Tamamen Kaçırıyor (6 Saat Geç Görünüm)
* **Önem:** `YÜKSEK` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`duyuru.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/duyuru.js#L40-L46), [`04b_donguler_kilitler_tr_en.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04b_donguler_kilitler_tr_en.json)
* **Gerçek Formül:** Gün başlangıcı `day0` UTC gece yarısı olarak alınır ve `off` döngüsü `-12..+12` saat (`12:00 UTC dün` .. `12:00 UTC bugün` = `15:00 TRT dün` .. `15:00 TRT bugün`) aralığını üretir.
* **Test Koşulu ve Ham Ölçüm:** Cumartesi `2026-12-12 20:55 TRT` ve `21:05 TRT` anlık sorgularında `dec12_2055_hasPreFor2100: false`, `dec12_2105_hasOpenFor2100: false`; `13:05 TRT` listesi yalnızca `15:00 TRT`'ye kadarki dilimleri içeriyor. Etkinlikten 6 saat sonra ertesi gün **`03:05 TRT`** anında `dec13_0305_lateAppearsFor2100: true` olarak geçmişe dönük ortaya çıkıyor.
* **Beklenen vs Gerçekleşen:** Türkiye saati (`UTC+3`) `21:00` ana Canlı Meydan duyurusu `20:50` ön uyarısı ve `21:00` açılışıyla aktif pencerede görünmelidir; gerçekte akşam saatlerinde duyuru akışından tamamen kaybolmaktadır.
* **Oyuncuya Etkisi:** Oyuncular akşam `21:00 TRT` Canlı Meydan turnuvası için oyun içi duyuru/geri sayım alamaz ve ertesi sabah bitmiş etkinliğin eski ilanını görür.
* **Çözüm Önerisi:** `day0` tabanını `now`'un TRT (`UTC+3`) günü veya `[now - 12h, now + 12h]` kayan UTC penceresi olarak hesaplamak.

### `ETK-04` — [`rankper.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/rankper.js) Sıralama Dönemleri TRT (`UTC+3`) Yerine Ham UTC Kullanarak Günlük/Haftalık/Aylık Döngülerden 3 Saat Sapıyor
* **Önem:** `ORTA` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`rankper.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/rankper.js#L11-L17), [`04b_donguler_kilitler_tr_en.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04b_donguler_kilitler_tr_en.json)
* **Ham Ölçüm:**
  * `2026-12-01 01:00 TRT`: `dayKey = 20788`, `monthKey_TRT = 24323`, fakat [`rankper.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/rankper.js) `rankperDay = 20787` (`matches: false`) ve `rankperMonth = 24322` (`matches: false`) döndürür.
  * `Pazartesi 00:30 TRT`: `weekKey = 2972`, ancak `rankperWeek_Mon0030TRT_UTC = 2971` (`lagging_3h_behind_weekKey: true`).
  * Ayrıca `cal28` döngü devri `27 / 742 -> 0 / 743` tutarlı; `pOld` göçünde sınır anında `p35MonthClockOnOldAtEdge: null` gözlenmiştir.
* **Oyuncuya Etkisi:** Gece `00:00–03:00 TRT` arasında yapılan günlük/haftalık/aylık sıralama puanlamaları ve periyot kapanışları görev sıfırlanmasından 3 saat sonraya sarkar.
* **Çözüm Önerisi:** `rankper.perKey` içinde de `meta.js` ile ortak `UTC+3` (`dayKey/weekKey/monthKey`) saat dilimi tabanını kullanmak.

### `ETK-05` — [`en-ui.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/js/i18n/en-ui.js) Sözlüğünde `21` Bozuk Karma Anahtar, `3` Adet 200-Kr Kesik Anahtar ve TR/EN Formül-Metin Tutarsızlıkları
* **Önem:** `YÜKSEK` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon` + `kaynak_incelemesi`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`en-ui.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/js/i18n/en-ui.js), [`ui-rehber.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/js/ui-rehber.js), [`content.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/content.js), [`han.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/han.js), [`04b_donguler_kilitler_tr_en.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04b_donguler_kilitler_tr_en.json)
* **Ham Ölçüm:**
  * `en-ui.js` (`3.746` anahtar): **`21` bozuk karma TR+EN anahtar** (ör. `"One enemy: attack × {0} damage, savunmanın %{1}'ini yok sayar. Bekleme {2} turns."`, `"Marks sürme"`, `"Büyük meydan savaşı: waves waves;"`, `"☠ Zehir: isabette damageın %{0}'i kadar zehir damageı"`, `"Throne empty · pazartesi 00:00'da..."`, `"Welcome, kahraman!"`) ve **`3` adet tam 200 karakterde kesilmiş anahtar** (`exactLen200TruncatedCount: 3`).
  * Güncel [`ui-rehber.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/js/ui-rehber.js) enerjili giriş ödülü metni (`giftYakutActual: 11`, `giftEnergyActual: 20`) kesik/eski anahtar nedeniyle EN sözlükte **eşleşmez** (`currentUiRehberLine61KeyHit: false`; eski kesik anahtar hâlâ `"20 energy, 5 Yakut"` yazar).
  * `energyLevelUpBonusUncapped: true`, ama rehber tavan aşımını belirtmez (`levelUpTextSaysCapless: false`), `han.js` Çorba ise `"azami enerjiyi aşmaz"` der.
  * `speedOffActual: true` iken TR rehberde hâlâ `"Sprint, Light Feet, Slow"` geçer; EN içerikte Suikastçı/Rogue çeviklik tanımı `"Speed"` sözcüğünü korur.
  * [`content.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/content.js) `CURRENCY` içinde hâlâ kaldırılan `kulce` para birimi ve `"(Faz 2)."` açıklamaları tanımlıdır (`kulceCurrencyStillDefined: true`).
  * Canlı `tr()` taraması (`destanTitles`): `7/8` (`"Demirdiş"` çevrilmemiş), `skillDescs` alanı `SKILLS` nesnelerinde doğrudan string olarak bulunmaz (`undefined`, ayrı yardımcı üzerinden üretilir), `skillNames` (`203/203`), `quests` (`10/10`), `achievements` (`41/41`), `mqTitles/Descs` (`64/64`) eşleşir.
* **Oyuncuya Etkisi:** İngilizce arayüz oyuncuları rehberin kritik kısımlarında Türkçe ham metne veya eksik/yanlış Yakut (`5` vs `11`) bilgisine düşer; `SKILL` adları TR içinde İngilizce görünür.
* **Çözüm Önerisi:** `en-ui.js`'teki `21` bozuk ve `3` kesilmiş 200-kr anahtarı tam Türkçe kaynak dizgelerle yenilemek; `kulce`/`Faz 2`/`5 Yakut`/`Speed` metinlerini güncel kurallara eşitlemek.

### `ETK-06` — `64` Düğümlü Ana Görev (`anagorev.js`) DAG Sağlam, Çanta/Nüfus Softlock'sız; Yalnız `4` `minLvl` Tersliği Mevcut
* **Önem:** `DÜŞÜK` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`anagorev.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/anagorev.js), [`nufus.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/nufus.js), [`04b_donguler_kilitler_tr_en.json`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/04b_donguler_kilitler_tr_en.json)
* **Ham Ölçüm:** `totalNodes: 64`, `chapters: 16`, `cycles: []`, `missingPres: []`, `reachableAll: true`, `clanNodeM15Group: "istege_bagli"` (`clanNodeDependents: []` -> klan dışı kilit yok). Yalnız `4` düğümde `minLvl` tersliği tespit edildi: `m25 (1) <- m13 (12)`, `m28 (1) <- m17 (12)`, `m56 (1) <- m13/m17 (12)`. Öğretici `bar`/`equip` kaçışları (`true/true`), `BAG_LIMIT=120` Pazar iptal koruması (`"bag-full"` eşya yakmaz) ve `nufus` (`<50` açık, `60v40` dominant kapalı, `52v48` açık) doğrulandı.
* **Çözüm Önerisi:** `m25/m28/m56` `minLvl` değerlerini ön koşul `12` ile en az `12` olacak şekilde hizalamak.

### `ETK-07` — Hisar `1/3` Vergi Tasarımı, Sunucu HTTP Güvenlik/Eşzamanlılık (`29/30 PASS`) ve PostgreSQL Engeli (`engelli_test`)
* **Önem:** `BİLGİLENDİRME_TASARIM` | **Katkı Çatışması:** `YOK` | **Kanıt:** `gercek_simulasyon` + `engelli_test`
* **Kaynak SHA / Dosya:** `838032c7fb0c1309d8942c4b77d17b9a8b303c00` — [`hisar.js`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/oyun-son/shared/hisar.js#L16-L23), [`guvenlik.test.mjs`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/test/sunucu/guvenlik.test.mjs), [`guvenlik_test_838032c7.txt`](file:///home/antigravity/fatihkurnzz/korant-online-v51-team-b/docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik/log/guvenlik_test_838032c7.txt)
* **Doğrulanmış Tasarım ve Test Sonucu:**
  * Hisar `splitTax`: sahip klan yoksa `Irk Hazinesi` pay alır; sahip varsa `1/3` sahip + `1/3` müttefikler (yoksa sahip -> `2000/0/1000`) + `1/3` Irklar Arası Vergi Havuzu (`1000/1000/1000`) şeklindedir (`hisar.js:16-23`, `ui-rehber.js:215` uyumlu).
  * `guvenlik.test.mjs` (`node --test --test-concurrency=1`): `30` alt testten **`29` PASS, `0` FAIL, `1` SKIP (`# SKIP DATABASE_URL yok`)**. Bellek/dosya eşzamanlılık, kör oda (`G-02/G-03`), sahte alan reddi, günlük sınırlar ve B-25 auth testleri geçmiş; **PostgreSQL (`subtest 22`)** ise `DATABASE_URL` ortam değişkeni yokluğu sebebiyle **`engelli_test`** olarak işaretlenmiştir (Opus sunucu/DB kapsamı).
