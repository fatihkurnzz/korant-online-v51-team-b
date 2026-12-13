# OPUS2 — hedefli ek teknik sınır denetimi (DeepSeek DS-12/14/21/22/23 + açık maddeler)

- Görev: `team-b/integration` `docs/B_KOORDINASYON/DEEPSEEK_26_HIPOTEZ_VE_DEVAM_GOREVLERI_2026-12-13.md` §OPUS2. Pinler doğrulandı: ürün `team-b/batu-devam` = **`bd6491aca9c1eabffa1282868ceeeb4df7bd1720`**; önceki Opus teslimi `690b52b2`.
- Koşu kopyası `scratchpad/k2-nobet` (bd6491ac ile `oyun-son/` `diff -r` boş; koşular sonunda yeniden doğrulandı: değişiklik yok). Kaynak okuması `scratchpad/son` (bd6491ac çalışma kopyası).
- Ortam: Node 22, PostgreSQL 16 (`PGDIR=/tmp/pgk/opus2 PGPORT=55452`, iş sonunda durduruldu), iki `createServer` örneği aynı depoya (mem: tek MemoryStore; pg: iki PgStore havuzu). Sahte saat. Oyun kodu değiştirilmedi. Grafik denetimi yok, gizli holdout yok.
- Tekrarlanmayanlar (geçerli): NBT-01/02/03, HSR, MYD, UZN, PGB, PG 30/30, üç motor 1.320 savaş, 90 ses ölçümü.
- Bağımsızlık: bu oturum nöbet, posta, seçim, klan, Tüccar/dükkân ve RNG kodunu yazmadı. Alt ajan kullanılmadı.

## Özet
| ID | Kaynak hipotez | Durum | Önem | Kısa sonuç |
|---|---|---|---|---|
| DS-12 | Ortak RNG ödül/savaş/UI | **ÇÜRÜTÜLDÜ** (kaynak + koşu) | – | `battle.act` `env.rand` tüketmiyor; ödül akışı ve araya giren 7 ek çekiliş savaş sonucunu değiştirmiyor (35/35) |
| NBT-04 | DS-14 (kapsanmayan kısım) | **FAIL** (mem+PG) | ORTA | Sandığı alınmamış nöbetten sonra yeni nöbete katılım `p.nobet`'i eziyor → kazanılmış sandık kalıcı kayboluyor; arayüz 6 sa 15 dk sonra eski sandığı gizleyip yeni kaydı sunuyor |
| NBT-05 | DS-14 | FAIL (mem+PG) | DUSUK | Arayüz bir nöbetten sonra 6 sa 15 dk yeni nöbete katılım sunmuyor (API 20 dk'da bir kabul ediyor); kayıt döneminde bırakılan kayıt aynı dilime geri alınamıyor ("zaten kayıtlısın") |
| DS-14 öncülü "100k iadesiz" | – | **ÇÜRÜTÜLDÜ** (sözleşme) | – | `ui-nobet.js:64` "Kaydı bırakırsan ücret geri verilmez" — iadesizlik tasarım; 12 paralel katılımda ücret tek (PASS) |
| DS-21 | Oy/yaptırım/nüfus ortak belge | Kısmen doğrulandı → **T01 yeni senaryo** | (T01) | PG'de eşzamanlı oyların %57'si (17/30), hafta dönümünde %60'ı `conflict`; bütünlük ve yasak↔oy tutarlılığı PASS |
| DS-22 | FileStore SIGKILL + ikinci sekme | **ÇÜRÜTÜLDÜ** (kaynak) | – | İki kusur farklı kiplerde (`api.js:188` `LOCAL ? local : remote`); aynı sayfada birleşemez. KAY-01 ve KAY-03/04 ayrı FAIL korunur |
| DS-23 | Çift klan + sezon puanı | Sezon öncülü **ÇÜRÜTÜLDÜ**; gerçek bağ → **T10 yeni senaryo** | (T10) | Meydan sezonu bireysel; ama hayalet üyenin gücü iki klanın gücüne de ekleniyor (+1.148 / +1.154), klan sıralaması ve Hisar aday sorgusu (`-n1`) bu değeri kullanıyor |
| UZN-05 | Asılı çağrı | **Kök bulundu → BILGI (tasarım)** | BILGI | `api.js:38-41,62`: kilit durumunda bekleyen çağrılar bilerek `never()` ile asılı kalıyor; sunucu isteği uygulamadan reddettiği için veri etkisi yok |
| PST-01 | Kişisel posta sözleşmesi | **FAIL** (mem+PG) | ORTA | `mail.send` susturmayı, engel listesini ve spam denetimini uygulamıyor: susturulmuş oyuncu 12/12 posta gönderdi; engellenen oyuncunun postası engelleyene ulaştı ve listede görünüyor; aynı metin 8 kez cezasız |
| KRT-01 | İşlem kurtarma sınırları | **FAIL** (mem+PG) | YUKSEK (T02 kapsam genişlemesi) | Yeniden gönderimde 14 işlemden 8'i ikinci kez uygulanıyor (iksir, Tüccar malı ve silahı, yakut dükkânı, Han çorbası, çark, örs taşı, klan bağışı); kimliğe bağlı 6 işlem doğal olarak tek |

## 1. DS-12 — RNG akışları (ÇÜRÜTÜLDÜ)
- Kaynak: sunucuda `env.rand` her çağrıda `crypto.randomInt` (`sunucu/sunucu.mjs:54`), yerel kipte `crypto.getRandomValues` (`js/api.js:129`); paylaşılan tohumlu üreteç yok. Savaş tohumu başlangıçta `seedOf(env)` (`shared/modes.js:48`), hamle başına sunucu nonce'u (`game.js:235`); ganimet bitişte `env.rand` ile (`modes.js:120,278,301,378-379`). `shared/` içinde `Math.random` yok.
- Koşu: `node betik/ds12_rng.mjs <bd6491ac oyun-son> kanit/ds12_rng.json` → **RC 0**. Gerçek `game.apply` ile 8 kipte 40 kurulum; Kül Kulesi'nin 5 kurulumu ön koşul (`locked`) nedeniyle kurulmadı, 35 savaş ve 854 hamle oynandı. Sayaçlı üreteçlerle: `battle.act` `env.rand` tüketimi **0**, nonce tüketimi = hamle sayısı (854). Aynı başlangıç ve nonce dizisiyle bitişte farklı `env.rand` akışı (A/B) ve araya 7 ek "arayüz" çekilişi (A/C): savaş özeti (zafer, yıldız, XP, tur, dalga) **35/35 aynı**; yalnız ganimet 19/35'te değişiyor (beklenen).
- Çürütme gerekçesi: savaş ve ödül farklı ve bağımsız kaynaklardan besleniyor; ödül çekilişlerinin sayısı savaşı etkileyemiyor. Deterministik ama farklı ödül istismar değildir (koordinasyon notu).

## 2. Kristal Nöbeti ücretli katılım ve yeniden katılım (DS-14 kapsanmayan kısım)
Betik `betik/nbt_ucret.mjs`; `node … mem` RC 0, `DATABASE_URL=postgres://korant@127.0.0.1:55452/korant_test node … pg` RC 0; kanıt `kanit/nbt_ucret_{mem,pg}.log` (iki depoda birebir aynı).

| # | Senaryo | Sonuç |
|---|---|---|
| U1 | 12 paralel `nobet.join`, 2 sunucu | **PASS**: 1 ok + 11 `joined`, akçe −100.000 bir kez, kayıt 1 |
| U2 | Kayıt döneminde `nobet.leave` → aynı dilime `nobet.join` | Ret `joined` ("Bu nöbete zaten kayıtlısın"), ücret iade yok (sözleşme gereği), görünüm `joined:true,left:true`; kilit kalkıyor (başka savaş `ok`); başlangıçta `coop.join`/tekli nöbet `not-joined` → NBT-05 |
| U3 | S1 gerçekten kazanıldı (19 oda, pay 54, Lav Yürek). A sandığını almadan S2 kayıt döneminde `nobet.join` | `ok`, −100.000; `p.nobet` S1 → S2 ezildi; A `nobet.claim` → `no-chest "Nöbet sürüyor"`, S2 bitince `no-chest "Nöbet başarısız oldu"`; **A'nın S1 mavi sandığı (19 zafer, 197.762 hasar) kayboldu**, `nobetW` yazılmadı. Denetim B: sandığını aldı (`blue`), sonra S2'ye katıldı (`ok`) |
| U3-g | S2 kayıt anında `nobet.view` (arayüzün dayandığı görünüm) | A ve B için S1 `done` gösteriliyor, katılım düğmesi yok (`ui-nobet.js:43-45`) |
| U4 | S1 bitişi + 6 sa + 2 dk, sonraki dilimin kayıt dönemi; C ve D sandığını almamış | Görünüm yeni dilim `reg`, `joined:false`, **sandık gösterilmiyor**; C API ile `nobet.claim` → `blue` (yalnız API); D arayüzün sunduğu "Katıl" yolu → `ok` → `nobet.claim` `no-chest` → **D'nin S1 sandığı kayboldu** |

### NBT-04 (ORTA) — Alınmamış nöbet sandığı yeni katılımda kayboluyor
- Yer: `oyun-son/shared/nobet.js:300-311` (`nobet.join` önceki `p.nobet`'in `got`/sandık durumuna bakmadan `p.nobet = {…}` yazar), `nobet.js:328-339` (`nobet.claim` yalnız güncel `p.nobet`'e bakar), `nobet.js:263` (`mySlot`: görünüm eski dilimi yalnız `start + RUN + 6 sa` boyunca gösterir), `js/ui-nobet.js:38,43-45`.
- Beklenen: kazanılmış ödül, oyuncu yeni nöbete katılsa da alınabilir kalmalı; ya da katılım alınmamış sandık varken reddedilmeli/uyarmalı.
- Gerçek: U3 (API) ve U4 (arayüz yolu, 6 sa sonra) iki depoda da sandık kayboldu; oyuncuya uyarı yok.
- Öneri: `nobet.join`'de önceki kayıt kazanılmış ve `got` değilse önce sandığı otomatik ver (ya da posta ile gönder) veya `pending-chest` ile reddet; görünüm alınmamış sandığı süre sınırı olmadan göstersin.
- Bağımsız (yeni). REV04 etkisi: HAYIR.

### NBT-05 (DUSUK) — Yeniden katılım sınırları tutarsız
- Arayüz: nöbete katılan oyuncu, sonuç ekranında 6 sa 15 dk boyunca yeni nöbete katılım düğmesi görmüyor (U3-g; `mySlot` + `ui-nobet.js:43`), oysa kurallar "Her 20 dakikada bir" diyor ve API 20 dk sonra katılımı kabul ediyor (B_S2join `ok`). Kayıt döneminde bırakılan kayıt aynı dilime geri alınamıyor; ret metni "zaten kayıtlısın" yanıltıcı. Ayrılan oyuncu `reg`'de kaldığı için partide yapay müttefik olarak kalıyor (NBT-02 ile aynı yapı, kişisel katkı yazılmıyor).
- Öneri: ürün kararı — sonuç ekranında "Sıradaki nöbet" ve katılım; bırakılan kaydın aynı dilime (ücret yeniden alınarak ya da alınmadan) geri alınması ya da açık ret metni.

## 3. DS-21 — Oy, yaptırım ve nüfus ortak belgeleri
- Kaynak: oy `realm.vote` (`shared/realmops.js:297-311`) oyuncu kaydı + ırkın **tek** `elect/<hafta>:<ırk>` belgesi aynı işlemde; haftanın ilk isteği `nufus` sayaçlarını artırır (`nufus.js:66-81`). Yönetici yasağı `guard.adminBan` (`guard.js:186`) yalnız oyuncu kaydını `amend` eder; susturma ayrı `mute/<pid>` belgesi. Yani gerçek ortak belgeler `elect` ve `nufus`; yaptırım ortak belge değil.
- Koşu: `node betik/ds21_oy.mjs mem 30` RC 0, `… pg 30` RC 0 (`kanit/ds21_oy_{mem,pg}.log`). 2 ırk × aday, her ırkta 15 seçmen (ırk dengesi kapısı `faction-full` nedeniyle dağıtıldı).
  | Senaryo | mem | pg |
  |---|---|---|
  | V1 hafta ortası 30 eşzamanlı oy | 30 ok | **13 ok / 17 conflict** |
  | V1b reddedilenler bir kez yeniden dener | – | 8 ok / **9 conflict** (21/30 oy sayıldı) |
  | V2 hafta dönümünde ilk istek oy (nüfus + elect) | 30 ok | **12 ok / 18 conflict** |
  | V3 12 seçmen için eşzamanlı yasak + oy | 12 yasak, oy `banned`, sayılan 0 | aynı |
  | Bütünlük (elect.total = Σ aday oyu = oy yazılmış seçmen) | PASS | PASS |
- Sonuç: kayıp güncelleme, yarım yazım ve yasaklının oyunun sayılması yok (PASS). Ancak `elect` belgesi T01'deki sıcak belge davranışını gösteriyor: istemci `conflict`'i yeniden denemediği için (`ui-core.js:73`) oy kullanmak isteyen oyuncuların yarıdan fazlası ilk denemede hata görüyor. **Yeni kök değil → T01'e yeni senaryo** (seçim günü/hafta başı oy dalgası).

## 4. DS-22 — FileStore + ikinci sekme (ÇÜRÜTÜLDÜ)
- Kaynak: `js/api.js:188` `const backend = LOCAL ? local : remote;` — yerel kipte oyuncu dünyası tarayıcı `localStorage`'ında (`K_WORLD`, `api.js:96-176`), sunucu kipinde depo üzerinde. Sunucu sayfayı `window.DD_LOCAL = false` ile sunar (`sunucu/sunucu.mjs:64`; `DD_YEREL=1` ise yerel derleme, oyuncu durumu yine tarayıcıda, depo kullanılmaz). Sunucu kipinde ikinci sekme oturumu devralır ve ilk sekme kilitlenir (`api.js:50,62`; canlı: UZN s8a, EKO-04 PASS); istemci anlık görüntüsü depoya yazılmaz, yalnız sürüm denetimli işlemler uygulanır.
- Sonuç: KAY-01 (yerel kip) ile KAY-03/04 (FileStore) aynı oturumda birleşemez; iki ayrı FAIL olarak korunur (T04, T05). Ek koşu gerekmedi (koordinasyon kuralı: "mümkün değilse çürüt").

## 5. DS-23 — Çift klan ve sezon puanı
- Kaynak: Meydan sezon puanı oyuncu başına `arena` dizininde (`pvpops.js`, `clanrules.js:122` `k1: ırk, n1: rating`); klan sezon puanını toplamıyor → "klan bazlı çift sayım" öncülü **çürütüldü**. Oba Avı sıra ödülü `hunt-<gün>-<pid>` posta kimliğiyle oyuncu+gün başına tek (`clanrules.js:130-135`) → çift ödül yok.
- Gerçek bağ: klan gücü `clanPower = Σ members.power` (`clanrules.js:46-47`), dizin `n1`. Hisar aday sorgusu (`hisarops.js:71` `order:'-n1'`), klan arama/sıralama bu değeri kullanıyor.
- Koşu: `node betik/ds23_klan.mjs mem` RC 0, `… pg` RC 0 (`kanit/ds23_klan_{mem,pg}.log`). EKO-01 sıralı yolu (başvuru → kabul → başka klana katılım) ile hayalet üye: Q her iki klanın üye listesinde; **X gücü 690 → 1.838 (+1.148), Y gücü 690 → 1.844 (+1.154)**; dizin sıralaması bu güçlerle.
- Sonuç: yeni kök değil (EKO-01). **T10'a yeni senaryo**: hayalet üyelik klan gücünü iki klanda şişiriyor ve HSR-01'in güç sıralı aday kesimine (T07) girdi oluyor. Düzeltme sonrası testi: hayalet üye oluşmamalı, oluşmuş kayıtlarda güç tek klanda sayılmalı.

## 6. UZN-05 — asılı çağrının kök nedeni (BILGI, tasarım)
- `oyun-son/js/api.js:38-41`: "Kilitliyken hiçbir işlem gönderilmez ve bekleyen çağrılar sonuçlanmaz (arkadaki ekranlar hata göstermez, sunucu yoklanmaz); kilitten yalnızca sayfa yenilenerek çıkılır." `never = () => new Promise(() => {})` (`:41`); sunucu `block` (`session`/`ban`/`stale`) döndürünce `setLock` + `return never()` (`:62`); sonraki çağrılar `lock ? never()` (`:197,216`). Kilit ekranını `ui-guvenlik.js:89` `onLock` çizer.
- Sunucu oturum devrinde isteği uygulamadan 409 ile reddeder (EKO-04 PASS) → veri etkisi yok. UZN-05 **DUSUK → BILGI (tasarım gereği)** olarak düzeltildi. Kalan risk notu: asılı sözler sayfa yenilenene dek bellekte kalır (kilit ekranı tam ekran olduğu için kullanıcı etkisi yok).

## 7. PST-01 (ORTA) — Kişisel posta susturma/engel/spam sözleşmesi
- Yer: `oyun-son/shared/world.js:118-129` `mail.send`: yalnız `mailText` (uzunluk + küfür süzgeci) ve günlük 20 sınırı. Sohbet ve özel mesaj `social.js:64-90` `chatGate` (susturma `:68-69`, yeni hesap `:70-73`, engel `:74-78`, spam `:80-88`) ile korunuyor; `mail.list` (`world.js:142-153`) engellenen gönderenleri süzmüyor (`blockedIds` yalnız sohbette, `social.js:53-60`).
- Tekrar: `node betik/mail_susturma.mjs mem` RC 0, `… pg` RC 0 (`kanit/mail_susturma_{mem,pg}.log`). Susturma `social.adminSocial('mute')` (sunucunun yönetici yolu) ile; istekler arası saat 61 sn ilerletildi (sohbet hız sınırı ayrışsın diye).
- Gerçek (iki depoda aynı): susturulmuşken ırk sohbeti ve özel mesaj `muted`, **kişisel posta `ok` ve alıcıya ulaştı, 12/12 seri gönderim ok**; B, C'yi engelledi → C'nin özel mesajı `blocked`, **postası `ok`, B'nin listesinde görünüyor**; aynı metinle 8 posta cezasız (sohbette yinelenen mesaj susturur).
- Beklenen (bağlayıcı kaynak): engel listesinin anlamı "Bu oyuncuya mesaj gönderemezsin" (`social.js:77`), susturma metni "Sohbetin … kapatıldı". Posta için açık sözleşme yok; engelin postaya uygulanmaması taciz yolunu açık bırakıyor. Hangi denetimin postaya uygulanacağı ürün kararıdır; engel ve susturma için öneri ret.
- Öneri: `mail.send` (ve UZN-03 `mail.nation`) başına `chatGate` benzeri ortak kapı: susturma, engel (`blocksMe`), aynı metin spam sayacı; `mail.list` engellenenleri süzsün.
- Bağımsız (yeni; UZN-03'ün kardeşi). T09'a eklenir. REV04 etkisi: HAYIR.

## 8. KRT-01 (YUKSEK, T02 genişlemesi) — İşlem kurtarma sınırları
- Bağlam: istemci genel işlemleri otomatik yeniden denemiyor (`ui-core.js:73` hata bildirimi), ama yanıt kaybında ya da 20 sn zaman aşımında (`api.js:51` `TIMEOUT`, `AbortController`) sunucunun uyguladığı işlemi "Sunucuya ulaşılamadı" diye bildiriyor; kullanıcı yeniden basınca aynı istek yeniden gider. İstek kimliği yok (KAY-02).
- Tekrar: `node betik/kurtarma.mjs mem` RC 0, `… pg` RC 0 (`kanit/kurtarma_{mem,pg}.json`). Her işlem aynı yükle art arda iki kez (sunucu A sonra B).
  | Sınıf | İşlemler (mem ve PG aynı) |
  |---|---|
  | **CIFT** (ikinci gönderim de uygulandı) | `npc.pot` (akçe −275, iksir +1 tekrar), `npc.buy` malzeme (−900, toz +20), `npc.buy` silah (−420, eşya +1), `shop.buy` (yakut −30, enerji +60), `han.drink` çorba (−500, enerji +35), `wheel.spin` (parça −10 + taş), `anvil.craft` (−200 akçe −10 toz, taş +1), `clan.donate` (−1.000) |
  | **TEK** (kimliğe ya da günlük işarete bağlı, ikincisi ret) | `karaborsa.buy` (`sold`), `daily.gift` (`claimed`), `item.sell` / `item.dismantle` / `market.sell` (`no-item`), `mail.claim` (`no-mail`) |
  | ATLANDI | `market.buy`: betik ilan kimliğini okuyamadı (`no-listing`); kimliğe bağlı olduğu kaynaktan açık ve iki alıcı yarışı EKO'da PASS |
- Değerlendirme: KAY-02 (Tüccar) tek örnek değil; miktar/sayaç tabanlı bütün satın alma ve harcama işlemleri yanıt kaybında ikinci kez uygulanıyor. Değer kaybı oyuncunun aleyhine (çift harcama + çift ürün; ekonomik kazanç yok, istenmeyen harcama).
- Öneri: T02 — istemci her işlem için istek kimliği (`rid`) üretsin ve yeniden gönderimde aynısını kullansın; sunucu oyuncu kaydında son N `rid → sonuç` tutsun (aynı işlemde atomik). Fable sonrası test: `kurtarma.mjs` her satırı **TEK** olmalı.

## 9. Komut + RC (cwd `scratchpad/k2-nobet` = bd6491ac; betikler `_opus_denetim/betik/`)
| Komut | RC | Kanıt |
|---|---|---|
| `node ds12_rng.mjs <son/oyun-son> kanit/ds12_rng.json` (cwd opus2) | 0 | `kanit/ds12_rng.json` |
| `PGDIR=/tmp/pgk/opus2 PGPORT=55452 bash test/sunucu/pg-hazirla.sh` | 0 | – |
| `node nbt_ucret.mjs mem` / `DATABASE_URL=… node nbt_ucret.mjs pg` | 0 / 0 | `kanit/nbt_ucret_*.log` |
| `node mail_susturma.mjs mem` / `pg` (1. mem koşusu saat sabit kaldığı için `chat-fast` verdi; betik saat ilerletmeyle düzeltilip yeniden koşuldu) | 0 / 0 | `kanit/mail_susturma_*.log` |
| `node ds21_oy.mjs mem 30` / `pg 30` (ilk denemeler `faction-full` ve `adminBan` env hatasıyla betik düzeltildi) | 0 / 0 | `kanit/ds21_oy_*.log` |
| `node ds23_klan.mjs mem` / `pg` | 0 / 0 | `kanit/ds23_klan_*.log` |
| `node kurtarma.mjs mem` / `pg` (ilk koşuda 3 satır ön koşul eksiği; enerji ve satıcı eşyası eklendi) | 0 / 0 | `kanit/kurtarma_*.json` |
| `pg_ctl -D /tmp/pgk/opus2 stop -m fast` | 0 | – |

## 10. Yapılmayan / sınırlar
- `market.buy` kurtarma satırı ölçülmedi (betik ilan kimliği); `ahir.feed`, `npc.scroll`, `clan.buy`, `anvil.upgrade`/`reforge`, `skill.add` matriste yok (kaynak deseni aynı aileye işaret ediyor, ölçülmedi).
- DS-21 yasak↔oy yarışında sıra hep "yasak önce" çıktı (doğrudan depo çağrısı HTTP'den hızlı); ters sıra ölçülmedi. Tasarım gereği sonucu değiştirmez: önce yazılan oy geçerli kalır.
- NBT-04 arayüz yolu sunucu görünümü (`nobet.view`) ve `ui-nobet.js` kaynağıyla kanıtlandı; tarayıcıda tıklanarak koşulmadı.
