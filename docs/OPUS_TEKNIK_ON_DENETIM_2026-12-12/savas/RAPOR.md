# SAV — Savaş motoru determinizmi, replay ve sunucu otoriteli savaş istismar dayanıklılığı (Opus ön denetim)

- Aday kaynak SHA: **d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a** (team-b/batu-devam). Bütün bulgular bu SHA'ya aittir.
- Ortam: izole kopya `k-savas/`, Node v22.23.5, PostgreSQL 16 (PGDIR=/tmp/pgk/savas, port 55435; iş sonunda durduruldu).
- Oyun kodu DEĞİŞTİRİLMEDİ. Replay hassasiyeti için `oyun-son/shared/battle.js` kopyasında GEÇİCİ hata enjekte edildi ve her denemeden sonra
  geri alındı (son sha256 `7e4cc8ea…a092` = özgün). Ön koşul hazırlığı için kayıt yaması (seviye, rakip listesi, acts doldurma) kullanıldı;
  saldırıların kendisi gerçek HTTP (`createServer` + `listen`) üzerinden yapıldı.
- Kapsam dışı: denge/tasarım (Neon), grafik/animasyon (Fable REV04).
- Durum etiketleri: PASS (gerçek koşu), FAIL, ACIK_RISK (okuma), BLOCKED, KAPSAM_DISI. Her maddede "okuma" / "koşu" ayrımı yazılıdır.

## 0. Özet tablo

| ID | Önem | Başlık | Durum |
|---|---|---|---|
| SAV-01 | YUKSEK | Anıt savaşında hamle kaydı sınırı 100 008: tek hesap oyuncu kaydını ~1,7 MB'a şişirip her isteği 80–145 ms'lik CPU/PG yüküne çeviriyor (DoS büyütme) | FAIL (koşu) |
| SAV-02 | ORTA | Puanlı Meydan'da "çekilme = yenilgi" kuralı, eksik hamleyle `battle.finish` çağrısıyla aşılıyor; yeni hesapta ilk 5 kaçış tamamen puansız | FAIL (koşu) |
| SAV-03 | ORTA | Replay sabit kayıtları güncel motor sürümlerini (v91–v93) ve kör tohum (nonce) yolunu kapsamıyor; v91+ dalına enjekte edilen hata hiçbir uyum testinde yakalanmadı | FAIL (koşu) |
| SAV-04 | ORTA | `battle.act` hamleyi motorda doğrulamadan kalıcı yazıyor: yasa dışı hamle geri alınamaz, savaş ödülsüz kapanır ve (doğrulanmış hesapta) 30 hile puanı yazılır | FAIL (koşu; tasarım riski) |
| SAV-05 | ORTA | `coop.act` istemcinin `c` dizisini normalize etmeden odaya yazıyor: hamle başına ~60 KB çöp, oda belgesi ve her `coop.view` yanıtı büyüyor | FAIL (koşu) |
| SAV-06 | DUSUK | Motor başlığındaki "yalnız + − × ÷ round/floor" iddiası yanlış: `Math.log` (battle.js:190) ve `Math.exp` (meydan-denge.js) kullanılıyor; 1 ULP sapma ölçümde sonucu değiştirmedi | ACIK_RISK (koşu ile büyük ölçüde hafifletildi) |
| SAV-07 | BILGI | Meydan rakip anlık görüntüsü liste alma anındadır (savaş sırasında rakip eşya değiştirse etkisi yok; ama eski liste süresiz saklanabilir) | Okuma |
| — | — | Determinizm: 1320 gerçek kurulum, 5 süreç / 5 bayrak, nonce açık+kapalı, JSON gidiş-dönüşü ve savaş ortası saklama → birebir aynı | PASS (koşu) |
| — | — | Tohum/gelecek zar sızıntısı yok (yalnız kayıtlı hamlelerin nonce'u açıklanıyor) | PASS (koşu) |
| — | — | Paralel `battle.start` ×20 (enerji tek düşüyor), savaş ortasında start (in-battle), paralel `battle.finish` ×20 + `abandon` ×5 (tek sonuç) — bellek ve PG | PASS (koşu) |
| — | — | Ortak oda: sıra dışı / başkası adına hamle, `coop.act` ↔ zaman aşımı yapay hamlesi yarışı, `coop.done` ×8 paralel — bellek ve PG | PASS (koşu) |
| — | — | Motor tur tavanı / sonsuz döngü: en uzun savaş 42 ms (jitless 159 ms); `battle.finish` en kötü 90 ms | PASS (koşu) |
| — | — | v90 replay kaydının kaynağı: 868623c'den yeniden üretildi → 256/256 birebir | PASS (koşu) |

---

## 1. Determinizm

### 1.1 Statik tarama (okuma)
- `battle.js` ve motorun içe aktardığı modüllerde (`rng, skills, content, items, rules, mana, paths, meydan-denge, report, katki`) `Math.random`, `Date.now`, `new Date`, `performance`, `crypto` YOK. Rastgelelik yalnız `rng.js` (mulberry32, `Math.imul`, `>>>`).
- Nesne anahtar yinelemesi: motorda yalnız `Object.keys(WEAPON_CLASS)` (sabit literal, tamsayı olmayan anahtar → ekleme sırası, belirlenimci). `Set` yalnız üyelik için (`new Set(targets)`), yinelenmiyor. `meydan-denge.js` `Map` yalnız arama tablosu.
- `sort`: karşılaştırıcılar eşitlikte 0 döndürebilir (`ratio(a)-ratio(b)`, `a.hp-b.hp`); ES2019'dan beri `Array.prototype.sort` kararlıdır (spec) → motorlar arası aynı. battle.js:468 açıkça indeksle bağ kırıyor.
- Kayan nokta: hasar zinciri `Math.round/floor` ile tamsayıya iniyor; ancak **`Math.log` (battle.js:190, v91 `gx/gq`) ve `Math.exp` (meydan-denge.js:79, 234, 247, 263, 296, 304; `duelMultSpec`)** kullanılıyor → SAV-06.
- `toFixed`/`localeCompare` motorda yok (bots.js:32 `localeCompare` yalnız kurulum üretiminde, sunucuda çalışır; kurulum JSON olarak saklandığı için replay'i etkilemez).
- `autoChoice()` canlı savaşta `this.calm`'ı değiştiriyor (yan etki); yalnız sonraki oto seçimleri etkiler, replay'e girmez. Koşu B/C yolu bunu doğruladı (istemci yolu = sunucu replay'i).

### 1.2 Gerçek koşu — PASS
- Kurulum: `betik/kurulum.mjs` gerçek `game.apply(battle.start)` ile 1320 kurulum (arena 174, stage 174 [13 aşama × 3 kademe], akin 173, anit 151, well 131, depth 109, seal 107, yemin 107, banner 87, rift 86, kule 21), seviye 12–65, iki halk, hepsi `setup.v = 93`.
- `betik/determinizm.mjs`: her kurulumda (A) canlı Battle + karışık politika (%10 Can iksiri, %5 Mana iksiri, %40 rastgele yasal yetenek/hedef, kalan oto) + hamle başına rastgele 32 bit nonce; (B) kurulum+hamle+nonce **JSON gidiş-dönüşünden** sonra `replay()`; (C) savaşın ilk yarısı `p.battle` biçiminde JSON'a yazılıp okunur, kalan hamleler eklenip `replay()`. A=B=C olay akışı sha'sı + özet + olay sayısı.
- Sonuç: 28 401 hamle, 0 uyuşmazlık. Ayrı süreçler: normal ×2, `--jitless`, `--no-opt --max-semi-space-size=1`, `--predictable` + `TZ=Pacific/Kiritimati LANG=tr_TR.UTF-8` → **hepsinde toplam sha `6c26c66a89f36e95…6230`** (kanıt `kanit/det_*.txt|log`). Nonce kapalı koşu (`det_nz0`) da 0 uyuşmazlık.
- Sınır: yalnız V8 (Node 22) ölçüldü. Tarayıcı motorları (JSC/SpiderMonkey) burada koşturulamadı → SAV-06 ACIK_RISK.

### SAV-06 — DUSUK — Motor başlığındaki tamsayı/temel işlem iddiası yanlış; `Math.exp/log` platforma bağlı olabilir
- Dosya:satır: `oyun-son/shared/battle.js:3` (iddia), `battle.js:190` (`Math.log`), `oyun-son/shared/meydan-denge.js:79,234,247,263,296,304` (`Math.exp`).
- ECMAScript `Math.exp/log` için doğru yuvarlama şart koşmaz; V8 fdlibm kullanır, JSC sistem libm'ini kullanabilir (iOS webview). İstemci savaşı yerelde oynatıyor; kör kipte otorite sunucuda, ama istemci farklı bir akış gösterebilir.
- Tekrar: `node _opus_denetim/betik/ulp_pertub.mjs exp|log|both oyun-son _opus_denetim/kanit/kurulumlar.json <cikti> 1` (ULP_DOWN=1 aşağı yön).
- Gerçek: 70 650 `Math.exp` ve 144 748 `Math.log` çağrısının sonucu +1 ULP (ve ikisi birlikte −1 ULP) oynatıldı → 1320 savaşın hiçbirinde olay akışı değişmedi (`kanit/ulp_*.log`, `cmp` AYNI). Risk pratikte düşük; bit eşitliği yine de garanti değil.
- Çözüm: başlık yorumunu düzelt; `duelMultSpec`/`gx` için tablo/yaklaşım (ör. sabit noktalı exp, ya da sonucu 1e-9'a yuvarlama) ve bir tarayıcı (WebKit Playwright) çapraz koşusu. Fable REV04'ten etkilenir mi: HAYIR.

---

## 2. Replay sistemi

### 2.1 Ne doğruluyor (okuma + koşu)
- `test/uyum/replay_kayit.mjs` 4 dosyadaki (v11, v19, v82, v90; 1024 kayıt; kipler arena, stage(yalnız 1-1), banner, anit, depth, kule, well, siege) kaydı güncel motorda kendi `setup.v`'siyle oynatır; özet sha + tam olay akışı sha + olay sayısı eski motorunkine eşit olmalı. Temel koşu: 1024/1024 (`kanit/replay_temel.json`).
- Kendi kendini doğrulama riski: kayıtlar eski kaynaktan (`git archive <commit>`) üretilmiş, test güncel motorla karşılaştırıyor → döngüsel değil. **Kaynak doğrulaması:** bu depoda yalnız v90'ın kaynak commit'i (868623c) var; `kayit_uret.mjs` ile yeniden üretildi → **256/256 kayıt birebir aynı** (`kanit/v90_yeniden.json.gz`). v11 (6284692), v19 (3063678), v82 (c3ed1c3) commit'leri bu depoda yok (geçmiş bağımsız) → yeniden üretilemez, kökeni doğrulanamaz.
- Hamleler yalnız `autoPlay` (manuel seçim, iksir, nonce yok).

### 2.2 Hassasiyet (geçici hata enjeksiyonu, geri alındı)
| Enjeksiyon (battle.js) | replay_kayit | ls93_olay | savas_otorite |
|---|---|---|---|
| `K_DEF 120→121` (bütün sürümler) | **yakaladı** (977/1024 hata, rc=1) | — | — |
| `DAMP_AT 20→21` (yalnız v91+ grup savaşı) | YAKALAMADI (1024/1024, rc=0) | rc=0 | rc=0 |
| kör tohum `rekey` sabiti `0xc2b2ae35→…37` (v91+ nonce yolu) | YAKALAMADI | rc=0 | rc=0 |
| `LS93.A=false` (v93 tek öldürücü olay) | YAKALAMADI | **yakaladı** (rc=1) | rc=0 |

### SAV-03 — ORTA — Replay uyum testleri güncel üretim motorunu (v91–v93) ve nonce yolunu sabitlemiyor
- Dosya: `test/uyum/replay_kayit.mjs`, `test/uyum/kayitlar/` (yalnız v11/v19/v82/v90), `battle.js:245` (`rekey`), `battle.js:51` (`DAMP_*`).
- Motor 1…93 arasında ~50 farklı sürüm kapısı içeriyor (`v>=2,3,…,19,31…65,90,91,92,93`; ayrıca `v===44`); sabit kayıt yalnız 4 noktada. Bugün üretilen savaşların hepsi v93 + nonce; motorda bir sonraki değişiklik v91–v93 dallarını (Yorgunluk, grup kutsama, yarış disiplini, katkı kaydı, kör tohum yeniden anahtarlama, son karşılık) sessizce değiştirirse hiçbir test kırılmaz. Güncelleme sırasında açık kalan kör savaşın sunucu replay'i **hata vermeden farklı sonuç** üretir (staleBattle yalnız `!r.ok` ise devreye girer).
- Tekrar: `sed -i 's/Math.imul(this.nzI, 0xc2b2ae35)/Math.imul(this.nzI, 0xc2b2ae37)/' oyun-son/shared/battle.js; node test/uyum/replay_kayit.mjs oyun-son; echo $?` → 0 (geri al!).
- Beklenen: rc≠0. Gerçek: rc=0. Kanıt: `kanit/replay_hata_{kdef,damp,rekey,ls93}.json`.
- Çözüm: v93 kaydı (`kayit_uret.mjs … V93`) — manuel/rastgele yasal hamle, iksir ve **nonce listesiyle**; her motor yükseltmesinde önceki üretim sürümünün kaydını zorunlu kıl (CI: `ENGINE_V` değiştiyse yeni kayıt dosyası şart); aşama çeşitliliği (1-1 dışı, boss, kademe 1–2), akin/rift/seal/yemin/destan kipleri. Fable REV04: HAYIR.

---

## 3. Sunucu otoritesi (DD_KOR=1 varsayılan) — gerçek HTTP

Betik: `betik/http_savas.mjs` (bellek: `kanit/http_savas_mem.log`; PG: `kanit/http_savas_pg.log`).

| Deneme | Sonuç |
|---|---|
| `battle.start` yanıtı | tohum (`seed`) açık (tasarım: tohum tek başına işe yaramaz), `acts=[]`, `nz=[]`; `guard/fin/sess` gizli. `battle.act` yanıtı yalnız `{nz,i}`; state'te `nz` uzunluğu = kayıtlı hamle sayısı → **gelecek zar sızmıyor (PASS)**. Okuma: her hamle kendi nonce'uyla yeniden anahtarlandığından (battle.js:245–247) önceki nonce'u bilmek sonraki hamlenin zarını vermez; iksir hamlesi de yeniden anahtarlar. |
| Paralel `battle.start` ×20 | 1 başarı, 19 `in-battle`, enerji 999→993 (tek bedel) — bellek ve PG **PASS** |
| Savaş ortasında yeni start | `in-battle` **PASS** |
| Dürüst savaş sonrası `battle.finish` ×20 + `abandon` ×5 paralel | tam bir sonuç (bellekte finish kazandı, PG'de abandon kazandı → ödülsüz kapandı; çift ödül yok) **PASS** |
| Hamlesiz `finish` | `battle-rejected`, savaş kapandı **PASS** |
| Hamleleri 0 ms arayla kaydedip hemen `finish` | `battle-too-fast`, +40 puan **PASS** |
| Geçersiz/başkasının/var olmayan yetenek, iksirsizken iksir, yanlış hedef | `battle.act` hepsini **kabul edip kaydetti**; `finish` → `battle-rejected` → SAV-04 |
| Puanlı Meydan çekilme | `abandon` = yenilgi (losses +1) ✓; ama eksik listeyle `finish` → SAV-02 |
| Anıt hamle sınırı | 100 008 → SAV-01 |
| Sonuç/ödül sunucuda | `finish` istemci listesini yok sayıyor (savas_otorite.test 4/4 + koşu) **PASS** |

### SAV-01 — YUKSEK — Anıt savaşında hamle kaydı 100 008'e kadar büyüyebiliyor; tek hesapla CPU/PG büyütmeli DoS
- Dosya:satır: `oyun-son/shared/game.js:234` (`b.acts.length >= (b.turnCap || 400) + 4*POT.cap`), `oyun-son/shared/modes.js:628` (Anıt `turnCap: 100000`), `guard.js:84` (`publicState` → `p.battle` her yanıtta), `game.js:228–237` (hamle motorda denenmeden yazılır).
- Gerçek Anıt savaşı ölçümde en çok 9 oyuncu hamlesi sürüyor (20 raunt sınırı; `kanit/det_A.txt`); sınır ~11 000 kat fazla. `battle.act` savaş bitmiş olsa bile `['x']` gibi çöp hamleyi kabul ediyor.
- Tekrar: `cd sunucu && node ../_opus_denetim/betik/act_buyuk.mjs [pg]` (acts'i yama ile N'e doldurur — saldırgan aynı şeyi N adet `battle.act` ile yapar; `http_savas.mjs` 7. adım 15 000 hamleyi gerçekten HTTP ile yazdı: doğrusal ~19 bayt/hamle).
- Gerçek (`kanit/act_buyuk_{mem,pg}.log`):

| acts | bellek act ms | PG act ms | yanıt bayt | PG ping ms |
|---|---|---|---|---|
| 0 | 3,3 | 12,2 | 9 KB | 9,7 |
| 10 000 | 15,1 | 29,7 | 179 KB | 27,5 |
| 50 000 | 44,2 | 101,3 | 859 KB | 72,4 |
| 100 000 | 81 | 143,7 | **1,71 MB** | 112,4 |

- Etki: kayıt dolduktan sonra o hesabın HER isteği (ping dahil) ~1,7 MB JSON serileştirme + PG'ye 1,7 MB yazım. API freni 25 istek/sn/adres → tek adres ≈ 2–3,5 CPU-sn/sn (2 çekirdekli sunucu doyar) ve ~40 MB/sn PG yazımı. Savaş süresiz açık bırakılabilir; doldurma süresi frende ~67 dk. Bitirme reddi yeni hesapta puansız (SAV-02/04 ile aynı `staleFree` penceresi).
- Beklenen: hamle sınırı gerçek savaş uzunluğuna yakın (ör. kip başına `min(turnCap, gerçek tavan)`), bitmiş savaşa hamle reddi. Gerçek: 100 008.
- Çözüm: `battle.act`'te sınırı `Math.min(b.turnCap, 600) + 4*POT.cap` gibi sabit bir tavana bağla (Anıt için raunt × kahraman sayısı); hamleyi kaydetmeden önce sunucu tarafında `replay` ile motorda dene (SAV-04 ile birlikte; savaş bitti ise `over` reddi); `p.battle.acts/nz`'yi yanıtta yalnız `battle.*` işlemlerinde gönder. Fable REV04: HAYIR.

### SAV-02 — ORTA — Puanlı Meydan'da yenilgiden kaçış: eksik hamleyle `battle.finish`
- Dosya:satır: `game.js:260` (`!r.ok` → `cheat` → kayıt yazılmaz), `guard.js:151` (`punish` savaşı `p.battle=null` ile ödülsüz/sonuçsuz kapatır), `guard.js:19,146` (`staleFree: 5` — hesapta bu sürümde doğrulanmış savaş yoksa ret puansız), `game.js:271–276` (yalnız `abandon` yenilgi yazar).
- Tekrar: `cd sunucu && node ../_opus_denetim/betik/http_savas.mjs [pg]` → adım 6 / 6b.
- Beklenen: kaybetmek üzere olan oyuncu savaşı yenilgisiz kapatamamalı (V51 Fable kuralı "çekilme yenilgidir").
- Gerçek: `abandon` → losses 0→1 (doğru). Aynı hesapta yeni Meydan savaşı, 2 dürüst hamle, sonra `battle.finish` (kalan hamleler yok) → `battle-rejected`, savaş kapandı, **losses 1'de kaldı**, bedeli 30 hile puanı (günde 10 erir → sürekli ~3 günde bir kaçış). **Yeni hesapta** (bu derlemede doğrulanmış savaşı yok) 5 kaçışın hepsi **0 puan**, losses 0 (`kanit/http_savas_{mem,pg}.log` 6b). Her sunucu derleme değişikliğinden sonra da, ilk doğrulanmış savaşa kadar 5 puansız ret hakkı yeniden doğar.
- Etki: yenilgi sayacı/sezon `sl`, Kan Davası kaydı ve savunana giden +3 savunma puanı + ırk yarışı puanı (pvpops.js:184) inkâr edilir. `ARENA_PTS.kLoss=0` olduğundan saldırganın kendi puanı zaten düşmüyor; etki rakip ve istatistik tarafında.
- Çözüm: puanlı kiplerde (`RATED_ABANDON`) replay reddi/hız reddi de `abandon` ile aynı yenilgi yerleşimini yapsın (ret + işaret korunarak); `staleFree` puansızlığı puanlı kiplerde uygulanmasın. Fable REV04: HAYIR.

### SAV-04 — ORTA — `battle.act` hamleyi motorda doğrulamadan kesin olarak kaydediyor
- Dosya:satır: `game.js:228–237` (yalnız biçim denetimi), `game.js:258–260`.
- Tekrar: `http_savas.mjs` adım 2 (var olmayan yetenek `['olmayan_yetenek',0]`, iksirsiz `['@hp',0]`, geçersiz hedef `[skill,9999]`).
- Gerçek: üçünde de `battle.act` `ok:true` + nonce; hamle geri alınamaz (`act-locked`); `finish` → `battle-rejected`, savaş ödülsüz kapanır, enerji/hak yanmış olur. Yeni hesapta puansız; doğrulanmış hesapta her biri +30 puan (SAV-02 koşusu 30 gösterdi) → istemci–sunucu küçük bir uyumsuzluğunda (bekleme süresi, mana, hedef öldü) dürüst oyuncu 4 savaşta 1 günlük yasağa (100 puan) ulaşabilir. Ayrıca SAV-01'in ön koşulu (bitmiş savaşa sınırsız çöp hamle).
- Çözüm: `battle.act` kaydetmeden önce sunucuda `replay(setup, acts, …, nz)` + `validate` ile hamleyi dene (maliyet: savaş başına O(n²) ama n ≤ ~60; ya da `Battle` durumunu önbellekte tut); geçersizse `bad-action` dön, hiçbir şey yazma. Fable REV04: BELKI (istemci hamle gönderimi `combat.js` tarafında).

### Ortak oda (coop) — `betik/coop_yaris.mjs`, `betik/coop_cop.mjs`
- 4 oyunculu Kristal Nöbeti odası (guvenlik.test b) düzeneği). Her turda: sırası gelen oyuncudan 6 eşzamanlı aynı-`i` hamle (farklı hedefler), diğer 3 oyuncudan onun yerine hamle; süre sınırında (turnAt−1 / turnAt+1, 0–8 ms gecikmeyle) eşzamanlı `coop.view` ile zaman aşımı yapay hamlesi tetikleme.
- Sonuç (bellek 18 tur, PG 24 tur): her turda tam bir hamle yazıldı (dağılım: sahip kazandı 11/10, oto kazandı 8/14), başkası adına hamle 0, çift ilerleme 0, oda replay'i her turda geçerli; `coop.done` ×8 paralel × 4 oyuncu → her oyuncuya tam bir ödül (227 akçe), oda `credited:1` (`kanit/coop_yaris_{mem,pg}.log`) — **PASS**. Okuma: `dispatch` çakışmada aynı `env.now` ile yeniden dener; `coop.act` `i !== acts.length` ve `now >= turnAt` reddiyle zaman aşımıyla aynı adımı yazamaz.

### SAV-05 — ORTA — `coop.act` istemci dizisini normalize etmeden odaya yazıyor
- Dosya:satır: `oyun-son/shared/coop.js:275` (`room.acts.push({ c, by: k, … })`; `battle.act` ise `norm` ile [kimlik, hedef]'e indirger).
- Tekrar: `cd sunucu && node ../_opus_denetim/betik/coop_cop.mjs` (`c = [yetenek, hedef, 'J'×60000]`).
- Gerçek: hamle kabul edildi; her hamlede oda belgesi ve `coop.view` yanıtı ~60 KB büyüdü (70 KB → 130 KB → 190 KB; `kanit/coop_cop.log`). `turnCap 420` × 60 KB ≈ 25 MB oda belgesi; her üyenin her yoklaması (`from=0`) bunu taşır.
- Çözüm: `c`'yi `battle.act` ile aynı biçim denetiminden geçirip `[c[0], c[1]]` olarak sakla. Fable REV04: HAYIR.

### SAV-07 — BILGI — Meydan rakip anlık görüntüsü
- Okuma: `world.js:263–276` rakip birimleri `arena.list` anında `p.arena.opp`'a kopyalar; `modes.js:422–431` savaşa bu kopyayı koyar → rakip savaş sırasında eşya değiştirse etkisi yok (doğru). Liste `refresh` yapılmadıkça süresiz saklanır; rakibin eski (zayıf) hâline karşı savaşılabilir (aynı rakibe günde 3 sınırı var). Tasarım kararı; koşu yapılmadı.

---

## 4. Kaynak tüketimi
- Tur tavanı (okuma): `advance` döngüsü `turns >= turnCap` ile biter (v11+ her kipte; `bannerResults` ayrı bütçe); `nextActor` canlı birim yoksa `null` → döngü kırılır; coop `timeouts` 20 adım sınırlı. Anıt `turnCap 100000` ama savaş 20 raunt sınırıyla biter.
- Koşu: 1320 savaşta en uzun tekil savaş (istemci yolu + iki replay) 42 ms (`--jitless` 159 ms, `--no-opt` koşusu 27,5 sn/1320). `battle.finish` en kötü 90 ms (100 000 çöp hamlede erken `bad`-ret; bellek), PG 76 ms. Replay en çok `turnCap + 4·POT.cap` hamle alır; motor hatası olmayan istisna (TypeError) yolu bulunmadı (geçersiz hamleler `BattleError`'a düştü).
- DoS: asıl büyütme SAV-01 (kayıt boyutu) ve SAV-05 (oda boyutu); tek istek CPU'su motor tarafında sınırlı.

---

## 5. Yürütülen komutlar ve RC

| # | Komut (k-savas kökünden) | RC | Sonuç / kanıt |
|---|---|---|---|
| 1 | `node _opus_denetim/betik/kurulum.mjs oyun-son 1320 _opus_denetim/kanit/kurulumlar.json` | 0 | 1320 kurulum |
| 2 | `node _opus_denetim/betik/determinizm.mjs oyun-son …/kurulumlar.json …/det_A.txt 1` (+ det_B; `--jitless`; `--no-opt --max-semi-space-size=1`; `--predictable` + TZ/LANG) | 0 ×5 | aynı sha `6c26c66a…`, 0 uyuşmazlık |
| 3 | aynı, nonce kapalı (`… det_nz0.txt 0`) | 0 | 0 uyuşmazlık |
| 4 | `node _opus_denetim/betik/ulp_pertub.mjs exp|log …`; `ULP_DOWN=1 … both …` | 0 ×3 | akış değişmedi |
| 5 | `node test/uyum/replay_kayit.mjs oyun-son` (temel) | 0 | 1024/1024 |
| 6 | 4 geçici enjeksiyon + `replay_kayit` (her biri geri alındı) | 1 / 0 / 0 / 0 | SAV-03 |
| 7 | aynı enjeksiyonlar + `test/birim/ls93_olay.mjs`, `savas_otorite.test.mjs` | ls93: 1/0/0, otorite 0/0/0 | SAV-03 |
| 8 | `git archive 868623c oyun-son/shared` (salt okuma) + `node test/uyum/kayit_uret.mjs <v90src> V90 …/v90_yeniden.json.gz 4` | 0 | 256/256 birebir |
| 9 | `cd sunucu && node --test --test-concurrency=1 ../test/sunucu/savas_otorite.test.mjs` | 0 | 4/4 |
| 10 | `node test/birim/ls93_olay.mjs oyun-son` | 0 | 11/11 |
| 11 | `cd sunucu && node ../_opus_denetim/betik/http_savas.mjs` (bellek, ANIT_N=6000) | 0 | §3 |
| 12 | `cd sunucu && DATABASE_URL=… ANIT_N=15000 node ../_opus_denetim/betik/http_savas.mjs pg` | 0 | §3 |
| 13 | `cd sunucu && node ../_opus_denetim/betik/act_buyuk.mjs [pg]` | 0 / 0 | SAV-01 |
| 14 | `cd sunucu && node ../_opus_denetim/betik/coop_yaris.mjs [pg]` | 0 / 0 | PASS |
| 15 | `cd sunucu && node ../_opus_denetim/betik/coop_cop.mjs` | 0 | SAV-05 |
| 16 | `PGDIR=/tmp/pgk/savas PGPORT=55435 bash test/sunucu/pg-hazirla.sh`; iş sonunda `pg_ctl -D /tmp/pgk/savas stop` | 0 | — |

(İlk `http_savas.mjs` denemesi kayıt freni nedeniyle rc=1 verdi — `proxy:true` + X-Forwarded-For ile düzeltilip yeniden koşuldu; bulgu değildir.)

## 6. Yapılamayanlar / başlanmayan kapsam
- **BLOCKED:** tarayıcı motorlarında (WebKit/JSC, SpiderMonkey) çapraz determinizm — bu oturumda yalnız Chromium kurulu ve istemci savaşını tarayıcıda oynatmak Fable REV04 entegrasyonuyla çakışabilir; SAV-06 ACIK_RISK kaldı.
- **BLOCKED:** v11/v19/v82 replay kayıtlarının kaynak doğrulaması — kaynak commit'ler bu depoda yok.
- Başlanmayan: Canlı Meydan (`live`, saat penceresi), Sancak/Hisar (`banner/siege`) puan yerleşimiyle kaçış (SAV-02'nin diğer kiplere yayılımı yalnız okumayla: `banner/siege/anit` kaybında da ödül veriliyor, kaçışta kazanç yok); `battle.sweep`/`depth.sweep`/`quick.run` sunucu içi otomatik savaşları (istemci girdisi yok); `DD_KOR=0` zayıf kip (önceki denetimde belgeli, G-02).
- Önceki denetim maddeleri (G-02, G-03) tekrarlanmadı; G-03 kör odası yarış koşusunda dolaylı olarak doğrulandı (nonce'lar yalnız yazılmış hamleler için).

## Koordinatör doğrulaması (Opus)
- SAV-01 kaynaktan doğrulandı: `shared/game.js:234` sınırı `(b.turnCap || 400) + 4 * POT.cap`; `shared/modes.js:628` Anıt `turnCap: 100000`; savaşın motorda bitmiş olup olmadığı denetlenmiyor. YUKSEK (kimlikli tek hesapla kaynak tüketimi). Öneri: kip başına gerçekçi hamle tavanı (Anıt için tur×birim+iksir) ve/veya `battle.act`ta sunucu tarafı ön oynatma ile bitmiş savaşa hamleyi reddetme.
- SAV-04: OPUS teknik görüş — hamle önceden doğrulanmazsa istemci/sunucu uyumsuzluğunun bedeli dürüst oyuncuya hile puanı olarak yansır; staleFree yalnız sürüm farkında korur. SAV-02 ile birlikte "battle.act ön doğrulama" tek düzeltme ailesi.
- `kanit/kurulumlar.json` (16,9 MB) depo için gzip ile sıkıştırıldı; özgün sha256 `kanit/SHA256_kurulumlar.txt`.
