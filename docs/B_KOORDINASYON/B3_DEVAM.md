> **16.12.2026** — Bu belgede ana oyun için geçen dosya sayısı kısıtları kaldırıldı. Önceki sayımlar tarihsel kayıttır. Yalnız özel Yapıt çıktısında platform koşullarını uygula. [Güncel karar](GUNCEL_REFERANS.md)

# B3 devam kaydı — Batu (P5 sonrası tek B entegratörü) — 07.12.2026

> **07.12.2026 — SON DEVİR (güncel; aşağıdaki bölümler tarihsel checkpoint'tir, aktif görev emri değildir — `BATU_SON_DEVIR_HAZIRLIK.md` §6, yönetim SHA `003f0b879b0f361fc1c2f9aac03bd3053f493914`):**
> - **Drive BLOCKED kapandı:** dört özgün ZIP (P35 108 ekran 1536×864, V13, V14, V15) Batu ortamında boyut/SHA-256/CRC/manifest ile doğrulandı (`BATU_DEVIR_MAKBUZU.md` "Son birleşik devir" bölümü). Referans kökü özgün 1536×864 P35'tir.
> - **B3 6/46/56 yalnız kapsam grubudur; 108 ekran tek iş** — ayrı dalga kabul/onay/durma kapısı yok; her ekran ayrı ≥85, hedef 90; 44px, 432 temel kombinasyon, 17 doğru durum, 21 tarihsel çekim, 115 A/V ve diğer teknik zorunluluklar korunur (devir §12 sıra 3; PROTOKOL §4).
> - **Çevrimiçi oyuncu listesi kaldırılacak** (K-12/U-2/O-4 kullanıcı kararı): liste/sütun/başlık/boş yer ve yalnız ona ait bağlar; sohbet ve Çevrimiçi Ödüller korunur. Liste yokluğu puan düşümü/ret değil (`kanit_fable/b3/PUANLAMA_TALIMATI.md` 07.12 ekleri).
> - **V15 entegrasyonu sırada:** üretim tamamlandı (31 kalem, 206 WebP); yeni üretim talebi yok, yalnız onaylı son ZIP entegre edilir (`kanit_fable/b3/V15_IHTIYAC_LISTESI.md` yürürlük notu).
> - **R28/R29 Opus'ta, açık bağımlılık** (§14): R28/R29 açıkken nihai PASS/üretim kabulü ilan edilmez; Batu diğer işlere devam eder. Ürün kit sürümü (`KIT_URUN = 2`) R28/R29 kapanana kadar açık. Alınanlar: Neon Rev3 birleşimi `9b9d54b` (paket `d09c56f`), Opus `859ef66` birleşimi `d66e52f` (paket `2f823dc`).
> - **Yol haritası (devir §12):** B2/B3 birleşik geliştirme → **P7-A** iki halk kısa smoke (ayrı pilot değil) → **B4** optimizasyon (667×375, CDP 4×, 3 soğuk/3 sıcak medyan <10 sn, hedef <6 sn) → **B5** tam E2E (paket kökü/import yüzeyi fail-closed, ≤511, H-4/N1, özel Yapıt, iki halk tam rota, gerçek PG) → **B6-Ara** geliştirici teslimi. Kalem listesi: `kanit_fable/b6/B6_ARA_YOL_HARITASI.md`.

Dal: `team-b/batu-devam` (taban `4aa1993`), HEAD `a6fab73`. Yetki ve Checkpoint 0: `BATU_DEVIR_MAKBUZU.md`. Bu bölüm Tur 5 sonrası güncel durumdur; altta Batu'nun Tur 3/4 ara kaydı ve Fable 1 devir kaydı tarihsel olarak durur.

**B3 AÇIK — kabul VERİLMEDİ.** Puanlar bağımsız puanlayıcının geliştirici ara değerlendirmesidir; P8 bağımsız nihai kabulü değildir. Grafik bağımlı ekranlar V15 gelene kadar açık kalır.

## Durum (puan JSON'larından yeniden hesaplandı)

| Tur | Kaynak | Ortalama | ≥85 | ≥90 | Zorunlu ret (ekran) | ≥85 ve retsiz | Kusur (yerleşim / grafik) |
|---|---|---|---|---|---|---|---|
| 2 | `kanit_fable/b3/tur2_puan.json` | 78,71 | 21 | 2 | 28 | 19 | 652 / 144 |
| 3 | `tur3_puan.json` (`d40f544`) | 82,35 | 43 | 6 | 25 | 39 | 400 / 166 |
| 4 | `tur4_puan.json` (`9d49fad`) | 83,94 | 58 | 14 | 12 | 58 | 387 / 163 |
| 5 | `tur5_puan.json` (**commit edilmedi**: çalışma ağacında izlenmeyen dosya) | 84,29 | 55 | 12 | 3 | 55 | 378 / 170 |

Tur 5 ≥90 (12): Baskent_Ana_Ekran_HUD E 94, Ogretici_Orman E/K 94, Han K 92, Ortak_Sunucu_Secimi 92, Promosyon_Kodu E/K 92, Karaborsa E/K 90, Kral_Otagi K 90, Sohbet E/K 90.

| Aşama | SHA | Sonuç |
|---|---|---|
| Checkpoint 0 | `e6646e2`, `9ba4d57` | tamam |
| Tur 3 | `20a7bd8` → `9e673bb`, `ab86fc0` → paket `4c570dc` → puan `d40f544` | bkz. tablo |
| V15 taslağı | `7215968` | Tur 5 sonrası DONDURULDU (bu belgeyle aynı değişiklik setinde; commit henüz atılmadı) |
| Tur 4 | ortak katman `67cfb19` → gruplar `7aa5184` → entegrasyon `3873892` → paket `c677ef3` → B2 istekleri `3c4520e` → puan `9d49fad` | bkz. tablo |
| Tur 5 | gruplar `07a012a` → entegrasyon `c4cfc18` → paket `a6fab73` (kaynak karması `d18951a2…`) | regresyon RC=0 (depo dışı `t5_kabul` özeti); 4 × 55 TR + 4 × 55 EN çekim ERR 0; 108 çift; puan JSON'u commit bekliyor |

## Tur 5 sonrası açık zorunlu retler (3)

| Ekran | Puan | Ret | Durum |
|---|---|---|---|
| Karakter_Ustalik_Elentha (P35-041) | 68 | yanlış oyun durumu (Ustalık sekmesi yok); 44 px altı dokunma (kuşam yuvası, nitelik +, çanta, süzgeç); 667'de nitelik listesi ve rozetler kesik | Kullanıcı kararı U-1; **dokunulmadı** |
| Karakter_Ustalik_Kragmir (P35-042) | 63 | aynı üç ret | Kullanıcı kararı U-1; **dokunulmadı** |
| Kristal_Nobeti_Kragmir (P35-050) | 71 | 667×375'te olay bandı ("LAV YÜREK GELDİ") varken alt içerik kesik: sol listede "dalgaların %10'u", "Sıradaki nöbet" kutusunda "04:00" yarım. Bantsız ek çekimde aynı kombinasyon tam (Tur 5 kabul özeti). | Düzeltme sürüyor. **DURUM: Batu güncelleyecek** (sonuç, SHA ve kanıt bu satıra eklenecek) |
| ↳ Güncelleme (Batu) | — | `46fd24f` ile düzeltildi; ayrı doğrulayıcı paketten gerçek bantlı 667 çekiminde kesik görmedi. Yeniden puanlanmadı. Açık zorunlu ret (puanlanmış): 3; doğrulanmış kalan: 2 (Karakter_Ustalik ×2, U-1). |

Tur 4'te kapanan retler Tur 5 kabul taramasında 667'de yeniden görülmedi: Basarimlar_Koleksiyon, Diyarin_Hali, Karakter_Olusturma, PVE_Dunya_Baskini, Savas_Ici_Minimum_HUD (can çubuğu/rozet çakışması). Ortak_Yukleme'nin Tur 4 reti (arma benzerliği) Tur 5'te not olarak kaldı, puan düşülmedi (bkz. V15 §6 K-11).

## 85 altı ekranlar (Tur 5; 53 ekran) ve neden sınıfı

G = grafik düşüm toplamı, Y = yerleşim düşüm toplamı (`tur5_puan.json`). Sınıf: **V15** (grafik; satır no `V15_IHTIYAC_LISTESI.md`), **B2** (`ORTAK_DOSYA_ISTEKLERI.md` O-5…O-10), **kullanıcı** (V15 §6 K-x), **yerleşim** (B3'te kalan düzen işi).

| Ekran | Puan | G | Y | V15 | B2 / kullanıcı / not |
|---|---|---|---|---|---|
| Karakter_Ustalik_Kragmir | 63 | 7 | 30 | — | kullanıcı K-1/U-1 (3 zorunlu ret) |
| Karakter_Ustalik_Elentha | 68 | 2 | 30 | — | kullanıcı K-1/U-1 (3 zorunlu ret) |
| Yetenekler_Agac_Elentha | 69 | 10 | 21 | V15-12 | yerleşim + grafik |
| Yetenekler_Agac_Kragmir | 69 | 10 | 21 | V15-12 | yerleşim + grafik |
| Kristal_Nobeti_Kragmir | 71 | 5 | 24 | V15-09 | yerleşim: 667 olay bandıyla alt içerik kesik (zorunlu ret, −10) |
| Savas_Oncesi_VS_Kragmir | 77 | 9 | 14 | V15-03, -05 | B2 O-9 (Olası Ganimet, −5); kullanıcı K-3 (Thrak teni, −2) |
| Meydan_Dovus_Elentha | 78 | 15 | 7 | V15-03 | grafik ağırlıklı |
| Bagimsiz_Canta_Elentha | 79 | 5 | 16 | V15-04 | yerleşim + grafik |
| Bagimsiz_Canta_Kragmir | 79 | 5 | 16 | V15-04 | yerleşim + grafik |
| Kader_Carki_Elentha | 79 | 5 | 16 | V15-02 | kullanıcı K-7 (Çarkı Çevir, −5) |
| Kader_Carki_Kragmir | 79 | 5 | 16 | V15-02 | kullanıcı K-7 (Çarkı Çevir, −5) |
| Klan_Elentha | 79 | 12 | 9 | V15-11 | grafik ağırlıklı (Tur 5'te dokunulmadı; T4 87) |
| Oyuncu_Pazari_Kragmir | 79 | 7 | 14 | V15-04 | yerleşim + grafik |
| Savas_Oncesi_VS_Elentha | 79 | 7 | 14 | V15-03, -05 | B2 O-9 (Olası Ganimet, −5) |
| Basarimlar_Koleksiyon_Kragmir | 80 | 5 | 15 | V15-16 | yerleşim + grafik |
| Diyar_Haritasi_Elentha | 80 | 7 | 13 | V15-22; EK-A B-20 | yerleşim + grafik |
| Karakter_Olusturma_Kragmir | 80 | 7 | 13 | V15-05, -03 | yerleşim + grafik |
| Posta_Kragmir | 80 | 2 | 18 | V15-04 | B2: "SİL" (−5); sunucuda `mail.delete` yok (G3 Tur 5), O listesinde kayıtlı değil |
| Yemin_Pazari_HUD_Kragmir | 80 | 7 | 13 | V15-07, -03 | yerleşim + grafik (Tur 5'te dokunulmadı; T4 87) |
| Iksirci_Maelis_Elentha | 81 | 12 | 7 | V15-10 | grafik ağırlıklı |
| Iksirci_Maelis_Kragmir | 81 | 12 | 7 | V15-10 | grafik ağırlıklı |
| Klan_Kragmir | 81 | 10 | 9 | V15-11 | grafik ağırlıklı (dokunulmadı; T4 86) |
| Kristal_Nobeti_Elentha | 81 | 5 | 14 | V15-09 | yerleşim + grafik |
| Oyuncu_Pazari_Elentha | 81 | 5 | 14 | V15-04 | yerleşim + grafik |
| PVE_Zindanlar_Elentha | 81 | 5 | 14 | V15-08 | B2 O-9 (Muhtemel Ganimetler, −5) |
| PVE_Zindanlar_Kragmir | 81 | 5 | 14 | V15-08 | B2 O-9 (Muhtemel Ganimetler, −5) |
| Basarimlar_Koleksiyon_Elentha | 82 | 5 | 13 | V15-16 | yerleşim + grafik |
| Bildirimler_Kragmir | 82 | 2 | 16 | V15-21 | yerleşim (dokunulmadı; T4 85) |
| Buyuk_Ors_Elentha | 82 | 7 | 11 | V15-04, -13 | kullanıcı K-5/K-6 (Örs adı −2, kip sekmeleri −5) |
| Buyuk_Ors_Kragmir | 82 | 7 | 11 | V15-04, -13 | kullanıcı K-5/K-6 (−2, −5) |
| Cevrimici_Oduller_Elentha | 82 | 9 | 9 | V15-05, -06; EK-A | yerleşim + grafik |
| Cevrimici_Oduller_Kragmir | 82 | 9 | 9 | V15-05, -27; EK-A | yerleşim + grafik |
| Diyar_Haritasi_Kragmir | 82 | 5 | 13 | EK-A B-20 | yerleşim + grafik |
| Diyarin_Hali_Kragmir | 82 | 12 | 6 | V15-14, -01 | grafik ağırlıklı |
| Karakter_Secme_Kragmir | 82 | 9 | 9 | V15-23; EK-A A11 | kullanıcı K-3 (ork teni, −2) |
| PVE_Bolgeler_Elentha | 82 | 7 | 11 | V15-08 | kullanıcı K-5 ("KAPI" adı, −5 kusurun parçası) |
| PVE_Bolgeler_Kragmir | 82 | 7 | 11 | V15-08 | kullanıcı K-5 |
| PVE_Dunya_Baskini_Elentha | 82 | 10 | 8 | V15-09, -02 | grafik ağırlıklı |
| PVE_Dunya_Baskini_Kragmir | 82 | 10 | 8 | V15-09, -02 | grafik ağırlıklı |
| Posta_Elentha | 82 | 2 | 16 | V15-04 | B2: "SİL" (−5), yukarıdaki gibi |
| Yemin_Pazari_HUD_Elentha | 82 | 5 | 13 | V15-07 | yerleşim + grafik (dokunulmadı; T4 92) |
| Meydan_Dovus_Kragmir | 83 | 10 | 7 | V15-03 | grafik ağırlıklı |
| Ahir_Ic_Mekan_Elentha | 84 | 7 | 9 | V15-26; EK-B | kullanıcı K-8 (Binekler/Yoldaşlar, −5) |
| Ansiklopedi_Rehber_Kragmir | 84 | 2 | 14 | V15-01 | yerleşim |
| Ayarlar_Grafik_Onizleme_Elentha | 84 | 7 | 9 | V15-01, -06 | yerleşim + grafik |
| Ayarlar_Grafik_Onizleme_Kragmir | 84 | 7 | 9 | V15-01, -06 | yerleşim + grafik |
| Bildirimler_Elentha | 84 | 2 | 14 | V15-21 | yerleşim (dokunulmadı; T4 85) |
| Diyarin_Hali_Elentha | 84 | 10 | 6 | V15-14, -01 | grafik ağırlıklı |
| Karakter_Olusturma_Elentha | 84 | 5 | 11 | V15-05 | yerleşim + grafik |
| Karakter_Secme_Elentha | 84 | 7 | 9 | V15-23; EK-A A11 | yerleşim + grafik |
| Maden_Kragmir | 84 | 2 | 14 | V15-28 | yerleşim |
| Ortak_Yukleme | 84 | 12 | 4 | V15-20 | grafik ağırlıklı; kullanıcı K-11 (arma notu, puan düşülmedi) |
| Savas_Ici_Minimum_HUD_Kragmir | 84 | 4 | 12 | V15-29 | B2 O-5/O-6 (birim ölçeği −5, konum/can çubuğu −5); kullanıcı K-3 (−2) |

B2 bağımlılıkları (Opus'tan bekleniyor, hepsi AÇIK): O-5 boss konum/ölçek, O-6 birim ölçeği ≈1,6×, O-7 dalga arası düşman kartı (`#btgt`), O-8 açılış kartı sırası, O-9 VS/zindan "Olası Ganimet" verisi, O-10 Kurtadam boss sprite'ı (doğrulanmadı). Posta "SİL" için B2 isteği henüz O listesine yazılmadı.

## Açık FAIL / BLOCKED
- **BLOCKED — Drive:** özgün 108 P35 (1536×864) ve V13/V14 klasörüne erişim yok (`BATU_DEVIR_MAKBUZU.md` §5). Referans yalnız küçültülmüş çiftler (`devir/cift2`, depo dışı `t3_kabul/ref`); özgüne bağlı nihai kabul yapılamaz.
- **Dikey 412×915:** düzen sıkışık, döndürme/çevirme ipucu yok (Tur 3 kabulünde görüldü; Tur 4/5'te yeniden çekilmedi → güncel durumu doğrulanmadı).
- **Ses/animasyon/efekt** gerçek 1× A/V denetimi (115 bulgu) YAPILMADI.
- **21 tarihsel çekim ve 17 doğru durum listesi** YAPILMADI.
- **Arşivsiz ağaçta özgün bayt eşitliği ölçülemez** (`dosya_siniri` `arsivle_bayt_esit=0`; PASS sayılmaz).
- **44×44:** paketlenmiş oyunda 55 ekran × 2 ölçü × 2 halk; tek ihlal Karakter_Ustalik (`kxSlot` 38×37 / 34×33, `kx-plus` 42×22 / 41×22, `kxPick` 50×39, `kxF` 36×44) — Tur 4 ile aynı (Tur 5 kabul `dokunma/OZET.md`).
- **EN kalanları (Tur 5 kabul özeti + `en_notlar.txt` + `entegrasyon_tur5` §3):**
  - Kesilmeler: PVE_Zindanlar 880 şeritte "HUNTER EXPEDITI(ON)", 667 kartta "HUNTER EXPEDIT…" (YENİ, yapı değişikliğiyle); Başarımlar 880 başlık sağı "20/119 TIER…" plakanın altına biniyor (YENİ, küçük); PVE_Bolgeler 667 "VAHRAN PLAIN · Lv. 1-20 · 75/…" ve "Crimson Spring Fi…"; Ansiklopedi 880 "146 CREATURE · 1,247 I…" (tekil/çoğul da eksik); Tas_Yemini "Superior Race: Elentha · 75" (denetim kesik işaretledi).
  - Başkent HUD Kragmir 667 EN'de 44 px ihlali: "King's Pavilion" 81×41, "Inn" 48×41 (uzun EN etiketleri komşunun üstünü örtüyor; TR'de boş). Kader Çarkı 880 EN "WHEEL OF FATE" plakası parça çipine biniyor. Vahran 667 EN başlık sütun kenarına dayanıyor (kesik değil).
  - Türkçe kalan: Otağ aday sözleri (içerik), "Ak Kuleler salutes you.", "Kragmir Dağ Salonları", "Yakut" para adı; Sunucu Seçimi panel görselindeki gömülü başlıklar (V15-31). Korunan terimler Akçe/Otağ/Başbuğ/Demirdiş kullanıcı kararı (V15 §6 K-10). Ayarlar'da "×1,25" ondalık virgül.
- **TR küçük kalan:** Bagimsiz_Canta 667 detayda 4. stat satırı ▾ altında yarım (kaydırma; Tur 4'te de vardı).
- **Bilinen durum farkları (hata değil, kabul taraması):** Ortak_Yukleme %100 (ref %78), Ayarlar Otomatik/En Düşük (ref Yüksek), Çevrimiçi ilk sandık sayaçta (ref AL), Karakter_Seçme Sv. 1 (ref Sv. 53), Sohbet Çevrimiçi sütunu yok (U-2), Savaş HUD Dalga 2/3 Küçük Bandikut (ref Dalga 1/3 Kül Şövalyesi).
- **Ölçüm notu — bağımsız puanlayıcı gürültüsü:** Tur 5'te grup raporlarına göre TR'de dokunulmayan ekranlarda T4→T5 farkı tipik olarak ±3, en çok −8/−10. Örnekler (`tur4_puan.json` ↔ `tur5_puan.json`): Klan_Elentha 87→79 (−8), Klan_Kragmir 86→81 (−5), Yemin_Pazari_HUD_Elentha 92→82 (−10), Yemin_Pazari_HUD_Kragmir 87→80 (−7), Balik_Tut E/K 90→87, Tas_Yemini E/K 89→86, Vahran_Destani E/K 89→86, Saman_Yashka E/K 89→86 (−3); yukarı yönde Ogretici_Orman E/K 91→94, Sohbet E/K 87→90 (+3), Ortak_Yukleme 79→84 (+5). Bütün ekranlarda T4→T5 farkı −10…+12. "Dokunulmadı" grup beyanıdır; Tur 5 entegrasyonunun ortak dosya değişikliklerinin (ör. `b3-fable.css` §7 yalnız EN) bu ekranların TR görünümünü etkilemediği ayrıca doğrulanmadı. Bu yüzden ±3–8 bandındaki tek tur farkları tek başına iyileşme/gerileme kanıtı sayılmaz.

## Kanıt
- **Depoda:** `kanit_fable/b3/tur3/` (talimat, grup raporları, taban, kabul özeti), `tur4/` (talimat, `ortak_katman_OZET.md`, grup raporları, `kabul/OZET.md`, `kabul/dokunma_OZET.md`, `kabul/regresyon_tam.log`, `kabul/PUANLAMA_EK_TUR4.md`), `tur5/` (`TALIMAT_TUR5_BATU.md`, `raporlar/g1..g5_tur5_RAPOR.md`, `raporlar/entegrasyon_tur5_RAPOR.md`), `tur2_puan.json`, `tur3_puan.json`, `tur4_puan.json`, `tur5_puan.json` (izlenmeyen), `V15_IHTIYAC_LISTESI.md`, `DEVIR_MANIFEST_SHA256.csv`.
- **Depo DIŞI** (büyük ham görüntüler; kamuya açık depoya konmadı; oturum scratchpad'i `/tmp/claude-0/s/353143847047/scratchpad/b3/`): `t4_kabul/`, `t5_kabul/` (`OZET.md`, `en_notlar.txt`, `dokunma/OZET.md`, `cek/`, `cek_en/`, `cek_kristal/`, `cift5/`, `tarama/`, `tarama_en/`, `hud_kirp/`), grup kanıtları `g1..g5/t5/`, entegrasyon `ent5/`. Tur 5 kabul özeti henüz depoya kopyalanmadı. **Yetkili özel teslim yeri tanımlı değil → açık.** Scratchpad oturum sonunda silinebilir.

## Komutlar
```
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
node tools/paket/paketle.mjs && node test/statik/paket_taze.mjs oyun-son
env -u DATABASE_URL PORT=8795 bash test/calistir.sh tarayici        # DATABASE_URL verilmez; PG'yi betik kurar
python3 -m http.server 8781 -d oyun-son &
PORT=8781 [DIL=en] [YALNIZ=<Ekran>] [OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)"] node tools/p35/b3_cek.js <sancak|ocak> <çıktı> 880x406,667x375
python3 tools/p35/b3_cift.py <ref kökü> <çekim> <çıktı>
node test/dil/en_kaynak.mjs oyun-son                                  # EN çevrilmemiş dizgi denetimi (Tur 5 sonu: cevrilmemis 0)
```

## Tur 5 sonrası ek işler (Batu, 07.12.2026) — paket `e9c9fb9`
Bu işler bağımsız puanlamadan GEÇMEDİ; Tur 5 puan tablosu değişmedi. B3 AÇIK.
- EN kalanları (`8e54eeb`): 8 kesilme/taşma ve Otağ yapay aday sözleri düzeldi; korunan terimler (Ak Kuleler, Kragmir Dağ Salonları, Yakut, Akçe, Otağ, Başbuğ, Demirdiş) Türkçe kaldı. Rapor `kanit_fable/b3/tur6/en_kalanlar_RAPOR.md`. Açık tutarsızlık (kullanıcı kararı): "Kragmir Dağ Salonları" bir yerde "Mountain Halls of Kragmir" diye çevrili.
- Dikey 412×915 (`17f2825`): oyun `orient.js` ile kendini 90° döndürür; 45 ekran 915×412 ile eşdeğer. Dikeye özgü 4 hata düzeltildi (bina levhaları, bildirim satırı, savaş kamerası güvenli alanı, duyuru bandı). `orient.js` 350 ms susturucu hatası HEAD'de zaten kapalı (`8fbefe7`). Rapor `tur6/dikey_412x915_RAPOR.md`. Açık: Profil "Karakter"/"Üyelik" düğmeleri ≥915 genişlikte 81×28; çevirme ipucu = kullanıcı kararı.
- Ses/animasyon/efekt 1× denetimi (`e9c9fb9`): 11 savaş ölçüldü (ölçümle, kulakla değil); senkron ±31 ms. Düzeltilen: zafer/yenilgi/seviye ezgisi ön yükleme, meteor ıslığı zamanlaması. 115 bulgu (`docs/B_TAKIP/115_SES_ANIM_TAKIP.csv`) ve 32 kapanışın hiçbiri kapatılmadı; insan kulağı ve bağımsız doğrulayıcı gerekir. Lisans: 128 kimliğin 70'i belgeli, 20 kısmi, 38 belirsiz (36 NPC repliği yüksek risk). Rapor `tur6/ses_animasyon_RAPOR.md`. Açık: blok/emilme ölçülemedi; "Otomatik açık" ipucu 1. dalgada sağ yaratığı örtüyor (F9).
- B2 istekleri: O-11 (ekli postayı almadan silme), O-12 (`combat.js:804` `SFX.end(r.over)`).
- Tam regresyon `e9c9fb9`: 48/48, RC=0 (`tur6/regresyon_tam_e9c9fb9.log`); paket taze, 492/511, EN çevrilmemiş 0.
- Yapılmadı: 21 tarihsel çekim, 17 doğru durum, bu değişikliklerden sonra kabul çekimi + bağımsız puanlama.

## Kaldığım yer
1. Son ret düzeltmesi: Kristal_Nobeti_Kragmir 667 olay bandı + alt içerik — YAPILDI (`46fd24f`; paketten hedefli doğrulama: gerçek bantlı çekimde kesik 0, Çanta yarım stat satırı yok, dokunma yalnız Karakter_Ustalik, regresyon 48/48 RC=0; `kanit_fable/b3/tur5/kabul/OZET_son_paket_46fd24f.md`). Not: bu ekran düzeltmeden sonra tam bağımsız puanlamadan geçmedi; Tur 5 puanı (71, retli) JSON'da duruyor.
2. Paket (`node tools/paket/paketle.mjs` + `paket_taze`).
3. Regresyon (`bash test/calistir.sh tarayici`).
4. Hedefli doğrulama: Kristal_Nobeti iki halk × 880/667, bantlı ve bantsız; Tur 5'te iyi olan ekranlarda bozulma olmadığı.
5. B3 geliştirici ara SHA raporu (+ `tur5_puan.json`, Tur 5 kabul özeti ve bu iki belgenin commit'i).

B3 AÇIK kalır: P8 nihai kabul değildir; bu, geliştirici ara değerlendirmesidir. V15 grafikleri (`V15_IHTIYAC_LISTESI.md`, 31 satır) GPT/Gemini'den gelince entegre edilip yeniden puanlanır; kullanıcı kararları (U-1 ve V15 §6 K-1…K-12) açık.

---

# TARİHSEL — Batu Tur 3/4 ara kaydı (06.12.2026)

Dal: `team-b/batu-devam` (taban `4aa1993`). Yetki ve Checkpoint 0: `BATU_DEVIR_MAKBUZU.md`. Aşağıdaki "Fable 1" bölümü tarihsel devir kaydıdır.

## Güncel durum (Batu)
| Aşama | SHA | Sonuç |
|---|---|---|
| Checkpoint 0 (temizlik + makbuz) | `e6646e2`, `9ba4d57` | tamam |
| Tur 3 başlangıç paketi | `20a7bd8` | taze; taban regresyon 45 geçti + 1 ortam kaynaklı (yeniden koşuda geçti); taban dokunma 27 tekil ihlal |
| Tur 3 kaynak (5 grup + entegrasyon + O-1 kamera) | `9e673bb`, `ab86fc0` | — |
| Tur 3 dondurulmuş paket | `4c570dc` (kaynak karması `82d254e73c0af2df`) | `bash test/calistir.sh tarayici` RC=0, 48 geçti, kalan/atlanan 0, gerçek PG; yayın 492/511; EN çevrilmemiş 0 |
| Tur 3 bağımsız puanlama (6 ayrı puanlayıcı) | `d40f544` → `kanit_fable/b3/tur3_puan.json` | ortalama **82,35** (tur 2: 78,71); ≥85: **43**; ≥90: 6; zorunlu ret: **25**; ≥85 ve retsiz: 39/108; yerleşim 400 / grafik 166 kusur |
| V15 listesi | `7215968` | TASLAK (20 satır; 35 kusur için kullanılmayan mevcut varlık adayı var) |
| Tur 4 ortak katman | `67cfb19` | `b3-fable.css`: arka sahne, başlık plakası, halk arması, Kragmir panel, kaydırma ipucu |
| Tur 4 grup düzeltmeleri | sürüyor | girdi: tur 3 puanları; öncelik 23 zorunlu ret (Ustalık hariç) |

**B3 kabulü VERİLMEDİ.** Tur 3 puanı geliştirici ara değerlendirmesidir (P8 bağımsız nihai kabulü değil).

## Açık FAIL / BLOCKED
- 25 zorunlu ret (`tur3_puan.json`): çoğu 667×375'te kesilme; Karakter_Ustalik (P35-041/042) kullanıcı kararı U-1'e bağlı, dokunulmadı.
- Paketlenmiş oyunda 44×44: yalnız Karakter_Ustalik ve Sohbet (667) ihlalli (`tur3/kabul/dokunma_OZET.md`).
- EN: bazı ekranlarda Türkçe kalan metin ("Akçe", sunucu seçimi başlıkları, "Otağ", "Kral Volgar"…) ve 667'de EN kesilmeleri (`tur3/kabul/OZET.md`). 412×915 dikey: döndürme uyarısı yok, düzen sıkışıyor.
- Yükleme ekranı: çubuk yarı doluyken etiket "%100".
- BLOCKED: özgün 1536×864 P35 ve V13/V14 (Drive erişimi yok) → referans yalnız `devir/cift2` üst yarıları; özgüne bağlı nihai kabul yapılamaz.
- Arşivsiz ağaçta `dosya_siniri` özgün bayt eşitliği ölçülemiyor (PASS sayılmaz).
- Ses/animasyon/efekt gerçek 1× A/V denetimi (115 bulgu), 21 tarihsel çekim, 17 doğru durum listesi bu turda YAPILMADI.
- B2'ye bağlı (Opus; yazılmadı): savaş birim ölçeği 1,6× (kamera ile yalnız ~%7–10 kazanıldı), boss konum/ölçeği (O-1a, `combat.js`), dalga arası düşman kartı, VS olası ganimet verisi, O-2/O-3 birleşik canlı doğrulama.
- Ürün kararı bekleyen: pencere adları ("Örs/Destan/Kapı"), Örs sekmeleri, Karaborsa Elentha tüccarı, ork teni yeşil olmayan özgün görseller, özgün iç mekân sahnelerinin değiştirilmesi.

## Kanıt
- Depoda: `kanit_fable/b3/tur3/` (grup raporları, taban ölçümü, kabul özeti, regresyon logu, puanlama eki), `tur3_puan.json`, `DEVIR_MANIFEST_SHA256.csv`.
- Depo DIŞI (büyük ham görüntüler; kamuya açık depoya konmadı, oturum geçici dizininde): kabul çekimleri TR/EN, 108 çift `cift3`, dikey çekimler. Yetkili özel teslim yeri tanımlı değil → açık.

## Komutlar
```
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
node tools/paket/paketle.mjs && node test/statik/paket_taze.mjs oyun-son
env -u DATABASE_URL PORT=8795 bash test/calistir.sh tarayici        # DATABASE_URL verilmez; PG'yi betik kurar
python3 -m http.server 8781 -d oyun-son &
PORT=8781 [DIL=en] [OLCE="$(cat docs/B_KOORDINASYON/kanit_fable/b3/devir/araclar/olce.js)"] node tools/p35/b3_cek.js <sancak|ocak> <çıktı> 880x406,667x375
python3 tools/p35/b3_cift.py <ref kökü> <çekim> <çıktı>
```

## Kaldığım yer
Tur 4 grup düzeltmeleri → entegrasyon → paket → regresyon → kabul çekimi → bağımsız puanlama (`tur4_puan.json`) → V15 listesini dondur → B3 geliştirici ara SHA.

---

# TARİHSEL — B3 devam kaydı (Fable 1 / Sarı) — 06.12.2026

Dal: `claude/korant-online-v51-delivery-ix3sco`. Bu dosya her anlamlı aşamada güncellenir; yeni oturum buradan sürer.

## DEVİR NOTU (06.12, oturum kullanım sınırına takıldı; başka bir Claude oturumu sürdürecek)
- Üçüncü düzeltme turu YARIM: beş grup ajanı sınır nedeniyle durdu. Yarım değişiklikleri `oyun-son/css/b3-g1..g5.css` ve bazı `ui-*.js` dosyalarında commit'li (sözdizimi denetimi geçti; görsel doğrulama ve regresyon YAPILMADI; paket yeniden ÜRETİLMEDİ, yani `index.html`/`pk-*` tur 2 durumundadır).
- Bitenler (ajan beyanı, bağımsız doğrulanmadı): grup 4 Başarımlar; grup 5 Maden, Han, Ahır. Diğer ekranlarda durum bilinmiyor → her grubun ekranlarını yeniden çekip bakmak gerekir.
- Eski oturumun geçici dizini kayboldu; gereken her şey `kanit_fable/b3/devir/` altına kopyalandı:
  - `TALIMAT3.md` (grup düzeltme talimatı; içindeki `/tmp/claude-0/…/scratchpad/b3/…` yolları artık yok → aşağıdaki eşlemeyi kullan), `DUZELTME_TALIMATI.md`, `TALIMAT2.md` (puanlama).
  - `raporlar/grup3_<G>.json` (grup başına tur 2 bulguları = tur 3 girdisi), `raporlar/g<G>_tur2_RAPOR.md`, `raporlar/g<G>_tur3_RAPOR_yarim.md`.
  - `cift2/<Ekran>_<Halk>.jpg` (üst = P35 hedef referansı, alt = tur 2 oyun çekimi; P35 referansının depodaki tek kopyası budur, küçültülmüş).
  - `durum/z_sancak.json`, `durum/z_ocak.json` (Sv53 eşyalı yerel kayıt; `cek.js cek` için, origin `http://localhost:8765`).
  - `araclar/olce.js` (44 px gerçek isabet alanı ölçümü; `OLCE="$(cat …/olce.js)"`), `araclar/liste.js` (45 ekranlık ACT listesi; iç mekânlar sonda ve arada kapatılır), `araclar/oz.js` (özet), `dokunma_olcum_ozet.txt` (tur 3 ÖNCESİ 30 ihlal).
  - `tur2_grafik_kusurlari.txt` (144 grafik kusuru; V15 listesinin ham girdisi).
- Grup → ekran ve dosya sahipliği: `TALIMAT3.md` + bu oturumun ajan istemleri: G1 Çanta/Örs/Karaborsa/Halvor/Maelis/Pazar/Yakut Al/Premium/Promosyon; G2 VS/Savaş HUD/Zafer/Bölgeler/Zindanlar/Dünya Baskını/Kristal Nöbeti/Taş Yemini; G3 Meydan (4)/Sıralama/Klan/Kral Otağı/Arkadaşlar/Sohbet/Posta/Profil; G4 Karakter/Yetenekler/Karakter Oluşturma/Seçme/Ayarlar/Menü/Bildirimler/Duyurular/Rehber/Başarımlar/Destan/Sunucu Seçimi/Yükleme/Öğretici Orman; G5 Ahır/Han/Balık/Maden/Çark/Çevrimiçi Ödüller/Takvim/Diyar Haritası/Diyarın Hâli/Yashka/üç HUD.
- Mevcut varlıkla çözülebilir "grafik" kusurları (ajanlara ek görev verilmişti, durumu bilinmiyor): Zafer'de "Örs Tozu" ikonu siyah kare; Bölgeler küçük resimleri/manzara şeridi çok koyu; savaş HUD ilk iki yetenek yuvası okunmaz; Sohbet ifade düğmesinde sistem emojisi; Meydan Marketi ürün simgeleri küçük/koyu; Halvor ürün simgeleri beyaz zeminli; Örs/çanta yuvalarında derece rengi; Maelis başlık ikonu; Yakut Al paket görselleri küçük.
- Geri alınan deneme: `ui-core.js DERLI`'ye 'Meydan' eklemek 667×375'te rakip kartlarını kırptı.
- Yeni dizgi kuralı: JS'e eklenen her görünür Türkçe metin `oyun-son/js/i18n/en-ui.js`'e eklenir; denetim `node test/dil/en_kaynak.mjs oyun-son` (çıkış 0 olmalı).

## Durum
- **Tur 1 (taban):** 108 ekran ortalama 66,7; ≥85: 2; zorunlu ret: 88 ekran (`kanit_fable/b3/tur1_puan_taban.json`).
- **Tur 2 (beş grup düzeltmesi sonrası, bağımsız yeniden puanlama):** ortalama 78,7; ≥85: 21; ≥90: 2; zorunlu ret: 28 ekran (`kanit_fable/b3/tur2_puan.json`).
- **Tur 3 (YARIM):** bkz. Devir Notu. Tamamlanınca paket yeniden üretilir, 108 ekran yeniden çekilir ve bağımsız puanlanır.
- B3 kabulü VERİLMEDİ (108 ekranın tamamı ≥85 değil). Grafik bağımlı ekranlar AÇIK kalır; V15 listesi tur 3 puanlamasından sonra dondurulur.
- Regresyon (`bash test/calistir.sh`): son tam koşuda yalnız "EN kaynak dizgi taraması" kalmıştı; 21 dizgi sözlüğe eklendi, tarama tek başına GEÇTİ (`57ed2e0`). Tam koşu tur 3 birleşiminden sonra yinelenecek.
- Yayın paketi 492/511 dosya: V15 grafikleri yeni dosya olarak değil, mevcut gömülü paketlere eklenmeli (19 boş yuva).

## Açık kusurlar (özet)
- 28 ekranda zorunlu ret (kesilen metin/düğme, 667×375 taşmaları, <44 px dokunma alanı); ayrıntı `tur2_puan.json` → `zorunlu_ret`.
- Ortak: pencere arkası sahne gece tonunda çok koyu; başlık plakası/halk arması eksikliği (grafik); gri ikincil düğmeler halk kitinden kopuk.
- B2 sahipliğinde bekleyenler: `ORTAK_DOSYA_ISTEKLERI.md` O-1…O-4.

## Araçlar
- Geliştirme çekimi: `PORT=8765 node tools/p35/cek.js cek <durum.json> <çıktı> <act,act|@liste.js> W H dpr` (`python3 -m http.server 8765 -d oyun-son` açık olmalı).
- Kabul çekimi: `node tools/paket/paketle.mjs` → `python3 -m http.server 8781 -d oyun-son` → `PORT=8781 node tools/p35/b3_cek.js <sancak|ocak> <çıktı> 880x406,667x375`.
- Çift üretimi: `python3 tools/p35/b3_cift.py <referans kökü> <çekim> <çıktı>`; puanlama talimatı `kanit_fable/b3/PUANLAMA_TALIMATI.md`, rubrik `RUBRIK.md`.

## Doğrudan devam komutu
"`docs/B_KOORDINASYON/B3_DEVAM.md` ve `PROTOKOL.md` §5'i oku. B3'ü sürdür: tur 3 düzeltmelerini birleştir (`oyun-son/css/b3-g1..g5.css`, `ui-*.js`), `bash test/calistir.sh` koş, paketle, `b3_cek.js` ile iki halkı iki ölçüde çek, 108 ekranı rubriğe göre bağımsız puanlat, sonucu `kanit_fable/b3/tur3_puan.json` olarak kaydet; ardından tekilleştirilmiş V15 listesini (`kanit_fable/b3/V15_IHTIYAC_LISTESI.md`) yaz ve B3 ara teslim SHA'sını dondur. B2 dosyalarına (`shared/**`, `combat.js`, `world.js`) dokunma; istekleri `ORTAK_DOSYA_ISTEKLERI.md`'ye yaz."
