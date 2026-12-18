# V7 teslim kaydı — Fable, 17.12.2026

Dal `team-b/batu-devam`. Başlangıç: Astra teslimi `27d44a448225adf16a67db23b720cfaf95604191`.
Bu belge geliştirici kaydıdır; bağımsız teknik kabul değildir (gizli doğrulama ve bağımsız kabul ayrı kalır).
Özel bağlantı, erişim anahtarı ve oyuncu kaydı bu belgede ve depoda yoktur.

## 1. Commit zinciri

| Commit | Kapsam |
|---|---|
| `0dad8972` | §7 Yapıt paketleme engeli: yalnız Yapıt çıktısında CSS görsel taşıyıcıları (630 → 448 dosya), rev04 kit sorgusu, kalıcı kayıt aynası |
| `3746da80` | F01 Örs Tozu emekliliği, 3 işlem kapatıldı, göç; F02 Keşif kimliği; F05 sıralama kalıntısı |
| `1d2f54d3` | F03 K-01, K-02, GK3-03 (motor v94), v91–v93 replay fikstürü, 5c tam SHA |
| `36230107` | F03 K-05, GK3-05 (Kule taş kademesi, Avcı pen), F04 K-04, F05 kalıntılar (Mini Dizi penceresi, idle/farm, char.delete, giriş formu stilleri) |
| `37aa127e` | F05/F06 sessiz atlayan koşucular (arena_liste_esit, A02, referans), Mini Dizi video bağı, ölü pvpcalc |
| `5b6c8fb0`, `95101012` | Giriş formu stil kalıntısı, Sv65 tanı kaydı; koşucularda öğretici "Atla ›" eşleşmesi, kayıt testi #gvlock, sunucu kipi ÇALIŞTIRILAMADI |
| `da872cb9` | Koşucular: aşama/Meydan hazırlık ekranı `.stage-brief` seçicisi (6 araç eski `.vs2`'yi bekleyip asılı kalıyordu) |
| `33ce6ba5`, `93d5c7f2` | `olcu.js` dokunmatik emülasyon; B4 ölçüm aracı (karakter oluşturma, varış kaydı, kalıcı profil) ve B4 kanıtı |
| `9da9708d` | Mobil: Görevler ve Karaborsa'da 11 px altı üç yazı; paket yenilendi |
| (bu commit ve sonrası) | Teslim kaydı; son SHA §8 yanıtında |

## 2. Dosya sınırı kayıplarının kapanış tablosu (16 Aralık kararı)

Ana oyunda dosya kotası yoktur; ana yayın şu an 998 dosya (`_tasarim` hariç). 511 kontrolü yalnız özel Yapıt çıktısına uygulanır
(`tools/yapit/`, ayrı üretim adımı; ana oyundan varlık çıkarılmadı).

| # | Eski ödün (kaynak) | Gerekçe | Oyuncuya etkisi | Düzeltme | Önce / sonra kanıtı |
|---|---|---|---|---|---|
| D1 | 117 özgün dosya `_tasarim/arsiv/`'e taşındı, 16 birleşik dosya (DOSYA_SINIRI.md) | 511 kotası | Birleşik dosyalar özgün baytı base64 taşır, yeniden kodlama yok; ilk istekte toplu iner | Yayın dosya sayısı `f559c7da`'da 511, Astra `27d44a44`'te 1000, bu teslimde 998 (`git ls-tree` ile sayıldı). Kalan 4 `gp-*` paketi (1,1 MB: yakut, ahır, anıt, han) aynı ekranda birlikte kullanılan kayıpsız gruplar; V7 "verimli paketleri koru" gereği tutuldu | `git ls-tree -r --name-only <sha> -- oyun-son` sayımı; `ls js/gp-*` = 4 |
| D2 | Kullanılmayan 8 dosya yayından çıktı (ui-sandik, p23-sehir2-olcu, bg_ahir, 512 simgeler, video/README, OFL-Cinzel/Inter, three LICENSE) | 511 kotası | Yok: çalışma zamanı başvurusu yok; lisans metinleri `fonts/OFL.txt` ve `addons.js` başlığında tam | Kayıp değil; geri getirilmedi | `test/statik/referans.mjs`: eksik 0 |
| D3 | Mini Dizi videoları "bilinçli eksik başvuru" | Video yok | Kırık vitrin riski | Kullanıcı kararıyla Mini Dizi kapalı: pencere, menü, stil ve video bağı kaldırıldı; Destan kapakları (`minidizi-NN`) ve eski `p.series` hakları korunur | referans eksik 1 → 0 (`37aa127e`) |
| D4 | `gp-silah`, `gp-p28-ahir` iki halkın görsellerini birlikte taşıyordu | 511 kotası | Fazladan bayt | `gp-silah` `9705b3a0`'da (10 Ara) kaldırıldı (`git log --diff-filter=D`); `gp-p28-ahir` tek ekranlık kayıpsız grup olarak kaldı | `ls js/gp-*` |
| D6 | Açılış ve başkente kadar inen büyük ikili paketler (`img/r4/astra.bin` 9,66 MB + `kit.bin` 7,58 MB, iki halk birlikte) | Astra grafik teslimi (kota değil, ikili paket tasarımı) | Yavaş ağda başkente varış uzun; bkz. §5 B4 | Bu teslimde değiştirilmedi (Ek A/§3 koruması ve görsel karşılaştırma gerekir); açık kalem | §5 B4 |
| D5 | Yapıt için eklenmiş ana oyun kısıtı riski | — | — | Yapıt dönüşümü yalnız `tools/yapit/uret.mjs` çıktısında; ana oyun dosyaları değişmedi (`0dad8972` oyun-son'a dokunmaz) | `git show --stat 0dad8972 -- oyun-son` boş |

Görsel/ses/hareket başlıklarında kota kaynaklı yeniden kodlama bulunmadı (DOSYA_SINIRI.md: yeniden kodlanan görsel/ses 0).
Bu tablo geliştirici incelemesidir; tam görsel/ses kalite denetimi bağımsız P8 kapsamındadır.

## 3. F01 · Örs Tozu

Ayrıntı ve oranlar: [`V7_F01_TOZ.md`](V7_F01_TOZ.md).

**11 edinim yolu** (Astra → V7): 1 canavar/elit/kaptan/boss ganimeti (aynı zar sırasıyla Kaba taş), 2 Parçala (nadirlik taşı + satış akçesinin %20'si),
3 çanta doluyken eşya ödülü (kendi taşı + tam satış akçesi; diğer bileşenler korunur), 4 Keşif görevi (60 toz → 6 Kaba), 5 Meydan mağazası
`a_dust` (15 Kaba / 90 Şan), 6 Halvor `m:dust` (raftan kalktı, eski kimlik `bad-item`), 7 Karaborsa (30 Kaba), 8 günlük çark (4 Kaba),
9 balıkçılık bonusu (2 Kaba), 10 koleksiyon a75 (20 Yakut + 10 Kaba), 11 Tez Ayak zindanı (3 Kaba). Eski posta/teklif/bekleyen ödül `{t:'dust'}` → ⌈n/10⌉ Kaba.

**Kaldırılan 3 işlem:** `anvil.craft` (Taş Üret), `anvil.reforge` (Su Ver), `upkeep.buy` (Örs Bakımı) — `game.js KALDIRILAN`, harcama/ödül/sayaç/başarım/bildirim üretmeden `removed` ile reddedilir.

**Korunan haklar:** toz stoku yukarı yuvarlanmış Kaba taşa bir kez (`p.f01`, idempotent; yedekten geri yüklemede tekrar uygulanmaz); süren Bakımın kalan süresi iade;
`r=1` (su verilmiş) eşyalar özellikleriyle; Su Ver ve Taş Üret başarım sayaçları, kademe, unvan ve savunma yüzdesi korunur, ilerleme Basma ve Parçala'ya taşınır, çift hak verilmez.

**Ölçüm (F04 defteri, aynı tohumlar):** `kanit/v7/f01_defter_karsilastirma.txt` — XP, akçe, İnce/Usta taş ve Sv65 günleri 32/32 satırda aynı; Kaba taş girişi +%94,5
(40. gün medyan bakiye 767 → 1501). Sınır: bu defterin oyuncu politikası Parçala kullanmıyor; yani Parçala'nın yeni taş+akçe getirisi ve
Kaba girişindeki artışın uzun vadeli etkisi ölçülmedi. Göç değer korumalıdır (10 toz = 1 Kaba, yukarı yuvarlama) ama Parçala defteri **açık**tır.

## 4. F02–F07 özeti ve özgün bulgu kimlikleri

| Kimlik | Durum | Kanıt |
|---|---|---|
| F02 Keşif kimliği | Düzeltildi: eski/yanlış kimlik etkin keşfi tüketmez | birim testleri |
| GK3-03 Hız | Düzeltildi: yeni eşyada Hız yan statı çıkmaz (`sv:2`, SUBS sırası aynı, eski eşya bit bit aynı), güç puanında Hız etkisiz, salt Hız hamlesi PvE/grup kiplerinde yapay zekâdan elenir (motor v94, eski kayıtlar v<94 ile aynı oynar) | `test/birim/v7_f03.mjs` 13/13; `v7_f03_altin_subs.json` 400 Astra eşyası |
| K-01 | Savaşçı/Rahip sol el atk/mag/pdmg ×0,50; Suikastçı korunur | v7_f03 |
| K-02 | 10 asa mag'a çevrildi, 3 eşsizin ölü karşı sınıf statları 1:1 dönüştü, mpRec 0,10 tavanı | `kanit/v7/f03_olcum.txt` |
| K-05 / GK3-04 | Anıt DoT açıklaması TR/EN | `js/ui-anit.js` |
| GK3-05 | **Kısmi.** Yapılan: Kule üst kat İnce/Usta taş kademesi (akçe değeri eşit), Avcı derin rota pen ≤ 0,5. **Açık:** Avcı derin rota ödülü (0), `avciDeepHero` ters zorluk, Çetin/Yaman, Dev Solucan evreleri, `PATH_KIT`, erişilemeyen yetenekler | `test/birim/v7_f04.mjs` |
| GK3-07 | R29 fikstürü/eşikleri ve R28 istisnası değişmedi | değişiklik yok |
| K-04 | Bot ilanlarında +artı tavanı ve sonlu fiyat (önce 143/19200 geçersiz → 0); fiyat tavanı fairValue altına düşmez; yeni vergi yok | v7_f04 |
| REG-02 / SAV-10 | `arena_liste_esit`: eski yol yüklenemiyor, kendisiyle kıyasa düşüyordu. Artık botInBand değişikliğinin kendisini iki tarihsel ağaçla (1051e43f~ ↔ 1051e43f) sınar — aday ağacı sınamaz; taban yoksa başarısız. A02: taban `f559c7da` (A02'nin depoya girdiği commit; A02 öncesi taban değil, sonraki metadata koruması). `referans.mjs` eksik başvuruda RC1 | `37aa127e`; N sonucu §5 |
| SAV-03 / REG-03 | 5c tam SHA + getirme, ATLANDI = başarısız; v91–v93 fikstürü | `1d2f54d3` |
| F05 | Mini Dizi, idle/farm, char.delete, giriş formu stilleri, rank claimsOf; karakter silme kapalı | `36230107`, `37aa127e` |

## 5. Ölçümler

Ölçüm kanıtları: `docs/fable/kanit/v7/`. Hepsi geliştirici ölçümüdür; bağımsız kabul ve gizli holdout değildir.

### 5.1 F03 savaş tanısı
`kanit/v7/f03_olcum.txt`: Meydan 300 tohum, büyücü kurulumları kazanma oranı +0,03…+0,08 (ör. mage55 Lycaon 0,683 → 0,76), savaşçı/rahip ±0,02.
Ana replay 1024/1024 aynı (motor 94). R29 fikstürü değişmedi.

### 5.2 F04
- **Sv65 günleri** (`kanit/v7/f04_sv65.txt`; CAP70, tek tohum, Han'sız): medyan Normal 39, Bronz 35,5, Gümüş 32, Platin 27 (hedef 40/36/32/28 ±1);
  uzmanlık yayılımı ±1'i aşıyor. Kabul ölçümü değildir.
- **Enerji:** `ENERGY.levelUpBonus=120` her seviye döngüsünde (`modes.js`), tek/çoklu atlamada; günlük savaş tavanı 100, H1 referansı 70 — değişmedi.
- **K-04:** bot ilanlarında geçersiz +artı/sonlu olmayan fiyat 143/19200 → 0; +9/+10 fiyat tavanı ≥ fairValue.
- **İkinci turda ölçüldü (ön kayıt `kanit/v7/f04/ON_KAYIT.md`, sonuçlar aynı dizinde):** Ö1 tam H1 16×64 **geçti** (`h1/SONUC.md`: Kapı 1 0,3068
  [0,3039; 0,3097]; Sv65 39,45/36,26/31,62/27,66 gün); Ö3/Ö4 K1/K2 **geçti** (`k1k2/SONUC.md`); Ö2 Han: kural gereği **N = 2, eğri değişmedi**,
  ürün zaten 2 (`han/SONUC.md`; Keşif'li hücrelerde ±1 dışı sapmalar açık); Ö5 defter **geçmedi/açık** (`defter/SONUC.md`: resmî özetleyici
  "düşük profil ilk Baskın barajını tek başına aşmaz" ön koşulunda durdu; özetleyici ve Baskın hedefi değiştirilmedi).
- **Açık:** kademeyle orantılı Keşif ve Keşif kaynaklı erken Sv65; Kısa Keşif, zırh yuvası, premium, Yakut, Maden incelemesi; F01 Parçala uzun defteri.

### 5.3 Regresyon ve koşucular
`bash test/calistir.sh tarayici` sonucu §6'da. v91–v93 kayıtlarında 45/768 arena sapması Astra'da da aynı; kaynağı motor sürümü artırılmadan
değiştirilen Meydan tablosu (`78323f9f`, `1d6124fb`). R29 tablosu korunduğu için düzeltilmedi; **açık**.
Önceden var olan koşucu kusurları düzeltildi: öğretici "Atla ›" eşleşmesi (duman/ölçü/dil/perf/Yapıt koşucuları başkente ulaşmıyordu),
kayıt testi sekme uyarısı (#gvlock), arena/A02/referans sessiz geçişleri. Sunucu kipi tarayıcı turu: ÇALIŞTIRILAMADI (giriş ekranı 14.12'de kaldırıldı).

### 5.4 Unity üç uyumluluk kontrolü (temiz klon, `9da9708d`; önce `95101012`'de de aynı)
1. `js_esitle` + `--denetle`: geçti (79 dosya güncel, eşitleme sonrası fark 0).
2. `efekt_eslemesi --denetle`: geçti (476 anahtar, 65 tanım, 22 şerit).
3. Node–Jint köprüsü: MotorTest geçti (bit bit aynı), SavasTest geçti (143530 denetim), EfektTest geçti (2738/0); ArayuzTest 189/0, SavasArayuzTest 56/0.
Son (yalnız belge değiştiren) SHA'daki yineleme §8 yanıtında bildirilir. Unity Editor, yeni C#, grafik aktarımı ve mobil derleme yapılmadı.

### 5.5 Özel Yapıt
Temiz klondan (`9da9708d`) `tools/yapit/uret.mjs` → 448 dosya (≤511), `dogrula.mjs` hata 0, yeniden üretim aynı, gizli bilgi 0;
manifest SHA-256 `a12e1be4…` (kanıt `kanit/yapit/`). Tarayıcı kum havuzu 7/7 geçti: Elentha ve Kragmir, 1280×800, 390×844, 667×375
(+ katı kip); açılış, karakter oluşturma, başkent, menüler, PvE ve Meydan savaşı; konsol/JS/CSP/ağ hatası 0.
Platformdaki kalıcı kayıt yalnız benzetimle (sahte db) sınandı; **gerçek platformda yeniden açılışta kayıt sürekliliği ve telefonda açılış
bu kayıtta doğrulanmadı.** Özel bağlantı bu belgede yoktur.

## 6. Son koşular (17.12.2026)

### 6.1 Tam regresyon — `bash test/calistir.sh tarayici` (kod `da872cb9`)
75 adım GEÇTİ. Geçmeyenler:

| Adım | Durum | Not |
|---|---|---|
| `icerik/adlar` | KALDI | Önceden var: Başbuğ adı; onaylı ad tabanı onaysız değiştirilmedi |
| EN kaynak dizgi taraması | KALDI | Önceden var (Astra'da da aynı) |
| Replay V91/V92/V93 | KALDI | Bilinen 45/768 arena sapması (§5.3), açık |
| Tarayıcı sunucu kipi | ÇALIŞTIRILAMADI | Giriş ekranı 14.12'de kaldırıldı; geçti sayılmadı |

İki halkta duman (açılış + 1-1 savaşı), ses + yaratık, kayıt kurtarma/göç/sekme, stil eşdeğerliği, REV04 olumsuz testleri, ses grafiği/döngüsü,
sunucu + PostgreSQL ve güvenlik testleri geçti. `9da9708d` yalnız üç yazı boyutunu ve paketi değiştirdi; sonrasında paket tazeliği,
dosya sınırı, başvuru denetimi ve hedefli ölçü denetimi koşuldu, tam koşu yinelenmedi.

Koşucu notu: ilerleme bekçisi (`ilerleme.js` `etkinlik`) kare sayacını ilerleme saydığı için, canlı çizen bir sayfada hiç gelmeyecek
seçici beklenirse askıyı yakalamıyor (bu koşuda ~50 dk asılı kalma böyle oluştu). Seçiciler düzeltildi; bekçinin kendisi değiştirilmedi — **açık**.

### 6.2 B4 açılış (`kanit/v7/b4_acilis.json`)
Koşul: 667×375, CDP 4× CPU, 1,6 Mbit/750 kbit/150 ms, sıkıştırmalı yerel sunucu, 3 soğuk + 3 sıcak, kalıcı profil (disk önbelleği),
kayıtlı karakter. Altı koşunun hepsinde başkente varıldı (`baskente_varildi`).

| Medyan | İlk etkileşimli ekran | Başkent (oyuna varış) | V7 sınırı |
|---|---|---|---|
| Soğuk | 8,2 sn | 139,3 sn | 30 sn |
| Sıcak | 3,7 sn | 5,8 sn | 10 sn |

- Deponun B4 tanımı (FAZ_KAPILARI, PERFORMANS.md) **ilk etkileşimli ekranı** ölçer: bu okumayla iki sınır da tutuyor (8,2 / 3,7 sn);
  bu nedenle genel optimizasyon turu açılmadı. V7 kilometre taşını adlandırmıyor: "oyuna varış" kastedildiyse soğuk sınır 109 sn aşılıyor.
- **Soğuk başkent 139 sn — açık madde (D6), oyuncu etkisi:** yavaş bağlantıda ilk açılışta oyuna giriş 2 dakikayı geçer; sonraki açılışlar ~6 sn.
  Neden: başkent, `img/r4/astra.bin` (9,66 MB) ve `kit.bin` (7,58 MB) tamamen inmeden açılmıyor; başkente dek 25,0 MB iniyor, tanımlı ağda
  alt sınır ≈ 125 sn. Giderme yolu: iki paketin üreticide ilk kullanım ekranına göre kayıpsız bölünmesi (V7 §3 izin verir). Bu turda yapılmadı.
  2 Aralık ölçümünde soğuk başkent 46,8 sn idi; fark büyük olasılıkla sonradan eklenen bu iki paketten geliyor (ayrıca doğrulanmadı).
- Ölçüm aracı düzeltmeleri: yeni oyuncu karakter oluşturma ekranında ve öğreticide sayaç dolana dek bekleyip varılmayan başkenti süre olarak
  yazıyordu (ilk V7 denemesindeki 243 sn geçersizdi). Geçici Playwright bağlamı büyük paketleri önbelleğe almadığı için sıcak açılış 17 MB
  yeniden indiriyordu; kalıcı profilde ikisi de diskten geliyor.
- Ortam farkı: ölçüm ana oyunu (`oyun-son`, sıkıştırmalı yerel sunucu) başsız Chromium'da, GPU'suz ölçer. Kullanıcıya ulaşan özel Yapıt
  (448 dosya, platform sunumu, telefonun web görünümü) ayrıca ölçülmedi; platformun büyük paketleri önbelleğe alıp almadığı bilinmiyor.

### 6.3 Mobil ölçü denetimi (dokunmatik emülasyon, `DOKUNMA=1 olcu.js`)
667×375, 880×406, 412×915 (döndürülmüş); Elentha ve Kragmir; 72 eylemden 64 ekran açıldı, JS hatası 0. Altı koşuda sonuç aynı:
- 11 px altı yazı: Görevler bölüm sayacı 9,9 px, durum etiketi 10,4 px, Karaborsa +artı rozeti 10 px → **düzeltildi** (`9da9708d`), 667 ve 412'de yeniden ölçüldü: 0.
- Dokunma hedefi: Yashka diyalog metni (dokununca ilerler) 35–37 px yüksek — **açık**, düşük etki (genişlik 568–788 px).
- "0 px yazı" kayıtları: ✕/‹ düğmeleri görsel simge. `pz-more` «Seçili Eşya» 44×44 görsel düğme (aria etiketli), Hızlı Av «Uygun ✓» 18 px onay
  simgesi — ikisi 667×375 Elentha'da ölçülüp ekran görüntüsüyle bakıldı; öbür 0 px kayıtları tek tek incelenmedi.
- Sekme kırılması ölçütü 219 kayıt veriyor. 667×375 Elentha Karakter penceresinde bakıldı: sekmeler (Karakter / Yetenek / Unvan) tek satır;
  ölçüt, gizli alt etiketi olan `<b>`'siz sekme düğmesinin 44 px yüksekliğini satır kırılması sayıyor. Öbür pencereler tek tek **incelenmedi**.
- Yazı düzeltmesinin yeniden ölçümü yalnız Elentha'da (667 ve 412) yapıldı; kural halktan bağımsızdır.
- Açılmayan 8 eylem (server, starterOpen tanımsız; meydan, hall, czArena, czHall, czMarket, gatePvp yeni karakterde pencere açmıyor) incelenmedi.
- Fiziksel telefon (H-7) kapsam dışı; ölçülmedi.

### 6.4 `9da9708d` sonrası hedefli doğrulama
Temiz klonda stil eşdeğerliği (kaynak ↔ paket CSSOM) aynı; teslim edilen Yapıt derlemesinde `bulut_test.mjs` (sahte db kayıt senaryoları) geçti.
`9da9708d` ile son SHA arasında `oyun-son`, `tools`, `test`, `unity` farkı yok (yalnız belge).

### 6.5 V7 F06/F07 kapsam eşlemesi (ikinci tur sonrası güncel)
| V7 maddesi | Durum |
|---|---|
| Sessiz atlama: 5c, arena_liste_esit, A02, pvpcalc, eksik başvuru | Düzeltildi (`1d2f54d3`, `37aa127e`) |
| Sessiz atlama: paket tazeliği, stil eşliği, başvuru | Olumsuz deneme yapıldı: bozulmuş CSS kaynağında `paket_taze` rc 1, bozulmuş kopyada `stil_esdeger` rc 1, eksik başvuruda `referans` rc 1. Sessiz geçiş kusuru bulunmadı |
| Dört NPC ses eşlemesi | `test/birim/ses_denetim.mjs` (`BINA_KISI`, `ISLEM_KISI`). Olumsuz deneme (geçici kopya): olmayan bina eklenince rc 1 (`NPC binası … ui-hub.js'te yok`), demircinin girişi başka kişiye bağlanınca rc 1 (karşılama/veda tetikleyicisi yok). Sessiz geçiş yok |
| OFL / lisans metinleri | **Gerçek boşluk bulundu ve kapatıldı:** hiçbir adım lisans metinlerinin varlığını denetlemiyordu (`referans.mjs` onları "başvurusuz, bilerek tutulur" sayar; silinseler kalmıyordu). Yeni `test/birim/v7_lisans_metinleri.mjs`: 4 metin (OFL, OFL-SourceSerif4, Roboto, ACE-Step MIT), 3 yazı tipi ailesinin metne bağlılığı, three.js eklentilerindeki MIT metni. Olumsuz deneme: `OFL.txt` silinmiş kopyada rc 1. Not: `OFL.txt` başlığı artık klasörde olmayan Inter'i de anıyor ve `tools/kabul/uret.mjs` Inter dosyalarını listeliyor (bayat; ürün dosyası olduğu için değiştirilmedi) |
| `icerik/en_anahtar (rapor)` | Hüküm değil bilgi satırı |
| `icerik/adlar` | **Kapandı.** Astra'nın `28b685f0` commit'i haftalık yönetici unvanını `Başbuğ` → `Kral` yapmıştı; kullanıcı 17.12.2026'da "Başbuğ yerine Kral ismini kullan" kararını verdi. Onaylı ad tabanında tek satır güncellendi (`shared/content.js` `Başbuğ` → `Kral`); oyuncuya görünen metinlerde `Başbuğ` kalmadığı tarandı (yalnız kod yorumlarında geçiyor). Denetim: 1.040 kayıt, kaldı 0 |
| EN kaynak dizgi taraması KALDI | 8.545 parçanın 676'sı EN'de Türkçe kalıyor (önceden var; hedef Türkçe Yapıt, bu turda kapatılmadı) |
| Ses manifesti, MIME | `tools/ses/manifest_guncellik.py` GEÇTİ: 90/90 ses dosyası SHA+boyut eşleşiyor, korunan `intro`/`kizil-goz` aynı; 01.12 manifestindeki 4 kayıt (`arka-plan`, `boss` mp3/ogg) sonradan kaldırıldı; güncel kayıt `docs/fable/ses/SES_MANIFEST_GUNCEL.json` bunları `kaldirilan` altında tutar ve 17.12'de yeniden üretildiğinde tarih dışında bayt eşit çıktı (ağaç 10.12'den beri değişmedi, ffprobe yeniden ölçüm farkı 0). `ses_baglanti.mjs`: eksik hedef yok, bağlanmamış 4 ayak sesi, feud/duel/pk kiplerinin ayrı müziği yok (bilgi) |
| AV115/KAP32, tepe değerleri | Bu kimlikler depoda hiçbir belge ya da araçta tanımlı değil; ayrı denetim **yapılamadı**. Tepe: manifestteki 90 dosyanın gerçek tepe değeri (dBTP) en çok −0,1; 0'ı aşan yok, −1'in üstünde 3 dosya (`s03_seviye_atlama` −0,1, `m04_acik_dunya_karanlik` −0,2, `kizil-goz.mp3` −0,5). Değerler SHA eşleşmesiyle 01.12 ölçümünden taşındı, yeniden ölçülmedi |
| Oturum sürekliliği, gizleme/geri dönme, bellek, bildirim, Nöbet | `test/tarayici/v7_f06.js` iki halkta geçti (`kanit/v7/f06/`): gizlemede kayıt anında yazılıyor, yeniden açılışta seviye/akçe aynı, dört ölçümde yığın 17–29 MB (artış yok), Nöbet/Klan/Bildirim/Takvim/Görevler pencereleri açılıyor, 0 JS hatası. `calistir.sh tarayici` adımıdır |
| Hisar | Klansız karakterde `k_hisar` bir şey açmaz (beklenen); klan içi Hisar arayüz akışı tarayıcıda **sınanmadı** (kurallar mevcut pve/sunucu testlerinde) |
| Uzun kullanım (30/60/120 dk) | **Yapılmadı**; bellek yalnız kısa pencere dolaşımında ölçüldü |
| Yashka diyalog hedefi | İlerletme hedefi yazıdan şeride taşındı: 792×136 px (≥ 44), iki halkta ilerliyor (`4853d7b8`) |
| F02 yinelenen işlem / yanıt kaybı | `test/birim/v7_f02_yinelenen.mjs` (çıktı `kanit/v7/f02_yinelenen.txt`): **18 ödül türü × 2 halk**, aynı tohum ve zamanla ikinci istek ya reddediliyor ya kaydı bayt eşit bırakıyor; ihlal 0, kapsanmayan 0. Türler: `battle.finish`, `quest.claim/bonus`, `weekly.claim/bonus`, `monthly.claim/bonus`, `mq.claim`, `collection.claim`, `mail.claim`, `mine.collect`, `zafer.claim`, `cal.claim`, `online.claim`, `wheel.spin`, `han.drink`, `kesif.claim`, `nobet.claim`. Dönem ödüllerinde yalnız ilerleme sayaçları test kaydında dolduruldu; Nöbet gerçek dalgalarla oynandı |
| Açılmayan 8 eylem (mobil tur) | `meydan`, `hall`, `czArena`, `czHall`, `czMarket`, `gatePvp` yeni karakterde seviye kilitli (bildirim çıkar). Kodda tanımlı olmayan `server`, `starterOpen` dört tarayıcı koşucusunun listesinden çıkarıldı. Ürün kusuru yok |

## 7. İkinci tur (17.12.2026, `9da9708d` sonrası)

| Commit | Kapsam |
|---|---|
| `06fb88ad` | v91/v92 düelloları sürümün son Meydan tablosuyla oynatılır (`shared/meydan-denge-eski.js`); v9x fikstürleri her sürümün son commit'inden yeniden üretildi (beklenen sonuçlar yeni motora göre yazılmadı). Replay v9x 768/768, ana 1024/1024 |
| `adfa1df1` | F04: Avcı Seferi derin rota tam temizlikte +1 Usta ödülü; Han %15 içeceği günlük 2 hak (geçici, Ö2 ile kesinleşir); ön kayıt `kanit/v7/f04/ON_KAYIT.md`; Han ölçüm araçları |
| `cbfc3bb0` | Han hak seçim özeti (sonuçlardan önce), REV04 anahtar kullanım sondası |
| `4853d7b8` | Diyalog hedefi, F02 yinelenen istek testi, F06 tarayıcı denetimi, açılış ölçümünde karakter anı düzeltmesi ve `YENI=1` |
| `486167e0` | GPT2-006 Karaborsa eski raf onayı koruması (`stale-offer`: raf bitişi ve fiyat istekte doğrulanır), K1/K2 ölçümü, ön kayıt EK-1 |

### 7.1 Önceki denetim bulgularının güncel durumu
| Bulgu | Hüküm | Gerekçe |
|---|---|---|
| GPT2-006 Karaborsa bayat onay | **Düzeltildi** (`486167e0`) | `test/birim/v7_karaborsa_eski_onay.mjs` |
| NEON:ETK-01 = P8U-007 Keşif kimliği | Düzeltildi (`3746da80`) | |
| NEON:EKO-05 kâğıt zırh `refPrice` | Güncel ağaçta doğrulanmadı, değişiklik yok | keten NPC 6.050–12.095, bant 4.800–48.000; yün NPC 4.535–9.070, bant 3.600–36.000; her parça NPC fiyatının üstünde listelenebilir, arbitraj testi geçer |
| NEON:EKO-06a Gümüş/Platin yalnız nakit | **Açık ürün kararı** | V7 "yeni satış başlatma" yasağı |
| NEON:EKO-06b Karaborsa mühür fiyatı | Kusur değil | Karaborsa açıkça %5–25 indirimli dönen raf |
| NEON:EKO-06c Maden halk farkı | Kusur değil | tasarlanmış `factionBonus(...).mine` |
| NEON:EKO-03 / N2-XP-01 kademeyle orantılı Keşif | **Uygulanmadı, açık ürün kararı** | `ON_KAYIT.md` EK-1 |
| Set 4 parça Hız bonusu ("askıda" etiketi) | **Açık karar** | Resmî botlar etkilenen setleri Sv20–29, 40–49, 50–59, 63–65'te giyer; ikame R28/R29 girdisini değiştirir, KUR/z yeniden kalibrasyonu ister |

### 7.2 B4
Ayrıştırma `kanit/v7/b4/AYRISTIRMA.md`: 139 sn'nin ≈ %90'ı ağ aktarımı (astra.bin + kit.bin ≈ 92 sn), otomasyon ≈ 2 sn; ölçülen yol geri dönen
oyuncuydu; eski `karakter_ms` geçersiz. İlk ekran hedefi tutuyor; soğuk başkent D6 olarak açık.

### 7.3 P9-D hazırlığı (yalnız açık/sentetik veri)
`python3 tools/kabul/holdout_on_kontrol_test.py` → 25 test OK: SHA/fikstür eşleşmesi, N=200/NT=40 kapsamı, maskeleme, uyumsuzlukta durma,
taahhüt sabiti (`ba30599b…71f75`, değişmedi). Geçerli prova (`kanit_fable/b2_k3/on_kontrol_deneme.json`, 5.12) tekrarlanmadı. Resmî muhafız/erişim:
depodaki yetki kayıtlarına göre K3 **BLOCKED**; gizli tohum istenmedi, açılmadı.

### 7.4 Ek denetim (kullanıcı isteği, 17.12): güvenlik, hata taraması, çalışma hızı
Kapsam: salt-okur güvenlik denetimi ve V7 farkının hata taraması (iki ayrı alt görev; bulgular kaynakta ayrıca doğrulandı), başsız tarayıcıda
30 dakikalık oturum ölçümü. Onaylı kural, denge ve korunan grafik değişmedi. Yüksek/orta önemde kusur bulunmadı.

| Bulgu | Önem | Hüküm |
|---|---|---|
| Biçimi geçerli, içeriği bozuk yerel kayıt (ör. `items` metin, belge satırı çözülemez) açılışı sonsuz "Yeniden deneniyor…" döngüsünde bırakıyor, kurtarma kartı çıkmıyordu | düşük | **Düzeltildi**: `js/api.js kayitSekli` (yalnız var olan alanın türü; eksik alan reddedilmez) → `neden:'bozuk'`; `test/birim/v7_kayit_sekli.mjs` (10 bozuk biçim, gerçek ve eksik alanlı kayıt kabul) |
| Geliştirici kipi teslim edilen yapıda açık (`DD_STORE` hiçbir yerde kurulmuyor: zamanlı etkinlikler hep açık, hesap yaşı şartları yok, `dev.*` çağrılabilir) | düşük | **Kullanıcı kararıyla açık kalır** (17.12 "Açık kalsın"). Bilinen tutarsızlık: arayüz 13:00/21:00 pencerelerini yazar, kural hep açıktır |
| `kule.js` yorumu "100. kattan 1 Usta" diyordu; kat 100–129 yalnız İnce verir, ilk Usta 130. katta | düşük | Yalnız yorum düzeltildi; davranış (değer korunumu) bilinçli |
| `item.dismantle` `env.rand` verilmezse kesirli taş 0'a yuvarlanır | düşük | Değişiklik yok; yerel oyun her çağrıda `rand` verir |
| `han.drink {confirm:true}` taşıma katmanında iki kez gönderilirse iki kez kabul edilir | düşük | Açık not; arayüz çift dokunmayı engeller, günlük hak sınırı korur |
| Kayıttaki sayı alanlarının HTML'e kaçışsız yazılması | şüphe | Yalnız oyuncunun elle düzenlediği kendi kaydıyla erişilir; `kayitSekli` `lvl/xp/akce/yakut` için sayı olmayanı reddeder |

Temiz bulunanlar: incelenen çizim noktalarında HTML kaçışı, dış istek yok, `eval`/prototip kirletme yok, yeni işleyiciler 13 bozuk girdi türüne
dayanıklı; Örs Tozu göçü yinelemesiz, kapatılan işlemler `removed`, Han hak sınırı ve günlük sıfırlama, Karaborsa bayat onay, K-02 asalar sonlu,
v91/v92 eski tablolar gerçekten uygulanıyor. Sınır: 148 arayüz dosyası satır satır okunmadı.


**Çalışma hızı** (`kanit/v7/hiz/oturum_30dk.json`; `KIP=ikisi DAKIKA=30 tools/perf/oturum_olc.js`, kaynak `61488a08`; 667×375, başsız Chromium,
GPU yok/SwiftShader, kare ölçümünde 4× CPU; **gerçek telefon ölçümü değildir**): başkent 60 / 60 / 60 fps (p95 16,7 ms, 50 ms üstü kare 0);
savaş 22,6 / 23,5 / 27,9 fps (p95 83 ms). 30 dakika, 31 savaş döngüsü: GC sonrası yığın 18,1 → 19,8 MB (eğim 0,049 MB/dk, son çeyrekte düz),
DOM düğümü 824 → 822, dinleyici 190 → 190, biten olmayan savaş 0, JS hatası 0 → sızıntı belirtisi yok. `PERFORMANS.md` §5'teki eski değerler
(başkent 38,5, savaş 14,8 fps) yük ortalaması 7–9 altında alınmıştı; bu koşuda yük ≈ 1,2 olduğundan fark iyileşme kanıtı sayılmaz. Oturumun son
dakikalarında paket yenilendi (`19c2c17f`); ölçüm sayfayı yeniden yüklemediği için yüklü kod `61488a08` paketidir. Genel optimizasyon turu açılmadı (§6.5).

### 7.5 Son zincir (18.12.2026, kod `19c2c17f` = paket `pk-oyun-81bdbaaa3c`; `5df0b44e` yalnız belge ekler)
- **Tam regresyon** `bash test/calistir.sh tarayici` (00:00–00:22 UTC, tek başına): **86 adım GECTI** (`kanit/v7/regresyon_son.txt`). Geçmeyenler önceden
  bilinen iki kalem: EN kaynak dizgi taraması KALDI (açık; hedef Türkçe) ve tarayıcı sunucu kipi ÇALIŞTIRILAMADI (giriş ekranı kaldırıldı).
  İlk deneme konteyner yeniden başlatılınca kesildi, baştan koşuldu.
- **B4 açılış** (`tools/perf/acilis_olc.js`, yavaş 4G 1,6 Mbit/150 ms, 4× CPU, 667×375, sıkıştırmalı yerel sunucu, 3 tekrar medyanı; emülasyon):

  | | ilk ekran soğuk | başkent soğuk | ilk ekran sıcak | başkent sıcak |
  |---|---|---|---|---|
  | Geri dönen oyuncu (`b4/son_donen_oyuncu.json`) | 8,19 sn | 146,6 sn | 3,75 sn | 6,04 sn |
  | Yeni oyuncu `YENI=1` (`b4/son_yeni_oyuncu.json`) | 8,22 sn | 158,1 sn | 3,63 sn | 5,63 sn |

  İlk etkileşimli ekran hedefi (< 10 sn) tutuyor; ideal < 6 sn soğukta tutmuyor. Soğuk başkent (D6) **açık**; nedeni `b4/AYRISTIRMA.md` (ağ aktarımı).
  Hedef tuttuğu için genel optimizasyon turu açılmadı.
- **Son düzeltme (aday öncesi öz denetim):** `kayitSekli` sayı alanında `null`'ı da reddediyordu; NaN kayıtta `null` olur ve kurallar `|| 0` ile onarır,
  bu yüzden geçerli bir kayıt kurtarma kartına düşebilirdi. Artık yalnız sayı olmayan tür reddedilir (test güncellendi). Bu commit'ten sonra tam
  regresyon, Yapıt üretimi/doğrulaması ve Unity üç kontrolü yeniden koşuldu (sonuçlar rapor dalındaki `FABLE.md`'de); B4 açılış ölçümü
  **yeniden koşulmadı** (ölçüm `19c2c17f` paketine aittir; fark `js/api.js`'te tek koşul).
