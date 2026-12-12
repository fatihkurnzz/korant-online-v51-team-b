# KAY — Kayıt / göç / veri kaybı / kopma-yeniden bağlanma denetimi (Opus 5.5)

- Aday kaynak SHA: **d80a31e10c5f59c5bef2eeb585ee77fcb7a31f3a** (team-b/batu-devam). Bütün bulgular bu SHA'ya aittir.
- Çalışma kopyası: `/tmp/claude-0/s/123195740413/scratchpad/k-kayit` (oyun kodu DEĞİŞTİRİLMEDİ; geçici teşhis değişikliği de yapılmadı).
- Betikler: `_opus_denetim/betik/`, ham kanıtlar: `_opus_denetim/kanit/`.
- Ortam: Node 22, Playwright Chromium, PostgreSQL 16 (izole küme `/tmp/pgk/kayit`, port 55434; iş sonunda durduruldu).
- Okuma ↔ çalıştırma ayrımı: her bulguda "Kanıt türü" alanı var. Canlı kanıtlanmayanlar ACIK_RISK.

## Bulgu özeti

| ID | Önem | Durum | Tek satır |
|---|---|---|---|
| KAY-01 | YUKSEK | FAIL (canlı) | Yerel kip: ikinci sekme açılışta okuduğu ESKİ dünyayla karakter seçince birinci sekmenin ilerlemesini siler |
| KAY-02 | YUKSEK | FAIL (canlı) | Sunucu kipi: idempotency anahtarı yok; yanıtı kaybolan alım/Örs işlemi oyuncu yeniden basınca İKİ KEZ uygulanır |
| KAY-03 | YUKSEK | FAIL (canlı) | FileStore: onaylanmış işlem 200 ms içinde süreç ölürse (SIGKILL/OOM/elektrik) kalıcı olarak kaybolur |
| KAY-04 | YUKSEK | FAIL (canlı) | FileStore: bozuk dunya.json ilk açılışta kenara alınır; ikinci açılış (otomatik yeniden başlatma) BOŞ dünya kurar, adlar başkasına kaydedilebilir |
| KAY-05 | ORTA | FAIL (canlı) | Kuşanılı eşyanın tabanı içerikten kalkarsa hesap kilitlenir: her ping TypeError, sunucuda `/api/me` 500; yerel kipte kurtarma kartı yok |
| KAY-06 | ORTA | FAIL (canlı) | Yerel kip: işlemden sonra 250 ms içinde sekme kapanırsa ilerleme kaybı (pagehide/visibilitychange'de yazım yok) |
| KAY-07 | ORTA | FAIL (canlı) | `battle.start` yanıtı kaybolursa istemci savaşı bilmez; her işlem `in-battle` reddi alır, ana ekran sonra savaşı sessizce terk eder (enerji yanar) |
| KAY-08 | ORTA | FAIL (canlı) | Bozuk yerel kayıtla her açılış yeni bir `_bozuk_<zaman>` tam kopyası yazar; temizlik yok → kota birikimi |
| KAY-09 | DUSUK | FAIL (canlı) | Durum normalleştirme yok: eksik/yanlış türde alan (items, stats, daily, heroes) hesabı kilitler; NaN/Infinity→null, metin sayılar olduğu gibi kalır |
| KAY-10 | DUSUK | FAIL (canlı) | Oyun sırasında 401: yalnız toast; giriş ekranı açılmaz, jeton silinmez, sayfa yenilenene dek her işlem aynı hatayı verir |
| KAY-11 | DUSUK | ACIK_RISK (okuma) | Kota yüzünden bozuk kayıt ayrı anahtara alınamadıysa "Son yedekten yükle" asıl (tek) bozuk kopyayı onaysız ezer |
| KAY-12 | DUSUK | ACIK_RISK (okuma) | `battle.finish` 4 denemede ulaşmazsa ana ekran savaşı terk eder: Meydan/canlı düelloda kazanılmış savaş YENİLGİ yazılabilir |
| KAY-13 | DUSUK | ACIK_RISK (okuma) | Gelecek sürüm (p.v > 6) oyuncu durumu sunucuda sessizce işlenir (sürüm düşürmede koruma yok); yerel kipte korunuyor |
| KAY-14 | BILGI | — | Yerel kipte içe aktarma yok; dışa aktarma yalnız kurtarma kartında; kota uyarısı oturumda yalnız bir kez |
| KAY-15 | BILGI | PASS | Yerel kayıt sunucuya sızmıyor (sunucu yalnız eylem alır; kayıt/dump kabul eden uç yok) |

PASS olan ölçümler (gerçek koşu): F-001 tarayıcı testi (bozuk/yarım kayıt → kart, ham yedek, dışa aktar, yedekten yükle, v1 göçü, v99 → kart + iki adımlı onay, sekme uyarısı 143 ms); `upgradeState` idempotent; v1 → v6 eşzamanlı göç PG'de (12 paralel ping, iki havuz) tek kez ve doğru (INT→MP bir kez); PG büyük durum (222 KB, 500 eşya) bayt bayt aynı geri geliyor; `battle.finish` yinelenen bildirim (mevcut test), `battle.act` aynı (i,c) aynı nonce (kod + mevcut test); çevrimdışı → `network`, çevrimiçi dönünce işlem gidiyor; derleme değişince 409 stale kilidi; SIGTERM ile kapatmada FileStore kalıcı; xp_goc birim testi; mevcut sunucu testleri PG ile 12/12.

---

## Bulgular

### KAY-01 — YUKSEK — Yerel kip sekme devri eski dünyayla birinci sekmenin ilerlemesini siler
- Dosya: `oyun-son/js/api.js:134-154` (boot'ta `store.load`, `store.dirty` sekme kilidi), `api.js:176` (`claimTab()` ardından `ping` → yazım).
- Tekrar: `python3 -m http.server 18434 -d oyun-son & ; ONLY=s2 PORT=18434 node _opus_denetim/betik/t2_yerel.js out.json`
  Adımlar: sekme 1 karakter oluştur/oyna; sekme 2'yi aç (karakter seçme ekranında bekler — boot dünyayı localStorage'dan BELLEĞE yükledi); sekme 1'de 3 alım (iksir 5→35, kayıt 35); sekme 2'de "Oyuna gir".
- Beklenen: sekme 2 güncel kaydı (35) görür; ya da devralmadan önce kaydı yeniden okur.
- Gerçek: sekme 2 iksir **5** görür ve kendi eski dünyasını yazar: localStorage 35 → **5**; üçüncü açılış 5. Sekme 1 kilitlenir (uyarı doğru), ama ilerlemesi silinmiştir. Hiç JS hatası yok.
- Kanıt: `kanit/t2_yerel.json` → `s2` (`kayit_sekme1_sonrasi:[35]`, `kayit_sekme2_devirden_sonra:[5]`, `ucuncu_acilis:5`). Kanıt türü: gerçek Chromium koşusu.
- Kök neden: dünya yalnız boot'ta okunur; `char.select` anında localStorage'daki daha yeni kayıt yeniden yüklenmez, sekme sahipliği (K_SESS) alındıktan sonra bellekteki eski dökümle yazılır. Mevcut F-021 testi yalnız "uyarı çıktı mı"ya bakıyor, veri bütünlüğüne bakmıyor.
- Çözüm: `char.select/char.create` (ve her claimTab) öncesinde K_WORLD'ü yeniden oku ve store'u yeniden kur (ya da kayıtta artan bir `seq`/zaman tut; yazmadan önce localStorage'daki seq bellektekinden büyükse yazmayı reddet ve sayfayı yenilet). `storage` olayında K_WORLD değişirse sahip olmayan sekmenin belleğini geçersiz say.
- Fable REV04 etkisi: HAYIR (api.js kayıt katmanı; grafik dışı).

### KAY-02 — YUKSEK — Yanıtı kaybolan işlem yeniden gönderilince çift uygulanır (idempotency yok)
- Dosya: `oyun-son/js/api.js:54-65,193-202` (istek kimliği yok), `oyun-son/shared/world.js:576` (dispatch'te yineleme denetimi yok; yalnız `battle.finish` için `p.fin`, `battle.act` için (i,c)). `ui-core.js:73 run()` hata sonrası durumu yenilemez.
- Tekrar: `SPORT=18436 node _opus_denetim/betik/t4_sunucu_ag.js . out.json` (PG için `DATABASE_URL=… ` önüne). Betik `/api/act` isteğini Playwright `route.fetch()` ile sunucuya iletir (uygulanır), sonra `route.abort('failed')` ile yanıtı istemciye ulaştırmaz.
- Beklenen: oyuncu bir kez "10 Can iksiri al"a bastı, "Sunucuya ulaşılamadı" gördü, tekrar bastı → toplam 1 alım (ya da ikinci istek ilkinin sonucunu döndürür).
- Gerçek (dosya ve PG deposunda aynı): iksir 5 → **25**, akçe 500 → **200** (iki alım, −300). İlk hatadan sonra istemci durumu eski kalır (akçe 500 görünür) → oyuncunun yeniden basması doğaldır. Örs: ilk `anvil.upgrade` sunucuda uygulandı (taş 3→2, akçe 200→40, +1→+2) ama istemci görmedi; ikinci basış yalnız akçe yetmediği için `no-akce` ile reddedildi — akçe yetseydi ikinci basma denemesi yapılacaktı (+6 üstünde artı düşürme riski).
- Kanıt: `kanit/t4_sunucu_ag_dosya.json` ve `kanit/t4_sunucu_ag_pg.json` → `T1_npc_pot`, `T2_ors`. Kanıt türü: gerçek sunucu süreci + Chromium.
- Kök neden: istemci her işleme benzersiz kimlik eklemiyor; sunucu son N işlem kimliğinin sonucunu saklamıyor. TIMEOUT (20 sn) sonrası istek sunucuda yine işlenebilir.
- Çözüm: istemci her `act`'e `rid` (rastgele, sekme başına artan) eklesin; sunucu oyuncu kaydında son ~32 `rid → result` tutsun, aynı `rid` gelirse yeniden uygulamadan aynı sonucu ve güncel durumu dönsün. Ağ hatasından sonra istemci aynı `rid` ile otomatik yeniden denesin (kullanıcı yeniden basınca da aynı bekleyen rid kullanılsın) ya da en azından bir `ping` ile durumu tazelesin.
- Fable REV04 etkisi: HAYIR.

### KAY-03 — YUKSEK — FileStore onay sonrası 200 ms veri kaybı penceresi
- Dosya: `sunucu/store-file.mjs:20` (`setTimeout(flush, 200)`), yanıt `sunucu/sunucu.mjs` `/api/act` işleyicisi commit sonrası hemen gönderilir.
- Tekrar: `node _opus_denetim/betik/t3_dosya_sigkill.mjs . out.json`
- Beklenen: istemciye `ok` dönen işlem kalıcıdır.
- Gerçek: `npc.pot` → yanıt `ok, pots 15, akçe 350`; hemen `SIGKILL`; dosyada ve yeniden açılışta **pots 5, akçe 500**. SIGTERM ile kapatmada kayıp yok (close() flush ediyor).
- Kanıt: `kanit/t3_dosya_sigkill.json` (`kayip:true`, `sigterm:{beklenen:15,sonra:15}`). Kanıt türü: gerçek süreç.
- Kök neden: yazım ertelenmiş ve yanıt yazımı beklemiyor; tüm dünya her seferinde eşzamanlı yeniden yazılıyor.
- Çözüm: FileStore yalnız geliştirme içinse açılışta uyarı verip üretimde reddet (DATABASE_URL zorunlu); kalacaksa commit sonrası flush'ı bekleyen (ya da ekleme-günlüğü/WAL) yazım; en az `uncaughtException`/`SIGHUP` işleyicisinde flush.
- Fable REV04 etkisi: HAYIR.

### KAY-04 — YUKSEK — Bozuk dunya.json: ikinci açılış boş dünya kurar
- Dosya: `sunucu/store-file.mjs:11-17`.
- Tekrar: aynı betik (`t3_dosya_sigkill.mjs`) dosyayı 200 bayta keser, sunucuyu iki kez başlatır.
- Beklenen: veri okunamadıysa sunucu her açılışta durmalı (operatör karar verene dek); yeni/boş dünya kurulmamalı.
- Gerçek: 1. açılış: dosya `dunya.json.bozuk-<zaman>` olarak taşınır, süreç çıkar (doğru). 2. açılış (systemd/pm2/docker `restart=always` tipik): `dunya.json` yok → **boş dünya** açılır; eski kullanıcı `bad-login` alır, aynı kullanıcı adı başkasınca **yeniden kaydedilebilir** ("ALINDI"); 200 ms sonra yeni boş `dunya.json` yazılır. Eski veri `.bozuk-*` dosyasında durur ama geri yüklenince ad/jeton çakışması olur.
- Kanıt: `kanit/t3_dosya_sigkill.json` → `bozuk_ilk`, `bozuk_ikinci`, `dizin_ikinci_sonrasi`. Kanıt türü: gerçek süreç.
- Kök neden: "dosya yok" ile "dosya kenara alındı" ayırt edilmiyor.
- Çözüm: bozuk dosyayı taşımak yerine yerinde bırakıp hata ver (ya da `.bozuk-*` varken açılışı reddet, açık `DD_YENI_DUNYA=1` ister). Ayrıca son N geçerli dosyanın döner yedeği (`dunya.json.1…`).
- Fable REV04 etkisi: HAYIR.

### KAY-05 — ORTA — İçerikten kalkmış eşya kimliği hesabı kilitler
- Dosya: `oyun-son/shared/items.js:721` (`itemScore` → `itemBase(it.b).tier`, null denetimi yok), çağıran `hero.js:235-239` (`gearScore`) ← `world.js` `touchSeen/itemLevel` (her yazan işlem).
- Tekrar: `node _opus_denetim/betik/b1b_yigin.mjs oyun-son` · `DATABASE_URL=… node _opus_denetim/betik/t5_pg.mjs . out.json` · yerel: `ONLY=s5 node _opus_denetim/betik/t2_yerel.js out.json`.
- Beklenen: bilinmeyen taban zararsızca yok sayılır / çantaya "eski eşya" olarak düşer; hesap açılır.
- Gerçek: `ping` → `TypeError: Cannot read properties of null (reading 'tier')`. Sunucuda `/api/me` **500** (istemci açılışta /api/me çağırdığından oyuncu giremez); doğrudan API ile `item.unequip` çalışıyor ama arayüzden ulaşılamaz. Yerel kipte "Oyuna gir" TypeError, `S=null`, kurtarma kartı YOK (kayitCoz yalnız döküm şeklini denetler). Kuşanılmamış bilinmeyen eşyada ping geçiyor.
- Kanıt: `kanit/b1b_yigin.log`, `kanit/t5_pg.json` → `kaldirilmis_esya.me:[500,"server"]`, `kanit/t2_yerel.json` → `s5`, `kanit/b1_durum.json` → `esya_bilinmeyen_kusanili`. Kanıt türü: gerçek koşu (tetikleyici — eşya kimliğinin içerikten kaldırılması — bu SHA'da gözlenmedi).
- Çözüm: `upgradeState`'e "bilinmeyen taban" göçü (kuşanılıysa çıkar, `b`'yi bilinen eşdeğerine eşle ya da posta ile karşılık ver); `itemBase` null dönüşünü `itemScore/itemName` gibi toplu yerlerde koru; içerik testine "kaldırılan kimlik için göç eşlemesi var mı" denetimi.
- Fable REV04 etkisi: BELKI (REV04 eşya/ikon kimliği değiştirirse tetiklenir).

### KAY-06 — ORTA — Yerel kip 250 ms yazım penceresi
- Dosya: `oyun-son/js/api.js:149-154` (`setTimeout(…, 250)`); `pagehide`/`visibilitychange` ile flush yok (grep ile doğrulandı).
- Tekrar: `ONLY=s1 PORT=18434 node _opus_denetim/betik/t2_yerel.js out.json` (işlem yanıtı ekranda göründükten hemen sonra `page.close({runBeforeUnload:true})`).
- Beklenen: ekranda görünen sonuç kalıcı.
- Gerçek: ekranda iksir 10, yeniden açılışta **5**; kayıt hiç yazılmamış.
- Kanıt: `kanit/t2_yerel.json` → `s1`. Kanıt türü: gerçek Chromium.
- Çözüm: `pagehide` ve `visibilitychange(hidden)`'da bekleyen yazımı eşzamanlı uygula; mobilde uygulama arka plana atılınca da tetiklenir.
- Fable REV04 etkisi: HAYIR.

### KAY-07 — ORTA — `battle.start` yanıt kaybında takılma ve sessiz terk
- Dosya: `oyun-son/shared/modes.js:684` (`in-battle`), `oyun-son/js/api.js:63` (ret yanıtında durum yok), `oyun-son/js/ui-hub.js:283` (ana ekranda `S.battle` varsa otomatik `battle.abandon`).
- Tekrar: `t4_sunucu_ag.js` → T3.
- Gerçek: sunucu savaşı açtı (enerji 120→114), istemci `S.battle=null`; yeniden "Savaş" → `in-battle: Önce devam eden savaşı bitir veya terk et.`, Tüccar → `in-battle`; arayüzde terk düğmesi yok. Durum ancak başarılı bir işlemle (ping) tazelenince ana ekran savaşı sessizce terk ediyor; enerji iade yok (dosya ve PG aynı).
- Kanıt: `kanit/t4_sunucu_ag_*.json` → `T3_savas_baslat`.
- Çözüm: `in-battle` (ve genel olarak ret) yanıtlarına güncel `state` ekle ya da istemci bu kodda `ping` ile tazeleyip savaşı sürdürmeyi önersin; ağ hatasından sonra `battle.start`'ı aynı `rid` ile yeniden dene (KAY-02). Başlamamış (0 hamle) savaşın terkinde enerjiyi iade etmeyi değerlendir.
- Fable REV04 etkisi: HAYIR.

### KAY-08 — ORTA — Her açılışta yeni `_bozuk_` kopyası
- Dosya: `oyun-son/js/api.js:140-142`.
- Tekrar: `ONLY=s3 node _opus_denetim/betik/t2_yerel.js out.json`.
- Gerçek: 4 açılışta 1,2,3,4 kopya (her biri tam kayıt boyutu); temizlik/üst sınır yok. Büyük kayıtta ("Yeniden dene" düğmesi de sayfayı yeniler) birkaç denemede kota dolar; sonra yedek ve yeni kayıt da yazılamaz.
- Kanıt: `kanit/t2_yerel.json` → `s3`.
- Çözüm: aynı ham içerik zaten bir `_bozuk_` anahtarında varsa yeniden yazma (özet karşılaştır); en çok 1–2 kopya tut.
- Fable REV04 etkisi: HAYIR.

### KAY-09 — DUSUK — Yapısal normalleştirme yok
- Dosya: `oyun-son/shared/state.js:145-192` (`upgradeState` yalnız `undefined` alanları doldurur, tür denetimi yok).
- Tekrar: `node _opus_denetim/betik/b1_durum_dayaniklilik.mjs oyun-son out.json`.
- Gerçek: `items` yok/nesne, `heroes` yok, `stats` yok, `daily:null` → her ping TypeError (hesap kilitli). `akce:NaN`→`null`, `energy:Infinity`→`null`, `akce:'999999'`, `lvl:'5'` olduğu gibi kalır. Sunucu kipinde bu durumlar yalnız bir kural hatasıyla oluşabilir (dışarıdan yazılamaz); yerel kipte elle düzenlenmiş/yarı bozuk kayıt kurtarma kartına düşmeden oyunu kilitler.
- Kanıt: `kanit/b1_durum.json`/`.log`.
- Çözüm: `upgradeState` sonunda sayısal alanlar için `Number.isFinite ? : varsayılan`, koleksiyonlar için `Array.isArray`/nesne denetimi; yerel kipte dispatch istisnasını kurtarma kartına bağla.
- Fable REV04 etkisi: HAYIR.

### KAY-10 — DUSUK — Oyun sırasında oturum düşmesi (401)
- Dosya: `oyun-son/js/api.js:63`, `oyun-son/js/main.js:151` (yalnız açılışta `auth` → giriş).
- Tekrar: `t4_sunucu_ag.js` → T6 (başka yerden `/api/auth/logout`).
- Gerçek: `run` null, toast "Oturumun sona erdi. Yeniden giriş yap."; giriş formu açılmaz, jeton localStorage'da kalır; yenileyene dek her işlem aynı hatayı verir (veri kaybı yok).
- Çözüm: `remote.call`'da `code==='auth'` → jetonu sil ve giriş ekranını aç (bekleyen işlem kuyruğunu temizle).
- Fable REV04 etkisi: HAYIR.

### KAY-11 — DUSUK — ACIK_RISK — Kota durumunda yedekten yükleme tek kopyayı ezer
- Dosya: `oyun-son/js/api.js:123` (`'yedek'` yolunda `kayitSorun.anahtar === K_WORLD` denetimi yok; `'yeni'` yolunda var).
- Okuma: ham kayıt ayrı anahtara alınamadığında kart "Önce dışa aktar" diyor ama "Son yedekten yükle" tek tıkla K_WORLD'deki tek bozuk kopyanın üzerine yazar. Canlı denenmedi.
- Çözüm: `'yeni'` gibi ikinci onay iste.
- Fable REV04 etkisi: HAYIR.

### KAY-12 — DUSUK — ACIK_RISK — Puanlı düelloda sonuç gönderilemezse otomatik terk = yenilgi
- Dosya: `oyun-son/js/ui-battle.js:300-306` (4 deneme, 2 sn arayla), `ui-hub.js:283` (otomatik `battle.abandon`), `shared/game.js:40,277` (`RATED_ABANDON` arena/live → yenilgi).
- Okuma: ~8 sn bağlantı kesintisinde sonuç gönderilemez, `ACT.hub()` çağrılır; bağlantı o an dönerse otomatik terk Meydan'da kazanılmış savaşı yenilgi olarak puanlar. Doğru davranış finish'i yeniden denemek (savaş sunucuda hamle kaydıyla duruyor). Canlı denenmedi.
- Fable REV04 etkisi: HAYIR.

### KAY-13 — DUSUK — ACIK_RISK — Gelecek sürüm oyuncu durumu sunucuda korunmuyor
- Dosya: `oyun-son/shared/state.js:180` (`p.v > STATE_VERSION` için ret yok). Canlı: `b1_durum.json` → `gelecek_v99` ping/mail.list başarılı, v=99 korunarak yazılıyor. Sunucu sürümü geri alınırsa eski kod yeni biçimi anlamadan yazar. Yerel kipte dosya sürümü (`v:99` döküm) doğru şekilde karta düşüyor (PASS).
- Çözüm: dispatch başında `p.v > STATE_VERSION` → yazmadan `stale-server` reddi.
- Fable REV04 etkisi: HAYIR.

### KAY-14 — BILGI
- İçe aktarma (dışa aktarılan JSON'u geri yükleme) arayüzde yok; dışa aktarma yalnız kurtarma kartında (sağlıklı kayıtta Ayarlar'da yok). Kota uyarısı (`dd-kayit-yazilamadi`) oturumda yalnız bir kez (`yazHata` hiç sıfırlanmıyor); sonraki başarısız yazımlar sessiz (`s4`: ekranda 7, kayıtta 5, 1 olay, uyarı metni görünür → uyarı kısmı PASS).
- PG eşzamanlılık: 12 paralel `ping`'den 5'i `conflict` (4 yeniden deneme sınırı); tasarım gereği, istemci otomatik yeniden denemiyor (KAY-02 çözümüyle birlikte ele alınabilir).

### KAY-15 — BILGI — PASS
- Sunucu uçları yalnız eylem (`/api/act` gövdesi) alır; oyuncu durumu, döküm ya da kayıt kabul eden uç yok (`sunucu/sunucu.mjs` API tablosu okundu). `dev.*` sunucuda 400. Yerel kayıt düzenlemesi sunucuya taşınamaz. Yerel kipte `env.dev = !storeBuild()` → yerel hile serbest (tasarım gereği).

---

## Yürütülen komutlar ve RC

| # | Komut (kök: k-kayit) | RC | Sonuç | Kanıt |
|---|---|---|---|---|
| 1 | `PORT=18434 node test/tarayici/kayit.js …` (mevcut F-001/F-021) | 0 | GECTI (tüm maddeler true, sekme uyarısı 143 ms) | `kanit/kayit_mevcut.log` |
| 2 | `node _opus_denetim/betik/b1_durum_dayaniklilik.mjs oyun-son …` | 0 | KAY-05/09/13 verisi, idempotent=true | `kanit/b1_durum.*` |
| 3 | `node _opus_denetim/betik/b1b_yigin.mjs oyun-son` | 0 | KAY-05 yığın | `kanit/b1b_yigin.log` |
| 4 | `PORT=18434 node _opus_denetim/betik/t2_yerel.js …` (s1–s5) | 0 | KAY-01/06/08/05, s4 uyarı | `kanit/t2_yerel.json` |
| 5 | `node _opus_denetim/betik/t3_dosya_sigkill.mjs . …` | 0 | KAY-03/04 | `kanit/t3_dosya_sigkill.json` |
| 6 | `SPORT=18436 node _opus_denetim/betik/t4_sunucu_ag.js . …` (dosya) | 0 | KAY-02/07/10, T4/T5 PASS | `kanit/t4_sunucu_ag_dosya.json` |
| 7 | aynı, `DATABASE_URL=…55434` (PG) | 0 | aynı sonuçlar | `kanit/t4_sunucu_ag_pg.json` |
| 8 | `DATABASE_URL=… node _opus_denetim/betik/t5_pg.mjs . …` | 0 | eşzamanlı göç PASS, büyük durum PASS, KAY-05 sunucu 500 | `kanit/t5_pg.json` |
| 9 | `node test/birim/xp_goc.mjs oyun-son` | 0 | PASS (1541 denetim) | `kanit/xp_goc.log` |
| 10 | `DATABASE_URL=… node --test --test-concurrency=1 test/sunucu/sunucu.test.mjs test/sunucu/savas_otorite.test.mjs` | 0 | 12/12 | `kanit/mevcut_sunucu_testleri.log` |
| 11 | `PGDIR=/tmp/pgk/kayit PGPORT=55434 bash test/sunucu/pg-hazirla.sh` / `pg_ctl stop` | 0 | küme açıldı/kapatıldı | — |

(RC=0, betiklerin kendisinin hatasız bittiğini gösterir; bulgu sonucu JSON içindedir. "Betik içindeki" yöntem: `t4` yanıtı düşürmek için `route.fetch()` + `route.abort('failed')`.)

## Yapılamayanlar / kapsam dışı
- **Ortak oda (coop / Kristal Nöbeti) ortasında kopma**: BLOCKED — nöbet odası test ortamında oluşturulamadı (önceki denetimde de `nobet.join → closed`); yalnız kod okundu (`sweepCoop` süre dolanları kapatıyor). Canlı kanıt yok.
- **Savaş ortasında kopma, tam arayüz savaşıyla `battle.finish` yanıt kaybı**: canlı arayüz savaşı oynatılmadı; idempotentlik mevcut testlerle (`savas_otorite.test.mjs`, `guvenlik.test.mjs:98`) ve kodla doğrulandı. KAY-12 ACIK_RISK olarak kaldı.
- **20 sn TIMEOUT yolu** (yanıtsız sunucu, SIGSTOP): denenmedi; davranış `network` ile aynı yola düşer (okuma).
- **Gerçek QuotaExceededError**: `Storage.prototype.setItem` sarmalanarak taklit edildi; gerçek tarayıcı kotası doldurulmadı.
- Gerçek mobil cihaz, uygulama arka plana atılma (KAY-06'nın mobil karşılığı): denenmedi.
- Grafik/ses/oynanış: KAPSAM_DISI.

## Koordinatör doğrulaması ve önem ayarı (Opus)
- KAY-02: `js/api.js` genel işlem yolunda otomatik yeniden deneme yok (yalnız TIMEOUT ile iptal, satır 57); çift uygulama, yanıtı kaybolan işlemi oyuncunun yeniden göndermesiyle oluşur. Mobil ağda gerçekçi; YUKSEK korunur. Öneri: istemci üretimli istek kimliği (`rid`) + sunucuda oyuncu kaydında son N rid sonucu (aynı commit içinde) ile tekrar yanıtı.
- KAY-03/KAY-04: FileStore `sunucu/OKU.md`de "geliştirme deposu"; fakat `DATABASE_URL` verilmezse sunucunun VARSAYILAN deposu. Üretim PostgreSQL ile çalıştırılacaksa ORTA; FileStore ile canlıya çıkılacaksa YUKSEK. KAY-04 kaynaktan da doğrulandı (`store-file.mjs` init: rename + throw → sonraki açılışta dosya yok → boş dünya).
- KAY-05: Fable REV04 eşya kimliklerini değiştirirse tetiklenir → nihai adayda zorunlu yeniden doğrulama listesine alındı.
- KAY-14 PG ping conflict (12 paralelden 5): OPUS-01/EKO-02 ile aynı aile (bekleme­siz 4 deneme).
- KAY-01 (yerel kip sekme ezmesi) betik + ham kanıt incelendi; koordinatör yeniden koşmadı.
