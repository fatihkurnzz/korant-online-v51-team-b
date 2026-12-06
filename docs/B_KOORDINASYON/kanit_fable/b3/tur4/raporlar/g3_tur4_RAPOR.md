# B3 Tur 4: Grup 3 raporu (06.12)

Son çekimler: `/tmp/claude-0/s/353143847047/scratchpad/b3/g3/t4/f2/`. Montajlar `M_<ekran>.jpg` (sol üst sancak 880, sağ üst ocak 880, sol alt sancak 667, sağ alt ocak 667). OLCE sonuçları `*_olcum.json` ve `taze/*_olcum_taze.json`.

Çekim aracı (`t4/cek4.js`, `t4/k.sh`) kabul akışını taklit ediyor:
- Ekran 880×406'da açılıyor ve çekiliyor.
- Aynı sayfa 667×375'e yeniden boyutlanıyor, 1800 ms beklenip yeniden çekiliyor.
- Dokunmatik bağlam yok, dpr 1.
- `TAZE=1` ile ayrıca 667'de sıfırdan, dokunmatik bağlamla yükleme yapılıyor.

Puanlar benim tahminimdir ve temkinli yazdım. Commit yok, paketleme yok.

**OLCE (44×44):** f2'de 11 ekran × iki halk için iki akış ölçüldü: yeniden boyutlama akışında 880 ve 667, taze yüklemede 667. Liste dördünde de **BOŞ**.

**Paket farkının kökü (Sohbet):** Sorun seçici özgüllüğünden ya da yükleme sırasından kaynaklanmıyor; içeriğe bağlı. Kabul aracı 880'de açıp 667'ye küçültüyor.
- Liste 880'de sona kaydırılmış duruyordu. Satır yüksekliği tam katlı olmadığı için en üst mesaj duyuru şeridinin altında yarım kalıyordu.
- 667'ye küçülünce `scrollTop` korunuyor, alt satır da kesik kalıyordu.
- Yarım satırdaki avatar, ad ve "⋯" öğelerinin görünür isabet alanı 36–41 px'e düşüyordu. Kaynakta taze 667 ölçümü bu durumu göstermiyordu.
- Çözüm `ui-social.js` içinde `fitRows()`:
  - Liste yüksekliği sondan geriye doğru tam satıra yuvarlanıyor; artan pay listenin üstüne boşluk olarak veriliyor.
  - Her boyama ve pencere boyutu değişiminde (`resize` → rAF) liste yeniden hesaplanıyor.
  - Sonda duran liste sonda kalıyor.
- Sonuç: iki akışta ve her ölçüde en üst ve en alt satır tam, OLCE boş.

## 1. Ekran × halk

### Meydan Dövüş (E 76 / K 81 → tahmin E 82, K 84)
- **Zorunlu ret kapandı.** Meydan sekme sütunu genişledi: 880'de 180 px, 667'de 156 px.
  - 667'de en uzun etiket "Meydan Marketi"nin sağında 17 px pay var. Ölçüm: span 95/95, düğmenin sağ kenarı 187, yazının sağı 170.
  - "Savunma dizilişi" tam okunuyor. Kısaltma yok.
- **"Rakipleri yenile" ilk görünümde.** Düğme pencere başlık şeridinin boş sol yarısına alındı (çerçeveye göre konumlu, 44 px yükseklik, sayfa kaydırmasından bağımsız).
  - Ücretsiz durumda "Rakipleri yenile", bekleme süresindeyken "Yenile 🪙100" yazıyor.
  - Ücretsiz durumun genişliği 667'de ölçüldü: 77–221 px, başlık plakası 236 px'te başlıyor.
  - Sayaç ("Ücretsiz: m:ss") ve "Rakipler · yalnız karşı ırk" yazısı eski yerinde, kaydırınca görünüyor.
- Portre çerçevesine derinlik eklendi: halk tonlu çift kenar ve iç gölge.
- **Açık:**
  - "Kendi Sıran": oyunda Meydan puanına göre oyuncu sırası veren bir veri yok (`rank.top` seviye/güç sıralaması). Kurulmadı.
  - Kragmir rakip portrelerinin yeşil olmaması ve aynı portrenin tekrarı grafik konusu; yalnız raporlanıyor.
  - Pencere tam ekran, kenarda sahne yok.

### Meydan Marketi (E/K 82 → tahmin 85)
- **Zorunlu ret kapandı:** sekme sütunu (yukarıdaki kural).
- **Açık:**
  - 667'de "USTA İŞİ BİLEĞİ / TAŞI" iki satıra sarılıyor; kesik değil.
  - Bilgi satırı iki satır.
  - İkinci ürün sırası ortak kaydırma ipucunun altında.
  - Ürün ikonları grafik konusu.

### Meydan Şan Dükkânı (E/K 71 → tahmin 79–81)
- **Zorunlu ret kapandı:** sekme sütunu.
- Üç simge, mevcut altın madalyon halkasının (`--v13-portre-madalyon-cerceve`) içinde ve daire kırpımlı: 880'de 88 px, 667'de 62 px.
- Yükselt düğmesi:
  - 880'de tek satır ve kenar payı var.
  - 667'de bilinçli iki satır: "YÜKSELT" / "★ 100 ŞAN". Önceki üç satır ve kenara yapışma bitti.
- Elmas pulları ve "Sv." satırı yeniden ölçeklendi.
- **Açık:**
  - Madalyon iç ikonları hâlâ düz (grafik).
  - Pencere tam ekran, sahne yok. Bu iki eksik puanı en çok düşüren kalemler.

### Meydan Sezonu (E/K 81 → tahmin 85–86)
- Sezon kartı ("SEZON 12 / tarih · bitişine Ng Nsa") sol sekme sütununun boş altına taşındı ve vurgulandı.
- Lig arması mevcut kanatlı rütbe çerçevesinin (`--v13-meydan-rutbe-cerceve`) içinde.
- Ödül plakaları büyüdü: 880'de 104 px, 667'de 84 px. Dikeyde ortalandı.
- Geri düğmesinin yanındaki küçük sancak (`.wemb`, süs görseli) yalnız bu pencerede gizlendi. Ortak tepe arması zaten var.
- **Açık:**
  - "Galibiyet: N · Seri: N" kurulamadı: seri verisi oyunda yok. Galibiyet/yenilgi aynı cümlede kalıyor (cümle bölünmedi).
  - Lig kartının alt metni 667'de 4 satır.

### Sıralama (E/K 85 → tahmin 86–87)
- Sağdaki "Sv. · Eşya Sv. · Puan" yazısı 13 px ve açık ton; puan vurgulu.
- 667'de sekme sütunu 150 px; "Irk Üstünlüğü" artık üç satıra kırılmıyor.
- **Açık:** yüz portreleri grafik konusu.

### Klan (E 84 / K 86 → tahmin E 86, K 87)
- Kilitli karargâh tesisleri önizlemesi kuruldu (gerçek veri `HQ_FAC`: Talim Meydanı, Demirhane, Ambar, Gözcü Kulesi, Sancak Salonu).
  - Mevcut P25-c tesis görselleri kullanıldı; her kutuda kilit rozeti var, `title` alanında tesis açıklaması.
- "Klan kur" satırı tek sıraya alındı: başlık | ad girişi (44 px) | Kur.
- İlk klan satırı 880'de ve 667'de tam görünüyor: 667'de 274–338, sayfa alt sınırı 345.
- **Açık:** Elentha 880'de başlık yanındaki "0" sayaç rozeti duruyor.

### Kral Otağı (E/K 84 → tahmin 86–87)
- "N oy" rozeti aday satırının 1. satırına alındı; artık alt kenara binmiyor.
- Oy çubuğu satır altında ince çizgi oldu.
- Satır 46 px, düğme 44 px ve kenardan 6 px ayrık.
- Aday adları düz serif yazıyla; small-caps karışıklığı yok.
- **Söz satırındaki "…" kesmesi kaldırıldı.** Önceki turun `text-overflow: ellipsis` kuralı vardı; söz artık tam genişlikte.
- "Başbuğ seçilmiş" durumunda üç aday 880'de ve 667'de tam görünüyor; boşluklar ve kart yazısı sıkılaştırıldı.
- 667'de NPC balonu pencerenin altında kalıp kesiliyordu. Balon sağ sahne şeridine alındı ve sarıyor.
- **Açık:**
  - 667'de sol sekme alt yazıları iki satır.
  - Salon ışığı ve portreler grafik konusu.

### Arkadaşlar (E 89 / K 87 → tahmin 89–90)
- Boş durum başlığı 18 px Cinzel, halk renginde (667'de 15,5 px). Gövde metni açık tonda.
- Kragmir boş kartı kızıl-demir tonunda.
- **Açık:** süslü kartuş grafik konusu.

### Sohbet (E/K 85 → tahmin 87)
- **Zorunlu ret kapandı.** Kök neden ve çözüm yukarıda.
- En üst mesaj artık duyuru şeridinin altında yarım kalmıyor.
- **Açık:**
  - Çevrimiçi sütunu yok. Sahte liste üretilmedi.
  - İfade düğmesi sistem emojisi.

### Posta (E/K 87 → tahmin 88–89)
- Liste kartındaki eski `line-clamp` kaldırıldı; başlık kesilmeden sarılıyor.
- Sağ iç pay sayesinde köşe süsüyle çakışma yok.
- Liste simgesi mevcut mühürlü zarf (`--p25a-zarf`).
- Mektup zemini mevcut parşömen sayfası (`--v13-parsomen-sayfa`).
- "Ekleri al" çerçeve kenarından ayrık.
- 667'de sekme sütunu 150 px; "Oyuncu, klan, ulus" artık üç satıra kırılmıyor.
- **Açık:** konu JS'te 53 karakterde "…" ile kırpılıyor. Dosya G1'de; aşağıda ortak dosya isteği olarak yazdım.

### Profil (E 82 / K 84 → tahmin 85–86)
- 13 ekipman yuvası ortalı tuğla düzeninde (7 + 6, alt sıra ortada).
- Yuvalar oymalı yuva çerçevesinde (`--v13-oyma-yuva-slot`).
- Boş yuva silüeti okunur tonda (`.pq-eq .ico.empty` svg/img: opaklık .48, sepya).
- Alt sayaç kutularında etiket iki satıra kırılsa da değerler aynı hizada.
- **Açık:** referans başka oyuncunun kartını gösteriyor (bilinçli fark); portre grafik konusu.

## 2. Değiştirilen dosyalar ve kilitler
**Dosyalar:**
- `oyun-son/css/b3-g3.css`: yalnız sona eklendi, "B3 TUR 4 (G3)" bölümü, ~160 satır.
- `oyun-son/js/ui-social.js`: `fitRows()` eklendi, `paint()` içinden ve `resize` olayından çağrılıyor.
- `oyun-son/js/ui-meydan.js`: yenile düğmesine `mz-ref` sınıfı.
- `oyun-son/js/ui-klan.js`: `loadLobby` içinde `p25cLoad()` ve lobi satırı `kl-tpre`.

Üç JS dosyası da `.mjs` kopyasıyla `node --check` geçti. Çekimlerde JS hatası yok.

**Kilitler (`kilit4`, g3):** `ui-social.js`, `ui-meydan.js`, `ui-klan.js`.

## 3. Ortak dosya istekleri
- **`js/ui-town.js:352` (G1'in kilidi):** Posta listesinde konu 53 karakterde "…" ile kırpılıyor (667 kuralına aykırı).
  - Önerilen değişiklik: `subj = m => { const t = m.from ? String(m.text || '') : String(trText(m.text || '')); return t; }`
  - CSS tarafı (b3-g3) tam metni sarmaya hazır.
- **`js/ic-mekan.js`:** Otağ/Klan NPC balonu dar ekranda pencerenin altında kalıyor. Grup CSS'iyle sağ şeride aldım. Kalıcı çözüm: balon konumu çerçeve genişliğine göre hesaplanmalı.

## 4. Yeni/değişen görünür TR dizgiler
Yeni dizgi yok. Tesis adları ve açıklamaları `shared/clan.js` `HQ_FAC` içindeki mevcut dizgilerden geliyor.

## 5. Doğru çekim durumu
- Kabul akışında (880'de açıp 667'ye küçültme) Sohbet artık 667'ye geçişte tam satıra yeniden oturuyor; ek bekleme gerekmiyor.
- Otağ'da iki durum var: "Taht boş" ve "Başbuğ seçilmiş". Hafta durumuna göre değişiyor; ikisinde de üç aday tam görünüyor (f2'de "Başbuğ seçilmiş" durumu var).
- Meydan yenile düğmesinin yazısı rakip listesi tazeliğine bağlı ("Rakipleri yenile" ya da "Yenile 100").
- Diğer ekran açma eylemleri tur 3 ile aynı: `t4/liste.js`.

## 6. V15 grafik ihtiyacı
Kragmir rakip portrelerinde yeşil ork yok ve aynı sınıf portresi tekrarlanıyor. Bunun için halk × sınıf × cinsiyet bel üstü kart portreleri gerekiyor (~320×240). Öncelik: Meydan Dövüş için yüksek.

Diğer kalemler tur 3 listesiyle aynı:
- Şan madalyon iç ikonları (128²)
- Lig armaları
- Market ürün ikonları
- İfade düğmesi
- Sınıf yüz portreleri
- Taht salonu

**Mevcut varlıkla çözülenler (bu tur):**
- `--v13-portre-madalyon-cerceve`: Şan simge halkaları
- `--v13-meydan-rutbe-cerceve`: lig arması
- `--v13-oyma-yuva-slot`: Profil yuvaları
- `--v13-parsomen-sayfa`: Posta mektubu (A08)
- `--p25a-zarf`: Posta liste simgesi (A08)
- `--p25c-f_*` / `ic_sancak`: Klan tesis önizlemesi

## 7. Kapatılan zorunlu retler
Kanıt kökü `/tmp/claude-0/s/353143847047/scratchpad/b3/g3/t4/f2/`. Her montaj dört kombinasyonu içeriyor; taze 667 ölçümü `taze/` altında.

- **Meydan Dövüş E/K — "667'de sol sekme metinleri kırpılıyor ('Meydan Market', 'Savunma dizilişi')":**
  - Kanıt: `M_MeydanD.jpg`, `sancak_667x375_MeydanD.png`, `ocak_667x375_MeydanD.png`.
- **Meydan Marketi E/K — "'Meydan Marketi' sekme metni kesik":**
  - Kanıt: `M_MeydanM.jpg`, `*_667x375_MeydanM.png`.
- **Meydan Şan Divanı E/K — "sol sekme metinleri kesik":**
  - Kanıt: `M_MeydanS.jpg`, `*_667x375_MeydanS.png`.
- **Sohbet E/K — "667'de dokunma hedefleri 44px altı (ad 81×36, ⋯ 52×40, avatar 54×41)":**
  - Kanıt: `M_Sohbet.jpg`.
  - OLCE: `sancak_olcum.json`, `ocak_olcum.json` (yeniden boyutlama akışı) ve `taze/*_olcum_taze.json` boş.
