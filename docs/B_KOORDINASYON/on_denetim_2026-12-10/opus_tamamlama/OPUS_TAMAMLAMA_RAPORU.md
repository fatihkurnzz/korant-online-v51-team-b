# Korant Online V51 — Ön Denetim Tamamlama Raporu (Opus, 10.12.2026)

> **Yetki ve kapsam:** Bu çalışma, Neon ve Opus ön denetimlerinde eksik kalan testlerin **fiilen koşulmasıdır**. P8 değildir; bağımsız nihai kabul
> değildir (`independent_acceptance: false`, `p8_ready: false`). Gizli holdout açılmadı, istenmedi, kullanılmadı. R28 kullanıcı istisnası (Sv36
> 55,009 ham FAIL + istisna) olduğu gibi korunur; R28/R29 ölçülmedi. **Oyun koduna dokunulmadı**: bütün koşular ürün dalının izole kopyasında
> (`git worktree --detach`) yapıldı; yalnız test/ölçüm betikleri yazıldı. Toplu ekran çekimi tekrarlanmadı (yalnız bulgu başına hedefli kareler).
> Fiziksel cihaz testi yapılmadı (kapsam dışı).

## 0. Aday ve ortam

| Öğe | Değer |
|---|---|
| Ölçülen ürün kaynağı | `team-b/batu-devam` **`ca0431227c9a0f03aab034a4fbb933cb793d92ca`** (koşu başında dal ucu) |
| Koşu sırasında dal ucu | `e4c0b4ad5acbe9447e5d4641273306e728798406` — fark yalnız `docs/…/h1_2026-12-10/` kanıt dosyaları; **`oyun-son`, `sunucu`, `test`, `tools` aynı** → sonuçlar `e4c0b44` için de geçerlidir |
| Neon'un ölçtüğü kaynak | `1c43395f9a` (5 commit geride; `48b3f00`, `fd8cb57`, `7e8948e` paket/görsel; `edca410`, `ca04312` kanıt) |
| Ortam | Linux, 4 çekirdek, 15 GB; Node 22.23.5; **PostgreSQL 16** (izole küme, `test/sunucu/pg-hazirla.sh`); `pg` 8.13.1; **FFmpeg/ffprobe**; Playwright Chromium (1243); Python 3 + OpenCV (SSIM aracı için kuruldu) |
| Neon'un engelleri | `pg`/PostgreSQL yok, FFmpeg yok, tek çekirdek → hepsi bu ortamda giderildi |
| Ham kanıt | Bu klasörün `kanit/` alt dizini; karmalar `SHA256SUMS` |

## 1. Özet tablo — Neon/Opus "doğrulanmadı" kalemlerinin sonucu

| Kod | Konu | Önceki durum | Bu çalışmanın sonucu | Kanıt |
|---|---|---|---|---|
| — | Tam regresyon (`test/calistir.sh tarayici`) güncel kaynakta | Neon kısmi | **TÜMÜ GEÇTİ (RC=0)**: sözdizimi 255, importlar, dosya sınırı **506/511**, **paket tazeliği GEÇTİ**, A01 9 test, P35 274, R5 40, 23 birim, B2 sözleşmeleri, içerik 6, EN tarama, 1024 replay + canlı v11/v19, sunucu otoritesi 4, güvenlik (PG dahil), **Sunucu+PostgreSQL 7/7**, 10 tarayıcı testi | `kanit/tam_regresyon/` |
| TECH-01 | PG `ver:null` eşzamanlı yazım | statik | **DOĞRULANDI (KALDI)** — 9 depo turunun 3'ünde aynı anahtara 2 yazım "başarılı"; MemoryStore her zaman 1 | `kanit/pg/` |
| TECH-01b | Hesap ele geçirme (eşzamanlı kayıt) | "canlı kanıtlanmadı" | **CANLI KANITLANDI** — iki sunucu örneği + PG, 20 turun **2**'sinde aynı kullanıcı adına iki kayıt "başarılı", ilk kaydedenin şifresi **ezildi** (giriş başarısız) | `kanit/pg/` |
| TECH-02 | `char.create` atomik değil | statik | **DOĞRULANDI (KALDI, ağır)** — `char.create` + `char.select` yarışında 15 hesabın **10**'unda yetim kayıt ve **kalıcı bozulma**: sonraki her `char.create` **HTTP 500** (`dd_players_token_key`). Yalnız eşzamanlı `char.create`'te 30 istekte 19 HTTP 500 (yetim yok) | `kanit/pg/` |
| TECH-09 | Promosyon kodu hesap başına mı | statik | **DOĞRULANDI** — aynı hesabın 3 karakteri aynı kodu 3 kez kullandı (+300 Yakut). Aynı karakterde eşzamanlı 10 kullanımda yalnız 1 geçti (karakter içi koruma sağlam) | `kanit/pg/` |
| TECH-04 | `.m4a` MIME | statik | **DOĞRULANDI** — `sunucu.mjs` `.m4a` → `application/octet-stream` + `nosniff` (206 Range'de de). Chromium çalıyor; Safari/WebKit bu ortamda yok → Safari etkisi **ölçülemedi** | `kanit/ses/sunucu_8931.log`, rapor §3 |
| TECH-04b | `buildId()` yalnız `shared/` | statik | **DOĞRULANDI** — kopyada `js/` değişikliği kimliği değiştirmedi, `shared/` değişikliği değiştirdi | `kanit/ses/buildid.json` |
| TECH-07 | SW `DD_BUILD`/Range | statik | **Kaynakta doğru, çalışma zamanında ETKİSİZ** — hiçbir araç `DD_BUILD` yazmıyor; ama oyunda **servis çalışanı hiç kaydedilmiyor** (`serviceWorker.register` yok). SW yalnız 200 yanıtları önbelleğe alır; Range iddiası pratikte geçersiz. **Yeni yan bulgu N-01** (aşağıda) | `kanit/ses/ses_calisma_*.json` `sw2` |
| AUD-01a | Nöbet 2. dalga zafer ezgisi susuyor | statik | **Kısmen** — `showResult({id:0})` yolu gerçekten tekilleşiyor (2. dalgadan itibaren 0 çalma); ama `coop.done` yolu zafer ezgisini her dalgada çalıyor (≥10 sn arayla 3/3). Duyulur kesinti **yok**; ölü yol temizlenmeli | `kanit/ses/` |
| AUD-01b | `bt.victory` ~9,51 sn kilit | statik | **DOĞRULANDI** — durdurulduktan sonra ilk çalmadan itibaren **9,6 sn'ye kadar** yeniden çalınamıyor (bırakılıyor), 10,1 sn'de çalıyor. Neden: `s01_zafer` dosyası **9,5065 sn**; ses sesi dosya süresince dolu sayılıyor. 9,5 sn'den kısa ardışık savaşta zafer ezgisi duyulmaz | `kanit/ses/` |
| AUD-01c | Baskın sonunda yenilgi ezgisi | statik | **DOĞRULANDI** — `actionSounds('battle.finish', {mode:'baskin'})` → `bt.defeat` (win alanı yok/false). Klan avı `ui.reward` | `kanit/ses/` |
| AUD-02 | "Dene" düğmeleri, eylem sesleri | statik | **DOĞRULANDI** — Ayarlar→Ses: Arayüz/Savaş/Ortam çalıyor; **Müzik ve Seslendirme "Dene" ses çıkarmıyor** (`BUS_TEST.music: []`, `voice` yok). Sessiz eylemler: `kesif.*`, `quick.*`, `fish.*`, `monthly.*`, `mq.claim`, `han.drink`, `ahir.*`, `destan.solve`, `zafer.claim`, `online.claim`, `rank.claim`, **`karaborsa.buy`**, **`nobet.claim`**, `promo.redeem`, `npc.buy`, `npc.pot` | `kanit/ses/` |
| Ses ölçümü | LUFS/True-Peak/kırpılma | Neon yapamadı; Opus 24 dosya | **90 dosyanın tamamı** ölçüldü (Opus'un 24'ü tekrarlanmadı, kalan dahil hepsi tek tabloda). **`audio/kizil-goz.ogg` (ana tema) +1,0 dBTP, 24 kırpık örnek**; −1 dBTP üstü 4 dosya daha (`kizil-goz.mp3` −0,5, `m04…m4a` −0,2, `m09…ogg` −0,7, `s03…m4a` −0,1). 43 ogg/m4a çiftinde ses yüksekliği farkı ≤0,3 LU | `kanit/ses/loudness_tum.json` |
| B4 | Resmî performans | yapılmadı | **Yapıldı** (667×375, 4× CPU, 1,6/0,75 Mbit, 150 ms, 3 soğuk + 3 sıcak, makine boşaltılarak). Sıkıştırmalı sunucu: **soğuk başkent 25,3 sn** (25,0/25,3/25,6), ilk ekran 5,4 sn; **sıcak başkent 6,9 sn**. Sıkıştırmasız statik: soğuk **49,3 sn**, sıcak 6,4 sn. Soğuk <10 sn **KALDI** | `kanit/b4/` |
| XP 4 kademe | `ofc.claim` A/B, CAP70 | Neon yalnız kademe 0/1, CAP100 | **Yapıldı — 640 koşu. Sandık kaldırılınca dört kademenin dördü de bant dışı (+1,25…+2,83 gün)**; mevcut "bantta" sonucu kaldırılmış sandığa dayanıyor, bkz. §4 | `kanit/xp_ab/` |
| ECON-01 | Kristal Nöbeti kaynak musluğu | statik ("1 savaş kazanıp bekle") | **Ölçüldü, iddia düzeltildi** — bkz. §5.1 | `kanit/ekonomi/nobet_gun.json` |
| ECON-02 | Örs sayfaları erişilemez, toplu seçim | kaynak | **DOĞRULANDI** — `anvilStone`/`anvilReforge`/`bakimPage` tanımlı ama **hiç çağrılmıyor**; Örs Tozu'nun tek harcandığı yer (`anvil.craft`) arayüzden erişilemez; Karaborsa 300 Toz = 55 Yakut satıyor. `pickGrade` süzgeci (`x.p === 0`) silah/zırhları (en az +1) dışlıyor: 4 kuşanılmamış eşyanın yalnız 1'i (takı) seçiliyor | `kanit/ekonomi/ek_dogrula.json` |
| ECON-03 | `ofc.claim` canlı | Neon `1c43395` | **Güncel kaynakta yeniden doğrulandı** — `dev:false, guard:true`: Sv1 → Sv3 (+240 akçe, +3 taş…); Sv60 tek çağrı **+7.440 XP**, +4.200 akçe. Diğer kaldırılmış uçlar (`idle.collect`, `farm.*`, `mastery.up`) `removed`, `ad.claim` `ads-off` ile doğru reddediliyor | `kanit/ekonomi/ekonomi_dogrula.json` |
| ECON-04 | NPC → pazar botu arbitrajı | formül | **Uçtan uca DOĞRULANDI, etkisi küçük** — 12/12 döngü kârlı; net **+%2,6 (Sv20) … +%5,3 (Sv60)** = parça başına **+3 … +14 akçe**. NPC günlük alım sınırı (3/ürün) ve 45 sn bot gecikmesiyle sınırlı; "sınırsız" değil, ama risksiz | `kanit/ekonomi/` |
| ECON-05 | Botlu nüfus asimetrisi | kaynak | **DOĞRULANDI** — botlu kipte 6 haftanın 6'sında Elentha "azınlık" (oran 0,85–0,89) → Bereket açık; **oluşturma ekranında "Bereket +%15 XP · +%10 Akçe"** yazıyor. Botsuz kipte asimetri yok | `kanit/ekonomi/`, `kanit/ui/sancak_02_olustur.png` |
| ECON-06 | Su Verme büyü statları | `u:garp` | **DOĞRULANDI, kapsam daraltıldı** — 149 eşsizin **12**'sinde INT/element statı su verince artmıyor (`u:garp`, `u:kanasa`, `u:erenion`, rahip gürzleri, 6 takı). Büyü odaklı asalarda (`u:ilkkivilcim`, `u:korasa`, `u:kamdegnegi`) `mag`/`elx` +%60 artıyor | `kanit/ekonomi/su_verme_sayim.json` |
| ECON-08 | Taş adı tutarsızlığı | kaynak | **DOĞRULANDI** — `ARENA_SHOP` "Usta İşi Bileği Taşı", diğer yerler "Usta Bileği Taşı" | `kanit/ekonomi/` |
| COMB-01 | `SPEED_OFF` | statik ("6 yetenek") | **DOĞRULANDI** — tamamen etkisiz **7** yetenek (Sprint ×4, Light Feet, Taunt, Slow) + 12 kısmen; 1-1'de oyuncu hızı ×3 → özet **ve** hamle dizisi bayt eş (motor v93) | `kanit/ekonomi/` |
| CONT-01 | Ana görev DAG | statik | **DOĞRULANDI** — `m15` (klan, zorunlu "sefer") 64 düğümün **42**'sini (Bölüm 6–16) kilitliyor; `m24`(b6) ← `m28`(b7) ters bağımlılık; `m03` (Bölüm 1) yetenek puanı ister, yetenek ağacı **Sv10**'da açılıyor (gerçek `skill.add` reddi) | `kanit/ekonomi/anagorev_dag.json` |
| CONT-02 | Koleksiyon/ansiklopedi | Node | **Güncel kaynakta doğrulandı** — 20/20 Paper zırh ve 3/3 ejder eşsizi `itemSources()`'ta 0 kaynak; `rabbit` hiçbir bölge/mod/içerikte yok; gerçek Kristal Nöbeti savaşlarında (kristalbekci, lavyurek dahil 24 tür) **`p.codex`'e hiçbir kayıt yazılmadı** | `kanit/ekonomi/codex_dogrula.json` |
| TECH-05 | Test araçları görünür | canlı | **DOĞRULANDI** — paketli `index.html` yerel kipte Profil'de "Test araçları" görünüyor (`devUI = LOCAL || DEV`); iki halk | `kanit/ui/*_03_profil.png` |
| TECH-06 | HUD V2.1 yükü + 20 sn | kaynak | **DOĞRULANDI** — başkente girerken `v51-hud21-<halk>.js` (~750 KB) iniyor ama `html.h21` hiç açılmıyor (k11 var); ilk savaş ön yüklemesi başkentten **20,2–20,3 sn** sonra başlıyor (zaman aşımı yolu) | `kanit/ui/ui_hedefli_*.json` |
| UI-01 | VS: OTO, 3 yıldız | canlı (1c43395) | **Kısmen** — "3 yıldızla geçersen seri savaş açılır." **hâlâ var**; OTO artık ganimet yazısının üstünde değil (4 px değme), ama kullanıcı kararındaki konumda (sağ alt grup, Karakter'in solu) da değil | `kanit/ui/*_06_vs.png` |
| UI-02 | Menü kapanmıyor | canlı | **DOĞRULANDI** — Menü→Başarımlar: Başarımlar penceresi menünün **altında** açılıyor, menü açık kalıyor; Duyurular ve Diyar Haritası simgeleri boş; "Sunucu bilgileri" duruyor; alt 3 düğme kesik | `kanit/ui/*_04_menu.png`, `*_05_menu_basarim.png` |
| UI-03 | Güneş/güvercin, açılış | canlı | **Kısmen DOĞRULANDI** — oluşturma ekranında Elentha taraf düğmesinde güneş biçimli arma görünüyor; açılışta `img/korant-acilis.jpg` kullanılıyor. 404 **yok** (`amblem_elentha_g8.webp` kırığı giderilmiş) | `kanit/ui/` |
| UI-04 | `#olzdice` | canlı | **DOĞRULANDI** — 32×32 px (<44) | `kanit/ui/` |
| UI-06 | VS güç | canlı | **DOĞRULANDI** — 1-1'de düşman "Güç 466" ama kart "Can 37 · Saldırı 10" | `kanit/ui/` |
| I18N-01 | HUD v11 EN | kaynak | **Görünür metinde TEKRARLANAMADI** — EN'de başkent görünür metninde Türkçe HUD dizesi yok; yalnız bir `title/aria-label`'da "Sohbet kanalı" kaldı. Dizeler hâlâ `EN_CODES` içinde (yanlış yer; çalışıyor) | `kanit/ui/` |
| — | Zafer Anıtı katman şüphesi (Opus) | şüphe | **Tekrarlanamadı** — Anıt penceresi açıkken Çanta üste doğru açıldı | `kanit/ui/` |
| N-02 (yeni) | İlk Alım Paketi | — | **Kaldırılması kararlaştırılmışken başkente girişte kendiliğinden açılıyor** (iki halk) | `kanit/ui/` |
| HUD v11 SSIM | Opus "puanlanmadı" | — | **3 tur bağımsız tekrar** (Fable aracı, paketli sayfa): tam ekran 93,86 / 94,21; sohbet 90,93 / 90,44; alt menü 90,44 / 90,64; **oyuncu paneli 85,37 / 87,65 (<90)** | `kanit/hud11/` |
| U-03/U-04 | Resmî 11 px / 44 px / EN turu | Opus yaklaşık | bkz. §6 | `kanit/olcu_dil/` |

## 2. PostgreSQL yarış testleri (TECH-01/02/09)

Araç: `arac/pg_yaris.mjs` (ürün modülleri yalnız içe aktarılır). İki `createServer` örneği aynı PG veritabanına bağlanır (çoklu sunucu).
Kayıt freni adres başına olduğundan ve bütün istekler 127.0.0.1'den geldiğinden, farklı adreslerden gelen saldırganı canlandırmak için yalnız test
sürecinde `AUTH.maxRegIp` yükseltildi (ürün dosyası değişmedi).

**Kök neden (TECH-01):** `store-pg.mjs commit()` `ver === null` için `SELECT … FOR UPDATE` yapar; satır yoksa kilitlenecek satır olmadığından iki işlem
de "yok" görür ve ikisi de `INSERT … ON CONFLICT (coll,id) DO UPDATE` ile geçer; ikinci işlem birincinin yazdığını **sessizce ezer** ve `true` döner.
`auth.register` bu yolla `auth_user` yazar → **aynı ada iki eşzamanlı kayıt, ilkinin şifresini ezer** (20 turda 2; ilk kullanıcı kendi şifresiyle
giremiyor). Aynı desen `auth_sess`, `news`, `ann`, `flag`, `coop` (Nöbet odası), `nobet`, `baskin`, `hisar` belgelerinde de var.

**Kök neden (TECH-02):** `charCreate` önce `store.create(token=`${key}#${next}`)` sonra ayrı bir `acctPut` yapar. Arada hesap belgesi sürümü değişirse
(`char.select` vb.) `acctPut` çakışır → karakter satırı hesaba bağlanmadan kalır, `next` artmaz → sonraki her denemede aynı belirteç UNIQUE ihlali →
**yakalanmamış hata → HTTP 500, kalıcı**. Ölçüm: 15 hesabın 10'u kalıcı bozuldu.

**Çözüm önerisi (Fable):**
1. `commit()` içinde `o.ver === null` için `INSERT … ON CONFLICT DO NOTHING` + `rowCount === 0` ⇒ `ROLLBACK; return false`. (Alternatif: `pg_advisory_xact_lock(hashtext(coll||id))`.)
2. `charCreate`: oyuncu satırı + hesap belgesi tek işlemde (aynı `commit` çağrısında `create` işlemi) ya da belirteci `next` yerine rastgele/UUID yap ve
   `acctPut` çakışırsa `acctGet` ile yeniden dene (en çok 3) + yetim satırı sil. `store.create` 23505 (`token`) hatasını `conflict`'e çevir (500 değil).
3. Promosyon: `p.promo` yerine hesap belgesinde (`acct.promos`) iz; ya da yorum "karakter başına" diye düzeltilsin (ürün kararı).
4. `test/sunucu/sunucu.test.mjs`'e bu dosyadaki üç yarış senaryosunu ekleyin (MemoryStore ile anlam eşitliği zaten var; eşzamanlı `ver:null` eksik).

## 3. Ses: ölçüm ve çalışma zamanı

- **Çalışma zamanı testi** (`arac/ses_calisma.js`, `kaynak.html`, iki halk, gerçek Chromium + Web Audio): sonuçlar §1 tablosunda. `audioState().recent`
  halkası ve `played/dropped` sayaçlarıyla ölçüldü.
- **Ses yüksekliği** (`arac/loud.py`, FFmpeg `ebur128=peak=true`, 90 dosya): ana tema `kizil-goz.ogg` **+1,0 dBTP / örnek tepe +0,92 dBFS / 24 kırpık
  örnek** → kod çözücü çıkışında taşma. Öneri: yalnız bu iki tema dosyasını −1 dBTP tavanla yeniden kodla (özgün müzik değişmez; yalnız tepe sınırlama);
  diğer 4 dosyada −1 dBTP tavan. Kulakla dinleme bu ortamda yapılamadı (ses çıkışı yok) — dikiş/tını/miksaj **dinlenmedi**.
- **Öneri:** `BUS_TEST.music` için mevcut kısa ezgi (ör. `ui.levelup` müzik kanalında) ve `voice` için kısa NPC repliği; zafer ezgisi için `stop()`
  sonrası ses kaydını serbest bırakın ya da `bt.victory` tekil çalmasını "yeniden başlat" kipine alın; baskın kapanışına `ui.reward`/nötr ezgi;
  `ui-nobet.js` `showResult({ id: 0 })` yerine oda kimliği. Sessiz eylemlere mevcut bankadan ses bağlayın (`nobet.claim` → `ui.chest`, `karaborsa.buy` → `ui.coins`).

**N-01 (yeni): Web bildirimi Android Chrome'da büyük olasılıkla çalışmaz.** SW kaydedilmediği için `showWeb()` `getRegistration()` → `undefined` alıp
`new Notification(...)` kurucusuna düşüyor; Android Chrome bu kurucuyu desteklemez (yalnız `ServiceWorkerRegistration.showNotification`). Masaüstü
Chromium'da çalışır. Fiziksel cihaz kapsam dışı olduğundan **cihazda doğrulanmadı**; kaynak + SW kaydının yokluğu çalışma zamanında doğrulandı.
Bildirim geliştirmesi (birleşik karar A-4) için önce SW kaydı + `DD_BUILD` enjeksiyonu gerekir.

## 4. Dört kademeli XP A/B — Çevrimdışı Sandık (ofc.claim) var / yok

Ön kayıt koşudan önce yazıldı (`kanit/xp_ab/ON_KAYIT.md`). Araç: H1/Keşif ölçümünün resmî politikası `tools/kabul/kesif/kesif_pay_olc.mjs`'in
**tek satır farklı** kopyası (`NO_OFC=1` iken `ofc.claim` çağrılmaz; diff `kanit/xp_ab/girdi_sha256.txt` yanında). `POLICY_CAP=70`, `DAYS=70`,
`STOP_AT_65=1`; rota `aktif` (Keşifsiz, onaylı XP politikası) ve `k4x4` (Keşif ölçüt rotası); 8 uzmanlık × 4 kademe × 5 açık geliştirici tohumu
(981–985000001; depodaki tohumlarla çakışmaz, holdout değil) × 2 kol = **640 koşu, 0 geçersiz, 0 ulaşamayan**. Eşli fark aynı tohum/yol/kademe üzerinden.

| Rota | Kademe (hedef) | Sandık **var** (mevcut politika) | Sandık **yok** | Eşli Δ ortalama [en az…en çok] | Sandığın koşu başına payı |
|---|---|---:|---:|---:|---|
| aktif | Normal (40) | 39,73 ✔ | **42,55 ✘** | **+2,83** [0…+6] | 287.603 akçe, 3,35 doğrudan seviye |
| aktif | Bronz (36) | 36,58 ✔ | **38,88 ✘** | **+2,30** [+1…+7] | 262.852 akçe, 2,95 seviye |
| aktif | Gümüş (32) | 31,98 ✔ | **33,62 ✘** | **+1,65** [0…+3] | 231.756 akçe, 3,77 seviye |
| aktif | Platin (28) | 28,18 ✔ | **29,43 ✘** | **+1,25** [−1…+3] | 203.805 akçe, 2,98 seviye |
| k4x4 | Normal (40) | 39,15 ✔ | **41,58 ✘** | +2,42 | 283.494 akçe |
| k4x4 | Bronz (36) | 35,70 ✔ | **37,85 ✘** | +2,15 | 256.288 akçe |
| k4x4 | Gümüş (32) | 31,10 ✔ | 32,88 ✔ | +1,77 | 225.225 akçe |
| k4x4 | Platin (28) | 27,70 ✔ | 28,80 ✔ | +1,10 | 200.670 akçe |

Uzmanlık ortalamaları (rota `aktif`, var → yok, gün): ağu 41,4→44,6 / 37,8→40,8 / 32,6→34,2 / 28,8→29,8 · alaz 38,6→42,4 / 35,6→38,2 / 31,4→33,2 / 27,8→28,6 ·
boran 38,8→41,2 / 35,8→37,8 / 31,4→33,2 / 27,4→29,0 · bozan 40,2→42,8 / 37,4→39,6 / 32,6→34,2 / 28,6→30,4 · nişancı 39,6→42,0 / 36,0→38,4 / 32,0→33,0 / 28,0→29,0 ·
otacı 40,8→43,8 / 38,0→40,4 / 32,4→34,8 / 28,8→30,0 · sur 40,2→42,6 / 36,8→39,0 / 32,4→34,0 / 28,6→30,0 · yaran 38,2→41,0 / 35,2→36,8 / 31,0→32,4 / 27,4→28,6.

**Sonuç:**
- "Sandık var" kolu Fable'ın 10.12 geliştirici ölçümüyle (`e4c0b44`: 39,71 / 36,59 / 32,11 / 28,45) uyumlu → **mevcut "XP bantta" hükmü, kaldırılmış
  Çevrimdışı Sandık'ın ödülüne dayanıyor.**
- Sandık kaldırılınca (CLEAN-01 kararı) onaylı politikada **dört kademenin dördü de ±1 bandının dışına çıkıyor** (+1,25 … +2,83 gün); Neon'un CAP100
  tahmini (+1,50) CAP70'te Normal/Bronz için daha büyük çıktı. Keşif ölçüt rotası `k4x4`'te Normal/Bronz dışarıda, Gümüş/Platin içeride.
- Sandık koşu başına ≈200–290k akçe ve ≈3 doğrudan seviye veriyor; ekonomi defterleri (EKONOMI_65, Kapı 3, Keşif payı) da bu kaynakla ölçüldü.
- **Öneri (denge Fable'ın):** `ofc.claim`'i kapatıp aynı koşucularla yeniden kalibre et (ör. aşama tekrar XP'si / Keşif `xpShare` / günlük görev ödülü — birleşik
  karar A-1 "10 hafif görev" bu boşluğu doldurmak için doğal aday); XP_POLICY, EKONOMI_65, `kesif_pay_olc`, H1 koşucularından `ofc.claim` satırını çıkar.

## 5. Ekonomi

### 5.1 Kristal Nöbeti (ECON-01) — gerçek dispatch, bir gün (72 yuva)

Araç: `arac/nobet_gun.mjs`. Oyuncu her yuvaya kayıt olur, 1.–14. dakikada dakikada bir savaşır (12. dakikadan sonra Lav Yürek boss'u dahil), 16.
dakikada sandık ister. Kayıt ücreti 100.000 akçe.

| Kip | Yuva | Kazanılan (Mavi) | Savaş | Net akçe | Net Yakut | Net Köz | Usta taşı | Mühür |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Botlu, Sv50 Kragmir | 72 | **24** | 999 | −5.452.092 | +960 | **+72** | +48 | +24 |
| Botlu, Sv65 Elentha | 72 | **25** | 996 | −5.267.716 | +1.000 | **+75** | +50 | +25 |
| Botsuz (tek oyuncu), Sv60 | 24 | **0** | 336 | −2.279.472 | 0 | 0 | 0 | 0 |

- Neon'un "1 savaş kazanıp beklemek yetiyor" ve "günde 72 kez / 720×" iddiası **gerçekleşmiş kullanım değildir**: botlu kipte nöbetlerin ~1/3'ü
  kazanılıyor, kalan 2/3'te bot partileri kotayı dolduramıyor; tek oyuncu botsuz sunucuda hiç kazanamıyor (55 dalga).
- **Asıl sınır akçe:** XP A/B koşusunun defterinden Sv46+ günlük net akçe artışı medyanı Normal 113k, Bronz 123k, Gümüş 130k, Platin 147k. Yuva başına
  beklenen net ≈ −100k + ⅓·60k = **−80k akçe** → günde ≈1,4–1,8 nöbet karşılanabilir ⇒ **≈1,4–1,8 Köz/gün, ≈19–24 Yakut/gün** (botlu kipte).
  Sv46–65 arası ~20+ günde bu, H1 Kapı 3 defterindeki "Kristal Nöbeti sandıkları (+1/+3)" kaynağının **onlarca Köz** üretebileceği anlamına gelir.
  H1 Kapı 1 (yalnız baskın kişisel katkısı 0,30) bu kaynaktan bağımsızdır; ama Kapı 3 defteri ve "+7/+8 erişimi" bu kaynakla ölçülmelidir.
- **Öneri:** Etkinliği kaldırmadan günlük sandık tavanı (ör. 1 Mavi/gün) ya da Köz'ü yalnız günün ilk kazanılan nöbetine bağlama; botlu/yerel kipte
  bot partilerinin katkısı gerçek sunucu davranışına göre ayrı raporlansın. Kesin ayar Fable'ın (Kapı 3 defteriyle).

### 5.2 Diğer ekonomi bulguları
Bkz. §1 (ECON-02/03/04/05/06/08). Öneriler: `ofc.claim` → `fail('removed')` + negatif test; Örs sekmelerini ürün kararına göre bağla ya da Örs Tozu'nu
Karaborsa'dan kaldır (ölü para satışı); `pickGrade` → `x.p <= minPlus(x.b)`; NPC'den alınan ekipmana `nt: 1` ya da bot alıcıda `PIECE_K` çarpanı;
nüfus botlarını simetrik başlat; Su Verme'de `int`/element/direnç çarpanı (12 eşsiz) + önizlemede tüm stat farkı.

## 6. Okunabilirlik (resmî 11 px / 44 px) ve EN turu — Opus U-03/U-04 tamamlaması

Kullanıcı kararıyla (iki halk aynı arayüz) yalnız **Elentha** ölçüldü.

**Pencereler — resmî araç `test/tarayici/olcu.js`** (72 ekran/sekme; 67 açıldı, 5'i yeni karakterde kilitli):

| Ölçü | 880×406 | 667×375 |
|---|---:|---:|
| Gerçek <11 px yazı (0 px gizli düğmeler hariç) | 44 düğüm, **7 ekran**, en küçük **9,5 px** | 56 düğüm, 7 ekran, en küçük 9,5 px |
| <44 px dokunma hedefi | 12 düğüm, 4 ekran (Ayarlar/Erişilebilirlik sekme düğmeleri 32 px, bildirim anahtarları 52×26, İksirci "Git" 22 px) | 29 düğüm, 13 ekran |
| Etiket kırılması | 252 | 252 |

En yoğun <11 px ekranlar (880): Sefer bölgeleri, Dünya Baskını ödül satırları (10 px), Kapı, Etkinlikler; 667'de Karakter/Parti/Yetenek (17'şer).

**Başkent HUD'ı — bu aracın kapsamı dışında; ayrıca ölçüldü** (`arac/hud_yazi.js`, CSS dönüşüm ölçeği dahil etkili px, `#hud` + `#chatbar` görünür metin):

| Görünüm | Elentha <11 px | <9 px | En küçük |
|---|---:|---:|---|
| 880×406 | **31 / 40** | 11 | "DENEME SÜRÜMÜ" 6,7 · saat 7,8 · "Güç" 8,0 · "PREMIUM" 8,0 · kaynak 8,1 · "Ansiklopedi" 8,1 |
| 667×375 | **39 / 40** | 15 | "DENEME SÜRÜMÜ" 6,2 · saat 7,2 · "Güç" 7,4 |

(Ölçüm sırasında Kragmir de bir kez ölçülmüştü: 880'de 37/40, en küçük 6,2 px; 667'de 39/40, en küçük 5,7 px.)
→ Neon UI-05 ve Opus U-04 **resmî ölçüyle doğrulandı**: HUD v11 SSIM ≥90 sonucu (§1) küçük canlı yazıyla elde ediliyor; okunabilirlik ve SSIM birlikte
çözülmeli (birleşik karar B09: "okunabilirliği piksel uğruna bozma"). Ayrıca yerel derlemede "DENEME SÜRÜMÜ" rozeti görünüyor (TECH-05 ile aynı kök).

**EN turu (`test/tarayici/dil.js`)**: ilk koşu bellek yetersizliğinde tarayıcı çökmesiyle yarıda kaldı (çekirdek OOM); yeniden koşu **kullanıcı kararıyla atlandı**
(tam ekran EN taraması yapılmadı). Başkent HUD'ında EN görünür metin denetimi yapıldı: Türkçe dize yok, yalnız bir `title/aria-label` "Sohbet kanalı" (bkz. I18N-01).

## 7. Performans (B4) — resmî profil

| Sunucu | Soğuk ilk ekran | Soğuk karakter | **Soğuk başkent** | Sıcak başkent | Başkente kadar bayt (soğuk) |
|---|---:|---:|---:|---:|---:|
| `sunucu.mjs` (brotli, `DD_YEREL=1`) | 5,42 sn | 24,52 sn | **25,26 sn** (25,0 / 25,3 / 25,6) | **6,93 sn** | 3,66 MB / 57 istek |
| `python3 -m http.server` (sıkıştırmasız) | 15,33 sn | 48,64 sn | **49,34 sn** | 6,40 sn | 9,09 MB / 55 istek |

Ölçüm sırasında XP koşuları ve diğer tarayıcı testleri `SIGSTOP` ile durduruldu (yük ortalaması 1,5–2,1). Hedef <10 sn (ideal <6) **soğuk açılışta
karşılanmıyor**; sıcak açılışta karşılanıyor. 1,6 Mbit/sn'de 3,66 MB tek başına ≈18 sn. En büyük soğuk aktarımlar: `pk-oyun` 806 KB, `korant-acilis.jpg`
600 KB, `p23-acilis-png.js` 372 KB, `v15-giris.bin` 331 KB, `pk-stil` 295 KB, `amblem-glif-png.js` 164 KB, **`three.module.min.js` 148 KB (2B varsayılan
kipte gereksiz)**, `hub2d-grafik5-veri.js` 103 KB. Karakter ekranına geçiş (ilk ekran → karakter) soğukta ~19 sn: karakter ekranının görsel paketleri
"Oyuna gir"den sonra iniyor. Öneri: three.js ve HUD V2.1'i varsayılan yoldan çıkar; açılış görselini (600 KB) ve `v15-giris.bin`'i küçült/ertele;
karakter ekranı paketini ilk ekran boştayken önden indir. (Fable'ın Yapıt ölçümü "giriş düğmesine kadar" 15,67 sn idi; bu ölçüm başkente kadardır.)

## 8. Yeni bulgular (bu çalışmada ortaya çıkan)

| Kod | Bulgu | Etki | Öneri |
|---|---|---|---|
| N-01 | SW hiç kaydedilmiyor; web bildirimi `new Notification` kurucusuna düşüyor | Android Chrome'da cihaz bildirimi çalışmaz (kaynak düzeyinde; cihazda doğrulanmadı); `sw.js` ölü kod | SW kaydı (+`DD_BUILD`), `showNotification` |
| N-02 | Kaldırılması kararlaştırılan **İlk Alım Paketi** başkente girişte kendiliğinden açılıyor | Yeni oyuncunun ilk ekranı kaldırılmış ürünle kapanıyor | Açılış tetikleyicisini ve pencereyi kaldır |
| N-03 | `charCreate` 23505 (`dd_players_token_key`) yakalanmıyor → HTTP 500 | Kalıcı hesap bozulması (TECH-02'nin görünen yüzü) | §2 |
| N-04 | Kristal Nöbeti savaşları hiçbir yaratığı ansiklopediye yazmıyor (yalnız 4 boss değil) | Koleksiyon/Gören Göz | `nobet` savaş sonucuna `codex` kaydı |
| N-05 | Ana tema dosyası kırpılıyor (+1,0 dBTP) | Bazı cihazlarda çatırtı | §3 |
| N-06 | Oluşturma ekranında bot nüfusuna dayalı "Bereket +%15 XP · +%10 Akçe" Elentha'ya kalıcı gösteriliyor | Yerel/botlu kipte yanıltıcı ve dengesiz | ECON-05 çözümü |

## 9. Doğrulanamayanlar ve sınırlar (dürüst kayıt)

- **Safari/WebKit**: bu ortamda yok (yalnız Chromium; `playwright install` kuralı gereği kurulmadı) → `.m4a` MIME'ın Safari etkisi ölçülemedi.
- **Kulakla dinleme**: ses çıkışı yok; bütün ses sonuçları sayısal/çalışma zamanı sayaçlarıdır.
- **Gerçek CDN / claude.ai Yapıt ağı**: ölçülmedi (Fable'ın da kaydettiği bot denetimi); B4 yerel sunucu + CDP kısıtıyla yapıldı (resmî tanım budur).
- **Fiziksel cihaz**: kapsam dışı.
- **Holdout/R28/R29**: dokunulmadı.
- AUD-01a için Nöbet dalga akışı, ürünün iki çağrı yolu (`coop.done` tapı + `hooks.battleResult(0)`) sayfa içinden aynı sırayla tetiklenerek canlandırıldı;
  gerçek çok oyunculu nöbet odası kurulmadı.
- Hedefli ekran kareleri yalnız bulgu kanıtıdır; P35 90/100 ekran puanlaması (P8 işi) yapılmadı, yalnız HUD v11 SSIM aracı tekrarlandı.

## 10. Fable için öncelik sırası (önerim)

1. **P0 güvenlik/veri:** TECH-01 (`ver:null` → DO NOTHING), TECH-02/N-03 (karakter oluşturma atomikliği), testleri `sunucu.test.mjs`'e ekle.
2. **Kaldırılmış sistemler:** `ofc.claim` kapat + XP bandını §4'e göre yeniden doğrula; İlk Alım Paketi (N-02); Test araçları yayında gizli (TECH-05).
3. **Kullanıcı kararı ihlalleri (UI):** Menü kapanışı + boş simgeler + kesik düğmeler (UI-02), 3 yıldız metni ve OTO konumu (UI-01), Elentha güneş arması (UI-03), `#olzdice` 44 px.
4. **Ekonomi:** Kristal Nöbeti günlük sandık/Köz tavanı (Kapı 3 defteriyle), Örs Tozu ölü para, `pickGrade`, Su Verme 12 eşsiz, ECON-04/05.
5. **İçerik akışı:** `m15` klan zorunluluğu, `m24←m28`, `m03` Sv10; ansiklopedi (Nöbet/baskın kayıtları, Paper/ejder kaynakları, `rabbit`).
6. **B4:** soğuk açılış 25 sn → three.js/HUD V2.1/açılış görselleri; giyinik bekleyicisi `.k11`.
7. **Ses:** tema kırpılması, Dene (Müzik/Ses), zafer kilidi, baskın kapanışı, sessiz eylemler, `.m4a` MIME + `buildId()` `js/`.

## 11. Yeniden üretim

```
git worktree add --detach <dizin> ca0431227c9a0f03aab034a4fbb933cb793d92ca
(cd <dizin>/sunucu && npm install) ; export DATABASE_URL=$(bash <dizin>/test/sunucu/pg-hazirla.sh)
NODE_PATH=<playwright> bash <dizin>/test/calistir.sh tarayici
node arac/pg_yaris.mjs <dizin> postgres://korant@127.0.0.1:55432/korant_yaris kanit/pg/pg_yaris.json
python3 -m http.server 8790 -d <dizin>/oyun-son &  ; node arac/ses_calisma.js 8790 out.json sancak ; node arac/ui_hedefli.js 8790 out/ sancak
python3 -I arac/loud.py <dizin>/oyun-son loudness.json
node --experimental-default-type=module arac/ekonomi_dogrula.mjs|nobet_gun.mjs|ek_dogrula.mjs|codex_dogrula.mjs|anagorev_dag.mjs <dizin>/oyun-son out.json
cd arac/xp_ab && for o in 0 1; do NO_OFC=$o PAR=3 bash kos.sh <dizin>/oyun-son <çıktı> isler.txt; done
(cd <dizin>/sunucu && DD_YEREL=1 DD_BOTS=0 PORT=8853 node sunucu.mjs &) ; AG=yavas4g CPU=4 VW=667x375 node <dizin>/tools/perf/acilis_olc.js http://localhost:8853/ b4.json 3
PORT=8790 bash <dizin>/tools/hud11/tur.sh <çıktı> ""
PORT=8790 node <dizin>/test/tarayici/olcu.js <halk> out.json 880 406 ; … 667 375 ; node <dizin>/test/tarayici/dil.js <halk> out.json 880 406
```
