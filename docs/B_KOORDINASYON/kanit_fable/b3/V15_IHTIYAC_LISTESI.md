# V15 grafik ihtiyaç listesi — tekilleştirilmiş (B3)

**Durum: TASLAK — Tur 3 bağımsız puanlamasından sonra dondurulacak.** Bu belge yalnız bir istek listesidir; Batu yeni grafik üretmez. Onaylanan liste GPT/Gemini'ye **tek toplu liste** olarak gider (P5 §6 madde 6). Hazırlanan dal/SHA: `team-b/batu-devam`, HEAD `4c570dc` (Tur 3 paketi). Tarih: 06.12.2026.

Girdiler: `tur3/raporlar/g1..g5_tur3_RAPOR.md` (§6 "V15 grafik ihtiyacı", en güncel kaynak), `devir/tur2_grafik_kusurlari.txt` (144 ham kusur), `devir/raporlar/grup3_<1..5>.json` (`tur: grafik`, `istenen_grafik`/`boyut`/`halk`; 146 kayıt = 144 + Klan_Obasi_HUD'un G3 ve G5 dosyasındaki iki mükerrer kaydı), `devir/raporlar/g<G>_tur2_RAPOR.md`, `B3_DEVAM.md`, ekran ↔ ID eşlemesi `docs/B_KOORDINASYON_ROL/neon/B3_DALGA_PLANI.csv`. Ek olarak yayın kümesindeki mevcut gömülü paketlerin içeriği tek tek tarandı (aşağıda "mevcut aday" bulguları).

---

## 1. Korunacak kimlik ve kısıtlar (üreticiye de aynen verilecek)

- **Korunur, yeniden yorumlanmaz:** 42 özgün sahne, özgün karakterler (Halvor, Maelis, Yashka, Edran, Volgar, Thrak…), eşya ikonları, armalar (`img/v51_armalar/amblem_elentha_g8.webp`, `amblem_kragmir_g8.webp`), özgün hikâye/isimler/mekanik, açılış müziği.
- **Halk kimliği:** Elentha = mavi/altın, insan, kartal arması. Kragmir = kızıl/demir, **YEŞİL tenli ork**, kızıl göz arması. Kragmir'de gri, siyah ya da turuncu ten kabul edilmez.
- **Biçim:** Tam ekran raster maket YASAK. Menüler gereksiz yere tam ekran olmaz. Görsele metin gömülmez; bütün yazılar HTML'de kalır.
- **Üslup:** Sahnelerde tek parça boyanmış kompozisyon tercih edilir (ayrık sprite yığını değil). Sade ve gerçekçi olmalı, az altın kullanılmalı. P35 referansına olabildiğince birebir uyulur.
- **Kapsam:** Yalnız kanıtlı açıklar ana listeye girer.
  - Mevcut varlıkla çözülen ya da yerleşimden kaynaklanan kusurlar EK-A ve EK-B'de gerekçesiyle durur.
  - Ürün kararı gerektirenler §6'dadır ve karara bağlanmamıştır.

## 2. Bütçe (yayın dosya sınırı)

| Ölçü | Değer | Kaynak |
|---|---|---|
| Yayın sınırı | 511 dosya | `docs/fable/DOSYA_SINIRI.md`, Artifact sınırı |
| Şu anki yayın kümesi | **492** dosya (`gecti: true`, `hata: []`) | `node test/statik/dosya_siniri.mjs oyun-son`, HEAD `4c570dc`, 06.12.2026 (bu belge için koşuldu, salt okunur) |
| Boş yuva | **19** | 511 − 492 |
| Yayın kümesi ham bayt | 141.550.131 | `node tools/paket/yayin.mjs liste` dosyalarının toplamı (ölçüldü) |
| Arşivle bayt eşitliği | 0 (doğrulanmadı) | `_tasarim/arsiv` bu ağaçta yok. Özgün bayt eşitliği bu koşuda PASS sayılmaz. |

Ölçülen 492, devir belgesindeki eski 492 ile aynı çıktı. Yine de bu değer eski paketten taşınmadı; Tur 3 kaynağından yeniden sayıldı.

**Kural: V15 yeni yayın dosyası AÇMAZ (hedef +0).** Varlıklar aşağıdaki mevcut gömülü yollara eklenir:

1. **V13 kit paketleri** — `img/p35/v13-{sancak,ocak,ortak,ek}.bin`
   - Üretici: `tools/p35/v13_paketle.mjs`. Girdi: yayın dışı `oyun-son/_tasarim/p35-v13/kit/<Elentha|Kragmir|Ortak>_<ad>_vNN[_9slice].webp`.
   - Çalışma zamanı: `js/p35-v13.js`, anahtarı `--v13-<ad>` CSS değişkeni olarak yazar ve etkin halkı kendisi seçer.
   - `sancak`/`ocak`/`ortak` paketleri **açılışta** iner. `ek` paketi ve `ek@halk` parçaları **boşta** iner.
   - Büyük ve ekrana özel parçalar için betikteki `EK`/`HALK_EK` düzenli ifadelerine önek eklenmeli. Betik B3/Batu alanındadır.
2. **KD paketleri** — `js/kd-png.js` → `img/ik/kd-{sancak,ocak,ortak}.bin`.
   - Halk soneki `-sancak`/`-ocak`; soneksiz anahtar `ortak` pakete girer.
   - CSS'e `--kdg-<anahtar>` olarak yansır (bkz. `css/kul-demir.css`).
3. **Yayındaki ekran modülleri** — `js/gp-p28-han.js`, `js/p25-b-png.js`, `js/p25-c-png.js`, `js/p23-anaekran-png.js`, `js/p23-maden-png.js`, `js/p23-taht-png.js`, `js/amblem-glif-png.js`.
   - Yeni anahtar eklemek dosya sayısını artırmaz (+0); modülün baytı büyür.
4. **Var olan dosyanın yerinde değişimi** (+0) — `img/p35/b3/*`, `sahneler/*`, `interiors/*/*/bg.webp`.
   - Özgün sahnelerde bu yol yalnız K-4 kullanıcı kararıyla açılır.

**Uyarı:** `tools/paket/paketle.mjs` IKILI tablosunda `tur: 'dosya'` olan kaynaklara (KAR, PORTRE, P24 ve GORSEL'in dosya anahtarları) eklenen **her görsel +1 yayın dosyası** demektir. V15 bu kaynaklara yeni anahtar EKLEMEMELİ; yalnız var olan anahtarın içeriği değiştirilebilir.

**Bayt ve ZIP etkisi: ÖLÇÜLECEK.** Tahmin yazılmadı. Entegrasyondan sonra sırasıyla:

1. `node tools/paket/paketle.mjs` ile paket yeniden üretilir.
2. `node test/statik/dosya_siniri.mjs oyun-son` ile ≤511 doğrulanır.
3. Yayın kümesinin baytı ölçülür.
4. ZIP parça başına ≤30.000.000 bayt doğrulanır.
5. Açılışta inen paketlerin (`v13-sancak/ocak/ortak`, `kd-*`) bayt artışı B4 performans ölçümüne ayrı kalem olarak girer.

Şu anki paket boyları, karşılaştırma tabanı olarak (ölçüldü):

| Paket | Bayt |
|---|---|
| `v13-ek.bin` | 1.232.574 |
| `v13-ortak.bin` | 519.978 |
| `v13-sancak.bin` | 355.366 |
| `v13-ocak.bin` | 343.862 |
| `kd-sancak.bin` | 688.126 |
| `kd-ocak.bin` | 648.338 |
| `kd-ortak.bin` | 90.194 |

## 3. Ana tablo (yalnız kanıtlı açıklar, önceliğe göre)

**Öncelik ölçütü:**
- **Yüksek:** Grafik, ekranın Tur 3 tahmininde 85'in altında kalmasının ana nedenidir ya da ≥4 ekrana hizmet eden ortak kimlik varlığıdır.
- **Orta:** Ekran yaklaşık 80–86 bandındadır ve grafik belirgin düşüm ya da halk kimliği eksiği yaratır.
- **Düşük:** Ekranın Tur 3 tahmini ≥86'dır ya da açık kozmetiktir.

Tur 3 puanları ajan tahminidir, bağımsız puan değildir; donmadan önce `tur3_puan.json` ile güncellenir.

**Ortak sütun kalıpları:**
- **Canlı görüntü:** `tur3 kabul çekimi: <Ekran>_<sancak|ocak>_880x406.jpg`. Tur 3 kabul çekimi henüz üretiliyor; dosya yolu sonra bağlanacak. Tabloda kısa yazım `tur3:<Ekran>_{sancak,ocak}` kullanılır.
- **Referans:** `docs/B_KOORDINASYON/kanit_fable/b3/devir/cift2/<Ekran>_<Elentha|Kragmir>.jpg`, **üst yarı**. Özgün 1536×864 P35 Drive kopyasına erişim BLOCKED; bu yüzden küçültülmüş çift kullanılır.
- ✔ işareti: bu belge için cift2 üst yarısı açılarak grafiğin referansta gerçekten bulunduğu doğrulandı.

| No | Ekran + P35 ID | Grafik / amaç | Ölçü · oran · şeffaflık (teslim = 2×) | Halk farkı | Canlı / referans | Öncelik | Mevcut varlık neden yetersiz | Önerilen gömülü kullanım / manifest | 144'ten kusur |
|---|---|---|---|---|---|---|---|---|---|
| **V15-001** | **ORTAK** — pencere tepe süsü (bkz. §4 O-1; 13+ ekran, P35-003/004, 005/006, 007/008, 013/014, 017/018, 027/028, 053/054, 073/074, 079/080, 081/082, 097/098, 101/102, 107/108) | Başlık plakasının üstüne oturan **kanatlı halk arması**: Elentha altın-mavi çift kanatlı kartal, Kragmir dikenli demir + kızıl göz. Plaka mevcut (`--v13-baslik-kemer`); istenen yalnız tepe süsü. Özgün `amblem_*_g8` armaları temel alınır, yeni arma icat edilmez. | ~2:1; teslim 384×192 alfa (880×406'da görünür ≈110–150 CSS px genişlik) | AYRI (2 sürüm) | tur3:Ansiklopedi_Rehber_{sancak,ocak} · ref ✔ Ansiklopedi_Rehber_Kragmir, Yetenekler_Agac_Elentha, Basarimlar_Koleksiyon_Elentha, Tas_Yemini_Elentha, Meydan_Sezonu_Kragmir, Kader_Carki_Kragmir | **Yüksek** | `--amb-sancak/ocak` (g8 armaları, 256² kanatsız madalyon) plaka İÇİNE sığıyor, tepe süsü değil (G4 Tur 3). `zafer/yenilgi-kanatli-arma` sonuç ekranlarına özel ve halk eşlemesi yok. | `_tasarim/p35-v13/kit/Elentha_tepe_arma_v15.webp` + `Kragmir_tepe_arma_v15.webp` → `v13-sancak.bin`/`v13-ocak.bin`, `--v13-tepe-arma` (açılışta iner; bayt ölçülecek) | 11 |
| **V15-002** | Maden — P35-051/052 | Tek parça boyalı maden: kemerli tünel, ray, kristal damarları, dolu vagon. Madenci için boş alan bırakılır; animasyonlu madenci sprite'ı (`p23-maden-png.js`) korunur ve üstte büyütülür. | 2,36:1 (mevcut iç mekân oranı); teslim 1760×746 opak | AYRI: Elentha mavi kristal; Kragmir kızıl kor, yeşil ork ortamı | tur3:Maden_{sancak,ocak} · ref ✔ Maden_Kragmir | **Yüksek** | `interiors/*/maden/bg.webp` (1584×672) boyalı mağara ama ray/vagon/kompozisyon yok. Ekranda yalnız taban şeridi görünüyor; madenci, vagon ve kaya ayrık sprite ("yapıştırma"). Tur 2'de −10. | Varsayılan: `js/p23-maden-png.js`'e yeni anahtar `sahne-elentha`/`sahne-kragmir` (Maden'e özel modül, +0). K-4 onayı verilirse `interiors/<halk>/maden/bg.webp` yerinde. | 2 |
| **V15-003** | Yetenekler_Agac — P35-107/108 | Üç ağaç sütununun **tepe armaları**: Saldırı = kılıç sancağı, Savunma = kalkan, Savaş Ruhu = sancak. Pano ve bağlantı için EK-A A05'e bakın. | 1:1; teslim 128×128 alfa (görünür ≈48–64 px) | AYRI (3 × 2 = 6) | tur3:Yetenekler_Agac_{sancak,ocak} · ref ✔ Yetenekler_Agac_Elentha | **Yüksek** | Ağaç sütunlarında arma görseli yok (G4: "puanı 84'te tutan ana neden"). Mevcut KD/amblem glifleri tek renk küçük simge. | `Elentha/Kragmir_yetenek_agac_arma_<saldiri\|savunma\|ruh>_v15.webp` → `HALK_EK`'e `yetenek-agac-arma` öneki eklenerek `v13-ek.bin` `@halk` | 2 |
| **V15-004** | Basarimlar_Koleksiyon — P35-013/014 | 4 koleksiyon kategori kapağı: Eşyalar (silah + zırh), Yaratıklar, Bosslar, Destan. Kart içi boyalı resim. | 1:1; teslim 512×512 opak, köşeler kart çerçevesine uyumlu | ORTAK | tur3:Basarimlar_Koleksiyon_{sancak,ocak} · ref ✔ Basarimlar_Koleksiyon_Elentha | **Yüksek** | Kapak görseli hiç yok (G4 Tur 2 ve Tur 3). | `Ortak_koleksiyon_kapak_<esya\|yaratik\|boss\|destan>_v15.webp` → `EK`'e `koleksiyon-kapak` eklenerek `v13-ek.bin` | 2 |
| **V15-005** | Meydan_Sezonu — P35-061/062 | Lig arması seti: Bronz, Gümüş, Altın, Şampiyon. Oyunda 4 lig var (referansta 5); Platin EKLENMEZ, mekanik değişmez. | 1:1; teslim 512×512 alfa (görünür 72×80 / 64×72) | AYRI: Elentha oymalı altın + mavi taş; Kragmir dikenli demir + kızıl taş (4 × 2 = 8) | tur3:Meydan_Sezonu_{sancak,ocak} · ref ✔ Meydan_Sezonu_Kragmir | **Yüksek** | G3: mevcut kalkan SVG + halk renkli mücevher düz. `ek:sezon-madalya` tek madalya; `ek:meydan-rutbe-cerceve` yalnız çerçeve, kademe ayrımı yok. | `Elentha/Kragmir_lig_arma_<bronz\|gumus\|altin\|sampiyon>_v15.webp` → `HALK_EK`'e `lig-arma` eklenerek `v13-ek.bin` `@halk` | 2 |
| **V15-006** | **ORTAK** — malzeme/ürün simge seti (bkz. §4 O-2): Tuccar_Halvor P35-099/100, Meydan_Marketi 057/058, Takvim_Yedi_Gun 095/096; ayrıca Buyuk_Ors 019/020 malzeme yuvaları, Posta 075/076 ekleri, Cevrimici_Oduller 021/022 | Boyalı kaynak/malzeme simgeleri: Kaba / İnce / Usta / Usta İşi Bileği Taşı, Uğur Muskası, Örs Tozu Kesesi, Nal, Örs. Kuşanım eşya ikonu DEĞİL; özgün eşya ikonlarına dokunulmaz. | 1:1; teslim 256×256 alfa, koyu çerçeveye oturur (beyaz zemin yok) | ORTAK | tur3:Tuccar_Halvor_{sancak,ocak}, Meydan_Marketi_*, Takvim_Yedi_Gun_* · ref ✔ Tuccar_Halvor_Elentha, Meydan_Marketi_Kragmir, Takvim_Yedi_Gun_Kragmir | **Yüksek** | Halvor ürünleri beyaz zeminli düz resim; Örs Tozu düz siluet (G1 Tur 3); Market simgeleri küçük ve koyu; Takvim düz glif. Akçe, Enerji, Yakut, Şan (`v13 ikon-*`) ile Kor/Ayaz/Şimşek (`p24 gem_*`) mevcut, İSTENMEZ. | `kd-png.js`'e soneksiz anahtarlar (`simge-bilegi-kaba` …) → `kd-ortak.bin`, `--kdg-simge-*` | 6 |
| **V15-007** | **ORTAK** — bel üstü kahraman portre seti (bkz. §4 O-3): Savas_Oncesi_VS P35-087/088, Meydan_Dovus 055/056, Siralama 091/092 | Halk × sınıf × cinsiyet bel üstü portre (4 sınıf × 2 cinsiyet × 2 halk = 16). VS kartı, Meydan rakip kartı ve sıralama yüz kadrajı aynı kaynaktan kırpılır. | 3:4; teslim 640×854 alfa, alt kenar solmalı | AYRI (Kragmir yeşil tenli ork, kızıl/demir zırh) | tur3:Savas_Oncesi_VS_*, Meydan_Dovus_*, Siralama_* · ref ✔ Savas_Oncesi_VS_Kragmir | **Orta** | `portre-png.js`: erkek büstler 192², kadınlar yalnız tam boy. Ocak büstlerinde ten koyu gri, yeşil okunmuyor (K-3). VS tam boy çizimi CSS ile yakınlaştırılıyor (G2); Meydan kaynağı kare (G3). | Varsayılan: `Elentha/Kragmir_portre_<sinif>_<e\|k>_v15.webp` → `HALK_EK`'e `portre-` eklenerek `v13-ek.bin` `@halk`. K-3 onayı verilirse `portre-png.js` var olan anahtarlarının içeriği değiştirilir (+0). `PORTRE` dosya türüne yeni anahtar EKLENMEZ. | 6 |
| **V15-008** | Meydan_San_Divani — P35-059/060 (G3 "Şan Dükkânı") | 3 madalyon simgesi: Can (altın kalp), Saldırı ve Büyü (alevli çapraz kılıç), Savunma (kule kalkan); halka çerçeveli, ışıltılı. | 1:1; teslim 256×256 alfa | AYRI çerçeve: Elentha altın-mavi, Kragmir kızıl-demir (3 × 2) | tur3:Meydan_San_Divani_* · ref ✔ Meydan_San_Divani_Elentha | **Orta** | Mevcut `med` sekizgen glif büyütüldü; düz ve "yapıştırma" görünüyor (Tur 2'de −5 × 2). | `HALK_EK`'e `san-madalyon` eklenerek `v13-ek.bin` `@halk` | 2 |
| **V15-009** | PVE_Bolgeler — P35-069/070 | Aşama rozeti seti: normal kalkan, kızıl boynuzlu boss madalyonu + "BOSS" şeridi; isteğe bağlı zincir/ip bağlantı parçası. | Rozet 128×144 alfa; bağlantı 64×32 alfa | ORTAK | tur3:PVE_Bolgeler_* · ref ✔ PVE_Bolgeler_Elentha | **Orta** | Boss kutuları bulanık koyu resim; boss olduğu anlaşılmıyor. Mevcut kitte kalkan rozet yok. | `Ortak_asama_rozet_<normal\|boss>_v15.webp`, `Ortak_asama_zincir_v15.webp` → `EK`'e `asama-` eklenerek `v13-ek.bin` | 2 |
| **V15-010** | Iksirci_Maelis — P35-031/032 | Maelis dükkân sahnesi (tezgâh, imbik, raflar, kurutulmuş otlar; mevcut Maelis figürü üstte kalır) ve iksir kartı kaidesi + çelenk halkası. | Sahne 4:5, 720×900 opak; kaide 256×256 alfa | ORTAK (Kragmir için kızıl pencere ışığı varyantı isteğe bağlı) | tur3:Iksirci_Maelis_* · ref ✔ Iksirci_Maelis_Elentha | **Orta** | Maelis düz fon üzerinde büst (`maelis.webp` yalnız figür); dükkân sahnesi ve kaide yok. | `Ortak_iksirci_dukkan_sahne_v15.webp`, `Ortak_iksir_kaide_v15.webp` → `EK`'e `iksir` eklenerek `v13-ek.bin` | 4 |
| **V15-011** | Diyar_Haritasi — P35-023/024 | Hâkimiyet iğnesi seti: metal çerçeveli küre iğne, üç durum (Elentha mavi, Kragmir kızıl, tarafsız altın) ve etiket plakası (9 dilim). | İğne 96×128 alfa; plaka 256×64 alfa 9 dilim | ORTAK biçim, renk hâkimiyete göre (bakan halka göre değil) | tur3:Diyar_Haritasi_* · ref ✔ Diyar_Haritasi_Elentha | **Orta** | Mevcut iğne düz damla simge ("yapıştırma"). Harita görselinin kendisi YETERLİ (EK-B B-20). | `Ortak_harita_igne_<sancak\|ocak\|tarafsiz>_v15.webp`, `Ortak_harita_etiket_plaka_v15_9slice.webp` → `v13-ek.bin` (`EK`'e `harita-`) | 2 |
| **V15-012** | Han — P35-030 (yalnız Kragmir) | Yakın plan, bel üstü, **yeşil tenli zırhlı ork hancı** (elinde kupa), tezgâh arkasında. | 4:5; teslim 900×1100 alfa | Yalnız Kragmir. Elentha için mevcut `han_hanci` 512² (EK-A A20). | tur3:Han_ocak · ref ✔ Han_Kragmir | **Orta** | Kragmir'de insan hancı portresi Tur 2'de gizlendi (kimlik çelişkisi); sahnedeki ork uzak ve küçük. | `js/gp-p28-han.js`'e yeni anahtar `img/p28/han_hanci_kragmir.webp` (Han'a özel yayın modülü, +0) | 1 |
| **V15-013** | **ORTAK** — Elentha taht salonu aydınlık varyantı (bkz. §4 O-4): Kral_Otagi P35-047, Diyar_Haritasi 023 (Otağ düzeni); Ayarlar önizlemesi de aynı salonu kullanır | Aydınlık mermer-altın salon, mavi-altın sancaklar; Kral Edran sağ yarıda daha yakın kadraj. Edran'ın özgün görünüşü korunur. | 2,36:1; teslim 1760×746 opak | Yalnız Elentha | tur3:Kral_Otagi_sancak, Diyar_Haritasi_sancak · ref ✔ Diyar_Haritasi_Elentha | **Orta** | `interiors/elentha/taht-salonu/bg.webp` koyu gri taş; ışık ve ölçek referanstan belirgin farklı (Tur 2'de −5 × 2). | **K-4'e bağlı:** onay verilirse `interiors/elentha/taht-salonu/bg.webp` yerinde (+0). Onaysız yol: `js/p23-taht-png.js`'e yeni anahtar. | 2 |
| **V15-014** | **ORTAK** — Kragmir sandık seti (bkz. §4 O-5): Cevrimici_Oduller P35-022; Takvim_Yedi_Gun 096 (7. gün Nadir sandık); Meydan_Sezonu 062 (lig sandığı) | Dikenli, kızıl-demir bantlı sandık: 4 kademe + "hazır" (ışıltılı, açık) durum + 7. gün büyük sandık. | 1:1; teslim 256×256 alfa | Yalnız Kragmir (Elentha için mevcut sandıklar, EK-A A14) | tur3:Cevrimici_Oduller_ocak · ref ✔ Cevrimici_Oduller_Kragmir | **Düşük** (Tur 3 tahmini 89) | Kragmir sandıkları Elentha'nınkiyle birebir aynı; Kragmir kimlikli sandık yok. | `js/p25-b-png.js`'e (`onl_*` sandıklarının modülü) `onl_*_ocak` anahtarları (+0) | 1 |
| **V15-015** | Kader_Carki — P35-034 (Kragmir) | Çarkın göbeği: Kızıl Göz, dikenli demir. Gerekirse gövde için kızıl-demir ton varyantı. | Göbek 1:1, 448×448 alfa; gövde 1280×1280 alfa (yalnız gerekirse) | Yalnız Kragmir | tur3:Kader_Carki_ocak · ref ✔ Kader_Carki_Kragmir | **Düşük** (86) | Mevcut `ek:kader-carki-merkez` amber/altın göbek; Kragmir göz göbeği yok. Çark gövdesinin kendisi mevcut (EK-A A04). | `Ortak_kader_carki_goz_merkez_v15.webp` → `v13-ek.bin` (`EK` zaten `kader-carki` önekini kapsıyor; anahtar mevcut `kader-carki-merkez` ile ÇAKIŞMAMALI) | 1 |
| **V15-016** | PVE_Dunya_Baskini — P35-071/072 | Afişi dolduran Kül Ağası Karadun: göğüs üstü, lavlı zırh, arkada yanardağ; sağ yarıda metin için koyu boşluk. | 10:3 – 4:1; teslim 1600×480 opak | ORTAK | tur3:PVE_Dunya_Baskini_* · ref (Tur 2 kusuru) | **Düşük** (86–88) | Karadun küçük ve silik; afiş ince şerit (Tur 2'de −5 × 2). G2 Tur 3 hâlâ açık sayıyor. | Mevcut `sahneler/banner_dunya_baskini.webp` ya da `img/ik/gorsel/dunya-baskini.webp` yerinde (+0). Hangisinin özgün 42 sahneden olduğu doğrulanmalı (K-4). | 2 |
| **V15-017** | Klan — P35-043/044 | Klan amblem simge seti, kalkan zeminli, 8–12 varyant. | 1:1; teslim 128×128 alfa | ORTAK | tur3:Klan_* · ref (Tur 2 kusuru) | **Düşük** (84–86) | Mevcut amblemler basit tek renk glif (Tur 2'de −2 × 2). | `js/p25-c-png.js` (klan modülü) yeni anahtarlar (+0) | 2 |
| **V15-018** | Diyarin_Hali — P35-025/026 | Boyalı hava/zaman simgeleri: güneş, şafak, gece, yağmur, poyraz, sis; büyük zaman simgesi; 4 bonus rozeti. | Simge 128×128 alfa; büyük 256×256 alfa | ORTAK; ırk bonusu rozeti AYRI (Ak Taş / Körük Soluğu) | tur3:Diyarin_Hali_* · ref ✔ Diyarin_Hali_Elentha | **Düşük** (87) | `p23-anaekran-png.js` `hava-*` 56², düz glif; büyük boyalı güneş ve bonus rozeti yok (Tur 2'de −5 × 2). | `js/p23-anaekran-png.js`'e yeni ya da yerine geçen anahtarlar (+0) | 2 |
| **V15-019** | Klan — P35-043 (yalnız Elentha) | Klan karargâhı: harita masasında mavi-altın zırhlı Elentha komutanı, aydınlık. | 2,36:1; teslim 1760×746 opak | Yalnız Elentha | tur3:Klan_sancak · ref (Tur 2 kusuru) | **Düşük** | Sahnedeki komutan koyu, siyah zırhlı; Elentha kimliği zayıf (Tur 2'de −2). | **K-4'e bağlı:** `interiors/elentha/klan-karargahi/bg.webp` yerinde (+0). Onaysızsa beklet. | 1 |
| **V15-020** | Ahir_Ic_Mekan — P35-001 (yalnız Elentha) | Ahır iç mekânı için mavi-altın kartal sancaklı, sıcak ışıklı varyant. | 2,36:1; teslim 1760×746 opak | Yalnız Elentha | tur3:Ahir_Ic_Mekan_sancak · ref (Tur 2 kusuru) | **Düşük** | Nötr gri taş; Elentha sancağı ve kartal arması yok (Tur 2'de −2). | **K-4'e bağlı:** `interiors/elentha/ahir/bg.webp` yerinde (+0) | 1 |

Satır sayısı **20**: Yüksek 6, Orta 7, Düşük 7. 144 kusurdan **54**'ü bu 20 satıra gider.

## 4. Ortak varlıklar (her biri TEK satır)

| Kod | Satır | Hizmet ettiği ekranlar (P35 ID) | 144'ten gelen kusur |
|---|---|---|---|
| O-1 | V15-001 tepe arması | Ansiklopedi_Rehber 003/004; Duyurular 027/028; PVE_Zindanlar 073/074; Tas_Yemini 097/098; Menu_Cekmecesi 053/054; Arkadaslar 006 (başlık glifi). Ayrıca G2/G3/G4/G5 Tur 3 ortak notlarında: Bildirimler 017/018, Ayarlar 007/008, Vahran_Destani 101/102, Basarimlar 013/014, Profil 079/080, Promosyon 081/082, Yetenekler 107/108 ve aynı pencere başlığını kullanan diğer pencereler. | 11 |
| O-2 | V15-006 malzeme simge seti | Tuccar_Halvor 099/100; Meydan_Marketi 057/058; Takvim_Yedi_Gun 095/096. İkincil olarak Buyuk_Ors 019/020, Posta 075/076, Cevrimici_Oduller 021/022, Savas_Oncesi_VS 087/088 (ganimet). | 6 |
| O-3 | V15-007 portre seti | Savas_Oncesi_VS 087/088; Meydan_Dovus 055/056; Siralama 091/092 | 6 |
| O-4 | V15-013 Elentha taht salonu | Kral_Otagi 047; Diyar_Haritasi 023; Ayarlar_Grafik_Onizleme 007 (aynı salon, tek varlık) | 2 |
| O-5 | V15-014 Kragmir sandık seti | Cevrimici_Oduller 022; Takvim_Yedi_Gun 096; Meydan_Sezonu 062 | 1 |

Ortak varlık sayısı: **5**. Pencere arkası aydınlık sahne ortak bir istektir, ancak kanıt düzeyi yetmediği için koşullu listededir (EK-A A01).

Ortak düğme ve panel (gri ikincil düğmeler, kit kartları) ana listeye girmedi: `--v13-buton-*`, `--k-card*`, `--v13-ic-kart` ile çözüldü (EK-B B-14).

## 5. Kanıt doğrulaması (cift2 örneklemi)

Aşağıdaki referansların üst yarısı açıldı ve istenen grafiğin referansta bulunduğu görüldü:

- Diyar_Haritasi_Elentha
- Maden_Kragmir
- Yetenekler_Agac_Elentha
- Basarimlar_Koleksiyon_Elentha
- Buyuk_Ors_Kragmir
- Savas_Ici_Minimum_HUD_Elentha
- Meydan_Sezonu_Kragmir
- Kader_Carki_Kragmir
- Yakut_Al_Elentha
- Balik_Tut_Elentha
- Han_Kragmir
- Karakter_Secme_Elentha
- Tas_Yemini_Elentha
- PVE_Bolgeler_Elentha
- Ansiklopedi_Rehber_Kragmir
- Savas_Oncesi_VS_Kragmir
- Tuccar_Halvor_Elentha
- Meydan_Marketi_Kragmir
- Meydan_San_Divani_Elentha
- Iksirci_Maelis_Elentha
- Takvim_Yedi_Gun_Kragmir
- Diyarin_Hali_Elentha
- Cevrimici_Oduller_Kragmir
- Sohbet_Elentha

Yüksek önceliklilerin (V15-001…006) hepsi görsel olarak doğrulandı.

Aynı inceleme üç kalemi listeden çıkardı:
- **Diyar Haritası haritası:** Mevcut `sahneler/diyar_haritasi.webp` zaten parşömen harita (karlı Elentha, volkanik Kragmir, pusula); kusur ölçek ve kadraj.
- **Yakut Al paket görselleri:** `gp-p27-yakut.js` içindeki 6 görsel 454–512 px ve içerik referansla aynı.
- **Balık Tut göl sahnesi:** `sahneler/sahne_balik_tutma.webp` (1376×768) referans kompozisyonuyla aynı.

Ayrıca şu iki karşılaştırma yapıldı:
- Canlı Tur 2 alt yarısı: Diyar_Haritasi_Kragmir.
- Maden canlı görüntüsü ↔ `interiors/kragmir/maden/bg.webp`.

## 6. Kullanıcı kararı bekleyenler (karar VERİLMEDİ)

| Kod | Konu | Etkilenen ID / satır | 144'ten kusur | Geçici kural |
|---|---|---|---|---|
| K-1 | Karakter_Ustalik (U-1): Ustalık sekmesi V49 kuralıyla kapalı, 86 puan | P35-041/042 | 4 (13 kuşanım yuvası silüet simgesi 96² tek renk; kit uyumlu derece renkli hücre çerçevesi) | Tanım hazır tutulur, **V15'e gönderilmez**. Ekran kapsamdan çıkarılmaz ve PASS sayılmaz. |
| K-2 | Karaborsa'da Elentha tüccarı insan; ork kaçakçı mı olmalı? (G1 Tur 2 ve Tur 3) | P35-035 (036 etkilenmez) | 0 | Mevcut tüccar korunur; görsel istenmez. |
| K-3 | Özgün görsellerde ork teni yeşil değil: (a) Sunucu Seçimi açılış resminde ork turuncu-kahve; (b) Şaman Yashka teni soluk gri-zeytin; (c) `portre-png.js` Kragmir sınıf büstleri koyu gri (V15-007'nin kapsamını etkiler); (d) Ayarlar önizlemesinde Kragmir teni doğrulanmalı | P35-065; 083/084; 087/088, 055/056, 091/092; 008 | 3 (a: 1, b: 2) | Özgün karakter ve açılış görsellerine dokunulmaz. Karar çıkarsa aynı poz ve kıyafette yalnız ten düzeltmesi istenir. Tanım: Yashka 1024×1280 alfa (4:5); açılış sahnesi aynı kompozisyon. |
| K-4 | Özgün iç mekân/sahne dosyalarının yerinde değişimi ya da yeniden boyanması (42 özgün sahne korunur) | V15-002 Maden, V15-013 taht salonu, V15-016 Baskın afişi, V15-019 klan karargâhı, V15-020 ahır | — | Onay yoksa yerinde değişim yapılmaz. Maden yeni anahtar olarak ekrana özel modüle girer; diğerleri bekletilir. |

## 7. Ekler — listeye girmeyenler

### EK-A. Koşullu: kullanılmayan ya da yetersiz kullanılan MEVCUT aday varlık bulundu

Bu kalemler V15'e gönderilmeden önce B3 tarafında mevcut adayla denenir. Tur 3 kabul çekiminde aday yetersiz kalırsa, aşağıdaki tanımla ana listeye alınır.

Taramada `v13-ek.bin` ve `v13-ortak.bin` içinde CSS ya da JS'te **hiç başvurulmayan** parçalar bulundu (`grep --v13-<anahtar>`, `v13Url('<anahtar>')`):
- `kader-carki-govde/merkez/ibresi`
- `parsomen-sayfa`, `destan-kitap-cerceve`
- `odul-sandigi-acik/kapali`, `odul-sandik-karti`
- `sezon-madalya`, `meydan-rutbe-cerceve`, `basarim-rozet-cerceve`
- `tas-yemini-muhur`
- `yetenek-baglanti-cizgi`, `yetenek-dugum-aktif/pasif`
- `karakter-karti@halk`
- `ors-ocak-sahne`, `ors-basari-madalyon`
- `portre-madalyon-cerceve`
- `ilerleme-bari-cerceve`, `yetenek-yuva-cerceve`, `yuva-kilitli-kapak`

| Kod | Ekran + ID | İstenen (grup) | Mevcut aday | 144'ten |
|---|---|---|---|---|
| A01 | ORTAK pencere arkası aydınlık halk sahnesi (bütün pencereler; G1–G5 Tur 3 ortak notu, Tur 2 ortak bulgusu) | Gündüz aydınlık başkent manzarası, gece tonu yok | `sahneler/baskent_elentha.webp`, `baskent_kragmir.webp` (1600×892), `img/kd/sehir/*/sahne.webp`. Koyuluk modal karartmasından ya da saat tonundan geliyor olabilir; G5 karartmayı yalnız kendi modallarında azalttı. **Grafik açığı kanıtlanmadı.** | 0 |
| A02 | Buyuk_Ors 019/020 dövme ocağı | Örs + kor ocağı + kıvılcım, orta bölge sade (G1 Yüksek) | `ek:ors-ocak-sahne` 1024×576 (örs + kemerli ocak + mangallar; referansa çok yakın, KULLANILMIYOR); `Ortak_ors_ocak_sahne_zemin` kullanılıyor ama örs yok | 2 |
| A03 | Buyuk_Ors 019/020 yükseltme oku + yüzde madalyonu | 320×96 alfa | `ortak:ors-basari-madalyon` (kullanılmıyor), `ors-donusum-oku` (kullanılıyor) | 2 |
| A04 | Kader_Carki 033 (Elentha) çark kompozisyonu (G5 Yüksek) | Rünlü çark 1024² | `ek:kader-carki-govde` 640², `merkez` 224², `ibresi` 192²; referans çarkıyla aynı üslup, KULLANILMIYOR. Kragmir göbeği V15-015'te. | 1 |
| A05 | Yetenekler_Agac 107/108 kemerli pano + bağlantı oku | Pano 480×640, bağlantı 64² | `ek:karakter-karti@sancak/@ocak` (kemerli niş, 336×512 / 299×512), `ek:yetenek-baglanti-cizgi`, `yetenek-dugum-*` | 0 (kusurlar V15-003'te sayıldı) |
| A06 | Tas_Yemini 097/098 kemerli niş, kaide, taç ışığı; parşömen bilgi paneli | 520×720 | `ek:karakter-karti@halk`, `ek:tas-yemini-muhur`, `ek:parsomen-sayfa` | 2 |
| A07 | Vahran_Destani 101/102 parşömen bölüm paneli + ödül yuvası | 1100×460 9 dilim | `ek:parsomen-sayfa` 768×576, `ek:destan-kitap-cerceve` 896×479 | 2 |
| A08 | Posta 075/076 yıpranmış parşömen + mühürlü zarf | 800×700 9 dilim; zarf 96² | `ek:parsomen-sayfa`; `p25-a-png.js` `zarf` (214×158 mühürlü zarf), `n_zarf` | 2 |
| A09 | Premium 077/078 kademe taçları + kademe kart çerçeveleri (G1 Orta) | Taç 256×160, çerçeve 9 dilim | `p24` `k_sancak_crown_*` (≈200×145), `k_ocak_crown_*` (≈100×74, küçük: yalnız Kragmir taçları yetersiz olabilir); `p25-a` `kart_bronz/celik/altin`; `v13 premium-*-arma` | 2 |
| A10 | Savas_Ici_Minimum_HUD 085/086 ilk iki yetenek simgesi (G2 Yüksek) | Parlak boyalı 64² | `gorsel-y-temel.bin` `w_basic`, `w_k1`… 112² boyalı. Koyuluk bekleme kaplamasından olabilir (B3_DEVAM "mevcut varlıkla çözülebilir"). | 2 |
| A11 | Karakter_Secme 039/040 taçlı altın logo + süslü kart/panel çerçevesi | Logo 480×200; 9 dilim | `p23-acilis-png.js` `logo` (900×336, sancaklı KORANT logosu), `amblem-glif` `logo`; `ek:karakter-karti@halk`, `v13 ic-kart`, `odul-plakasi@halk` | 4 |
| A12 | Ortak_Yukleme 066 süslü uçlu çubuk çerçevesi | 1200×64 3 dilim | `ortak:ilerleme-bari-cerceve`, KD `cubuk-ilerleme-*` | 1 |
| A13 | Bildirimler 017/018 kanatlı başarım rozeti | 128² | `ek:basarim-rozet-cerceve`, `ek:meydan-rutbe-cerceve` (kanatlı) | 2 |
| A14 | Cevrimici_Oduller 021 kademe sandıkları (Elentha) | 4 kademe + hazır | `p25-b` `onl_altin/onl_gumus/onl_suslu` + `ek:odul-sandigi-acik/kapali` = 4 farklı sandık + açık durum | 2 |
| A15 | Klan_Obasi_HUD 045/046 (ayrıca Baskent 015/016, Yemin_Pazari 105/106) dock simgeleri | 6 simge, 192² | KD `simge-<karakter\|canta\|gorevler\|klan\|kervan>-<sancak\|ocak>` (halk varyantlı), `v51-hud21` `d_*` | 2 |
| A16 | Menu_Cekmecesi 053/054 satır glifleri | 10 glif, 96² | `p23-anaekran` `glif-*` (10 adet, 64²), `amblem-glif` 96² | 0 (V15-001'de sayıldı) |
| A17 | Arkadaslar 005/006 kalkan biçimli boş durum kartı + el sıkışma madalyonu | 520×480 9 dilim | `ek:odul-plakasi@sancak/@ocak` (kalkan biçimli 280×360), `p25-b` `fr_madalyon` (el sıkışma) | 2 |
| A18 | Tuccar_Halvor 099/100 yuvarlak madalyon portre (G1 Düşük) | 256² | `halvor-yuz.webp` + `ortak:portre-madalyon-cerceve` | 2 |
| A19 | Ahir_Ic_Mekan 001/002 seçili binek vitrini | 900² | `gp-p28-ahir.js` 6 × 512² boyalı binek (at, şahin, aslan / kurt, domuz, ejder) mevcut; sahnede gösterilmiyor (yerleşim) | 2 |
| A20 | Han 029 (Elentha) yakın plan hancı | 900×1100 | `gp-p28-han.js` `han_hanci` 512² (insan hancı, yakın plan) | 1 |
| A21 | Sohbet 093/094 ifade düğmesi simgesi (G3 Düşük–Orta) | 96² | Boyalı ifade simgesi yok. Ancak referans üst yarısında ifade düğmesi görünmüyor. Önce kit düğmesi ya da `amblem-glif` ailesiyle denenir; düğme kaldırılmaz. | 2 |

### EK-B. Elenen: mevcut varlıkla çözüldü, yerleşim, veri ya da kimlik koruması

| Kod | Kalem (ekran, ID) | Gerekçe | 144'ten |
|---|---|---|---|
| B-01 | Yakut_Al 103/104 paket görselleri (G1 Tur 3 "Yüksek") | `js/gp-p27-yakut.js`: avuç, kese, sandık, küp, hazine, hakan; 6 × 454–512 px, içerik referansla aynı. Kusur kartta görsel boyu/yerleşimi. **G1 ile görüş ayrılığı.** | 2 |
| B-02 | Balik_Tut 011/012 göl sahnesi + 1 px iç çerçeve | `sahneler/sahne_balik_tutma.webp` 1376×768 (gece gölü, iskele, fener) = referans. Şerit kadrajı yerleşim; iç çerçeve mevcut kit kart çerçevesiyle. | 4 |
| B-03 | Han 029/030 içecek simgeleri | `gp-p28-han.js` 4 × 256² boyalı içecek (kadeh, kupa, şişe, çorba) mevcut. Küçük ve çerçevesiz gösterim yerleşim. | 2 |
| B-04 | PVE_Zindanlar 073/074 zindan kart/önizleme görselleri | `sahneler/zindan_*.webp` (5) mevcut; G2 Tur 3 "Düşük". Büyük önizleme yerleşim. | 2 |
| B-05 | Savas_Oncesi_VS 087/088 düşman kartı arka planı | Bölge sahneleri `sahneler/savas_{vahran_ovasi,kul_gecidi,kizil_bahar,sisli_cukur}.webp` mevcut. | 2 |
| B-06 | PVE_Bolgeler 069/070 bölge küçük resimleri ve manzara şeridi | G2 Tur 2: `sahneler/savas_*.webp` ile çözüldü. | 4 |
| B-07 | Savas_Sonucu_Zafer 089/090 Örs Tozu siyah kare | Çözüldü: `--c-toz` (G2). | 2 |
| B-08 | Iksirci_Maelis 031/032 başlık NPC ikonu | Çözüldü: `img/ik/gorsel/maelis-yuz.webp` (G1). | 2 |
| B-09 | Buyuk_Ors 019/020 çanta yuvası derece çerçeveleri | `slot_rarity_*` dereceye göre uygulanıyor; turuncu görünen yuvalar gerçekten Eşsiz (G1: "kusur değil, veri"). | 2 |
| B-10 | Ogretici_Orman 063/064 rünlü diyalog çerçevesi | Çözüldü: `--k-frame`, `--k-btn1`, `--k-close` (G4 "mevcut varlıkla çözüldü"). | 2 |
| B-11 | Ayarlar_Grafik_Onizleme 007/008 önizleme vitrini (Elentha salon / Kragmir avlu) | G4 Tur 3 "mevcut taht salonu + 2B karakter ile çözüldü". Kragmir ten doğrulaması K-3(d)'de. | 3 |
| B-12 | Profil 079/080 armalı başlık; Promosyon_Kodu 081/082 bulanık amblem | Çözüldü: `--amb-sancak/ocak` (G1, G3). Kanatlı tepe süsü V15-001'dedir. | 4 |
| B-13 | Pencere çerçevesi aile uyumsuzluğu: Han 029/030 (farklı Elentha telkâri, iri Kragmir dikenleri), Ayarlar 007/008 (yoğun kemer ve kafatası süsü) | Ortak çerçeve mevcut (`--v13-ana-cerceve`, `--k-frame`); ekran seçicisiyle değiştirilir. Yeni çerçeve gerekmez. | 4 |
| B-14 | Ortak ikincil düğme ve panel (gri taş düğmeler) | Çözüldü: `--v13-buton-ikincil/birincil/devre-disi`, `--k-card*`, `--v13-ic-kart` (G1–G5). | 0 |
| B-15 | "Eşya ikonlarının parlak seti" (G1 ortak notu) | Eşya ikonları korunur (kimlik). Parlaklık CSS ile çözüldü (G1 "çanta simgeleri aydınlatıldı"). | 0 |
| B-16 | Basarimlar 013/014 satır eşya simgeleri soluk gri | Eşya ikonları korunur. Soluk görünüm "eksik" durumunun gösterimi (CSS). | 2 |
| B-17 | Kader_Carki 033/034 parça görselinin keskin kenarı | CSS maske ya da vinyet (yerleşim). | 2 |
| B-18 | Meydan_Sezonu 061/062 ödül kartları | Çözüldü: `--v13-odul-plakasi` + 32 px simge (G3). Parçalar `p24 gem_*` ile mevcut; sandık V15-014 ve A14'te. | 2 |
| B-19 | Posta 075/076 ek çipleri | Çözüldü: simgeli kart (G3). Simgeler `v13 ikon-*`. | 2 |
| B-20 | Diyar_Haritasi 023/024 harita "koyu, bulanık" | `sahneler/diyar_haritasi.webp` 1376×768 parşömen harita (karlı Elentha, volkanik Kragmir, pusula, "Vahran Diyarı" şeridi) referans içeriğiyle aynı. Kusur pencere içindeki ölçek ve kadraj (yerleşim). | 2 |
| B-21 | Duyurular 027/028 duyuru türü simgeleri | `p25-a` `m_yildiz`/`m_boru` 128² boyalı mevcut. Ekran Tur 2'de 85, Tur 3 tahmini 86; G4 Tur 3 V15 istemedi. | 2 |
| B-22 | Menu_Cekmecesi 054 sol üst tek taraflı diken | Mevcut 9 dilim çerçevenin kullanımı (CSS). | 1 |
| B-23 | Yemin_Pazari_HUD 105/106 konum çipi | Yerleşim (667'de yer yok, G5). | 0 |
| B-24 | Klan_Obasi_HUD | G3 ve G5 JSON'unda aynı iki kayıt mükerrer (146 − 144). Tek kez A15'te sayıldı. | — |

**Tur 3 bağımsız puanına bağlı:** Bu kalemler için Tur 2 puanlamasında grafik kusuru yok; yalnız ajan önerisi var. Ana listeye alınmadı.

- **B-25 Kristal_Nobeti 049/050:** parlak kristal afişi (4:1) ve ödül sandığı simgesi. Mevcut: `sahneler/banner_kristal_nobeti.webp`, `ek:odul-sandigi-*`.
- **B-26 Karakter_Olusturma 037/038:** kalın oymalı yan panel çerçevesi; cinsiyet/renk seçici çerçeveleri.
- **B-27 Ortak_Sunucu_Secimi 065:** sütun başlıkları yazısız panel görseli. `p23-acilis` `panel` başlıkları rasterde ≈10 px.
- **B-28 Balik_Tut 011/012:** "Kovan" kova/sepet simgesi, 128² (mevcut glif yok).

Tur 3 puanı bu ekranlarda grafik düşümü gösterirse ana listeye eklenirler.

## 8. Eski 144 kusur → V15 eşleme özeti

| Hedef | Kusur | Not |
|---|---|---|
| Ana liste V15-001…020 | **54** | 20 satır. En kalabalık satırlar: V15-001 (11), V15-006 (6), V15-007 (6), V15-010 (4). |
| EK-A koşullu (mevcut aday denenecek) | **35** | A01–A21. Aday yetmezse tanımıyla ana listeye taşınır. |
| EK-B elenen | **48** | Çözüldü 21; yerleşim veya mevcut varlık 23; kimlik/veri koruması 4. |
| §6 kullanıcı kararı | **7** | K-1: 4, K-3: 3 |
| **Toplam** | **144** | 54 + 35 + 48 + 7 |

EK-B'deki 48 kusurun ayrıntısı:
- **Çözüldü (21):** B-06, B-07, B-08, B-10, B-11, B-12, B-18, B-19.
- **Yerleşim veya mevcut varlık (23):** B-01…B-05, B-13, B-17, B-20, B-21, B-22.
- **Kimlik/veri koruması (4):** B-09, B-16.

144 kusur 144 görsel demek değildir. Ana listedeki 20 satırın toplam parça sayısı, isteğe bağlılar hariç yaklaşık 95 görseldir. Bu sayı satırlardaki adetlerin toplamıdır; kesin sayı dondurmada çıkarılır.

**Ekran ↔ ID:** Raporlardaki bütün ekran adları `B3_DALGA_PLANI.csv` içinde bulundu; **"ID bulunamadı" kalan ekran yok**. Ad eşlemesi gerektirenler:

| Raporlardaki ad | CSV adı | ID |
|---|---|---|
| "Meydan Şan Dükkânı" (G3) | `Meydan_San_Divani` | P35-059/060 |
| "Savaş Öncesi VS" | `Savas_Oncesi_VS` | P35-087/088 |
| "Savaş İçi HUD" | `Savas_Ici_Minimum_HUD` | P35-085/086 |
| "Takvim (Yedi Gün)" | `Takvim_Yedi_Gun` | P35-095/096 |
| "Rehber" | `Ansiklopedi_Rehber` | P35-003/004 |

## 9. Üreticiye teslim biçimi önerisi

- **Tek toplu teslim:** tek ZIP ve `V15_MANIFEST.csv`. Manifest sütunları:
  - dosya adı, V15 satır no, anahtar, hedef paket/modül (§3 son sütun)
  - piksel ölçü, alfa var/yok, 9 dilim payları (üst/sağ/alt/sol px)
  - SHA-256, üretici (GPT/Gemini), referans yolu (cift2 üst yarı), halk
- **Dosya adı kalıbı** (`tools/p35/v13_paketle.mjs` kuralı): `<Elentha|Kragmir|Ortak>_<anahtar_alt_çizgili>_v15[_9slice].webp`.
  - Paketleyici `_vNN` ve `_9slice` eklerini atar ve `_` karakterini `-` yapar. Bu yüzden **anahtar mevcut parçalarla çakışmamalı** (ör. `kader-carki-merkez` var; `kader-carki-goz-merkez` kullanılmalı).
  - V13 dışı hedefler (KD, `gp-p28-han.js`, `p25-*`, `p23-*`, `amblem-glif`) için aynı kök ad kullanılır. Anahtar, modüldeki mevcut adlandırmaya uyarlanır (ör. `img/p28/han_hanci_kragmir.webp`, `onl_altin_ocak`, `simge-bilegi-kaba`).
- **Biçim:**
  - Ana kopya PNG: sRGB, 8 bit; alfalı olanlarda düz (premultiplied olmayan) alfa.
  - Entegrasyon kopyası WebP: alfalı parçalarda alfa korunur; opak sahneler kayıplı.
  - Kalite ve bayt sonucu entegrasyonda **ölçülecek**; eşik tahmin edilmedi.
  - Opak sahnelerde alfa kanalı olmaz.
- **Ölçü:** Tablodaki teslim ölçüsü = 880×406'daki CSS görünür ölçünün en az 2 katı.
  - 9 dilim parçalarda köşe süsü kare ve kenarlar tekrarlanabilir/uzatılabilir olmalı. Payları manifestte yazılır.
  - Simgelerde kenara en az %6 şeffaf güvenlik payı bırakılır.
- **İçerik kuralları:** §1 aynen geçerlidir.
  - Metin, logo yazısı ve rakam gömülmez.
  - Tam ekran raster maket yok.
  - Kragmir figürleri yeşil tenli ork olur; Elentha mavi-altın insan.
  - Altın az kullanılır, üslup sade ve gerçekçi olur. Özgün arma, karakter ve sahne kimliği korunur.
  - Her satır için halk farkı sütunundaki sürüm sayısı aynen üretilir.
- **Entegrasyon (Batu):**
  1. Parçalar `_tasarim/p35-v13/kit/`'e ya da ilgili kaynak modüle konur.
  2. Gerekirse `EK`/`HALK_EK` önekleri genişletilir.
  3. `node tools/p35/v13_paketle.mjs` → `node tools/paket/paketle.mjs` → `node test/statik/dosya_siniri.mjs oyun-son` (≤511, beklenen 492 + 0).
  4. Bayt, ZIP ve açılış yükü ölçülür.
  5. İki halk, 880×406 ve 667×375 kabul çekimi alınır.

---
*Taslak notları (dondurmadan önce kapatılacak):*
1. Tur 3 `tur3_puan.json` geldiğinde öncelikler bu puanlara göre yeniden sıralanacak.
2. EK-A kalemleri mevcut adayla denenecek; yetmeyenler ana listeye taşınacak.
3. B-25…B-28 Tur 3 puanına göre karara bağlanacak.
4. Tur 3 kabul çekimi yolları bağlanacak.
5. K-1…K-4 kararları işlenecek.
