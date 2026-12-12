# EKO: Sunucu otoritesi altında ekonomik işlemlerin atomikliği, yarışlar, çift ödül/harcama denetimi

- Aday kaynak SHA: **d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a** (team-b/batu-devam). İzole kopya: `k-eko/` (oyun kodu değiştirilmedi; geçici teşhis değişikliği de yapılmadı).
- Yöntem: (1) kaynak okuma: `sunucu/sunucu.mjs`, `oyun-son/shared/world.js` (dispatch), `memstore.js`, `sunucu/store-pg.mjs`, `store-file.mjs`, `account.js`, `promo.js`, `coop.js`, `nobet.js` (kısmen), `clanrules.js`, `realmops.js` (vergi/hazine), `hisarops.js` (havuz, yardım), `pvpops.js`, `metaops.js`, `zafer.js`. (2) Gerçek HTTP saldırıları: aynı depoya bağlı **iki sunucu örneği** (`createServer` + `listen`); depolar **MemoryStore**, **FileStore** ve **izole PostgreSQL 16** (port 55433, `/tmp/pgk/eko`; PG'de iki ayrı `PgStore` havuzu = iki sunucu örneği).
- Ön koşullar (seviye, akçe, eşya, hesap yaşı, klan hazinesi) doğrudan kayıt yamasıyla kuruldu (var olan testlerdeki gibi); saldırılar HTTP'den yapıldı. İstisna: Nöbet ortak odası (C1/C2): sunucunun kullandığı `dispatch` + `sweepCoop` çağrıldı (iki ayrı PG havuzu), HTTP katmanı atlandı (bkz. Kapsam).

## Bulgu özeti

| ID | Önem | Başlık | Durum |
|---|---|---|---|
| EKO-01 | ORTA | Kabul edilmiş başvuru varken `clan.join` / `clan.create` → oyuncu iki klanın üye listesinde ("hayalet üye"); reislik hayalete geçip klan sahipsiz kalabiliyor | FAIL (mem, file, pg; sıralı akışta da) |
| EKO-02 | ORTA | Çok sunuculu PG'de aynı paylaşılan belgeye (klan) eşzamanlı yazımda meşru isteklerin %59–81'i `conflict` ile reddediliyor (4 deneme, bekleme yok); MemoryStore testleri bunu göstermiyor | FAIL (erişilebilirlik; veri bütünlüğü PASS) |
| EKO-03 | DUSUK | MemoryStore ↔ PgStore anlam farkı: tek commit'te aynı belgeye iki `ver:null` yazımı Memory'de `true`, PG'de `false` (sonsuz `conflict`) | FAIL (depo düzeyi kanıt); oyun yolunda tetikleyen bulunamadı → ACIK_RISK |
| EKO-04 | DUSUK | Tek-cihaz oturum kilidi `X-DD-Session` başlığı gönderilmezse uygulanmıyor | FAIL (gerçek HTTP); ekonomik etkisi yok |

Ekonomik çoğaltma / çift ödül / çift harcama **bulunmadı** (aşağıdaki PASS tablosu). Yapısal neden: her yazan işlem oyuncu kaydını sürüm denetimiyle (`ver`) aynı commit'e koyuyor; paylaşılan belgelerdeki değer taşıyan yazımlar (pazar ilanı silme, posta silme, klan, nöbet, oda, vergi payı silme, promosyon hesap belgesi) sürümlü ya da `ver:null`.

---

## EKO-01 (ORTA): Hayalet klan üyeliği

- Dosya: `oyun-son/shared/clanrules.js:298-317` (`clan.join`), `:278-296` (`clan.create`), `:219-225` (`withdrawApps`), `:204-218` (`resolveApps`), `:439-451` (`clan.accept`).
- Tekrar: `cd k-eko && node _opus_denetim/betik/eko-s5-sirali.mjs mem` (sıralı); yarışlı sürüm `node _opus_denetim/betik/eko-saldiri.mjs <mem|file|pg> S5`.
- Adımlar: Q kapalı X klanına başvurur → X reisi `clan.accept` (Q çevrimdışı; X.members'a Q eklenir, Q kaydına dokunulmaz, tasarım gereği Q'nun sonraki `ping`/`clan.view`'ında `resolveApps` yerleştirir) → Q ARADA başka işlem yapmadan açık Y klanına `clan.join`.
- Beklenen: Q tek klanda olmalı (ya X'e yerleşmeli ya da X'teki kabul düşmeli).
- Gerçek (ham: `kanit/02_eko01_sirali_mem.log`, `kanit/01_mem.log`, `kanit/03_pg.log`, `kanit/04_file.log`):
  - `Q.clan = Y  clanApps = []`, `X üyeleri ["sxreis:reis","sxaday:uye"]  Y üyeleri ["syreis:reis","sxaday:uye"]`; `clan.view`/`clan.search`/`ping` sonrasında da X'te kalıyor (kalıcı).
  - Q Y'den ayrılıp X'e katılmak isterse `in-clan` ("Zaten bu klandasın") — X'e dönemez.
  - X reisi ayrılınca reislik hayalete geçer: `X belgesi: {"leader":3,"Qpid":3,"uyeler":["sxaday"]}`; Q X'i yönetemez (`p.clan = Y`), X silinmez (gerçek üye sayılıyor), klan adı kalıcı olarak tutulur.
  - Yarış bataryası S5: mem 8/8, file 8/8, pg 7/8 turda hayalet.
- Kök neden: `clan.join` ve `clan.create` bekleyen başvuruları `resolveApps` ile çözmeden `withdrawApps` çağırıyor; `withdrawApps` yalnız `apps` listesinden siler, kabul edilmiş (members'a taşınmış) başvuruyu görmez ve `p.clanApps`'i boşaltır → sonraki `resolveApps` X'e hiç bakmaz. Ayrıca `clan.accept` adayın `rec.state.clan` değerini sürümsüz okur (yarışta da aynı sonuç).
- Etki: veri bütünlüğü (üye sayısı/kapasite, klan postası hayalete gider, reislik devri hayalete, sahipsiz klan, klan adının kilitlenmesi). Akçe/eşya çoğaltma YOK (sandık/görev ödülü oyuncu başına `p.daily`'de).
- Çözüm: `clan.join` ve `clan.create` başında `await resolveApps(ctx, p)` çağırıp `p.clan` doluysa `in-clan` dön; `withdrawApps` içinde başvurduğu klanda `members`'ta da varsa oradan çıkar (aynı commit, sürümlü `saveClan`). Kalıcı veriler için tek seferlik onarım: `members`'ta olup kaydındaki `p.clan` başka klan olan gerçek üyeleri temizle (reisse `successor`).
- Fable REV04'ten etkilenir mi: HAYIR (sunucu kuralı).

## EKO-02 (ORTA): Çok sunuculu PG'de sıcak belge çekişmesi → meşru işlem reddi

- Dosya: `oyun-son/shared/world.js:576-619` (`for (let i = 0; i < 4; i++)`, bekleme yok; sonra `fail('conflict')`), `sunucu/store-pg.mjs:249-291`.
- Tekrar: `DATABASE_URL=postgres://korant@127.0.0.1:55433/korant_test node _opus_denetim/betik/eko-cekisme.mjs pg` (8 üye × 4 eşzamanlı `clan.donate`, iki sunucu); karşılaştırma `... mem`.
- Beklenen: tutarlılık + meşru isteklerin büyük çoğunluğunun işlenmesi (gerekirse sıraya girerek).
- Gerçek (ham: `kanit/08_cekisme_pg.log`, `kanit/08_cekisme_mem.log`, `kanit/03_pg.log` S4): PG 3 turda 32 istekten **9/6/7 ok, 23/26/25 `conflict`** (%72–81 ret); S4'te 30 istekten 19 `conflict`. Korunum her turda doğru (kayıp güncelleme yok). MemoryStore'da aynı yük 32/32 ok → var olan MemoryStore testleri sorunu göstermiyor.
- Etki: klan belgesi `ping` (günlük `seen`) ve hasar/kuşatma puanı taşıyan her `battle.finish` (`clanrules.js:624-638` `after`) ile de yazılıyor; klan avı/kuşatma anlarında aynı klandan eşzamanlı savaş bitirenlerin çoğu `conflict` alır (sonuç kaydedilmez, istemci yeniden denemeli). Ekonomik açık değil; çok sunuculu üretimde erişilebilirlik/kullanıcı deneyimi riski.
- Çözüm: dispatch yeniden denemesine artan + rastgele bekleme ve daha çok deneme (ör. 8, 5–80 ms); sıcak belge yazımlarını (klan `seen`, hasar toplamı) ayrı küçük belgelere / ekleme-yalnız kayıtlara bölmek (vergi `tax` belgelerindeki gibi) ya da PG'de sıcak sayaçları `UPDATE … SET n = n + $1` ile koşulsuz artırmak. İstemcinin `conflict`'i şeffafça yeniden denediği doğrulanmalı.
- Fable REV04'ten etkilenir mi: HAYIR.

## EKO-03 (DUSUK): Depo anlam farkı (aynı commit'te aynı belgeye iki `ver:null`)

- Dosya: `oyun-son/shared/memstore.js:344-360` (denetim önce, uygulama sonra; ikisi de geçer), `sunucu/store-pg.mjs:271-278` (`ON CONFLICT DO NOTHING` → ikinci ekleme `rowCount 0` → ROLLBACK, `false`).
- Tekrar: `DATABASE_URL=… node _opus_denetim/betik/eko-depo-anlam.mjs` → ham `kanit/07_depo_anlam.log`: `iki ver:null put (aynı id): MemoryStore=true PgStore=false FARKLI`.
- Etki: bir oyun yolu aynı istekte aynı sabit kimlikli belgeyi iki kez "yeni" olarak önerirse (ör. `hunt-<gün>-<pid>`, `hpool-<hafta>-<pid>` posta kimlikleri, aynı klanın iki ayrı yüklemede `roll`'lanması) PG'de işlem HER denemede düşer (kalıcı `conflict`), MemoryStore/yerel kipte geçer → testler yakalamaz. Okumada tetikleyen yol bulunamadı (ACIK_RISK).
- Çözüm: `commit` başında aynı (coll,id) için birden çok işlem varsa iki depoda da aynı kuralla reddet (ya da son yazımı birleştir); `memstore.js` açıklamasına kural olarak yaz; yaris.test'e ekle.
- Fable REV04: HAYIR.

## EKO-04 (DUSUK): Oturum kilidi başlıksız istekte devre dışı

- Dosya: `oyun-son/shared/guard.js:93-99` (`if (!env.sid) return;`), `sunucu/sunucu.mjs:57` (`sid` başlıktan).
- Tekrar: `node _opus_denetim/betik/eko-oturum.mjs` → ham `kanit/09_oturum.log`: `{"baskaSid":"session-moved","sidYok":"ok","asilSekme":"ok"}`.
- Etki: "hesabın başka cihazda açıldı" kilidi, başlığı göndermeyen istemci (bot/betik) için yok; aynı karakter iki yerden eşzamanlı oynanabilir. Dispatch yine serileştirdiği için çoğaltma yok (S1–S8 PASS). Otomasyon/hesap paylaşımı kuralı içindir.
- Çözüm: kimlikli `/api/act` için `X-DD-Session` zorunlu olsun (yoksa 409 `session`), ya da oturum kimliği jetona bağlansın.
- Fable REV04: HAYIR.

---

## Saldırı sonuçları (gerçek koşu)

Ham çıktılar: `kanit/01_mem.log`, `kanit/03_pg.log` (iki PgStore = iki sunucu), `kanit/04_file.log`, `kanit/05_coop_mem.log`, `kanit/06_coop_pg.log` (3 koşu).

| Senaryo | mem | file | pg (2 sunucu) | Not |
|---|---|---|---|---|
| S1 aynı ilan: 2 alıcı × 10 + satıcı iptal × 10 + satıcı `market.mine` × 10 (40 eşzamanlı, iki sunucu) | PASS | PASS | PASS | eşya tek kopya, yalnız alan öder, tek satış postası (pg: 5 `conflict`) |
| S1b satış postası 24 paralel `mail.claim` | PASS | PASS | PASS | akçe tam bir kez (saleNet) |
| S2 posta `mail.claim` × 20 ile `mail.delete` × 20 (6 tur) | PASS | PASS | PASS | tam bir işlem; ek yalnız claim kazanırsa |
| S3 aynı eşyaya sat/parçala/pazara koy/Tüccar/kuşan/Örs (4 eşya × 36) | PASS | PASS | PASS | tüketen ≤ 1, kopya yok |
| S4 iki üye bağışı + reis `clan.hqup` (30) | PASS | PASS | PASS | hazine = t0 + bağış − bedel; akçe düşümü = bağış |
| S5 `clan.accept` ↔ `clan.join` | FAIL | FAIL | FAIL | EKO-01 |
| S6 `daily.gift`, `zafer.claim`, karşılama postası, `cal.claim` 30 paralel | PASS | PASS | PASS | tam bir kez |
| S6 `quick.claim`/`monthly.claim`/`weekly.claim` | BILGI | BILGI | BILGI | yanlış kurulum (bad-action/bad-quest; ödül koşulu hazırlanmadı) → ölçülmedi |
| S7 tam bakiyeyle iki farklı ilanı 20 paralel alma | PASS | PASS | PASS | tek alım, bakiye 0 |
| S8 süresi dolmuş ilan: `market.cancel` × 15 ↔ `market.mine` × 15 | PASS | PASS | PASS | eşya tek kez döner |
| C1 Nöbet odası bitti: 2 oyuncu × 8 `coop.done` (iki depo) + 4 eşzamanlı `sweepCoop` (iç talep) | PASS | – | PASS ×3 | her oyuncu tam bir ödeme (227 akçe); süpürme bazen coop.done'dan önce ödüyor, toplam yine 4 |
| C2 son `coop.act` ↔ 10 `coop.view` + 4 `sweepCoop` | PASS | – | PASS ×3 | nöbet belgesine sonuç bir kez (sıralı kontrol koşusuyla `by/pw/pl` aynı). Sınır: ölçülen koşularda son hamle hep önce işlendi (pencere dar) |
| Depo anlamı (2 durum) | – | – | 1 FARKLI | EKO-03 |
| Çekişme 8×4 bağış | 32/32 ok | – | 6–9/32 ok | EKO-02 |

Var olan testler (değiştirilmeden, taban çizgisi): `test/sunucu/yaris.test.mjs` PG ile 14/14, `test/sunucu/guvenlik.test.mjs` 30/30 (ham `kanit/00_*.log`). Bu iki dosyanın kapsadıkları (promosyon çok karakter, char.create yarışı, tek sunucu MemoryStore pazar/posta/bağış/Örs/sat-parçala, sahte alanlar, NaN/negatif miktar, dev kapıları, saat geri alma) tekrarlanmadı; yalnız iki sunuculu PG ve kapsanmayan vektörler eklendi.

## Kaynak okumasıyla değerlendirilenler (canlı kanıt yok → ACIK_RISK / BILGI)

- **dispatch yapısı (PASS gerekçesi değil, okuma):** yazan her işlemde `{t:'player', ver: rec.ver}` aynı commit'te (`world.js:615`); yeniden denemede `rand`/`nonce`/`nid` yeniden üretilir ama önceki deneme hiç yazılmadığı için yan etki yok. İstisna: `report()` (hile işareti, `world.js:609`) commit dışı; ekonomik değil.
- **READ_ONLY işlemler** (oyuncu kaydı yazılmaz): `coop.act/join/leave/view`, `nobet.view`, `baskin.view`, `zafer.view` vb. Değer taşıyan yazımlar yalnız sürümlü oda/nöbet belgesine; oyuncuya değer `coop.done` (oyuncu sürümlü) ile geçiyor. Sorun bulunmadı.
- **Sürümsüz (`ver` yok) yazımlar:** `arena` (kendi), `prof`, `seen`, `blk`, `ail`, `warp`, `akin`, `rkp`: yalnız sahibinin işlemiyle yazılıyor, oyuncu sürümüyle serileşiyor. Paylaşılan ve sürümsüz: `meta/champ` (bilinçli, görüntü önbelleği), `notif` saldırı sayacı (`metaops.js:319`, kayıp artış olası; yalnız bildirim sayısı), `tka` destek kuyruğu. Ekonomik etkisi yok (BILGI).
- **Promosyon:** hesap belgesi `ver:null` ile aynı commit'te (`promo.js:48`); yaris.test TECH09 kapsıyor. Çok hesap açmak ayrı konu (kayıt freni 6/saat/adres).
- **Çok karakterli hesap:** günlük/haftalık ödüller karakter başına (tasarım). Karakterler arası değer aktarımı yalnız pazar üzerinden (10 gün yaş kapısı, fiyat bandı).
- **`char.select` ile eşzamanlı `/api/act`:** pid istek başında okunur; işlem hesabın kendi karakterine uygulanır (başka hesaba sızma yok, `charCurrent` sahiplik denetler).
- **Vergi/hazine:** `taxTo` ayrı `tax` belgeleri (`ver:null`), toplama sürümlü silme (`realmops.js:64`). Hisar havuzu ödeme postası sabit kimlik + `paid` haftası sürümlü (`hisarops.js:152-177`). Sorun bulunmadı (canlı test yapılmadı).
- **`sweepCoop` iç talebi** `guard` bayrağı olmadan dispatch çağırıyor (`world.js:113`): yasaklı oyuncunun bitmiş oda payı yine ödenir (BILGI).

## Yürütülen komutlar ve RC

| # | Komut (cwd `k-eko/`, gerekirse `DATABASE_URL=postgres://korant@127.0.0.1:55433/korant_test`) | RC | Kanıt |
|---|---|---|---|
| 1 | `PGDIR=/tmp/pgk/eko PGPORT=55433 bash test/sunucu/pg-hazirla.sh` | 0 | – |
| 2 | `(cd sunucu && node --test --test-concurrency=1 ../test/sunucu/yaris.test.mjs)` | 0 (14/14) | kanit/00_yaris_baseline.log |
| 3 | `(cd sunucu && node --test --test-concurrency=1 ../test/sunucu/guvenlik.test.mjs)` | 0 (30/30) | kanit/00_guvenlik_baseline.log |
| 4 | `node _opus_denetim/betik/eko-saldiri.mjs mem` | 0 (S5 FAIL) | kanit/01_mem.log |
| 5 | `node _opus_denetim/betik/eko-s5-sirali.mjs mem` | 0 | kanit/02_eko01_sirali_mem.log |
| 6 | `node _opus_denetim/betik/eko-saldiri.mjs pg` | 0 (S5 FAIL) | kanit/03_pg.log |
| 7 | `node _opus_denetim/betik/eko-saldiri.mjs file` | 0 (S5 FAIL) | kanit/04_file.log |
| 8 | `node _opus_denetim/betik/eko-coop.mjs mem` | 0 | kanit/05_coop_mem.log |
| 9 | `node _opus_denetim/betik/eko-coop.mjs pg` ×3 | 0 | kanit/06_coop_pg.log |
| 10 | `node _opus_denetim/betik/eko-depo-anlam.mjs` | 0 | kanit/07_depo_anlam.log |
| 11 | `node _opus_denetim/betik/eko-cekisme.mjs pg` / `mem` | 0 / 0 | kanit/08_cekisme_*.log |
| 12 | `node _opus_denetim/betik/eko-oturum.mjs` | 0 | kanit/09_oturum.log |

Betikler betiğin kendi sonucunu PASS/FAIL olarak yazar; RC 0 = betik çalıştı (bulgu olsa da).
Not: 2 ve 3 numaralı koşu, koordinatörün yeni PGDIR yönergesinden önce scratchpad'deki geçici kümede (aynı port) yapıldı; o küme durduruldu ve üst klasörlere eklenen geçici `o+x` izni kaldırıldı. 4–12 `/tmp/pgk/eko` kümesinde.

## Yapılamayanlar / başlanmayan kapsam

- **BLOCKED/ölçülmedi:** `quick.claim`, `monthly.claim`/`weekly.claim`/`*.bonus`, `collection.claim`, `online.claim`, `kesif.claim`, `nobet.claim` paralel testleri (ödül koşulu kurulumu süre içinde yapılmadı). Okumaya göre hepsi yalnız oyuncu kaydını değiştiriyor → oyuncu sürümüyle serileşir (ACIK_RISK düşük).
- Meydan/arena sezon ödülü (`payDue`, `payRace`), Dünya Baskını ödülü iki sunuculu PG'de (tek sunucu MemoryStore'da guvenlik.test kapsıyor), Irk Hazinesi ulufesi (`realm.grant`) ve seçim depozitosu, hisar havuz ödemesi: canlı test yok (okuma: sürümlü).
- Coop C1/C2 HTTP yerine dispatch düzeyinde (aynı kod yolu; kimlik→pid katmanı hariç). C2'de son hamlenin süpürmeden SONRA işlendiği sıralama elde edilemedi.
- Karakter silme kapalı (`charDelete` reddeder) → silme yarışı KAPSAM_DISI. Gerçek ödeme (`/api/pay/*` 403) KAPSAM_DISI.
- Yük altında (yüzlerce eşzamanlı oyuncu) çekişme ölçümü yapılmadı; EKO-02 küçük ölçekte ölçüldü.

## Koordinatör doğrulaması (Opus)
- EKO-01: `node --experimental-default-type=module _opus_denetim/betik/eko-s5-sirali.mjs mem` koordinatör tarafından yeniden koşuldu (17:2x UTC): aynı sonuç (Q iki klanda, X dönüşü in-clan, X reisliği hayalete geçti). KABUL.
- EKO-02, OPUS-01 ile aynı kök neden ailesi (sıcak paylaşılan belge + bekleme­siz 4 deneme); birleşik raporda tek aile olarak izlenir.
- EKO-04 = OPUS-03 (tekil).
