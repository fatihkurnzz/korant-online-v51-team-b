# NBT — Kristal Nöbeti ortak oda: kopma, çekilme, ödül, `nobet.claim`

- Kaynak SHA: ürün `bd6491aca9c1eabffa1282868ceeeb4df7bd1720` (team-b/batu-devam). Koşular 838032c7 izole kopyasında yapıldı. `oyun-son/`, `sunucu/`, `test/`, `tools/` ağaçları iki SHA'da özdeş, izole kopya da bd6491ac ile `diff -r` boş (13.12 doğrulandı) → **bütün sonuçlar bd6491ac için geçerli.**
- Yürütücü: Opus alt ajanı (12/13.12 gecesi; kota kesintisinde rapor yarım kaldı) + koordinatör (13.12: ham kanıtları kurtardı, eksik tarayıcı koşusunu düzeltip yeniden koştu, bu raporu yazdı). Alt ajanın ham taslağı: `RAPOR_ALTAJAN_HAM.md` (§1 oda kurulumu).
- Oyun kodu değiştirilmedi. Ortam: Node 22, PostgreSQL 16 (`PGDIR=/tmp/pgk/nobet2 PGPORT=55441`), Chromium. İki sunucu örneği aynı depoya (mem: tek MemoryStore; pg: iki ayrı PgStore havuzu). Sahte saat `saat.T`; `bots:false`.
- Bağımsızlık: bu oturum ortak oda/nöbet kodunu yazmadı. Önceki SAV-05 (coop.act normalizasyonu) bulgusu da bu oturumundur; burada yeniden sayılmadı.

## Özet
| ID | Önem | Durum | Kısa tanım |
|---|---|---|---|
| NBT-01 | DUSUK | Ölçüldü (canlı, mem+pg) | Odada hiç hamle yapmayan (kopuk/AFK) oyuncu, yapay hamleyle biten odanın akçe payını ve nöbet sandığını tam alıyor. Tasarım olabilir; "asalak" katılım riski |
| NBT-02 | ORTA | FAIL (canlı, mem+pg, 2 sunucu) | Lobiden `coop.leave` eden oyuncunun **aynı kahramanı** odada yapay müttefik olarak tam güçle savaşırken oyuncu eşzamanlı tekli nöbet savaşları açıyor; ikisi de partinin dalga sayacına yazılıyor. Ölçüm: dürüst 3 kişilik oda `pw`=3; aynı süre içinde çekilme senaryosu `pw`=12 (oda 3 + 3 tekli savaş 9), enerji 0 |
| NBT-03 | BILGI | Koşu | Ortak odada `dd_oto='1'` tercihi Otomatik'i açmıyor; tarayıcı oyuncusu sırasını elle oynamazsa sırası 30 sn zaman aşımıyla yapay hamleye düşüyor (12.12 koşusu bu yüzden hamlesiz kaldı) |

KRITIK/YUKSEK bulgu yok. Çift ödül (sandık/oda payı), kayıp ödül, takılan oda yok. NBT-02 nöbet katkısını (dalga) katlıyor, ödülü çoğaltmıyor.

## PASS (gerçek koşu)
| # | Senaryo | mem | pg | Kanıt |
|---|---|---|---|---|
| N1 | Oda kurulumu: kayıt penceresinde `nobet.join` (100.000 akçe düşer), başlangıçta `coop.join` → lobi → `run`; 18 oda + Lav Yürek odası gerçekten oynanarak nöbet kazanıldı | PASS | PASS | `kanit/kurulum_mem.log`, `odul_*` |
| K1 | n=2/3/4 odada bir oyuncu baştan kopuk: oda yapay hamleyle bitiyor (takılma 0); kopan dönünce `coop.join` → `over`, `coop.done` payı öbürleriyle eşit (250/227) | PASS | PASS | `kanit/kopma_{mem,pg}.log` |
| K2 | Savaş ortasında kopma → yapay hamle devralıyor → yeni oturumla dönüş: eski hamle numarası `stale`, eski oturum `session-moved`, yeni görünüm tam (n=oda), kısmi görünüm `from` doğru, can değerleri sunucu ile eşit; oda kazanıldı, `coop.done` 4×227 | PASS | PASS | 〃 |
| K3 | **Bütün** oyuncular kopuk: yalnız sunucu süpürmesi (`sweepCoop`) odayı 14–18 süpürmede (7–9 dk) bitiriyor, `credited=1` | PASS | PASS | 〃 |
| K4 | Kopan dönmeden parti yeni odaya geçiyor; kopan `coop.join` → `room-running`; eski odanın payı nöbet bitmeden ödenmiyor, nöbet sonu süpürmesi kopana 227 akçeyi **bir kez** ödüyor, sonra `coop.done` → `done` | PASS | PASS | 〃 |
| C1 | Koşan odada `coop.leave`: oyuncu odadan çıkmıyor (insan kaydı kalıyor), başka savaş (`nobet`, `stage`) `in-battle`, `nobet.leave` `in-battle`; oda kaybedilince ceza çekilene de yazılıyor (`by.lost=1`, parti kaybı 1) → **savaştan kaçış yok** | PASS | PASS | `kanit/cekilme_{mem,pg}.log` |
| C2 | Üst üste 3 kayıp odada (her birinde bir oyuncu çekiliyor) parti 3. kayıpta düşüyor (`failed:true`), 4. `coop.join` `party-failed`, tekli nöbet `closed` (SRI-01'in ortak oda karşılığı **yok**: ortak odada çekilme cezasız değil) | PASS | PASS | 〃 |
| C3 | Lobide `coop.leave`: oyuncu odadan çıkıyor, yeri yapay müttefik; çekilene oda sonucu yazılmıyor (ama paralel tekli savaş açabiliyor → NBT-02 FAIL) | PASS | PASS | 〃 |
| O1 | Kazanılan nöbet, nöbet süresi içinde: 5 oyuncu × 8–10 paralel `nobet.claim` + `coop.done` (son odada kopan dahil) + 4 eşzamanlı süpürme, iki sunucu: her katılan **tam 1 sandık** (mavi, 60.487 akçe + 40 yakut) ve **tam 1 oda payı**; hiç katılmayan `no-chest`/`not-member`; ikinci tur hepsi ret | PASS (n10) | PASS (n8) | `kanit/odul_*_kazan_ici_*` |
| O2 | Aynısı nöbet bittikten sonra (+16 dk; süpürme payı da öder) n=10/20 | PASS | PASS | `kanit/odul_*_kazan_sonra*` |
| O3 | Kaybedilen nöbet: `nobet.claim` `no-chest` ("Nöbet başarısız oldu"), oda payı 100 akçe bir kez; nöbet sürerken `not-over` | PASS | PASS | `kanit/odul_*_kaybet_*` |
| B1 | **Gerçek Chromium** (paketli istemci, sunucu kipi) ortak odada: otomatik odaya çekilme, `context.setOffline(true)` ile ağ kesildi; sunucu tarayıcının 4 sırasını zaman aşımıyla oynadı, oda kazanıldı; ağ açılınca istemci ZAFER sonucunu gösterdi (+227 akçe), `coop.done` tam 1 kez, sunucu hatası 0 | PASS | – | `kanit/tarayici_kopma2_mem.{json,log}`, `tarayici2_*.jpg` |

## Bulgu ayrıntıları
### NBT-01 (DUSUK) — Kopuk oyuncu tam pay alıyor
- Yer: `oyun-son/shared/coop.js:287-297` (`coop.done`: pay = `res.d / 40 / humans.length`, `humans` lobiye giren herkes), nöbet sandığı `nobet.js` (`by[pid].wins ≥ 1` → sandık).
- Tekrar: `node _opus_denetim/betik/kopma.mjs mem|pg` (K1).
- Beklenen (tartışmalı): hiç hamle yapmayan üyenin payı azalmalı ya da odadan düşmeli. Gerçek: K1'de n=2 odada kopan oyuncu 14 yapay hamleye karşın 250 akçe, diğeriyle eşit; ödül sandığı da kazanmaya sayılıyor.
- Öneri: ürün kararı. İstenirse insan hamlesi sayısı 0 olan üyeye `done` payını vermemek ya da yarıya indirmek; sandık hakkı için en az bir insan hamlesi şartı.
- Bağımsız (yeni). REV04 etkisi: HAYIR.

### NBT-02 (ORTA) — Aynı kahraman eşzamanlı iki nöbet savaşında: parti katkısı katlanıyor
- Kaynak SHA: ürün bd6491ac (izole kopya `k2-nobet` ile `diff -r` boş). Ölçüm 13.12, koordinatör.
- Yer: `oyun-son/shared/coop.js:300` (lobide `coop.leave` yalnız `humans` kaydını siler), `coop.js` oda başlangıcı (eksik gerçek üye partinin kayıtlı kahramanıyla **yapay müttefik** olur), `shared/nobet.js:290-295` (`nobet.sync forStart` yalnız odanın `humans`'ındaki oyuncuyu engeller; ret metni "…veya lobiden ayrıl" bu yolu açıkça önerir), `nobet.js:264-276` (`after`: tekli savaş sonucu `partyOf(pid)` partisine `credit` ile yazılır), `nobet.js:234-247` (`credit`: `pw[party] += w`).
- Tekrar: `node _opus_denetim/betik/nbt02.mjs mem 3` ve `DATABASE_URL=postgres://korant@127.0.0.1:55451/korant_test node _opus_denetim/betik/nbt02.mjs pg 3` (cwd izole kopya kökü; PG: `PGDIR=/tmp/pgk/nbt02 PGPORT=55451 bash test/sunucu/pg-hazirla.sh`). **RC 0 / 0.**
- Adımlar: 3 oyuncu (savaşçı/büyücü/suikastçı, sv 55) nöbete kayıt. **T (dürüst taban):** üçü aynı odaya girer, oda oynanır. **S:** L lobiye girer ve `coop.leave`; öbür ikisi girer; lobi süresi dolunca oda başlar; oda 6 hamle koşarken L sırayla 3 gerçek tekli nöbet savaşı oynar (`battle.start{mode:'nobet'}` → kör tohumlu `battle.act` → `battle.finish`); sonra oda bitirilir.
- Beklenen: bir kahraman aynı anda tek nöbet savaşında yer almalı; çekilen oyuncunun birimi odada kalıyorsa tekli savaş açılmamalı (ya da odadaki kopyası çıkarılmalı). Parti katkısı oyuncu sayısıyla sınırlı kalmalı.
- Gerçek (mem ve PG aynı):
  - Odanın kurulumunda L'nin kahramanı `{ai:true, cls:'warrior', name:'S0…', atk:1450, hp:6551}` — tam güçlü kopya; oda kazanıldı (+3 dalga).
  - Oda `run` durumundayken L'nin 3 tekli savaşı `ok`, hepsi zafer, her biri +3 dalga, **enerji farkı 0**, savaş başına 245–396 akçe.
  - Parti `pw`: **T = 3, S = 12**; L kişisel kaydı `w:9, wins:3, d:33.372` (dürüst üyeler `w:3`).
  - L oda payını alamıyor (`coop.done` → `not-member`), odadaki iki üye alıyor.
- Etki: nöbetin parti kotası (pay 54 dalga) ve Lav Yürek'e erişim, oyuncunun lobiden çıkıp paralel tekli oynamasıyla hızlanıyor; aynı kahraman iki savaşta sayılıyor. N kişilik partide N−1 kişi çıkarsa oda N−1 yapay kopya + 1 insanla sürer, buna N−1 tekli akış eklenir (okuma ile çıkarım; 1 çekilenle ölçüldü). Sandık haftalık sınırlı olduğu için çift sandık yok; ekonomi etkisi tekli savaş akçesiyle sınırlı.
- Kanıt: `kanit/nbt02_mem.log`, `kanit/nbt02_pg.log`.
- Öneri: oyuncu o nöbet diliminde koşan bir odanın `setup.party`'sinde yer alıyorsa (yapay müttefik olarak da) tekli `nobet` başlatmayı `in-battle` ile reddet; ya da lobiden çıkan oyuncunun birimini odaya hiç koyma (genel yapay müttefik kullan). `nobet.sync` ret metnini buna göre düzelt.
- Bağımsızlık: bu oturum ortak oda/nöbet kodunu yazmadı. REV04 etkisi: HAYIR.

### NBT-03 (BILGI) — Ortak odada Otomatik tercihi
- 12.12 koşusu (`kanit/tarayici_kopma_mem.*`, RC=124) tarayıcı savaş ekranında olduğu hâlde hiç hamle yapmadığı için zaman aşımına uğradı (`tarayici_1_savas.jpg`: sıra sayacı açık, Otomatik kapalı). Test betiği eksiğiydi: 13.12'de `#bauto` tıklanarak yeniden koşuldu → PASS (B1). Ürün davranışı: `combat.js:507` öğretici dışında `dd_oto` ile açılması beklenir; ortak odada açılmadı (`otoOnce.auto=false`). Oyuncu sırasını kaçırırsa 30 sn bekleme. Hata sayılmadı; Fable'a bilgi.

## Komut + RC (cwd `scratchpad/k2-nobet`, pg için `DATABASE_URL=postgres://korant@127.0.0.1:55441/korant_test`)
| Komut | RC | Kanıt |
|---|---|---|
| `PGDIR=/tmp/pgk/nobet2 PGPORT=55441 bash test/sunucu/pg-hazirla.sh` | 0 | – |
| `node _opus_denetim/betik/kurulum.mjs mem` | 0 | kanit/kurulum_mem.log |
| `node _opus_denetim/betik/kayip_prob.mjs` (kaybeden oda ön koşulu) | 0 | konsol (lvl 46, q 0 seçildi) |
| `node _opus_denetim/betik/kopma.mjs mem` / `pg` | 0 / 0 | kanit/kopma_*.log |
| `node _opus_denetim/betik/cekilme.mjs mem` / `pg` | 0 / 0 | kanit/cekilme_*.log |
| `node _opus_denetim/betik/odul.mjs mem kazan 10 ici` / `mem kazan 10 sonra` / `mem kaybet 10 sonra` | 0 | kanit/odul_mem_* |
| `node _opus_denetim/betik/odul.mjs pg kazan 8 ici` / `pg kazan 20 sonra` / `pg kaybet 12 ici` / `pg kaybet 20 sonra` | 0 | kanit/odul_pg_* |
| `node _opus_denetim/betik/tarayici_kopma.mjs mem` (12.12) | **124** (betik eksiği, NBT-03) | kanit/tarayici_kopma_mem.* |
| `timeout 540 node _opus_denetim/betik/tarayici_kopma2.mjs mem` (13.12, koordinatör) | 0 (94 sn) | kanit/tarayici_kopma2_mem.* |
| `node _opus_denetim/betik/nbt02.mjs mem 3` (13.12, koordinatör) | 0 | kanit/nbt02_mem.log |
| `PGDIR=/tmp/pgk/nbt02 PGPORT=55451 bash test/sunucu/pg-hazirla.sh` → `DATABASE_URL=postgres://korant@127.0.0.1:55451/korant_test node _opus_denetim/betik/nbt02.mjs pg 3` | 0 / 0 | kanit/nbt02_pg.log |

## BLOCKED / yapılmayan
- Tarayıcı kopması yalnız mem deposunda koşuldu (PG'de sunucu tarafı K1–K4 koşuldu). Tarayıcıda oda koşarken uzun (>30 sn) kopma ve kopukken oda bitmeden dönüş koşulmadı (sahte saatle oda 5 sn'de bitti); HTTP K2 bu yolu kapsıyor.
- `bots:true` (üretim varsayılanı) ile yapay partiler koşulmadı.
- NBT-02 yalnız 1 çekilen oyuncuyla ölçüldü; N−1 çekilme ve gerçek saatli akış hızı karşılaştırması ölçülmedi (sahte saat).

## OPUS2 güncellemesi (13.12)
- Ücretli katılım ve yeniden katılım ölçüldü (`opus2/betik/nbt_ucret.mjs`, mem+PG RC 0/0): ücret paralelde tek (PASS); **NBT-04 ORTA** (alınmamış kazanılmış sandık yeni katılımda kayboluyor, arayüz yolu dahil), **NBT-05 DUSUK** (arayüzde 6 sa 15 dk yeniden katılım yok; bırakılan kayıt geri alınamıyor). Ayrıntı `opus2/RAPOR.md` §2, iş T22.
