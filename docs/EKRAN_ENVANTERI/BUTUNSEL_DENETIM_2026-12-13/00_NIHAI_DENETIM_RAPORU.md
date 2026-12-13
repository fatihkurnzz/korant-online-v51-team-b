# KORANT ONLINE V51 — BÜTÜNSEL GÖRSEL TASARIM VE CANLI OYUN DENETİM RAPORU

**Denetim Tarihi:** 2026-12-13  
**Denetim Dalı:** `team-b/butunsel-denetim-2026-12-13`  
**Ürün Kaynağı (Değiştirilmedi):** `team-b/batu-devam` (`bd6491aca9c1eabffa1282868ceeeb4df7bd1720`)  
**Koordinasyon Dalı Referansı:** `team-b/integration` (`ee6538224754bfedaddf8656432d01f062ce1e20`)  
**Önceki Opus Denetim Dalı:** `claude/clever-mayer-klxexg` (`ac00f069d2c6e687b7cbcedd899d018727cad781`)

---

## 1. Yönetici Özeti ve Kapsam Sağlaması

Bu denetim Opus'un yarım bıraktığı incelemeyi baştan sona devralarak tek başına tamamlamıştır. Ürün kodu (`oyun-son/`, `sunucu/`, `test/`, `tools/`) **hiçbir şekilde değiştirilmemiştir**.

- **Drive Arşiv Bütünlüğü:** V2 (`129` dosya: `124 ekranlar/*.webp`, `2 rotus/*.webp`, `3 T01/*.png`), V3 (`27` dosya: `13` üzerine yazma + `14` yeni = birleşik **`143` dosya**, `140` WebP), Korunacak `BEGENILEN` (`20` ayrı dosya) ve Opus-99 ZIP arşivlerinin tamamı `unzip -tq` ve `sha256sum -c` testlerinden **%100 geçti**.
- **Tam Görsel Tarama:** Birleşik V2+V3 ve Korunacak havuzdaki **163 / 163** görselin tamamı tek tek görsel olarak denetlenmiş, ham bulgular [gorsel_inceleme_ham/](kanit/kaynak_analiz/gorsel_inceleme_ham/) altına ve piksel/alfa doğrulamaları [piksel_alfa_kanit.json](kanit/kaynak_analiz/piksel_alfa_kanit.json) dosyasına kaydedilmiştir.
- **Bağlayıcı Kullanıcı Kararı (§3 & §5):** Eski oyun arayüzü yeni tasarımı sınırlandırmaz; kaliteli tasarım esas alınarak oyun arayüzü tasarıma uyarlanır (**C/D**). Aynı çerçeve (`03–20`, `Y03`) ve ortak bileşenlerle çözülebilen alt modal/sekmeler için Gemini'den tekrar grafik çizimi istenmemiş, sorumluluk kesin olarak ayrılmıştır:
  - **Gemini Kesin Düzeltme + Eksik Listesi ([GEMINI_KESIN_DUZELTME_LISTESI.csv](GEMINI_KESIN_DUZELTME_LISTESI.csv)):** **69 madde** (Kategori **A** = 66, Kategori **B** = 3). Önem dağılımı: `P0_KRITIK=37`, `P1_YUKSEK=30`.
  - **Astra & Fable Uyarlama + Veri Bağlama + Teknik Liste ([ASTRA_FABLE_UYARLAMA_LISTESI.csv](ASTRA_FABLE_UYARLAMA_LISTESI.csv)):** **66 madde** (Kategori **C** = 40, **D** = 20, **F** = 6).
- **Tam Kapsam Sayımı:**
  - `108` tarihsel P35 ekranının **108/108** eşlemesi ([108_EKRAN_TAKIP.csv](../../B_TAKIP/108_EKRAN_TAKIP.csv) -> `M001–M108`),
  - `441` tarihsel kayıt ve V3'teki `459` eşleme satırının tamamı + paket dışı `A1–A3 / B` + canlı durumlar -> toplam **502 satır** ([TAM_EKRAN_VE_ISLEV_ESLEME.csv](TAM_EKRAN_VE_ISLEV_ESLEME.csv)),
  - `99` Opus iş maddesi (`03–22`, `Y01–Y04`, `T01`, `O01–O05`, `X01–X06`, `K01–K19`, `B01`),
  - `114` öğretici `t_adim_*` karesi gerçek evrelerine (`R027_01`, `R027_02`, `R027_03`, `08_Yetenek` vb.) ayrıştırıldı,
  - `31` parametreli `B01` eyleminden **22**'i canlı kanıtlandı, kalan **9**'i dürüstçe **G** olarak belgelendi.

---

## 2. V3 Sonrası GPT Şüphelerinin Kesin Doğrulaması (5/5 Kanıtlandı)

| # | GPT Şüphesi | Gerçek Dosya & Piksel/Kaynak Bulgusu | Kesin Hüküm |
|---|---|---|---|
| 1 | **Kristalsiz olması gereken fonda kristal bulunması** | `piksel_alfa_kanit.json`: `ekranlar/R039_00_Kristal_Nobeti_Kristalsiz_Fon.webp` (`1920x1080 RGB`) merkezinde dev camgöbeği-mavi kristale ait **76.189 piksel** gömülüdür. `R039_00_Kristal_Nobeti_Ayri_Kristal_Katmani.webp` (`768x768 RGBA`) ise tamamen temizdir (**E**). V3 `R039_02_Kristal_Nobeti_Aktif_Dalga.webp` üzerinde çift iç içe kristal + çift kaide bindirmesi oluşmuştur. | **DOĞRULANDI — A (`P0_KRITIK`)** (`GEM-A-040`, `GEM-A-041`) |
| 2 | **Gök Yarığı hak göstergelerinin çelişkili olması** | `oyun-son/shared/rules.js` (`rift: { waves: 3, shards: [3, 5], daily: 3 }`) ve `js/ui-zindan.js:91-102` (0 Enerji, seviyeye göre) kurallarına karşın `ekranlar/R034_01_Gok_Yarigi.webp` sağ kartta `3/3`, alttaki sarı PIL şeridinde ise `2/2 Hak` gösterip kendiyle çelişmekte ve uydurma `25 Enerji` + `Önerilen Güç: 52.000` yazısının üstünü ezmektedir. | **DOĞRULANDI — A (`P0_KRITIK`)** (`GEM-A-034`) |
| 3 | **60 eşleme satırında 15 geçersiz referans dosya adı** | `V3/EKRAN_441_NIHAI_ESLEME.csv` kontrolünde **tam 60 satırda 15 farklı dosya adının `-2` indeks kaymasıyla** (`01_Elentha...` .. `18_Destan_Vahran_v2...`) yazıldığı doğrulandı (diskteki gerçek `BEGENILEN/` adları `03_`..`20_`, K14 hariç `14_` yok). Ayrıca 5 satırda `KAPSAM_DISI (X01/X02)` vardır. | **DOĞRULANDI — DÜZELTİLDİ** (60 satırın tamamı `TAM_EKRAN_VE_ISLEV_ESLEME.csv`'de onarıldı) |
| 4 | **93 öğretici adımının aynı savaş tasarımına bağlanması** | V3 tablosundaki 114 `t_adim_*` karesinin **93**'ü `R027_02_Ogretici_Savas_Kul_Kurdu_09HUD.webp`'a (`12 -> R027_01`, `9 -> R027_03`) körü körüne bağlanmış (hatta Yashka'nın 4. repliği olan `t_adim_18_btn_Silah_n_kavra_` bile `R027_02`'ye konmuş). | **DOĞRULANDI — AYRILDI** (114 kare gerçek evrelerine bölündü) |
| 5 | **`R035_01` dosyasının bulunamaması** | V3 `TESLIM_MANIFEST_V3_DELTA.md` ve `V3/GEMINI_NIHAI_99_IS_DURUM.csv` (`R035`) `ekranlar/R035_01_Muhurlu_Oda.webp` adını veriyor; birleşik havuzda bu ad yoktur, gerçek V2 dosya adı **`ekranlar/R035_01_Muhurlu_Oda_Kapali.webp`**'dir. | **DOĞRULANDI — DÜZELTİLDİ** (tüm eşlemeler gerçek dosyaya bağlandı) |

---

## 3. En Kritik Sistemik Görsel & Kuralsal Bulgular

1. **Yaygın PIL Bindirme / Eski Ekran Sızıntısı:** V2+V3 içindeki yeni çizimlerin büyük bölümünde koyu mavi veya sarı/kırmızı çerçeveli sonradan yapıştırılmış PIL metin/modal yamaları eski başlıkların (`KORANT ONLINE` logosu `KORA`ya kesilmiş), buton kenarlarının veya sayıların üstünden taşmaktadır. Tekil ana sahneler Gemini tarafından temizlenecek (**A**), buna karşın `03–20` + `Y03` kalıbı içinde yaşayan alt modallar için Gemini'den tekrar grafik istenmeyip **Astra & Fable** kodda uygulayacaktır (**C**).
2. **4 Savaşçının Kılıç+Kalkanlı Olması İhlali:** Kurallar ve `21_Oyuncu_Karakterleri_V2_HD_3793.jpg` uyarınca Elentha ve Kragmir'in kadın/erkek tüm savaşçıları **Kılıç + Kalkanlı** olmalıdır. `R003_01`, `R005_01`, `R007`, `R008_01/02`, `R011_01/02`, `Y04_02`, `R027_02`, `R035_02`, `R038_01`, `R039_02`, `R042_01`, `R044_02` içinde çift el dev kılıç veya baltalı/kalkansız savaşçılar çizilmiştir (**A**).
3. **Yasaklı Sembol, Irk Anatomisi ve Kaldırılmış Sınıf İhlalleri:**
   - `R020_02`: İnsan **Kral Edran**'da sivri elf kulakları var (**A**).
   - `R052_01`, `R053_01`, `R064_01`: Yasaklı **hilal/ay-yıldız** ve **İskandinav Futhark rünleri** var (**A**).
   - `R047_01`, `R057_01`: Yasaklı **Rahip / Okçu / Barbar / Şövalye** sınıf adları ve siyah sansür yaması var (**A**; not: `R029_01` içindeki `Rahip` ifadesi onaylı `BEGENILEN/18_Ansiklopedi_Ekrani_3833.jpg` devraldığı için **C** kapsamında kod tarafında temizlenir).
   - `R050_02`: Elentha hisarı yanlışlıkla `Karakaya` yazılmış (**Yelkaya Hisarı** olmalı) ve 2 sarı düz daire ikonu boş bırakılmış (**A**).
   - `R011_03`: `▯` yazı tipi tofu kutuları basılmış (**A**).
   - `R065_01/02`, `R021_01`, `R024_02`, `R016_01`, `R015_01`: Yasaklı `+12` (`MAX_PLUS=10`), yasaklı mor `Destansı`, `Koleksiyon`'da uydurma stat, Çark'ta uydurma `30 Yakut` ve Karaborsa'da `-%30..-50` indirim hatası (**A**).
4. **V3 Bölünmesinde Unutulan 2 Gerçek Ekran & Eksik 2 Kragmir Portresi (Kategori B):**
   - `R025_04_Gorevler_Gunluk.webp`: V3 Günlük Görevleri atlamış.
   - `R062_03_Takvim_Yedi_Gun.webp`: V3 7 Günlük Girişi (`CAL7`) atlamış.
   - **Kragmir 2 eksik VS portresi** (`portre-buyucu-erkek` ve `portre-sifaci-kadin` — `js/ui-battle.js:163-164`'te açıkça belgelendi).

---

## 4. Korunacak Tasarımlar ve Özel Kurallar

- **Korunan 18+2 Onaylı Çalışma:** `BEGENILEN/03..13, 15..22` (18 özgün ekranın `14_Zafer_Aniti_Seref_Siralamasi` dışındaki **17 ekran + 2 sanat paftası = 19 dosya**; K14 gereği `14_` yerine `R047_01` kondu).
- **Korunan Ürün Varlıkları ([KORUNACAK_TASARIMLAR.csv](KORUNACAK_TASARIMLAR.csv)):** `oyun-son/sahneler/` (**33** dosya / `sahne.json` **42+** referans, `diyar_haritasi.webp` dâhil), **13** iç mekân (`oyun-son/interiors/`), **Destan V2** (`20_Destan_Vahran_v2_3824.jpg` + `shared/destan.js`), açılış müziği (`audio/intro.*`, `kizil-goz.*` — toplam 91 ses), `T01` temiz Rahip/Şifacı rötuşları (**E**), `R039_00_Ayri_Kristal_Katmani` (**E**), ve temiz `Y01/Y02/R001_02/R012_02` kareleri (**E**).
- **Örs Yalnız `+ Basma` Kuralı:** `15_Buyuk_Ors_Arti_Basma_3825.jpg` korunur; `js/ui-town.js:51-53` içindeki `Su Ver / Taş Üret / Bakım` kaldırılacak ve `Parçala/Sat` Çanta (`ACT.breakWin`) işlevi olarak kalacaktır.

---

## 5. Canlı Oyun Tarama & Yatay Mobil Ergonomi Özeti

- **Tarama Kapsamı:** `index.html?local=1` + `kaynak.html?local=1` (Elentha + Kragmir Sv.65 başkent/çarşı/klan/bütün açık pencereler & sekmeler) + **31 B01** kontrolü + **667×375** dar yatay mobil + **412×915** dikey Türkçe Q sanal klavye + **Sv.1 kilitli/boş** durumlar + **Çoklu Sekme StorageEvent** + **Bozuk Kayıt Kurtarma** + **izole `sunucu/sunucu.mjs`** gerçek hesap girişi/kayıt/hata/oturum devri (`#gvlock` `3C_sunucu_baska_cihaz_oturum` dâhil).
- **Toplam Kanıt:** **334 canlı ekran görüntüsü** (`clean_shots = 334/334`, `dirty_shots = 0`, `overflowX = 0/3 ölçülen`, `total_page_errors = 0`) ([CANLI_DOGRULAMA_KANITLARI.csv](CANLI_DOGRULAMA_KANITLARI.csv)).
- **Dokunma / Font Bulguları (Astra & Fable `DEV-C-040`):** Ölçülen 3 ekranda yatay taşma (`overflowX`) saptanmadı; ancak bazı yoğun modal/listelerde `44px` altı dokunma hedefleri (`top 5`: `3B_sancak_depthFloors` (60), `3B_sancak_npcZirh` (39), `3B_sancak_settings_tab_2` (26), `3B_sancak_gfx_tab_2` (26), `3B_ocak_settings_tab_2` (26)) ve `11px` altı metinler (`3A_12_ogretici_orman_ganimet` (10.0px), `3B_hisar_ocak_clanHisar_tab_6` (10.5px), `3B_hisar_sancak_clanHisar_tab_6` (10.5px), `3B_ocak_clan_tab_6` (10.5px), `3B_sancak_clan_tab_6` (10.5px)) saptandı.
- **Bilgilendirme (`Oyun Denetçisi` Katmanı):** `3B_sancak` dizisinde `ACT.denetci` tetiklendikten sonra çekilen bazı karelerin sağ alt köşesinde yalnızca `?local=1` / geliştirici kipinde etkin (`devUI()`, mağaza/yayın profilinde gizli) `Oyun Denetçisi` performans kutusu görünmektedir; oyun içi ürün hatası değildir.


---

## 6. Teslim Paketi Dosyaları

- [00_NIHAI_DENETIM_RAPORU.md](00_NIHAI_DENETIM_RAPORU.md)
- [GEMINI_KESIN_DUZELTME_LISTESI.csv](GEMINI_KESIN_DUZELTME_LISTESI.csv)
- [ASTRA_FABLE_UYARLAMA_LISTESI.csv](ASTRA_FABLE_UYARLAMA_LISTESI.csv)
- [TAM_EKRAN_VE_ISLEV_ESLEME.csv](TAM_EKRAN_VE_ISLEV_ESLEME.csv)
- [KORUNACAK_TASARIMLAR.csv](KORUNACAK_TASARIMLAR.csv)
- [CANLI_DOGRULAMA_KANITLARI.csv](CANLI_DOGRULAMA_KANITLARI.csv)
- [ACIK_VE_BLOCKED_ISLER.md](ACIK_VE_BLOCKED_ISLER.md)
- [SHA256SUMS.txt](SHA256SUMS.txt)
