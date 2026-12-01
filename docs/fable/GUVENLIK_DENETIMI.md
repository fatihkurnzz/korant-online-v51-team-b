# Korant Online — Sunucu güvenliği ve ekonomi istismarı denetimi (dal `fable/guv`, 30 Kas 2026)

Kapsam: `sunucu/` (HTTP, kimlik, depolar) ve sunucunun `oyun-son/shared/world.js dispatch` ile çalıştırdığı bütün işlemler.
Yöntem: kod saldırgan gözüyle okundu; her saldırı **gerçek HTTP sunucusuna** (`createServer` + `listen`, ayrıca iki bulguda ayrı
`node sunucu/sunucu.mjs` süreci) istek atılarak denendi. Testler: `test/sunucu/guvenlik.test.mjs` (24 test; yardımcı
`guvenlik-yardim.mjs`), yük ölçümü `test/sunucu/guvenlik-yuk.mjs`. Kayıt yaması (`K.yama`) yalnız ön koşul hazırlığıdır
(seviye, akçe, hesap yaşı, eski savaş kaydı); saldırının kendisi her zaman HTTP'den yapılır.

Dokunulmayanlar (kullanıcı kuralı): savaş motoru (`battle.js`, `meydan-denge.js`, `bots.js`), gerçek ödeme (kapalı kaldı),
+5 koruması / kademe düşme / seviye 65 / `ARENA_PTS.kLoss=0` / premium bonusları / Yakut fiyatları.

## 1. Bulgular ve düzeltmeler

| No | Derece | Bulgu | Yer | Durum |
|---|---|---|---|---|
| G-04 | **P0** (erişilebilirlik) | Kimliksiz **tek istekle sunucu süreci düşüyordu**: `GET /%00` (NUL baytlı yol → `fs.stat` eşzamanlı `TypeError`) ve bozuk mutlak URL (`GET http://[::1 HTTP/1.1` → `new URL` hatası) istek işleyicisinin `async` gövdesinde yakalanmıyordu; Node 22'de yakalanmamış söz reddi süreci kapatır. Ayrı süreçte doğrulandı (istekten sonra sunucu yanıt vermiyor). Sürekli tekrarlanabilir: bütün oyuncular düşer, dosya deposunda son ≤200 ms'lik yazımlar yitebilir. | `sunucu/sunucu.mjs` istek işleyicisi | **Düzeltildi**: işleyici `handle()` içine alındı, her hata `.catch` ile 500'e çevrilir; URL ayrıştırması 400; yolda NUL → 400; `createReadStream` hata dinleyicisi (stat ile okuma arasında silinen dosya da süreci düşürebilirdi). Test: `e) statik dosya sunumu …` (ham soketle 4 vektör + ardından sunucu ayakta). Eski kodla ayrı `node sunucu/sunucu.mjs` süreci her iki istekte de kapandı. |
| G-01 | **P1** | **Yapay pazar arbitrajı** (DD_BOTS=1, sunucuda **varsayılan**): yapay satıcılar adil değerin ×0,7–1,6'sına ilan açıyor, yapay alıcı ise `market.mine`'da ×1,5'e kadar her ilanı %50 olasılıkla alıyordu. "En ucuz yapay ilanı al → ×1,5'e koy → `market.mine` → postayı al" döngüsü ölçümde 8 turda **+77 bin – +131 bin akçe** (yatırılanın ~%80'i) üretti; günde 10 tur (20 pazar işlemi), sınırsız gün. Ayrıca +7 basıp yapay alıcıya ×1,5 satmak Örs bedelinin %50'sini kâra çeviriyordu. | `oyun-son/shared/world.js:58,75,202` | **Düzeltildi**: tablo `BOT_MARKET = { sellLo: 0.7, sellSpan: 0.9, buyHi: 0.7 }`; yapay alıcı tavanı yapay satıcı tabanına eşit (vergi + ilan ücretiyle döngü zarar). Satıcı formülü değişmedi (aynı sayılar). Yapay alıcı ucuz ilanı yine alır (testte doğrulanır). Test: `d) G-01 …` — eski tavanla (×1,5) kalıyor, yenisiyle geçiyor. Not: bir tasarım değeridir; değiştirilecekse `buyHi ≤ sellLo` kalmalı. |
| G-03 | **P2** | **Ortak savaş (Kristal Nöbeti) odasında kör tohum yoktu**: `coop.view` tohumu (`setup`) ve bütün hamleleri veriyor, `coop.act` hamleyi nonce'suz `advance(c)` ile işliyordu. Sıradaki oyuncu her aday hamleyi çevrimdışı oynatıp en iyisini (kritik/kaçınma zarı dahil) seçebiliyordu: daha çok hasar → daha çok akçe (`res.d/40`) ve parti başarısı. | `oyun-son/shared/coop.js`, istemci `oyun-son/js/ui-nobet.js` | **Düzeltildi**: yeni odalar `room.kor=1`; her hamleye (oyuncu ve zaman aşımı yapay hamlesi) hamle yazıldıktan sonra sunucu nonce'u (`ctx.nonce`, yoksa `ctx.rand`) eklenir; `replayRoom` `advance(a.c, a.nz)`; `coop.act` yanıtı ve `coop.view` nonce'ları yalnız yazılmış hamleler için verir. İstemci `combat.js`'in var olan `step` kancasıyla nonce'u motora geçirir. Eski (nonce'suz) oda eski yoldan sürer. Test: `b) G-03 …` (eski kodda öngörü her turda tutuyordu; yenisinde ≥%60 turda tutmuyor) + KORANT_V33/V35 Kristal kabul testleri geçiyor. **Tarayıcıda denenmedi** (aşağıda risk). |
| G-02 | P3 | **Kör öncesi bekleyen savaş**: v91'den önce (ya da `DD_KOR=0` ile) açılmış, hâlâ `p.battle`'da duran savaş `battle.finish`'te istemcinin hamle listesiyle oynatılıyordu; tohum istemcide olduğundan kazanan liste çevrimdışı aranabiliyordu (oyuncu başına tek savaş; yeni savaş bu kipte açılamaz → sürüm düşürme saldırısı **yok**). | `oyun-son/shared/game.js:246` | **Düzeltildi** (küçük): sunucu kör kipteyken (`env.kor && env.guard`) kör olmayan savaş `staleBattle` ile ödülsüz ve **puansız** kapanır (409 stale, yenileme). Yerel tek oyunculu kipte `guard` yok → davranış aynı. Test: `j) G-02 …`. |

Ek küçük değişiklik: `sunucu/sunucu.mjs` başlık açıklamasına `DD_KOR=0` (zayıf kip, yalnız geçiş) ve `DD_BOTS=1`'in yapay pazarı açtığı yazıldı.

### Açık kalan (P3) riskler — kod değişikliği yapılmadı

1. **[SON, 1.12: kapatıldı — ölü kod kaldırıldı]** `guard.js checkShape` (istek biçimi: anahtar sayısı, iç içe nesne, `__proto__`) **tanımlı ama hiçbir yerde çağrılmıyor**; `settings.js` açıklaması ona güveniyor. Bulanık deneme (aşağıda) istismar bulmadı: işleyiciler kendi tür denetimlerini yapıyor, `JSON.parse` `__proto__`'yu kendi alanı yapar (kirletme yok). İstemcinin bütün işlemleri sınanmadan bağlamak meşru isteği kırabilir; ayrı işte bağlanması önerilir.
2. **[SON, 1.12: düzeltildi — artık 413 `too-large` + `Connection: close`; 1 MB üstü bildirilen/gelen gövdede bağlantı kesilir]** 64 KB üstü gövdede 413 gönderilmeden bağlantı kesiliyor (`req.destroy()`); istemci "ağ hatası" görür. Güvenlik etkisi yok.
3. **[SON, 1.12: düzeltildi — yalnız-kullanıcı kilidi (`maxFailUser`) kaldırıldı; kilit kullanıcı+adres (8) ve adres (60) bileşimine bağlı; test `f) B-25`]** Hesap kilitleme DoS: bir kullanıcı adına herhangi adreslerden 30 hatalı giriş, sahibini de 15 dk kilitler (`maxFailUser`). Kaba kuvvete karşı bilinçli ödünleşim.
4. **[SON, 1.12: kısmen — `user-taken` kayıt akışı için kalıyor; alınmış ad da yeni ad gibi scrypt maliyeti öder ve adres başına 6/saat frenine sayılır (test `f) B-25`). Daha güçlü önlem (ör. e-posta doğrulamalı kayıt) bu sürümde yok]** Kullanıcı adı sayımı: `login` var/yok ayrımı vermiyor (aynı kod, ileti, scrypt maliyeti — testte doğrulandı) ama `register` alınmış adda `user-taken` döner (kayıt akışında kaçınılmaz; adres başına 6/saat freni var).
5. Statik sunucu `shared/guard.js`'i de sunuyor (yerel kip için gerekli); hile eşikleri (süre tabanı, puanlar) okunabilir. Açıklamadaki "sunucu bu dosyayı sunmaz" cümlesi doğru değil.
6. Promosyon kodları 32 bit FNV-1a özetiyle istemci dosyasında; ön görüntü üretmek mümkün ama kod hesap başına bir kez ve zaten dağıtılan bir kod → etki yok.
7. **[SON: tasarım kararı, değiştirilmedi]** `fish.reel` zamanlamayı istemciden alır (`ok:true`); `fish.cast` nadirliği önceden söyler. Günlük atış sınırlı; otomasyon avantajı.
8. Ödüllü reklam (`ad.claim`) kapalı (`AD.on=false`, testte `ads-off`); açılırsa SSV doğrulaması gerekir (kodda TODO).
9. Dosya deposu (yalnız geliştirme) 200 ms gecikmeli yazar; çöküşte son onaylanan işlemler geri döner (tutarlı anlık görüntü → kopyalama yok).
10. **[SON: tasarım kararı, değiştirilmedi; üretim kararı kullanıcıda]** `DD_BOTS` sunucuda varsayılan **açık**: yapay pazar/klan/hükümdar dünyası üretimde de çalışır. G-01 kapatıldı ama yapay alıcı, yağmadan gelen eşyayı Tüccar'dan (~adil değerin 1/6'sı) pahalıya (≤ ×0,7) alır; bu tasarım gereği bir akçe kaynağıdır (günde 20 pazar işlemiyle sınırlı). Üretim için `DD_BOTS=0` kararı kullanıcıya bırakıldı.
11. **[SON: Nöbet ortak oda savaşı tarayıcıda yine oynanmadı; yalnız kayıt isteği (`nobet.join` → `closed`) sunucuda görüldü]** G-03 istemci değişikliği (`ui-nobet.js` → `combat.js step`) tarayıcıda oynanarak denenmedi; sunucu tarafı ve Kristal kabul testleri geçti. Eski açık oda nonce'suz sürer.
12. Bekleyen eski savaşın kapanması (G-02) güncellemede savaşı açık kalan dürüst oyuncunun o tek savaşının enerjisini yakar (puan almaz).

## 2. Denenen saldırılar (test başına)

Sonuç: **E** = engellendi (açık yok), **D** = açık bulundu → düzeltildi.

| Grup | Saldırı | Sonuç |
|---|---|---|
| a | `ping`/`daily.gift`/`battle.start`/`battle.finish`/`char.list` gövdesine sahte `akce, yakut, xp, lvl, seed, kor, eng, acts, nz, at, rules, turnCap, win, result, reward, loot, items, premium, dev` | E (kayıt değişmez; savaşta tohum, kip, motor sürümü, başlangıç zamanı sunucunun; sahte bitirme `battle-rejected`) |
| b | 12 kez başlat/terk ile tohum alışverişi | E (her seferinde yeni tohum, enerji geri verilmez; sonuç zaten nonce'a bağlı; puanlı kipte terk yenilgi — `cekilme_yenilgi`) |
| b | İleri/eksi/kesirli/çok büyük/dize adım; 24 paralel farklı hamleyle aynı adım; kaydedilenden farklı hamle; sahte `nz` | E (tek kayıt, tek nonce, `act-locked`, yeniden denemede aynı nonce) |
| b | Nonce tahmini (120 örnek) | E (tekrar yok, ardışık fark dağınık; `crypto.randomInt`) |
| b | Eski savaş kimliğiyle `act/finish/abandon`; başka oyuncunun savaş kimliği; gövdede `pid` | E (kimlik oyuncu başına; yalnız kendi kaydı) |
| b | Ortak savaşta tohumdan ileri bakış | **D (G-03)** |
| c | 24 paralel: günlük ödül, günlük görev, çevrimdışı sandık, çark, karşılama postası, 7 günlük takvim, pazar satış postası eki, Baskın haftalık ödülü (iki oyuncunun 24 paralel girişi + ödül postası 24 paralel), promosyon (işaretli hesap) | E (tam bir kez; bakiye bir kez artar) |
| c | Aynı `battle.finish` ×18 + `battle.abandon` ×6 paralel | E (en çok bir sonuç) |
| d | Premium (tek ücretlik yakut), dükkân, Örs taşı üretimi, Örs yükseltmesi 24 paralel | E (tek başarı, bakiye ≥ 0) |
| d | Aynı eşyayı sat/parçala/pazara koy/Tüccar'a sat/kuşan 25 paralel | E (eşya en çok bir kez tüketilir) |
| d | Pazar: iki alıcı + iptal 30 paralel; Karaborsa aynı raf 24 paralel | E (tek kopya, yalnız alan öder) |
| d | Klan hazinesine iki üyeden 20 paralel bağış | E (kayıp güncelleme yok) |
| d | Yapay satıcı → yapay alıcı arbitrajı | **D (G-01)** |
| e | 16 kötü değer (−1, 0, 0,5, ±1e308, 2^53+2, '1', [1], [], null, true, {n:1}, 'NaN' …) × 14 işlem (anvil, maden takası, nitelik, pazar fiyatı, satış listesi, iksir, bağış, premium, Karaborsa, çevrimiçi sandık, seri savaş, ulufe) + ham `NaN`/`Infinity`/`1e999` | E (hepsi ret, 5xx yok, bakiye aynı) |
| e | `__proto__`/`constructor`/`prototype`/`toString`/`hasOwnProperty` anahtar ve değerleri (18 gövde) | E (kirletme yok) |
| e | 20 000 kat iç içe dizi, 5 000 kat iç içe nesne, 70 KB gövde, bozuk JSON, dizi gövde, GET, bilinmeyen uç, `dev.*` | E (70 KB → 413, SON) |
| e | Statik: `..`, `%2e%2e`, `%2f`, `%5c`, `.git`, `_tasarim` | E |
| e | `GET /%00`, bozuk mutlak URL (ham soket) | **D (G-04)** |
| e | **Bulanık deneme** (betik, rapora ekli sonuç): 186 işlem türü × 21 değer, her istekte 55 alanın hepsi aynı kötü değer (3 927 istek) | E: 0 adet 5xx; bakiye artışı yalnız meşru tek seferlik ödüllerde (günlük ödül, öğretici atlama, sandık, Zafer) |
| f | Boş/kısa/uzun/değiştirilmiş jeton, `Basic` başlığı, çıkış sonrası, 31 gün sonra, şifre değişince bütün oturumlar, başka hesabın karakterini seçme, gövdede `token` ile oturum sabitleme, başka sekme kimliği | E |
| f | 12 hatalı giriş (8'den sonra 429), XFF değiştirerek aşma, kayıt seli (6/saat), ad sayımı (aynı kod/ileti), parola/jeton saklama (scrypt+tuz, SHA-256 jeton özeti) | E (P3-3, P3-4) |
| g | Yakutsuz premium, Gümüş/Platin'i yakutla, süresi dolan premium (yuva bonusu düşer), Platin sürerken Bronz, `/api/pay/*` | E |
| g | `dev.*` (11 tür + büyük harf/boşluk), `admin.*`, `guard.reset`, `pay.grant/refund`, `char.delete`, ödüllü reklam 5 yer, `/api/me dev`, index'te `DD_LOCAL` | E (hepsi kapalı) |
| h | Gövde `now/time/day`, `Date`/`X-DD-Time` başlığı; enerji alanları; sunucu saati 3 sa geri; ertesi gün 20 paralel; savaşta `at:0` ile anında bitirme | E (yalnız sunucu saati; geri alınan saatte artış yok; `battle-too-fast`) |
| i | 20 Örs üretimi + 10 satış paralel → akçe = başlangıç − üretim + satış (bellek, dosya, **PostgreSQL**); bayat sürümle yazım; bozuk dosya | E (kayıp güncelleme yok, bayat ret, bozuk dosya ayrılır) |
| j | v<91 bekleyen savaşı aranmış listeyle bitirme; aynı derlemede kör olmayan savaş; varsayılan kip; `DD_KOR=0` | **D (G-02)**; varsayılan kör; `DD_KOR=0` zayıf kip belgelendi |

## 3. Yük ölçümü

`node test/sunucu/guvenlik-yuk.mjs 50 40`: ayrı süreçte tek sunucu (bellek deposu, `DD_BOTS=1`, istek freni kapalı, kayıt freni için
vekil başlığı), 50 eşzamanlı oyuncu × 40 adım; karışım: ping, posta, günlük ödül, pazar listesi, sıralama, sohbet, görev, çevrimiçi
sayaç, Örs üretimi ve kör savaş (başlat + 8 `battle.act` + terk). Kayıt/karakter hazırlığı ölçülmez.

| Ölçü | Değer |
|---|---|
| İstek / süre | 3 800 istek / 11,7 sn (326 istek/sn) |
| Gecikme p50 / p95 / p99 / en çok | 131 / 311 / 459 / 1 727 ms |
| 5xx + ağ hatası | 0 (oran 0) |
| Sunucu RSS | 138,7 → 195,0 MB (+56 MB; 50 oyuncu + yapay pazar/sohbet belgeleri) |
| Load average (1 dk) | 4,17 → 4,29 (2 çekirdek; makine yeniden başlatılmış, ölçümden hemen önce PG ve testler çalışıyordu) |
| En yavaş tür | `rank.top` p50 151 / p95 407 ms |

Yorum: yük üreteci sunucuyla aynı 2 çekirdeği paylaşıyor ve load average çekirdek sayısının iki katı; gecikmelerin çoğu işlemci
kuyruğudur (5 oyuncuyla p50 ~50 ms). Hata yok; bellek artışı doğrusal ve küçük. Gerçek kapasite için yük üreteci ayrı makinede
koşmalı. (Önceki, yeniden başlatma öncesi koşuda kayıt freni yük betiğini kesmişti; betik düzeltildi, o sonuç kullanılmadı.)

## 4. Çalıştırılan testler (30 Kas 2026, yeniden başlatma sonrası, load ~2–4)

| Komut | Sonuç |
|---|---|
| `DATABASE_URL=… node --test --test-concurrency=1 test/sunucu/guvenlik.test.mjs` | 24/24 geçti (PG testi dahil; ayrı PG kümesi `PGDIR=/tmp/korant-pg-guv PGPORT=55488`) |
| `node --test test/sunucu/savas_otorite.test.mjs` | 4/4 |
| `node test/birim/cekilme_yenilgi.mjs` | geçti 7, kaldı 0 |
| `node test/birim/f002_dev_kapisi.mjs` | PASS (8 denetim) |
| `node test/uyum/replay_kayit.mjs` | 1024/1024 eşit (V11/V19/V82/V90 × 256) |
| PG ile `test/sunucu/sunucu.test.mjs` (calistir.sh 6. adım gibi) | 7/7 |
| Ek: KORANT_V33_KRISTAL, KORANT_V35_KRISTAL_MULTI_ROOM, KORANT_V36_EKONOMI kabul testleri | üçü de geçti (coop.js ve world.js değişikliği) |

`test/calistir.sh`: yeni adım **5e** (5d'nin hemen ardına, 3 satır eklendi).
