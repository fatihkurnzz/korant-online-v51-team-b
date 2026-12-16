> **16.12.2026** — Bu belgede ana oyun için geçen dosya sayısı kısıtları kaldırıldı. Önceki sayımlar tarihsel kayıttır. Yalnız özel Yapıt çıktısında platform koşullarını uygula. [Güncel karar](GUNCEL_REFERANS.md)

# Korant Online V51 — B Takımı ŞERHLİ B6-Ara Devir Belgesi

> **Fable başlangıcı:** Önce [FABLE_DEVIR_BASLA.md](FABLE_DEVIR_BASLA.md) ve bu belgenin son §13 ekini oku. Eski bölüm ve hedefler tarihsel kayıttır; güncel talimat üstün gelir.

- **Tarih:** 2026-12-08
- **Dal:** `team-b/batu-devam`
- **Belgenin dayandığı HEAD:** `4715467` (B3 Tur 12 düzeltmeleri)
- **Teslim SHA'sı:** `8f104d4` (oyun paketi) + bu belgeyi içeren sonraki commit
- **Niteliği:** ŞERHLİ ARA TESLİM. Kullanıcı şerhli B6-Ara'ya açıkça izin verdi. Bu belge **nihai kabul değildir.** Hiçbir zorunlu kapı burada PASS ilan edilmez.
- **Kapsamı:** Bu oturum yalnız grafik (B3) çalışmasını yürüttü. Aşağıdaki bütün mekanik, ekonomi, performans ve teknik açıklar, eksik testler ve tamamlanmamış görevler, devralan kişi sıfırdan araştırmasın diye kayda geçirildi.

Okuma kuralı: "doğrulanmadı" yazan her madde bu belgeyi hazırlarken depoda kanıtla teyit edilemedi. Devralan, bu maddeleri yeniden ölçmeden kesin bilgi saymamalıdır. Dosya yolları depo köküne görelidir. `docs/B_KOORDINASYON/` öneki kısaltılarak `BK/` yazıldı.

---

## 1) Özet ve şerhler

### 1.1 Neden "şerhli"?

Devir belgesi (`BK/KORANT_V51_BATU_NIHAI_DEVIR_2.md` §4.5, §5.4) B6-Ara için şunları ister: tek temiz aday SHA, özel oynanabilir Yapıt, güncel geliştirici kanıtı, ham kanıt manifesti ve açık/kapalı matrisi. Bunların hiçbiri tamamlanmadı:

1. **B2 (denge/ekonomi) açık.** D-1/S1 iki kez FAIL oldu. R28/R29 ayrı Opus oturumunda sürüyor ve birleşik aday yok. H1, Sv30/50/65, defter ve gerçek PG finalleri bu adayı bekliyor. Kabul kipi koruma (muhafız) olmadan BLOCKED.
2. **B3 (grafik) açık.** Tur 11'de 108 ekranın 77'si ≥85, 2 zorunlu ret vardı (en düşük puan 74). Tur 12 puanlaması sürüyor. Ayrıca şunlar yapılmadı: 412×915 güncel denetimi, 17 doğru durum, 21 tarihsel çekim, 115 A/V bulgusu ve 32 kapanış.
3. **B4 (performans) FAIL.** Resmî olmayan prova: soğuk ortanca 82,1 sn, sıcak ortanca 17,5 sn. Hedef <10 sn.
4. **B5 başlamadı.** Yapıt, tam rota ve paket kökü fail-closed işleri yapılmadı.
5. **B6-Ara resmî paketi üretilmedi.** Tek temiz SHA, kanıt manifesti, kapanış matrisi ve ≤30.000.000 baytlık ZIP yok.
6. **Mekanik hatalar düzeltilmedi.** Dört hata açık: çevrimiçi sandık, yerel kipte çıkış isteği, enerji tavanı ve Kader Çarkı (bkz. §4).
7. **Tur 11 ve Tur 12 değişikliklerinden sonra tam regresyon koşulmadı.** Son tam koşu `c82e509` üzerinde.

### 1.2 Bu belgenin söylemediği şeyler

- B6-Ara "başarılı" değildir. P8 bağımsız denetime hazır aday değildir.
- Hiçbir puan "kabul" değildir. B3 puanları bağımsız puanlayıcının **geliştirici ara değerlendirmesidir.** Rubrik kuralı gereği üretici kendi işini kabul edemez.
- Eski kanıtlar (ör. `BK/B6_KAPANIS_MATRISI.md` 05.12 B4 "GEÇTİ" satırı, Fable Yapıtı) bugünkü aday için geçerli değildir. Etkin girdiler değişti.

---

## 2) Kapı durumu tablosu

| Kapı | Durum | Kanıt yolu | Kalan iş |
|---|---|---|---|
| **B2** denge/ekonomi | **AÇIK — D-1/S1 FAIL ×2; kabul kipi BLOCKED** | `BK/kanit_fable/b6/B2_DURUM_MATRISI.md`, `D1_S1_SONUC.md`, `D1_S1_SONUC_2.md`, `h1_n64/SONUC.md`, `b2_tur2/` | Opus R28/R29 adayının bütünleştirilmesi. Ardından D-1 için yeni ön kayıtlı mekanik, H1 1.024, Sv30/50/65, uzmanlık ≤1,50, XP, defter, replay 1.024 ve gerçek PG (bkz. §5). |
| **B3** grafik/UI/AV | **AÇIK** — Tur 11: ort. 86,78, ≥85: 77/108, ret 2. Tur 12 puanlaması sürüyor. | `BK/kanit_fable/b3/tur8..tur11_puan.json`, `tur9..tur11_olcum_ozet.md` | Tur 12 sonucu, 85 altı ekranlar, 412×915, 17 doğru durum, 21 tarihsel çekim, 115 A/V + 32 kapanış, varlık kanıtı, O-12 (bkz. §3) |
| **P7-A** iki halk dumanı | **AÇIK (şerhli)** — 4 koşuda 9/9 adım akış olarak tamamlandı. Çevrimiçi ödül alımı başarısız, çıkışta 501 hatası var, Örs işlemi denenemedi. | `BK/kanit_fable/b6/p7a_duman_c377a79/` (`c377a79` paketi) | §4.1, §4.2 düzeltmeleri. Örs'te gerçek basma adımı. Birleşik adayda yeniden koşu. |
| **B4** performans | **FAIL (prova; resmî ölçüm yapılmadı)** | `BK/kanit_fable/b6/b4_prova_c377a79/b4_prova.json`, `b4_prova_gzip_varyant.json` | Sıkıştırma, erteleme, kritik CSS. Ardından boş makinede resmî 3 soğuk + 3 sıcak ölçüm (bkz. §6). |
| **B5** uçtan uca/Yapıt | **BAŞLAMADI.** Yalnız paket tazeliği ve dosya sınırı denetimleri vardı (son tam koşu `c82e509`: 501/511). | `BK/kanit_fable/b6/regresyon_tam_c82e509.log` | Paket kökü/import yüzeyi fail-closed, ≤511, H-4/N1, özel Yapıt, iki halk tam rota, gerçek PG RC=0 |
| **B6-Ara** teslim | **ÜRETİLMEDİ** — yalnız bu şerhli devir belgesi var | Bu belge | Tek temiz SHA, kanıt manifesti, kapanış matrisi, ZIP ≤30.000.000 bayt, Yapıt |

Kapıların özgün tanımı: `BK/FAZ_KAPILARI.md`, `BK/PROTOKOL.md` §4, `BK/KORANT_V51_BATU_NIHAI_DEVIR_2.md` §5. Eski kalem listesi (28 açık kalem): `BK/kanit_fable/b6/B6_ARA_YOL_HARITASI.md`.

---

## 3) B3 ayrıntı

### 3.1 Tur tablosu

Kaynak: `BK/kanit_fable/b3/turN_puan.json`. Değerler bu belge için JSON'lardan yeniden hesaplandı.

| Tur | Kod SHA (çekilen paket) | Ortalama | ≥85 | ≥90 | Zorunlu ret | En düşük | ≥85 ve retsiz | Dokunma (44 px) |
|---|---|---|---|---|---|---|---|---|
| 7 | `962209f` | 84,87 | 58 | 20 | 18 | 71 | 52 | — |
| 8 | `c80cf71` | 86,53 | 85 | 26 | 8 | 74 | 82 | 0 ihlal (`c80cf71` commit mesajı) |
| 9 | `1ec407f` (+`b469232`) | 86,49 | 77 | 25 | 12 | 79 | 72 | TR 220 + EN 220: 0 ihlal (`tur9_olcum_ozet.md`) |
| 10 | `cdf80be` (+`c82e509`) | 86,15 | 74 | 19 | 2 | 80 | 72 | 0 ihlal (`tur10_olcum_ozet.md`) |
| 11 | `62a6699` (+`f098844`) | 86,78 | 77 | 32 | 2 | 74 | 77 | 0 ihlal (`tur11_olcum_ozet.md`) |
| 12 | `4715467` | bkz. 3.2 | | | | | | Oturum beyanı: 0 ihlal. **Depoda Tur 12 ölçüm özeti yok → doğrulanmadı.** |

Gözlem: Tur 8'den sonra ortalama 86–87 bandında yatay seyrediyor. Tek tur farkları puanlayıcı gürültüsü içinde kalıyor (±3–8; bkz. `BK/B3_DEVAM.md` "Ölçüm notu"). Kalan düşüşlerin çoğu yerleşim inceliği değil; yapısal ya da varlık kaynaklı (bkz. 3.4).

Tur 11 zorunlu retleri (2):
- `Yetenekler_Agac_Elentha` (81): 667'de düğümlerin bir kısmı görünmüyor, kaydırma ipucu yok.
- `Ansiklopedi_Rehber_Elentha` (84): 880 TR'de başlık süsü "146 Yaratık" sayacını örtüyor.

`4715467` commit mesajı bu iki retin kapatıldığını söylüyor. **Bağımsız puanlamayla doğrulanmadı.**

Tur 11'de 85 altı kalan 31 ekran:
- **74:** Yetenekler_Agac_Kragmir
- **80:** Buyuk_Ors_Elentha, Klan_Kragmir, Meydan_Dovus_Kragmir
- **81:** Karakter_Olusturma_Elentha, Meydan_Dovus_Elentha, Yetenekler_Agac_Elentha
- **82:** Basarimlar_Koleksiyon_Kragmir, Duyurular_Kragmir, Karakter_Olusturma_Kragmir, Karakter_Ustalik_Elentha, Savas_Ici_Minimum_HUD_Kragmir, Yemin_Pazari_HUD_Kragmir
- **83:** Basarimlar_Koleksiyon_Elentha, Diyarin_Hali_Kragmir, Duyurular_Elentha, Kristal_Nobeti_Elentha, Kristal_Nobeti_Kragmir, Maden_Kragmir, PVE_Dunya_Baskini_Elentha, PVE_Zindanlar_Kragmir, Posta_Elentha, Posta_Kragmir, Tas_Yemini_Elentha, Yemin_Pazari_HUD_Elentha
- **84:** Ansiklopedi_Rehber_Elentha, Baskent_Ana_Ekran_HUD_Kragmir, Bildirimler_Elentha, Buyuk_Ors_Kragmir, Savas_Oncesi_VS_Elentha, Savas_Oncesi_VS_Kragmir

Tur 12 düzeltmeleri (`4715467`, 13 dosya) bu ekranların bir kısmını hedefledi: yetenek ağacı dallı yapı ve kaydırma ipucu, Ansiklopedi sayacı, Meydan Dövüş portre kartı, Karakter Oluşturma görünüm satırı, VS kartı, Kristal Nöbeti, Maden, Diyarın Hâli, Zindanlar, Taş Yemini, alt menü etiket bandı. Sonuçları 3.2'ye girecek.

### 3.2 B3 Tur 12 sonucu

**Tur 12–16 sonucu (B3 AÇIK — nihai kabul değil):**

| Tur | Ortalama | ≥85 | Zorunlu ret |
|---|---|---|---|
| 12 | 88,14 | 98/108 | 0 |
| 13 | 88,01 | 100/108 | 0 |
| 14 | — | 102/108 | Kristal, Yetenekler |
| 15 | 88,19 | 104/108 | Kristal ×2 |
| 16 | 87,98 | 104/108 | Kristal ×2, Yetenekler_Kragmir |

**Eşik altında kalan 4 ekran (Tur 16, teslim sürümü `8f104d4` paketi):**
- Kristal_Nobeti_Elentha 80, Kristal_Nobeti_Kragmir 74 — ZORUNLU RET: 667×375'te dalga ilerleme çubuğu orta panelin sağında kesik (TR+EN). Diğer: sahne afişi ince şerit, rozetin 2. satırı "·" ile başlıyor, "Sıradaki nöbet" harf biçimi tutarsız, EN 667 başlıkta "SHRINE" alt satırda, "kayıtlı değilsin" kutusu düğmeye benziyor.
- Yetenekler_Agac_Elentha 69, Yetenekler_Agac_Kragmir 66 — ZORUNLU RET (Kragmir): 667'de en üst düğüm sırası rozet/çizgileri başlık altında yarı kesik; Öfke ağacında "daha" düğmesi ölçü/dile göre kayboluyor. Diğer: ağaçlar kaydırma arkasında, düğüm durumları ayırt edilmiyor, çerçeve biçimi tutarsız, savaş düzeni yuvaları küçük (18–22px), tepe amblemi/kemer zemini yok.
- Önerilen çözüm (yapılmadı): Yetenekler'de ağaç içi kaydırmayı kaldırıp tüm düğümleri satır başına 4×44px ızgaraya sığdırmak. Yarım kalan Tur 17 denemesi commit'lenmedi.
- Not: puanlayıcı sapması ±3–10; Yetenekler Tur 15'te 78/83 iken Tur 16 değişikliğiyle düştü.
- Ek gözlem: Savas_Sonucu_Zafer_Kragmir TR 880'de 4 satır ganimet düşünce düğme satırı alttan kırpılıyor (33–36px) — veriye bağlı taşma, açık.
- Kanıt: `kanit_fable/b3/tur12..16_puan.json`, `tur12..16_olcum_ozet.md`.

### 3.3 B3'te kalan işler (puan dışı)

| # | İş | Durum | Kaynak/kanıt |
|---|---|---|---|
| 1 | 412×915 dikey denetim | Son denetim Tur 6'daydı (`17f2825`, `BK/kanit_fable/b3/tur6/dikey_412x915_RAPOR.md`). Tur 7–12 değişikliklerinden sonra **yeniden yapılmadı.** Açık kalan: Profil "Karakter"/"Üyelik" düğmeleri ≥915 genişlikte 81×28 (44 px altı). Çevirme ipucu kullanıcı kararı. | aynı rapor |
| 2 | 17 doğru durum listesi | YAPILMADI | `BK/PROTOKOL.md` §4 (s. 55) |
| 3 | 21 tarihsel çekim karşılığı | YAPILMADI | aynı |
| 4 | 115 ses/animasyon bulgusu ve 32 kapanış | Hiçbiri kapatılmadı. `docs/B_TAKIP/115_SES_ANIM_TAKIP.csv`, `docs/B_TAKIP/32_KAPANIS_TAKIP.csv` (hepsi `acik`) ve `docs/B_TAKIP/108_EKRAN_TAKIP.csv` (108/108 `acik`, nihai karar "DOĞRULANMADI"). 1× ölçüm Tur 6'da yapıldı (`tur6/ses_animasyon_RAPOR.md`). İnsan kulağıyla dinleme ve bağımsız doğrulayıcı gerekiyor. | `tur6/ses_animasyon_RAPOR.md` |
| 5 | 86/48 varlık kanıtı; 23 KORU / 67 reuse / 10 canlı / 8 birincil hedef / 10 kullanım | YAPILMADI | `BK/PROTOKOL.md` §4 |
| 6 | O-12 savaş sonu ezgisi | Uygulanmadı (`oyun-son/js/combat.js:892` hâlâ `SFX.end();`). Kullanıcı kararı bekliyor. | `BK/ORTAK_DOSYA_ISTEKLERI.md` O-12 |
| 7 | `BK/B3_DEVAM.md` güncellemesi | Belge Tur 5/6 durumunda kaldı ("HEAD `a6fab73`", Tur 5 tablosu). Tur 7–12 işlenmedi. Bu belge geçici olarak yerini tutuyor. | — |
| 8 | Çevrimiçi oyuncu listesinin kaldırılması (K-12) için TR/EN canlı doğrulama | Ayrı kanıt bulunamadı. **Doğrulanmadı.** | `BK/BATU_SON_DEVIR_HAZIRLIK.md` K-12 |
| 9 | EN kalanları | "Kragmir Dağ Salonları" bir yerde "Mountain Halls of Kragmir" diye çevrili (kullanıcı kararı). `en_anahtar` raporu `en-content` 2481 anahtarın 827'sini "bayat" sayıyor (rapor niteliğinde; kapı değil, incelenmedi). | `tur6/en_kalanlar_RAPOR.md`, `regresyon_tam_c82e509.log` |
| 10 | Ses lisans zinciri | 128 kimliğin 70'i belgeli, 20'si kısmi, 38'i belirsiz (36 NPC repliği yüksek risk). Müzik lisans araştırması devir §5.3'e göre şimdilik kapsam dışı. Kayıt kapanmadı. | `tur6/ses_animasyon_RAPOR.md` |
| 11 | Ham kabul kanıtının kalıcılığı | Tur 9–11 ölçüm ham çıktıları (`K/tN_puan/olcum_kos/...`), kabul çekimleri, P7-A ekran görüntüleri (`p7a/ekran/*.jpg`) **depoda değil.** Bunlar oturum scratchpad'inde ve oturum sonunda silinebilir. Yetkili özel teslim yeri tanımlı değil. | `tur9_olcum_ozet.md`, P7-A JSON `ekran` alanları |

### 3.4 Kalan görsel kusurlar (yapısal ya da varlık kaynaklı)

Kaynak: oturum gözlemleri ve `tur11_puan.json` kusur metinleri. Tur 12'de değişen maddeler 3.2 doldurulunca güncellenmeli.

| Ekran | Kusur | Neden çözülmedi | Öneri |
|---|---|---|---|
| Ortak (Arkadaşlar, Bildirimler, Meydan Market/Dövüş, Diyarın Hâli, Posta, Taş Yemini, Yetenekler, Başarımlar vb.) | Pencere 880 ve 667'de sahnenin neredeyse tamamını örtüyor; halk sahnesi yalnız kenarlarda görünüyor (Tur 11'de çok sayıda −4/−5) | Ortak pencere katmanı. Ekran başına düzeltme 667'de içerik kesmeye yol açıyor. | Ortak katmanda pencere en/boy oranını ve sahne şeridini tek kuralla belirle (ör. 880'de pencere ≤%78 genişlik). İki ölçüde topluca yeniden çek. |
| Yetenekler_Agac (E/K) | 667'de kaydırma zorunlu; düğüm ikonları küçük ve bulanık; ağaç hiyerarşisi zayıf (K: 74, en düşük ekran) | Tur 12'de dallı yapı ve kaydırma ipucu eklendi; sonucu puanlanmadı. İkonlar varlık kaynaklı. | Tur 12 sonucuna bak. 667'de tek dal sekmeli görünüm düşünülebilir. |
| Ansiklopedi_Rehber (E/K) | Sol listede bölümlerin yalnız 4'ü görünüyor. Oturum gözlemi "23 bölümden 4'ü" diyor; `js/ui-rehber.js` `SECTIONS` dizisinde ~25 `id:` girdisi sayıldı (tam sayı doğrulanmadı). Tur 11 puanlayıcısı "referansta 6" yazdı. | Liste uzunluğu yapısal; referanstaki 6 bölümlük görünüm oyun içeriğiyle eşleşmiyor | Kategorili/daraltılabilir liste ya da iki sütun; gerçek içerik azaltılmamalı |
| Büyük Örs (E/K) | 880'de pencere sola yaslı, sağda ~%25 boş demirhane; örs sahnesi küçük ve sönük; kaynak/hedef ikonları koyu | Pencere konumu ortak katmanla çatışıyor; ikonlar varlık | Pencereyi ortala, sahne şeridini büyüt. İkon kontrastını yalnız çerçeve/arka planla artır (K-6: yeni kip yok). |
| Posta (E/K) | Tek kayıtta sağ sütun boş; sol sütun altındaki büyük arma işlevsiz dolgu | Gerçek veri tek kayıt; sahte posta üretilmez | Boş sütun yerine seçili postanın önizlemesini göster ya da tek sütuna geç |
| Savas_Ici_Minimum_HUD (E/K) | 667'de üç düşman can çubuğu ve rozetleri üst üste; kahraman/düşman ölçek dengesizliği; K 880 karesinde dalga geçişi (0/16); K portresi yeşil ork değil (sivri kulaklı açık ten) | Ölçek/kadraj `combat.js` O-1/O-5/O-6 çizim işidir. Portre varlığı K-3 kapsamında. | Can çubuklarını 667'de dikey kaydır/çakışma çözücü ekle. Çekim durumunu dalga içine sabitle. Portre eşlemesini K-3'e göre doğrula. |
| Kristal_Nobeti, PVE_Dunya_Baskini (E/K) | Pencere tam ekran; kristal afişi ince şeride inmiş; Dünya Baskını ödül yazısı ~10 px | Yapısal: içerik yoğun, 667'de alan yok | Afiş/ödül satırını 667'de iki kademeli düzenle, en az 11–12 px |
| Yemin_Pazari_HUD_Kragmir | "Şaman Yashka" etiketi şaman çadırı yerine Işınlanma Kapısı önüne düşüyor | Etiket konumu `js/hub2d.js` içinde (s. 228–229, 284) ve `test/icerik/yashka_kimlik.mjs` koruması altında; test kırılmadan oynatılmadı | Etiketi figür konumuna taşırken `yashka_kimlik` testini birlikte güncelle. Kimlik (yaşlı ork kadın) değişmemeli. |
| Başkent HUD / Yemin Pazarı (E/K) | Sol madalyon düğmeleri birbirinden ayırt edilemiyor | Varlık eksiği (ayrı simgeler yok) | Mevcut simge setinden ayırt edici iç simge; yeni grafik üretimi yok kuralına uy |
| Diyarin_Hali_Kragmir | "Açık" hava ikonu pembe-gri tümsek gibi | Varlık eksiği | Mevcut ikon setinden uygun hava simgesi |
| Tas_Yemini_Elentha | Şampiyon heykel figürü koyu, düşük çözünürlüklü; taç nişten kopuk | Varlık eksiği (heykel görselleri) | Var olan yüksek çözünürlüklü kaynak araştır; yoksa kayıt |
| Savaş Sonucu / Çanta / Örs | Bazı ganimet ikonları koyu; siluet seçilmiyor | Varlık eksiği | İkon arkasına derece rengi zemin |
| Ayarlar_Grafik_Onizleme_Kragmir | Kragmir hesabında önizlemede insan savaşçı görünüyor | Önizleme görseli varlık eşlemesi | Halka göre önizleme görseli seç (K-3) |
| Karakter_Olusturma/Secme_Kragmir, Saman_Yashka_Diyalogu_Kragmir | Ork teni soluk/grimsi, yeşil zayıf; Yashka ten tonu soluk zeytin | K-3: korumalı özgünlere yazma yetkisi yok | Kullanıcı kararı/onaylı varlık olmadan değiştirme. Kayıtta tut. |
| Ahir_Ic_Mekan | "Hayalet bacak" (at görselinde artık bacak izi) | `c82e509` ile maske geri alındı; K-4/K-8 özgün ahır değiştirilmez | Yalnız kırpma/konumla gizle. Özgün dosyaya yazma. |
| Sohbet (E/K) | Simüle oyuncu adları görünüyor. Kaynak: `shared/world.js` `chat.list`/`chat.peek` içinde `ctx.bots` → `botChatter`. | Sahte veri kuralına (K-12: sahte oyuncu yok; PUANLAMA_TALIMATI 07.12 eki) uygunluğu **doğrulanmadı** | Yerel/sunucu kipte `ctx.bots` ne zaman açık, kontrol et. Kurala aykırıysa kapat ya da açıkça "sistem" diye etiketle. Ürün sahibine sor. |
| Ortak_Yukleme | Kırmızı amblem üçüncü taraf bir simgeye benziyor (not; Tur 5'ten beri puan düşülmedi) | K-11: özgün armalar korunur | Yalnız not. Kullanıcı bilgilendirilmeli. |
| Kader_Carki (E/K) | Kartlarda "KIR" yazısı ve seçim görünürlüğü sorunu (bkz. §4.4); K çark dilimleri düz dolgu | Yarım deneme geri alındı | §4.4 |
| Duyurular (E/K), Bildirimler_Elentha, Klan (E/K) | İkinci duyuru kartı gövdesi alt çerçevede soluyor; 3. bildirim satırı görünmüyor; klan listesi tek satıra sıkışmış | Yapısal yükseklik sorunu | Liste alanına esnek yükseklik ver, başlık bandını incelt |

---

## 4) Mekanik hatalar (DÜZELTİLMEDİ)

### 4.1 Çevrimiçi sandık "AL" yaklaşık 57 sn erken görünüyor

- **Belirti:** İstemci sandığı "hazır" gösteriyor. Oyuncu AL'a basıyor, sunucu `not-yet` ile reddediyor. P7-A'nın 4 koşusunda da "çevrimiçi alındı=false", akçe ve enerji değişmedi.
- **Kanıt:** `BK/kanit_fable/b6/p7a_duman_c377a79/cevrimici_repro.json` ve `.js`. Sunucu `online.ms` değeri 0 → 58450 → 118414 → 178491 basamaklarıyla ~60 sn'de bir artıyor, istemci sayacı ise sürekli akıyor. Erken görünme süresinin ~57 sn olduğu oturum ölçümüdür.
- **Kök neden:**
  - İstemci `oyun-son/js/ui-cevrimici.js:15` geçen süreyi yerelde sayıyor: `elapsed = O.ms + min(ONLINE.gapMs, now − O.seenAt)`.
  - Sunucu `oyun-son/shared/metaops.js:53–57` `online.tick` süreyi yalnız tick geldiğinde biriktiriyor (~60 sn aralık).
  - `online.claim` (s. 59–68) son tick'ten sonra geçen süreyi eklemeden `o.ms < S.min*60000` denetimi yapıyor.
- **Öneri:** Birini seç:
  - (a) `online.claim` içinde önce `o.ms += max(0, min(ONLINE.gapMs, env.now − o.at)); o.at = env.now;` yap.
  - (b) İstemci claim'den hemen önce `online.tick` göndersin.
  - Seçimden sonra birim testi ekle: sınırda alım, gapMs aşımı, sekme gizliyken süre sayılmaması.
- **Etkisi:** Ödül kuralı değişmez, yalnız zaman hesabı düzelir. `shared/metaops.js` Batu alanındadır (Opus listesinde değil).

### 4.2 Yerel kipte (DD_LOCAL) çıkış, ağ isteği atıyor → 501

- `oyun-son/js/api.js:204` `logout()` her durumda `remote.call('/api/auth/logout')` çağırıyor. Yerel kipte statik sunucu `501 Unsupported method ('POST')` döndürüyor ve konsolda hata görünüyor. Akış devam ediyor (hata yutuluyor).
- **Kanıt:** P7-A dört JSON'un `hata` alanı: `501 /api/auth/logout`.
- **Öneri:** `if (!LOCAL)` koşulu ekle (dosyada `LOCAL` sabiti `payCall` içinde kullanılıyor). Ardından konsol hatası 0 olmalı.

### 4.3 Enerji tavanı aşılıyor (HUD "160/120")

- `oyun-son/shared/content.js:120` `ENERGY = { max: 120, …, levelUpBonus: 30 }`. `oyun-son/shared/modes.js:97` `addXp` içinde `p.energy += ENERGY.levelUpBonus` tavana bakmıyor.
- **Kanıt:** P7-A `durum_baskent.enerji = 160` (Sv. 3, yeni hesap).
- Rehber metni (`js/ui-rehber.js:52`) "En çok 120 enerji birikir" diyor. Savaş sonucu ekranı "+30 enerji" gösteriyor (`js/ui-battle.js:373`).
- **Ürün kararı gerekiyor:** Tavan yenilenme için mi geçerli (bonus tavanı aşabilir), yoksa mutlak mı? Karar verilene kadar kod değiştirilmemeli. Karardan sonra ya `Math.min` eklenmeli ya da HUD/rehber metni "tavan üstü" durumunu açıklamalı. XP ve ekonomi testleri (V23, V36) yeniden koşulmalı.

### 4.4 Kader Çarkı kart yazısı ve seçim görünürlüğü

- Kartlardaki "KIR" yazısı ve seçili kartın görünürlüğü için yarım bir deneme yapıldı, sonra geri alındı. Mevcut hâl duruyor. Çalışma ağacında kalıntı yok: `git status` yalnız `tools/paket/durum.json` değişikliğini gösteriyor.
- Tur 11: Kader_Carki_Kragmir 87 (dilim dokusu −5). Elentha da ≥85.
- **Öneri:** Önce sorunu ekran görüntüsüyle tanımla, sonra düzelt. K-7'ye uy: yeni günlük ücretsiz çevirme yok.

### 4.5 Bu oturumda depoda bulunan ek teknik açıklar

- **Paket durumu commit'lenmedi (yüksek öncelik).** `4715467` commit'i `oyun-son/index.html` dosyasını yeni paketlere bağlıyor (`pk-oyun-174351e3fe.js`, `pk-stil-42e1f4dda1.css`). Ama `tools/paket/durum.json` HEAD'de hâlâ eski adları taşıyor (`pk-oyun-79570edd7a.js`, `pk-stil-a0f16faec9.css`). Doğru hâli çalışma ağacında, commit'lenmemiş (`git status`: ` M tools/paket/durum.json`).
  - Sonuç: temiz bir klonda `test/statik/paket_taze.mjs` büyük olasılıkla BAYAT der. Bu çalıştırılmadı, doğrulanmadı.
  - Yapılacak: paketi yeniden üret ya da bu dosyayı commit'le, sonra `paket_taze` koş.
- **P7-A'da Örs gerçekten denenmedi.** Dört koşuda da "Onayla" devre dışıydı, `Örs işlemi=false`, toz 0. Örs penceresi açıldı ama basma/başarı/başarısızlık yolu dumanla sınanmadı. Bu yol yalnız `KORANT_V22_ORS_TEST` ve birim testleriyle kapsanıyor.
- **Yerel `origin/team-b/batu-devam` izleme ref'i `28d3530`'da.** HEAD 32 commit önde görünüyor. Push durumu bu belgeyi hazırlarken doğrulanmadı (fetch yapılmadı).
- **N1 kalıntısı:** `tools/kabul/uret.mjs:34` hâlâ sabit `timeout: 1800000` kullanıyor. İlerleme/durgunluk bekçisiyle hizalanmadı (`BK/FAZ_KAPILARI.md` N1).

---

## 5) Ekonomi/denge (B2) açıkları

Kabul ölçütleri değişmez. Gizli tohum geliştiriciye verilmez; Git'e ya da devir paketine konmaz. Koruma (muhafız) olmadan kabul kipi BLOCKED. Ayrıntılı matris: `BK/kanit_fable/b6/B2_DURUM_MATRISI.md`.

| Kalem | Ölçüt | Son durum | Kanıt |
|---|---|---|---|
| D-1 / S1 (Sv65 kontrollü hayatta kalma baskısı) | Sv65 Nadir +7/+5 her %95 GA ⊂ [1,15; 1,30] | **FAIL ×2.** Deneme 1: öfke E∈{50,44,38}, GA alt ≤1,108. Deneme 2: C1 "Kül Yarası" 1,1077 [1,0982; 1,1168], C2 "Aşınan Can" 1,0996 [1,0910; 1,1078]. Ön kayıt dışı keşif en çok ≈1,126–1,139 verdi (alt sınır ≤1,152, ölüm oranları kabul dışı). S2–S5 kullanıcı kararıyla RED. Ürün kaynağı değişmedi. | `D1_S1_ON_KAYIT*.md`, `D1_S1_SONUC*.md`, `d1_s1/`, `b2_tur2/s1/` |
| H1 Köz | 0,30 Köz/oyuncu/65 gün; blok Student-t %95 GA tamamı [0,285; 0,315]; 16×64 = 1.024 yörünge; anlık 64 savaş; günde 3 hak | Yalnız geliştirme provası: ort. 0,300359, GA [0,297612; 0,303106]. **Kabul değil.** GPT/Neon 02 koşucu kimliğini değiştirdi; birleşik adayda yeniden koşulacak. | `h1_n64/SONUC.md` |
| Sv30/50/65 Nadir +7/+5 | her GA ⊂ [1,15; 1,30] | Taban N=64: Sv30 1,1616 [1,1529; 1,1705], Sv50 1,1687 [1,1594; 1,1787], **Sv65 1,1007 [1,0921; 1,1089] FAIL** | `B2_DURUM_MATRISI.md` B |
| Uzmanlık oranı | en yüksek/en düşük ≤1,50 | Taban 1,496 (pay çok dar). C1 1,611 ve C2 1,524 FAIL. | aynı |
| XP | Normal/Bronz/Gümüş/Platin Sv65: 40/36/32/28 gün ±1 | 39,28 / 36,79 / 31,63 / 27,61 (geliştirme; tekrarlanmadı) | `h1_n64/SONUC.md` |
| Defter 65/180/365 | 12 profil + 16 rota, resmî katkı havuzu | Kısmi: 6 profil + 4 rota alt kümesi | `b2_tur2/c_ekonomi/` |
| Ortak baraj = 0 iken Normal oyuncu 65 günde ≥1 Köz | 16/16 rota | 4/4 alt küme (ilk tam Köz günü 18) | aynı |
| Tekrar oynatma (replay) | 1.024 bayt eşitliği (motor 93 ya da yetkili sonraki) | Geliştirici birleşiminde 1.024/1.024 bildirildi. Birleşik aday kanıtı değil. | `B2_OPUS_859ef66_BIRLESIM_RAPORU.md` §3 |
| Gerçek PostgreSQL finalleri | tam regresyon RC=0, 0 atlama, birleşik adayda | Son tam koşu `c82e509` (PG dahil) geçti. Birleşik aday yok. | `regresyon_tam_c82e509.log` |
| `b2_girdi_esitligi` | etkin girdi eşitliği | Küme genişletildi (139 dosya). Birleşik adayda koşulmadı. | `B6_ARA_YOL_HARITASI.md` 2.5 |
| NI-3 Rehber metni | metin = kural | `b5c45d7`'de 10 bulgu vardı. `8095825` ve `c80cf71` düzeltme içeriyor; ör. bulgu 1 "sert tavan yok" düzeltilmiş görünüyor (`js/i18n/en-ui.js:604`). **Bağımsız yeniden denetim yok.** | `b2_tur2/d_ni3/NI3_DENETIM.md` |
| KIT_URUN sürümü | R28/R29 kapanınca sabitlenecek | Bu dalda `KIT_URUN = 2`. Opus dalı (yerel bilgiye göre `8c0c8c4`) **KIT_URUN = 1'e kontrollü dönüş** yaptı ve `meydan-denge.js`'e `kurulumFreniNorm` ekledi (`e47e625`). Bu dala alınmadı. | `git log 859ef66..origin/claude/opus-55-developer-prep-5qkdws` |
| Ekonomi istismarı, +5 Örs/Muska, yasa dışı kuşanım | geliştirme düzeyinde geçti | Birleşik adayda tekrarlanacak | `B2_DURUM_MATRISI.md` |

D-1 için sonraki adım: Opus `battle.js` teslimi geldikten sonra yeni, ön kayıtlı, birleşik bir mekanik tasarım. OA-2 kancası tek başına yetmiyor. Statik çarpan taraması tekrarlanmayacak. Ürün/ölçüm kuralı değişikliği gerekirse kullanıcıya götürülür.

---

## 6) Performans (B4)

**Durum: FAIL (prova; resmî değil).** Kanıt `BK/kanit_fable/b6/b4_prova_c377a79/`. Ölçülen paket `c377a79`'dur, güncel HEAD değil.

- **Koşul:** 667×375, dpr 1, CDP CPU 4×, iniş 1,6 Mbit/s, çıkış 750 kbit/s, gecikme 150 ms. Servis çalışanı engelli. Başsız Chromium (Playwright).
- **Uyarı:** Ölçüm sırasında makine yüklüydü (`loadavg` 8,5–10,6). Bu yüzden ölçüm resmî sayılamaz.
- **Ölçüt:** "oynanabilir" anı (başkent HUD'u etkileşime hazır). Hedef: 3 soğuk + 3 sıcak ortanca <10 sn, hedef <6 sn.

| Varyant | Soğuk (3 koşu) | Soğuk ortanca | Sıcak (3 koşu) | Sıcak ortanca | Oynanabilir ana kadar |
|---|---|---|---|---|---|
| Sıkıştırmasız (`b4_prova.json`) | 80,1 / 82,1 / 86,1 sn | **82,1 sn** | 17,5 / 11,6 / 25,3 sn | **17,5 sn** | 49 istek, ~14,5 MB |
| gzip (`b4_prova_gzip_varyant.json`, `gzip_sunucu.js`) | 55,4 / 60,0 / 57,2 sn | **57,2 sn** | 11,2 / 8,4 / 17,2 sn | **11,2 sn** | ~10,0 MB |

Ek ölçüler (sıkıştırmasız soğuk ortanca): ilk ekran 14,8 sn, FCP 11,2 sn, LCP 15,2 sn, JS yığını 37,3 MB.

En büyük kaynaklar (sıkıştırmasız, oynanabilir ana kadar):

| Dosya | Bayt | Not |
|---|---|---|
| `js/pk-oyun-*.js` | 2,37 MB | ana paket |
| `css/pk-stil-*.css` | 1,88 MB | **render engelleyici;** gömülü görseller içeriyor |
| `audio/intro.ogg` | 1,11 MB | açılış müziği (korunur; akışla başlar) |
| `js/v51-hud21-sancak.js` | 0,75 MB | HUD |
| `img/p35/v15-portre-sancak.bin` | 0,70 MB | V15 portre |
| `vendor/three/build/three.module.min.js` | 0,67 MB | statik içe aktarım |
| `audio/v51/muzik/m01_elentha_baskent.ogg` | 0,63 MB | başkent müziği |
| `img/korant-acilis.jpg` | 0,60 MB | açılış görseli (kullanıcı kararıyla değişmez) |
| `img/p35/v15-olustur.bin` | 0,57 MB | V15 oluşturma |
| `js/p34-katman-png.js` | 0,55 MB | base64 PNG gömülü JS |

Bant alt sınırı: 14,5 MB ÷ 200 kB/s ≈ 72 sn. Hedefe ulaşmak için oynanabilir ana kadar inen bayt ~1,5–2 MB'a düşmeli.

Öneriler (işlev/kaliteyi bozmadan, özgün varlıkları değiştirmeden):
1. Sunucu ve Yapıt tarafında sıkıştırma (gzip/brotli). Yapıt barındırmasının sıkıştırma davranışı ölçülmedi.
2. Müzik, `.bin` ve base64 JS (`p34-katman-png.js`, HUD, portre) oynanabilir andan sonraya ertelensin ve istek anında yüklensin.
3. Kritik CSS ayrılsın. `pk-stil` içindeki gömülü görseller ayrı ertelenen dosyaya alınsın (`tools/paket/css-ertelenen.json` mevcut mekanizma).
4. `three` tembel yüklensin (paket yeniden bölmesi gerekir; `BK/B6_KAPANIS_MATRISI.md` 05.12 notu).
5. Optimizasyondan sonra boş makinede **resmî** 3 soğuk + 3 sıcak ölçüm yapılsın, tam regresyon ve görsel eşdeğerlik ("Tarayıcı stil eşdeğerliği") koşulsun.

Dosya sınırı: son tam koşuda 501/511 yayın dosyası vardı. Erteleme yeni dosya ekleyecekse sınır payı yalnız 10 dosyadır.

---

## 7) Eksik testler ve koşulmamış doğrulamalar

| # | Eksik | Neden önemli | Komut/kanıt yeri |
|---|---|---|---|
| 1 | **Tam regresyon Tur 11 (`62a6699`, `f098844`) ve Tur 12 (`4715467`) sonrası KOŞULMADI.** Son tam koşu `c82e509`: 56 GEÇTİ, RC=0. | Tur 11–12'de `ui-battle.js`, `ui-yetenek.js`, `ui-town.js`, `ui-dunya.js` ve paket değişti | §10.3 |
| 2 | Temiz klonda `paket_taze` (bkz. §4.5) | HEAD'de `durum.json` eski | `node test/statik/paket_taze.mjs oyun-son` |
| 3 | Tur 12 dokunma ölçümü depoda yok | 0 ihlal beyanı doğrulanmadı | `OLCE=…/olce.js` ile `b3_cek.js` |
| 4 | Tur 12 EN çekimi ve `en_kaynak` taraması | Yeni dizgi eklendi (`en-ui.js` +1) | `node test/dil/en_kaynak.mjs oyun-son` |
| 5 | 412×915 dikey yeniden denetim | Tur 6'dan beri yapılmadı | `tur6/dikey_412x915_RAPOR.md` yöntemi |
| 6 | P7-A birleşik adayda tekrar. Örs gerçek basma, çevrimiçi ödül alımı, çıkış konsolu 0 hata. | P7-A `c377a79` paketindeydi | `p7a_duman.js` |
| 7 | B4 resmî ölçüm | Prova yüklü makinede ve eski pakette yapıldı | `b4_prova.js` |
| 8 | B5: `tools/yapit/uret.mjs` + `dogrula.mjs --tarayici`, `sandbox_test.js` 7/7, `b0_rota_guncel.js` iki halk | Hiç koşulmadı (bu aday için) | §10.5 |
| 9 | B2 birleşik aday doğrulamaları: `b2_girdi_esitligi`, D-1, Sv30/50/65, uzmanlık, H1 1.024 + doğrulayıcı, defter 12+16, XP, replay 1.024, PG 0 atlama | Opus adayı bekleniyor | `B2_DURUM_MATRISI.md` C |
| 10 | §4.1–§4.3 düzeltmeleri için birim testleri | Henüz yok | `test/birim/` |
| 11 | 115 A/V insan dinlemesi, 32 kapanış, 17 doğru durum, 21 tarihsel çekim, varlık kanıtı | Hiç yapılmadı | §3.3 |
| 12 | Sohbet simüle adlarının sahte veri kuralına uygunluğu | Doğrulanmadı | `shared/world.js` `botChatter` |
| 13 | Çevrimiçi liste kaldırma (K-12) TR/EN canlı doğrulama | Kanıt bulunamadı | — |
| 14 | NI-3 bağımsız yeniden denetim | Düzeltmeler doğrulanmadı | `NI3_DENETIM.md` |
| 15 | Neon Rev3 (O-5/O-6/O-7/O-8/O-10) ve O-2 birleşik paketli canlı doğrulama; O-10 Kurtadam (1-25) sprite'ı | `B6_ARA_YOL_HARITASI.md` 3.6/3.7 AÇIK | — |

---

## 8) Tamamlanmamış görevler (öncelik sırasına göre kontrol listesi)

**Hemen (küçük, engelleyici):**
- [ ] `tools/paket/durum.json` ile paket tutarlılığını sağla: `node tools/paket/paketle.mjs` çalıştır, `paket_taze` ile denetle, commit'le (§4.5).
- [ ] Tur 12 sonucunu §3.2'ye işle ve `tur12_puan.json` ile `tur12_olcum_ozet.md` dosyalarını depoya koy.
- [ ] Tam regresyonu güncel HEAD'de koş, logu `BK/kanit_fable/b6/regresyon_tam_<sha>.log` olarak kaydet (§10.3).
- [ ] §4.1 çevrimiçi sandık düzeltmesi + birim testi.
- [ ] §4.2 yerel kipte çıkış isteği düzeltmesi.

**B3 kapanışı:**
- [ ] Tur 12 sonrası 85 altı kalan ekranlar ve zorunlu retler. Önce ortak pencere/sahne oranı (§3.4 ilk satır), sonra ekran bazlı işler.
- [ ] Varlık kaynaklı kusurları mevcut varlıklarla çöz ya da açık kayda geçir (yeni üretim turu yok).
- [ ] 412×915 denetimi, 17 doğru durum, 21 tarihsel çekim.
- [ ] 115 A/V + 32 kapanış: insan dinlemesi ve bağımsız doğrulayıcı.
- [ ] 86/48 varlık kanıtı ve KORU/reuse/canlı hedef listesi.
- [ ] K-12 TR/EN canlı doğrulama. Sohbet simüle adları kararı.
- [ ] `BK/B3_DEVAM.md` dosyasını Tur 7–12 ile güncelle.
- [ ] Ham kabul kanıtı için kalıcı ve özel bir teslim yeri tanımla (kullanıcıyla).

**Ürün kararı gelince:**
- [ ] §4.3 enerji tavanı, O-12 jingle, K-1/U-1 Ustalık.

**B2 (Opus adayı geldikten sonra; `B2_DURUM_MATRISI.md` C sırası):**
- [ ] Opus dalının seçici bütünleştirilmesi (3 yönlü semantik diff, sürüm/etkin girdi denetimi, paket yeniden üretimi). OA-1 bildirimine bak: (1) motor, (2) bot/kit, (3) tohum/kabul koşucusu "değişti/değişmedi" satırları.
- [ ] `b2_girdi_esitligi` → D-1 yeni ön kayıt → Sv30/50/65, uzmanlık, R28/R29 → H1 1.024 → defter, XP → replay 1.024, PG.
- [ ] Aday dondurulmadan önce iki tohum kaydının kapsamı ve kullanılmış açık tohumların doğrulanması (2.6).

**Performans ve teslim:**
- [ ] B4 optimizasyonu ve resmî ölçüm (§6).
- [ ] B5: paket kökü/import yüzeyi fail-closed + negatif test, ≤511, H-4/N1, özel Yapıt, iki halk tam rota, gerçek PG RC=0.
- [ ] P7-A'yı birleşik adayda tekrarla.
- [ ] B6-Ara: tek temiz SHA, kanıt manifesti (SHA-256), kapanış matrisi (`BK/B6_KAPANIS_MATRISI.md` güncellenir), ZIP ≤30.000.000 bayt, Git bundle, geri kurulum.
- [ ] N1: `tools/kabul/uret.mjs:34` sabit zaman aşımı.

---

## 9) Sahiplik ve Opus arayüzü

- **Opus oturumu** (ayrı geliştirici, Batu'nun iç ajanı değil): dal `claude/opus-55-developer-prep-5qkdws`.
  - Kapsamı: R28/R29, Ö1/Ö2/Ö3, D-2.
  - Geçici tek sahibi olduğu dosyalar: `oyun-son/shared/battle.js`, `shared/meydan-denge.js`, `shared/kitsecici.js`, `shared/bots.js`, `tools/denge/**`, `test/denge/**`.
  - **Bu dosyalara B oturumu yazmaz.**
- **Batu/B takımı:** geri kalan her şey. `combat.js`, `world.js`, `modes.js`, `metaops.js`, `content.js`, UI, CSS, i18n, paket, sunucu, H1/D-1, B3/B4/B5/B6.
- **İstek kaydı:** `BK/kanit_fable/b6/OPUS_ARAYUZ_ISTEKLERI.md`.
  - OA-1 (bildirim isteği): AÇIK. Teslim notunda motor, bot/kit ve tohum/koşucu değişikliklerinin "değişti/değişmedi" satırları isteniyor.
  - OA-2 (parametreli öfke kancası): kayıtlı ama **uygulama istenmiyor.** Tek başına Sv65 kapısını kapatmıyor.
  - **Bu kaydın Opus oturumuna ulaştırılması gerekir.** İletişim otomatik değildir; kullanıcı yolu (dal + dosya) Opus'a iletmelidir.
- **Opus dalında alınmamış commit'ler** (yerel uzak bilgisine göre; fetch yapılmadı): `a44873b`, `d5567e9`, `8c0c8c4`, `c52b18f`, `e47e625`.
  - İçerik: R28/R29 yeni dönem ön kaydı, Ö2 nedensel küçük set, `KIT_URUN=1` kontrollü dönüşü, D-2 `kurulumFreniNorm`.
  - Mini tur 1 GEÇMEDİ (R29 700M/710M 3/5 · 2/1).
  - `859ef66..e47e625` arasında `oyun-son/` değişikliği: `shared/kitsecici.js` (1 satır), `shared/meydan-denge.js` (+23).
  - Bu commit'ler HEAD'in atası değil. Final aday değiller; bütünleştirme Opus teslim notuyla yapılmalı.
- **Ortak dosya istekleri (B3 ↔ B2):** `BK/ORTAK_DOSYA_ISTEKLERI.md`.
  - O-3/O-9 ganimet önizleme UI bağlı (`js/ui-battle.js`, `js/ui-zindan.js` `codex.stage/dungeon` kullanıyor).
  - O-11 posta sil bağlı (`js/ui-town.js:424–436`, `shared/world.js:170 mail.delete`).
  - O-12 uygulanmadı.
  - O-1/O-5/O-6 çizim ve kadraj Batu'da AÇIK.
  - O-10 Kurtadam doğrulanmadı.

---

## 10) Çalıştırma ve komut rehberi

Her komuttan önce `cd /home/user/korant-online-v51-team-b` (oturumda cwd sıfırlanır). Ortak ortam değişkeni:

```
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
```

### 10.1 Paketleme ve tazelik
```
node tools/paket/paketle.mjs
node test/statik/paket_taze.mjs oyun-son        # kaynak ↔ paket karması
node test/statik/dosya_siniri.mjs oyun-son      # ≤511 yayın dosyası + başvurular
```
`pk-*` ve `index.html` elle düzenlenmez ve başka daldan kopyalanmaz. Her zaman birleşik kaynaktan yeniden üretilir. `tools/paket/durum.json` paketle birlikte commit'lenir.

### 10.2 Hızlı denetimler
```
node test/dil/en_kaynak.mjs oyun-son                                         # EN çevrilmemiş dizgi (0 olmalı)
node --experimental-default-type=module test/icerik/yashka_kimlik.mjs oyun-son  # Yashka kimliği
bash test/calistir.sh                                                         # tarayıcısız (~3 dk)
```
JS'e eklenen her görünür Türkçe metin `oyun-son/js/i18n/en-ui.js` dosyasına da eklenir.

### 10.3 Tam regresyon (gerçek PostgreSQL dahil)
```
bash test/sunucu/pg-hazirla.sh
env -u DATABASE_URL NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global PORT=8795 bash test/calistir.sh tarayici
```
Özet `test/son-kosu/ozet.txt` dosyasında. Logu `BK/kanit_fable/b6/regresyon_tam_<sha>.log` olarak kaydet. Beklenti: "TÜMÜ GEÇTİ", RC=0, `test/son-kosu/atlanan.txt` boş.

### 10.4 B3 çekim ve puanlama akışı (kısa)
1. Paketle ve tazeliği denetle (10.1).
2. `python3 -m http.server 8790 -d oyun-son &`
3. Çekim + dokunma ölçümü, iki halk × iki ölçü × iki dil:
   `PORT=8790 [DIL=en] OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)" node tools/p35/b3_cek.js <sancak|ocak> <çıktı> 880x406,667x375`
   (`YALNIZ=<Ekran>` ile tek ekran çekilebilir.)
4. Çift görüntü: `python3 tools/p35/b3_cift.py <özgün 1536×864 P35 referans kökü> <çekim> <çıktı>`. Referans kökü özgün ZIP'tir (SHA-256 `f14c9326…`, `BK/BATU_DEVIR_MAKBUZU.md`). `devir/cift2` referans kökü değildir.
5. Bağımsız puanlama: `BK/kanit_fable/b3/PUANLAMA_TALIMATI.md` + `BK/RUBRIK.md`. Rubrik 35/20/20/15/10; 108 ekranın **her biri** ≥85, hedef 90. Puanlayıcı üretici olamaz.
6. Sonuçlar: `tur<N>_puan.json` ve `tur<N>_olcum_ozet.md` depoya. Ham görüntüler büyük olduğu için kamuya açık depoya konmaz; kalıcı özel yer tanımlanmalı.

### 10.5 P7-A, B4, B5
```
# P7-A (paketli oyun 8791'de sunulurken)
PORT=8791 CEVRIMICI_BEKLE=1 node docs/B_KOORDINASYON/kanit_fable/b6/p7a_duman_c377a79/p7a_duman.js <sancak|ocak> <667x375|880x406> <çıktı.json> <ekran_dizini>
# B4 provası (gzip varyantı için gzip_sunucu.js ile sun)
node docs/B_KOORDINASYON/kanit_fable/b6/b4_prova_c377a79/b4_prova.js http://127.0.0.1:8791/ <çıktı.json> 3
# B5 Yapıt
node tools/yapit/uret.mjs oyun-son yapit_cikti
node tools/yapit/dogrula.mjs yapit_cikti --tarayici
NODE_PATH=… node tools/yapit/sandbox_test.js <sancak|ocak> <WxH> <normal|kati> <çıktı.json> [ekran_dizini]
NODE_PATH=… node tools/yapit/b0_rota_guncel.js <sancak|ocak> <WxH> <dpr> <çıktı.json> <ekran_dizini>
```
Not: `p7a_duman.js` içinde mutlak yol var (`/home/user/korant-online-v51-team-b/test/tarayici/ilerleme.js`). Başka ortamda düzeltilmeli. B4 ölçümü boş makinede yapılmalı; `loadavg` kayda geçirilmeli.

### 10.6 Bağlayıcı kurallar (devralan için)
- Yalnız `team-b/batu-devam` dalına yaz. Force-push, reset, rebase ve otomatik PR yok. A takımı birleştirmesi yok. `team-b/integration` yalnız yönetim kaydıdır.
- Genel yayın, harcama, gerçek ödeme, gerçek oyuncu verisi ve sır yok. Gizli tohum hiçbir aşamada geliştiriciye/Git'e gelmez.
- Opus dosyalarına (§9) yazma. Gereken her şey `OPUS_ARAYUZ_ISTEKLERI.md` kaydına girer.
- Ürün kararları: `BK/BATU_SON_DEVIR_HAZIRLIK.md` K-1..K-12.
  - K-1/U-1 Ustalık mekaniği AÇIK
  - K-2 Karaborsa
  - K-3 yeşil tenli ork
  - K-4 42 özgün sahne
  - K-5 pencere adları
  - K-6 Örs
  - K-7 günlük ücretsiz çark yok
  - K-8 Ahır
  - K-9 Meydan
  - K-10 korunan terimler
  - K-11 amblemler
  - K-12 çevrimiçi liste kapsam dışı
- Kabul ölçütleri, eşikler, örneklem ve tohum kuralları değiştirilmez. Kör tekrar ve yapay PASS yok. Ham kanıt değiştirilmez.
- Her koşuda kayda geçir: amaç, SHA, etkin girdiler, komut, ortam, ham sonuç, RC (devir §5.5).

---

## 11) Açık kullanıcı kararları

| No | Karar | Bağlam | Etkilediği |
|---|---|---|---|
| O-12 | Savaş sonu zafer/yenilgi ezgisi, sunucu doğrulamasından önce ZAFER/YENİLGİ bandıyla birlikte mi çalsın? | `combat.js:892` `SFX.end()`; bant ~1,6–1,7 sn sessiz; çift çalma riski | B3 A/V |
| Enerji tavanı | Seviye atlama bonusu 120 tavanını aşabilir mi? | §4.3 | Mekanik, HUD, rehber, ekonomi testleri |
| K-1 / U-1 | Ustalık mekaniği/ekranı | Kapı kapatılmayacak; yeni mekanik eklenmez; doğru ekran durumu ve 667/44 px işleri açık | B3 (Karakter_Ustalik E/K) |
| (öneri) Sohbet simüle adları | `ctx.bots` sohbet satırları ürün kuralına uygun mu? | §3.4 | B3, K-12 |
| (not) Ortak_Yukleme amblemi | Üçüncü taraf simgesine benzerlik | K-11 | Bilgi |
| (not) "Kragmir Dağ Salonları" çevirisi | Bir yerde çevrilmiş, diğerlerinde korunmuş | K-10 | EN |
| (operasyon) Ham kanıt için özel teslim yeri | Scratchpad kalıcı değil | §3.3 #11 | B3/B6 kanıt |

---

## 12) Oynanabilir Yapıt

**Güncel Yapıt: YAYINDA (özel, yalnız sahibi)** — https://claude.ai/artifact/Fq5veJCATkVLDxkt7zcXiv , sürüm `1796733126-35e7`, oyun paketi `8f104d4`, 511 dosya. Şerh: derleme 516 dosya çıktığı için (sınır 511) yalnız yayın çıktısından 5 dosya çıkarıldı: `audio/arka-plan.mp3`, `boss.mp3`, `intro.mp3`, `kizil-goz.mp3` (Ogg Opus çalamayan eski tarayıcı yedeği; o tarayıcılarda bu 4 müzik çalmaz) ve `fonts/OFL-SourceSerif4.txt` (lisans metni; depoda duruyor). Kalıcı çözüm (yapılmadı): `tools/yapit` dosya sayısını ≤511'e indirecek kural. Canlı Yapıt elle oynanarak DOĞRULANMADI; sandbox testi bu sürümde koşulmadı.

Not: `BK/B6_KAPANIS_MATRISI.md` içindeki eski Fable Yapıtı (`cb5b8f1` dönemi) bugünkü adayı temsil etmez ve B5/B6 kanıtı sayılmaz.

---

## 13) GÜNCEL KULLANICI TALİMATI — FABLE DEVİR ALACAK (08.12.2026)

**Bu ek son bağlayıcı kullanıcı kararıdır.** Yukarıdaki Batu raporu tarihsel kanıttır; eski açık kararlar ve hedefler bu ekle ve güncel REV04 ile aşılır. Batu oturumuna erişilemiyor. Fable, aynı tek entegrasyon sorumluluğunu devralır; çalışmayı sıfırdan başlatmaz. Güncel dal başını kontrol et; bu ek öncesi teslim `7b80f3e`, oyun kaynağı `8f104d4`. Yalnız `team-b/batu-devam` üzerinde ürün çalış; mevcut yetki sınırları aynen.

**İlk okunacak:** [integration — REV04_TEKNIK_GECIS.md §11–16](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/499c8be07444b4bfcc4c1b42b7f91a957218ea27/docs/B_KOORDINASYON/REV04_TEKNIK_GECIS.md), [merkezi REV04 karar kaydı](https://github.com/fatihkurnzz/korant-online-v51-team-b/blob/499c8be07444b4bfcc4c1b42b7f91a957218ea27/docs/B_KOORDINASYON/B2_KARAR_REV04_KABUL.md). Bu sabit sürümü ve daha sonra onaylanan güncel integration kararlarını esas al. Eski rapordaki <10 sn ortak hedef, enerji tavanı sorusu, S1 yeni mekanik önerisi ve müzik lisans araştırması geçerli talimat değildir.

1. Kaldığın yerden gerçek açıkları tamamla. Tur16: 104/108 ≥85, üç zorunlu ret. Kristal Nöbeti iki halk 80/74, Yetenek Ağacı iki halk 69/66; 4 ganimetli Kragmir zafer düğme taşması açık. Tur17 commit yok; yeniden başlama zorunluluğu değil, gerçek son kaynak esas. ≥85 ve teknik retsiz ekranı yeniden tasarlama. Yeni pilot yok. Geçerli kanıtları koru; yalnız etkilenmiş alanları ve zorunlu eksik doğrulamaları tamamla.
2. **Onaylı harita:** [VAHRAN_DIYAR_HARITASI_ONAYLI.png](https://drive.google.com/file/d/1J6ESQv26zhLCh19kWqzIpzjiMas41ebq/view?usp=drivesdk), 2336×1752, 8.321.345 bayt; SHA-256 `3a0507de16c4f4e18c24ac83a127d2af58d6f29398695102f90364eea7b4bdf1`. İndir ve hash doğrula; `oyun-son/sahneler/diyar_haritasi.webp` yerine optimize türevini kullan, tasarımı değiştirme. Mevcut tıklama/bölge mekanikleri ve TR/EN, iki halk, üç mobil profil korunur. Yeni yayın dosyası ekleme, kaynak PNG arşivde kalsın. Erişim engeli varsa dürüstçe kaydet, diğer işleri durdurma.
3. Erken şerhli Yapıt yayını 516/511 nedeniyle BLOCKED. Gerçek yayın dışı, pakete gömülmüş kaynak dosyaları doğrulanmış `kaynak_yalniz` ile ayır; ürün varlığı veya dinamik import silme, sınırı yükseltme. Taze paket, başvuru/fail-closed, ≤511, ≤30.000.000 bayt/ZIP. Güncel özel oynanabilir Yapıtı gerçek erişilebilir bağlantı, temiz aday SHA, kapsam ve açık kusur şerhleriyle teslim et. Bu erken teslimi nihai PASS sayma.
4. B4: mevcut 667×375 CDP 4× CPU, 1,6 Mbps/750 kbps/150 ms koşullarında ayrı üçer medyan soğuk ≤30 sn ve sıcak ≤10 sn. Hedef sağlanırsa sırf daha iyi sayı için optimizasyon uzatma. Performans/ürün sırasını koru. §13'teki güncel kapanış listesi (A/V, 108 ekran, 32 kapanış, P7-A, B5/B6 vb.) bağlayıcı; bağımsız kabul ayrı.
5. Seviye atlama mevcut enerjiye **+120** ekler, tavana kırpılmaz. §13 diğer onaylı ürün kararları geçerli. Lisans belgelemesi kapalı; yalnız iki eski yedek müziğin güvenli ikamesi ve ACE-Step MIT bildirimi kalır. Yeni ses/müzik üretimi veya lisans araştırması yok.
6. Opus `b2d0876` itibarıyla T1 tam ölçümü in_progress; sonuç ve gerçek teslim SHA'sını al, acele PASS ilan etme. GPT Köz/H1/ekonomi teknik teslimi `f318e7e` korunur. B0/B1 yeniden açılmaz; S1 yeni geliştirme kapalı, H1/XP/Köz eğrileri yeniden kalibre edilmez. Muhafız seed ve bağımsız kabul kuralları değişmez. Mevcut çalışma planını ve görev sıralamasını koru, ara onay isteme. Gerçek eksik/teknik kusur ve zorunlu doğrulamaları tamamla; aynı işi kör tekrarlama.

Bu ek yalnız koordinasyon/devirdir, ürün değişikliği veya tamamlanmış test değildir. Tarihsel teslim raporu yukarıda aynen korunmuştur.

### 13.1. Drive erişimi olmayan ortam için depo içi kaynak

**Drive bağımlılığı kaldırıldı:** Onaylı harita, bu dalda `docs/B_KOORDINASYON/varlik_devir/VAHRAN_DIYAR_HARITASI_ONAYLI.webp` olarak hazırdır. 2336×1752 RGBA, WebP kalite 90, 1.003.114 bayt; SHA-256 `f215dfe22cd2f104635e043b18654deb23564d9472277879c641ad54b0c9759b`, Git blob `0163a55d38a0a23f6d4d87380c68a15bb1d3b5b8`. Özgün PNG'nin SHA-256'sı yukarıdaki kayıtta, kaynak arşivi Drive'dadır; üretim uygulaması için Drive erişimi gerekmez. Dosyayı hash doğrulayıp mevcut `oyun-son/sahneler/diyar_haritasi.webp` yerine entegre et; tasarım değişmez. Bu dosya dokümantasyon varlığıdır, şu anda oyun paketinde değildir.
