# ODL: Ödül taleplerinde ve tek seferlik dağıtımlarda yarış / çift ödül denetimi

- Aday kaynak SHA: **d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a** (team-b/batu-devam). İzole kopya `k-odul/`. Oyun kodu değiştirilmedi, geçici teşhis değişikliği de yapılmadı.
- Yöntem: önce kaynak okundu (`metaops.js`, `daily.js`, `kesifops.js`, `anagorev.js`, `clanrules.js`, `rankper.js`, `nobet.js`, `realmops.js`, `realm.js`, `pvp.js`, `pvpops.js`, `hisarops.js`, `nufus.js`, `world.js` dispatch). Ardından gerçek HTTP ile ölçüldü: **iki sunucu örneği** (`createServer` + `listen`) aynı depoya bağlandı. Depolar MemoryStore ve **izole PostgreSQL 16** (port 55437, `/tmp/pgk/odul`; iki ayrı `PgStore` havuzu). Düzenek önceki EKO denetiminin `ortam.mjs`'i, değiştirilmeden kopyalandı.
- Ön koşullar kayıt yamasıyla kuruldu (`yama`). Yalnız ilerleme sayaçları, `done` bayrakları, keşif bitişi, çevrimiçi süre, sezon ve hafta alanları, hazine ve havuz miktarları, vergi payı kayıtları ve sefer katılım kayıtları yamalandı. Yamadan önce bir `ping` gönderildi; böylece gün ve hafta normalleşmesi yamayı silmedi. Bütün talepler HTTP'den gönderildi. Saat `saat.T` ile eşiğin 1 sn ötesine alındı.
- Ek ön koşul: ırk dengesi kapısı (`nufus.js:52`, `faction-full`) çok sayıda aynı ırktan oyuncu açmayı engelliyordu. B betiklerinde `nufus/reg:ocak` sayacı 100000'e yamalandı; böylece sancak açık kaldı. Bunun yan etkisi var: sancak "Bereket" alır ve görev ödüllerindeki **akçe** %10 artar. Ölçümler bundan etkilenmedi, çünkü karşılaştırma kayıt farkı ile ok yanıtlarının ganimeti arasında yapıldı.

## Bulgu özeti

| ID | Önem | Başlık | Durum |
|---|---|---|---|
| ODL-01 | ORTA | Hafta dönümünde (pazartesi 00:00 UTC+3) her oyuncunun haftanın ilk yazan isteği tek bir sıcak belgeye (`nufus/w<W>:<ırk>`) sürümlü yazıyor. Çok sunuculu PG'de ilk dalgada isteklerin %75'i `conflict` alıyor; 40 oyuncunun hepsinin geçmesi 7 dalga sürüyor | FAIL (pg, gerçek HTTP; erişilebilirlik. Veri bütünlüğü PASS) |
| ODL-02 | DUSUK | Kod ve metin "hesap başına haftada tek oy" diyor (`realm.js:18`, `realmops.js:297`). Oy ise karakter kaydına (`p.realm.vote`) yazılıyor: aynı hesap 3 karakterle 3 oy veriyor | FAIL (pg, gerçek HTTP) |

Ödül **çoğaltma, çift dağıtım, posta çoğalması, hazinenin eksiye düşmesi veya sınır aşımı bulunmadı** (aşağıdaki PASS tablosu, 22 senaryo × mem + pg, 0 adet 500, 0 sunucu `console.error`).

Yapısal neden (okuma, ölçümle uyumlu): oyuncu kaydına bağlı her ödülün "alındı" işareti (`daily.qdone`, `weekly.done`, `monthly.done`, `collRew`, `online.got`, `kesif=null + kesifGot`, `mq.done`, `daily.clanChest`, `hav.until`, `arena.due=[]`) ödülle **aynı commit'te**, oyuncu kaydının sürümüyle (`ver`) yazılıyor. Paylaşılan belgeden yapılan dağıtımlar da belge sürümüyle korunuyor: `realm` (ulufe, hafta dönümü), `meta/pvp` (sezon dökümü), `hisar/pool` (havuz). Bu dağıtımların postaları aynı atomik işleme giriyor; havuzda sabit kimlikli `hpool-<W>-<pid>` kullanılıyor.

---

## ODL-01 (ORTA): Hafta dönümünde sıcak belge (nüfus sayacı) → meşru isteklerin toplu `conflict` reddi

- Dosya: `oyun-son/shared/nufus.js:69-82` (`bump` → `put('nufus', 'w<W>:<ırk>', {n:+1}, ver)`; `nufusSync`: `if (N.w !== W) await bump(...)`), `oyun-son/shared/realmops.js:209` (`realmBefore` → `nufusSync`), `oyun-son/shared/world.js:577-591` (4 deneme, bekleme yok; WORLD dışındaki her yazan işlemden önce `realmBefore`).
- Tekrar: `cd k-odul && PGDIR=/tmp/pgk/odul PGPORT=55437 bash test/sunucu/pg-hazirla.sh && DATABASE_URL=postgres://korant@127.0.0.1:55437/korant_test node _opus_denetim/betik/odl-hafta-yuk.mjs pg 40`. Karşılaştırma için `... mem 40`.
- Adımlar: 40 sancak oyuncusu W haftasında bir kez `ping` gönderir. Saat W+1'in 1. saniyesine alınır. Her oyuncu tek `ping` gönderir (iki sunucuya dağıtılmış, eşzamanlı). Başarısız olanlar dalga dalga yeniden dener. Bu senaryoda vergi payı YOK; realm belgesi yalnız bir kez döner.
- Beklenen: oyuncuların büyük çoğunluğu ilk istekte geçmeli.
- Gerçek (ham: `kanit/03_hafta_yuk_pg.log`): dalga 1: 10 ok / **30 conflict**; dalga 2: 6/24; dalga 3: 6/18; dalga 4: 5/13; dalga 5: 5/8; dalga 6: 4/4; dalga 7: 4/0. Toplam 7 dalga. Korunum doğru: sayaç 0→40, `realm.week` doğru, 500 yok. MemoryStore'da 40/40 ilk dalgada geçiyor (`kanit/03_hafta_yuk_mem.log`), yani var olan bellek testleri sorunu göstermez.
- Ek gözlem (ham: `kanit/02_dagitim_pg.log` HFT-1): vergi payları bekliyorken hafta dönümünde 27 oyuncunun 54 isteğinden **40'ı `conflict`** aldı. `realm()` → `sweep` her oyuncunun haftalık ilk isteğinde realm belgesini de yazıyor (bekleyen pay varsa); bu ikinci bir sıcak belge oluşturuyor. Bütünlük yine doğru: depozito postası aday başına 1, hazine artışı 32000 = 12 pay × 1000 + iade edilmeyen 1 depozito, kalan pay 0.
- Etki: pazartesi 00:00'da çevrimiçi olan bütün oyuncuların ilk savaş bitirmesi, satışı, ödül talebi vb. çoğunlukla `conflict` ("Eşzamanlı işlem. Tekrar dene.") alır. Savaş sonucunun kaydedilmemesi de buna dahildir. İstemcinin `conflict`'i kendiliğinden yeniden denediği doğrulanamadı: paketlenmemiş istemci dosyalarında `conflict` işleyişi bulunmadı, yalnız i18n metni var → ACIK_RISK. Ekonomik açık değildir. EKO-02 (klan belgesi çekişmesi) ile aynı kök nedendir (bekleme olmadan 4 deneme), ama zamanlaması deterministik ve bütün oyuncu tabanını kapsıyor. Kayıtta `reg:<ırk>` sayacı da aynı biçimde yazılıyor (okuma; kayıt dalgalarında aynı risk).
- Çözüm: haftalık etkin sayacını parçalara bölmek (ör. `w<W>:<ırk>:<pid%16>`; `nufusStatus` parçaları toplar); ya da PG'de koşulsuz `UPDATE … n = n + 1` / ekleme-yalnız kayıt (vergi `tax` belgelerindeki gibi). Hafta dönümü süpürmesi (`sweep`) her oyuncunun ilk isteğinde değil, yalnız `realm.*` görünümünde ya da düşük olasılıkla yapılabilir. Dispatch yeniden denemesine artan ve rastgele bekleme eklenmeli (EKO-02 ile ortak).
- Fable REV04'ten etkilenir mi: HAYIR (sunucu kuralı).

## ODL-02 (DUSUK): "Hesap başına haftada tek oy" karakter başına uygulanıyor

- Dosya: `oyun-son/shared/realm.js:18` (metin: "hesap başına haftada tek oy"), `oyun-son/shared/realmops.js:297-311` (`K = realmState(p)`; `K.vote.week === W` denetimi oyuncu (karakter) kaydında), `oyun-son/shared/roster.js:29` (hesap başına 3 karakter; aynı ırk serbest).
- Tekrar: `DATABASE_URL=… node _opus_denetim/betik/odl-cokkarakter.mjs pg`
- Adımlar: aday A `realm.run`. Seçmen hesabı V karakter-1 ile oy verir. Sonra `char.create` ile aynı ırktan karakter-2 ve karakter-3 açılır; ön koşul olarak her biri seviye 25'e ve 10 günlük yaşa yamalanır. Her karakter oy verir.
- Beklenen (metne göre): 2. ve 3. oy `voted` ile reddedilmeli.
- Gerçek (ham: `kanit/04_cokkarakter_oy_pg.log`): `["ok","ok","ok"]; adayın oyu 3, toplam 3`.
- Etki: tek hesap Başbuğ seçiminde 3 oy verir. Başbuğ Irk Hazinesi'nden ulufe dağıtır, yani dolaylı ekonomik etkisi var. Her karakter için seviye 20 ve 7 günlük yaş gerekiyor (sürtünme var). Diğer ödüller (günlük, haftalık, aylık görev, takvim, çevrimiçi, klan sandığı "oyuncu başına") kodda karakter kaydına yazılıyor. Bunlar için "hesap başına" iddiası bulunamadı; karakter başına olmaları tasarım gereği sayıldı. Hesap düzeyi iddiası yalnız promosyon kodunda var (`promo.js`, EKO'da PASS).
- Çözüm: ya oy hesap belgesine (`acct`/`u:<user>`) haftalık işaretle aynı commit'te sürümlü yazılmalı, ya da metin "karakter başına" olarak düzeltilmeli (ürün kararı).
- Fable REV04: HAYIR.

---

## PASS tablosu (gerçek koşu; iki sunucu, tek depo)

A bölümünde her senaryo aynı oyuncu ile iki sunucuya dağıtılmış 24 eşzamanlı istektir (karışık senaryo 39 istek). Ham çıktı: `kanit/01_yerel_pg.log`, `kanit/01_yerel_mem.log`. Betik `betik/odl-yerel.mjs`.

| Ödül | Ön koşul (yama) | Ölçüm (pg) | mem | Durum |
|---|---|---|---|---|
| quest.claim | `daily.q.boss=1` | 1 ok / 23 claimed; yakut +10 (bir kez) | aynı | PASS |
| quest.bonus | 7 günlük `qdone` | 1 ok; yakut +15, avTok +1 (bir kez) | aynı | PASS |
| weekly.claim | `weekly.q.boss=7` | 1 ok; yakut +35 | aynı | PASS |
| weekly.bonus | bütün `weekly.done` | 1 ok; yakut +50 (+mühür, muska) | aynı | PASS |
| monthly.claim | `monthly.q.collect=25` | 1 ok; yakut +80 | aynı | PASS |
| monthly.bonus | bütün `monthly.done` | 1 ok; yakut +150 | aynı | PASS |
| Karışık (10 günlük + bonus + haftalık + aylık aynı anda) | bütün sayaçlar dolu | her tür en çok 1 ok; kayıt farkı = ok yanıtlarının ganimet toplamı. PG'de 17 `conflict` (EKO-02 sınıfı, oyuncu kaydı) | 13/13 tür 1'er ok | PASS |
| collection.claim u1 | çantada 1 eşsiz (`u:sazkiran`, g=2) | 1 ok; yakut +15 | aynı | PASS |
| online.claim i=0 | `online.ms=6 dk` | 1 ok; akçe +300, enerji +10 | aynı | PASS |
| online.claim i=0/1 karışık | `ms=30 dk` | yalnız i=0 1 ok (sıralı kural korunuyor) | aynı | PASS |
| kesif.claim / cancel / start | `kesif.end = now−1 sn`, akçe 4321 | gerçek teslim 1, diğer claim'ler makbuz (`done`); akçe +4321 bir kez; iptal geçmedi | aynı | PASS |
| mq.claim m01 | `stats.wins=1` | 1 ok; akçe +300 | aynı | PASS |
| Hızlı Av: quick.skip (tok) | `avTok=1`, bekleme var | 1 ok; avTok 1→0, eksiye düşmedi | aynı | PASS |
| Hızlı Av: quick.run | seviye 60, enerji 500, bekleme yok | 1 ok, 23 `hav-cd`; tek savaş ödülü | aynı | PASS |
| rank.claim | yok | 24 `closed` (ödüller kaldırılmış, `rankper.js:94`) | aynı | PASS (kapalı) |
| clan.claim | klan `dmg=1e12`, üyelik 3 gün önce | 1 ok; 4 kademe sandığı bir kez | aynı | PASS |

Not: görevdeki "quick.claim" adlı bir işlem kaynakta yok. Hızlı Av işlemleri `quick.run` / `quick.skip` / `quick.info` (`kesifops.js:86-115`) ve bunlar ölçüldü.

B bölümü, paylaşılan belgeden dağıtım. Ham çıktı: `kanit/02_dagitim_pg.log`, `kanit/02_dagitim_mem.log`. Betik `betik/odl-dagitim.mjs` (her senaryo ayrı süreçte, temiz depo).

| Senaryo | Ölçüm (pg) | mem | Durum |
|---|---|---|---|
| ULF-1: Başbuğ 24 eşzamanlı ulufe, 24 farklı alıcı, iki sunucu (hazine 10M) | 1 ok / 23 `grant-wait`; hazine −30000 = given = posta akçesi; 1 posta, 1 grant kaydı | aynı | PASS |
| ULF-2: haftalık sınırın son 40k'si, 3 tur × 24 (her tur saat +61 sn) | toplam 1 ok; given 1 990 000 ≤ 2 000 000 tavan | aynı | PASS |
| ULF-3: hazine 50k, 24 eşzamanlı | 1 ok; gold 49 850 ≥ 0 | aynı | PASS |
| HFT-1: Irk Hazinesi hafta dönümü (3 aday + depozito, 24 seçmen, 12 vergi payı), 54 eşzamanlı ilk istek | Başbuğ seçildi; depozito postası aday başına tam 1 (20000, 20000, 0 → hazineye); gold artışı 32000 = beklenen; kalan pay 0; 40 `conflict` (ODL-01) | 54/54 ok, aynı sonuç | PASS (bütünlük) |
| SZN-1: Meydan sezon dönümü, 12 oyuncu × 3 istek (ping / arena.list / season.view) | sezon postası oyuncu başına tam 1; `pvps/<sn>` dökümü 1; `meta/pvp.sn` ilerledi | aynı | PASS |
| SZN-2: aynı oyuncu sonra 24 istek | posta yine 1 | aynı | PASS |
| HVZ-1: hisar havuzu (100k havuz, 10 katılımcı), 30 eşzamanlı `hisar.view` | posta kişi başı tam 1 × 10000; havuz 0; `paid` bir kez ilerledi | aynı | PASS |

## Yürütülen komutlar ve RC

| Komut (cwd `k-odul`, pg için `DATABASE_URL=postgres://korant@127.0.0.1:55437/korant_test`) | RC |
|---|---|
| `PGDIR=/tmp/pgk/odul PGPORT=55437 bash test/sunucu/pg-hazirla.sh` | 0 |
| `node _opus_denetim/betik/odl-yerel.mjs pg` → kanit/01_yerel_pg.log | 0 (16 PASS) |
| `node _opus_denetim/betik/odl-yerel.mjs mem` → kanit/01_yerel_mem.log | 0 (16 PASS) |
| `node _opus_denetim/betik/odl-dagitim.mjs pg <ulufe\|hafta\|sezon\|havuz>` → kanit/02_dagitim_pg.log | 0 ×4 |
| `node _opus_denetim/betik/odl-dagitim.mjs mem <…>` → kanit/02_dagitim_mem.log | 0 ×4 |
| `node _opus_denetim/betik/odl-hafta-yuk.mjs pg 40` / `mem 40` → kanit/03_* | 0 / 0 |
| `node _opus_denetim/betik/odl-cokkarakter.mjs pg` → kanit/04_cokkarakter_oy_pg.log | 0 |
| `pg_ctl -D /tmp/pgk/odul stop` | 0 (küme durduruldu) |

(`betik/uniq.mjs` yalnız geçerli bir eşsiz eşya tabanını bulmak için kullanılan yardımcıdır.)

## Yapılamayanlar / sınırlar

- **nobet.claim: BLOCKED (canlı ölçülmedi).** Sandık koşulu `chestFor` için `stateOf(doc)` "bitti + kazanıldı + parti ayakta + oyuncu en az 1 zafer" gerektiriyor. Bu durum nöbet belgesinin iç yapısıyla (partiler, dalga ve kayıp sayaçları, yapay katılımcılar) kurulmalı; süre içinde doğru biçimde kurulamadı. Okuma (ACIK_RISK düşük): `p.nobet.got = 1` ve haftalık hak (`p.nobetW`) ganimetle aynı commit'te oyuncu kaydının sürümüyle yazılıyor. `finalize` nöbet belgesini sürümlü yazıyor. Diğer ödüllerle aynı desen.
- SZN-1'de oyuncuların meydan belgeleri yayımlanmadığı için sezon dökümü (`top`) boş kaldı. Sezon postasının **lig** ödülü ölçüldü; ilk 100 **sıra** ödülü kolunun içeriği ölçülmedi. Posta sayısı ve tekliği bundan etkilenmez.
- Hisar havuzunda kazanan, `war/<W−1>` belgesi yamasıyla belirlendi; Büyük Sefer puanı gerçek savaşla toplanmadı.
- İstemcinin `conflict` yanıtını otomatik yeniden deneyip denemediği doğrulanmadı (ODL-01 etkisi buna bağlı).
- FileStore'da bu senaryolar koşulmadı (EKO'da S1–S8 file PASS idi); bu iş yalnız mem ve pg kapsıyor.
- Gerçek çok makineli dağıtım ve gerçek ağ gecikmesi yok; iki sunucu aynı süreçte, ayrı PG havuzlarıyla çalıştı.

## Koordinatör notu (Opus)
- ODL-01: istemci `conflict` sonrası kendiliğinden yeniden denemiyor (`js/ui-core.js:73 run` → hata tostu; OPUS-01 incelemesinde doğrulandı). ODL-01 birleşik rapordaki #1 çakışma ailesine eklendi; hafta dönümü saatinde bütün oyuncuları etkilediği için o ailenin en yaygın tetikleyicisi.
- ODL-02 = OPUS-08 (tekil; aynı kanıt bağımsız ikinci koşuyla tekrarlandı).
