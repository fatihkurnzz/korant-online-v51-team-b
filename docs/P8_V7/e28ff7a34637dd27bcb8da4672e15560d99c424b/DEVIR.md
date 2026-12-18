# P8 V7 · Astra'ya devir — aday `e28ff7a34637dd27bcb8da4672e15560d99c424b` (düzeltmeler `83c66c0c`, `e28ff7a3`)

Bu belge Fable'ın web tarafında bitirdiği işi ve Astra'nın alanında kalan işleri listeler. Web ürünü işi Astra'ya bırakılmadı: web dalına (`team-b/batu-devam`) yalnız Fable yazar. Astra web düzeltmelerini **hedefli karşı denetimle** (P9-R) doğrular; Unity ve Android Astra'dadır. Gizli girdiler (P9-D) bu belgede ve depoda yoktur.

Kısaltma: `K` = depo kökü. Tarayıcı testleri için önce `python3 -m http.server 8765 -d oyun-son` (ya da `PORT=<kapı>`).

## 1. P9-R hedefli yeniden doğrulama (web; aday `e28ff7a3`, düzeltmeler `83c66c0c` + `e28ff7a3`)

| Bulgu | Etki | Yeniden üretme adımı | Beklenen | Doğrulama komutu |
|---|---|---|---|---|
| A2-02 | Görev yönlendirmesi | Yeni karakter; Görevler → Ana görev → "Hurda Ayıkla" (m06) ve "Kırık Mızraklar" (m35) açıkken "Göreve git" | "Parçala ya da Sat" penceresi açılır (Örs değil); m06 metni "Çanta’da ya da Parçala ekranında 5 eşya parçala ya da sat; akçe ve bazen Bileği Taşı kazan." | `node test/tarayici/p8_v3.js sancak out.json` ve `ocak` → çıkış 0, `adim.a2_02=true`. Negatif kontrol: aynı komut `e9ad90a2` kopyasında 1 ve `gorev.m06="Örs"` |
| NEON-V3-02 | Dar ekranda sıkışma | 667×375, yeni Elentha, öğretici açık; 1-1, 1-2 sonrası başkentte öğretici yönlendirmesiyle Sefer; spot ışığı Kapat ✕'yi örterken ✕'ye dokun | Pencere kapanır, yenileme gerekmez | `p8_v3.js` `adim.neon_v3_02=true` (öğretici katmanına engel konup ✕ noktasına gerçek dokunuş). Fable gerçek 4/13 Sefer ekranını kayıt kopyasında ölçtü (`kanit/neon_v3_02_sefer.js`: ✕ üstünde `.tblk`, dokunuşla kapandı). Astra'dan beklenen: kayıt değiştirmeden doğal akışla aynı adıma gelip elle dokunma; anlatıcı baloncuğu (`.tbub`) ✕'yi örtüyorsa bulgu olarak kaydet |
| NEON-V3-03 | Okunabilirlik | 667×375 Kragmir, `dev.gear` sonrası Çanta → bir eşya | Ayrıntı bölmesinde yatay kaydırma yok, "≈… Bileği Taşı · +… akçe" satır kırar | `p8_v3.js` `adim.neon_v3_03=true`. Otomatik düğme yazısı (9,5 px), 3/13 baloncuğu ve dalga 3 isimlikleri **ölçülmedi** → gözle kontrol |
| NEON-V3-01 | Otomatik savaş kilidi | 667×375 yeni Elentha, öğretici açık, 1-1 → 1-2, Otomatik açık; önce başkentte Ayarlar → Grafik **Yüksek**, sonra **Orta** (ya da Otomatik grafikte yavaşlatılmış CPU) | 3 dalga hatasız; beceri düğmeleri kilitlenmez | `node test/tarayici/p8_isik.js out.json` → 0; düzeltmesiz kopyada (`70ddd412`) 1 ve `reading 'position'`. Elle: 1-1 bitince başkentte Yüksek → Orta, sonra 1-2 Otomatik; ilk kritik vuruş/büyü parlamasında hata olmamalı (düzeltmesiz kodda hata yalnız Yüksek'te tek sayıda parlama sonrası imleç 1'de kaldıysa çıkar; birkaç tekrar gerekir). Neon'un özgün akışının (kademe değiştirmeden) yeniden üretilip üretilmediğini ayrıca kaydet |
| A2-05 | Cihaz diline göre farklı kuşam/sıra | `LC_ALL=tr_TR.UTF-8` | Sıralama en-US ile aynı | `node --experimental-default-type=module test/birim/p8_kimlik_sira.mjs oyun-son` → 0 (iki yerel ayarda) |
| A2-01 | Aday değişimi | — | Ret/onarım, kota, göç, paket bu adayda | `bash test/calistir.sh tarayici` (özet `test/son-kosu/ozet.txt`); `node --experimental-default-type=module test/birim/v7_kayit_sekli.mjs oyun-son`; `node test/statik/paket_taze.mjs oyun-son`; `node unity/tools/js_esitle.mjs --denetle` |

## 2. Unity / Android (Astra alanı)

| İş | Etki | Dosya | Yöntem | Doğrulama | Gerçek engel |
|---|---|---|---|---|---|
| Ortak JS kopyası ve efekt eşlemesi | `83c66c0c` altı paylaşılan dosyayı değiştirdi (`anagorev, bots, coop, kitsecici, nobet, rng`); `e28ff7a3` `fx.js` değişti (efekt eşlemesi özeti yenilendi) | `unity/KorantKesit/Assets/StreamingAssets/js/shared/` | Unity dalına alırken `node unity/tools/js_esitle.mjs` | `--denetle` → 80 dosya güncel; MotorTest/SavasTest bit bit | Unity dalı ayrı (`unity/v51-astra-27d44a44`); birleştirme Astra'da |
| A2-05 Unity tarafı | Türkçe Windows'ta MotorTest iki karşılaştırması | `unity/KorantKesit/Assets/Scripts/Motor/YerelAyarEsdegeri.cs` | Web artık seçeneksiz `localeCompare` çağırmıyor (`kimlikSira` saf JS); Jint aynı JS'i koşar | Türkçe Windows'ta MotorTest | Türkçe Windows makinesi bu ortamda yok |
| UC-01 (Yüksek) | Unity kuralları web'in gerisinde: ENGINE_V 93/94, F01 Örs Tozu göçü yok, `sv:2` yan statları farklı → web kaydı aktarımında ret ya da farklı statlar | `unity/KorantKesit/Assets/StreamingAssets/js/shared/*`, `js/liste.json`, `Assets/Scripts/Motor/DunyaMotoru.Web.cs:97` | Web tabanını (`70ddd412`) Unity dalına birleştir; `node unity/tools/js_esitle.mjs`, `node unity/tools/act_listesi.mjs`; güncel biçimde (sv:2, f01, motor 94) aktarım fikstürü ekle | `js_esitle --denetle` → 0 (web ağacına karşı); MotorTest, SavasTest, EfektTest, ArayuzTest, SavasArayuzTest | Yok (Astra'nın dalı); yalnız yapılmadı |
| UC-02 (Orta) | İki kayıt yuvası da bozuksa kurtarma yolu yok, ekran çıkmazda | `YerelDepo.cs:61`, `YerelGiris.cs:332-342` | Web kurtarma kartına denk: ham dosyayı ayrı adla sakla, dışa aktar, onaylı yeni dünya | Bozuk iki yuvayla açılış testi | Editor/cihaz |
| UC-03 (Düşük–Orta) | Tek yuva bozuksa yeni ama bozuk yuva ilk yazımda ham yedeksiz eziliyor | `YerelDepo.cs:43-56`, `:71` | Ezmeden önce ham bayt yedeği | Birim testi | — |
| Unity Editor, Android APK, cihaz | Doğrulanmadı | `unity/tools/yerel_dogrula.sh --android`, `AndroidTest/*.java` | — | — | Bu ortamda Editor/Android yok |

## 3. Web'de açık kalan (karar ya da ölçüm; Fable kaydı)

| Madde | Durum | Not |
|---|---|---|
| A2-04 / D6 B4 soğuk başkent | AÇIK | İlk ekran < 10 sn; çekirdek/tembel paket ayrımı tasarım kararı (`docs/fable/V7_TESLIM_KAYDI.md`) |
| A2-06 R29 resmî ölçüm | AÇIK / BLOCKED | Bağımsız muhafız, dış ön kayıt ve tek gerçek koşu gerekir; Fable gizli girdiye erişmez |
| A2-07 Han/Keşif erken Sv65; arşivde 58 satır `kesif` alanı | AÇIK | Ürün kararı; arşivleyici düzeltmesi bir sonraki ölçümle |
| A2-08 Defter düşük profil baraj | AÇIK | Resmî araç geçmiyor |
| A2-09 Gümüş/Platin, Parçala defteri | AÇIK (karar) | Ekonomi kapsamı değişikliği gerektirir |
| A2-03 etkin ağaç önceliği testi | AÇIK (öneri) | Davranış değişmedi |
| EN kaynak taraması | AÇIK | Hedef Türkçe |
| Gerçek telefon ve özel Yapıt'ın gerçek platformda açılışı | DOĞRULANAMADI | Bu ortamda fiziksel cihaz yok |
