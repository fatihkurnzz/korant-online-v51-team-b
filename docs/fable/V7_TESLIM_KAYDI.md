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
| (bu commit ve sonrası) | Teslim kaydı, ölçüm kanıtları; son SHA §8 yanıtında |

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
- **Açık (ölçülmedi/uygulanmadı):** K-03 Han %15 içeceğine günlük 2–4 hak ve Keşif XP/akçe ayarı; Köz Sv30/50/65 güven aralıkları;
  H1 N64 16×64 ve H2 K1–K4 yeniden koşusu (yalnız sözleşme testleri `node --test` geçti); 65/180/365 gün defteri; Kısa Keşif, zırh yuvası, premium,
  Yakut, Karaborsa, Maden incelemesi; F01 Parçala defteri.

### 5.3 Regresyon ve koşucular
`bash test/calistir.sh tarayici` sonucu §6'da. v91–v93 kayıtlarında 45/768 arena sapması Astra'da da aynı; kaynağı motor sürümü artırılmadan
değiştirilen Meydan tablosu (`78323f9f`, `1d6124fb`). R29 tablosu korunduğu için düzeltilmedi; **açık**.
Önceden var olan koşucu kusurları düzeltildi: öğretici "Atla ›" eşleşmesi (duman/ölçü/dil/perf/Yapıt koşucuları başkente ulaşmıyordu),
kayıt testi sekme uyarısı (#gvlock), arena/A02/referans sessiz geçişleri. Sunucu kipi tarayıcı turu: ÇALIŞTIRILAMADI (giriş ekranı 14.12'de kaldırıldı).

### 5.4 Unity üç uyumluluk kontrolü (temiz klon, `95101012`)
1. `js_esitle` + `--denetle`: geçti (79 dosya güncel, eşitleme sonrası fark 0).
2. `efekt_eslemesi --denetle`: geçti (476 anahtar, 65 tanım, 22 şerit).
3. MotorTest geçti (bit bit aynı), SavasTest geçti (143530), EfektTest geçti (2738); ArayuzTest 189/0, SavasArayuzTest 56/0.

### 5.5 Özel Yapıt
Temiz klondan `tools/yapit/uret.mjs` → 448 dosya (≤511), `dogrula.mjs` hata 0, yeniden üretim aynı, gizli bilgi 0;
manifest SHA-256 `e35f4cc7…`. Platformdaki kalıcı kayıt yalnız benzetimle (sahte db) sınandı; gerçek platformda yeniden açılış sürekliliği bu kayıtta doğrulanmadı.
