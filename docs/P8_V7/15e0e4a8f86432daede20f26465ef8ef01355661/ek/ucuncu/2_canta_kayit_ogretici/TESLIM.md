# UT2 · Üçüncü tur iş 2: çanta, kayıt ve öğretici sınırları

**Kısa sonuç:** Unity tarafında kusur bulunmadı. İlerleme kaybı, hak kaybı, çift ödeme, çift eşya ya da çökme yok. Bu yüzden **ürün düzeltme yaması verilmedi**; yalnız yeni test ve kanıt bırakıldı. Web kurallarında beş gözlem var (§5). Hepsi web davranışıdır, Unity de aynı sonucu veriyor; hiçbiri düzeltilmedi.

## 1. Uygulama
| | |
|---|---|
| Taban SHA | `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` (dal `unity/v51-astra-27d44a44`) |
| Yama | `UT2_cantaKayitOgretici_test.patch` · yalnız test, başka yamaya bağlı değil |
| Ürün düzeltme yaması | **Yok** (gerçek kusur bulunmadı) |
| Değişen yollar | Yalnız yeni dosyalar: `unity/tools/SinirTest/SinirTest.csproj`, `unity/tools/SinirTest/Program.cs`, `unity/tools/SinirTest/sinir_ornek.mjs` |
| Dokunulmayanlar | Mevcut test giriş dosyaları ve testler; `oyun-son/`; `StreamingAssets`; Motor ve Sahne kaynakları; pazar, dükkân, örs ve savaş arayüzü dosyaları |

- Web referansı: worktree'deki `oyun-son/shared` ile `15e0e4a8…` arasında `diff -rq` fark vermedi. `StreamingAssets/js/shared` ile web arasındaki tek fark `ad-zar.js` dosyasının import yolu.
- Yeni proje, MotorTest gibi `Motor/*.cs` ve Jint 4.18.2 kullanır. Kendi `Program.cs` dosyası olduğu için mevcut `MotorTest/Program.cs` değişmedi.

## 2. Komutlar ve çıkış kodları
Komutlar depo kökünden, `nice -n 19` ve `TMPDIR=<scratchpad>` ile koşuldu.

| Komut | Çıkış | Not |
|---|---|---|
| `git apply --check` ve `git apply UT2_cantaKayitOgretici_test.patch` | 0 | Temiz 0d9687f6 üzerinde (`git stash -u`). Dosyalar yedekle bayt bayt aynı. |
| `dotnet build unity/tools/SinirTest -c Release` | 0 | 0 uyarı, 0 hata |
| `dotnet unity/tools/SinirTest/bin/Release/net8.0/SinirTest.dll` | **0** | **2921 kontrol geçti, 0 kaldı.** 51 Node senaryosu ve 5 ek grup; yaklaşık 1,5 dk |
| `node unity/tools/SinirTest/sinir_ornek.mjs` | 0 | Testin içinden çağrılır |
| Taban: `MotorTest.dll --aktar` | 0 | WebKaydiTest |
| Taban: `MotorTest.dll --koru` | 0 | KayitKoruTest, KurtarmaTest |
| Taban: `MotorTest.dll --canta` | 0 | Yama uygulandıktan sonra tekrar koşuldu: 0 |
| Taban: `MotorTest.dll --rehber` | 0 | MenuTest |

## 3. Yeni testler (SinirTest)
**Nasıl çalışır:** Node senaryoları web kurallarıyla üretir. Köprüyle aynı `dispatch`/`charOp` ortamı kullanılır (`localRunes:true`, sabitlenmiş `Date.now`). Unity aynı adımları `YerelDunya` ile oynatır.

- **Her adımdan sonra dünya kapatılır.** Disk dökümü (`YerelDepo.Oku`) Node'daki `store.dump()` ile bayt bayt karşılaştırılır. Sonra dünya yeniden açılır; açılıştaki "Göç gerekli" denetimi de böylece her adımda çalışır.
- **Her açılışta Unity'nin açılış yolu da koşulur:** `SavasOku`, `hud`, `rehber` ve `canta` menüleri. Bunların JS'i yalnız köprüde vardır, Node'da eşi yoktur.
  - 309 açılış denetlendi; 12'sinde kayıtta açık savaş vardı.
  - Her açılışta şunlar kontrol edildi: savaş okuması kayıtla uyumlu, hamle sayısı doğru, menülerde tanımsız değer yok, rehber adımı `TUT_STEPS[s]` ile aynı, çanta her örneği tek kez listeliyor.
- Her yanıt zarfı Node'dakiyle bayt bayt aynı.
- **Çift onay:** ikinci komut, ilk yanıt gelmeden aynı kuyruğa bırakılır.

| Grup | Senaryolar | Sonuç |
|---|---|---|
| Öğretici atlama, savaşçı | Uygun silah takılı (öneri yok) · uygun silah çantada (`equip-owned`) · silah yok (`equip-gift`) · takılı ve çantadaki silah uygunsuz (`equip-gift`) · 119 eşya (`free-bag-buy`, bkz. G1) · 120 eşya (miğfer Akçe ve taşa döner, `free-bag-buy`) · 120 eşya ve çantada kılıç (`equip-owned`) | 7/7 GEÇTİ |
| Öğretici atlama, büyücü, suikastçı, rahip | Her sınıf için dört durum: başlangıç silahı takılı, silah çantada ama takılı değil, hiç silah yok, 120 eşya | 12/12 GEÇTİ (G5) |
| Atlama tekilliği | Çift `tut.skip`: biri `ok`, öbürü `tut-ended`. Kapat/aç sonrasında yine `tut-ended`; `tut.next` de `tut-ended`. Akçe, Yakut, eşyalar ve `nextItem` değişmez. | 19 senaryoda GEÇTİ |
| Kutlama kartı (Unity bağdaştırıcısı) | Başlık ve 4 satır. Dönüşen miğfer için "Çanta dolu" satırı. Başlangıç silahında "Çantada aç" düğmesi doğru `esyaId` ile; silah 120 satırlık çantada tek bir sayfada. Dolu çantada "yer aç" yönlendirmesi. Silah takılıysa `kapat`. Diğer sınıflarda kısayol yok. | kutlama ×45 GEÇTİ |
| 13 adımın her biri, hazır ve eksik | 26 senaryo, her adımda kapat/aç. Aynı `s` tekrarı ve `s+2` → `bad-step`. Çift `tut.next` → `ok` + `bad-step`; son adımda `ok` + `tut-ended` ve bitiş hediyesi bir kez. Gereksinim eksikse `not-done`, durum değişmez. Atlama hediyesi tek. `f.worm` varken solucana yeniden giriş `locked`. | 26/26 GEÇTİ |
| Açık solucan savaşında atlama ve bitirme | `battle.start worm`; çift `tut.skip` (`ok` + `tut-ended`); 6 hamle, her hamlede kapat/aç ve savaş okuması; `battle.finish` (zafer, ödül kartı); ikinci bitirme `no-battle`; yeni atlama `tut-ended`; yeni giriş `locked` | GEÇTİ (G2) |
| 120 eşya ve posta | Eşyalı posta `bag-full` döner, kapat/aç sonrasında posta yerinde. `give` içindeki eşya postaya kalmaz: Akçe ve taşa döner, Unity ödül satırında "Çanta dolu" yazar. Çift teslim → `ok` + `no-mail`. `npc.buy` → `bag-full`. Çift `item.sell` → `ok` + `no-item`. Yer açılınca eşyalı posta bir kez teslim edilir. | GEÇTİ |
| Eski kayıtların web dışa aktarımı | v1 (sürüm 5 oyuncu) 120 eşya; v2 119, 120 ve 121 eşya. BOM ve boşluklu `WebKaydi.Hazirla` adayı Node ile aynı. Boş dünyaya tek aktarım (ikincisi `AyniKayit`), kartlar aynı. İlerlemeden sonra aynı kayıt `Dolu`, yani onaysız ezme yok. Çanta 120/121 satır (8/9 sayfa). | 4/4 GEÇTİ |
| Hatalı içe alım (WebKaydiTest'te olmayanlar) | `v:0` ve `v:3` → sürüm reddi. `v:"2"`, `v:2.5`, `v` yok, yalnız BOM, boş dosya, UTF‑16, 32 MiB üstü, ek anahtar, yinelenen eşya kimliği → bozuk reddi. Dolu dünyanın yuvaları bayt bayt aynı kaldı. Geçerli kayıt dolu dünyaya `Dolu` döner. | 11/11 GEÇTİ |
| Geri yükleme | `YeniDunya(onaylı)` sonrası `kurtarma/` kopyasından `AdaydanDon`. Dünya açıkken `Incele` ve `AdaydanDon` kilide takılır, dosyalar aynı kalır. Dönmeden önce mevcut iki yuva ham olarak saklanır. Dönen dünyada atlama hediyesi tekrar alınamaz. | GEÇTİ |
| Bozuk veri (G4) | Bilinmeyen eşya tabanlı posta: komut `PromiseRejectedException` ile reddedilir ve kuyruk durur. Disk değişmez. Yeniden açılışta posta yerinde, diğer komutlar çalışıyor. | GEÇTİ |
| Çift onay (eşya kuyruğu) | `EsyaGonder` aynı kaynaktan iki `item.equip` gönderir: ikincisi çalışmaz, güncel kaydı döndürür. Aynısı `item.sell` için (tek ödeme). `TekOnay.Al()` ikinci çağrıda `null` döner. | GEÇTİ |
| Çanta sayfaları | 119/120/121 eşyada `SonSayfa`, `TekilEsyaSayfasi`, `Secim` | GEÇTİ |

## 4. Olumsuz kontroller
Betik: `UT2_olumsuz_kontrol.sh`. Motor kaynağını geçici bozar, testi koşar, sonra `git checkout` ile geri alır. Her koşudan sonra `git status` yalnız `?? unity/tools/SinirTest/` gösterdi.

| Bozulan yer | Çıkış | Düşen kontrol |
|---|---|---|
| `YerelDunya.cs:96`: `!motor.BosDunya() \|\|` kaldırıldı | 1 | 4 web senaryosu, "ilerlemenin üzerine onaysız aktarım yok" |
| `KayitKurtarma.cs:178`: `MevcutlariSakla` atlandı | 1 | "dönülmeden önce mevcut yuvalar saklandı" |
| `YerelDunya.cs:71`: kaynak eşitliği denetimi kaldırıldı | 1 | "ikinci kuşanma" ve "satışta tek ödeme" |
| `WebKaydi.cs`: BOM atlama kapatıldı | 1 | 4 web senaryosu (InvalidDataException) |
| `DunyaMotoru.Menuler.cs:675`: `free-bag-buy` dalı bozuldu | 1 | `atla:savasci-119` ve `-120`, "dolu çanta yönlendirmesi" |
| `YerelDunya.cs:156`: `depo.Yaz` atlandı | 1 | Adım adım disk eşliği ve sonraki zarflar |

## 5. Bulgular

**Unity kusuru: yok.** 51 senaryonun hepsinde her zarf ve her kapanış sonrası disk, web ile bayt bayt aynı. Bağdaştırıcı menüleri ve açılış yolu 309 açılışta hatasız. Kayıt, kurtarma ve çift onay korumaları çalışıyor.

### 121. eşya nereye gider?
Tek bir senaryodan çıkarım yapmamak için kuraldaki bütün eşya üreticileri (web, `oyun-son/shared`) tek tek tarandı. Hiçbir yolda eşya postaya gitmiyor ya da kaybolmuyor:

| Üretici | Çanta doluyken sonuç |
|---|---|
| `util.js:23` `grant` (savaş ganimeti, posta `give`, görev ve öğretici hediyesi, takvim) | Eşya verilmez; Parçala karşılığı taş ve satış Akçesi verilir (`donustu`). Bu senaryolarda doğrulandı. |
| `world.js:170` eşyalı posta (`mail.claim`) | `bag-full`; posta yerinde kalır. Doğrulandı. |
| `world.js:225` süresi dolan pazar ilanı | İlan listede kalır; yer açılınca döner. |
| `world.js:240` `market.cancel` · `world.js:252` `market.buy` | `bag-full`, ödemeden önce |
| `npc.js:73` `npc.buy` | `bag-full`, ödemeden önce. Doğrulandı. |
| `karaborsa.js:63` · `daily.js:34` (ücretsiz çark) · `daily.js:141` (parça çarkı) · `game.js:322` (boss izi takası) | `bag-full`, harcamadan önce |
| `metaops.js:40` `needBagFor` (eşyalı takvim/ödül) · `modes.js:687` `needBagRoom` (eşya veren savaşa giriş) · `game.js:285/305` (seri savaş) | `bag-full` ya da seri durur |
| `daily.js:182/189` | Yalnız `dev.kit`/`dev.gear` (geliştirici); dolu çantada sessiz atlar |
| `metaops.js:159-164` öğretici başlangıç kılıcı | Verilmez; `free-bag-buy` (bkz. G1) |

### Web kuralı gözlemleri
Düzeltilmedi; Unity de aynı sonucu veriyor. Ürün kararı gerekebilir.

- **G1. 119 eşyalı savaşçı öğreticiyi atlarsa silahsız kalır.**
  - Neden: `metaops.js:152` önce sınıf miğferini veriyor ve miğfer 120. yeri dolduruyor. Ardından `metaops.js:159-164` başlangıç kılıcını vermiyor, `free-bag-buy` dönüyor.
  - Kanıt: `atla:savasci-119`.
  - Eşya kaybı yok. Ancak sıra ters olsaydı silahsız savaşçı kılıcını alabilirdi.
- **G2. Açık Dev Solucan savaşı sırasında atlama mümkün; savaş bitince solucan ödülü de gelir.**
  - Neden: `tut.skip` (`metaops.js:148`) `busy()` denetimi yapmıyor.
  - Kanıt: `solucan:atla-bitir`. Atlama `ok`, atlama hediyesi bir kez verildi (miğfer, 30 Yakut, 1000 Akçe, 40 Enerji, 5 Kaba taş, 1 muska ve kılıç). Savaş sonra kazanılınca `modes.js:398` solucan ödülünü de verdi: +600 Akçe, +3 Kaba taş, +120 XP, `f.worm=1`. Akçe 500 → 1500 → 2100 oldu.
  - Değerlendirme: aynı ödül iki kez verilmiyor. Ama atlayan oyuncu, öğreticiyi bitirene göre fazladan miğferi de alıyor.
  - **Erişilebilirlik:** Unity arayüzünde Atla düğmesi yalnız ormanda ve açık savaş yokken görünüyor (`YerelGiris.Akis.cs:129` `atla.SetActive(orman && acik==null)`; solucan şehir adımı s=8). Bu durum yalnız doğrudan komutla ya da başka bir istemciyle oluşur.
- **G3. İçe alımda eşya sayısı sınırı yok.**
  - Web `api.js:106-129` (`kayitSekli`, `kayitCoz`) ve Unity `DunyaMotoru.Web.cs:87-91` eşya sayısını sınırlamıyor; 121 eşyalı kayıt kabul ediliyor.
  - Böyle bir kayıt yalnız elle düzenlenmiş veriden gelir; kuraldaki bütün üreticiler sınırı koruyor (yukarıdaki tablo).
  - Açıldıktan sonra eşya ödülleri dönüşür, alımlar `bag-full` olur, Unity çantası 9 sayfa gösterir. Kayıp ya da çökme yok.
- **G4. Bilinmeyen eşya tabanlı posta kuyruğu durdurur.**
  - Web tarafında `items.js:426` (`dustYield`, `itemBase` null) GameError dışında bir TypeError atıyor.
  - Unity `YerelDunya.cs:164` bilerek kuyruğu durduruyor (`arizali`). Sonraki komutlar "Kayıt durduruldu. Dünyayı yeniden açın." ile reddediliyor, disk değişmiyor, yeniden açılışta düzeliyor.
  - Yalnız bozuk veride oluşur. Kalıcı kayıp yok; her teslim denemesi kuyruğu yeniden durdurur.
- **G5. Savaşçı dışındaki sınıflara başlangıç silahı önerilmiyor.**
  - `metaops.js:155` yalnız `warrior` için öneri üretiyor. Büyücü, suikastçı ya da rahip silahsızsa veya silahı takılı değilse atlamada silah verilmiyor ya da gösterilmiyor. Unity kartı "İlk sefer için Savaş menüsünü aç." diyor.
  - Bu sınıflar başlangıç silahıyla yaratılıyor; silahsız kalmak ancak silah satılıp çıkarılırsa olur.

### Mevcut kapsam
Bu satırlar yeniden yapılmadı.

| Yol | Test adı veya çıktı satırı | Bu turda |
|---|---|---|
| `unity/tools/MotorTest/WebKaydiTest.cs` | T10/T35: bozuk kayıt, ileri sürüm (v:99, state v:999), çakışma, kayıp eşya, hamle reddi, 10 hatalı içerik, çift aktarım, yazma engeli | `--aktar` 0, GEÇTİ |
| `unity/tools/MotorTest/KayitKoruTest.cs` | UC-03: iki yuva bozuk, ham bayt koruma, tek ödül, yedeksiz yazım yok | `--koru` 0, GEÇTİ |
| `unity/tools/MotorTest/KurtarmaTest.cs` | UC-02: çift bozulma, dışa aktarım, onaysız yeni dünya reddi, `.tmp`'den dönüş, çatışma, ileri sürüm | `--koru` 0, GEÇTİ |
| `unity/tools/MotorTest/CantaTest.cs` | T19/T52: 0/1/15/16/119/120 eşya, tam çanta, tek/çift el, satış; 120 eşyada toplu satış ve parçalama, iki yüzük, tek onay | `--canta` 0, GEÇTİ |
| `unity/tools/MotorTest/KusanmaTest.cs` | T19/T52: 13 yuva, 21 kuşanma, **çift el**, kalkan, **iki yüzük**, küpe, deneme ve onay eşleşmesi | `--canta` 0, GEÇTİ |
| `unity/tools/MotorTest/MenuTest.cs` | T12: atlama (sancak savaşçı, ocak büyücü); 13 adım, 4 yeniden açılış, tek bitiş ödülü | `--rehber` 0, GEÇTİ |
| `unity/tools/MotorTest/SeferTest.cs`, `GorevTest.cs` | T39: 120 yüzük ve taşma; dolu çantada `bag-full` | Bu turda koşulmadı |
| `unity/tools/SavasTest/CiftElTest.cs` | T13: çift el görünüş | Koşulmadı (savaş arayüzü kapsam dışı) |

## 6. Unity'de açık kalan Play Mode adımları
Bunlar Editör gerektirir ve geçti sayılmadı.

1. **Atlama, 120 eşya, savaşçı.**
   - Hazırlık: `atla:savasci-120` girişini `YerelDepo` dünyasına koy.
   - Adım: Kemikli Koru → Atla → "Evet, atla".
   - Beklenen: Kart ilk satırı "Çanta dolu · … Akçe · Kaba …", son satırı "Çantanda yer açıp Halvor'dan silah alabilirsin". "Çantayı aç" çantayı açar.
2. **Atlama, 120 eşya, çantada kılıç (`equip-owned`).**
   - Hazırlık: `atla:savasci-120-kilicli`.
   - Adım: Atla, sonra "Çantada aç".
   - Beklenen: Kılıç seçili sayfada açılır, Kuşan çalışır, yeniden açılışta takılı kalır.
3. **Çift dokunuş.**
   - Adım: "Evet, atla", posta "Teslim al" ve çanta "Onayla" düğmelerine yanıt gelmeden iki kez hızla bas.
   - Beklenen: Tek sonuç, tek ödeme. Arayüzde `YerelGiris.cs:307-316` (`mesgul` ve `tuslar.interactable`) korur; kural ve `EsyaGonder` katmanı bu testte doğrulandı.
4. **Her öğretici adımında uygulamayı öldür ve aç.**
   - Adım: Ormanda s=0,1; şehirde s=2…12.
   - Beklenen: Aynı adım, doğru harita yeri (`SehirHaritasi.OgreticiYeri`), rehber düğmesi açık.
5. **Bozuk posta (G4).**
   - Hazırlık: `posta:120` girişinde `w:mace:0` yerine `w:yok:0`.
   - Adım: Hediye postasını teslim al.
   - Beklenen: Hata ekranı. Uygulama yeniden açılınca posta yerinde, diğer işlemler çalışır.
6. **Android dosya seçiciyle 121 eşyalı web kaydı.**
   - Hazırlık: `web:v2-121` senaryosunun `raw` alanı.
   - Adım: Boş dünyada içe al.
   - Beklenen: Aktarım başarılı, çanta 9 sayfa, atlamada miğfer dönüşür.

## 7. Dosyalar
- `UT2_cantaKayitOgretici_test.patch`: yeni SinirTest projesi
- `UT2_olumsuz_kontrol.sh`: olumsuz kontrol betiği. Worktree yolu betiğin başındadır; kaynağı geçici bozar ve geri alır.
- `TESLIM.md`
- `SHA256SUMS`

## Fable bağımsız yeniden doğrulama (temiz kopya)
- `0d9687f6045add6a3a6e36d7807ea4efbfb6bef9` temiz worktree: `git apply --check` 0 · `git apply` 0 · `dotnet build unity/tools/SinirTest -c Release` 0 (0 uyarı/0 hata) ·
  `dotnet unity/tools/SinirTest/bin/Release/net8.0/SinirTest.dll` 0 → `Kontrol: 2921 geçti, 0 kaldı` (`fable_temiz_kopya_dogrulama.log`).
- G1–G5 web kural gözlemleridir; ürün kararı gerektirir, düzeltilmedi. Geliştirici kanıtıdır, bağımsız kabul değildir.
