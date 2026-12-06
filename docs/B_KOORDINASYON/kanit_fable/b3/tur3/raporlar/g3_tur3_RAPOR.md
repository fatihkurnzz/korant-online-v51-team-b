# B3 Tur 3: Grup 3 raporu (Batu devam, 06.12)

Son çekimler: `/tmp/claude-0/s/353143847047/scratchpad/b3/g3/t3/f2/`. İki halk × 880×406 ve 667×375 çekildi. Montajlar `M_<ekran>.jpg`, OLCE sonuçları `*_olcum.json`.
Ara çekimler `c0` (başlangıç) ile `c1`–`c9` arasında.
Çekim listesi: `t3/liste.js`. Dört kombinasyonu sırayla çeken betik: `t3/cek.sh <dizin> [liste]`.
Puanlar benim tahminimdir, bağımsız puanlama yapılmadı. Commit yok, paketleme yok.

**OLCE (44×44):** Son çekimde (f2) grubun 11 ekranında, 4 kombinasyonun hepsinde liste BOŞ.
c0'da açık olan ihlaller kapandı:
- Sıralama: 4./5. satır yarım görünüyordu.
- Otağ: "Oy ver" 80×28 çıkıyordu.
- Sohbet: avatar, ad ve "⋯" ihlalleri vardı.
- Profil: dişli 36×44 çıkıyordu.

**Zorunlu ret:** Bildiğim kadarıyla 0. Tur 2'deki üç ret:
- **Meydan Sezonu:** "Şimşek Parçası" artık kesilmiyor, tarih satırı düğmeyle çakışmıyor. Önceki yarım tur 3 düzeltmesini doğruladım, üstüne yeniden düzen yaptım.
- **Meydan Dövüş:** Lig ilerleme metni iki ölçüde de tam ("0 G / 0 M / 0 B").
- **Klan Elentha (667):** NPC balonu artık tam görünüyor. Aşağıda ayrıntısı var.

## 1. Ekran × halk

### Meydan Dövüş (E/K)
- **Yapılan:**
  - Rakip kartında portre kart genişliğinde yarım boy kadraj: 880'de 92 px, 667'de 62 px; `object-position` yüz/üst gövdede. Referanstaki "büyük portre" odağı böyle sağlandı.
  - GÜÇ değeri portrenin alt koyu şeridinde. Altında kazanç satırı ve 44 px SAVAŞ düğmesi var.
  - Lig satırı kesilmiyor.
  - Savunma sekmesinin alt yazısı "Karakterin savunur" yerine "Savunma dizilişi" oldu.
  - 667'de sol sekmeler tek satır ad + alt yazı.
- **Açık:**
  - Pencere tam ekran, arkada sahne yok. `ui-core DERLI` konusu, yeniden istenmedi.
  - Düğme etiketi "Savaş" (referansta "Dövüş").
  - "Rakipleri yenile" kaydırınca görünüyor.
- **Tahmin:** 82–85. **Zorunlu ret:** yok.

### Meydan Marketi (E/K)
- **Yapılan:**
  - Bilgi satırı tam.
  - 667'de sekmeler sığıyor; Şan Dükkânı sekmesi artık çerçeveye değmiyor.
  - Kart başlığı 667'de 11 px.
- **Açık:**
  - Ürün simgeleri grafik konusu.
  - İkinci ürün sırası kaydırmayla görünüyor.
- **Tahmin:** 84–86. **Zorunlu ret:** yok.

### Meydan Şan Dükkânı (E/K)
- **Yapılan:**
  - Yükselt düğmesi halk birincil düğmesi.
  - Pullar büyük; Kragmir'de Savunma simgesi kızıl. Bunlar önceki turdan, doğrulandı.
  - 667'de iki satırlı düğme 56 px oldu, çerçeveye taşmıyor.
- **Açık:** Üç madalyon simgesi grafik konusu.
- **Tahmin:** 82–84. **Zorunlu ret:** yok.

### Meydan Sezonu (E/K)
- **Yapılan:**
  - Pencere HUD payı bırakmadan ortalandı ve yüksekliğe yayıldı.
  - Ödüller metin çipi olmaktan çıktı: kitin `--v13-odul-plakasi` plakası üstünde 32 px simgeli 4'lü kart oldu (mevcut varlık).
  - "Tüm ödüller" sağa yaslı.
  - Arma 72×80 (667'de 64×72), puan 32 px. Lig şeridi ilk görünümde.
- **Açık:**
  - Kabartma lig arması ve sandık görseli grafik konusu.
  - Oyunda 4 lig var (referansta 5).
- **Tahmin:** 82–85. **Zorunlu ret:** yok.

### Sıralama (E/K)
- **Yapılan:**
  - Pencere tam yükseklikte ve geniş.
  - Açıklama satırı 880'de süzgeçlerin yanında.
  - Liste kendi içinde kayıyor ve yalnız TAM satır gösteriyor: 880'de 5, 667'de 4 satır.
  - Portre 36 px, satır bilgisi 13 px (667'de 12 px).
  - HUD kalıntısı yok.
- **Açık:**
  - Sekmeler solda (kullanıcı kararı).
  - Yüz portreleri grafik konusu.
- **Tahmin:** 89–90. **Zorunlu ret:** yok.

### Klan (E/K)
- **Yapılan:**
  - **667 balonu:** Çerçeve satır içi `!important` stille 600 px. `.icm` boyut kabı da kendi yığın bağlamını kurduğu için `z-index` işe yaramıyor.
    - Bu yüzden dar ekranda `#win`'e saydam 110 px sağ kenarlık verdim. Çerçevenin kapsayıcısı daraldı; aynı formülle çerçeve 541 px oluyor.
    - `.icm` sahnesi kenarlığa uzatıldı. Balon sağdaki sahne şeridine tam sığıyor ve NPC görünüyor. İçerik hâlâ ilk görünüme sığıyor.
  - Elentha'da "Klan kur" simgesi mavi.
  - Klan adı girişi kitin `--v13-girdi-kutusu` çerçevesinde (sohbet girdisiyle aynı varlık). Kur düğmesi 44 px.
- **Açık:**
  - Başlıktaki "0" sayaç rozeti 880 Elentha'da hâlâ plakanın yanında (CSS taşıması tutmadı).
  - Klan amblemleri ve aydınlık karargâh sahnesi grafik konusu.
- **Tahmin:** E 84–86, K 86. **Zorunlu ret:** yok (balon artık kesik değil).

### Kral Otağı (E/K)
- **Yapılan:**
  - "TAHT BOŞ" altındaki "Taht boş ·" yinelemesi kaldırıldı.
  - Göz düğmesi sağ üstte, kapatmanın yanında.
  - Aday satırı 48 px ızgara: ad + Sv. / söz / oy çubuğu + "N oy" çipi. 880'deki ikinci satırın kırılması bitti.
  - Taht kartı ve başlık sıkıştırıldı; 667'de de üç aday tam görünüyor.
  - Söz girdisi kit girdi çerçevesinde.
- **Açık:**
  - Kral sahnesinin ışığı ve ölçeği grafik konusu.
  - Oy çipi satır alt kenarına çok yakın.
- **Tahmin:** E 86, K 88–89. **Zorunlu ret:** yok.

### Arkadaşlar (E/K)
- **Yapılan:**
  - Pencere ortalı ve tam yükseklikte; üst siyah şerit yok.
  - Boş durum kartı geniş (440 px), dikeyde ortalı, madalyon 84 px.
  - Sayaç satırı alt çizgili başlık şeridi.
  - Sekme alt yazısı 11 px.
  - 667'de "Engellenenler" kenara dayanmıyor.
- **Açık:**
  - "şu an çevrimiçi" küçük harf: `ui-odeme.js`'te; ortak istek olarak aşağıda.
  - Süslü kart çerçevesi grafik konusu.
- **Tahmin:** 87–88. **Zorunlu ret:** yok.

### Sohbet (E/K)
- **Yapılan:**
  - Pencere tam yükseklikte; daha fazla mesaj görünüyor.
  - Satır 48 px.
  - Avatarlar tek çerçeve sınıfında, 36 px.
  - Ad düğmesindeki eski −12 px isabet genişletmesi komşu satıra biniyordu; kaldırıldı (`.cn::after inset:0`, düğme zaten 44 px). "⋯" 44×44.
- **Açık:**
  - Sağda çevrimiçi sütunu yok. Yerel kipte sahte liste üretilmedi; P35 farkı yalnız raporlanıyor.
  - Ifade düğmesi sistem emojisi (grafik).
  - Ad renkleri gönderenin halk rengi. Bu doğru anlam olduğu için bırakıldı.
- **Tahmin:** 82–84. **Zorunlu ret:** yok.

### Posta (E/K)
- **Yapılan:**
  - Parşömenin tepesinde tür başlığı (ör. "SİSTEM POSTASI") ve "Gönderen: … · tarih" satırı var; tarih üst şeritten parşömene taşındı.
  - Ekler simgeli kart: 34 px simge + etiket, halk tonlu zemin. 667'de üçü tek sırada.
  - Parşömen ışıklı degrade ve çift kenar aldı.
  - Düğme yazısı Cinzel.
  - Pencere ortalı ve tam yükseklikte.
- **Açık:**
  - Yıpranmış parşömen dokusu ve mühürlü zarf simgesi grafik konusu.
  - Başlık sayacı "N/50 Mesaj" `ui-core` konusu (önceki istek).
- **Tahmin:** 84–86. **Zorunlu ret:** yok.

### Profil (E/K)
- **Yapılan:**
  - Başlığın iki yanında halk arması: mevcut `--amb-sancak` / `--amb-ocak` amblemi.
  - Güç / Meydan / Başarım tek sırada üç kit plakası (`--v13-liste-satiri`).
  - Ekipman 7'li iki sıra: 880'de 46 px, 667'de 36 px yuva.
  - Dişli kapatmadan ayrık, 44×44 temiz.
  - Fotoğraf düğmesi portrede küçük kalem rozeti; dokunma alanı 44 px kalıyor.
  - Klansızken klan satırında halk arması. Karakter düğmesi halk birincil düğmesi.
  - Rütbe satırı 12,5 px.
  - Kragmir köşe süsü klan kutusundan uzaklaştı (portre 116 px).
  - Kutu 667'de ekrana tam sığıyor.
- **Açık:**
  - Referans başka oyuncunun kartı (Arkadaş ekle / Mesaj / Engelle); bu kendi profil, bilinçli fark.
  - f2'de boş yuva silüetleri c6'ya göre daha koyu görünüyor. Başka bir grubun `.ico.empty` değişikliği olabilir; kontrol edilmeli.
- **Tahmin:** 85–87. **Zorunlu ret:** yok. Dev paneli `dd_dev='0'` ile kapalı.

### Klan_Obasi_HUD
Grup dosyamda var ama ekran listemde yok (HUD/ui-core). Dokunmadım.

## 2. Değiştirilen dosyalar ve kilitler
**Dosyalar:**
- `oyun-son/css/b3-g3.css`: yalnız sona ekleme. "ÜÇÜNCÜ TUR · devam" bölümü, ~180 satır.
- `oyun-son/js/ui-town.js`: Posta parşömen başlığı.
- `oyun-son/js/ui-dunya.js`: Taht boş yinelemesi.
- `oyun-son/js/ui-meydan.js`: Savunma sekmesi alt yazısı.

Üç JS dosyası da `.mjs` kopyasıyla `node --check` geçti. Çekimlerde JS hatası çıkmadı.

**Kilitler (g3):** `ui-town.js`, `ui-dunya.js`, `ui-meydan.js`.
Not: `ui-town.js` Örs ve Maden'i de çiziyor. G1 veya G5 orada değişiklik isterse bana ya da entegratöre iletsin.

## 3. Ortak dosya istekleri
- **`js/ui-odeme.js:287`:** `· şu an çevrimiçi:` → `· Şu an çevrimiçi:` (Arkadaşlar sayaç satırı büyük harfle başlasın; tur 2 tipografi bulgusu). Dosyayı ben kilitlemedim; başka ekranları da çiziyor.
- **`js/ic-mekan.js`:**
  - Çerçeve genişliği satır içi `!important` stilde ve `.icm` `container-type:size` ile ayrı yığın bağlamında. Bu yüzden balonlar CSS'le çerçevenin üstüne alınamıyor.
  - Klan için `#win` kenarlık hilesi kullandım. Kalıcı çözüm: dar ekranda (`html.narrow`) çerçeve genişlik formülüne balon payı eklemek, ör. `min(600px, 100% - 140px)`.
  - Sohbet ad düğmesindeki ::after −12 px genişletmesinin kaynağını bulamadım (b3-g3'te sıfırladım). Bir ortak dokunma katmanından geliyorsa orada da `.chat .cn` istisnası önerilir.
- **`js/ui-core.js`:** Önceki istekler geçerli: Posta başlık etiketi "N/50 Mesaj"; Sohbet/Posta köşe zarfı EMB tablosundan çıkarılsın. DERLI'ye 'Meydan' eklenmesi tekrar İSTENMİYOR.

## 4. Yeni/değişen görünür TR dizgiler (aynen)
```
Pazartesi 00:00'da seçilen oturur.
Sistem postası
Oyuncu postası
Klan postası
Kral postası
Gönderen: 
Savunma dizilişi
```
Notlar:
- "Gönderen: " şablonda `Gönderen: ${gönderen} · ${tarih}` olarak kullanılıyor.
- Eski "Taht boş · pazartesi 00:00'da seçilen oturur." Otağ kartında artık yok.
- Eski "Karakterin savunur" sözlükte duruyor (başka yerde kullanılıyorsa kalsın).

## 5. Doğru çekim durumu
- Değişmeyenler: `meydan{tab:'fight'|'shop'|'san'}`, `season`, `rank`, `clan`, `otag`, `friends`, `chatOpen`, `mail`.
- Profil: `{js:"localStorage.setItem('dd_dev','0'); import('/js/ui-core.js').then(C=>C.ACT.profile())", bekle:1500}`.
- Klan/Otağ NPC balonu 6,5 sn sonra kendiliğinden söner; çekim 1,5–1,8 sn'de alınmalı.
- Sohbet ve rakip listesi her açılışta farklı bot verisi gösteriyor; ad farkları bundan.
- Sezon/Sohbet/Posta/Sıralama/Arkadaşlar pencere boyutu kuralı: sekme kimliklerine (`hist`, `race`) ve `data-scr`'ye bağlı. Başka sekmeye geçince de aynı boy kalır.

## 6. V15 grafik ihtiyacı
**Ortak (tek satır):** Pencere arkası aydınlık halk sahneleri ve gece tonu; genel başlık plakası ve tepe halk arması. Bunlara dokunulmadı.

**Ekran başına:**
- **Meydan Sezonu:** 4–5 lig arması (Bronz, Gümüş, Altın, Şampiyon; ~256×256 şeffaf WebP).
  - Halk farkı: Elentha mavi taşlı oymalı altın, Kragmir dikenli demir + kızıl taş.
  - Lig sandığı görselleri (~160×160). Öncelik: yüksek.
  - Neden: mevcut kalkan SVG'si düz.
- **Meydan Dövüş:** Halk × sınıf × cinsiyet bel üstü kart portresi (16 adet, ~320×240). Öncelik: orta.
  - Neden: mevcut `unitImg` portresi kadrajla iyileştirildi ama kaynak kare.
- **Meydan Şan Dükkânı:** 3 madalyon simge (Can kalp, Saldırı-Büyü alevli kılıç, Savunma kule kalkan; 128×128, halka çerçeveli). Öncelik: orta.
- **Meydan Marketi:** Boyalı ürün simgeleri (bileği taşları, muska, örs tozu kesesi; 128×128 şeffaf). Öncelik: orta.
- **Sohbet:** Boyalı ifade düğmesi simgesi (96×96, ortak). Öncelik: düşük-orta.
- **Posta:** Mühürlü zarf (okunmuş/okunmamış; 64×64) ve yıpranmış kenarlı parşömen paneli (9 dilim). Öncelik: orta.
- **Sıralama ve Arkadaşlar:** Ayırt edilir sınıf yüz portreleri (16 adet). Arkadaşlar için halk biçimli boş durum kartı çerçevesi. Öncelik: düşük.
- **Klan:** Klan amblem seti (8–12 adet) ve aydınlık Elentha karargâh sahnesi (mavi-altın komutan). Öncelik: düşük-orta.
- **Kral Otağı:** Aydınlık Elentha taht salonu ve yakın kadraj kral. Öncelik: düşük.

**Mevcut varlıkla çözülenler:**
- `--v13-odul-plakasi`: Sezon ödül kartları.
- `--v13-girdi-kutusu`: Klan adı ve Otağ söz girdileri.
- `--v13-liste-satiri`: Profil üç plaka.
- `--amb-sancak` / `--amb-ocak`: Profil başlığı ve klan satırı.
- `--k-btn1`: Profil "Karakter" birincil düğmesi.
- Var olan `unitImg` portreleri: büyük kadraj Meydan kartları.
- Var olan iç mekân sahnesi: Klan'da 667'de NPC görünür.
