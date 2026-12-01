# Şaman Yashka: görsel tutarlılık ve dış üretici şartnamesi (2 Aralık 2026)

Dal `f4/q_yashka`. **Kullanıcı kararı: Şaman Yashka, Kragmir'in YAŞLI ORK KADIN şamanıdır.** Çarşı ve savaş dahil her görsel bu kimliğe
uyar. Yanlış kimlikli sakallı erkek görsel oyunda kalmaz. Bu belgede dört bölüm var: döküm (§1), bu turda yapılanlar (§2), iki yeni görselin
teknik şartnamesi (§3, §4) ve gömme adımı (§5).
Referans görseller `docs/fable/kanit/yashka2/referans/` altında. Ekran kanıtı `docs/fable/kanit/yashka2/` altında.

**Bağımlılık:** Dışarıda üretilen yeni görseller oyuna ancak **kullanıcının görsel onayından sonra** girer (`tools/yashka-gom.mjs --onay`).
Onay gelene kadar §2'deki ara çözümler geçerlidir. Görseller gelmese de diğer işler durmaz.

---

## 1. Döküm: Yashka'ya bağlı bütün varlıklar ve kullanım yerleri

Ölçüler gömülü görsellerden ölçüldü (`tools/kabul/varlik_cikar.mjs`). Kimlik sütunu sorusu: görseldeki kişi yaşlı ork kadın mı?

| Varlık (modül : anahtar) | Ölçü, saydamlık | Kullanıldığı ekran / kod yolu | Kimlik |
|---|---|---|---|
| `gorsel-png.js : yashka` (G4 portre) | 528×704 RGBA, karakter kutusu x 8–520, y 182–704 | Yemin Pazarı diyaloğu (`ui-anit.js ACT.yashka` → `ui-diyalog.js`). Öğretici orman portresi (`orman.js yashkaUrl`) | ✔ yaşlı ork kadın |
| `gorsel-png.js : yashka-yuz` | 192×192 RGB (opak kare) | Öğretici anlatıcı simgesi (`ui-kalicilik.js NARR.ocak`, `sahne.js npcYuz`). Yüklenmezse SVG yedek ("kemik takılı kadın şaman") | ✔ |
| `npc-kare-png.js : yashka/{goz-yari, goz-kapali, agiz-acik}` | portre tuvalinde kırpım (ör. göz 76×26 @226,237), RGBA WebP | Diyalogda göz kırpma ve konuşma kareleri (`ui-diyalog.js canlan`) | ✔ portrenin parçası |
| `p23-npc-png.js : npc-yashka_1 / _2 / _golge` | 256×256 RGBA, kutu x 70–186, y 4–252 (ayak tabanı y=252). `_2` nefes karesi. `_golge` 128×128 ortak gölge | Yedek çarşı sahnesinde dünya figürü, iki halkta (`hub2d.js NPC_HAR`, `?sehir=0` / `dd_sehir='0'`). **YENİ:** varsayılan Yemin Pazarı fotoğrafında ayrı figür (`hub2d.js S2_CARSI_FIGUR`, ara çözüm §2.2) | ✔ |
| `b2d-ocak.js : sifaci-kadin/<7 poz>` | 384×512 RGBA, taban y≈489–492 | Destan VII savaş yoldaşı "Şaman Yashka" (yalnız Kragmir oyuncusunda; Elentha'da yoldaş Prenses Lira). `savas-birim2d.js KIMLIK_SAVAS` yedeği | ✖ YAŞ UYUMSUZ: halkın genel, genç görünümlü kadın Şifacı çizimi (boynuzlu miğfer, kalkan). Cinsiyet doğru. **Yeni çizim bekliyor (§4)** |
| `town.js BUILD.yashka` | 3B çadır + totem, figür yok | 3B otağ | — (figürsüz) |
| Metinler | ad, unvan ("Kemik okuyucu", "Orman Kâhini"), EN "she/her" | Diyalog, Kristal Nöbeti, Anıt, ana görev m29/m30, Destan III/IV/VII | ✔ (kadın zamiri yalnız EN'de geçer) |
| Ses repliği | yok (`npc-ses.js`'te Yashka yok) | — | — |
| Ansiklopedi/Rehber maddesi, simge | yok | — | — |

**Sakallı erkek görseller. Her kopya arandı (anahtar adına değil, görsel baytlarının SHA-256'sına göre):**

| Varlık | Ne | Önceki kullanım | Şimdi |
|---|---|---|---|
| `p23-npc-png.js : npc-saman-kragmir_1/_2` | sakallı erkek ork şaman (asa, tüylü kaftan) | Eski Kragmir çarşısının Yashka figürüydü (`NPC_HAR['carsi-ocak']`). ICERIK_KAPANIS turunda koddan çıkmıştı ama dosyada duruyordu. **Başka hiçbir NPC kullanmıyordu** | **Yayın kümesinden çıkarıldı** (−49 KB). Kaynak: git geçmişi / KORANT_ARSIV |
| `p26-orman-png.js : yashka` | kukuletalı, sakallı, yaşlı erkek (insan görünümlü) | Eski öğretici orman portresi. SON turunda koddan çıkmıştı | **Yayın kümesinden çıkarıldı** (−68 KB) |
| `npc-saman-kragmir_golge` | ortak gölge (bütün P23 figürlerinde aynı bayt) | — | `npc-yashka_golge` olarak kaldı (kimliksiz) |

Ayrıca arananlar: önbellek ve önyükleme listeleri (`sw.js`, `index.html`, `kaynak.html`, `tools/paket/durum.json`), eski sürüm bayrakları
(`?sehir=0`, `dd_b2d`), öğretici ve paketler (`pk-*.js`). Hiçbirinde erkek görsel Yashka'ya bağlı değil. `_tasarim/` (yayın dışı)
altındaki eski eşleme notları tarihsel kayıt olarak duruyor.

`b2d-ocak/sancak : sifaci-erkek` (erkek Şifacı) genel erkek şifacı kahramanlar için meşru kullanımda. Yalnız Yashka'ya bağlanması yasak.

## 2. Bu turda yapılanlar

### 2.1 Erkek görsel kaldırıldı ve otomatik test eklendi
- İki erkek görsel `p23-npc-png.js` ve `p26-orman-png.js`'ten silindi. Kalan anahtarlara dokunulmadı.
- `test/icerik/yashka_kimlik.mjs` + `test/icerik/yashka_varlik.json` eklendi. Test `test/calistir.sh` 5a adımında çalışır. Denetledikleri:
  1. Onaylı küme bütünlüğü: her varlık modülde var ve içeriği onaylı SHA-256 ile aynı.
  2. Yashka'ya bağlı her kod yolu onaylı kadın kümesine çözülüyor. Bakılan yollar: orman, anlatıcı yüzü, diyalog ve 3 canlanma karesi,
     `NPC_HAR` (iki halk), `S2_CARSI_FIGUR`, `KIMLIK_SAVAS` (asıl anahtar + yedek), `cozum()` sırası, Birim2D'nin yedek düşüşü.
  3. Yasaklı görsellerin karması hiçbir `js/*.js` modülünde yok. 2665 gömülü görsel taranıyor; yeniden adlandırılmış kopya da yakalanır.
     `npc-saman-kragmir` kodda anahtar olarak geçmiyor. `sw.js`, `index.html` ve `kaynak.html`'de yok.
  4. Erkek ve Elentha Şifacı çizimleri (21 görsel) Yashka'ya bağlanamaz.
- Yeni çizimler gelene kadar test **UYARI** yazar (başarısızlık değil): "çarşı ARA ÇÖZÜM", "savaş YENİ ÇİZİM BEKLİYOR".
- Bozma denemesiyle doğrulandı: erkek figür `NPC_HAR`'a geri konunca, eski orman dosyası geri getirilince ya da yedek `sifaci-erkek` yapılınca
  test 21 KALDI ile düşüyor.

### 2.2 (a) Çarşı: onaylı figür fotoğrafın üstüne ayrı katman olarak kondu (UYGULANDI)
- `hub2d.js s2Figur` + `S2_CARSI_FIGUR`. Varsayılan Yemin Pazarı fotoğrafına onaylı `npc-yashka` figürü ayrı katman olarak eklendi.
  Fotoğrafın kendisi değişmedi. Çizim sırası: fotoğraf → P34 hareket katmanı → **figür** → gün tonu (`p33-ton`) → zerre. Böylece figür
  sahneyle birlikte akşam/gece tonunu alıyor.
- **Konum:** ayak noktası fotoğrafın %54,1 / %67,8'inde (1600×893 sahnede x=865, y=605). Bu nokta ana yolun sağ kıyısı, Kragmir silah
  tezgâhının köşesi. Boyu fotoğraf yüksekliğinin %9,6'sı (86 px). Ölçek, aynı derinlikteki boyalı yayalara göre verildi.
- **Gölge:** ortak zemin gölgesi ve ek temas gölgesi (eliptik radyal, CSS). Figüre hafif sıcak ton verildi (`brightness .94, saturate 1.06,
  sepia .08`), böylece meşale ışığına yaklaşıyor. Çözünürlük değişmedi. Nefes karesi `_2` var; "hareketi azalt" ve pil kipinde durur.
  Figür dokunma almaz; eylem etiketten çalışır.
- **Etiket:** "Şaman Yashka" figürün başının üstüne taşındı (`S2_YER.carsi.yashka` 1030,400 → 762,405 referans pikseli). Eski nokta
  boş meşale önüydü.
- **Deneme ve değerlendirme:** önce 6 aday konum çevrimdışı birleştirmeyle denendi. Sonra iki aday tarayıcıda 880×406 ve 667×375'te,
  DPR 2–2,66 ile çekilip gözle değerlendirildi.
  - İlk aday (ön plan, x=965 y=775): fotoğrafta en doğal duranıydı ama **iki boyutta da alt eylem çubuğunun (Karakter/Yetenek/Çanta)
    altında kaldı**. Reddedildi.
  - Tezgâh içi ve damı (x=1290, x=1060): örtüşme yanlıştı. Reddedildi.
  - Seçilen orta yol konumu iki boyutta da HUD'dan ve etiketlerden ayrı. Ölçek, ışık ve gölge yakındaki yayalarla uyumlu; kesik ya da
    yüzen görüntü yok.
  - Kalan sınır: 667×375'te figür ≈36 CSS px boyunda. Siluet olarak okunuyor (gri saç, mor şal, kambur duruş). Yüz ve yeşil ten bu boyda
    seçilmiyor, fotoğraftaki diğer yayalar da öyle. Figür boyalı yayalardan biraz daha keskin ve ayrıntılı. Göze batmıyor ama tam
    "tek parça boya" değil.
- **Not:** kullanıcının eski bir tercihi "tek parça boyanmış sahneler, ayrı sprite + boş zemin BEĞENİLMEDİ" idi. Burada zemin boş değil:
  figür dolu sahneye bir kişi olarak eklendi. Yine de nihai görünüm kullanıcının görsel onayına sunulmalı.
- Kanıt: `2_carsi_varsayilan_foto_{ocak,sancak}.jpg`, `2a_carsi_foto_figur_yakin_*.jpg` (880×406), `2d_carsi_foto_667x375_*.jpg`,
  `2e_carsi_foto_figur_yakin_667x375_*.jpg`.

### 2.3 (b) Savaş: başka onaylı yaşlı kadın çizimi yok (ARA ÇÖZÜM SÜRÜYOR, "YENİ ÇİZİM BEKLİYOR")
- Bütün savaş paketleri tarandı: kahraman Şifacılar (iki halk, iki cinsiyet), `troll_shaman` (erkek trol yaratık), `tarikat-kahini`
  (kukuletalı iskelet tarikatçı), karakter seçim ve sınıf portreleri. **Yaşlı ork kadını temsil eden onaylı bir savaş çizimi yok.**
- Yoldaş, Kragmir **kadın** Şifacı çizimiyle çizilmeye devam ediyor (`sifaci-kadin`). Cinsiyet doğru, yaş uyumsuz.
- Kod yeni çizime hazır: `savas-birim2d.js KIMLIK_SAVAS['Şaman Yashka']` önce `b2d-ocak.js 'yashka-saman'` anahtarına bakar, yoksa
  `sifaci-kadin`'e düşer. `Birim2D` ve `combat.js` ön yüklemesi yedeği tanıyor. Erkek çizime hiçbir yolda düşmez.
- Yeni anahtar `tools/yashka-gom.mjs savas` ile gömüldüğünde kod değişmeden kullanılır (§5).
- Tarayıcı ölçümü (`yashka_ocak.json destan7.cozum`): `{anahtar:'yashka-saman', yedek:'sifaci-kadin', asilVar:false, cizilen:'sifaci-kadin'}`.

## 3. Yeni görsel 1: Yemin Pazarı'nda Yashka figürü (`npc-yashka-pazar`)

| Madde | Şart |
|---|---|
| **Amaç / ekran** | Varsayılan Yemin Pazarı fotoğrafında (`sahneler/yemin_pazari.webp`, 1600×893, iki halkta aynı sahne) Yashka'nın ayrı figürü. Şimdiki ara çözüm, yedek sahne için yapılmış `npc-yashka`. Yeni figür bu sahnenin boyama diline ve ışığına göre üretilir. Ayak noktası 865,605. Ekranda 880×406'da ≈45 CSS px, 667×375'te ≈36 CSS px boyunda görünür (telefonda DPR 2,66 → ≈95–120 cihaz pikseli) |
| **Onaylı referanslar** | `01_yashka_portre_G4_528x704.png` (kimlik ve kıyafet kaynağı, **esas**), `02_yashka_yuz_192x192.png`, `03/04_yashka_carsi_figur_*` (şimdiki figür, poz ve oran), `06_carsi_npc_{halvor, iksirci-kragmir, tuccar-kragmir}` (aynı ailenin figür üslubu), `09_yemin_pazari_sahne_kirpim_…png` (yerleşim; yeşil kutu = hedef boy, kırmızı = ayak noktası) |
| **Tuval** | **512×512 px** ana görsel (oyun 256×256'ya indirir). 256×256 da kabul edilir |
| **Sınır kutusu / taban** | 512 tuvalde ayak tabanı **y = 504** (kabul 496–506). Başın üstü y ≥ 8. Ayak noktası yatayda tuval ortasında, **x = 256** (±20). Genişlik ≤ 400 px. Şimdiki figürün 512 eşdeğeri: x 140–372, y 8–504 |
| **Kare sayısı** | 2 kare. `yashka_pazar_1.png` duruş. `yashka_pazar_2.png` aynı kadraj, yalnız nefes farkı: omuz ve göğüs 1–2 px yükselir, şal saçağı hafif oynar. Kadraj, ayak ve kafa konumu birebir aynı kalır, yoksa görüntü titrer. Şimdiki çiftte fark yalnız x 64–192 bandında, ortalama 7/255 |
| **Biçim** | PNG, **sRGB** (ICC yoksa sRGB sayılır, başka profil reddedilir), **8 bit/kanal RGBA** |
| **Saydamlık** | Gerçek alfa. Dört köşe ve 1 px kenar tamamen saydam. Arka plan, zemin dokusu, hale, parıltı, sis yok. Kenar yumuşatması 1–2 px doğal geçiş. Düşük alfalı (1–64) piksel oranı ≤ %14 (onaylı figürlerde %4–10). **Gölge çizilmez**: oyun ortak zemin gölgesini ve temas gölgesini kendisi ekler |
| **Poz / bakış** | Ayakta, hafif kambur, önden ¾. Gövde izleyicinin soluna (yola, portala) ≈15° dönük. İki eli göğüs önünde, kemik fal kesesini tutar (portredeki gibi). Asa yok, yeni eşya yok. Oyun bu figürü **aynalamaz** |
| **Işık** | Sahneden ölçüldü. Ana ışık sol üst arkadan bulutlu gün ışığı (gök #A3B9D6, nötr-soğuk, ≈6000–6500 K). Zemin hedefte nötr gri (#807D7C), sola doğru açılır (#9F9E9A). **Sağdan sıcak kenar ışığı:** Kragmir meşaleleri ve demirhane (alev #E25E19, ≈2000–2500 K). Yüzün ve şalın sağ kenarında ince turuncu kenar ışığı; sol yan gün ışığında. Arkadaki portal mavi-mor (#7F80A0) ve ön plan için zayıf |
| **Üslup** | Yemin Pazarı fotoğrafıyla aynı: yarı gerçekçi dijital boya, yumuşak fırça. **Siyah kontur yok**; biçimi ışık ve gölge ayırır. Doku orta yoğunlukta: kumaş deseni ve örgüler seçilir ama aşırı ince ayrıntı yok, yoksa küçük boyda kirlenir. Şimdiki `npc-yashka` sahneye göre biraz fazla keskin ve ayrıntılı; yenisi sahnedeki yayalar kadar boyalı olmalı |
| **Palet** | Portreden ölçüldü (§3.1). Ten zeytin-okra yeşili, saç kül grisi, şal koyu erik moru, kemik fildişi. Az altın, doygunluk düşük (kullanıcı beğenisi: sade, gerçekçi, az altın) |
| **Süreklilik** | Portredeki her şey: uzun kül grisi saç, örgüler, ince deri kordonlu ahşap ve kemik boncuklar; sivri uzun kulak ve ahşap disk küpe; sağ gözde süt beyazı perde; alt çenede iki küçük diş (azı); boyunda kuş kafatası kolye, iki diş ve kırmızı boncuk dizisi; koyu erik moru, deseni hardal/pas renkli yünlü şal ve kaftan, saçaklı kenar; bilekte çok sıralı boncuk bilezikler; kemik rün taşlı deri kese; saçta kahverengi tüy |
| **Yaş / kimlik** | Belirgin yaşlı **kadın** ork: kırışık, sarkık yanak ve boyun, ince kemikli eller, hafif kambur. **SAKAL YOK, bıyık yok.** Miğfer, boynuz, zırh, kalkan yok. Genç ve kaslı beden yok |
| **Okunurluk (667×375)** | 36 CSS px boyda siluet tek bakışta "yaşlı şaman kadın" demeli: gri saç kütlesi, mor şal üçgeni, kambur. Yanındaki boyalı yayalardan ayırt edilmeli ama parlamamalı (sahnenin en açık noktası olmamalı) |
| **Dosya adı / anahtar** | `yashka_pazar_1.png`, `yashka_pazar_2.png` → `js/p23-npc-png.js : npc-yashka-pazar_1, _2` (+ `_golge` = ortak gölge kopyası). Kod `S2_CARSI_FIGUR.yashka.anahtar` listesinde bu anahtarı önce arar. Konum ve boy kodda kalır; tuval şarta uyarsa değişmez |

### 3.1 Palet (HEX, `gorsel-png:yashka` ve `npc-yashka`'dan ölçüldü)
| Bölge | Ana | Işıkta | Gölgede |
|---|---|---|---|
| Ten (zeytin-okra yeşili) | #755A39 | #957756 | #563E23 |
| Saç (kül grisi) | #B09587 | #C9A385 (kenar ışığı) | #7C685C |
| Şal ve kaftan (koyu erik moru) | #483739 | #594B4D | #35242D |
| Şal deseni (hardal/pas) | #8D6A4E | #A17C5E | #503525 |
| Kemik ve dişler (fildişi) | #B79376 | #C59D82 | #8A766D |
| Deri kese ve kordon | #503525 | #73533C | #2F211B |
| Kırmızı-okra boncuk | #8C4E31 | — | — |
| En koyu (göz çukuru, kıvrım) | #1F1510 | — | — |
Figür toplamı (k-ortalama): #765B4E, #3E2C25, #553B33, #594640, #694B41, #463730, #301F18, #9E816E.

## 4. Yeni görsel 2: Destan VII savaşında yoldaş Yashka (`yashka-saman`)

| Madde | Şart |
|---|---|
| **Amaç / ekran** | Destan VII (Kragmir oyuncusu, "graveyard" arenası) yoldaşı "Şaman Yashka" (sınıf Şifacı). Oyuncu partisinde, ekranın sol yarısında durur. Savaş 2B "pano" birimidir: yere oturan, kameraya dönük düzlem. Her eylemde ilgili poz resmi gösterilir. Kod: `savas-birim2d.js` Birim2D |
| **Onaylı referanslar** | Kimlik için: `01_yashka_portre_G4_528x704.png`, `03_yashka_carsi_figur_1`. Biçim, ölçek, taban ve poz dili için aynı halkın savaş çizimleri: `07_savas_sifaci_kadin_kragmir_1_bekleme_384x512.png` (tam çözünürlük) ve `07b_…_poz_seridi_7kare…png` (yedi poz yan yana, **yarı ölçekte yalnız yapı belgesi**; mavi çizgi kare sınırı, kırmızı çizgi taban) |
| **Yapı (mevcut Şifacı'dan belgelendi)** | Kahraman başına **7 ayrı tek kare görsel**. Şerit ya da atlas değil, animasyon dizisi değil. Hareket kodla verilir: ileri atılma, eğilme, nefes, sarsılma. Sıra ve anahtarlar: **1 `bekleme`** (duruş; nefes kodda), **2 `saldiri-hazirlik`** (vuruş öncesi geri çekilme ve yükleniş), **3 `saldiri-vurus`** (vuruş anı, kol veya asa ileri), **4 `buyu`** (büyü ve iyileştirme: el ileri uzanır; şifacının ana eylemi), **5 `vurulma`** (darbe alma, geri sarsılma), **6 `yere-dusus`** (diz çökmüş/yığılmış, bitik), **7 `zafer`** (kol havada). Hepsi **384×512** RGBA, aynı ölçek ve aynı taban |
| **Tuval** | **768×1024 px** ana görsel (2×; oyun 384×512'ye indirir). 384×512 da kabul edilir |
| **Taban çizgisi / sınır kutusu** | Oyun tabanı düzlem yüksekliğinin 64/1448'i kadar alttan alır. 384×512'de **ayak tabanı y = 490** (kabul 486–494). 768×1024'te y = 980 (±8). Mevcut Şifacı kutuları (384×512): bekleme x 47–337 y 115–492; büyü x 20–363 y 121–491; vuruş x 3–381 y 137–492; yere düşüş x 7–376 y 209–491; zafer x 29–354 y 99–492. Başın üstü (kol ve asa hariç) y ≈ 120–160, kambur yaşlı kadın için biraz alçak olabilir. Göğüs ≈ y 216, buraya vuruş ve şifa efekti çizilir. Kol ve asa tuvale sığmalı, kenara değmemeli. Ayak noktası yatayda ≈ x 190 |
| **Bakış / ayna kuralı** | **Sağa bakar** (rakiplere). Oyun kahraman resimlerini sağa bakar varsayar, öbür tarafta yatay ÇEVİRİR (`yon = sag ? 1 : -1`, `mesh.scale.x`). Bu yüzden yazı, rün ya da asimetrik ve okunur işaret kullanılmaz; aynalanınca bozulur. Yedi pozda yön aynı kalır |
| **Işık** | Savaş arenaları değişir ve kod birimi sahne tonuyla renklendirir (`zeminTon`). Bu yüzden nötr ve hafif sıcak bir stüdyo ışığı kullanılır: ana ışık sol üstten (≈5500 K), sağ arkadan zayıf sıcak kenar. Mevcut Şifacı çizimleri de böyle. Pişmiş renkli ışık efekti yok. Büyü pozunda elde küçük, kendinden ışıklı yeşil-turuncu kor serbest (mevcut çizimdeki kırmızı küre gibi); hale yok |
| **Üslup** | Savaş kahramanı ailesiyle aynı: yarı gerçekçi boyalı figür. İnce, koyu ve yumuşak kontur (384 ölçekte ≈1 px; #1A0603–#2A1710). Orta-yüksek kontrast, kumaşta belirgin kıvrım. Kragmir kahramanlarının pas-kızıl vurguları (#8A4033, #6C2219; ışık #D6A889) yalnız aksesuarda; ana kıyafet portredeki erik moru şal kalır |
| **Palet** | §3.1. Ayrıca savaş okunurluğu için şalın kenar ışığı biraz daha açık olabilir (#594B4D → #6E5C5E). Aşırı doygunluk ve altın yok |
| **Süreklilik** | §3'teki eşya listesinin aynısı. İsteğe bağlı tek ek: kemikli, budaklı kısa bir asa (iki elle büyü pozları için). Asa **kullanıcı onayına tabi bir tasarım kararıdır**; istenmezse elleri ve fal kesesiyle büyü yapar. Kalkan, miğfer, boynuz, zırh yok (mevcut genç Şifacı'dan ayrılan başlıca işaretler bunlar) |
| **Yaş / kimlik** | Yaşlı **kadın** ork şaman: kambur, kırışık, ince kollar, kül grisi uzun saç, sağ gözde süt beyazı perde. **SAKAL YOK.** Savaşçı kası yok. Hareketleri ağırbaşlı; vuruş pozu büyülü bir itiş, kaba bir darbe değil |
| **Dosya adı / anahtar** | `yashka_savas_bekleme.png`, `yashka_savas_saldiri-hazirlik.png`, `yashka_savas_saldiri-vurus.png`, `yashka_savas_buyu.png`, `yashka_savas_vurulma.png`, `yashka_savas_yere-dusus.png`, `yashka_savas_zafer.png` → `js/b2d-ocak.js : B['yashka-saman'][<poz>]`. `KIMLIK_SAVAS['Şaman Yashka'].anahtar` zaten bu |

## 5. Gömme ve kabul

```
# Önce denetim (dosyaya yazmaz):
NODE_PATH=/opt/npm-tools/node_modules node tools/yashka-gom.mjs pazar <klasör> --dene
NODE_PATH=/opt/npm-tools/node_modules node tools/yashka-gom.mjs savas <klasör> --dene
# Kullanıcı görseli onayladıktan sonra (onay notu zorunlu):
NODE_PATH=/opt/npm-tools/node_modules node tools/yashka-gom.mjs pazar <klasör> --onay "Kullanıcı onayı, <tarih>"
NODE_PATH=/opt/npm-tools/node_modules node tools/yashka-gom.mjs savas <klasör> --onay "Kullanıcı onayı, <tarih>"
```
Betik sırayla şunları yapar:
1. **Teknik kabul denetimi.** Biçim PNG, 8 bit, sRGB, RGBA. Ölçü tam tutar. Köşeler saydam, kenar pikselleri boş (taşma yok). Ayak tabanı,
   üst boşluk, genişlik ve yatay merkez sınırlar içinde. Hale/sis oranı ≤ %14, yarı saydam oran ≤ %35. Bir ölçüt bile tutmazsa hiçbir
   dosyaya yazmaz.
2. Lanczos ile oyun ölçüsüne indirir, WebP (kalite 95, alfa 100) yapar.
3. Anahtarı modüle ekler. Kod değişmez.
4. Ana PNG'leri `oyun-son/_tasarim/yashka-onayli/`'ye arşivler (yayın dışı).
5. `test/icerik/yashka_varlik.json` onaylı kümesine karma, onay notu ve kaynak PNG karmasıyla ekler.
6. Paketleri yeniden üretir (`tools/paket/paketle.mjs`) ve `test/icerik/yashka_kimlik.mjs`'i koşturur. İkisi de gömülünce UYARI sayısı 0 olur.

Betik geçici bir kopyada uçtan uca denendi (yer tutucu PNG'lerle). Sonuç: 2 + 7 anahtar gömüldü, kimlik testi 0 KALDI / 0 UYARI,
`paket_taze` geçti. Bozuk girdi (opak arka plan, 500×500) 5+ ölçütle reddedildi.

**Gözle kabul (gömdükten sonra):** `PORT=8861 DPR=2 node test/tarayici/kapanis.js yashka ocak <dizin>` (ve `sancak`), artı çarşı 667×375
çekimi. Bakılacaklar:
- Figür 667×375'te HUD'un altında kalmıyor, etiketle çakışmıyor, siluetle okunuyor.
- Savaşta yedi pozun hiçbirinde ayak yerden kopmuyor ya da yere gömülmüyor. Kol ve asa kadrajdan taşmıyor. Sağdaki konumda aynalanınca bozulan işaret yok.
- Sakal yok.

## 6. Üreticiye hazır istem metinleri

### 6.1 Pazar figürü: English
> Full-body game character sprite of **Shaman Yashka, a very old female orc shaman** of the Kragmir clan. Match the attached portrait
> exactly (identity, costume, accessories): olive-ochre green wrinkled skin, sagging cheeks and neck, long ash-grey hair with thin braids
> and wooden/bone beads, long pointed ear with a wooden disc earring, milky-white clouded right eye, two small lower tusks, **no beard,
> no moustache**. Dark plum-purple woollen shawl and robe with faded mustard/rust patterns and frayed fringe, bird-skull necklace with
> two fangs and red-ochre beads, stacked bead bracelets, leather pouch of carved bone rune-stones held in both hands at chest height.
> Slightly hunched, standing, front three-quarter view turned about 15° to the viewer's left. No staff, no weapon, no helmet, no armour.
> Style: semi-realistic painted fantasy illustration, soft brush, **no black outline**, medium texture detail, low saturation, little gold,
> to blend into a painted medieval-fantasy market square. Lighting: overcast daylight from upper-left (neutral-cool), thin warm orange
> torch rim light from the right side. **Transparent background (true alpha), no ground, no cast shadow, no glow, no vignette.**
> Square canvas 512×512 px, character centred horizontally, feet resting on a baseline at y≈504 px, top of head ≥8 px from the top edge.
> Deliver two PNGs (sRGB, 8-bit RGBA): frame 1 idle; frame 2 identical framing with a subtle breathing change only (shoulders 1–2 px up).

### 6.2 Pazar figürü: Türkçe
> Kragmir halkının **çok yaşlı kadın ork şamanı Şaman Yashka**'nın tam boy oyun figürü. Kimliği, kıyafeti ve aksesuarları ekteki
> portreyle birebir aynı olsun: zeytin-okra yeşili kırışık ten, sarkık yanak ve boyun, ince örgülü, ahşap ve kemik boncuklu uzun kül
> grisi saç, ahşap disk küpeli uzun sivri kulak, sağ gözde süt beyazı perde, iki küçük alt diş. **Sakal ve bıyık yok.** Soluk hardal/pas
> desenli, saçaklı, koyu erik moru yün şal ve kaftan. İki diş ve kırmızı-okra boncuklu kuş kafatası kolye, sıra sıra boncuk bilezik.
> İki eliyle göğüs hizasında oyma kemik rün taşlı deri keseyi tutuyor. Hafif kambur, ayakta, önden ¾, izleyicinin soluna ≈15° dönük.
> Asa, silah, miğfer, zırh yok. Üslup: yarı gerçekçi boyalı fantastik illüstrasyon, yumuşak fırça, **siyah kontur yok**, orta doku, düşük
> doygunluk, az altın; boyalı bir ortaçağ-fantastik pazar meydanına karışmalı. Işık: sol üstten bulutlu gün ışığı (nötr-soğuk), sağ
> kenarda ince sıcak turuncu meşale ışığı. **Saydam arka plan (gerçek alfa); zemin, düşen gölge, parıltı, vinyet yok.** Kare tuval
> 512×512 px. Karakter yatayda ortada, ayaklar y≈504 px taban çizgisinde, başın üstü üst kenardan en az 8 px aşağıda. İki PNG (sRGB,
> 8 bit RGBA): 1. kare duruş; 2. kare aynı kadraj, yalnız hafif nefes farkı (omuzlar 1–2 px yukarı).

### 6.3 Savaş çizimi: English
> Seven separate battle-pose sprites of **Shaman Yashka, a very old female orc shaman** (same identity and costume as the attached
> portrait: olive-green wrinkled skin, long ash-grey braided hair with beads, milky right eye, small lower tusks, **no beard**; dark
> plum-purple patterned shawl and robe, bird-skull necklace, bead bracelets, bone rune pouch). Slightly hunched, wiry, dignified, not
> muscular; no helmet, no horns, no shield, no armour. Optional: short gnarled bone-decorated staff. Match the art style of the attached
> Kragmir healer sprites: semi-realistic painted figure with a thin soft dark outline, medium-high contrast, neutral studio light from
> upper-left with a weak warm rim from back-right, no baked coloured lighting. The character **faces right** in every pose (the game
> mirrors it when needed, so no text or runes). **Transparent background, no ground, no shadow, no glow halo.** Canvas 768×1024 px each,
> feet on a baseline at y≈980 px, foot point at x≈380 px, nothing touching the canvas edges, same scale in all poses. Poses, one PNG each
> (sRGB, 8-bit RGBA): 1 idle; 2 attack wind-up (draw back); 3 attack strike (arm/staff thrust forward, magical push); 4 spell/heal (hand
> stretched forward, small self-lit green-orange ember in the hand); 5 hit reaction (recoil back); 6 fallen (collapsed to knees/ground);
> 7 victory (arm raised).

### 6.4 Savaş çizimi: Türkçe
> **Çok yaşlı kadın ork şaman Şaman Yashka**'nın yedi ayrı savaş pozu. Kimlik ve kıyafet ekteki portreyle aynı: zeytin yeşili kırışık
> ten, boncuklu örgülü uzun kül grisi saç, sağ gözde süt beyazı perde, küçük alt dişler, **sakal yok**; desenli koyu erik moru şal ve
> kaftan, kuş kafatası kolye, boncuk bilezikler, kemik rün kesesi. Hafif kambur, ince ve sinirli, ağırbaşlı; kaslı değil. Miğfer, boynuz,
> kalkan, zırh yok. İsteğe bağlı: kemik süslü, budaklı kısa asa. Üslup ekteki Kragmir Şifacı çizimleriyle aynı: ince yumuşak koyu
> konturlu yarı gerçekçi boyalı figür, orta-yüksek kontrast. Işık sol üstten nötr stüdyo ışığı, sağ arkadan zayıf sıcak kenar; pişmiş
> renkli ışık yok. Karakter her pozda **sağa bakar** (oyun gerektiğinde aynalar; yazı ve rün yok). **Saydam arka plan; zemin, gölge,
> hale yok.** Her biri 768×1024 px tuval. Ayaklar y≈980 px taban çizgisinde, ayak noktası x≈380 px, hiçbir şey tuval kenarına değmez,
> yedi pozda ölçek aynı. Pozlar, her biri ayrı PNG (sRGB, 8 bit RGBA): 1 bekleme; 2 saldırı hazırlığı (geri çekilme); 3 saldırı vuruşu
> (kol veya asa ileri, büyülü itiş); 4 büyü/şifa (el ileri uzanır, avuçta küçük kendinden ışıklı yeşil-turuncu kor); 5 darbe alma (geri
> sarsılma); 6 yere düşüş (dizlerinin üstüne çökmüş); 7 zafer (kol havada).

## 7. Test sonuçları (bu tur)
§8'deki komut çıktıları commit mesajında ve son raporda.
- `node test/icerik/yashka_kimlik.mjs`: 304 denetim, 0 KALDI, 2 UYARI (iki ara çözüm).
- Tarayıcı turu (`kapanis.js yashka`, 880×406), iki halk, JS/konsol hatası 0. Sonuçlar:
  - Orman: G4 kadın portre.
  - Çarşı fotoğrafı: `npc-yashka` figürü yüklü.
  - Yedek çarşı: kadın figür, 4 NPC.
  - Diyalog: portre yüklü.
  - Destan VII (Kragmir): yoldaş `sifaci-kadin` (asıl anahtar yok).
- Elentha savaş çekimi DPR 2'de iki kez başsız Chromium'un çökmesiyle kesildi (2 çekirdekli makinede WebGL savaşı). DPR 1'de tamamlandı.
  Elentha'da Destan VII yoldaşı Lira'dır, Yashka değil.

## 8. Kanıt dosyaları (`docs/fable/kanit/yashka2/`)
`1_ogretici_orman_*`, `2_carsi_varsayilan_foto_*` (880×406), `2a_carsi_foto_figur_yakin_*`, `2d/2e_…667x375_*`, `2_carsi_dunya_figuru_*` ve
`2b_…` (yedek sahne), `3_diyalog_portresi_*`, `4a_destan7_vs_*`, `4b_destan7_savas_yoldas_*`, `4c_savas_yoldas_yakin_ocak.jpg`,
`yashka_{ocak,sancak}.json`, `referans/` (11 PNG).
