# B3 grup 5 düzeltme raporu

Çekimler: `/tmp/claude-0/s/333146627877/scratchpad/b3/g5/o4/` (667×375, iki halk, son durum), `o2/` (880×406), `o3/` (HUD + Yemin Pazarı, 667). Puanlar kendi tahminimdir; bağımsız puanlama değildir.

## 1. Ekran başına
| Ekran | Yapılan | Açık kalan (yerleşim) | Tahmin | Zorunlu ret |
|---|---|---|---|---|
| Ahır | Panel genişledi; kart sıkı ızgara (portre, ad+nitelik, sağda eylem); kit kartı + kit düğmesi; başlıkta halk arması; kapat 44×44; serif; "Açılmadı" rozeti; odak kutusu kalktı | Binekler/Yoldaşlar sekmesi yok (oyunda ikinci içerik yok, uydurulmadı); sağda seçili binek önizlemesi yok; 3. kart kaydırmayla | 78 | yok |
| Han | 4 içecek 667'de de ilk görünümde tam; kit kart/düğme; hancı sözü ince şerit; insan hancı portresi gizlendi (Kragmir çelişkisi); kapat 44; sahne sözü serif kutu | Hancı sahnede küçük (grafik) | 84 | kapandı |
| Balık Tut | Tek ekrana sığan ızgara: çipler + olta yükseltme üstte, sahne, mesaj, altta Kovan / OLTA AT / Defter / Tüccar'a sat (hepsi 44 px); başlık ortada; kapat 44; çift göl görüntüsü kalktı; kit hap çipleri; HUD sızıntısı kapandı | Oyun içi akış durumları (bekle/çek/çubuk/sonuç) çekilmedi, yalnız boşta durumu görüldü | 80 | kapandı (kapat 44×44) |
| Maden | Başlık/sayaç çakışması giderildi (ad solda, sayaçlar sağda); Topla ve Büyüt satırları 667'de tam; ilerleme çubuğunda "264 / 264" sayısı (JS); takas düğmeleri 44; Kragmir'de cevher simgesi kızıl; sahne–panel geçişi yumuşak | Sahne payı %48 satır içi `!important` ile sabit (bkz. ortak dosya isteği); takas satırları kaydırmayla; sahne pencere çerçevesinin içinde değil | 72 | kapandı |
| Kader Çarkı | Üç kart pencereye sığıyor (667 dahil); her kartta kit "Dokun: kır" düğmesi; başlık solda, parça çipleri sağda, çakışma yok; ipucu tek blok serif | Çark + parça listesi hiyerarşisi yok (mekanik üç mücevher kartı; çark görseli yok); 880'de başlık süsü yazıya yakın | 74 | kapandı |
| Çevrimiçi Ödüller | HUD sızıntısı kapandı; başlık ortada; kapat 44; "Sırada"/sayaç plaka; "Al" 44 px; kartlar halk paletinde (Kragmir kızıl, Elentha mavi) | Arka plan sahnesi görünmüyor; "Al" durumu çekilmedi (sayaç dolmadı) | 85 | kapandı |
| Takvim (Yedi Gün) | Yinelenen başlık kartı kalktı; 7 gün + "Ödülü Al" satırı 667'de tam görünür; ödül simgeleri/sayıları büyüdü; halk paleti ve arması; "Al" 44 px | Ödül hücreleri boyalı değil (grafik); sekmeler solda dikey (kullanıcı kararı) | 80 | kapandı |
| Diyar Haritası | Harita pencerenin ana öğesi (doğru en-boy, tam genişlik); özet tek satır olarak haritanın alt kenarında; bölge adları okunur SVG etiketi (JS); ilk bölge kartı tam görünür; "ES" kalıntısı giderildi | Öbür bölge kartları kaydırmayla; harita parşömen değil (grafik) | 82 | yok |
| Diyarın Hâli | Başlık ortada; saat/evre büyük odak; iki sütun ayrı kaydırılır, düğme şeridi içeriği kesmiyor; kit satırları; simgeler parlak; alt şeritte halk arması; kapat 44 | 667'de 3. bonus satırı kaydırmayla; arka plan sahnesi görünmüyor | 80 | yok |
| Yashka diyaloğu | HUD ve bina etiketleri gizli (temiz sahne); kapat 44, sayaçla çakışma yok; unvan serif "· Kemik Okuyucu"; portre altı yumuşak; düğme 44 | — | 88 | kapandı |
| Başkent HUD | Sohbet sekmeleri, sohbet satırı, Premium çipi, kaynak hapları, hava/sunucu kutuları 44 px (DOM ölçümü: 667'de küçük hedef kalmadı); bina etiketleri en az 11 px; DENEME rozeti SAVAŞ üstüne taşındı | Üst çubuk sırası (konum çipi, posta/zil/ayar) referanstan farklı: ortak HUD yapısı; sandık düğmesi sütunu; gece tonu oyun saatine bağlı | 84 | kapandı (not: Elentha'da SAVAŞ düğmesi bir ölçümde 130×40 çıktı, nabız animasyonu olabilir; doğrulanmadı) |
| Yemin Pazarı HUD | Aynı HUD düzeltmeleri; 667'de iki halkta görüldü | Etiket kümelenmesi (konumlar sahne verisinde) | 86 | kapandı |
| Klan Obası HUD | Aynı HUD kuralları geçerli | ÇEKİLMEDİ/DOĞRULANMADI (klan kurma akışı gerekir); "Hisar" etiketi–saat çipi çakışmasına dokunulmadı | ? (84–87 ilk tur) | Hisar çakışması AÇIK |

## 2. Değişen dosyalar
- `oyun-son/css/b3-g5.css` (tamamı)
- `oyun-son/js/ui-town.js` (Maden ilerleme çubuğuna `<em class="mn-say">` sayı etiketi)
- `oyun-son/js/ui-dunya.js` (harita pinlerine `<text class="mlab">` bölge adı; özet cümlesinin ikinci yarısı `<span class="dm-uz">`)
İkisi de `.mjs` kopyasıyla `node --check` geçti. Commit/push yok.

## 3. Ortak dosya istekleri
- `js/ic-mekan.js` `MEKAN.maden.alt: 52` → ~60: panel yüksekliği satır içi `!important` ile yazıldığı için CSS'ten değiştirilemiyor; takas satırlarının da görünmesi için.
- `js/ui-diyalog.js`: `.dlg` köküne `data-kim` eklenmesi (şimdi Yashka'yı `img[alt*="Yashka"]` ile seçiyorum; EN adında da "Yashka" geçtiği sürece çalışır).
- `css/b3-fable.css`: HUD gizleme kuralı genel `#modal` kutularını kapsamıyor; kendi modallarım için b3-g5'e ekledim (`.blkw, .onl, .wx`, Yashka). Yashka'da `#hud::before` üst bandı da gizlendi.
- Klan Obası "Hisar" etiketi: konum `js/hub2d-data.js` (otomatik) verisinde.

## 4. Çekim durumu notları
- Ahır/Han `#p28bina` katmanıdır; `cek.js` yalnız `#win`/`#modal` kapatır → sonraki ekrandan önce `{act:'binaKapat'}` gerekir (yoksa Han, sonraki çekimlerin üstünde kalır).
- Balık `ACT.balik` → `#modal .box.blkw`; Çevrimiçi `onlineOpen`; Takvim `calendar {tab:'n7'}`; Harita `diyarMap`; Diyarın Hâli `worldInfo`; Yashka `yashka`; Pazar `goCarsi` (6 sn bekle, sonra modal/pencere kapat).
- Sahne tonu sunucu saatine bağlı (gece çekimi karanlık çıkar).

## 5. Grafik bağımlı kalanlar
- Mevcut varlıkla çözülen: düz düğme/kartlar → `--v13-buton-*`, `--v13-ic-kart`, `--v13-liste-satiri`; halk arması → `--amb-sancak/ocak`; çipler → `--k-pill`; Kragmir hanındaki insan portresi → gizlendi (sahnedeki ork hancı yeterli); Diyarın Hâli soluk simgeleri → mevcut SVG'ler büyütülüp renklendirildi; harita adları → SVG metin.
- Yeni grafik isteyen: Ahır sahnesinde binek; Han'da büyük hancı ve boyalı içecek görselleri; Balık gece gölü, olta/şamandıra; Maden mağara kompozisyonu; Kader çarkı görseli; kademeli sandıklar ve sancak biçimli kartlar; Takvim boyalı ödül hücreleri ve 7. gün çerçevesi; parşömen harita; taht odası ışığı; Diyarın Hâli büyük güneş/hava görseli; Yashka yeşil ten; dock baklava plakaları.
