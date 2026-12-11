# V16 REV02 — parça başına entegrasyon kararı (Aşama II)

Kaynak: `KORANT_V16_REV02_GEMINI_NIHAI_GRAFIK_TESLIM` (ZIP SHA-256 `afa2593…` doğrulandı; içteki SHA256SUMS tam).
48 WebP `oyun-son/_tasarim/p35-v16/kit/` altında teslimle bayt aynı durur (yayın dışı); `tools/p35/v16_paketle.mjs`
her dosyanın SHA-256'sını teslim manifestiyle denetler ve yalnız KABUL edilenleri iki ikili pakete koyar
(`img/p35/v16-ortak.bin` 25 parça, `img/p35/v16-kit.bin` 9 parça; toplam 2.079.748 bayt). PNG kaynakları, önizleme
paftaları ve CSV'ler yayına girmez. Yayın dosyası: 508/511.

Bütün kurallar `css/p35-v16.css` içinde `html.v16…` önekiyle yazılıdır; paket inmezse ya da `dd_v16='0'` / `?v16=0`
ise eski görünüş aynen kalır. V13/V14/V15 parçaları, onaylı 2737/2739 HUD, açılış kompozisyonu ve müziği, Diyar Haritası
resmi, Vahran Destanı V2 ve Yashka'ya dokunulmadı.

Bu belge geliştirici kaydıdır; bağımsız B3/P8 kabulü değildir (`independent_acceptance=false`, `p8_ready=false`).

## KABUL (34 parça)

| V16 | Parça | Nerede | Gerekçe |
|---|---|---|---|
| 01 / 02 | Elentha çift başlı kartal · Kragmir alevli göz arması | Karakter Oluşturma taraf kartları | Eski güneş/yıldız motifi yerine resmî halk kimliği |
| 03 / 04 | Elentha lacivert · Kragmir alevli göz sancağı | Han duvar sancağı | Eski: armasız V15 sancak + CSS bindirme (Elentha'da arma görünmüyordu) |
| 05 / 06 | Karakter kaidesi (iki halk) | Karakter Oluşturma, Karakter Seçme | Eski kanatlı/kuş motifli zemin mühürü yerine halk kimlikli kaide |
| 07 / 08 | Menü Duyurular · Diyar Haritası simgesi | Menü Çekmecesi | Bu iki satır simgesizdi; öbür satırlarla aynı kit diline geldi |
| 12 / 13 | Uzmanlık yolu kartı · seçili çerçeve | Yetenek → Uzmanlık yolu kartları | Yol kartları düz kutuydu; seçili yol altın çerçeveyle ayrışıyor |
| 16 | Maden cevher yığını | Maden «Madenci takası» başlığı | Başlık simgesizdi |
| 17 | Maden kazma | Maden seviye satırı | Boş madalyon yerine işlev simgesi |
| 18 | Kristal Nöbeti başlık dekoru | Nöbet durum kutusu üstü | Kutuya odak veren küçük kristal tepelik; halk simgesi içermez |
| 19 / 20 | Mavi · Yeşil sandık | Nöbet ödül sütun başlıkları | Eski küçük elmas işareti yerine ödül kademesini anlatan sandık |
| 21 / 22 / 23 | VS halk paneli (iki halk) · düşman paneli | Savaş Öncesi VS portre kartları | İki tarafı tek bakışta ayıran halk/düşman çerçevesi |
| 24 | VS ganimet barı | Savaş Öncesi «Olası Ganimet» şeridi | Şeridi alt satırdan ayırır |
| 25 | Yetenek düğümü seçili halkası | Yetenek Ağacı seçili düğüm | Seçim vurgusu zayıftı |
| 26 | Harita pusulası | Diyar Haritası sol alt köşe | Referanstaki pusula; harita resmi değişmedi |
| 33 | Posta mühürlü zarf | Posta ileti satırı | Satır simgesi |
| 34 | Pazar fiyat plakası | Oyuncu Pazarı seçili eşya fiyatı | Fiyatı satın al düğmesinden ayırır |
| 35 | Unvan madalyası | Profil unvan satırı | Satır simgesizdi |
| 37 | Otağ oy mührü | Kral Otağı seçim başlığı | Başlık simgesi |
| 40 | Takvim «bugün» hücresi | Takvim Yedi Gün etkin gün | Etkin günü ayırır |
| 43 | Zar | Karakter Oluşturma rastgele ad düğmesi | Net simge; dokunma alanı değişmedi |
| 44 | Çark ücretsiz rozeti | Kader Çarkı günlük hak kutusu | Günlük ücretsiz hakkı işaretler |
| 45 | Koleksiyon ödül sandığı | Koleksiyon ödülleri şeridi | Şerit simgesizdi |
| 46 | Günlük toplu ödül sandığı | Günlük Görevler ilerleme çubuğu | Eski çizgisel SVG sandık yerine boyalı sandık |
| 47 | Hızlı Av jetonu | Günlük toplu ödül «+1 Hızlı Av Tokeni» | Ödül çipi simgesizdi |
| 48 / 49 | Keşif · Etkinlik bildirim simgesi | Bildirimler (keşif, takvim türleri) | Tür simgesi; paket inmezse eski SVG kalır |
| 50 | Zafer Anıtı tarafsız rozeti | Zafer Anıtı «Son Galip» | Eski güneş motifli sancak yerine tarafsız arma |

## RET (14 parça) ve teslimde olup alınmayanlar

| V16 | Parça | Gerekçe |
|---|---|---|
| 09 | Ahşap/parşömen panel | Han ve Tüccar pencereleri onaylı halk çerçevesini (V13/V15) kullanıyor; Posta kâğıdı zaten parşömen. Üçüncü bir pencere dili tutarlılığı bozar |
| 10 | Koyu demir savaş paneli | Kristal Nöbeti durum kutusunda denendi: kutunun iç boşluğunu daralttı, yazı kenara yapıştı; geri alındı |
| 11 | Koleksiyon kart çerçevesi | Dikey 320×420 çerçeve; oyundaki kategori kartı yatay 365×82. Uyarlamak kartları yeniden kurmayı gerektirir, görsel kazanç yok |
| 14 / 15 | Maden vagonu · kristal kümesi | Mevcut maden sahnelerinde vagon ve kristaller zaten boyalı; ikinci vagon/küme çift görünür. Mavi kristal Kragmir'e uygulanmaz |
| 27–30 | Harita pinleri (şehir, maden, zindan, boss) | Diyar Haritası'ndaki dört pin savaş bölgesidir ve rengi hâkim halkı gösterir; tür pinleri bu anlamı siler |
| 31 | Harita seçim halkası | Oyuncunun bölgesi zaten altın elipsle işaretli |
| 32 | Harita bilgi kartı | Bölge kartları hâkimiyet rengini çerçevede taşıyor |
| 36 | Kragmir boş taht salonu | Sahnedeki kral hikâye kralıdır (Volgar), Başbuğ ise oyuncu unvanı; «Taht boş» Başbuğ seçimini anlatır. Kralı sahneden kaldırmak onaylı karakteri siler; Elentha eşi de yok |
| 38 | Görev satır kartı | Günlük görev kartları iki sütunlu ve durum renkli (hazır/alındı); tek tip satır kartı bu ayrımı kaldırır |
| 39 | «Tamamlandı» işareti | Mevcut V15 onay işaretleriyle aynı işlev; ikinci bir işaret dili açmamak için |
| 41 | Açılış arka planı | Görev kararı: kullanılmaz; özgün açılış kompozisyonu korunur |
| 42 | Maden sahnesi arka planı | İsteğe bağlı Elentha adayı; mevcut iki sahne korunur |

## Bu turda bulunan ve düzeltilen oyun hatası

Savaş öncesi ekranı, Hızlı Av hedefi olmayan oyuncuda (ör. yeni karakter) durmadan kendini yeniliyordu: sunucu `stage:null`,
istemci `undefined` veriyor, katı karşılaştırma her çizimde zorla `quick.info` + yeniden çizim başlatıyordu. İşlemci kilitleniyor,
bellek büyüyordu. `js/ui-kesif.js` içinde boş değerler eşitlendi ve uyumsuzlukta en sık 2,5 sn'de bir sorulur (commit `8896215`).
Kural/denge değişmedi; `test/birim/kesif_hizliav.mjs` 158 denetim geçti.

## 11 px yazı / 44 px dokunma / taşma düzeltmeleri (Aşama II, V16 sonrası)

Kaynak: `tools/p35/b3_cek.js` DOM denetimi (iki halk, 880×406 ve 667×375, 55 ekran).

| Bulgu | Önce | Düzeltme |
|---|---|---|
| Ana ekran bina etiketleri (`.s2n`, `.s2lk`) | 880'de 9,96–10,83 px; 667'de 7,9–10,4 px | `css/v51-hud11.css`: `max(11px, …)` tabanı |
| PVE Bölgeler `.sf-tur`, kademe `b`/`small` | 9,5 / 10,5 / 10 px | 11 px |
| Zindan/VS `.gnm-bas` (dar) | 10,5 px | 11 px |
| Pazar `.rar`, Baskın ödül satırı, Örs `small` | 10 px | 11 px |
| Kristal Nöbeti `small`, `p`, düğme | 10–10,5 px | 11 px |
| Yetenek ağacı `em`, kilit satırı (dar) | 10,5 px | 11 px (`css/b3-g4.css`) |
| Menü alt düğmeleri (Ayarlar, Tam Ekran, Karakter Değiştir) | 880'de 5 px, 667'de 22 px ekran dışına taşıyordu | ızgara kutu içinde kayar, alt düğmeler hep görünür |
| Kristal Nöbeti sürerken | V16 başlık süsü "NÖBET SÜRÜYOR" yazısını örtüyordu; orta sütun sayfayı 17 px aşıyordu; dar ekranda sandık başlıkları kırpılıyordu | süs yalnız beklemede; sayaç 28 px; dar ekranda sandık simgesi yok |
| İksirci `ik-git` 116×22 | denetim öğenin kendisini ölçer | dokunma alanı zaten `::after` ile 44 px+ (değişmedi) |

`independent_acceptance=false`, `p8_ready=false`.

### Ek düzeltmeler (referans karşılaştırma turu, 55 ekran × iki halk)

| Ekran | Kusur | Düzeltme |
|---|---|---|
| Büyük Örs · Güçlendir | Orta panel içeriği 226×271 px, panel 204×253 px: malzeme adları ve Onayla/İptal/Önizleme kırpılıyordu | sütunlar, aralıklar ve düğme genişlikleri panele göre; 880 ve 667'de tam görünür |
| Büyük Örs · Su Ver / Taş Üret / Bakım | Ortalanmış başlık kaynak sayaçlarını örtüyordu | başlık solda, sayaçlar sağda iki satır (Güçlendir sekmesiyle aynı) |
| Premium | Uzayan fayda listesi AL/YAKINDA düğmesinin altına giriyordu | liste kendi satırında kalır ve kayar |
| Menü | Yarım görünen son satır | kaydırma soldurması |
| Kristal Nöbeti · boss anı | 10,5 px şerit | 11 px |
| Yeni katmanlar (`b3-*.css`, `v51-kesif.css`) | 43 yazı bildirimi 9–10,5 px | 11 px |

Son tam çekim (paketli sürüm, iki halk, 880×406 + 667×375, 55 ekran): JS hatası 0, 11 px altı yazı 0, taşma 0, kırık resim 0.
Çekim dışı durumlar (333 ek durum) bu turda tek tek görülmedi; 90/100 puanlaması bağımsız P8 işidir.

### İngilizce, büyük ekran ve HUD benzerlik ölçümü

- İngilizce çekim (Elentha, 880×406 + 667×375, 55 ekran): JS hatası 0, 11 px altı yazı 0, taşma 0.
- Büyük ekran (Kragmir, 1180×820 + 1440×900, 55 ekran): JS hatası 0. Düzeltilen eski kusur: Kristal Nöbeti ve Taş Yemini pencereleri
  1440×900'de ekrandan taşıyordu (kapatma düğmesi ekran dışında; Aşama II öncesi `0b6a045`'te de vardı) → `css/b3-g2.css` ölçüler pencere ölçeğine bölündü.
  1180 ve 1440 genişlikte "Kader Çarkı" bina etiketi sağ kenardan taşıyordu → `js/ui-hub.js` etiket ekran içine kıstırılır (16:9 ve daha geniş telefonda konum değişmez; HUD ölçümü aynı).
- Regresyon takımı (`bash test/calistir.sh tarayici`, `e42017b`): tümü geçti (`../suite_e42017b_ozet.txt`).
- HUD benzerliği (`tools/hud11/tur.sh`, paketli sürüm, 667×375 @2x; ham: `hud_olcum/`): bina etiketleri 11 px'e çıktıktan sonra
  Elentha tam 93,20 · orta sahne+etiket 92,93 · sohbet 91,01 · alt menü 90,59 · kaynaklar 96,21 · sol ray 96,55 · Savaş 94,78;
  Kragmir tam 93,12 · 92,66 · 90,42 · 90,65 · 97,05 · 93,89 · 93,45.
  Oyuncu kartı oyun portresiyle 85,44 / 87,65 (portre dinamik veri; önceki kayıttaki bilinen sınır, değişmedi).
