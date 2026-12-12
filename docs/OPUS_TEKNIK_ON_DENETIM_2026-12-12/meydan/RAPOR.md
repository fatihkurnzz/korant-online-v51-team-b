# MYD: Canlı Meydan iki istemcili eşleşme ve Meydan sezonu ilk-100 sıra ödülü (Opus teknik denetim, 13.12)

- Aday: `838032c7` (Fable ara ürün). Önceki aday: `d80a31e1`. `oyun-son/shared`, `sunucu`, `test/sunucu` iki SHA arasında bayt bayt aynı. Bu yüzden aşağıdaki sunucu tarafı sonuçların hepsi **iki SHA için de geçerlidir**. İstemci tarafından yalnız metin denetlendi: `838032c7` paketindeki `js/pk-oyun-ee4cfa9676.js` (izole kopyada `.git` yok; içerik adayınki olarak alındı).
- Ortam: Node 22, PostgreSQL 16 (`PGDIR=/tmp/pgk/meydan2`, port 55443). İki gerçek HTTP sunucu örneği (`createServer`, 8851 ve 8852) **ayrı `PgStore` havuzlarıyla aynı veritabanına** bağlandı. Saat sahte (`saat.T`), `bots:false`, `kor` açık: savaş sunucu otoriteli, her hamle `battle.act` ile gönderildi.
- Yama yalnız ön koşul için kullanıldı: seviye, öğretici, hesap yaşı, `p.arena` puan ve sezon alanları, L4b'de `liveOpp` hedefi. Saldırılar, savaşlar, çekilmeler ve sezon dönümü HTTP üzerinden yapıldı. Yasak, yönetim işlevi `guard.adminBan` ile verildi. S9'da eski sezon kayıtlarının 150'si depoya doğrudan yazıldı; biçimleri `arena.list` çıktısının kopyasıdır.
- Oyun kodu değiştirilmedi. Grafik hükmü yok.

## 0. Kaynaktan belirlenen mimari (OKUMA)
**Canlı Meydan gerçek eşzamanlı PvP değildir.** Asenkron anlık görüntüye karşı yapay zekâ ile oynanır:
- `modes.js:450-451`: "Bu sürümde rakibin partisini yapay zekâ oynar; iki oyunculu eşzamanlı akış ayrı bir ağ katmanı gerektirir."
- `world.js:301-308` `live.find`: `findOpponents` ile tek rakibin yayımlanmış savunma kaydı (`arena` belgesi) seçilir ve `p.arena.liveOpp` alanına yazılır. Kuyruk, oda, karşı tarafa bildirim ya da karşı tarafın onayı yoktur.
- Puan yalnız saldıranda değişir: zafer +3 (`p.arena.live`), yenilgide 0 (`ARENA_PTS.kLive=0`).
- Savunana yalnız rapor düşer (`reportops.js:25`). Saldıran kaybederse savunan bir sonraki `arena.list` çağrısında **ana Meydan puanına** (`p.arena.rating`) +3 savunma puanı alır (`pvpops.js:129-137`).
- 15 sn hamle süresi yalnız istemcidedir (`opts.timer`). Sunucu bunu zorlamaz.
- `p.arena.live` hiçbir yerde yayımlanmıyor, sıralanmıyor, sezonla sıfırlanmıyor ve ödüllendirilmiyor (grep: yalnız `modes.js:467,473`, `world.js:306`). İstemci metni "Ayrı sıralama" diyor.

Sonuç olarak "eşleşme simetrisi", "bir kazanç + bir kayıp" ve "puan korunumu" bu tasarımda yoktur. Aşağıda bunu gerçek koşuyla ölçtüm.

## 1. Sonuç tablosu
| ID | Durum | Özet |
|---|---|---|
| MYD-L1 | BILGI (tasarım), bulgu MYD-01 | İki oyuncu aynı anda `live.find`: karşılıklı birbirlerini buldular (A→B, B→A). Ama iki ayrı yapay zekâ savaşı oynandı: A kazandı (+3 live), B berabere kaldı (0). Toplam puan değişimi +3, korunum yok. |
| MYD-L2a | PASS | Aynı rakiple günlük sınır (3) Canlı Meydan'da tuttu. Gerçek rakip başına 3 savaştan sonra eşleşme yapay rakibe kaydı. |
| MYD-L2b | PASS (+ not) | Çekilme yenilgi sayıldı (`forfeit:true, win:false`). Ancak `kLive=0` olduğundan çekilmenin puan bedeli 0'dır; savunana kayıt ve +3 de düşmez. |
| MYD-L3a | FAIL → MYD-02 | `feud.revenge` hiç karşılaşılmamış herhangi bir kimliği hedef kabul ediyor. Seçilen yan hesaba günde 3 zafer = +9. |
| MYD-L3b | FAIL → MYD-02 | Yan hesap ana hesaba kasıtlı kaybediyor: +9 savunma. Ana hesaba bir yan hesaptan günde **+18** puan. |
| MYD-L3c/d | FAIL → MYD-02 | Aynı hesabın karşı ırktan 2. karakteri açılabiliyor. Bu karakterle aynı +9/+9 = **+18/gün** alındı; aynı adres (127.0.0.1) engel olmadı. |
| MYD-L4a | PASS | İki sunucu: 12× `live.find` + 12× `battle.start` + 12× `finish` + 4× `abandon` paralel gönderildi. 1 savaş açıldı, 1 bitiş işlendi, hak bir kez düştü, 5xx yok. |
| MYD-L4b | PASS | 4 saldırgan savunana kaybetti, sonra savunan iki sunucuya 14 paralel `arena.list` gönderdi. Puan +12 yazıldı ve yanıtlardaki `defGain` toplamı da 12. Çift sayım yok. |
| MYD-L5 | BILGI | Kopma: savaş 3 saat sonra hâlâ açık. Yeni savaş `in-battle` ile reddedildi, sonradan çekilme yenilgi sayıldı. Savunan etkilenmedi. |
| MYD-S1 | FAIL (tek kök: MYD-03) | 124 oyuncu, 2 sunucu, 244 eşzamanlı ilk istek. Döküm tek (`pvps` 1 belge, `meta.sn` ilerledi). Döküm, oyuncu kayıtlarındaki kapanış puanından kurulan sıralamayla CEK (pid 122) **hariç birebir aynı** (fark 0). CEK dahil edilince 66 sıra kayıyor. |
| MYD-S2 | PASS | Sezon postası oyuncu başına tam 1. Tutar, lig ödülü + sıra dilimi (`seasonGive`) ile her oyuncuda eşit (1.=800, 2-3=600, ≤10=500, ≤50=400, ≤100=350). |
| MYD-S3 | BILGI → MYD-05 | Eşitlikte sıra belirlenimci ama kimlik **metin** olarak karşılaştırılıyor: pid 10 9. oldu, pid 9 10. oldu. Sınırda eşitlik (pid 100/101 aynı puan): biri 350, öbürü 300 yakut aldı. |
| MYD-S4a | PASS | Sezon içinde yasaklananın kaydı silindi; dökümde yok. |
| MYD-S4b | ACIK_RISK → MYD-06 | Yasaklı oyuncu, yasak sürerken `ping` attığında sezon postası yazılıyor: sezon içinde yasaklanan lig ödülü (300) aldı; dökümden sonra yasaklanan 4. sıra ödülü (500) aldı. Talep (`mail.claim`) yasakla kapalı. |
| MYD-S5a | PASS | 9 maçlık, 1650 puanlı oyuncu dökümde yok ve ödülsüz. |
| MYD-S5b | FAIL → MYD-03 | 10. maçını çekilmeyle tamamlayan 1500 puanlı oyuncu dökümde yok (olması gereken sıra 35). Yalnız lig ödülü verildi; sıra ödülü kayboldu. |
| MYD-S5c | PASS | Sezon bitiminden 185 sn önce kazanılan gerçek zafer dökümde güncel puanla yer aldı (1455, 50. sıra). |
| MYD-S6 | BILGI (1 deneme) + ACIK_RISK → MYD-07 | `battle.finish` sezonun son ms'sinde gönderildi, hemen ardından 244 dönüm isteği geldi. Bu denemede döküm güncel puanı yakaladı (1454 = kapanış puanı). Okumaya göre bir pencere kalıyor (bkz. MYD-07). |
| MYD-S7 | PASS | `season.view` geçen sezon ilk 10 = döküm. |
| MYD-S8 | PASS | Dönümden sonra 60 tekrar istek: çift posta 0. |
| MYD-S9 | FAIL → MYD-04 | 300 eski kayıt (150 eski sezon + önceki sezonun yalnız `ping` atan oyuncuları) varken yeni sezonda ≥10 maçlı 20 aktif oyuncunun **hiçbiri** dökümde yok (`top=[]`). `season.view` da sezon içinde boş sıralama ve `rank:0` döndü. |
| Botlar | PASS (koşu + okuma) | Döküm yalnız `arena` koleksiyonundan kurulur ve bu koleksiyona yalnız gerçek oyuncu işlemleri yazar. Dökümde sayısal olmayan kimlik: 0. |

## 2. Bulgular

### MYD-02 · YÜKSEK · Yan hesapla hedefli puan kasma (feud.revenge herhangi bir kimliği kabul ediyor; aynı hesabın 2. karakteri serbest)
- Konum: `oyun-son/shared/world.js:289-299` (`feud.revenge`: kimliğin oyuncunun Kan Davası listesinde olup olmadığına bakılmıyor). Ayrıca `pvpops.js:129-137` (`claimDef`), `account.js` (`charCreate`, karşı ırktan 2. karakter), `guard.js:28,241` (tek koruma: aynı rakibe günde 3).
- Tekrar: `DATABASE_URL=… node _opus_denetim/betik/myd-canli.mjs pg` (L3a/b), `node _opus_denetim/betik/myd-yan.mjs pg` (L3d).
- Beklenen: Rövanş yalnız gerçek Kan Davası kaydına (seni yenen ya da savunmanı düşüren) açılmalı. Aynı hesabın karakterleri birbirine Meydan puanı vermemeli.
- Gerçek:
  - M, hiç karşılaşmadığı Y'yi `feud.revenge` ile seçti, 3 zafer aldı (+9). 4. denemede `same-opponent`.
  - Y, M'ye 3 kez saldırıp kaybetti; M'nin `defGain` değeri 9. M'nin günlük kazancı +18.
  - Aynı hesabın 2. karakteri (karşı ırk) ile de aynı sonuç: `anaSaldiri` 3/3 zafer, `defGain` 9, `gunlukKazanc` 18. Bütün hesaplar aynı adresten bağlandı.
- Ham kanıt: `_opus_denetim/kanit/01_canli_pg.log`, `_opus_denetim/kanit/02_yan_pg.log`.
- Kök neden: Rövanşın kaynak doğrulaması yok. `countVs` tek sınır ve rakip başına işliyor: her yan hesap ya da yan karakter günde ek +18 demek (saldırganın ve yan hesabın 10 hakkıyla sınırlı). Sezon puanı +3 adımlı ve yenilgide düşmüyor. 2 yan hesap, 28 gün boyunca ~1000 puan eder; bu Şampiyon ligi ve ilk 100 sıra ödülü (1. = 500 yakut + 20×3 parça + "Sezon Fatihi" unvanı) için belirleyici.
- Öneri:
  1. `feud.revenge`'i `p.feud` ile son savunma kayıtlarıyla (`feud.list` kaynağı) sınırla.
  2. Aynı hesabın karakterlerini (`acct` anahtarı) birbirine karşı eşleştirme, rövanş ve savunma puanından dışla.
  3. İsteğe bağlı: aynı karşı tarafa günlük savunma puanına da sınır koy (saldırı tarafındaki `countVs`'in eşi).
- REV04 etkisi: yok (yalnız kural).

### MYD-04 · YÜKSEK · Sezon dökümü ve sezon paneli 200'lük ham-puan penceresinde kayboluyor
- Konum: `pvpops.js:144-147` (`closeSeason`: `query('arena', { order: '-n1', limit: 200 })`, ardından `docSeasonFinal(...)` ve `g >= minGames` süzgeci). Aynısı `pvpops.js:197-200` (`season.view`). `store-pg.mjs` sorguyu en çok 200 satırla sınırlıyor.
- Tekrar: `myd-sezon.mjs pg`, S9.
- Beklenen: Sezon sonunda ≥10 maçlı 20 aktif oyuncu dökümde 1..20. sırada olmalı.
- Gerçek: `dokumUzunluk: 0`. Sezon bitmeden `season.view`: `top: 0`, `rank: 0`. 20 oyuncu yalnız lig ödülünü aldı, sıra ödülü verilmedi.
- Ham kanıt: `kanit/03b_sezon_v2_pg.log`, `kanit/04_s1_dogrula.log` (`pvps 743` → 0 satır).
- Kök neden: `arena.n1` alanı belgenin yazıldığı anki puan ve hiç eskimiyor. Bırakan oyuncuların kayıtları eski yüksek puanla sonsuza dek kalıyor. Yeni sezonda yalnız `arena.list` açan ama 10 maça ulaşmamış oyuncuların kayıtları da pencereyi dolduruyor. Süzgeç sorgudan SONRA uygulandığı için, en yüksek ham puanlı 200 kayıt elenebilecek kayıtlarsa döküm boş kalıyor. Bu, canlı oyunda birkaç sezon içinde kendiliğinden oluşacak bir durum; özel bir saldırı gerekmiyor.
- Öneri:
  - Sezon sıralaması için ayrı dizin: `k1 = 'sn:<sezon>'`, `n1 = puan`. Ya da sorguya `k1`/sezon koşulu eklenmeli; ancak arena belgesinin `k1` alanı şu an ırk.
  - Belge yazılırken `g` ve `sn` alanları dizine konup sorgu `sn = prev` ile süzülmeli.
  - Döküm sayfalı okunmalı: ilk 100 dolana dek devam.
- REV04 etkisi: yok.

### MYD-03 · ORTA · Çekilme (battle.abandon) yayımlanmış kaydı tazelemiyor: 10. maçı çekilme olan oyuncu dökümden düşüyor
- Konum: `pvpops.js:176,188-191` (kayıt tazelemesi yalnız `battle.finish` + `mode==='arena'` durumunda). `game.js:277` (çekilme `settle` çağırıyor, `sl++`). `modes.js:57` (`seasonScore` yenilgiyi sayıyor).
- Tekrar: `myd-sezon.mjs pg`, S5b ve S1. `myd-s1-dogrula.mjs`.
- Beklenen: Oyuncu kaydında 10 maç (sw5 sl5) ve 1500 puan var; döküm sırası 35 olmalı.
- Gerçek: Yayımlanmış belgede `g=9` kaldı; oyuncu dökümde yok. `payDue` maçı 10 saydı ve lig ödülü (300) verdi, sıra ödülü (+100 yakut, +6×3 parça) verilmedi. Bu tek kayma 66 sırayı etkiliyor; CEK hariç tutulunca fark 0.
- Kök neden: Döküm yayımlanmış belgeden, ödül ise oyuncu kaydından okunuyor; iki kaynak çekilmede ayrışıyor.
- Öneri: `after()` içinde `battle.abandon` sonucunda (`result.forfeit` ve kip arena) da kaydı tazele. Daha sağlamı: tazelemeyi `seasonScore` değiştiği her işlemde yap.
- REV04 etkisi: yok.

### MYD-01 · ORTA (doğruluk / iletişim) · "Canlı Meydan" eşzamanlı değil, "ayrı sıralama" yok, puan tek taraflı
- Konum: `modes.js:450-484`, `world.js:301-308`. İstemci metni `pk-oyun-ee4cfa9676.js` (838032c7): ana Meydan kartı "13:00 ve 21:00 · hamle süresi 15 sn" diyor ve yapay zekâyı söylemiyor. Diğer kartta "Ayrı sıralama, daha çok şan. Bu sürümde rakibi yapay zekâ oynar." yazıyor.
- Tekrar: `myd-canli.mjs pg`, L1.
- Gerçek:
  - A ve B birbirini buldu ama iki ayrı yapay zekâ savaşı oynandı: A +3, B 0, toplam +3.
  - B'nin `p.arena.live` değeri hiçbir yerde sıralanmıyor ya da ödüllendirilmiyor; sezonla da sıfırlanmıyor.
  - Hamle süresi sunucuda yok (L5: savaş 3 saat açık kaldı).
- Öneri: Ürün kararı. Ya gerçek iki oyunculu katman kurulmalı ya da metin "rakibin kaydına karşı, yapay zekâ oynar" olarak düzeltilip "ayrı sıralama" ifadesi kaldırılmalı (veya live sıralaması eklenmeli).
- REV04 etkisi: yok (metin).

### MYD-05 · DÜŞÜK · Eşitlik kuralı kimliği metin olarak karşılaştırıyor
- Konum: `pvpops.js:147` ve `:200` (`a.id < b.id`).
- Gerçek: Puanlar eşitken pid 10 9. sıraya, pid 9 10. sıraya yerleşti. 100/101 sınırında eşitlik: pid 100 350 yakut aldı, pid 101 300 yakut aldı. Kural belirlenimci ve iki sunucuda tutarlı (tek döküm). Ancak oyuncuya anlatılabilir bir adalet ölçütü değil ("önce ulaşan" ya da "daha az maç" gibi).
- Öneri: Eşitlikte `peak` değerine ya da puana ulaşma anına göre sırala; en son kimliği sayısal karşılaştır.

### MYD-06 · DÜŞÜK (politika) · Yasaklı oyuncuya sezon postası yazılıyor
- Konum: `guard.js:74-76` (`ping` kapıdan geçer), `world.js:603` (`ping` için `PVP.after` → `payDue`).
- Gerçek:
  - Sezon içinde yasaklanan oyuncu: kaydı silindi ve dökümde yok (doğru), ama yasak sürerken lig ödülü postası (300 yakut) yazıldı.
  - Dökümden sonra yasaklanan oyuncu: 4. sıra ödülü (500 yakut) yazıldı.
  - Talep yasakla kapalı; süreli yasak bitince alınabilir.
- Öneri: Yasaklıyken `payDue` çalıştırılmamalı (`due` korunmalı). Ya da hile nedenli yasakta ödül geri alınmalı. Ürün kararı.

### MYD-07 · ACIK_RISK (okuma; 1 denemede gözlenmedi) · Sezon sınırında son ms işlemi dökümü kaçırabilir
- Konum: `pvpops.js:143-153`.
- Okuma: Sezonun son anında `now` ile başlayan bir `battle.finish`, X'in oyuncu ve arena belgelerini yazar. Dönümden sonraki başka bir isteğin `closeSeason` çağrısı ise `meta/pvp` ve `pvps` yazar. Bu iki işlemin yazım kümeleri ortak değil, birbirini geçersiz kılmaz. X'in commit'i dökümün okunmasından sonra gelirse X'in son +3 puanı oyuncu kaydında (lig) olur ama dökümde olmaz. Kodun yorumundaki "her yazan önce bu işlevden geçer" varsayımı farklı `now` değerli eşzamanlı isteklerde tutmuyor.
- Koşu: S6'da bu pencere 1 denemede yakalanmadı (döküm 1454 = kapanış puanı).
- Etki: En çok bir maç (+3), pencere milisaniyeler düzeyinde.
- Öneri: Dökümü sezon bitiminden sonra bir güvenlik payı ile al (ör. ilk istek `END + 5 sn` sonrası). Ya da arena kaydı yazımını `meta/pvp` sürümüne bağla (oku-yaz kümesine ekle).

### MYD-08 · BİLGİ · Dönüm anında isteklerin %45'i 'conflict' ile dönüyor
- Gerçek: Dönümde 244 eşzamanlı ilk istekten 110'u `200:conflict` döndü (dispatch 4 deneme). Ödül kaybı yok: sonraki istekte posta tam 1 geldi (S2). Kararlı durumda 60 istekte 0 conflict (S8).
- Olası katkı: hafta/sezon dönümünde paylaşılan belgeler (`meta/pvp`, realm vb.) ve aynı oyuncunun iki eşzamanlı isteği. Ayrıntılı ayrıştırma yapılmadı.
- Öneri: İstemci `conflict` aldığında sessizce yeniden denemeli.

## 3. Komut ve RC tablosu
| Komut (cwd `k2-meydan`, `DATABASE_URL=postgres://korant@127.0.0.1:55443/korant_test`) | RC | Kanıt |
|---|---|---|
| `PGDIR=/tmp/pgk/meydan2 PGPORT=55443 bash test/sunucu/pg-hazirla.sh` | 0 | — |
| `timeout 590 node _opus_denetim/betik/myd-canli.mjs pg` | 0 | `kanit/01_canli_pg.log` |
| `timeout 300 node _opus_denetim/betik/myd-yan.mjs pg` | 0 | `kanit/02_yan_pg.log` |
| `timeout 590 node _opus_denetim/betik/myd-sezon-v1.mjs pg` (ilk tasarım; S1/S6 düzeneği düzeltildi) | 0 | `kanit/03a_sezon_v1_pg.log`, `03a_sezon_v1_kanit.json` |
| `timeout 590 node _opus_denetim/betik/myd-sezon.mjs pg` (v2, geçerli sonuç) | 0 | `kanit/03b_sezon_v2_pg.log`, `03_sezon_kanit.json` |
| `node _opus_denetim/betik/myd-s1-dogrula.mjs` (salt-okur PG) | 0 | `kanit/04_s1_dogrula.log` |
| `pg_ctl -D /tmp/pgk/meydan2 stop -m fast` | 0 | PG durdu, 8851/8852/55443 boş |

Her koşuda sunucu `console.error` satırı 0, 5xx 0.

Yardımcılar:
- `betik/ortam.mjs`: odul/betik kopyası; tek değişiklik sabit portlar 8851-8852.
- `betik/ortak.mjs`: dürüst savaş oynatıcı, Canlı Meydan penceresi.

v1 notu: Dönümde `conflict` alan oyuncuların kapanış kaydı henüz yazılmadığı için beklenen liste eksik kurulmuştu. Bu yalnız test düzeneği sorunuydu; v2'de yerleşme ping'i eklendi. v1'deki S6 tasarımı ilk 100 dışında kaldığı için anlamsızdı; v2'de düzeltildi.

## 4. BLOCKED / yapılmayan kapsam
- İki Chromium bağlamıyla sunucu kipinde istemci akışı YAPILMADI. Gerekçe: kaynak, Canlı Meydan'ın eşzamanlı bir ağ katmanı olmadığını açıkça gösteriyor. İki istemci arasında iletilen hiçbir mesaj yok; sunucu davranışı HTTP ile tam ölçüldü. İstemci tarafında yalnız metin denetlendi.
- MYD-07 sınır yarışı 1 denemeyle sınırlı; tekrarlı ölçüm yapılmadı.
- Botlar açık (`bots:true`) koşu yapılmadı. Okumaya göre botların `arena` belgesi yazan yolu yok.
- MYD-08 conflict kaynağı ayrıştırılmadı.
- Gerçek telefon / ağ kopması (TCP düzeyi) yok. Kopma, istemcinin istek göndermeyi bırakmasıyla benzetildi.

## Koordinatör doğrulaması (13.12)
- Kaynak SHA 838032c7; `git diff d80a31e1 838032c7 -- oyun-son/shared sunucu` boş → bulgular d80a31e1 için de geçerli.
- **MYD-04 kaynakta doğrulandı:** `pvpops.js:146` `closeSeason` → `store.query('arena',{order:'-n1',limit:200})` ve ardından `.filter(x.rating!==null && x.g>=minGames)`; aynı kalıp `season.view` `:198`. Eleme pencereden SONRA yapıldığı için eski yüksek puanlı kayıtlar 200'lük pencereyi doldurabilir.
- **MYD-02 kaynakta doğrulandı:** `world.js:289-295` `feud.revenge` yalnız `id` türünü/uzunluğunu ve `id !== ctx.pid` koşulunu denetliyor; karşılaşma geçmişi (`feud.list` çıktısı) aranmıyor; aynı hesabın karakteri dışlanmıyor. Ham kanıt `kanit/02_yan_pg.log` (L3d: günlük +18).
- **MYD-03:** `pvpops.js:187-191` yayımlanmış kaydı yalnız `fought` (finish) yolunda tazeliyor; `game.js:271` `battle.abandon` sonucu bu kancaya maç sayısını yansıtmıyor (alt ajan ölçümü `04_s1_dogrula.log`: CEK hariç fark 0). Ölçüm alt ajanın; koordinatör yalnız kaynak okudu.
- İki Chromium istemcili akış koşulmadı (mimaride oyuncu-oyuncu mesajı yok); bu madde "ölçülmedi" olarak kalır, PASS verilmedi.
