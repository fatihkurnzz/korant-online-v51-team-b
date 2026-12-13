# HSR — Hisar Kuşatması gerçek pencere, hisar/vergi yetkisi, klan yarışları PG/FileStore

- Aday: **838032c7fb0c1309d8942c4b77d17b9a8b303c00** (izole kopya `k2-hisar`; `oyun-son/shared/hisarops.js`, `modes.js`, `js/ui-battle.js`, `js/ui-hub.js` sha256'ları aday commit'iyle aynı, doğrulandı). `oyun-son/shared` + `sunucu` iki SHA (d80a31e1… ↔ 838032c7…) arasında **bayt bayt aynı** (`git diff --stat` boş) → sunucu tarafı bütün sonuçlar iki SHA için de geçerli. Tek istemci okuması (HSR-03'teki `ui-battle.js:302-306`, `ui-hub.js:283`) iki SHA'da satır satır aynı; ayrıca paketlenmiş `js/pk-oyun-ee4cfa9676.js` içinde de aynı davranış var (grep ile doğrulandı).
- Yöntem: bütün sonuçlar **gerçek HTTP** ile: iki `createServer` örneği. Bellekte iki örnek tek MemoryStore'u, dosyada tek FileStore'u paylaşıyor; **PG'de iki ayrı PgStore havuzu** aynı PostgreSQL 16 veritabanına bağlı (`PGDIR=/tmp/pgk/hisar2 PGPORT=55442`). Saat sahte (`now: () => saat.T`), sunucu varsayılanları açık (kör tohum `kor`, `guard`, `dev:false`). Kuşatmalar **gerçek akışla** oynandı: `battle.start{mode:'siege'}` → yerel `Battle` motoru + her hamle için `battle.act` (sunucu nonce'u) → `battle.finish`, istenen saatte. Depo yaması yalnız ön koşul hazırlığı için kullanıldı: seviye, kuşanmış kahraman (`botPlayer` eşyası), klan seviyesi, vergi `tax` belgeleri, P10'daki 200 güçlü klan. Puan, hak, sahiplik ve pay HTTP'den üretildi.
- Oyun kodu DEĞİŞTİRİLMEDİ. Yardımcılar: `_opus_denetim/betik/hsr-ortam.mjs`. Bu dosya `klan_fren/betik/ortam.mjs` dosyasının uyarlamasıdır; ek olarak sunucu A deposuna isteğe bağlı commit gecikmesi koyar, mem/file/pg'de nüfus sayacını temizler ve gerçek kuşatma oynatır.
- Pencere (W=2971): Cmt 12.12.2026 20:00–20:30 (UTC+3), çözüm anı 20:45 (`HISAR.day=5 hour=20 len=30 grace=15 tries=5`).

## Özet bulgu tablosu

| ID | Önem | Durum | Tek satır |
|---|---|---|---|
| HSR-01 | ORTA | FAIL (canlı, mem/file/pg) | Kuşatma sonucu ırkın klanlarından yalnız **güce göre ilk 200**'ünü değerlendiriyor. Gücü yüksek 200 klan (puansız/etkin olmayanlar dahil) varsa, en yüksek hisar puanlı klan tabloya hiç girmiyor: hisar sahipsiz kalıyor ya da puanı daha düşük bir klana veriliyor |
| HSR-02 | DUSUK | FAIL (canlı; PG'de yapay gecikmesiz 12/15) | Çözüm anı sınır yarışı: `now < resolveAt` ile başlayan `battle.finish`, aynı anda gelen bir settle tetikleyicisinden (`hisar.view`/vergi süpürmesi) sonra commit olursa puan klana yazılıyor ama sonuca girmiyor. Bir koşuda sahiplik buna bağlı olarak yanlış klana geçti |
| HSR-03 | ORTA (hisar etkisi; kök neden OPUS-01/EKO-02 + KAY-12, yeni kök değil) | FAIL (canlı PG + istemci okuması) | Pencere içinde aynı klanın 20 üyesi kuşatmayı aynı anda bitirince %70–80 `conflict`. İstemci `conflict`'i yeniden denemiyor, ana ekrana dönüp savaşı **otomatik terk ediyor** → hisar hakkı yanıyor, puan kayboluyor (20 üyede 16 savaş) |
| HSR-04 | BILGI | ölçüldü (canlı) | Hisar hakkı (5) karakter başına: aynı hesabın 2. karakteri aynı pencerede aynı klana +5 hak/puan getiriyor (3 karakter yuvası → 15 hak). OPUS-08/ODL-02 "karakter başına" ailesi; tasarım kararı |
| HSR-05 | BILGI | ölçüldü (canlı) | Klandan ayrılan üyenin pencere puanı eski klanda kalıyor (üye satırı silinir, `d.hisar.score` düşmez). Hak oyuncuya bağlı olduğu için toplam 5'i aşamıyor ve savaş sürerken ayrılma/katılma `in-battle` ile kapalı → istismar yok, tasarım notu |
| HSR-06 | BILGI | ölçüldü (canlı) | Atılmış üye (bayat `p.clan`, ping yok) hisar savaşı BAŞLATABİLİYOR (hak yanıyor); bitişte üyelik doğrulanıyor, puan hiçbir klana yazılmıyor. YTK-05 ailesi (yeni kök değil) |

**PASS'ler (gerçek koşu):** P1, P2, P3, P4, P5, P6, P8, P8b, P8+ (3 depo); P11'de puan korunumu (3 depo); Y1–Y7 yetki (mem+pg); klan yarışları S1–S7, S9, S9b, S11–S14 (mem+file+pg). Ayrıntılar aşağıda.

---

## Görev 1 — Gerçek etkinlik penceresi (`betik/hsr-pencere.mjs`, `hsr-sinir.mjs`, `hsr-cozum.mjs`, `hsr-ilk200.mjs`, `hsr-sicak.mjs`)

### Pencere/sınır senaryoları (mem / file / pg; hepsi iki sunucu)
| # | Senaryo | mem | file | pg | Kanıt |
|---|---|---|---|---|---|
| P1 | Pencere öncesi (start−10 dk) kuşatma: `ref:'siege'`, haftalık `siege` hakkı, hisar puanı yok, `hisar.view win.open=false` | PASS | PASS | PASS | `kanit/pencere_<tur>.json` |
| P2 | start−20 sn başla, pencere içinde bitir → sayılmaz (başlangıç anı belirler) | PASS | PASS | PASS | 〃 |
| P3 | Pencere içinde 5 hak: klan `hisar.score` = Σ skor = üye `hs`; 6. başlangıç `weekly-limit`; `hisar.view tries.used=5`, `myScore`=Σ | PASS (Σ 8171) | PASS (6453) | PASS (8061) | 〃 |
| P4 | 4 hak kullanılmışken iki sunucuya 6 eşzamanlı `battle.start` → 1 ok + 5 `in-battle`, hak 5, puan farkı = Σ | PASS | PASS | PASS | 〃 |
| P5 | end−1 ms başlayıp grace içinde (end+5 dk) biten savaş sayılır; end+1 ms başlangıç `ref:'siege'`, puan yok | PASS | PASS | PASS | 〃 |
| P6 | Pencere içinde başlayıp resolveAt+1 ms biten savaş: finish ok, hisar puanı yazılmaz | PASS | PASS | PASS | 〃 |
| P7 | Çözüm anı sınırı, finish commit'i 1,5 sn geciktirilmiş (yavaş commit benzetimi) | **FAIL** | **FAIL** | **FAIL** | 〃 → HSR-02 |
| P7b | Aynı yarış, **yapay gecikme yok**; finish now=resolveAt−1, 0–4 ms sonra öbür sunucuya `hisar.view` (resolveAt+1) | PASS 0/10 | PASS 0/10 | **FAIL 12/15** | `kanit/sinir_<tur>(_ham).json` |
| P8 | resolveAt+5 ms: 8 oyuncu × (hisar.view+clan.view+realm.view) = 24 eşzamanlı ilk istek: tek sahip (en yüksek puan), `last.week=W`, `since=resolveAt`, bütün görünümlerde aynı sahip, vergi korunumu (due+pool+hazine+realm = 27 006) | PASS | PASS | PASS (1/24 conflict) | `kanit/pencere_<tur>.json` |
| P8b | Sahip klanın 4 üyesi aynı anda `clan.view` → vergi payı hazineye **bir kez** (20 000 / pg 38 004), kalan due 0 | PASS | PASS | PASS | 〃 |
| P8+ | 3 klan × 10 üye × 3 istek = 90 eşzamanlı ilk istek, 3 bağımsız tekrar: çift çözüm yok, tek sahip, korunum 100 000 | PASS (0 conflict) | PASS (0) | PASS (32/270 = **%11,9 conflict**, hepsi `clan.view`) | `kanit/cozum_<tur>_3x10.json` |
| P9 | Klan değiştirme: X adına 2+1 savaş; savaş sürerken `clan.leave` = `in-battle`; ayrıl→Y'ye katıl; Y adına yalnız 2 savaş, sonra `weekly-limit`; X'in puanı Z'nin katkısını tutuyor | PASS | PASS | PASS | 〃 → HSR-05 |
| P9b | Aynı hesabın 2. karakteri (CHAR.slots=3) aynı pencerede X'e +5 savaş | BILGI | BILGI | BILGI | 〃 → HSR-04 |
| P10 | 200 güçlü klan + zayıf ama en yüksek hisar puanlı gerçek klan | **FAIL** | **FAIL** | **FAIL** | `kanit/ilk200_*` → HSR-01 |
| P11 | Aynı klanın 20 üyesi aynı anda finish; reddedilenler 1 kez yeniden dener: puan korunumu | PASS (0 conflict) | PASS (0) | korunum PASS; ilk tur 14/20 conflict, yeniden denemede 10 conflict sürüyor | `kanit/sicak_*` → HSR-03 |
| P11i | Aynısı, conflict alanlar istemci gibi davranıyor (terk) | – | – | **FAIL** (16/20 savaş kayıp) | `kanit/sicak_pg_20_istemci.json` |

Ödül tekrarı yapılmadı (ODL havuz dağıtımı önceden PASS). Bu raporda yalnız çözüm anı ve vergi payı korunumu denendi; vergi paylarında çift ödül ve kayıp çıkmadı.

### HSR-01 (ORTA) — Kuşatma tablosu güce göre ilk 200 klanla sınırlı
- Dosya:satır: `oyun-son/shared/hisarops.js:71` (`standings`: `ctx.store.query('clan', { k1: f, order: '-n1', limit: 200 })`, n1 = klan gücü, `hisarops.js:63 saveClan`/`clanrules.js:47 clanIdx`). Depolar 200'de kesiyor: `memstore.js:48`, `store-pg.mjs:61`, FileStore MemoryStore'dan türüyor. `settle` (`hisarops.js:82-92`) sahibi bu listeden seçiyor; `hisar.view` canlı tablosu da aynı listeyi kullanıyor.
- Tekrar: `cd k2-hisar/_opus_denetim/betik && node hsr-ilk200.mjs mem 200 0` (ayrıca `file 200 0`, `DATABASE_URL=… node hsr-ilk200.mjs pg 200 0`, `mem 200 100`, karşılaştırma için `mem 198 100`).
- Beklenen: pencerede en yüksek hisar puanını toplayan klan hisarın sahibi olur (`hisarops.js:80` yorumu).
- Gerçek:
  - Hisar puanı 0 olan 200 güçlü klan + gerçek savaşla 750 puan toplamış zayıf klan → `owner: null`, `last.top` boş, zayıf klan canlı tabloda yok (mem/file/pg aynı).
  - Güçlü klanların 100'er puanı varsa sahip `Guc0` (100 puan) oluyor; gerçek klanın 1544/500 puanı yok sayılıyor.
  - 198 güçlü klanda (toplam 200 klan) PASS. Sınır doğrudan sorgu limiti.
  - Ham kanıt: `kanit/ilk200_{mem,file,pg}_200_0.json`, `ilk200_{mem,pg}_200_100.json`, `ilk200_mem_198_100.json`.
- Kök neden: sahiplik puana göre seçilmesi gerekirken aday listesi güce göre sıralı ve 200 ile kesilmiş bir sorgudan geliyor; puansız klanlar da limiti dolduruyor.
- Öneri: kuşatma puanını klan belgesine ayrı dizinle yaz (ör. `n2 = hisar.week===W ? score : 0`, ya da `hisar/<ırk>` belgesinde `{klan→puan}` tablosu / `hisarScore` koleksiyonu) ve settle'ı `order:'-n2'` ile, haftası W olanlar üzerinden yap. Puanı 0 olan klanlar sorguya hiç girmesin. Gerekirse sayfalı sorgu kullan. Aynı desen `siege.top`'ta da var (`clanrules.js:617`, `order:'-n2' limit:30`, ırk filtresi yok; burada yalnız görünüm). Okuma, koşulmadı.
- İki SHA: aynı (shared bayt bayt aynı). REV04 etkisi: HAYIR.

### HSR-02 (DUSUK) — Çözüm anında süren finish ile settle arasında yarış
- Dosya:satır: `oyun-son/shared/modes.js:608` (puan kararı isteğin kendi `env.now`'ıyla: `env.now < hisarWin(hw).resolveAt`), `clanrules.js:169-173` (flush klan belgesine yazar), `hisarops.js:82-92,94-98` (settle herhangi bir `hisarDoc` çağrısında, klan belgelerini sürüm denetimsiz `query` ile okur ve yalnız `hisar/<ırk>` belgesini sürümle yazar), `sunucu/sunucu.mjs:57` (`now: clock()` istek başında bir kez).
- Tekrar: `node hsr-pencere.mjs mem|file|pg` (P7, yapay 1,5 sn commit gecikmesi) ve `DATABASE_URL=… node hsr-sinir.mjs pg 15` (P7b, yapay gecikme yok).
- Beklenen: sonuç kesinleştikten sonra o haftaya puan yazılmamalı, ya da sonuçta sayılan her savaş sonuca girmeli. Klan puanı ile `hisar.last.top` tutarlı olmalı.
- Gerçek:
  - P7 mem: A klanı 3327, B klanı settle'da 1649. B'nin `now=resolveAt−1` ile gelen finish'i settle'dan SONRA commit oldu ve B'nin son puanı **3333** oldu.
  - Bu yüzden hisar A'da kaldı; son puanlara göre sahip B olmalıydı (`sahiplikYanlis: true`).
  - P7b PG, **yapay gecikme olmadan**: 15 tekrarın 12'sinde B'nin savaşı klana yazıldı (`sonB=16xx`) ama sonuçta B yok (`lastB=0`). Finish süresi 6–15 ms; bu süre kendiliğinden yarış penceresini oluşturuyor.
  - mem/file'da finish 2–8 ms ve tek süreçli sıra yüzünden 0/10.
  - Ham kanıt: `kanit/pencere_*.json` P7, `kanit/sinir_pg_ham.json`.
- Kök neden: puanın sayılıp sayılmadığına isteğin başlangıç zamanı karar veriyor. Settle ise o anda commit edilmiş klan belgelerini okuyor. İki işlem ortak bir belge sürümüyle sıralanmıyor (finish `hisar/<ırk>` belgesine dokunmuyor), bu yüzden çakışma algılanmıyor.
- Öneri:
  - (a) flush sırasında `hisar/<ırk>` belgesini oku; `week >= w` ise puanı yazma, değilse belgeyi sürümüyle "dokunarak" commit'e kat. Böylece eşzamanlı settle olursa biri conflict alıp yeniden denenir ve tutarlı karar verir.
  - (b) Ya da settle için `resolveAt + emniyet payı` (ör. birkaç saniye) bekle ve finish kabulünü `resolveAt − pay` ile kes.
- Etki: yalnız çözüm anına denk gelen birkaç ms'lik pencerede biten savaşlar. Bunlar sahipliği değiştirecek kadar yakın puanlarda bir haftalık vergi payını (1/3–2/3) yanlış klana verebilir. Yük altında finish süresi uzadıkça pencere genişler.
- İki SHA: aynı. REV04 etkisi: HAYIR.

### HSR-03 (ORTA, hisar etkisi) — Pencere sonu toplu bitişte conflict → istemci savaşı terk ediyor, hak ve puan kayboluyor
- **Yeni kök neden DEĞİL.** OPUS-01/EKO-02 (sıcak klan belgesi, beklemesiz 4 deneme, `world.js:577-617`) ile KAY-12 (`ui-battle.js:300-306` yalnız `network` kodunu yeniden dener; `ui-hub.js:283` ana ekranda `S.battle` varsa otomatik `battle.abandon`) Hisar Kuşatması'nda birleşiyor. Burada hisara özgü etki ölçüldü, ayrı kayıt olarak açılmadı.
- Tekrar: `DATABASE_URL=… node hsr-sicak.mjs pg 20` / `… pg 20 istemci` / `… pg 8`.
- Gerçek (PG, 2 sunucu):
  - 20 üye aynı anda finish → ilk turda 14/20 `conflict` (%70). Bir yeniden denemede 10'u hâlâ `conflict`. 8 üyede 4/8.
  - Puan korunumu bozulmuyor: klan puanı = başarılı finish toplamı, çift sayım yok. Savaş sunucuda açık kaldığı için yeniden denenebiliyor.
  - İstemci davranışı benzetildiğinde (conflict → terk) **16/20 savaş kayboldu**: `weekly.hisar` her birinde 1 kullanılmış, açık savaş 0, klan puanı yalnız 4 başarılı savaşın toplamı (4037).
  - mem/file: 0 conflict.
  - Ham kanıt: `kanit/sicak_pg_20.json`, `sicak_pg_20_istemci.json`, `sicak_pg_8.json`.
  - İstemci yolu okuma; paketlenmiş `pk-oyun-ee4cfa9676.js` içinde de aynı (`if(c.code!=="network"){Y(c.message);break}` ve `p.battle&&q("battle.abandon",…)`).
- Hisar penceresi bu sorunu büyütüyor: 30 dakikalık sabit pencere klan üyelerini aynı anlara topluyor, savaş başına hak 5 ile sınırlı ve terkte hak iade edilmiyor. Grace sonrasında yeniden deneme de puan getirmiyor (P6).
- Öneri: OPUS-01/KAY-12 düzeltmesi. Sunucuda conflict'te geri çekilmeli ve daha çok yeniden deneme yapılmalı ya da klan katkısı ayrı ekleme-yalnız belgelere yazılmalı (`tax` deseni). İstemcide `battle.finish` `conflict`'te yeniden denenmeli ve ana ekrandaki otomatik terk kaldırılmalı.
- İki SHA: sunucu aynı; istemci dosyaları iki SHA'da aynı satırlar. REV04 etkisi: BELKI (yalnız `ui-battle.js`/`ui-hub.js` istemci düzeltmesi REV04 alanına girerse).

### HSR-04 / HSR-05 / HSR-06 (BILGI)
- HSR-04: `kanit/pencere_*.json` P9b: `slots: 3`, ikinci karakter 5 savaş, X'e mem 7506 / pg 4873 / file 6311 puan. Kaynak: `modes.js:598` `p.weekly.hisar` karakter kaydında. Hesap başına sınır isteniyorsa hesap belgesinde haftalık sayaç tutulmalı. Ürün kararı.
- HSR-05: P9 `xKazanc = sx` (ayrılan Z'nin 3 savaşı X'te kaldı), Z'nin X üye satırı yok. Savaş sürerken `clan.leave`/`clan.join` `busy()` ile kapalı (`util.js:13`, `clanrules.js:299,362`). `clearClan` ayrılırken `pend.hisar`'ı sıfırlıyor (`clanrules.js:88`). İkinci klan adına ek puan istismarı yok.
- HSR-06: `kanit/yetki_*.json` Y1 `KK`: `start: İ, ref: hisar:2971, score: 250`, hiçbir klana puan yok, `p.clan` bitişte temizleniyor. Kaynak: `modes.js:596` yalnız `p.clan` var mı diye bakıyor. Bitişte `clanrules.js:180-184 mine` üyeliği doğruluyor. Etki: atılan oyuncunun hakkı boşa gidiyor; avantaj yok.

## Görev 2 — Hisar/vergi/havuz/ittifak paylaşımı yetkisi (`betik/hsr-yetki.mjs`, mem + pg)
Aktörler: X klanı R (reis), Y (yardımcı), K (kıdemli), U (üye) · X'in müttefiki C: RC, UC · yabancı B: R2, U2 · N klansız · KK X'ten atılmış (bayat kayıt).

| # | İşlem | R | Y | K | U | RC | UC | R2 | U2 | N | KK | Sonuç |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Y1 | Pencere içi kuşatma başlat+bitir; puan YALNIZ kendi klanına | İ→X | İ→X | İ→X | İ→X | İ→C | İ→C | İ→B | İ→B | r:no-clan | İ, puan hiçbir yere (HSR-06) | PASS (mem+pg) |
| Y2 | `dev.hisar` score/resolve/pay | r | r | r | r | r | r | r | r | r | r | PASS (`bad-action`, sunucuda dev yok) |
| Y3 | `hisar.view` (sahip/müttefik bayrağı; `ally.can` hq ≥ Yardımcı) | mine | mine | mine, can=0 | mine, can=0 | ally | ally, can=0 | – | can=0 | r:no-clan | r:no-clan | PASS |
| Y4 | Vergi süpürmesi `realm.view` (klansız N tetikledi): 60 001 → X 20 000, C 20 000, havuz 20 001; B'ye pay yok | | | | | | | | | İ | | PASS |
| Y5 | Pay tahsili `clan.view`: üye kendi klanının payını **klan hazinesine** alır, kişisel akçe Δ=0; yabancı/klansız/atılmış alamaz; ikinci tahsil 0 | İ (0) | | | İ (+20 000 X) | İ (0) | İ (+20 000 C) | | İ (0) | r:no-clan | r:no-clan | PASS |
| Y6 | İttifaktan ayrılma: UC `no-perm`, RC ok. Ayrılmadan önce yazılan 3000 tahsil edildi, sonraki vergiden C'ye pay yok | | | | | İ | r:no-perm | | | | | PASS |
| Y7 | Vergi gelirini harcama `clan.hqup` | | İ | r:no-perm | r:no-perm | | | | | | | PASS |

- Sapma 0, 5xx 0, conflict 0 (mem 359 / pg 313 istek). Ham: `kanit/yetki_mem.json`, `kanit/yetki_pg.json`.
- Okuma notları:
  - Vergi bölüşümü oyuncu işlemi değil, sistem işi. Herhangi bir oyuncunun `realm.view`'u süpürmeyi tetikler; bölüşüm her zaman o anki sahip ve ittifak belgesiyle yapılır.
  - Havuz dağıtımı (`payout`) yalnız `hisar.view` içinde, sabit posta kimliğiyle ve `paid` haftasıyla çalışıyor (ODL PASS).
  - Hisar savaşına katılmak için rütbe gerekmiyor (`clan.js` PERMS'te siege yetkisi yok, tasarım).

## Görev 3 — Klan yarışları PG (2 sunucu) ve FileStore'da (`betik/yaris-hsr.mjs` = `klan_fren/betik/yaris.mjs` + hsr-ortam)
Uyarlama: pg/file'da nüfus sayacı silme (`nufus` belgeleri), conflict sayımı. Senaryo kodu değiştirilmedi.

| Senaryo | mem | file | pg (2 PgStore) | pg dağılımı (gerçek araya girme) |
|---|---|---|---|---|
| S1 çift devir | PASS | PASS | PASS | ok/no-perm 9, no-perm/ok 6 |
| S2 devir+atma | PASS | PASS | PASS | no-member/ok 8, ok/no-perm 7 |
| S3 düşür+atma | PASS | PASS | PASS | ok/no-perm 12, **ok/ok 3** (sıralı geçerli; değişmez sağlandı) |
| S4 yuva yarışı | PASS | PASS | PASS | ok/rank-full 12, rank-full/ok 3 |
| S5 çift kabul | PASS | PASS | PASS | |
| S6 ayrıl+devir | PASS | PASS | PASS | **ok/ok 8** (devir sonra ayrılma; tek reis, ayrılan yok) |
| S7 ayrılan reis devri | PASS | PASS | PASS | |
| S8 devir metni | FAIL (=YTK-07) | FAIL | FAIL | bilinen |
| S9/S9b | PASS | PASS | PASS | |
| S9c ölü klan ittifak yuvası | FAIL (=YTK-06) | FAIL | FAIL | bilinen |
| S10 atılan üye | FAIL (=YTK-05) | FAIL | FAIL | bilinen |
| S11 yardım yetkisi | PASS | PASS | PASS | |
| S12 ittifak dolu yarışı | PASS | PASS | PASS | |
| S13 atma+rütbe+ayrılma | PASS | PASS | PASS | ok/ok/ok 3 |
| S14 bayat teklif | PASS | PASS | PASS | |

- MemoryStore'da temiz olan bütün senaryolar FileStore'da ve 2 sunuculu PG'de de temiz. FAIL'ler yalnız bilinen YTK-05/06/07; yeni bulgu yok.
- PG'de iki istek gerçekten araya giriyor (mem'de hep aynı sıra), değişmezler yine de korunuyor.
- Conflict oranı: yarış senaryolarında 0/1777 (mem/file/pg; ikili eşzamanlılıkta 4 deneme yetiyor).
- Hisar sıcak belgesinde: P8+ %11,9 (yalnız `clan.view`), P8 1/24, P11 %50–80. EKO-02 ailesi, yeniden açılmadı; hisar etkisi HSR-03'te.
- Ham: `kanit/yaris_{mem,file,pg}.json` (say alanı = istek/5xx/conflict).

## Komut + RC tablosu (cwd `k2-hisar/_opus_denetim/betik`; pg için `DATABASE_URL=postgres://korant@127.0.0.1:55442/korant_test`)
| Komut | RC | Kanıt |
|---|---|---|
| `PGDIR=/tmp/pgk/hisar2 PGPORT=55442 bash test/sunucu/pg-hazirla.sh` (cwd k2-hisar) | 0 | – |
| `node hsr-pencere.mjs mem` (1. koşu zayıf kahraman, skorlar 0 → `hazir()` kuşanmış kahramanla yeniden) | 0 | kanit/pencere_mem(_ozet).json |
| `node hsr-pencere.mjs pg` / `file` | 0 / 0 | kanit/pencere_{pg,file}(_ozet).json |
| `node hsr-sinir.mjs mem 10` / `pg 15` / `file 10` | 0 / 0 / 0 | kanit/sinir_*(_ham).json |
| `node hsr-ilk200.mjs mem` (200/100), `mem 198`, `pg` (200/100), `mem 200 0`, `mem 200 100`, `file 200 0`, `pg 200 0` | 0 (hepsi) | kanit/ilk200_* |
| `node hsr-yetki.mjs mem` / `pg` | 0 / 0 | kanit/yetki_{mem,pg}.json |
| `node yaris-hsr.mjs mem` / `file` / `pg` | 0 / 0 / 0 (26 / 27 / 51 sn) | kanit/yaris_*.json |
| `node hsr-sicak.mjs mem 20` / `file 20` / `pg 20` / `pg 20 istemci` / `pg 8` | 0 (hepsi) | kanit/sicak_* |
| `node hsr-cozum.mjs mem 3 10 3` / `file …` / `pg …` | 0 / 0 / 0 | kanit/cozum_*_3x10.json |
| `pg_ctl -D /tmp/pgk/hisar2 stop -m fast` | 0 | küme durduruldu; sunucular betiklerle kapandı, artık süreç yok |

## BLOCKED
- Yok.

## Yapılmayan kapsam / sınırlar
- Gerçek tarayıcıda conflict → otomatik terk zinciri (HSR-03) canlı izlenmedi. İstemci yolu okuma ve paket grep'i; sunucu tarafı HTTP ile benzetildi.
- Bots açık (`DD_BOTS=1`, üretim varsayılanı) kipte yapay klan puanı (`botScore`) ve yapay ittifaklar ile gerçek klanların yarışı koşulmadı; bütün koşular `bots:false`.
- Havuz (`payout`) Büyük Sefer kazananı ve `warp` katılımcılarıyla yeniden koşulmadı (ODL PASS, talimat gereği).
- Yük altında (yüzlerce eşzamanlı) PG settle/finish ölçümü yapılmadı; en büyük ölçek 90 eşzamanlı istek.
- HSR-02'nin üretimdeki olasılığı (çözüm anına denk gelen finish sayısı) ölçülmedi. Yarış penceresi ≈ finish işlem süresi (PG'de ölçülen 6–15 ms).
- Okuma (koşulmadı): `siege.top` aynı limit/sıralama deseni (HSR-01 önerisi içinde).

## Koordinatör doğrulaması (13.12, ürün bd6491ac)
- Kurtarma: alt ajan 13.12 ~02:10 UTC kota kesintisinde durmuştu; rapor ve bütün kanıtlar (`betik/`, `kanit/`) `scratchpad/k2-hisar/_opus_denetim` altından eksiksiz kurtarıldı. Komut tablosundaki her kanıt dosyası mevcut. İzole kopyanın `oyun-son/`, `sunucu/`, `test/` ağaçları bd6491ac ile `diff -r` boş → sonuçlar **bd6491ac için geçerli** (838032c7 ile bu ağaçlar özdeş).
- HSR-01 kaynaktan doğrulandı: `oyun-son/shared/hisarops.js:71` `ctx.store.query('clan', { k1: f, order: '-n1', limit: 200 })` (n1 = güç); `:75` puanı 0 olanı ancak sorgudan SONRA eliyor; `settle` (`:82-92`) sahibi bu listeden seçiyor.
- HSR-02 kaynaktan doğrulandı: `modes.js:608` puan kararı isteğin `env.now`'ı ile; `settle` klan belgelerini sürüm bağı olmadan okuyor, `hisar/<ırk>` belgesi finish'te yazılmıyor → aralarında sıralama yok.
- HSR-03 yeni kök değildir (OPUS-01/EKO-02 + KAY-12); birleşik listede #1'in Hisar etkisi olarak işlenir.
- Tekrar etmeyen PASS'ler (bellek deposu YTK matrisi, ODL havuz dağıtımı) bu iş kolunda yeniden koşulmadı; HSR'nin yaptığı yalnız eksik PG/FileStore ve Hisar penceresi kapsamıdır.
- Bağımsızlık: bu oturum hisar/klan kodunu yazmadı.
