# B3 Tur 4 — Grup 2 raporu (06.12)

Kapsam: Savaş Öncesi VS, Savaş İçi Minimum HUD, Savaş Sonucu Zafer, PVE Bölgeler, PVE Zindanlar, PVE Dünya Baskını, Kristal Nöbeti, Taş Yemini (iki halk).
Yalnız `oyun-son/css/b3-g2.css` değişti (sonda "DÖRDÜNCÜ TUR (G2)" bölümü); JS'e dokunulmadı, kilit alınmadı. combat.js / world.js / savas-birim2d.js / savas-kamera.js / fx.js'e yazılmadı.
Kanıt kökü: `/tmp/claude-0/s/353143847047/scratchpad/b3/g2/t4/` — başlangıç `c0/`, son çekim `son/` (12 durum × 4 kombinasyon), 4'lü montajlar `son_<Ekran>.jpg` (sol üst Elentha 880, sağ üst Elentha 667, sol alt Kragmir 880, sağ alt Kragmir 667). Zafer son ayarı `zc/`, Bölgeler kaydırılmış hâli `bz/`, Baskın son ayarı `bk/`.

## 1. Ekran × halk
| Ekran | Yapılan | Açık yerleşim kusurları (neden) | Tahmin E / K | Ret | OLCE (4 komb.) |
|---|---|---|---|---|---|
| Savaş Öncesi VS | 667'de kart alt dolgusu 17 px (kartın 16 px çerçevesi Saldırı satırını örtüyordu); satırlar 20 px | Olası Ganimet şeridi (veri yok, B2); dalga metni 667'de 3 satır (11 px, kesilmiyor); büyük portre (grafik) | 81 / 77 | kapandı | boş |
| Savaş İçi HUD | Duyuru bandı (yetenek/dalga/Açılış turu) üstten (%10,5) sahne ortasına %44 — dalga sayacı + çapraz kılıç düğmesi ve can çubuklarıyla çakışmıyor; açılış kartı ekrandayken bant %58'e iner (kartla çakışmaz); açılış kartı uzun adı 667'de sağda kesiliyordu → sarabilir, 22 px; sağ alt etiketlere koyu kontur | Birim ölçeği/kompozisyon, dalga arası hedef paneli (combat.js, yasak); Kragmir portre/ikon (grafik) | 82 / 78 | kapandı | boş |
| Zafer | EŞYA kartı eşya varken genişler (880: 240, 667: 226 px), ad satırları kart iç alanında, uzun ad (Meşin Savaşçı Gövdelik) tek satır, çok eşyada satırlar alt alta tam | Büyük eşya karosu (grafik), Kragmir amblemi (grafik) | 88 / 89 | kapandı | boş |
| Bölgeler | 667: aşama ızgarası ilk görünümde 2 TAM satır (1–18); 19–25 ızgara içinde satır satır kaydırılır (snap) + her zaman görünen altın kaydırma çubuğu (iz + kaydırmayla inen tutamak, scroll-timeline); bölge kartı 44 px, aralık 3 px; bölge adı tek satır (Kızıl Bahar Meydanı 11 px, 75/75 ile sıkışmıyor) | Seçili bölge büyük sahne bandı / aşama yolu hiyerarşisi; kalkan rozet (grafik) | 81 / 81 | kapandı | boş |
| Zindanlar | Çip yazısı 12 px (667: 11,5) iç boşluklu; açıklama–çip arası 4 px; kaydırma oku ızgaranın sağındaki kendi oluğunda (kartlara binmez); çipler çerçevesiz koyu plaka (iç içe altın çerçeve azaldı); Kragmir çip/ok/sahne çizgisi demir-kızıl; haftalık düzen kazancı ("Zaferde deneyim %30 fazla") 880'de "…" ile kesiliyordu → iki satır | Seçili zindan büyük detay paneli + ganimet önizlemesi: zindan başına ganimet verisi yok (uydurma olur), kurulmadı | 84 / 83 | yok | boş |
| Dünya Baskını | 667: Saldır düğmesi alt soluk geçişin üstünde tam (Açık/Bugün çipleri düğmenin solunda iki satır, dikey ortalı); alt not satırı iki ölçüde ilk görünümün dışında başlıyor (yarım satır yok) | Sol sütun orta boşluk (kural kartı altta); büyük boss/ödül kutuları (grafik) | 86 / 86 | yok | boş |
| Kristal Nöbeti | değişiklik yok (86) | Afiş yüksekliği; ödül simgeleri | 86 / 86 | yok | boş |
| Taş Yemini | Başlık plakası 9 px aşağı (derli çerçevede üst kenara binmiyor); "Üstün Irk" özeti plakanın sağında başlar (Kragmir 880'de plakanın altında kalıp "tün Irk" diye kesiliyordu), 12,5 px açık ton; sol üstteki işlevsiz pencere simgesi kaldırıldı; şampiyon çizimi soluk sepya (grayscale .75 + sepia .55) yerine renkli taş heykel tonu | Kaide/niş (grafik) | 85 / 86 | yok | boş |

Not: OLCE: (a) tek oturumlu son çekimde 4 kombinasyon boş (`t4/son/*_olcum.json`); (b) paket dersi gereği her ekran ayrı sayfa yüklemesiyle doğrudan girilerek 8 ekran × 4 kombinasyon = 32 ölçüm, hepsi boş (`t4/tek/<Ekran>/`). Dokunma için yeni kural yazılmadı; yalnız Bölgeler aşama hücreleri ve bölge kartları 44 px'e ayarlandı (ölçümde ihlal yok).
Nöbet, Baskın ve Zindan durumu saate bağlı (çekim 20:4x UTC Pazar: Nöbet "sürüyor", Baskın kapalı "Hafta sonu açılır", haftalık düzen "Kızgın Sürü").

## 2. Değiştirilen dosyalar + kilitler
- `oyun-son/css/b3-g2.css` — sona "DÖRDÜNCÜ TUR (G2)" bölümü (4-VS, 4-Savaş, 4-Zafer, 4-Bölgeler, 4-Baskın, 4-Zindanlar, 4-Taş Yemini, 4-Savaş HUD). Önceki kurallar silinmedi. (Çalışma sırasında bir betik hatası dosyanın bir bölümünü çoğalttı; HEAD + yeni bölüm olarak yeniden kuruldu, ilk 913 satır HEAD ile aynı.)
- Kilit: yok (JS değişmedi).

## 3. Ortak dosya istekleri
- `js/combat.js` (değişmedi, önceki istek sürüyor): birim ölçeği ~1,6× / düello kompozisyonu; dalga arasında sağ üst hedef panelinin son düşmanla kalması. Açılış kartı (`.bopen`, %34) uzun başlıkta düşman can çubuğuyla kısa süre (2,1 sn) üst üste biniyor; konumu CSS'le ayarlandı ama kalıcı çözüm kartın birimler yerleştikten sonra çizilmesi.
- `shared/zones.js` + zindan tanımları: VS "Olası Ganimet" ve Zindan "ganimet önizlemesi" için aşama/zindan başına olası ganimet listesi (veri yok; uydurma yasak).
- `js/ui-core.js`: Kapı pencere adı (ürün kararı, önceki turdan).

## 4. Yeni/değişen görünür TR dizgiler
- YOK (yalnız CSS).

## 5. Doğru çekim durumu
- Liste: `/tmp/claude-0/s/353143847047/scratchpad/b3/g2/t4/l_son.js` (tüm ekranlar + Zafer 3 ganimet türü + savaş açılışı + enjekte duyuru bandı), çalıştırma `t4/cek.sh <çıktı> <liste>`.
- Zafer eşya: `loot:[{t:'item',b:'a:rogue:0:helm',g:1},{t:'dust',n:7}]` (Deri Gölge Miğfer, hakemin gördüğü durum); çok eşya: `a:warrior:0:chest` (Meşin Savaşçı Gövdelik) + `a:rogue:0:helm` + toz.
- Savaş duyuru bandı: vsStart'tan ~1 sn sonra açılış kartı + "Açılış turu"; yetenek bandı doğal akışta 1,5 sn; sabit görmek için `#overlay`'e `div.banner.B` (small+b) eklenerek çekildi (`SavasBant`).
- Bölgeler kaydırılmış hâl: `document.querySelector('.stg.wide').scrollTop=999`.
- Doğrudan giriş ölçümü (her ekran ayrı sayfa yüklemesi): `t4/l_tek.js` (EKRAN=...), sonuçlar `t4/tek/<Ekran>/`.

## 6. V15 grafik ihtiyacı (değişmedi; tur 3 raporundaki liste geçerli)
- Ortak: —(arma/plaka/sahne ortak katmanda çözüldü).
- Savaş HUD: boyalı yetenek kartı simgeleri 64×64 + Kragmir yeşil tenli ork portresi 256×256; zemin seçim halkası 256×96 şeffaf. Yüksek.
- VS: bel üstü kahraman portreleri (~400×400, halk/sınıf/cinsiyet). Orta.
- Zafer: Kragmir zafer amblemi (demir kanat/kızıl göz, 512×256); büyük nadirlik çerçeveli eşya karosu 128×128. Orta.
- Bölgeler: kalkan/madalyon aşama rozeti 64×72 + boss madalyonu. Orta.
- Zindanlar: zindan başına geniş tanıtım görseli (800×360, 5 adet). Düşük.
- Baskın: 4:1 Karadun afişi, 96×96 baraj ödül kutuları. Düşük.
- Nöbet: 3,6:1 parlak kristal afişi, sandık simgeleri. Düşük.
- Taş Yemini: renkli şampiyon heykeli (512×768, halka göre) + kemerli niş/kaide. Orta.
- Mevcut varlıkla çözülen: — (bu tur yeni varlık kullanılmadı; şampiyon çizimi filtresi hafifletildi).

## 7. Kapatılan zorunlu retler (kanıt: `t4/son_<Ekran>.jpg` 4 kombinasyon; 667 tek görüntüler `t4/son/<halk>_667x375_<Ekran>.png`)
- VS "667'de kart Saldırı satırı alt kenarda kırpık" → `t4/son_VS.jpg` (Saldırı satırı kartın iç alanında, iki halk 667; 880 değişmedi). Ölçüm: satır alt kenarı kart iç alanında (kart 86–273, satır ≤256).
- Savaş HUD "667'de dalga geçiş bandı alt yazısı KÜÇÜK BANDİKUT çapraz-kılıç düğmesiyle çakışıp kesiliyor" → `t4/son_SavasBant.jpg` (bant %44, düğme/sayaç/can çubuklarından ayrı) + `t4/son_SavasAcilis.jpg` (açılış kartı tam ad, Açılış turu bandı onun altında, çakışma yok).
- Bölgeler "667'de aşama ızgarasının ikinci satırı yarım" → `t4/son_Bolge.jpg` (667'de iki tam satır + kaydırma çubuğu) + `t4/bz/ocak_667x375_Bolge2.png` (kaydırılınca 10–25 tam satırlar).
- Zafer Elentha "667'de EŞYA kartında Deri Gölge Miğfer satırı kart dışına taşıyor" → `t4/son_ZaferEsya.jpg` + `t4/zc/ocak_{880x406,667x375}_ZaferCok.png` (en uzun ad dahil tüm satırlar kart iç alanında).
