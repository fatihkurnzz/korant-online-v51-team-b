# Unity kayıt yamaları: UC-03 ve UC-02 (erken teslim)

**Durum:** geliştirici katkısı. Bağımsız kabul veya nihai onay değildir.
Unity dalı `unity/v51-astra-27d44a44` salt okunur kaldı. Yamalar geçici, temiz bir kopyada yazıldı ve denendi.
Nihai teslim dizini [`docs/P8_V7/15e0e4a8f86432daede20f26465ef8ef01355661/ek/TESLIM.md`](../15e0e4a8f86432daede20f26465ef8ef01355661/ek/TESLIM.md) bu dosyaya bağlantı verir. UC-01 ve UC-04 ile web `15e0e4a8` birleşme provası oradadır (`ek/unity/`). Dört yama birlikte şu sırayla uygulanır: UC-03 → UC-02 → UC-01 → UC-04.

| Yama | Taban | SHA-256 | Önkoşul |
|---|---|---|---|
| `UC-03_bozuk_kayit_koru.patch` | `6456a881c3e1770062e822b72c0bbfae95f9f278` | `81beb84904e937919e0fd374b043b94848dd8cf0ab11c5223a4417ad768b42f4` | yok |
| `UC-02_kayit_kurtarma.patch` | 6456a881 + UC-03 | `e6b99f17164ce0e947e48b0bc60744925f07874bffd7297ec0737d4de2703f93` | UC-03 |

**Uygulama sırası:** önce UC-03, sonra UC-02. `uygula.sh <unity-klonu> <bu-dizin>` komutu tabanı ve temiz ağacı denetler. Ardından SHA-256 değerlerini doğrular, iki yamayı `git apply --check` ve `git apply` ile uygular ve testleri koşar.

## UC-03: tek bozuk yuva

- Açılışta bozuk yuvanın ham baytları `kok/kurtarma/dunya<N>-<sha256[:32]>.bozuk` dosyasına yazılır. Dosya `CreateNew` ile açılır, diske zorlanır ve geri okunup doğrulanır. Ad içerik özetinden gelir, bu yüzden aynı bozuk dosya için ikinci kopya oluşmaz. Aynı adda doğrulanmayan yarım bir dosya varsa ona dokunulmaz; sıradaki ek ad (`-1` … `-15`) kullanılır.
- İlk üzerine yazımdan önce yedek yeniden denetlenir. Yedek alınamıyorsa yazım `IOException` ile durur. Bu durumda iki özgün yuva bayt bayt aynı kalır ve oyun sağlam yuvadan açık kalır.
- Yanlış uyarı düzeltildi. Eski metin "Önceki sağlam kayıt kullanılıyor" diyordu, oysa okunamayan kopya daha yeni olabilir. Hangi kopyanın daha yeni olduğu kanıtlanamadığı için yeni metin kesin konuşmaz: "Bir kayıt kopyası okunamadı; sağlam kopya açıldı. Okunamayan kopya daha yeni ilerleme içerebilir. Ham hâli cihazda saklandı." Yedek henüz alınamadıysa bunu ayrıca belirtir.
- Gereksiz web kaydı aktarma engeli kaldırıldı. Engel yalnız bozuk yedek doğrulanamadığında kalır (`AktarimEngelli`). Boş olmayan dünyanın üzerine aktarım yazılmaz; `BosDunya()` koşulu değişmedi.
- Aynı sıra numarasına sahip, bayt bayt aynı iki yuva artık çatışma sayılmaz.

## UC-02: çıkmaz sokağın kaldırılması

Önceden iki yuva da bozukken ya da aynı sürümde farklı içerik olduğunda yalnız hata gösteriliyordu. Şimdi `KurtarmaGerekli` (neden: `SaglamYok` / `Catisma`) kurtarma panelini açar.
- **Doğrulanmış yedekten dön** (`AdaydanDon`): Aday geçerli olmalı ve kayıt kökünün içinde bulunmalı. Önce mevcut bütün yuva ve `.tmp` dosyaları ham olarak saklanır. Ardından iki yuva `.kurtar` geçici adlarıyla yazılır, doğrulanır ve yerine taşınır. Sıra numarası, geçerli en büyük numaranın bir fazlasıdır.
- **Ham dışa aktarım** (`DisariAktar`): Bütün ham dosyalar ve SHA-256 içeren `manifest.json`, kullanıcının seçtiği akışa ZIP olarak yazılır. Bu işlem salt okunurdur ve iptal edilebilir.
- **Yeni dünya** (`YeniDunya`): Yalnız açık kullanıcı onayıyla çalışır. Arayüzde ikinci dokunuşla onay istenir. Dosyalar önce saklanır, sonra yuvalar silinir.
- **Bilinmeyen ileri sürüm** bozuk sayılmaz. Bu dosyalarla dönüş ve yeni dünya reddedilir (`NotSupportedException`) ve dosyalara dokunulmaz.

## Test sonuçları (gerçek uygulamadan sonra)

| Kontrol | Sonuç |
|---|---|
| 6456a881 temiz klonunda `git apply --check` UC-03 | geçti |
| UC-03 sonrası `git apply --check` UC-02 | geçti |
| UC-03 uygulanmış kopya, `MotorTest -- --koru` | geçti |
| UC-03 uygulanmış kopya, tam MotorTest | rc=0, "SONUÇ: GEÇTİ (hepsi bit bit aynı)" (`kanit/uc03_motortest.txt`) |
| UC-03+UC-02 uygulanmış kopya, `--koru` ve tam MotorTest | rc=0 (`kanit/uc02_motortest.txt`). Son UC-02 sürümünde yalnız `Sahne/YerelGiris.Kurtarma.cs` iletisi değişti; yeni temiz kopyada iki yama yeniden uygulandı ve `--koru` geçti. |
| `uygula.sh` yeni temiz 6456a881 kopyasında baştan sona (SHA-256 denetimi, iki `git apply`, `--koru`, tam MotorTest) | rc=0, "SONUÇ: GEÇTİ (hepsi bit bit aynı)" (`kanit/uygula_sinama.txt`) |
| Olumsuz kontrol: `Koru` çağrıları çıkarıldı | test kırmızı: "UC-03 · bayraklar" istisnası. Dosya yamalı hâline döndürüldü. |
| SavasTest, EfektTest, ArayuzTest, SavasArayuzTest (yamalı kopya) | SavasTest 185039 denetim GEÇTİ, EfektTest 3448 denetim 0 hata, ArayuzTest 231/231, SavasArayuzTest 116/116 (`kanit/diger_testler.txt`) |

Testler kişisel kayıt kullanmaz; her senaryo geçici bir dizinde sentetik dünya üretir. Kapsam:
- iki yuva sırası (`dunya0`/`dunya1` yer değiştirmiş) × yeni/eski bozuk yuva;
- korunan baytların bozuk baytlarla eşitliği ve tekrar açılışta yinelenen yedek oluşmaması;
- `mq.claim m01` ödülünün iki tekrar açılışta yalnız bir kez verilmesi ve tek göç;
- yedek engellenince özgünlerin değişmemesi ve `.tmp` kalmaması;
- yarım yedek dosyası;
- çift bozulmada dışa aktarım, iptal ve yer kalmaması (kesilen akış);
- onaysız ve engelli yeni dünya;
- yarım yazımdan dönüş, çatışmada seçim ve ileri sürüm.

**Değişen doğrulamalar:** `YerelTest.cs:120` artık `Red<InvalidDataException>` yerine `Red<KurtarmaGerekli>` bekliyor. Hata türü daraldı; reddin kendisi korunuyor. `KayitKoruTest` çatışma dalı UC-02'de `KurtarmaGerekli/Catisma` bekliyor. Diğer beklentiler gevşetilmedi.

## Açık kalanlar

- `Sahne/YerelGiris.Kurtarma.cs` ve `YerelGiris*.cs` değişiklikleri Unity Editor'de derlenmedi. Bu ortamda `Sahne/` dizinini derleyen bir proje yok, bu yüzden Editor satırı açık.
- Android'de dışa aktarım için belge seçici (`ACTION_CREATE_DOCUMENT`) bağlanmadı. Editor dışında düğme "Bu sürümde cihazdan dışa aktarım henüz yok. Dosyalar değişmedi." der; dosyalara dokunmaz. Editor'de `SaveFilePanel` kullanılır.
- Gerçek cihazda yer kalmaması, güç kesilmesi ve Türkçe Windows dosya yolları denenmedi. Masaüstü testi bunların yerine geçmez.
