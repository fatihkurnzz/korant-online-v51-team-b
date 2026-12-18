# Unity çapraz inceleme — `unity/v51-astra-27d44a44` @ `6456a881c3e1770062e822b72c0bbfae95f9f278` (salt okunur)

Tarih: 18.12.2026. Fable geliştirici çapraz incelemesi; bağımsız kabul kararı değildir. Rapor yalnız bu Unity SHA için geçerlidir. Web adayı `e28ff7a3` (düzeltmeler `83c66c0c`) altı paylaşılan dosyayı daha değiştirdi (`anagorev, bots, coop, kitsecici, nobet, rng`) ve `js/fx.js` ile efekt eşlemesi özetini yeniledi; UC-01 eşitlemesi bunları da almalıdır.

## 1. İncelenen tam SHA ve klon doğrulaması

- Dal: `unity/v51-astra-27d44a44`
- İncelenen tam SHA: `6456a881c3e1770062e822b72c0bbfae95f9f278`
- Klon: ayrı geçici `git clone --shared` kopyası. `git rev-parse HEAD` bu SHA'yı verdi. Ana depoda da aynı commit nesnesi var.
- Klonda yalnız `.gitignore` kapsamındaki üretilmiş dosyalar oluştu: `varlik_cikar`, `karakter_sahnesi` ve dotnet `bin/obj` çıktıları. `git status --porcelain` boş. Hiçbir dala yazılmadı, commit veya push yapılmadı.

**Görev öncülünün düzeltmesi.** Web karşılaştırma tabanı olarak verilen `e9ad90a250dcac41e0ac26bc390669865b82cd97`, incelenen SHA'nın atası değil. Gerçek merge-base `27d44a448225adf16a67db23b720cfaf95604191`.
- `27d44a44..6456a881` aralığı Unity tarafıdır: 164 commit, 298 dosya, +34 902/−402 satır. Değişikliklerin **tamamı `unity/` altında**. `oyun-son/`, `shared`, `test/`, `tools/` ve `docs/` altında değişiklik yok. Bu yüzden Unity dalının web ürününe doğrudan etkisi yok.
- `27d44a44..e9ad90a2` aralığı web tarafıdır ve görevdeki "32 commit" budur. Bu commit'ler Unity dalında yok: V7 F01–F06, ENGINE_V 94, Örs Tozu emekliliği vb.
- `git diff e9ad90a2 6456a881` sonucundaki `oyun-son` farkı (71 dosya) "Unity web'i değiştirdi" anlamına gelmiyor. Fark ters yönlüdür: Unity dalında web'in son 32 commit'i eksik.
- Unity commit'lerinin dağılımı: `unity/KorantKesit/Assets` 197 dosya, `unity/tools/MotorTest` 65 dosya, diğer araç ve testler az sayıda. Konular:
  - Çanta ve Büyük Örs: teklif doğrulama, eski dokunuş koruması, toplu sat/parçala, set ve yan nitelik gösterimi.
  - Öğretici atlama ve ödül kartı.
  - Sefer dönüşü ve kayıt kuyruğu.
  - Web kaydı aktarımı (iki yuva).
  - Android girişi ve ARM64 paket denetimi.
  - Savaş HUD, efektler ve kahraman görünüşü.

## 2. Kapsam

Öncelik sırasıyla:
1. Çanta → Büyük Örs akışı. Örs'te yalnız +Basma olmalı, Sat ve Parçala ayrı kalmalı.
2. Öğretici, atlama ve ilk sefer.
3. Kayıt devamlılığı: göç, bozuk kaydın reddi ve yedek.
4. Tek ödül.
5. Ortak kural uyumu: StreamingAssets/js ile `oyun-son/shared` eşliği ve Node–Jint eşliği.

Yöntem: çalışan araçlar ve testler, ayrıca C# ve köprü JS kaynaklarının okunması. Kapsam dışı: Unity Editor, Android cihaz ve APK derlemesi (bkz. §6).

## 3. Katkı beyanı

İnceleyen: Fable. Bu Unity dalına katkım yok ve hiçbir düzeltme yapmadım. Bu belge bağımsız kabul değildir. Yalnız geliştirici düzeyinde çapraz incelemedir.

## 4. Koşulan testler

Tüm komutlar klon kökünden (incelenen SHA) koşuldu. Aksi belirtilen satırlar deney kopyasında koşuldu. Ham günlükler depoya konmadı (yalnız özet: `kanit/unity/test_ozeti.txt`).

| # | Komut | Çıkış | Sonuç / özet | Süre |
|---|---|---|---|---|
| 1 | `node unity/tools/js_esitle.mjs --denetle` | 0 | 80 dosya güncel. **Yalnız dalın kendi `oyun-son` kopyasına (27d44a44) göre.** | ~1 sn |
| 1b | Aynı araç, `e9ad90a2` `oyun-son/{shared,js}` ağacına karşı (ayrı geçici dizin) | **1** | Kopya güncel değil: `liste.json` + 31 shared dosyası farklı, `meydan-denge-eski.js` eksik (günlük: `kanit/unity/js_esitle_e9ad.txt`) | ~1 sn |
| 2 | `node unity/tools/act_listesi.mjs --denetle` | 0 | 517 ad, 533 atama, 54 dosya | <1 sn |
| 3 | `node unity/tools/beceri_adlari.mjs --denetle` | 0 | 169 Türkçe beceri adı | <1 sn |
| 4 | `node unity/tools/esya_adlari.mjs --denetle` | 0 | 702 eşya, 606 çeviri, 44 set | <1 sn |
| 5 | `node unity/tools/karakter_kimlikleri.mjs --denetle` | 0 | güncel | <1 sn |
| 6 | `node unity/tools/EfektTest/efekt_eslemesi.mjs --denetle` | 0 | 476 anahtar, 65 tanım, 22 şerit | <1 sn |
| 7 | `node unity/tools/karakter_sahnesi.mjs --denetle` (taze klonda) | **1** | ENOENT: gitignore'lu üretilmiş `KorantEsya/*.png` yok. Ön adım gerekiyor. | <1 sn |
| 7b | `node unity/tools/varlik_cikar.mjs --paket-sina`, sonra `node unity/tools/karakter_sahnesi.mjs`, sonra `--denetle` | 0 / 0 / 0 | 26 paket, 1852 parça. 947 girdi doğrulandı. | 0 sn + 87 sn |
| 8 | `dotnet run -c Release --project unity/tools/MotorTest -- --resim` | 0 | T11 · 16 önizleme, 31 katman, 228 görüntü karşılaştırması GEÇTİ | 19 sn |
| 9 | `dotnet run -c Release --project unity/tools/MotorTest` | 0 | `SONUÇ: GEÇTİ (hepsi bit bit aynı)`. 205 GEÇTİ satırı. [0]–[6] bölümleri içinde [6] `uyum_sina.js` Node–Jint V8/ICU derlemi var: karakter 63 488, sayı 48 123, karşılaştırma 29 025 öğe AYNI. | 214 sn |
| 10 | `dotnet run -c Release --project unity/tools/SavasTest` | 0 | 185 039 denetim. SONUÇ: GEÇTİ | 26 sn |
| 11 | `dotnet run -c Release --project unity/tools/EfektTest` | 0 | 3448 denetim, 0 hata. GEÇTİ | 6 sn |
| 12 | `dotnet test -c Release unity/tools/ArayuzTest` | 0 | Passed 231 / Failed 0 | 4 sn |
| 13 | `dotnet test -c Release unity/tools/SavasArayuzTest` | 0 | Passed 116 / Failed 0 | 9 sn |
| D1 | **Deney (incelenen SHA'nın sonucu değil):** Unity ağacının kopyası, üstüne `e9ad90a2` `oyun-son/{shared,js}` kondu, `node unity/tools/js_esitle.mjs` ile yazıldı (ayrı geçici kopya) | 0 | 81 dosya yazıldı. `--denetle` 0. | ~1 sn |
| D2 | Deney kopyasında MotorTest | 0 | `SONUÇ: GEÇTİ (hepsi bit bit aynı)`. Node ile Jint, e9ad kurallarında da eş. | 212 sn |
| D3 | Deney kopyasında SavasTest / EfektTest | 0 / 0 | GEÇTİ / GEÇTİ | 20 sn / 10 sn |
| D4 | Deney kopyasında `act_listesi.mjs --denetle` | 1 | 5 ACT adı web'den çıkarılmış (`seriesOpen/Play/Close/Done/Locked`, Mini Dizi). Unity kodu bu adları kullanmıyor. Yalnız liste yenilenmeli. | <1 sn |

Ek deney: sv:2 yan stat karşılaştırması.
- Betik: `kanit/unity/sv_deney.mjs`
- Çıktı: `kanit/unity/sv_deney.txt`
- Sonuç: 1600 örneğin 1186'sında yan statlar farklı (bkz. UC-01).

Yorum: 1–13 numaralı satırların yeşil olması dalın kendi eski kural kopyası için geçerlidir. Güncel web tabanıyla eşlik bundan çıkmaz; satır 1b bunun tersini gösteriyor. D1–D3, eşitlemenin mekanik olduğunu ve MotorTest, SavasTest ve EfektTest'i kırmadığını gösteriyor. Bu sonuç incelenen SHA için değil, yalnız deney kopyası için geçerli.

## 5. Bulgular

### UC-01 · Yüksek · Ortak kural kopyası web tabanının gerisinde (StreamingAssets ↔ oyun-son e9ad90a2)
- Yer: `unity/KorantKesit/Assets/StreamingAssets/js/shared/*` ve `js/liste.json`. Bu dosyalar merge-base 27d44a44 ile eşitlenmiş. Sapma 31/79 dosya, bir dosya eksik (satır 1b).
- Alt kanıtlar:
  - **Motor sürümü.** Unity `battle.js` `ENGINE_V = 93`, web `ENGINE_V = 94` (GK3-03). Unity'de `DunyaMotoru.Web.cs:97` `b.eng>webEngine` olduğunda `savas` döndürür. Web'de v94 ile başlamış açık savaşı olan bir kayıt aktarımda "Yarım savaş bu sürümde güvenle sürdürülemiyor" diye reddedilir. *Kod okuması. Gerçek web kaydıyla denenmedi.*
  - **F01 göçü yok.** Unity'deki `state.js` içinde `p.f01` göçü bulunmuyor: Örs Tozu → Kaba Bileği Taşı dönüşümü ve bakım iadesi. Unity kurallarında Parçala hâlâ Örs Tozu veriyor (`dustYield`). `anvil.reforge` (`daily.js:163`), `anvil.craft` (`game.js:179`) ve `upkeep.buy` (`sinks.js:51`) kural katmanında hâlâ geçerli. Unity arayüzü bu üç komutu üretmiyor. Arayüz F01'e ileri uyumlu yazılmış: `DunyaMotoru.Menuler.cs:30-46` `typeof ESYA.parcalaBeklenen` ile iki kipi seçiyor. Ancak etkin kip eski kural.
  - **sv:2 yan statları farklı.** Web `addItem` yeni eşyaya `sv:2` yazıyor. Web `subsOf`, `sv>=2` olduğunda Hız'ı havuzdan çıkarıyor. Unity'deki `items.js` `sv`'yi tanımıyor. Aynı eşya kaydı için türetilmiş yan statlar 1600 örneğin 1186'sında farklı. Örnek: `w:sword:0`, g=1, id=1 → web `crit + hpPct`, Unity `spd + pwrPct`. `webDogrula` (`DunyaMotoru.Web.cs:43-52`) `sv`'ye bakmıyor. Bu yüzden güncel web kaydı büyük olasılıkla kabul edilir ama eşyalar farklı statlarla görünür ve savaşır. *Aktarım kabulü kod okumasıyla çıkarıldı. Stat farkı deneyle ölçüldü.*
  - **Kalıcı tutarsızlık riski.** Aktarılan web kaydında `f01.v=1` olur. Unity eski kuralla Parçala'dan yeniden `toz` biriktirir. Unity daha sonra F01 kuralına eşitlendiğinde göç bir daha çalışmaz (`!(p.f01 && p.f01.v>=1)` koşulu). Bu toz değersiz kalır. *Kod okumasıyla çıkarım.*
- Neden testler yeşil: `js_esitle --denetle`, MotorTest [1][2][5] ve `web_kaydi.mjs` fikstürleri dalın kendi `oyun-son` kopyasından (27d44a44) üretiliyor. Güncel web kaydı biçimi test edilmiyor.
- Yeniden üretme:
  1. Klon kökünde `git archive e9ad90a2 oyun-son/shared oyun-son/js | tar -x -C <boş dizin>` çalıştır.
  2. `unity/tools/js_esitle.mjs` ile StreamingAssets/js'yi aynı dizine kopyala.
  3. `node unity/tools/js_esitle.mjs --denetle` → çıkış 1.
  4. Yan stat için: `node sv_deney/sv.mjs <e9ad shared> <Unity StreamingAssets shared>`.
- Beklenen:
  - Web tabanı (e9ad90a2 veya sonrası) Unity dalına birleştirilir.
  - `node unity/tools/js_esitle.mjs` ve `node unity/tools/act_listesi.mjs` ile kopyalar yazılır.
  - Tüm testler yeniden koşulur. D1–D3 bunun mekanik olarak mümkün olduğunu gösteriyor.
  - Güncel web biçiminde (sv:2, f01, eng 94) bir aktarım fikstürü eklenir.
  - Bu yapılana kadar Unity yapısı web ürünüyle "aynı kural" sayılmaz.

### UC-02 · Orta · İki yuva da bozuksa kurtarma yolu yok
- Yer:
  - `unity/KorantKesit/Assets/Scripts/Motor/YerelDepo.cs:61`: "Sağlam kayıt yok. Yeni dünya oluşturulmadı."
  - `unity/KorantKesit/Assets/Scripts/Sahne/YerelGiris.cs:332-342`: "Kayıt açılamadı … Uygulama verilerini silme." Ardından `kapandi=true` ve tüm tuşlar gizlenir.
  - `YerelDepo.cs:55`'teki "Çakışan dünya sürümleri" hatası da aynı çıkmaza düşer.
- Yeniden üretme: `dunya0.v51` ve `dunya1.v51` içinde birer bayt bozulur. Uygulama açılır.
- Gözlenen: dosyalar korunuyor, bu iyi. Ancak kullanıcıya dışa aktarma, ham dosyayı ayrı bir adla saklama veya onaylı yeni dünya seçeneği sunulmuyor. Uygulama verisi silinmeden ilerlenemiyor. Ekran da bunu yapmamasını söylüyor.
- Beklenen: web'deki kurtarma kartına denk bir yol (e9ad `api.js:97-165`). Seçenekler: son geçerli yedek, onaylı yeni dünya (bozuk ham veri ayrı adla korunarak) ve ham dosyayı dışa aktarma.
- Not: MotorTest `YerelTest.cs:118-120` iki yuvanın da bozuk olduğu durumda yalnız reddi sınıyor.

### UC-03 · Düşük–Orta · Tek yuva bozuksa yeni ama bozuk kayıt ilk yazımda üzerine yazılıyor
- Yer: `YerelDepo.cs:43-56` ve `:71`. Bozuk yuva atlanıyor ve `etkin` sağlam yuvayı gösteriyor. Sonraki `Yaz` `yeni = etkin==0 ? 1 : 0` ile tam olarak bozuk yuvaya yazıyor.
- Yeniden üretme: `YerelTest.cs:106-112` senaryosu. Daha yeni yuva (Elara karakterini içeren) bozulur. Dünya yedekten açılır. Herhangi bir yazım komutu gönderilir. Bozuk yuvanın ham baytları kaybolur.
- Gözlenen: kullanıcıya yalnız karakter ekranında "Önceki sağlam kayıt kullanılıyor." metni gösteriliyor (`YerelGiris.cs:240`). Yeni yuvadaki ilerleme sessizce geri alınıyor. Ham kopya saklanmıyor.
- Beklenen: ilk yazımdan önce bozuk yuva ayrı bir adla (ör. `dunyaN.v51.bozuk-<zaman>`) korunur. Kullanıcıya hangi ilerlemenin geri alındığı açık bildirilir. Web'deki `_bozuk_` anahtarına denk olmalı.
- Küçük not: daha **eski** yuva bozuksa da `Yedekten=true` oluyor. Bu durumda en yeni kayıt kullanılmasına rağmen aynı uyarı çıkıyor ve web aktarımı engelleniyor (`YerelDunya.cs:92`).

## 6. Bulgu çıkmayan, incelenen alanlar

- **Çanta → Örs (öncelik 1).**
  - Örs menüsü (`DunyaMotoru.Menuler.cs:541-590`) yalnız `anvil.upgrade` komutu ve "En yüksek" satırı üretiyor. `sat` ve `parcala` yalnız `key==='canta'` olduğunda dolduruluyor.
  - Arayüzde Sat ve Parçala yalnız `bolum=="canta"` olduğunda görünüyor (`YerelGiris.Canta.cs:455-466`).
  - Örs onayı eşya kimliğini, kayıt durumunu, teklifi ve deneme komutunu birlikte doğruluyor (`:338-341`, `:157-197`). Hedef eşya Örs listesinde tekil değilse "doğrulanamadı" deniyor ve geçiş yapılmıyor (`YerelGiris.Defter.cs:326-341`). "En yüksek" satırında `ors` yok, onay açılmıyor.
  - Bakım menüsü (`DunyaMotoru.Topluluk.cs:372-380`) satın alma komutu üretmiyor.
  - Test: MotorTest Örs, Çanta, T41/T53 ve "Çift onay" GEÇTİ.
- **Öğretici ve atlama (öncelik 2).**
  - `tut.skip` hediyeyi `T.end` korumasıyla bir kez veriyor (`metaops.js` `tut.skip`).
  - Atlama onayı var (`YerelGiris.Akis.cs`). Geri tuşu onayı kapatıyor.
  - Atlama sonrası kutlama kartı gösteriliyor. Savaşçıda doğrulanmış silah için "Çantada aç" satırı var. Çanta doluysa Halvor yönlendirmesi, diğer sınıflarda "Savaş menüsünü aç" çıkıyor.
  - Atla yalnız Kemikli Koru'da (s<2) görünüyor. Web'de de atlama yalnız `orman.js` içinden çağrılıyor, yani eşlik var.
- **Tek ödül (öncelik 4).**
  - Savaş sonu `bitti` bayrağı ve `battle.finish` yanıtı bir kez işleniyor (`YerelGiris.Savas.cs:79-115`).
  - Mühür hamleleri `Calistir`/`mesgul` ile sıraya giriyor. `OdaBitir` `teslim` ile korunuyor.
  - Kural tarafında `battle.act` aynı indeksi `act-locked` ya da aynı nonce ile döndürüyor.
  - Test: MotorTest'teki tek ödeme senaryoları GEÇTİ. Bunlar Akın, Avcı (eski 2 kurulum dahil), Baskın, Nöbet, Meydan, Destan, Ana Görev, Örs, Otağ, Pazar ve MenuTest "Tek ödül ve kapanış".
- **Kayıt yazımı.** Kayıt geçici dosyaya yazılıyor ve `Flush(true)` ile diske indiriliyor. İki yuva dönüşümlü kullanılıyor ve SHA-256 ile doğrulanıyor. Bilinmeyen sürüm dosyaya dokunulmadan reddediliyor. Kayıt açıldığında yeniden yazılan biçim farklıysa "Göç gerekli" denip reddediliyor (`YerelDunya.cs:30`). Oyuncu durumunun göçü `state.js` `upgradeState` içinde yapılıyor (UC-01'e bağlı). Web aktarımı yalnız boş dünyaya ve iki yuvayı doğrulayarak yapılıyor. MotorTest `YerelTest` ve `WebKaydiTest` (v1/v2) GEÇTİ.
- **Node–Jint eşliği (öncelik 5).** MotorTest [0]–[6] ve SavasTest "bit bit aynı". `uyum_sina.js` derlemi MotorTest [6] içinde koşuluyor. Bu eşlik dalın kural kopyası için geçerli. D2'ye göre e9ad kurallarında da geçerli, ancak bu bir deney sonucu.

## 7. Açık kalanlar

| Konu | Neden açık |
|---|---|
| Unity Editor oynatma (sahneler, Çanta/Örs dokunuşu, öğretici akışı, görsel düzen) | Bu ortamda Unity Editor 6000.0.47f1 yok |
| Android APK derlemesi (`yerel_dogrula.sh --android`), ARM64/IL2CPP ve `KorantDosya` sınıf denetimi | Unity Editor ve Android SDK yok |
| Android cihazda kayıt dosyası seçici, uygulamanın öldürülüp yeniden açılması, düşük disk alanı | Cihaz yok |
| `unity/tools/AndroidTest/*.java` | Koşulmadı. Android ortamı gerekiyor. |
| `node unity/tools/varlik_cikar.mjs --kuru` ve `--unity-ses` | Koşulmadı. Kapsam önceliği dışında kaldı. |
| Gerçek web (e9ad90a2) kaydının Unity'ye uçtan uca aktarımı | Denenmedi. UC-01 sonuçları kod okuması ve yan stat deneyine dayanıyor. |
| İki yuvanın bozuk olduğu durumda kullanıcı deneyimi | Yalnız kodla incelendi. Editor ve cihazda görülmedi. |
