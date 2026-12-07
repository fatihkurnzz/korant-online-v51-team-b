# V15 grafik ihtiyaç listesi — tekilleştirilmiş (B3)

> **07.12.2026 — SON DEVİR YÜRÜRLÜK NOTU (`BATU_SON_DEVIR_HAZIRLIK.md` §3, §4, §6):** V15 üretimi TAMAMLANDI — 31 kalem, 206 WebP; son teslim `KORANT_V15_GEMINI_NIHAI_TESLIM (1).zip`, 29.013.384 bayt, SHA-256 `28b5b8460f36c4a42fead8c1decf63a76ac0f8e7033b15fa2e7a51e034cd4953` (Batu ortamında doğrulandı: manifest 365/365, CRC hatası 0; `BATU_DEVIR_MAKBUZU.md` "Son birleşik devir" bölümü). **Yeni üretim talebi yok;** yalnız onaylı son ZIP entegre edilir. Aşağıdaki "GPT/Gemini'ye gider", "liste" ve iki-Fable ifadeleri tarihsel kayıttır. Çevrimiçi oyuncu listesi beklentisi (K-12/U-2/O-4) kullanıcı kararıyla yürürlük dışıdır: liste kaldırılır, sohbet ve Çevrimiçi Ödüller korunur. K-1…K-12 için geçerli karar/sınır §6 tablosunun son iki sütunundadır. Tarihî puanlar ve ham kanıt değiştirilmedi.

**Durum: DONDURULMUŞ (Tur 5 sonrası).** Bu belge yalnız bir istek listesidir; Batu yeni grafik üretmez. Liste GPT/Gemini'ye **tek toplu liste** olarak gider (P5 §6 madde 6). B3 bu dondurmayla KAPANMAZ; kabul verilmedi.

- Dal / SHA: `team-b/batu-devam`, HEAD `a6fab73` (B3: Tur 5 dondurulmuş paket). Tarih: 07.12.2026.
- Puan kaynağı: `tur5_puan.json` (108 ekran; Tur 5 bağımsız puanlama). Not: bu dosya çalışma ağacında, bu belge yazılırken **henüz commit edilmemişti** (`git status`: izlenmeyen).
- Öncelik girdisi: `tur5_puan.json` içindeki 170 `tur: grafik` kusuru (toplam düşüm 601 puan) + `tur5/raporlar/g1..g5_tur5_RAPOR.md` §6 ve `entegrasyon_tur5_RAPOR.md` §3.
- "Mevcut varlıkla çözüldü" girdisi: `tur4/raporlar/g1..g5_tur4_RAPOR.md` §6, `tur4/ortak_katman_OZET.md`, Tur 5 grup/entegrasyon raporları.
- Önceki taslak (`7215968`, Tur 3 tahminine dayalı 20 satır) bu belgede yeniden sıralandı; eski V15-0xx numaraları satırlarda "eski" olarak anılır.
- Referans: özgün 1536×864 P35 ve V13/V14 Drive klasörüne erişim **BLOCKED** (`BATU_DEVIR_MAKBUZU.md` §5). Bütün referans karşılaştırmaları küçültülmüş çiftlerden yapıldı: `devir/cift2/<Ekran>_<Halk>.jpg` üst yarısı ve kabul çiftleri (`t3_kabul/ref`, 108; depo dışı scratchpad). Özgüne bağlı nihai karşılaştırma yapılamadı.

---

## 1. Korunacak kimlik ve kısıtlar (üreticiye de aynen verilecek)

- **Korunur, yeniden yorumlanmaz:** 42 özgün sahne; özgün karakterler (Halvor, Maelis, Yashka, Edran, Volgar, Thrak…); eşya ikonları; armalar (`img/v51_armalar/amblem_elentha_g8.webp`, `amblem_kragmir_g8.webp`); özgün hikâye, adlar ve mekanik; açılış müziği.
- **Halk kimliği:** Elentha = mavi/altın, insan, kartal arması. Kragmir = kızıl/demir, **YEŞİL tenli ork**, kızıl göz arması. Kragmir'de gri, siyah, turuncu ya da kahve ten kabul edilmez.
- **Biçim:** Tam ekran raster maket istenmez. Menüler gereksiz yere tam ekran olmaz. **Görsele metin gömülmez** (başlık, sayı, logo yazısı dahil); bütün yazılar HTML'de kalır.
- **Üslup:** Sahnelerde tek parça boyanmış kompozisyon (ayrık sprite yığını değil); sade, gerçekçi, az altın. P35 referansına olabildiğince birebir.
- **Kapsam:** Ana listeye yalnız Tur 5 bağımsız puanında grafik düşümü olan ya da Tur 5 grup/entegrasyon raporunda V15 olarak yazılan kalemler girer. Mevcut varlıkla çözülenler §5'te, kullanıcı kararına bağlılar §6'da, mevcut adayla önce denenecekler ve elenenler §7'dedir.

## 2. Bütçe (yayın dosya sınırı)

| Ölçü | Değer | Kaynak |
|---|---|---|
| Yayın sınırı | 511 dosya | `docs/fable/DOSYA_SINIRI.md` |
| Ölçülen yayın kümesi | **492** dosya | `node test/statik/dosya_siniri.mjs oyun-son`, HEAD `4c570dc` (Tur 3 paketi). **Tur 5 paketi (`a6fab73`) için bu belgede yeniden ölçülmedi.** |
| Boş yuva | 19 (Tur 3 ölçümüne göre) | 511 − 492 |
| Arşivle bayt eşitliği | doğrulanmadı | `_tasarim/arsiv` bu ağaçta yok; PASS sayılmaz |

**Kural: V15 yeni yayın dosyası AÇMAZ (hedef +0).** Varlıklar mevcut gömülü yollara eklenir:
1. **V13 kit paketleri** `img/p35/v13-{sancak,ocak,ortak,ek}.bin` — üretici `tools/p35/v13_paketle.mjs`, girdi `oyun-son/_tasarim/p35-v13/kit/<Elentha|Kragmir|Ortak>_<ad>_vNN[_9slice].webp`; büyük/ekrana özel parçalar için betikteki `EK`/`HALK_EK` öneklerine ekleme.
2. **KD paketleri** `js/kd-png.js` → `img/ik/kd-{sancak,ocak,ortak}.bin` (`--kdg-<anahtar>`).
3. **Yayındaki ekran modülleri** (`gp-p28-han.js`, `p25-b/c-png.js`, `p23-anaekran/maden/taht-png.js`, `amblem-glif-png.js`) — yeni anahtar +0 dosya.
4. **Var olan dosyanın yerinde değişimi** (+0) — özgün sahne/iç mekân dosyalarında yalnız K-4 kullanıcı kararıyla.

**Uyarı:** `tools/paket/paketle.mjs` IKILI tablosunda `tur: 'dosya'` olan kaynaklara (KAR, PORTRE, P24, GORSEL dosya anahtarları) eklenen her görsel +1 yayın dosyasıdır; V15 bu kaynaklara yeni anahtar eklemez.

**Bayt ve ZIP etkisi: ÖLÇÜLECEK** (tahmin yazılmadı): entegrasyondan sonra `paketle.mjs` → `dosya_siniri.mjs` (≤511) → yayın baytı → ZIP parça ≤30.000.000 → açılışta inen paketlerin bayt artışı B4'e ayrı kalem.

## 3. Ana tablo (Tur 5 bağımsız puanına göre)

**Öncelik ölçütü:** skor = etkilenen ekran sayısı × o satıra düşen toplam Tur 5 grafik düşümü (`tur5_puan.json`, `tur: grafik`, `dusum` toplamı).
- **Yüksek:** skor ≥ 100
- **Orta:** 20 ≤ skor < 100
- **Düşük:** skor < 20 (Tur 5 puanında düşümü olmayan, yalnız grup raporunda V15 diye yazılan kalemler dahil; skor 0)

Ekran adları `<Ekran>` = P35 kimliği iki halk için (ör. 007/008 = Elentha/Kragmir). "E" = Elentha, "K" = Kragmir. Ölçüler: Tur 5 puanlayıcısının `istenen_grafik`/`boyut` alanı; teslim önerisi 880×406'da görünür boyun en az 2 katıdır.

| No | Grafik / amaç | Kullanılan ekran(lar) (P35) | Halk farkı | Ölçü · oran · şeffaflık | Parça | Mevcut varlık neden yetmiyor | Öncelik (gerekçe) |
|---|---|---|---|---|---|---|---|
| **V15-01** | **ORTAK — pencere arkası halka özgü başkent sahnesi / sahne kadrajı.** Gündüz aydınlık; Elentha mavi sancaklı beyaz şehir/pazar meydanı, Kragmir lav ışıklı kale/pazar. Pencere kenarlarında görünecek; orta bölge sade (pencere altında kalır). | Ansiklopedi_Rehber K 004 · Ayarlar_Grafik_Onizleme 007/008 · Balik_Tut 011/012 · Diyarin_Hali 025/026 · Menu_Cekmecesi 053/054 · Premium 077/078 · Promosyon_Kodu 081/082 · Takvim_Yedi_Gun 095/096 · Tuccar_Halvor 099/100 · Vahran_Destani 101/102. Ayrıca G1 Tur 5: tam ekran pencerelerde (Pazar, Çanta, Yakut) sahne kadrajı. | AYRI (E/K) | 16:9, 2340×1080 opak (çoğu kayıt; Diyarin_Hali ve Takvim kayıtları 1760×812) | 2 (+ isteğe bağlı 2 pazar meydanı varyantı; Halvor kaydı) | Tur 4 ortak katman `sahneler/baskent_elentha.webp` / `baskent_kragmir.webp` + %14–36 perde kullanıyor (`tur4/ortak_katman_OZET.md` md. 1). Tur 5 puanlayıcısı aynı ekranlarda hâlâ "jenerik dağ köyü/kaya, halk başkenti değil" diyor. Mevcut sahnenin mi kadrajın mı yetmediği bu belge için doğrulanmadı. Özgün sahneler korunur → ek varlık istenir, mevcut dosya değişmez. | **Yüksek** (19 ekran × 68 = 1292) |
| **V15-02** | **ORTAK — boyalı ödül/kaynak simge seti** (eski V15-006'yı kapsar): akçe yığını, yakut yığını, XP kalkanı, madalya, sandık, 7. gün büyük sandığı, örs, nal, külçe, Kaba/İnce/Usta/Usta İşi Bileği Taşı, Uğur Muskası, Örs Tozu kesesi. Kuşanım eşya ikonu DEĞİL. | Kader_Carki 033/034 (dilim ödülleri) · Meydan_Marketi 057/058 · Meydan_Sezonu 061/062 · PVE_Dunya_Baskini 071/072 (baraj ödülleri) · Savas_Sonucu_Zafer 089/090 · Takvim_Yedi_Gun 095/096 · Vahran_Destani 101/102 (ödül döşemeleri). Ayrıca G1 Tur 5: Halvor ürün simgeleri; G2 Tur 5: Kristal Nöbeti sandık simgeleri. | ORTAK | 1:1; kayıtlarda 72–160 px şeffaf istendi; teslim 256×256 alfa, koyu çerçeveye oturur (beyaz zemin yok) | ~15 | Mevcut `v13 ikon-*`, `p24 gem_*` ve `ri()` simgeleri düz/küçük glif; Kader Çarkı dilimlerine Tur 5 entegrasyonunda mevcut simgeler kondu (`entegrasyon_tur5` §1) ama puanlayıcı "çok küçük (~%15 dilim)" diyor. Eşya ikonları korunur; Zafer kaydındaki "eşya ikonları" isteği karşılanmaz. Vahran kaydındaki parşömen paneli için önce mevcut `ek:parsomen-sayfa` denenir (§7 A07). | **Yüksek** (14 × 64 = 896) |
| **V15-03** | **ORTAK — bel üstü kahraman/rakip portre seti; Kragmir'de yeşil tenli ve birbirinden farklı orklar** (eski V15-007). VS kartı, Meydan rakip kartı, Otağ adayı, sıralama yüzü ve HUD oyuncu portresi aynı kaynaktan kırpılır. | Meydan_Dovus 055/056 · Savas_Oncesi_VS 087/088 · Kral_Otagi 047/048 (adaylar) · Siralama 091/092 · Baskent_Ana_Ekran_HUD K 016 · Yemin_Pazari_HUD K 106 · Klan_Obasi_HUD K 046 · Karakter_Olusturma K 038 (portre şeridi) | AYRI (Kragmir yeşil ten, kızıl/demir zırh) | 3:4 bel üstü, teslim 640×854 alfa, alt kenar solmalı. Kayıtlardaki kırpımlar: Meydan 300×360, VS 400×300, HUD 256×256 daire, Otağ/Oluşturma 96×96 | 16 (4 sınıf × 2 cinsiyet × 2 halk) | `portre-png.js` erkek büst 192², kadın yalnız tam boy; Kragmir büstleri koyu gri (K-3c). Tur 5: Meydan'da "aynı portre iki rakipte tekrar", "Kragmir etiketli rakipler soluk tenli elf/insan"; HUD "yeşil tenli ork okunmuyor". Özgün karakterler (Thrak, Yashka) bu satırda değil → §6 K-3. Var olan `portre-png.js` anahtarlarının içeriği değişecekse K-3 onayı gerekir; varsayılan yeni anahtar. | **Yüksek** (12 × 54 = 648) |
| **V15-04** | **ORTAK — eşya yuvası seti:** nadirlik renkli yuva zemini (gri/yeşil/mavi/mor/altın), yuva içi parıltı, ödül/ek yuvası çerçevesi, kuşam yuvası silüet ikonları. Eşya ikonlarının kendisi değişmez. | Bagimsiz_Canta 009/010 · Buyuk_Ors 019/020 · Oyuncu_Pazari 067/068 · Posta 075/076 (ek yuvası) · Profil 079/080 (boş ekipman silüetleri) | ORTAK | Zemin ~96×96 (Pazar listesi ~48×48) şeffaf → teslim 192×192 alfa; ek çerçevesi 80×80 9-dilim; silüet 48×48 şeffaf → teslim 96×96 | 5 zemin + 1 parıltı + 1 çerçeve + 13 silüet (eski K-1 tanımındaki 13 kuşanım yuvası) | Derece çerçevesi `slot_rarity_*` ve Profil'de `--v13-oyma-yuva-slot` (G3 Tur 4) kullanılıyor; Tur 5 puanlayıcısı "koyu gri/kahve zemin üstünde düşük kontrast, nadirlik renkli yuva yok", Posta "çerçevesiz düz karolar", Profil "silüetler çok soluk". "Daha parlak eşya ikonları" isteği korunan varlık nedeniyle karşılanmaz. | **Yüksek** (10 × 38 = 380) |
| **V15-05** | **ORTAK — süslü 9 dilim panel/kart çerçeve seti** (halk tonlu): oluşturma sağ paneli, ödül kartı + kart üstü başlık plakası, dalga kartı, boş durum kartuşu, rün oymalı diyalog üst bandı (halk amblemli). | Karakter_Olusturma 037/038 · Cevrimici_Oduller 021/022 · Savas_Oncesi_VS 087/088 · Arkadaslar 005/006 · Ogretici_Orman 063/064 | Panel, kartuş, bant AYRI; ödül kartı ve dalga kartı ORTAK (renk tonlu) | Panel 400×900; kart ~180×280; dalga 160×60; kartuş ~520×260; bant 1600×60 — hepsi şeffaf 9-dilim | 9 (panel 2, kart 1 + plaka 1, dalga 1, kartuş 2, bant 2) | Kit çerçeveleri (`--v13-ana-cerceve`, `--k-frame`, `--v13-ic-kart`, `ek:odul-plakasi@halk`) mevcut; Tur 5 puanlayıcısı bu ekranlarda "düz koyu kutu / düz dikdörtgen" diyor. Hangi mevcut çerçevenin bu ekranlarda kullanıldığı bu belge için doğrulanmadı → entegrasyondan önce mevcut kitle denenir (Arkadaşlar için §7 A17). | **Yüksek** (10 × 32 = 320) |
| **V15-06** | **ORTAK — pencere tepe arması / tepelik** (eski V15-001): başlık plakasının üstünde tek, merkezi, kanatlı halk arması. Özgün `amblem_*_g8` temel alınır; yeni arma icat edilmez. | Ayarlar_Grafik_Onizleme 007/008 · Balik_Tut 011/012 · Promosyon_Kodu 081/082 · Cevrimici_Oduller E 021 | AYRI (2) | ~2:1 ile ~10:1 arası istendi (900×90 tepelik, 600×90 kartuş, 200×120 arma); teslim önerisi 384×192 alfa + gerekirse yatay tepelik şeridi | 2 (+2 isteğe bağlı şerit) | Tur 4 ortak katman `--amb-sancak/ocak` madalyonunu (30/24 px) başlığa koydu; Tur 5 puanlayıcısı "tek merkezi amblemli tepelik / büyük halk arması yok, amblem küçük" diyor. | **Yüksek** (7 × 18 = 126) |
| **V15-07** | **ORTAK — HUD sol kısayol ikon seti** (posta, bildirim, karakter, kalkan, ayar, yardım, görev, etkinlik); yüksek kontrastlı, yuvarlak düğmeye oturur. | Baskent_Ana_Ekran_HUD 015/016 · Yemin_Pazari_HUD 105/106 · Klan_Obasi_HUD 045/046 | ORTAK | 1:1; 64×64 ile 96×96 şeffaf istendi; teslim 192×192 alfa | ~8 | KD `simge-*-<halk>` ve `v51-hud21 d_*` mevcut (§7 A15); Tur 5: "altın üstüne altın, ilk düğme boş disk, işlevler ayırt edilemiyor". Kontrastın bir kısmının CSS ile çözülüp çözülemeyeceği doğrulanmadı. | **Yüksek** (6 × 18 = 108) |
| **V15-08** | **Zindan ve bölge kapak görselleri:** 5 zindan için ayırt edici, parlak kart görseli; 4 bölge için geniş afiş + küçük resim; aşama rozeti (normal kalkan + kızıl boynuzlu boss madalyonu; eski V15-009). | PVE_Zindanlar 073/074 · PVE_Bolgeler 069/070 | ORTAK | Zindan 320×120 opak ×5; bölge afişi 1600×400 (4:1) opak ×4; bölge küçük resmi 400×160 opak ×4; rozet 128×144 alfa ×2 | 15 | `sahneler/zindan_*.webp` ve `savas_*.webp` / `--zr1…4` kullanılıyor (G2 Tur 5: bölge bandı, zindan seçim şeridi); Tur 5 puanlayıcısı "neredeyse siyah, ayırt edilemiyor / karanlık, çamurlu". G2 Tur 5: "ayırt edici bölge kapakları; büyük ayrı tanıtım görseli yok". Zindan ganimet ikonları B2 verisine bağlı (O-9), istenmez. | **Orta** (4 × 24 = 96) |
| **V15-09** | **Etkinlik afişleri:** Dünya Baskını için afişi dolduran Kül Ağası Karadun (göğüs üstü, lavlı zırh, sağda metin boşluğu); Kristal Nöbeti için geniş mabet/kristal sahnesi. | PVE_Dunya_Baskini 071/072 · Kristal_Nobeti 049/050 | ORTAK | 4:1 – 3,8:1; 1600×400 ve 1600×420 opak | 2 | `sahneler/banner_dunya_baskini.webp` / `img/ik/gorsel/dunya-baskini.webp`, `sahneler/banner_kristal_nobeti.webp`: Tur 5 "Karadun küçük ve köşede / kristal afişi ince şerit". Hangisinin 42 özgün sahneden olduğu doğrulanmadı; özgünse yerinde değişim K-4'e bağlı, varsayılan yeni anahtar. | **Orta** (4 × 20 = 80) |
| **V15-10** | **Maelis dükkân sahnesi** (tezgâh, raflar, imbik, kurutulmuş otlar; NPC'siz arka plan, mevcut Maelis figürü üstte kalır) + kaideli, parıltılı can/mana iksiri görselleri (eski V15-010). | Iksirci_Maelis 031/032 | Sahne ORTAK (Kragmir kızıl ışık varyantı isteğe bağlı); iksir ORTAK | Sahne ~10:9, 1200×1080 opak (sağ panel) ya da 2340×1080; iksir 256×256 şeffaf | 1 sahne (+1 isteğe bağlı) + 2 iksir | `maelis.webp` yalnız figür; Tur 5: "dükkân sahnesi yok, Maelis düz degrade zemin önünde" (her halkta −10, ekranın en büyük tek düşümü). G1 Tur 4/5: mevcut varlık yok. | **Orta** (2 × 24 = 48) |
| **V15-11** | **Klan:** 5 kilitli tesis illüstrasyonu (Talim Meydanı, Demirhane, Ambar, Gözcü Kulesi, Sancak Salonu) + harita masası başında ön planda klan komutanı NPC (eski V15-019). | Klan 043/044 | Tesis ORTAK; NPC AYRI (E mavi-altın plaka zırh, K ork komutan) | Tesis 160×120 şeffaf ×5; NPC ~900×1080 şeffaf | 5 + 2 | Tesis önizlemesinde `--p25c-f_*` görselleri kullanılıyor (G3 Tur 4); Tur 5 "küçük ikonlu ince çiplere indirgenmiş, çok küçük ve koyu" (önce büyütme denenebilir; yetip yetmediği doğrulanmadı). NPC: "uzakta, koyu deri zırhlı" (E), "küçük ve uzakta" (K); 667'de kesilmesi yerleşim. Elentha karargâhının yerinde değişimi K-4. | **Orta** (2 × 22 = 44) |
| **V15-12** | **Yetenek ağacı panosu:** 3 kemerli sütun arka planı, 3 kök amblem (Saldırı kılıç, Savunma kalkan, Savaş Ruhu sancak), düğüm durum ikonları/çerçeveleri (kilitli/açık/aktif ayırt edilir) (eski V15-003). | Yetenekler_Agac 107/108 | Pano ve amblem AYRI (3 × 2); düğüm ORTAK | Sütun 300×500 opak ×3; amblem 96×128 şeffaf ×3; düğüm 64×64 şeffaf | 12 + 3 | Mevcut adaylar `ek:karakter-karti@halk`, `ek:yetenek-baglanti-cizgi`, `yetenek-dugum-*` (§7 A05); G4 Tur 4 ve Tur 5 V15 olarak yazdı. Tur 5: "sütun arka planları yok; tüm düğümler aynı gri kilitli ikon". Not (formül dışı bilgi): ekran puanı 69/69, Karakter_Ustalik dışında en düşük. | **Orta** (2 × 20 = 40) |
| **V15-13** | **Ateş/kor efekt katmanları:** Örs paneli arkasına kıvılcım/ateş ışığı; zafer ekranına kor/kıvılcım parçacık katmanı. | Buyuk_Ors 019/020 · Savas_Sonucu_Zafer 089/090 | Örs kaydı halk başına; Zafer ORTAK | Örs ~600×400 şeffaf; Zafer 2340×1080 şeffaf | 2–3 | Örs'te `--v13-ors-ocak-sahne` (G1 Tur 4) kullanılıyor; Tur 5 "meşale/kıvılcım atmosferi zayıf", Zafer "kor parçacıklı atmosfer zayıf". CSS/animasyonla karşılanıp karşılanamayacağı doğrulanmadı (ses/animasyon A/V denetimi yapılmadı). | **Orta** (4 × 8 = 32) |
| **V15-14** | **Boyalı hava/zaman simgeleri ve bonus rozetleri** (güneş, şafak, gece, yağmur, poyraz, sis; büyük güneş/ay; bonus rozetleri; Kragmir'e özgü ırk bonusu) (eski V15-018). | Diyarin_Hali 025/026 | Hava ORTAK; ırk bonusu AYRI | Hava 128×128, büyük 256×256, bonus 64×64 — şeffaf | ~13 | `p23-anaekran-png.js` `hava-*` 56² düz glif; Tur 5 "büyük güneş illüstrasyonu ve boyalı bonus ikonları yok; ırk bonusu Elentha ile aynı altın kalkan". | **Orta** (2 × 12 = 24) |
| **V15-15** | **Şan madalyonları:** Can (altın kalp), Saldırı-Büyü (alevli çapraz kılıç), Savunma (kule) (eski V15-008). | Meydan_San_Divani 059/060 | AYRI renk (Kragmir saldırı madalyonu lacivert değil, kızıl/demir) | 256×256 şeffaf | 3 × 2 = 6 | Halka `--v13-portre-madalyon-cerceve` (G3 Tur 4) mevcut; iç ikon düz glif. Tur 5: "parlak altın kalp, alevli kılıç, kule kalitesinde değil". | **Orta** (2 × 12 = 24) |
| **V15-16** | **Başarım koleksiyon kategori kapakları:** Eşyalar, Yaratıklar, Bosslar, Destan (eski V15-004). | Basarimlar_Koleksiyon 013/014 | ORTAK | 1:1; 256×256 şeffaf | 4 | Kapak yok; "düz beyaz glif ikon" (Tur 5). G4 Tur 4/5 V15 yazdı. | **Orta** (2 × 10 = 20) |
| **V15-17** | **Premium kademe taçları + kademe renkli kart çerçevesi** (bronz/gümüş/platin). | Premium 077/078 | ORTAK | Taç 160×110 şeffaf ×3; çerçeve 9-dilim | 3 + 1 (tonlanabilir) ya da 3 | `--v13-premium-bronz/gumus/platin-arma` (kanatlı kalkan) G1 Tur 4'te kullanıldı; Tur 5 "taçlar ve kademeye özgü çerçeve yok, üç kart aynı çerçeve". | **Orta** (2 × 10 = 20) |
| **V15-18** | **Taş Yemini şampiyon vitrini:** ışıklı kaideli dikey çerçeve (kemerli niş). | Tas_Yemini 097/098 | AYRI | 300×420, iç alan şeffaf | 2 | Mevcut adaylar `ek:karakter-karti@halk`, `ek:tas-yemini-muhur` (§7 A06); kullanılıp kullanılmadığı doğrulanmadı. Tur 5: "figür düz gri kutu içine yapıştırılmış gibi". | **Orta** (2 × 10 = 20) |
| **V15-19** | **Han hancıları:** Elentha hancısı yakın plan (bel üstü, kupa elinde); Kragmir yeşil tenli ork hancı yakın plan (eski V15-012) ve kızıl Kragmir sancağı katmanı. | Han 029/030 | AYRI | Hancı 4:5, 900×1100 alfa (E kaydı 2340×1080 sahne istiyor); sancak 200×500 şeffaf | 2 + 1 | `gp-p28-han.js` `han_hanci` 512² ve %22 sahne yakınlaştırması (G5 Tur 4) var; Tur 5 E "hancı uzak planda küçük", K "ork hancı referanstan küçük, kızıl sancak yok". | Düşük (2 × 7 = 14) |
| **V15-20** | **Yükleme iki krallık sahnesi:** beyaz Elentha şehri, lavlı Kragmir kalesi, aradaki köprü, iki sancak; + amblem için yumuşak dış ışıma katmanı. | Ortak_Yukleme 066 | ORTAK | 16:9, 2340×1080 opak; ışıma ~600×600 şeffaf | 2 | Karanlık siluet zemin + büyük logo amblemi; yan şeritlerde `korant-acilis.jpg` bulanık katmanı (G4 Tur 4). Tur 5: "iki krallık sahnesi yok" (−10, tek ekranda en büyük tek düşümlerden). **Amblemin kendisine dokunulmaz** (korunan özgün varlık; §6 K-11). | Düşük (1 × 12 = 12) |
| **V15-21** | **Başarım bildirim rozeti** (kalkan + yıldız). | Bildirimler 017/018 | ORTAK | 64×64 şeffaf → teslim 128×128 | 1 | Mevcut adaylar `ek:basarim-rozet-cerceve`, `ek:meydan-rutbe-cerceve` (§7 A13); Tur 5 "küçük düz yıldız". | Düşük (2 × 4 = 8) |
| **V15-22** | **Elentha taht salonu aydınlık varyantı** (beyaz mermer, mavi-altın; Edran'ın görünüşü korunur) (eski V15-013). | Diyar_Haritasi E 023 · Kral_Otagi E 047 | Yalnız Elentha | 16:9 2340×1080 opak (eski: 2,36:1 1760×746) | 1 | `interiors/elentha/taht-salonu/bg.webp` koyu; Tur 5 "karanlık ve donuk". Yerinde değişim K-4'e bağlı. | Düşük (2 × 4 = 8) |
| **V15-23** | **Karakter Seçme sahne ışığı:** Elentha güneşli balkon/dağ, Kragmir lav ışıklı volkan avlusu. | Karakter_Secme 039/040 | AYRI | 2340×1080 opak | 2 | Tur 5 "ışık bulutlu/soluk". Mevcut sahnenin 42 özgün sahneden olup olmadığı doğrulanmadı (özgünse K-4). | Düşük (2 × 4 = 8) |
| **V15-24** | **Menü çekmecesi satır ikonları** (çerçeveli). | Menu_Cekmecesi 053/054 | ORTAK | 48×48 şeffaf → teslim 96×96 | ~10 | `p23-anaekran glif-*` 64², `amblem-glif` 96² mevcut (§7 A16); Tur 5 "küçük ve düz kutular içinde". | Düşük (2 × 4 = 8) |
| **V15-25** | **Lig arması seti** (Bronz, Gümüş, Altın, Şampiyon; Platin EKLENMEZ) (eski V15-005). | Meydan_Sezonu 061/062 | AYRI (4 × 2) | 256×256 şeffaf | 8 | `--v13-meydan-rutbe-cerceve` çerçeve olarak kullanılıyor (G3 Tur 4); Tur 5 "lig amblemi küçük ve sade". | Düşük (2 × 4 = 8) |
| **V15-26** | **Ahır Elentha sıcak ışık varyantı** (mavi-altın kartal sancakları) (eski V15-020). | Ahir_Ic_Mekan E 001 | Yalnız Elentha | 1760×812 opak | 1 | Tur 5 "soğuk/gri ışık". `interiors/elentha/ahir/bg.webp` yerinde değişimi K-4'e bağlı. | Düşük (1 × 5 = 5) |
| **V15-27** | **Kragmir sandık seti** (dikenli demir, kızıl; kademeler + hazır/açık durum) (eski V15-014). | Cevrimici_Oduller K 022 (eski taslakta ayrıca Takvim 096, Meydan_Sezonu 062) | Yalnız Kragmir | ~160×130 şeffaf → teslim 256×256 | 5 | Kademe sandıkları `onl_*` + `ek:odul-sandigi-*` ile kuruldu (G5 Tur 4) ama Elentha ile birebir aynı. | Düşük (1 × 2 = 2) |
| **V15-28** | **Maden ork madenci** (yeşil ten). | Maden K 052 | Yalnız Kragmir | 600×800 şeffaf (G5 Tur 4: 512×768) | 1 | `p23-maden-png.js` madenci sprite küçük; Tur 5 "ten/haki okunuyor". | Düşük (1 × 2 = 2) |
| **V15-29** | **Savaş HUD Kragmir beceri ikonu** (ork savaşçı). | Savas_Ici_Minimum_HUD K 086 | Yalnız Kragmir | 128×128 | 1 (kaç beceri ikonunun etkilendiği doğrulanmadı) | `gorsel-y-temel.bin` `w_basic`, `w_k1`… (§7 A10); Tur 5 "ilk beceri ikonu mavi zırhlı insan şövalye". | Düşük (1 × 2 = 2) |
| **V15-30** | **Kader Çarkı Kragmir göz göbeği** (Kızıl Göz, dikenli demir) (eski V15-015). | Kader_Carki K 034 | Yalnız Kragmir | 448×448 alfa | 1 | `ek:kader-carki-merkez` amber/altın göbek. Tur 5 puanında ayrı düşüm yok; G5 Tur 5 raporu V15'te tutuyor. Anahtar `kader-carki-merkez` ile çakışmamalı. | Düşük (0 düşüm; rapor dayanağı) |
| **V15-31** | **Sunucu seçimi panelinin metinsiz sürümü** (EN için): "SUNUCU SEÇİMİ / Sunucu Adı / Durum / Nüfus" başlıkları panel görselinin (P23 `PNG.panel`) içine çizili; EN'de Türkçe kalıyor. Başlıklar HTML'de yazılacak. | Ortak_Sunucu_Secimi 065 | ORTAK | Mevcut panelle aynı oran ve ölçü (ölçülmedi) | 1 | DOM'daki `h2.sv-head` gizli ve çevriliyor; görsel içindeki yazı i18n ile değişemez (`entegrasyon_tur5` §3). Tur 5 TR puanında bu kusur yok (EN puanlanmadı). | Düşük (0 düşüm; rapor dayanağı) |

**Satır sayısı: 31** — Yüksek 7, Orta 11, Düşük 13. Bu 31 satıra Tur 5'teki 170 grafik kusurundan **140**'ı (601 düşüm puanından **514**'ü) gider.

## 4. Ortak varlıklar (her biri TEK satır)

| Satır | Hizmet ettiği ekran sayısı (Tur 5 düşümü olan) | Toplam düşüm |
|---|---|---|
| V15-01 pencere arkası başkent sahnesi | 19 | 68 |
| V15-02 ödül/kaynak simge seti | 14 | 64 |
| V15-03 bel üstü portre seti | 12 | 54 |
| V15-04 eşya yuvası seti | 10 | 38 |
| V15-05 9 dilim panel/kart çerçeve seti | 10 | 32 |
| V15-06 pencere tepe arması | 7 | 18 |
| V15-07 HUD kısayol ikon seti | 6 | 18 |

Bu 7 ortak satır 140 ana liste kusurunun düşüm puanının 292/514'ünü taşır.

## 5. Tur 4–5'te MEVCUT varlıkla çözülenler (ana listeden çıkarıldı ya da daraltıldı)

| Kalem (eski kod) | Kullanılan mevcut varlık | Ekran (P35) | Kaynak | Tur 5 durumu |
|---|---|---|---|---|
| Maden boyalı sahnesi (eski V15-002) | `interiors/<halk>/maden/bg.webp` tüneli (raylı galeri, kristal duvar, fener) kaydırılarak; düz toprak şerit gizlendi | Maden 051/052 | G5 Tur 4 §6 | Sahne düşümü yok; yalnız K'da madenci teni (V15-28) |
| Örs dövme ocağı (A02) | `--v13-ors-ocak-sahne` | Buyuk_Ors 019/020 | G1 Tur 4 §6 | Sahne çözüldü; kıvılcım atmosferi V15-13 |
| Premium kademe amblemi (A09, kısmen) | `--v13-premium-bronz/gumus/platin-arma` | Premium 077/078 | G1 Tur 4 §6 | Taç ve kademe çerçevesi hâlâ V15-17 |
| Halvor madalyon portre (A18) | `--v13-portre-madalyon-cerceve` + mevcut Halvor yüzü | Tuccar_Halvor 099/100 | G1 Tur 4 §6 | Portre düşümü yok |
| Gri ikincil düğmeler (Halvor satış; Çanta Kragmir düğmeleri) | `--v13-buton-ikincil` | Tuccar_Halvor, Bagimsiz_Canta | G1 Tur 4 §6, G1 Tur 5 §1 | — |
| Şan simge halkası | `--v13-portre-madalyon-cerceve` | Meydan_San_Divani 059/060 | G3 Tur 4 §6 | İç ikon hâlâ V15-15 |
| Lig arması çerçevesi | `--v13-meydan-rutbe-cerceve` | Meydan_Sezonu 061/062 | G3 Tur 4 §6 | Arma seti V15-25 |
| Profil ekipman yuvaları | `--v13-oyma-yuva-slot` | Profil 079/080 | G3 Tur 4 §6 | Silüetler soluk → V15-04 |
| Posta mektup zemini ve liste simgesi (A08) | `--v13-parsomen-sayfa`, `--p25a-zarf` | Posta 075/076 | G3 Tur 4 §6 | Yalnız ek yuvası çerçevesi V15-04 |
| Klan tesis önizlemesi | `--p25c-f_*` / `ic_sancak` | Klan 043/044 | G3 Tur 4 §6 | Küçük/koyu → V15-11 |
| Yükleme yan şeritleri | `korant-acilis.jpg` bulanık alt katman | Ortak_Yukleme 066 | G4 Tur 4 §6 | Ana sahne V15-20 |
| Menü simetrik arma | `--amb-sancak` / `--amb-ocak` | Menu_Cekmecesi 053/054 | G4 Tur 4 §6 | — |
| Koleksiyon simge sırası | Mevcut eşya ikonları + mobImg portreleri | Basarimlar_Koleksiyon 013/014 | G4 Tur 4 §6 | Kategori kapakları V15-16 |
| Kader Çarkı gövdesi (A04) ve dilim ödülleri | `ek:kader-carki-govde/merkez/ibresi` (G5 Tur 4); dilimlerde `ri()` simgeleri (tas-usta, tas-ince, sword, charm, gem, star) + `WHEEL.pool` oranları (Tur 5 entegrasyon) | Kader_Carki 033/034 | G5 Tur 4 §6; `entegrasyon_tur5` §1 | İkonlar "çok küçük" → V15-02; K göbeği V15-30 |
| Çevrimiçi kademe sandıkları (A14) | `onl_gumus/altin/suslu` + `ek:odul-sandigi-kapali/acik` | Cevrimici_Oduller 021/022 | G5 Tur 4 §6 | Kragmir'e özgü set V15-27 |
| Ahır seçili binek vitrini (A19) | `gp-p28-ahir` 512² portreleri | Ahir_Ic_Mekan 001/002 | G5 Tur 4 §6 | Liste küçük resimleri yerleşim (§7 EK-B) |
| Han hancı ölçeği ve içecek yuvaları (A20, kısmen) | Mevcut sahnenin %22 yakınlaştırılması, `--u-se` yuvası, içecekler 48 px çerçeveli yuvada | Han 029/030 | G5 Tur 4 §6 | Yakın plan hancı V15-19 |
| Takvim halk arması madalyonu | `--amb-*` | Takvim_Yedi_Gun 095/096 | G5 Tur 4 §6 | Tur 5'te "üçlü arma" nedeniyle kaldırıldı (G5 Tur 5) |
| Bölge bandı ve zindan seçim şeridi | `--zr1…4` bölge manzaraları; zindanın kendi sahne görseli | PVE_Bolgeler, PVE_Zindanlar | G2 Tur 5 §1 | Hâlâ karanlık → V15-08 |
| Pencere arkası sahne (A01) — **çözülmedi** | `sahneler/baskent_*.webp` + perde (ortak katman) | bütün pencereler | `tur4/ortak_katman_OZET.md` | Tur 5'te 19 ekranda hâlâ düşüm → V15-01 |
| Pencere tepe arması (eski V15-001) — **kısmen** | `--amb-*` madalyon (`#win h2::after`) | bütün pencereler | `tur4/ortak_katman_OZET.md` | Büyük tepelik V15-06 |

Tur 3 taslağında elenen ve Tur 5'te de grafik düşümü olmayanlar: Yakut Al paket görselleri (`gp-p27-yakut.js`), Balık Tut göl sahnesi (`sahneler/sahne_balik_tutma.webp`).

## 6. Kullanıcı kararı gerektirenler — 07.12.2026 itibarıyla geçerli karar/sınır eklendi

> **07.12.2026 güncellemesi:** Başlığın eski hâli "karar VERİLMEDİ; yalnız liste" idi. Son iki sütun `BATU_SON_DEVIR_HAZIRLIK.md` §4 tablosundan (yönetim SHA `003f0b879b0f361fc1c2f9aac03bd3053f493914`) AYNEN alınmıştır ve bağlayıcıdır; ilk beş sütun (Tur 5 kaynak/düşüm ve o tarihteki geçici kural) tarihsel kayıttır, değiştirilmedi. **K-12 KAPALI:** çevrimiçi oyuncu listesi ürün kapsamı dışıdır. Diğer geçici kurallar yeni kullanıcı ürün kararı değildir; ekran puanı veya zorunlu ret kendiliğinden değiştirilmez (§4 dayanak notu).

| Kod | Konu | Etkilenen ekran (P35) | Tur 5 kaynak / düşüm | Geçici kural (tarihsel) | Geçerli karar / sınır (devir §4, 07.12.2026) | Kalan iş / durum (devir §4) |
|---|---|---|---|---|---|---|
| K-1 | **Karakter_Ustalik (U-1):** Ustalık sekmesi yok; puanlayıcı "yanlış oyun durumu" + 44 px altı dokunma + 667 kesik diyor | 041/042 | 68 / 63, her halkta 3 zorunlu ret; grafik 9 (silüet −2 ×2, Thrak "yeşil tenli ork değil" −5) | Dokunulmadı; V15'e gönderilmez; ekran kapsamdan çıkmaz ve PASS sayılmaz | Kullanıcı kapının kapatılmamasını istedi. Mevcut yetki dışında yeni Ustalık mekaniği eklenmez. | AÇIK: doğru ekran durumu ve 44px/667 teknik kusurları; kapsam dışı veya PASS gösterilmez. |
| K-2 | **Karaborsa Elentha tüccarı** insan; ork kaçakçı mı olmalı? Ayrıca "RAFI YENİLE" eylemi mekanikte yok (G1 Tur 5) | 035 (036 etkilenmez) | Tüccar figürü "referanstan farklı" −2 ×2; "Rafı yenile ayrı düğme değil" −2 ×2 | Mevcut tüccar korunur; görsel istenmez | Mevcut tüccar ve mevcut mekanik korunur; yeni raf yenileme kuralı yetkisi yok. | Yetkili UI iyileştirmeleri sürer; ürün farkı karar bekler. |
| K-3 | **Özgün görsellerde Kragmir ork teni yeşil değil:** Yashka (gri/zeytin), Thrak modeli ve portresi, Sunucu Seçimi açılış resmindeki ork (turuncu-kahve, eski K-3a), `portre-png.js` Kragmir büstleri (V15-03'ün kapsamı) | 083/084; 040, 086, 088, 042; 065; 016/046/106 | Yashka her halkta −5 kadraj, −2 kenar hale, −5 ten (toplam 24); Karakter_Secme K −2; Savaş HUD K −2; VS K −2 (Thrak); Ustalık K −5 (K-1'de sayıldı) | Özgün karakter ve açılış görsellerine dokunulmaz. Karar çıkarsa aynı poz ve kıyafette yalnız ten düzeltmesi: Yashka 900×1200 şeffaf (Tur 5 kaydı), Thrak model 1024×1536 + portre 256×256, Thrak tam boy 600×900, VS portresi 400×300 | Kullanıcı özgün yeşil ten/ork kimliğinin korunmasını istedi. Onaylı V15 yeni anahtarları ve madenci/temel beceri ikonu teslimi ayrı; Yashka/Thrak/korumalı açılış kaynağına yeni değiştirme yetkisi yok. | Canlı eşleme ve kimlik doğrulaması; korumalı özgün değişiklik gerekiyorsa ayrı ürün kararı. |
| K-4 | **Özgün iç mekân/sahne dosyalarının yerinde değişimi** (42 özgün sahne korunur) | V15-09 afişler (özgünse), V15-11 Elentha karargâhı, V15-22 taht salonu, V15-23 Karakter Seçme (özgünse), V15-26 ahır | — | Onay yoksa yerinde değişim yok; varsayılan yeni anahtar ya da bekletme | Kullanıcı özgün ahır dosyasının değiştirilmemesini istedi. 42 özgün sahne korunur; sıcak ışık ayrı aday. | Özgünlere yazmadan aday entegrasyonu; yerinde değiştirme yetkisi yok. |
| K-5 | **Pencere adları:** "Örs" ↔ referans "Büyük Örs"; "Destan" ↔ "Vahran Destanı"; "Kapı" ↔ "PVE"; ayrıca sekme adı "Şan Dükkânı" ↔ "Şan Divanı" | 019/020; 101/102; 069/070; 059/060 | Örs −2 ×2; Destan −2 ×2; Bölgeler −5 ×2 (ad, kusurun bir parçası); Şan −2 ×2 | Mevcut adlar korunur | Bağlayıcı mevcut oyun adları korunur. | Referansın farklı adı tek başına isim değiştirme izni değildir; açık fark kaydedilir. |
| K-6 | **Örs kip sekmeleri** Güçlendir / Su Ver / Parçala + "Dövme Ocağı" alt başlığı | 019/020 | −5 ×2 (G1 Tur 5: Örs'ün kalan tek −5'i) | Yapılmadı | Mevcut Örs mekanikleri korunur. | Mevcut gerçek eylemlere bağlanan UI iyileştirmesi teknik iş; olmayan kip/işlem eklenmez. |
| K-7 | **Kader Çarkı "Çarkı Çevir" + günlük ücretsiz hak** (oyunda günlük ücretsiz çevirme yok; yalnız reklamla kazanılan `S.daily.adSpin`) | 033/034 | −5 ×2 | Mekanik eklenmedi | Yeni günlük ücretsiz çevirme hakkı onaylanmadı. | Mevcut eylemlerin arayüzü iyileştirilebilir; yeni ödül/ekonomi kuralı karar bekler. |
| K-8 | **Ahır Binekler / Yoldaşlar ayrımı** (oyunda bu ayrım için veri yok) | 001/002 | −5 ×2 | Tek liste kalır | Mevcut veri ve mekanik korunur. | Gerçek mevcut veriyle ayrım mümkünse teknik UI işi; yeni binek/yoldaş kuralı uydurulmaz. |
| K-9 | **Meydan "Yenile" düğmesinin kartların yanına alınması** (yer açmak için portre yüksekliğinden ödün gerekir) | 055/056 | Tur 5 puanında ayrı kusur olarak yok (G3 Tur 5 §6) | Konum değişmedi | Düğmenin yeri için yeni ürün kararı gerekmeyen teknik yerleşim kapsamı kullanılabilir. | 44px, kadraj ve P35 puanı korunarak geliştirici değerlendirir. |
| K-10 | **Korunan EN terimleri:** Akçe, Otağ, Başbuğ, Demirdiş (ve Volgar/Edran) EN'de aynen kalır (`docs/fable/ICERIK_KAPANIS.md` §2, `test/dil/en_kaynak.mjs` KORUNAN listesi). Tur 5 EN taramasında "Yakut" da Türkçe görüldü. | Karakter_Olusturma, Han, Kral_Otagi, Tas_Yemini, Vahran_Destani, Diyarin_Hali… | EN puanlanmadı | Değiştirmek kullanıcı kararı | Belgelenmiş korunan terimler değişmez. | Diğer çeviri kusurları teknik iş; Yakut için koruma/çeviri sözleşmesi kaynaktan doğrulanır. |
| K-11 | **YENİ — Yükleme ekranındaki halk sembolleri:** iki bağımsız puanlayıcı (Tur 4 ve Tur 5) mevcut kızıl halk sembolünün üçüncü taraf bir oyunun (World of Warcraft "Horde") armasına, gümüş aslanın "Alliance" aslanına benzediğini not etti. Tur 4'te zorunlu ret olarak yazıldı; Tur 5'te not olarak düşüldü, puan düşülmedi. | Ortak_Yukleme 066 | T4 79 (ret) → T5 84 (ret yok) | Korunan özgün varlıktır; **değiştirilmedi, gizlenmedi** (G4 Tur 5). Karar kullanıcıda | Kullanıcı sancak/çerçeve grafiklerinin armasız teslimini istedi; özgün armalar korunur, yeni arma tasarımı yok. | Batu doğru özgün halk armasını canlı bindirir; korumalı açılış kaynağına izinsiz yazılmaz. |
| K-12 | Sohbet "Çevrimiçi" sütunu (U-2; O-4 RED: yeni presence sunucusu yok, sahte liste üretilmez) | 093/094 | Tur 5 grafik kusuru yok | Açık P35 farkı | **KARAR KAPALI — Çevrimiçi oyuncu listesi ürün kapsamından çıkarıldı.** Sohbet ve diğer mevcut sosyal işlevler korunur. | Batu liste ve boş yerini kaldırır; yeni presence/sahte oyuncu yok. P35 liste farkı puan düşümü/ret değildir. Uygulama ve TR/EN canlı doğrulaması açık; yeni ürün kararı beklenmez. |

## 7. Ekler — ana listeye girmeyenler

### EK-A. Önce MEVCUT aday denenecek (Tur 5'te düşüm var, yeni grafik istenmedi)

| Kod | Kalem | Ekran | Tur 5 düşümü | Mevcut aday / gerekçe |
|---|---|---|---|---|
| A11 | KORANT taçlı logo | Karakter_Secme 039/040 | −5 ×2 ("düz metin yazı kutusu") | `p23-acilis-png.js` `logo` (900×336), `amblem-glif` `logo`. Yeni logo üretimi metin gömülü görsel olacağı için istenmez. |
| B-20 | Diyar haritası "bulanık/çamurlu" | Diyar_Haritasi 023/024 | −5 ×2 | `sahneler/diyar_haritasi.webp` 1376×768 referans içeriğiyle aynı (Tur 3 incelemesi); kusur pencere içindeki ölçek/kadraj olabilir (doğrulanmadı). Haritadaki adlar görselde gömülü (G5 Tur 5). |
| A-pasif | Pasif/kilitli düğme dokusu ("YAKINDA", "Sırada") | Yakut_Al 103/104, Cevrimici_Oduller 021/022 | −2 ×4 | `--v13-buton-devre-disi` (kit) |
| A-sohbet | Sohbet oyuncu portre çerçevesi tutarsız | Sohbet 093/094 | −2 ×2 | Mevcut `--v13-portre-madalyon-cerceve` ailesi (uygunluğu doğrulanmadı) |
| A05, A06, A07, A13, A15, A16, A17, A10 | — | — | — | İlgili ana satırlara (V15-12, -18, -02, -21, -07, -24, -05, -29) "önce mevcut aday" notu olarak taşındı |

### EK-B. Elenen (Tur 5'te düşüm var; grafik değil)

| Kalem | Ekran | Tur 5 düşümü | Gerekçe |
|---|---|---|---|
| İçecek simgeleri küçük/sönük | Han 029/030 | −2 ×2 | `gp-p28-han.js` 4 × 256² boyalı içecek mevcut; gösterim boyu yerleşim |
| Liste küçük resimleri ~60 px | Ahir_Ic_Mekan 001/002 | −2 ×2 | `gp-p28-ahir.js` 512² boyalı binek görselleri mevcut; yerleşim |
| Başlıktaki Pazar ikonu mavi tonlu | Oyuncu_Pazari K 068 | −2 | Renk/CSS |
| Logo küçük, karakterler kadrajda kesik | Ortak_Sunucu_Secimi 065 | −2 | Kadraj/ölçek |

### EK-C. Beklemede (Tur 5 puanında grafik düşümü yok; V15'e gönderilmez)

- Eski V15-011 Diyar Haritası hâkimiyet iğnesi ve etiket plakası.
- Eski V15-017 klan amblem simge seti.
- Eski B-28 Balık Tut "Kovan" kova simgesi.
- Eski A03 Örs başarı madalyonu (`ortak:ors-basari-madalyon`), A12 Yükleme çubuk uçları (`ortak:ilerleme-bari-cerceve`), A21 Sohbet ifade düğmesi.
- G2 Tur 4'teki Kragmir zafer amblemi (G2 Tur 5 V15 listesinde yok).

## 8. Tur 5 grafik kusuru → V15 eşleme özeti

| Hedef | Kusur | Düşüm puanı |
|---|---|---|
| Ana liste V15-01…31 | **140** | **514** |
| §6 kullanıcı kararı (K-1, K-2, K-3) | 14 | 43 |
| §7 EK-A mevcut aday | 10 | 32 |
| §7 EK-B elenen | 6 | 12 |
| **Toplam (`tur5_puan.json`, `tur: grafik`)** | **170** | **601** |

Eşleme bu belge için `tur5_puan.json` üzerinde betikle yapıldı (ekran adı + kusur açıklaması anahtar sözcükleri; depo dışı `scratchpad/v15/esle.py`). Satırlardaki parça sayıları üretim tahminidir; kesin sayı teslim manifestinde çıkar.

## 9. Üreticiye teslim biçimi

- **Tek toplu teslim:** tek ZIP + `V15_MANIFEST.csv` (dosya adı, V15 satır no, anahtar, hedef paket/modül, piksel ölçü, alfa var/yok, 9 dilim payları, SHA-256, üretici, referans yolu, halk).
- **Dosya adı kalıbı** (`tools/p35/v13_paketle.mjs`): `<Elentha|Kragmir|Ortak>_<anahtar_alt_çizgili>_v15[_9slice].webp`. Paketleyici `_vNN`/`_9slice` eklerini atar, `_` → `-` yapar; anahtar mevcut parçalarla çakışmamalı (ör. `kader-carki-merkez` var → `kader-carki-goz-merkez`).
- **Biçim:** ana kopya PNG sRGB 8 bit, düz alfa; entegrasyon kopyası WebP (alfalı parçada alfa korunur, opak sahne kayıplı). Opak sahnelerde alfa yok. Kalite/bayt entegrasyonda ölçülür.
- **Ölçü:** teslim = 880×406'daki görünür boyun en az 2 katı; 9 dilimde köşe süsü kare, kenarlar tekrarlanabilir; simgelerde ≥%6 şeffaf güvenlik payı.
- **İçerik kuralları:** §1 aynen. Metin/rakam/logo yazısı gömülmez; tam ekran raster maket yok; Kragmir figürleri yeşil tenli ork, Elentha mavi-altın insan; halk farkı sütunundaki sürüm sayısı aynen üretilir.
- **Entegrasyon (Batu):** parçalar `_tasarim/p35-v13/kit/` ya da ilgili modüle → gerekirse `EK`/`HALK_EK` önekleri → `node tools/p35/v13_paketle.mjs` → `node tools/paket/paketle.mjs` → `node test/statik/dosya_siniri.mjs oyun-son` (≤511) → bayt/ZIP/açılış yükü ölçümü → iki halk, 880×406 ve 667×375 kabul çekimi → bağımsız yeniden puanlama.
