# KORANT ONLINE — B3 108 EKRAN İŞLEVSEL KATEGORİZASYON, PİLOT VE GEMİNİ SANAT ÜRETİM ORGANİZASYONU

**Hazırlayan:** Neon (B3 Sanat Organizasyonu & Teknik Uygulama)  
**Dayanak:** `03_P35_REFERANS_EKRANLAR_108/` (53 Elentha + 53 Kragmir + 2 Ortak = **108 ekran**), `oyun-son/js/ic-mekan.js` (8 gerçek iç mekân), `42` onaylı sahne, mevcut `oyun-son/img/p35/` ve `oyun-son/img/p35/b3/` varlıkları.  
**Kapsam Kuralı:** Bu belge bağımsız hazırlık ve organizasyon planıdır. **Çekirdek bağımsız kabulü verilmeden Dalga 2 canlı uygulamasına veya pilot uygulamalarına geçilmez.** Mevcut bina giriş davranışları değiştirilmez; bütün ekranlar tek şablona dönüştürülmez.

---

## 1. ALTI İŞLEVSEL KATEGORİYE GÖRE 108 EKRANIN TAM SINIFLANDIRMASI

### Kategori A — Gerçek İç Mekânına Girilen Binalar (`14 ekran`: 7 çift × 2 halk + Zafer Anıtı özel sahnesi)
*Kural (`ic-mekan.js` `MEKAN` tablosu): Özgün boyalı iç mekân sahnesi (`interiors/<halk>/<mekan>/bg.webp`), `icm-fx` ateş/fener/kor/kristal ışımaları, NPC konuşma balonu (`icm-soz`) ve "Mekânı gör" (`.icm-goz`) düğmesi **aynen korunur**. Panel genişliği (`pan` / `alt`) sahneyi boğmayacak şekilde korunur.*

| # | Ekran Çifti (Elentha / Kragmir) | Canlı İç Mekân (`ic-mekan.js`) | Mevcut Varlık Kararı | Sanat/Uygulama İhtiyacı |
|---|---|---|---|---|
| 1–2 | `Buyuk_Ors_{Elentha,Kragmir}` (`P35-019/020`) | `ors` (`pan: 76%`, ortak `yemin-pazari/ors`) | **ÇEKİRDEK — Tamamlandı (V1–V5)** | Çekirdek kabulünde kilitlenecek |
| 3–4 | `Han_{Elentha,Kragmir}` | `han` (`pan: 46%`, şömine+fener FX) | İç mekân sahnesi **KORU**; ortak kit 9-slice **YENİDEN KULLAN** | **PİLOT-1 Adayı (İç Mekânlı Bina):** kompakt yan panel + içecek/görev kartı cilası |
| 5–6 | `Ahir_Ic_Mekan_{Elentha,Kragmir}` | `ahir` (`pan: 46%`, fener FX) | İç mekân sahnesi **KORU**; binek kartı 9-slice **İYİLEŞTİR** | Binek stat/besleme kartı hiyerarşisi + `44×44` |
| 7–8 | `Kral_Otagi_{Elentha,Kragmir}` | `taht` (`pan: 60%`, taht+pencere huzmesi) | İç mekân sahnesi **KORU**; ortak kit **YENİDEN KULLAN** | Hazine/ulufe/adaylık sekme ve tablo okunurluğu |
| 9–10 | `Karaborsa_{Elentha,Kragmir}` | `karaborsa` (`pan: 60%`, fener+kor/kristal) | İç mekân sahnesi **KORU**; ürün kartı **İYİLEŞTİR** | Nadir teklif kartı çerçevesi + zamanlayıcı rozeti |
| 11–12 | `Maden_{Elentha,Kragmir}` | `maden` (`alt: 52%`, alt kompakt şerit) | İç mekân + canlı madenci/vagon **KORU** | Alt şerit 9-slice + cevher/kazma düğmesi `44×44` |
| 13–14 | `Klan_{Elentha,Kragmir}` | `klan` (`pan: 70%`, klan arması sancakları) | İç mekân + canlı sancak arması **KORU** | Çok sekmeli klan paneli kompakt düzen + liste satırı 9-slice |
| *(Ek)* | *Zafer Anıtı (özel durum)* | `zafer` (`pan: 58%`, `sahneler/zafer_aniti.webp`) | Onaylı sahne **KORU** | İç mekânlı yapı davranışına bağlı kalır |

---

### Kategori B — Şehir Üzerinden Kompakt Menü Açan Binalar (`22 ekran`: 11 çift × 2 halk)
*Kural: Şehir/Yemin Pazarı arka planı **aynen korunur** (`icm-var` eklenmez); her binanın işlevine özel, ekranı boğmayan kompakt pencere (`max-width`/`max-height` dengeli) kullanılır.*

| # | Ekran Çifti (Elentha / Kragmir) | İşlevsel Rol | Varlık Kararı | Sanat/Uygulama İhtiyacı |
|---|---|---|---|---|
| 15–16 | `Oyuncu_Pazari_{Elentha,Kragmir}` | Oyuncu alım-satım / ilan | Ana çerçeve v2 + kart v5 **YENİDEN KULLAN**; pazar satır 9-slice **İYİLEŞTİR** | **PİLOT-2 Adayı (Şehir Üstü Bina Menüsü):** arama/filtre + ilan satırı + teklif CTA |
| 17–18 | `Iksirci_Maelis_{Elentha,Kragmir}` | İksir & Parşömen dükkânı | Ortak kit **YENİDEN KULLAN**; raf/ürün kartı **İYİLEŞTİR** | Kompakt 2 sütun ürün kartı + hızlı alım `44×44` |
| 19–20 | `Tuccar_Halvor_{Elentha,Kragmir}` | Tüccar dükkânı | `data-compact="true"` **KORU**; ortak kit **YENİDEN KULLAN** | Kompakt pencere + zümrüt satın alma CTA |
| 21–22 | `Balik_Tut_{Elentha,Kragmir}` | Balık tutma mini etkinliği | Mevcut görsel/mekanik **KORU**; ilerleme çubuğu **İYİLEŞTİR** | Kompakt panel + zamanlama çubuğu 9-slice |
| 23–24 | `Kader_Carki_{Elentha,Kragmir}` | Günlük çark çevirme | `Ortak_kader_carki_disk/ibresi` **KORU** | Kompakt çark sahnesi + çevir CTA `44×44` |
| 25–26 | `Tas_Yemini_{Elentha,Kragmir}` | Taş Yemini (`ACT.monument` şehir üstü; `Zafer Anıtı` `ACT.zaferAniti` ayrı iç mekân) | Ana çerçeve v2 **YENİDEN KULLAN** | Şampiyon/klan/başbuğ/sefer sekmeleri |
| 27–28 | `Kristal_Nobeti_{Elentha,Kragmir}` | Grup savunma girişi | Ana çerçeve v2 **YENİDEN KULLAN**; dalga rozeti **KORU** | Parti durumu + sandık önizleme kompakt pencere |
| 29–30 | `Meydan_Dovus_{Elentha,Kragmir}` | PvP Meydan eşleşme | Ana çerçeve v2 **YENİDEN KULLAN**; rakip kartı **İYİLEŞTİR** | 3 rakip kartı kompakt hizalama + Dövüş CTA |
| 31–32 | `Meydan_Marketi_{Elentha,Kragmir}` | Şan dükkânı | Ortak kit **YENİDEN KULLAN** | Ürün ızgarası + Şan bakiyesi hapı |
| 33–34 | `Meydan_San_Divani_{Elentha,Kragmir}` | Kalıcı Şan güçlendirmesi (`ACT.meydan {tab:san}` — sıralama/podyum YOK) | Ortak kit + liste satırı 9-slice **YENİDEN KULLAN** | Kalıcı stat bonusu satırları, maliyet ve seviye |
| 35–36 | `Meydan_Sezonu_{Elentha,Kragmir}` | Sezon ödül yolu | Tek satır sol sekme (`F-007`) **KORU**; ilerleme çubuğu **İYİLEŞTİR** | Ödül düğüm şeridi + kademe rozeti |

---

### Kategori C — Bağımsız Oyun Menüleri (`36 ekran`: 18 çift × 2 halk)
*Kural: Alt çubuk / üst HUD üzerinden açılan karakter, çanta, yetenek, rehber, posta, sıralama, ayarlar ve mağaza ekranları.*

| # | Ekran Çifti (Elentha / Kragmir) | Varlık Kararı | Sanat/Uygulama İhtiyacı |
|---|---|---|---|
| 37–38 | `Bagimsiz_Canta_{Elentha,Kragmir}` (`P35-009/010`) | **ÇEKİRDEK — Tamamlandı (V1–V5)** | Çekirdek kabulünde kilitlenecek |
| 39–40 | `Karakter_Ustalik_{Elentha,Kragmir}` | Ana çerçeve v2 + iç kart v5 **YENİDEN KULLAN**; siluet/yuva çerçevesi **İYİLEŞTİR** | **PİLOT-3 Adayı (Bağımsız Oyun Menüsü):** 10 ekipman yuvası + stat dağılımı + ustalık sekmesi |
| 41–42 | `Yetenekler_Agac_{Elentha,Kragmir}` | `Ortak_yetenek_dugum_aktif/kilitli_v2` **KORU** | 3 dal ağaç bağlantısı + `44×44` düğüm dokunma |
| 43–44 | `Basarimlar_Koleksiyon_{Elentha,Kragmir}` | Ortak kit + ilerleme çubuğu **YENİDEN KULLAN** | Kategori sekmeleri + başarı kartı |
| 45–46 | `Ansiklopedi_Rehber_{Elentha,Kragmir}` | `Ortak_rehber_parsomen_v2` **KORU** | Parşömen okuma kontrastı + sol indeks |
| 47–48 | `Posta_{Elentha,Kragmir}` | `Ortak_posta_parsomen_v2`, `Ortak_posta_muhur_ikon` **KORU** | `data-compact="true"` + hepsini al CTA |
| 49–50 | `Profil_{Elentha,Kragmir}` | Ana çerçeve v2 + kart v5 **YENİDEN KULLAN** | Oyuncu kartı + unvan/çerçeve önizleme |
| 51–52 | `Arkadaslar_{Elentha,Kragmir}` | Liste satırı 9-slice **YENİDEN KULLAN** | Çevrimiçi durum + hızlı etkileşim |
| 53–54 | `Siralama_{Elentha,Kragmir}` | Liste satırı 9-slice **YENİDEN KULLAN** | Kategori sekmeleri + podyum satırı |
| 55–56 | `Sohbet_{Elentha,Kragmir}` | `data-compact="true"` **KORU** | Kanal sekmeleri + okunaklı mesaj akışı |
| 57–58 | `Diyarin_Hali_{Elentha,Kragmir}` | Ana çerçeve v2 **YENİDEN KULLAN** | Bölge hâkimiyeti barları (Elentha vs Kragmir) |
| 59–60 | `Vahran_Destani_{Elentha,Kragmir}` | Parşömen + bölüm kartı **İYİLEŞTİR** | Bölüm ilerleme şeridi + anı kilitleri |
| 61–62 | `Takvim_Yedi_Gun_{Elentha,Kragmir}` | 7 günlük ödül kartı **İYİLEŞTİR** | 7. gün büyük ödül vurgusu + alındı mührü |
| 63–64 | `Cevrimici_Oduller_{Elentha,Kragmir}` | Ödül kartı **YENİDEN KULLAN** | Süre sayacı + al düğmesi `44×44` |
| 65–66 | `Premium_{Elentha,Kragmir}` | 4 kademe (`Üyelik yok` / `Bronz` / `Gümüş` / `Platin` — `shared/content.js` `PREMIUM`) kartı **İYİLEŞTİR** | Net avantaj tablosu + zümrüt satın al CTA |
| 67–68 | `Yakut_Al_{Elentha,Kragmir}` | Paket kartı + vitrin parıltısı **İYİLEŞTİR** | Yasal fiyat/paket hiyerarşisi |
| 69–70 | `Ayarlar_Grafik_Onizleme_{Elentha,Kragmir}` | Ortak kit **YENİDEN KULLAN** | Grafik/ses/dil (TR/EN) kontrolleri `44×44` |
| 71–72 | `Promosyon_Kodu_{Elentha,Kragmir}` | `data-compact="true"` **KORU** | Tek giriş alanı + onayla CTA |

---

### Kategori D — Savaş ve Savaş Sonucu Ekranları (`12 ekran`: 6 çift × 2 halk)
*Kural: Savaş alanı 3B/2B görünürlüğü korunur; minimum HUD, VS açılış arması ve Zafer/Yenilgi ayrımı standarttır.*

| # | Ekran Çifti (Elentha / Kragmir) | Varlık Kararı | Sanat/Uygulama İhtiyacı |
|---|---|---|---|
| 73–74 | `Savas_Sonucu_Zafer_{Elentha,Kragmir}` (`P35-089/090`) | **ÇEKİRDEK — Tamamlandı (V1–V5, Zafer ≠ Yenilgi)** | Çekirdek kabulünde kilitlenecek |
| 75–76 | `Savas_Ici_Minimum_HUD_{Elentha,Kragmir}` | `Elentha/Kragmir_savas_portre_hud`, `yetenek_seridi_9slice_v2`, `savas_dalga_rozeti` **KORU** | Yetenek şeridi ve can/mana okunurluğu cilası |
| 77–78 | `Savas_Oncesi_VS_{Elentha,Kragmir}` | `Ortak_vs_arma_v2`, `Ortak_vs_arma_yazisiz_taban`, `Ortak_vs_yazi_plakasi` **KORU** | İki taraf portre hizası + `vsStart` `44×44` |
| 79–80 | `PVE_Bolgeler_{Elentha,Kragmir}` | `Ortak_pve_boss_dugum_cerceve` **KORU** | Aşama düğümleri + yıldız rozetleri |
| 81–82 | `PVE_Zindanlar_{Elentha,Kragmir}` | Ana çerçeve v2 **YENİDEN KULLAN** | Günlük hak / kat seçimi + haftalık şerit |
| 83–84 | `PVE_Dunya_Baskini_{Elentha,Kragmir}` | Ana çerçeve v2 + ortak baraj çubuğu **İYİLEŞTİR** | Ortak baraj + Köz kişisel katkı göstergesi (mekanik dokunulmaz) |

---

### Kategori E — Şehir, Bölge ve Sahne Ekranları (`16 ekran`: 7 çift × 2 halk + 2 Ortak)
*Kural: Onaylı 42 sahne ve V51 HUD21 (`v51-hud21.css`) korunur; açılış müziği ve sahne akışı değiştirilmez.*

| # | Ekranlar | Varlık Kararı | Sanat/Uygulama İhtiyacı |
|---|---|---|---|
| 85–86 | `Baskent_Ana_Ekran_HUD_{Elentha,Kragmir}` | V51 HUD21 + onaylı başkent sahneleri **KORU** | Yalnız ince hizalama/okunurluk doğrulaması |
| 87–88 | `Yemin_Pazari_HUD_{Elentha,Kragmir}` | Onaylı Yemin Pazarı sahnesi + HUD21 **KORU** | Bina levha kontrastı doğrulaması |
| 89–90 | `Klan_Obasi_HUD_{Elentha,Kragmir}` | Onaylı Klan Obası sahnesi + HUD21 **KORU** | Levha & av/hisar geçişi doğrulaması |
| 91–92 | `Diyar_Haritasi_{Elentha,Kragmir}` | `Ortak_diyar_haritasi_vahran_zemin`, `cerceve_seffaf`, `harita_isaret_*` **KORU** | Bölge işaretçi dokunma `44×44` |
| 93–94 | `Ogretici_Orman_{Elentha,Kragmir}` | Kemikli Koru sahnesi + öğretici akışı **KORU** | Atla / devam hedefleri `44×44` |
| 95–96 | `Karakter_Olusturma_{Elentha,Kragmir}` | Mevcut 3B sahne + yan paneller **KORU / CİLALA** | İsim/ırk/sınıf seçimi net kontrast |
| 97–98 | `Karakter_Secme_{Elentha,Kragmir}` | Mevcut 3B sahne + kahraman listesi **KORU / CİLALA** | Oyuna Gir CTA `44×44` |
| 99–100 | `Ortak_Sunucu_Secimi`, `Ortak_Yukleme` | `Ortak_sunucu_paneli_9slice_v2`, `sunucu_satir_*`, `dil_secici_rozet` **KORU** | Açılış müziği ve TR/EN seçici tam koruma |

---

### Kategori F — Bildirimler, Diyaloglar ve Özel Ekran Durumları (`8 ekran`: 4 çift × 2 halk + 17 özel durum)
*Kural: Hafif, hızlı kapanan, ana sahneyi kesmeyen kompakt katmanlar.*

| # | Ekran Çifti (Elentha / Kragmir) | Varlık Kararı | Sanat/Uygulama İhtiyacı |
|---|---|---|---|
| 101–102 | `Saman_Yashka_Diyalogu_{Elentha,Kragmir}` | `Ortak_diyalog_kutusu_9slice` + onaylı Yashka v2/v3 pilotları **KORU** | Alt diyalog bandı okunurluğu + devam CTA `44×44` |
| 103–104 | `Menu_Cekmecesi_{Elentha,Kragmir}` | Çekmece kabuğu + ızgara simgeleri **İYİLEŞTİR** | Tüm menü kısayolları `≥44×44` |
| 105–106 | `Bildirimler_{Elentha,Kragmir}` | `data-compact="true"` **KORU** | Okundu / temizle aksiyonları |
| 107–108 | `Duyurular_{Elentha,Kragmir}` | `data-compact="true"` **KORU** | Temiz başlık + kaydırılabilir metin |

---

## 2. ÇEKİRDEK KABULÜ SONRASI 3 PİLOT ADAYI (TOPLU UYGULAMA ÖNCESİ ZORUNLU KAPI)

1. **Pilot 1 — Gerçek İç Mekânlı Bina:** `Han` (`Han_Elentha` / `Han_Kragmir`) — boyalı iç mekân + şömine/fener FX + NPC balonu + `46%` yan panel korunarak referans eşlemesi.
2. **Pilot 2 — Şehir Üzerinden Açılan Bina Menüsü:** `Oyuncu Pazarı` (`Oyuncu_Pazari_Elentha` / `Oyuncu_Pazari_Kragmir`) — şehir arka planı korunarak kompakt pazar penceresi, ilan satırları ve teklif akışı.
3. **Pilot 3 — Bağımsız Oyun Arayüzü:** `Karakter ve Ustalık` (`Karakter_Ustalik_Elentha` / `Karakter_Ustalik_Kragmir`) — 10 ekipman yuvası + stat/ustalık dağılımı + `44×44` dokunma ve sıfır kırpılma.

---

## 3. GEMİNİ SANAT ÜRETİM ORGANİZASYONU (KALAN 102 EKRAN — ÇEKİRDEK KABULÜ SONRASI PAKET PLANI)

Çekirdek standartı bağımsız kabul aldığında, kalan 102 ekran **mevcut başarılı varlıklar tekrar ürettirilmeden** 4 odaklanmış (<30 MB, SHA-256 doğrulamalı) Gemini üretim paketine bölünecektir:

- **Paket G-P1 (3 Pilot Ekranı — 6 ekran):** `Han`, `Oyuncu_Pazari`, `Karakter_Ustalik` (yalnız eksik özel çerçeve/satır/siluet katmanları).
- **Paket G-D2A (İç Mekânlı Binalar — 10 ekran):** `Ahir`, `Kral_Otagi`, `Karaborsa`, `Maden`, `Klan` (mevcut boyalı iç mekânlar korunur; yalnız UI kart/rozet eksikleri).
- **Paket G-D2B (Şehir Üstü Binalar & Meydan — 20 ekran):** `Iksirci_Maelis`, `Tuccar_Halvor`, `Balik_Tut`, `Kader_Carki`, `Tas_Yemini`, `Kristal_Nobeti`, `Meydan_*` (ortak kit yeniden kullanılır; yalnız özel rozet/kart eksikleri).
- **Paket G-D3 (Kalan Bağımsız Menüler, Savaş HUD/PvE ve Özel Durumlar):** `Yetenekler`, `Basarimlar`, `Vahran_Destani`, `Takvim`, `Premium`, `Yakut_Al`, `PVE_*`, `Diyar_Haritasi`, `Menu_Cekmecesi` + `17` özel durum + `21` tarihsel çekim + `115` ses/animasyon + `32` kapanış kontrolü.
