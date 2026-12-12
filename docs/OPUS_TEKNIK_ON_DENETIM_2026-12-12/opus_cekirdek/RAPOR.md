# Opus çekirdek teknik inceleme (mimari, dispatch, depo, HTTP, yetki)

Aday: `d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a` (team-b/batu-devam). Yürütücü: Opus (ana oturum). Betikler `betik/`, ham çıktı `kanit/`.
Koşu ortamı: Node v22.23.5, PostgreSQL 16 (yerel izole küme, port 55436), betikler `test/sunucu/guvenlik-yardim.mjs` düzeneğiyle (gerçek HTTP, createServer+listen).

## Mimari özeti (okuma)
- `sunucu/sunucu.mjs` (184 satır): statik sunum + `/api/auth/*`, `/api/me`, `/api/char`, `/api/act`, `/api/nufus`; `/api/pay/*` daima 403 `pay-off`. Kural işletimi `shared/world.js dispatch` (istemcinin yerel kipiyle aynı kod).
- `dispatch` (world.js:576-619): oku → işleyici (oyuncu durumu `p` + paylaşılan belge önerileri `ops`) → `[player(ver), ...ops]` TEK `commit` → çakışmada en çok 4 deneme → `conflict`. Salt-okur işlemler (44 tür) oyuncu kaydını yazmaz, yalnız `ops`.
- Depolar: `MemoryStore` (FileStore temeli) ve `PgStore` aynı anlam: iyimser sürüm (`ver`; `null` = yeni olmalı, `undefined` = koşulsuz). PG commit: `BEGIN`, oyuncular id sırasıyla, belgeler (coll,id) sırasıyla `FOR UPDATE`, `ver:null` için `INSERT … ON CONFLICT DO NOTHING` + satır sayısı denetimi, 40P01/40001 → false (yeniden deneme). Okuma: doğru kurulmuş.
- Kimlik: scrypt N=16384 (eşzamanlılık 4, kuyruk 64), jeton yalnız SHA-256 özetiyle; 30 gün; şifre değişince bütün oturumlar silinir; fren kullanıcı+adres 8 / adres 60 (örnek başına bellek). Oyuncu kimliği (pid) istemciden ALINMAZ: oturum → hesap → `charCurrent`.
- İşlem adı çözümü `Object.hasOwn(WORLD|HANDLERS, type)` (prototip anahtarı ile çağrı yok). `dev.*` ve `char.*` `/api/act`'te reddedilir; `env.dev=false`.

## Gerçek koşular
| Komut | RC | Sonuç |
|---|---|---|
| `node _opus/fuzz.mjs 1|7|13` (197 işlem türü × ~530 düşmanca argüman = 104.607 dispatch/tohum; 24.853 başarılı, 66 tür) | 0 | GameError dışı istisna (sunucuda 500) **0**; başarılı işlem sonrası iki oyuncuda NaN/Infinity ya da negatif para/kaynak **0** → **PASS (sığ bulanık sağlamlık)**. Sınır: tek oyunculu ön koşullar (klan, parti, açık savaş gerektiren yollar az kapsandı). |
| `node _opus/ro_yazim.mjs` | 0 | 44 salt-okur türün yazdıkları: ann/meta(ver null), clan(ver null, yapay klan tohumlama), nseen, realm/nufus; **koşulsuz yazım yalnız `meta/champ`** (chat.peek yoluyla; bkz. OPUS-04). |
| `DATABASE_URL=… node _opus/sohbet_cekisme.mjs 10|30` (2 sunucu örneği, tek PG) | 0 | **OPUS-01 kanıtı**: dolu genel kanalda eşzamanlı yazanların N=10'da %50-60'ı, N=30'da %80'i `conflict` reddi aldı (5 tur tutarlı). |
| `DATABASE_URL=… node _opus/genel_cekisme.mjs 20` (2 örnek, tek PG, yapay dünya açık) | 0 | 20 görünüm işlemi (market.list, arena.list, rank.top, chat.peek, nobet.view, baskin.view, zafer.view, quick.info …) soğuk + sıcak, 20 eşzamanlı oyuncu: **20/20 başarılı, 0 conflict, 0 HTTP 500** → PASS (bu ölçekte). |
| curl statik yol denemeleri (`/%2e%2e/…`, `/shared/../../sunucu/auth.mjs`, `/.git/config`, `/_tasarim/x`) | – | hepsi 404 → PASS (yol kaçışı yok). |

| `node _opus/kosulsuz.mjs 3` (fuzz + başarılı commit'lerde `ver===undefined` paylaşılan yazım envanteri) | 0 | 66 başarılı tür içinde koşulsuz yazımlar yalnız: oyuncunun kendi belgeleri (`seen`, `arena`, `prof`, `ail`, `blk` — oyuncu sürümüyle aynı atomik commit'te, dolayısıyla sıralı) ve `meta/champ` önbelleği, `clanname` silme. **Ödül/kaynak veren hiçbir yol sürüm denetimsiz paylaşılan belgeye yazmıyor.** Yalnız oyuncu kaydını değiştiren ödüller (quest/weekly/monthly/collection/online/kesif claim) oyuncu sürümüyle sıralandığı için yapısal olarak tek kez uygulanır (EKO alt işinin ölçemediği ödül türleri için yapısal gerekçe; paralel canlı koşu yok). |

| `node test/sunucu/guvenlik-yuk.mjs 50 40` ve `200 40` (tek süreç, MemoryStore, yapay dünya açık, fren kapalı; 4 çekirdek) | 0 | 50 oyuncu: 3.800 istek, 1.314 istek/sn, p50 32 / p95 68 / p99 106 ms, 0 hata. 200 oyuncu: 15.200 istek, 1.401 istek/sn (tek iş parçacığı tavanı), p50 79 / p95 176 / **p99 2.697 / max 5.510 ms**, 0 hata, RSS +85 MB. Her işlem türünde p95 ≤ 228 ms; kuyruk seyrek duraksamalardan. BILGI: nihai performans kabulü bu denetimin kapsamı dışında; tek Node süreci ~1.400 istek/sn'de doyuyor, PG ile ölçülmedi. |

## Bulgular

### OPUS-01 · YÜKSEK · Sohbet kanalı budaması eşzamanlı yazımı çakıştırıyor (genel/ırk kanalında mesajların çoğu reddediliyor)
- Yer: `oyun-son/shared/world.js:369-370` (`chat.send`: kanal `CHAT.keep`=60'ı aşınca en eski mesajı `del(ctx,'chat',r.id)`).
- Tekrar: `export DATABASE_URL=$(PGDIR=/tmp/pgk/x PGPORT=55436 bash test/sunucu/pg-hazirla.sh); node --experimental-default-type=module docs/…/opus_cekirdek/betik/sohbet_cekisme.mjs 30` (betik `test/sunucu/guvenlik-yardim.mjs`'yi `../test/sunucu/` yolundan ister; aday ağacında `_opus/` altına koyup çalıştırın).
- Beklenen: farklı oyuncuların aynı anda yazdığı mesajlar (her biri kendi gecikme sınırı içinde) kabul edilir.
- Gerçek: N=10 → 4-5/10 kabul, N=30 → 5-6/30 kabul; kalanlar `{ok:false, code:'conflict', message:'Eşzamanlı işlem. Tekrar dene.'}` (ham: `kanit/sohbet_cekisme_N10.json`, `…N30.json`). İstemci (`js/ui-core.js:73 run`, `js/ui-social.js:94,195`) yeniden denemez; oyuncu hata tostu görür, mesaj kaybolur.
- Kök neden: her gönderim aynı "en eski" mesaj belgesini siler; `del` belgenin var olmasını şart koşar (MemoryStore:54, PgStore:170). İlk commit sildikten sonra diğerleri commit'te başarısız olur, 4 yeniden denemenin hepsinde yine aynı yarışa girer. Sorun kanal başına tek sıcak nokta; oyuncu sayısıyla doğrusal kötüleşir. Etkilenen: `g` (genel) ve `f` (ırk) kanalları en çok; klan kanalı daha az.
- Çözüm önerisi: budamayı yazım işleminden ayırın (ör. "varsa sil" anlamında koşulsuz silme op'u, ya da budamayı ayrı süpürücüye/okuma tarafına bırakın: okuma zaten `limit 40`); alternatif olarak çakışmada yalnız budama op'larını düşürüp mesaj ekini yeniden deneyin. Düzeltme sonrası aynı betikle N=30'da ≥%99 kabul ölçün.
- Fable REV04 etkisi: HAYIR (sunucu/kural katmanı).

### OPUS-02 · ORTA · Yasak (ban) karakter düzeyinde, metin "hesap" diyor — aynı hesapta diğer/yeni karakterle devam
- Yer: `shared/guard.js:46,74` (`p.guard` oyuncu=karakter kaydında), `sunucu/sunucu.mjs:98-104` (`/api/char` yasak denetimi yapmaz), `shared/account.js:90` (`charCreate`).
- Durum: **FAIL (canlı HTTP)** — `../istemci/RAPOR.md` IST-01, betik `../istemci/betik/hesap.mjs`, ham `../istemci/kanit/hesap.json`: yasaklıyken `char.select` ile diğer karaktere geçip `daily.gift`/`chat.send`, yeni `char.create` + `battle.start` başarılı. Susturma da karakter başına (IST-03).
- Beklenen (metne göre: "Hesabın … kapatıldı"): hesabın bütün karakterleri kapanır. Gerçek (kod): yasak yalnız o karakterin kaydında; `char.create` / `char.select` yasaksız diğer karakterle `/api/act` serbest.
- Öneri: yasağı hesap belgesine (acct) taşıyın ya da `/api/char` ve `charCurrent` yolunda hesabın herhangi bir karakterindeki etkin yasağı denetleyin; ya da metni "karakterin" olarak düzeltin (ürün kararı).
- Fable etkisi: HAYIR.

### OPUS-03 · DUSUK · Tek oturum ve eski sürüm kilidi istemci başlığına bağlı (başlıksız istek denetlenmez)
- Yer: `shared/guard.js:93-99` (`clientGate`: `env.sid` yoksa çık; `cbuild` yoksa sürüm denetimi yok), `sunucu.mjs:57`.
- Etki: Geçerli jetona sahip istemci `X-DD-Session`/`X-DD-Build` göndermeyerek "başka cihazda açıldı" kilidini ve eski sürüm kilidini atlar. Kurallar sunucuda koştuğu için ekonomi istismarı değildir; çoklu cihaz eşzamanlı oynama ve paralel istek yüzeyini açar (yarış testleri bu yüzden önemlidir). Belgelenmiş tasarım (açıklama satırı), yine de üretimde kilit amaçlıysa başlık zorunlu olmalı.
- Fable etkisi: HAYIR.

### OPUS-04 · DUSUK · `meta/champ` ve meydan bildirim sayacı koşulsuz yazım (kayıp güncelleme)
- Yer: `shared/world.js:466-474` (champ önbelleği koşulsuz `put`; açıklamada kabul edilmiş), `shared/realmops.js:50` (`staleChamp` at:0 geçersizleştirmesi eşzamanlı bir yenilemeyle ezilebilir → unvan en çok `CHAMP_REFRESH_MS` (10 dk) bayat), `shared/metaops.js:318-319` (meydan saldırı bildirimi `n: old+1` koşulsuz → eşzamanlı saldırılarda sayaç eksik).
- Etki: kozmetik/bilgi; ekonomi etkisi yok. Öneri: `ver` ile koşullu yazım ya da çakışmada yalnız bu op'u düşürme.
- Kanıt: `kanit/` ro_yazim çıktısı (yalnız meta/champ koşulsuz), okuma.

### OPUS-05 · DUSUK · Bellek içi fren tabloları toplu silmeyle sıfırlanıyor
- Yer: `sunucu/sunucu.mjs:86` (`kova.size > 100000` → `kova.clear()`), `sunucu/auth.mjs:27,30` (`fails`/`regs` > 50.000 → `clear()`).
- Etki: Çok adresli (IPv6 /64, `DD_PROXY=1` arkasında) saldırgan tabloyu doldurup herkesin fren sayacını sıfırlayabilir (kaba kuvvet freni ve kayıt freni dahil). Çok sunuculu kurulumda fren zaten örnek başına (belgelenmiş). Öneri: LRU/süreye göre budama; IPv6'da /64 önekine göre anahtar.
- Durum: ACIK_RISK (okuma).

### OPUS-06 · BILGI · Statik sunucu `shared/guard.js` dahil bütün kural dosyalarını sunuyor; dosya açıklaması aksini söylüyor
- `shared/guard.js:2` "gerçek sunucu bu dosyayı istemciye sunmaz" — gerçekte `GET /shared/guard.js` 200 (18.475 B; `meydan-denge.js`, `bots.js` de). Yerel kip bu dosyaları gerektirdiği için tasarım gereği; hile eşikleri (süre tabanı, puanlar) herkese açık. Açıklama düzeltilmeli ya da sunucu kipinde sunulan derlemeden ayrılmalı. CSP başlığı yok (IST- alt işinde ayrıntı).

### OPUS-07 · BILGI · Karakter oluşturmada nüfus kapısı yarışı
- `shared/account.js:96` `nufusGate` okuması ile `store.create` arasında kilit yok → dolu ırk sınırı eşzamanlı oluşturmayla birkaç karakter aşılabilir (TOCTOU). Etkisi küçük; ölçülmedi.

### OPUS-08 · ORTA · Başbuğ seçiminde oy "hesap başına" değil karakter başına (hesapta 3 karakter → 3 oy)
- Yer: `oyun-son/shared/realmops.js:297-311` (`realm.vote`; açıklama satırı 297 "Oy: hesap başına haftada bir"; denetim `K.vote` = karakter kaydı `realmState(p)`), `shared/roster.js:29` (`slots: 3`).
- Tekrar: `node --experimental-default-type=module betik/oy_hesap.mjs` (aday ağacında `_opus/` altından; gerçek HTTP, MemoryStore).
- Beklenen: aynı hesabın ikinci karakteri aynı hafta `voted` reddi alır. Gerçek: `karakter2 oy (aynı hesap): true`, seçim belgesinde aday 2 oy (ham: `kanit/oy_hesap.txt`). Ön koşul olarak ikinci karakterin seviye/yaş eşiği kayıt yamasıyla sağlandı (yerleşik bir oyuncunun alt karakterleri zamanla bu eşiği doğal olarak geçer).
- Etki: Başbuğ ırk hazinesinden ulufe dağıtır (`realm.grant`); yalnız kendi pid'ine verme yasak, aynı hesabın diğer karakterine ulufe serbest. Çok karakterli oy ile seçimi etkileyip hazineyi kendi alt karakterlerine aktarma yolu (sınırlar: tek ulufe binde N, haftalık %, alıcı başına %). Ekonomi etkisi Neon/GPT ile birlikte değerlendirilmeli.
- Kök neden: oy kaydı karakter durumunda; hesap kimliği (`env.acct`, promosyonda kullanılan) burada kullanılmıyor.
- Öneri: oy defterini hesap anahtarıyla tutun (ör. `elect` belgesinde `voters[acct]` ya da `vote:<W>:<acct>` ver:null belgesi; promo.js deseni), ulufede alıcının veren Başbuğ ile aynı hesapta olmamasını denetleyin. Açıklama tasarım gereği karakter başı ise metni düzeltin (ürün kararı).
- Fable etkisi: HAYIR.

### OPUS-09 · DUSUK · Kurallarda motor/yerel ayara bağlı sıralama
- `shared/pvpops.js:29` `[...Q_GRID].sort(() => rand() - 0.5)`: tutarsız karşılaştırıcı; sonuç ve `rand` tüketimi sıralama algoritmasına bağlı (V8 TimSort). Unity köprüsü bunu V8 TimSort aktarımıyla (`unity/…/Motor/V8Siralama.cs`) eşitlemiş; Node sürüm yükseltmesinde algoritma değişirse Meydan yapay rakip seçimi ve tekrar oynatma kayar. Ayrıca bu karıştırma tekdüze değildir (yanlı). Öneri: Fisher–Yates + `rand`.
- `shared/bots.js:32`, `shared/coop.js:134` yerel ayarsız `localeCompare` (ICU varsayılan yerel ayarı). Kimlikler ASCII olduğu için pratik risk düşük; MotorTest [6] `bilgi_trKarsilastir` 654/2000 farkı tr karşılaştırmasında Jint↔Node ayrışmasını gösteriyor (kapsam dışı işaretli). Öneri: kimlik sıralamasında `a < b ? -1 : a > b ? 1 : 0`.

### Unity köprüsü (Jint) eşdeğerlik — bağımsız koşu
- `dotnet run --project unity/tools/MotorTest -c Release` (.NET SDK 8.0.134, Jint 4.18.2), aday d80a31e1 ağacından: **RC=0, "SONUÇ: GEÇTİ (hepsi bit bit aynı)"**; [5] DunyaMotoru 71 adım / 33 eylem türü 142 bayt karşılaştırma AYNI; [6] uyum derlemi AYNI (ham: `kanit/motortest.log`). GitHub CI (`unity-motor`) en son 6478728a'da başarılı; `oyun-son/shared`, `sunucu`, `unity` 6478728a→d80a31e1 arasında değişmemiş (git diff boş) → CI kanıtı bu aday için de geçerli.
- Bilgi: Jint'te `arena.list` en uzun dispatch 4141,8 ms (performans kabulü bu denetimin kapsamı dışında; Unity istemci performansı ayrıca ölçülmeli). ArayuzTest: `dotnet test unity/tools/ArayuzTest -c Release` RC=0, 133/133 geçti, 0 atlama (ham `kanit/arayuztest.log`; yalnız arayüz çekirdeği saf mantık, görsel değil).

## Bu bölümde PASS verilenler (yalnız ölçüleni)
- Sığ bulanık sağlamlık (3 tohum, 313.821 dispatch): 0 çökme, 0 durum bozulması.
- 20 görünüm işlemi × 20 eşzamanlı oyuncu × 2 örnek PG: 0 conflict, 0 500.
- Statik yol kaçışı (4 vektör): 404.
- Unity MotorTest (Node↔Jint bit eşdeğerliği): GEÇTİ (bağımsız koşu).
