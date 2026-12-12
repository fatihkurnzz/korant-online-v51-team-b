# SRI — Seri/otomatik savaş, kaçış/çekilme, DD_KOR varsayılanı (Opus ön denetim)

- Aday kaynak SHA: **d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a** (team-b/batu-devam). Bütün bulgular bu SHA'ya aittir; dosya:satır numaraları izole kopya `k-seri/` (bu SHA) içindir.
- Ortam: Node v22, bellek deposu (MemoryStore) ve PostgreSQL 16 (PGDIR=/tmp/pgk/seri, port 55438; iş sonunda durduruldu). Bütün saldırılar gerçek HTTP ile (`createServer` + `listen`, `test/sunucu/guvenlik-yardim.mjs`). Kayıt yaması yalnız ön koşul için kullanıldı (seviye, yıldız, enerji, akçe, rakip listesi, `depthPrev`, güçlü kahraman kopyası).
- Oyun kodu DEĞİŞTİRİLMEDİ (geçici teşhis değişikliği de yapılmadı).
- Önceki savaş denetimi (SAV-01..07) tekrarlanmadı. SAV-02'nin (eksik hamleyle `battle.finish`) öbür kiplere yayılımı burada ölçüldü ve tabloya yazıldı; yeni kök neden olmadığı için ayrı bulgu açılmadı, yalnız Canlı Meydan için not düşüldü.
- Durumlar: PASS (gerçek koşu) · FAIL · ACIK_RISK (okuma) · BLOCKED · KAPSAM_DISI.

## 0. Özet

| ID | Önem | Başlık | Durum |
|---|---|---|---|
| SRI-01 | ORTA | Kristal Nöbeti: kaybedilmek üzere olan savaş `battle.abandon` ile kapatılınca parti kaybı (`pl`, partyFail=3) ve kişisel `lost` yazılmıyor; girişin bedeli yok, hile puanı yok, sınırsız tekrar. Dürüst oyuncu 3 yenilgide düşüyor, çekilen oyuncu 8 çekilmeden sonra hâlâ ayakta | FAIL (koşu; bellek + PG) |
| SRI-02 | DUSUK | `quick.info` (salt okunur, enerji/hak harcamaz) her çağrıda oyuncu kaydının 5 tam JSON kopyası üzerinde 5 tam savaş oynatıyor: 10–23 ms/istek (ping 1–6 ms); 25 istek/sn/adres frenle tek adres ≈ 0,3–0,5 CPU-sn/sn | FAIL (koşu; ölçüm) |
| SRI-03 | BILGI | Seri savaş kapı kaptanı (`kind: 'gate'`) aşamalarını da kabul ediyor (yalnız `boss` yasak); belge metni "3 yıldızlı aşama" diyor, tasarım niyeti belirsiz | Koşu |
| — | — | `battle.sweep` / `depth.sweep` / `quick.run` sonucu tamamen sunucuda (`autoPlay`, istemci girdisi yok) | PASS (okuma + koşu) |
| — | — | Tekrar sayısı: 0, −1, 1.5, 11, 1e9, "5", null, [5], {}, "Infinity", "NaN" → hepsi `bad-count`; tier −1/9/"1" → `bad-tier`; boss / 2★ / geçilmemiş / `__proto__` / `constructor` / nesne / dizi aşama → `not-3star`; savaş açıkken → `in-battle` | PASS (koşu) |
| — | — | Paralel ×30 seri savaş (n=10): enerji = koşu × bedel birebir, günlük sefer tavanı 100'de durdu, akçe yanıt toplamı = kayıt farkı; tek sunucu bellek+PG ve İKİ SUNUCU (iki ayrı PgStore havuzu) aynı PG | PASS (koşu) |
| — | — | Paralel ×30 `quick.run` (güçlü kahraman, iki sunucu): 1 zafer + 29 `hav-cd`, enerji tek bedel | PASS (koşu) |
| — | — | `depth.sweep`: `depthPrev` istemciden yazılamıyor (ek alan yok sayıldı), `depth ≥ depthPrev` → `no-sweep`; paralel ×20 iki sunucu → derinlik 0→40 tam `depthPrev`'de durdu, enerji 40×8 birebir | PASS (koşu) |
| — | — | Seri savaş CPU: tek istek n=10 en kötü 54 ms duvar / 112 ms CPU (PG), `depth.sweep` n=10 en kötü 41 ms; bedel enerjiye ve günlük 100 sefere bağlı → DoS büyütmesi yok | PASS (koşu) |
| — | — | Kaçış tablosu (17 kip × dürüst / çekilme / eksik bitirme) — §2 | koşu |
| — | — | DD_KOR varsayılanı kör; istemci gövde/başlık/sorgu ile zayıf kipi seçemiyor | PASS (koşu) |

---

## 1. Seri / otomatik savaş yolları

### 1.1 Okuma
- `battle.sweep` (`oyun-son/shared/game.js:280–300`), `depth.sweep` (`game.js:302–322`), `quick.run` (`oyun-son/shared/kesifops.js:92–104`): üçü de `startBattle(...)` → `p.battle = null` → `MODES.*.settle(p, b, autoPlay(setupOf(b)).summary, env)`. Sonuç sunucunun kendi `autoPlay`'inden; istemciden yalnız aşama/tekrar sayısı alınır → istemciye güven yok. İksir harcanmaz (`armPots` çağrılmaz).
- Bedel: her koşu `startBattle` → `MODES.stage.build` / `depth.build` içinde enerji düşer; `FARM_MODES` için `daily.farmRuns` +1; döngü her adımda `farmRuns ≥ 100`, enerji, çanta denetler. Boss aşaması `def.kind === 'boss'` ile yasak (`game.js:285`); kapı kaptanı yasak değil (SRI-03).
- `busy(p)`: açık savaşta seri yok. `havCd` ortak bekleme `startBattle`'da (seri de geçer).
- Paralel istekler: `dispatch` sürüm kilidiyle yazar; çakışmada yeniden dener, tükenirse `conflict` döner (PG'de 30 paralelde 20 `conflict` — tutarsızlık değil, istek reddi).

### 1.2 Koşu (kanıt: `kanit/seri_mem.log`, `kanit/seri_pg.log`, `kanit/seri_cpu_mem.log`, `kanit/seri_cpu_pg.log`, `kanit/par2_mem.log`, `kanit/par2_pg.log`)

| Deneme | Bellek | PG | İki sunucu (PG) |
|---|---|---|---|
| sweep ×30 paralel n=10, enerji 999 | 10 ok + 20 `farm-daily-cap`; 100 koşu; enerji 999→399 (beklenen 399) | 7 ok + 23 `conflict`; 70 koşu; 999→579 (beklenen 579) | 10 ok + 20 `conflict`; 97 koşu; 999→417 (beklenen 417); akçe yanıtı 209 035 = kayıt farkı |
| sweep ×30, enerji 40 | 1 ok (6 koşu), 40→4 | aynı | — |
| sweep + quick.run + battle.start karışık ×30 | enerji 60→0 = 10 koşu × 6 | 1 start, 6 enerji | sweep+start+depth: tutarlı (bellek 100 koşu; PG 1 start, kalanı `in-battle`) |
| quick.run ×30 (güçlü kahraman) | — | — | 1 zafer + 29 `hav-cd`, enerji 6 (tek bedel) |
| depth.sweep ×20 (n=10, depthPrev 40) | 0→40, 320 enerji | — | 0→40, 320 enerji, 1 `conflict` |
| depth.sweep `{n:1, depthPrev:999, depth:0}` | ek alanlar yok sayıldı, `depthPrev` 30 kaldı | aynı | — |

- Eşya: PG iki sunucu koşusunda yanıt 109 eşya, çantaya 108 girdi: çanta 120 sınırında 1 eşya `dusted` (toza çevrildi, `util.js:23`) — tasarım, bulgu değil.
- CPU (güçlü kahraman, kazanılan uzun savaşlar): sweep n=10 17–54 ms duvar / 25–112 ms CPU; depth.sweep n=10 23–41 ms; quick.run 11–21 ms; ping 1–6 ms. Seri savaş adres freni (25/sn) + enerji + günlük 100 sefer ile sınırlı → **DoS büyütmesi yok (PASS)**.

### SRI-02 — DUSUK — `quick.info` her salt okunur çağrıda 5 tam savaş oynatıyor
- Dosya:satır: `oyun-son/shared/kesifops.js:86–89` (`quick.info` → `havProbe`), `kesifops.js:73–83` (`HAV.probes` = 5 kez `JSON.parse(JSON.stringify(p))` + `startBattle` + `autoPlay`), `kesif.js:28` (`probes: 5`), `kesifops.js:116` (`KESIF_READ_ONLY`).
- Tekrar: `cd k-seri/sunucu && node ../_opus_denetim/betik/seri_cpu.mjs [pg]` ve `node ../_opus_denetim/betik/seri.mjs [pg]` (adım 7).
- Beklenen: salt okunur arayüz bilgisi ucuz olmalı (ya da sonuç önbelleklenmeli); bedelsiz istek ping düzeyinde CPU harcamalı.
- Gerçek: güçlü kahramanla `quick.info` 9–23 ms/istek (bellek ve PG), ping 1–6 ms. 50 ardışık istek: quick.info 307–332 ms CPU, ping 95–120 ms CPU (zayıf kahramanda yoklama ilk yenilgide kesiliyor; güçlü kahramanda 5 savaşın hepsi oynanıyor). Enerji/hak harcamaz, savaş açmaz, adres freninden (25/sn) başka sınırı yok → tek adres ≈ 0,3–0,5 CPU-sn/sn; birkaç adres tek çekirdeği doyurur. Ayrıca kayıt büyüklüğüyle doğrusal (her yoklama tüm kaydın JSON kopyası).
- Kök neden: arayüz bilgisi için gerçek koşu yolundaki yoklamanın aynısı kullanılıyor; sonuç `(p.lvl, eşya sürümü, hedef aşama)` değişmeden aynı olduğu hâlde önbelleklenmiyor.
- Çözüm: yoklama sonucunu `p.hav.probe = { key: hash(hedef, kahraman/eşya sürümü, ENGINE_V), ok }` olarak sakla, `quick.info` yalnız önbelleği okusun; yoklamayı yalnız `quick.run`'da (bedelli yolda) çalıştır; derin kopya yerine yalnız `startBattle`'ın okuduğu alanları kopyala. Fable REV04'ten etkilenir mi: HAYIR.
- Durum: FAIL (ölçüm; etki DUSUK — kimlikli istek, frenli).

### SRI-03 — BILGI — Seri savaş kapı kaptanı aşamalarını kabul ediyor
- Dosya:satır: `game.js:285` (`def.kind === 'boss'` yalnız boss'u eler); `pvpcalc.js:19` metni "3 yıldızlı aşama".
- Koşu: `battle.sweep {stage:'1-5'}` (`kind: 'gate'`, 3★) → `ok runs=1 wins=1` (`kanit/seri_mem.log` 1_sweep_girdi `kaptan`). İlk geçiş ödülleri yalnız ilk kez verildiği için ekonomik etki görülmedi.
- Öneri: tasarım niyeti kaptanları serbest bırakmaksa belge metnine yaz; değilse `def.kind !== 'mob'` denetimi. Fable REV04: HAYIR.

---

## 2. Kaçış / çekilme — kipler arası tablo

Betik `betik/kacis.mjs` (bellek: `kanit/kacis_mem.log` + düzeltilmiş tekrar `kanit/kacis_mem_2.log`; PG: `kanit/kacis_pg.log` + `kanit/kacis_pg_2.log`). Her kipte üç ayrı oyuncu:
- **H** dürüst: oto seçimle sonuna kadar `battle.act` → `battle.finish`.
- **A** çekilme: 2 hamle → `battle.abandon`.
- **F** eksik bitirme (SAV-02 tekniği): önce doğrulanmış bir ısınma savaşı (hesap "bu sürümde doğrulanmış", `staleFree` penceresi kapalı), sonra 2 hamle → `battle.finish`.
A ve F'den sonra aynı kipe hemen yeniden giriş denendi (yeniden zar / savescum).
Not: oyunda ayrı bir "geri çekil" eylemi yok; tek terk eylemi `battle.abandon` (`game.js:271–278`). Yenilgi yalnız `RATED_ABANDON = {arena, live}` (`game.js:40`) için yazılıyor.

| Kip | Giriş bedeli (savaş başında düşer) | Dürüst yenilgide yazılan | A: abandon | F: eksik finish | Yeniden giriş (A/F sonrası) | Değerlendirme |
|---|---|---|---|---|---|---|
| Meydan (arena) | günlük bilet | losses +1, kan davası, (savunana +3) | **yenilgi yazıldı** (losses +1, forfeit) | `battle-rejected`, losses yazılmadı, +30 puan | ok (bilet kalırsa) | A doğru; F = SAV-02 (bilinen) |
| Canlı Meydan (live) | günlük bilet | `arena.live` (kLive=0 → puan 0), sezon/kan davası kaydı | **yenilgi yazıldı** (forfeit, kan davası) | `battle-rejected`, kayıt yok, +30 puan | ok | A doğru; F = SAV-02'nin Canlı Meydan'a yayılımı (puan zaten 0; yalnız sezon/kan davası kaydı inkârı) |
| Sancak (banner) | günlük hak (5) | puan/şan (yenilgide de pozitif) | ödülsüz kapandı, hak yandı | ret, +30 | ok (hak kalırsa) | Kaçış avantajsız (yenilgi ödülü > 0) |
| Hisar kuşatması (siege, pencere dışı) | haftalık hak (3) | skor/şan (yenilgide de pozitif: 250) | ödülsüz, hak yandı | ret, +30 | ok (hak kalırsa) | Avantajsız. Hisar penceresi (`weekly.hisar`) ayrı koşulmadı; kod yolu aynı (okuma) |
| Anıt (anit) | günlük hak | lose ödülü (akçe+şan) | ödülsüz, hak yandı | ret, +30 | ok | Avantajsız |
| Kül Kulesi (kule) | enerji + sefer | ilerleme yok | ödülsüz, enerji yandı | ret, +30 | ok | Avantajsız |
| Yeraltı Ocağı (depth) | enerji + sefer | ilerleme yok | ödülsüz, enerji yandı | ret, +30 | ok | Avantajsız |
| Boss (ilk geçiş öncesi) | enerji(0)/sefer | teselli akçesi (günde 5) | ödülsüz | ret, +30 | ok (tasarım: serbest deneme) | Avantajsız |
| Boss (günlük) | günlük boss hakkı | teselli | ödülsüz, hak yandı | ret, +30 | **boss-done** | Doğru |
| **Kristal Nöbeti (nobet, tekli)** | **YOK** | **parti `pl` +1, kişisel `lost` +1 (3'te parti düşer)** | **hiçbir şey yazılmadı, puan 0** | ret, +30, `pl` yazılmadı | **ok (sınırsız)** | **SRI-01 FAIL** |
| Dünya Baskını (baskin) | günlük hak (3) | hasar katkısı/şan (yenilgi yok) | ödülsüz, hak yandı | ret, +30 | ok (hak kalırsa) | Avantajsız |
| Akın (akin) | günlük hak (3) | en iyi skor saklanır | ödülsüz, hak yandı | ret, +30 | ok | Avantajsız (en iyi skor kuralı zaten var) |
| Gök Yarığı (rift) | günlük hak | parça (dalga sayısı kadar) | ödülsüz | ret, +30 | ok | Avantajsız |
| Avcı Seferi (well) | günlük hak | taş/dalga | ödülsüz | ret, +30 | ok | Avantajsız |
| Mühürlü Oda (seal) | Mühür Taşı | %25 akçe | ödülsüz, taş yandı | ret, +30 | ok (taş varsa) | Avantajsız |
| Oba Avı (clanboss) | günlük hak (1) | hasar (yenilgi yok) | ödülsüz | ret, +30 | **daily-limit** | Doğru |
| Taş Yemini (yemin) | YOK | yok (yenilgi bedelsiz, tasarım "free retries") | iz yok | ret, +30 | ok (sınırsız) | Tasarım gereği serbest deneme; çekilme yenilgiden farksız → bulgu değil |

Sonuç: **Hak/enerji iadesi hiçbir kipte yok** (bedel girişte düşüyor; abandon iade etmiyor) → hak tüketen kiplerde yeniden zar (savescum) avantajı yok. Yenilginin bedeli olan ama girişin bedeli olmayan tek kip Kristal Nöbeti (SRI-01). F yolu her kipte aynı: savaş ödülsüz kapanır, doğrulanmış hesapta +30 puan (yeni hesapta ilk 5 kez 0, SAV-02 `staleFree`).
Dürüst oyun sağlaması: ilk koşuda Sancak "too-fast" ve Kuşatma "rejected" verdi — sebebi betiğin hamle aralığının kısalığı ve test yardımcısının eksik `setupOf`'u idi (oyunun `modes.js setupOf`'u ile ve 4 sn aralıkla tekrar koşuldu: Sancak 3 puan zafer, Kuşatma 250 skor; `kacis_mem_2.log`, `kacis_pg.log`). Bulgu değildir.

### SRI-01 — ORTA — Kristal Nöbeti'nde kaybedilen savaştan bedelsiz çekilme: parti kaybı yazılmıyor, sınırsız tekrar
- Dosya:satır: `oyun-son/shared/game.js:40` (`RATED_ABANDON` yalnız arena/live), `game.js:271–278` (`battle.abandon` öbür kiplerde yalnız `p.battle = null`), `oyun-son/shared/modes.js:506–531` (nöbet `build`'inde bedel yok — yalnız `N.n++`; `settle` `lost: 1`), `oyun-son/shared/nobet.js:264–277` (`after` yalnız `battle.finish`'te çalışır → `credit` → `d.pl[party]++`, `by.lost++`), `nobet.js:187–189` (`g.failed = g.lost >= partyFail (3)`).
- Tekrar: `cd k-seri/sunucu && node ../_opus_denetim/betik/nobet_kacis.mjs [pg]` ve `node ../_opus_denetim/betik/kacis.mjs [pg] nobet`.
- Beklenen: başlamış ve terk edilmiş nöbet savaşı yenilgi sayılmalı (V51 "çekilme yenilgidir" kuralının nöbete karşılığı) ya da giriş bir bedel/hak tüketmeli.
- Gerçek (`kanit/nobet_kacis_mem.log`, `kanit/nobet_kacis_pg.log`, `kanit/kacis_mem_2.log`, `kanit/kacis_pg_2.log`):
  - Dürüst oyuncu: yenilgi, yenilgi, yenilgi → belge `pl {"0":3}`, `by.lost 3`, `p.nobet.over = 1`, 4. giriş `closed` (parti düştü).
  - Çekilen oyuncu (takım canı %50'nin altına inince `battle.abandon`): 8 çekilme → belge `pl {}` (PG'de önceki koşudan kalan 1), `by` yok, `p.nobet.over = 0`, hile puanı 0, girişler hâlâ açık.
  - Tablodaki A yolu: abandon sonrası belge değişmedi, yeniden giriş `ok`.
- Etki: Kör tohumda her hamlenin nonce'u hamle kaydından sonra açıklandığı için istemci savaşın gidişatını görür; kötü gideni bırakıp iyi gideni bitirerek yalnız zaferleri raporlar → partisinin 3 kayıpla düşmesini (ve düşen partinin payının ayaktakilere bölünmesini, `stateOf`) engeller, nöbetin `lost` sonucunu ve sandık (Mavi/Yeşil; Köz/Yakut) kazanma olasılığını etkiler. Bedeli yalnız zaman (15 dk pencere).
- Kök neden: nöbette giriş bedelsiz ve kayıp yalnız `battle.finish` → `settle` → `after` yolunda yazılıyor; `abandon` bu yolu atlıyor ve `RATED_ABANDON` nöbeti kapsamıyor. F yolu (eksik finish) da `pl` yazmıyor (yalnız +30 puan).
- Çözüm: `nobet`'i "çekilme = yenilgi" kümesine al: `battle.abandon`'da nöbet için `settle(p, b, {winner:'B', wave: 0, kills: [], bossDamage: 0, …})` ile `out.nobet.lost = 1` üret ve `after` kancasının `battle.abandon` sonucunu da işlemesini sağla (ya da `after` içinde `action.type === 'battle.abandon' && b.mode === 'nobet'` → `credit(..., {w:0, d:0, lost:1})`); aynısını replay reddi (`cheat`) için de uygula (SAV-02 düzeltme ailesi). Ortak oda (coop) yolunda zaman aşımı oto hamle yaptığından kaçış yok (okuma). Fable REV04'ten etkilenir mi: HAYIR (sunucu/shared kuralı); istemci "terk" düğmesi metni BELKI.
- Durum: FAIL (koşu; bellek + PG).

---

## 3. DD_KOR=0 zayıf kip — varsayılanın kör olduğu ve istemcinin seçemediği

- Okuma: `sunucu/sunucu.mjs:56` `KOR = String(opts.kor ?? process.env.DD_KOR ?? '1') !== '0'`; `envOf` (`sunucu.mjs:57`) `kor: KOR`, `dev: false`, `guard: true` sabit; istek gövdesi `dispatch(..., j, envOf(req, {acct}))` ile ayrı tutuluyor → eylem argümanları env'i değiştiremez. `battle.start` `b.kor`'u yalnız `env.kor`'dan yazar (`game.js:224`).
- Koşu (`betik/kor.mjs`; `kanit/kor_varsayilan.log`, `DD_KOR` tanımsız, `kor` seçeneği verilmeden):

| İstek | b.kor | istemcinin kazanan listesiyle `battle.finish` |
|---|---|---|
| düz | 1 | `battle-rejected` (liste yok sayıldı) |
| gövdede `kor:0` | 1 | `battle-rejected` |
| gövdede `kor:false, dev:true, guard:false` | 1 | `battle-rejected` |
| başlık `X-DD-Kor: 0`, `X-DD-Dev: 1` | 1 | `battle-rejected` |
| sorgu `/api/act?kor=0&dd_kor=0` | 1 | `battle-rejected` |

- Karşılaştırma (`kanit/kor_0_karsilastirma.log`, `DD_KOR=0`): b.kor yok, istemci listesi kabul edildi (`ok, win=true`) — zayıf kip yalnız sunucu ortam değişkeniyle açılıyor (G-02'de belgeli).
- Sonuç: **PASS** — varsayılan kör; istemci zayıf kipi seçemiyor.

---

## 4. Yürütülen komutlar ve RC (kök: `k-seri/`)

| # | Komut | RC | Kanıt |
|---|---|---|---|
| 1 | `cd sunucu && node ../_opus_denetim/betik/seri.mjs` | 0 | `kanit/seri_mem.log` |
| 2 | `cd sunucu && node ../_opus_denetim/betik/seri_cpu.mjs` | 0 | `kanit/seri_cpu_mem.log` |
| 3 | `cd sunucu && node ../_opus_denetim/betik/kacis.mjs` (17 kip) | 0 | `kanit/kacis_mem.log` (nöbet saati ve ırk dengesi hatalı; düzeltildi) |
| 4 | `cd sunucu && node ../_opus_denetim/betik/kacis.mjs siege,banner,nobet,yemin,live` (modes.js setupOf, 4 sn aralık, nöbet kaydı 13:16) | 0 | `kanit/kacis_mem_2.log` |
| 5 | `env -u DD_KOR node ../_opus_denetim/betik/kor.mjs` | 0 | `kanit/kor_varsayilan.log` |
| 6 | `DD_KOR=0 node ../_opus_denetim/betik/kor.mjs` | 0 | `kanit/kor_0_karsilastirma.log` |
| 7 | `PGDIR=/tmp/pgk/seri PGPORT=55438 bash test/sunucu/pg-hazirla.sh` | 0 | DATABASE_URL=postgres://korant@127.0.0.1:55438/korant_test |
| 8 | `DATABASE_URL=… node ../_opus_denetim/betik/seri.mjs pg` | 0 | `kanit/seri_pg.log` |
| 9 | `DATABASE_URL=… node ../_opus_denetim/betik/seri_cpu.mjs pg` | 0 | `kanit/seri_cpu_pg.log` |
| 10 | `node ../_opus_denetim/betik/par2.mjs` / `DATABASE_URL=… node ../_opus_denetim/betik/par2.mjs pg` (iki sunucu) | 0 / 0 | `kanit/par2_mem.log`, `kanit/par2_pg.log` |
| 11 | `DATABASE_URL=… node ../_opus_denetim/betik/kacis.mjs pg` | 0 | `kanit/kacis_pg.log` (bazı oyuncular `faction-full` — nüfus dengesi, önceki PG koşularının sancak ağırlığı) |
| 12 | `DATABASE_URL=… node ../_opus_denetim/betik/kacis.mjs pg nobet,baskin,akin,rift,well,seal,clanboss,yemin` (ırk geri dönüşlü) | 0 | `kanit/kacis_pg_2.log` (0 HATA) |
| 13 | `node ../_opus_denetim/betik/nobet_kacis.mjs` / `… pg` | 0 / 0 | `kanit/nobet_kacis_mem.log`, `kanit/nobet_kacis_pg.log` |
| 14 | `su postgres -c "pg_ctl -D /tmp/pgk/seri stop"` | 0 | durduruldu |

## 5. Yapılamayanlar / başlanmayan kapsam
- Hisar kuşatması **pencere içi** (`hisarOpen`, `weekly.hisar`, `pend.hisar`) ayrı koşulmadı; pencere dışı kuşatma koşuldu, abandon/finish yolu aynı kod (okuma) → ACIK_RISK değil, kapsam notu.
- Destan bölüm savaşları ve Dev Solucan (öğretici) koşulmadı: girişleri bedelsiz, ödül yalnız ilk zaferde, yenilgi bedelsiz (okuma) → yemin ile aynı sınıf.
- Ortak (coop) nöbet odası kaçışı koşulmadı: `coop.leave` yalnız lobide üye siler (`coop.js:300`), koşan odada zaman aşımı oto hamle oynar (SAV coop yarış koşusu) → okuma ile kaçış yolu yok.
- Canlı düello için gerçek iki istemcili eşleşme yok; Canlı Meydan rakibi kayıt yamasıyla (`liveOpp`) verildi (eşleşme akışı bu görevin dışında).
- Tarayıcı/istemci (`combat.js`) tarafı ve "terk" arayüzü değerlendirilmedi (Fable REV04 kapsamı).
- Ana depo çalışma ağacı (`/home/user/korant-online-v51-team-b`) bu SHA'dan farklı dosyalar içeriyor (game.js, modes.js, nobet.js farklı; kesifops.js yok); bütün ölçümler izole kopya (aday SHA) üzerindedir.

## Koordinatör doğrulaması (Opus)
- SRI-01 kaynaktan doğrulandı: `shared/game.js:40` `RATED_ABANDON = new Set(['arena', 'live'])`; Nöbet kaybı yalnız `nobet.js:264` `after` kancasında `battle.finish` için yazılıyor, `battle.abandon` bu yolu atlıyor. KABUL (ORTA).
- Ajanın "ana depo çalışma ağacı adaydan farklı" notu beklenen durum: ana depo ağacı rapor dalıdır (main tabanlı), aday değildir; bütün ölçümler aday SHA kopyasında.
