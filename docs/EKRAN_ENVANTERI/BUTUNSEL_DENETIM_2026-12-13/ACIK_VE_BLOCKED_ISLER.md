# Açık, Doğrulanamayan (G) ve Grafik Sonrası Teknik/Mekanik İşler (F)

## 1. Canlı Ortamda Doğrulanamayan Durumlar (Kategori G — Dürüst Sınır Bildirimi)

Yerel (`?local=1`) ve izole `sunucu/sunucu.mjs` (`PORT=8792`) ortamında tarayıcı + sunucu kuralları gereği canlı tetiklenemeyen her durum aşağıda açıkça işaretlenmiştir. Hiçbir doğrulanmamış durum "yapıldı" gösterilmemiştir:

| ID | Durum / Eylem | Kaynak | Neden Canlı Doğrulanamadı? |
|---|---|---|---|
| `B01-havKos` | `Hızlı Av çalıştırma ve sonuç modalı` (`ACT.havKos`) | `oyun-son/js/` | `G:CANLI_AKISTA_TETIKLENEMEDI (havKos)` |
| `B01-kesifAl` | `Tamamlanan Keşif ödülünü alma` (`ACT.kesifAl`) | `oyun-son/js/` | `G:GERCEK_ZAMAN_GEREKTIRIR` |
| `B01-klMember` | `Klan üyesi rütbe/at/devret yönetim modalı` (`ACT.klMember`) | `oyun-son/js/` | `G:TEK_UYELI_KLANDA_BASKA_UYE_YOK` |
| `B01-payCard` | `Gerçek ödeme/Yakut Kartı sağlayıcı akışı` (`ACT.payCard`) | `oyun-son/js/` | `G:GERCEK_ODEME_SAGLAYICISI_GEREKLI` |
| `B01-rGrant` | `Başbuğ Irk Hazinesi ulufe dağıtım formu/eylemi` (`ACT.rGrant`) | `oyun-son/js/` | `G:SECILMIS_BASBUG_SUNUCU_DURUMU` |
| `B01-rVote` | `Başbuğ adayı oy verme onay modalı` (`ACT.rVote`) | `oyun-son/js/` | `G:CANLI_AKISTA_TETIKLENEMEDI (rVote)` |
| `B01-repLog` | `Savaş Zafer/Yenilgi ekranından Savaş Dökümü modalı` (`ACT.repLog`) | `oyun-son/js/` | `G:CANLI_AKISTA_TETIKLENEMEDI (repLog)` |
| `B01-seriesOpen` | `E028 Mini Dizi (O04 ile iptal; kaynakta artık kalıntı)` (`ACT.seriesOpen`) | `oyun-son/js/` | `G:O04_ILE_IPTAL_EDILDI` |
| `B01-sweep` | `3★ geçilmiş aşamada Seri Savaş modalı` (`ACT.sweep`) | `oyun-son/js/` | `G:CANLI_AKISTA_TETIKLENEMEDI (sweep)` |
| `G-R050_01_Klan_Bul_ve_Kur` | `Elentha (Sancak)` (`R050_01_Klan_Bul_ve_Kur.webp`) | `Elentha (Sancak)` | Elentha/Kragmir test hesapları ilk aşamada klan kurduğu için `R050_01` klansız lobi durumu ayrıca açılmadı (`3C_sv1_kilitli_klan` Sv.20 kilit durumu yakalandı). |
| `G-R043_02_Savas_Dokumu_Modali` | `Elentha (Sancak)` (`R043_02_Savas_Dokumu_Modali.webp`) | `Elentha (Sancak)` | `R043_02` Savaş zafer modalı içindeki Savaş Dökümü (`ACT.repLog`) tetiklenmedi. |
| `G-R053_01_Klan_Sancagi` | `Kragmir (Ocak)` (`R053_01_Klan_Sancagi.webp`) | `Kragmir (Ocak)` | `R053_01` Klan › Sancak sekmesi yalnız doğrudan `tab:'sancak'` çağrısıyla açıldığı için standart sekme döngüsünde görüntülenmedi. |
| `G-Y01_02_Sistem_Kayit_Yazilamadi` | `Ortak` (`Y01_02_Sistem_Kayit_Yazilamadi.webp`) | `Sistem durum: kayıt yazılamadı` | `Y01_02` yerel depolama kota taşması (`QuotaExceededError`) canlı taramada zorlanmadı (`Y01_01` kurtarma ve kod `api.js:153` incelendi). |
| `G-Y01_06_Sistem_Oyun_Guncellendi` | `Ortak` (`Y01_06_Sistem_Oyun_Guncellendi.webp`) | `Sistem durum: oyun güncellendi` | `Y01_06` eski derleme kimliği (`stale-client`, `X-DD-Build`) canlı olarak tetiklenmedi (`sunucu.mjs` ve `guard.js:94` incelendi). |
| `G-R067_01_Ortak_Durumlar_Canta_Dolu_ve_Bildirim` | `Ortak` (`R067_01_Ortak_Durumlar_Canta_Dolu_ve_Bildirim.webp`) | `Çanta Dolu (120/120) ve ağ bildirimi` | `R067_01` Çanta dolu (120/120) / ağ zayıf ortak bildirim kartları zorlanmadı. |
| `G-EK-EK-T-16` | `Öğretici Dev Solucan Savaşı` (`R027_02_Ogretici_Savas_Kul_Kurdu_09HUD.webp`) | `js/ui-battle.js / ACT.wormGo` | Öğretici akışta Halvor/Bran sonrasında Dev Solucan savaşı (`ACT.wormGo`) bu oturum akışında ayrıca tetiklenmedi; genel savaş HUD'u `3A_10` ve `3C_canli_savas_hud` ile doğrulandı. |
| `G-EK-EK-T-17` | `Öğretici Nessa Kurtarma Kartı` (`R027_03_Ogretici_Halvor_ve_Kurtarma.webp`) | `js/ui-ogretici.js / rescueCard` | Dev Solucan sonrası Nessa kurtarma kartı (`rescueCard`) bu oturum akışında tetiklenmedi. |
| `G-K01-BAN` | Kalıcı/Süreli Hesap Yasaklama (`Y01_03`) | `ui-guvenlik.js` | `?local=1` üzerinde aktif ban statüsü yoktur; izole sunucuda admin ban enjeksiyonu ürün kodunu değiştirmeden tetiklenmedi. |
| `G-K02-MUT` | Sohbette Susturma (Mute) Bildirimi | `ui-guvenlik.js` | Yönetici mute cezası vermeden yazı kutusu kilidi canlı oluşmaz. |
| `G-PVP-CANLI` | Gerçek İki Oyunculu Canlı Meydan (`liveFind`) | `ui-meydan.js` | İki eşzamanlı gerçek istemci eşleşme havuzu yerine yerel botlar test edildi. |
| `G-HISAR-SAVAS` | Cumartesi 20:00 Gerçek Zamanlı Hisar Kuşatması | `shared/hisar.js` | Haftalık canlı saat penceresi & çoklu klan ittifak savaşı zaman bağımlıdır. |

## 2. Grafik Turu Sonrasına Bırakılan Mekanik / Ölü Kod Kusurları (Kategori F)

- **`DEV-F-001` (`14_Zafer_Aniti_Seref_Siralamasi_HD_3728.jpg` — `KORUNAN_14`):** K14 Kullanıcı Kararı gereği canlı ürün ekranı olarak KALDIRILDI / DEĞİŞTİRİLDİ (Kategori F — yerini R047_01_Siralama.webp aldı; 03..13 ve 15..22 korunmaya devam eder). shared/zafer.js'te sıralama sekmesi yoktur; bu görsel BEGENILEN arşivinde yalnız R047_01 Sıralama ekranının görsel kompozisyon kaynağı (K14) olarak tutulmuştur. — Kanıt: Sanatsal çerçeve çok temiz olsa da içerik olarak oyunda karşılığı olmayan bir konsepttir: üstte 'KORANT ONLINE — ZAFER ANİTİ — ŞEREF SIRALAMASI' başlığı ve tablo verilerinin tamamı kural dışıdır. Çözüm: K14 kararı uyarınca 14_Zafer_Aniti_Seref_Siralamasi_HD_3728.jpg canlı ekran kapsamından çıkarılır (Kategori F) ve arşivde yalnız R047 için tarihi kompozisyon referansı olarak kalır; 03..13 ile 15..22 korunur.
- **`DEV-F-002` (`R047_02_Siralama_Odulleri.webp` — `R047_02`):** KATEGORİ F — KALDIRILAN / BAĞLANTISIZ ÖZELLİK: İçerideki tablo (1. Sıra: 20/60/160 Yakut + 2/6/16 İnce Taş, 2.-3.: 10/30/80 Yakut + 1/3/8 İnce Taş, 4.-10.: 3/9/24 Kaba Bileği Taşı) shared/rankper.js:26-31'deki ölü RANK_REWARDS tablosuyla eşleşse de, (1) js/ui-social.js:236-266'da ACT.rkRewards ve ACT.rkClaim HİÇBİR düğmeye bağlı değildir (ulaşılamaz), (2) shared/rankper.js:94 'rank.claim' eylemini açıkça `fail('closed', 'Sıralama ödülleri kaldırıldı.')` (19 Kas kullanıcı kararı) ile kapatmıştır! Oyuncuya ulaşılamayan/kaldırılmış ödül vaadi gösterilemez. — Kanıt: R047_01'in arkasındaki hayalet 14_Zafer_Aniti metinlerini ('DemirBilek', 'Lvl 83', çift başlık) ve alttaki 'ÖDÜL TABLOSU' PIL bandını olduğu gibi devralıyor. Çözüm: 19 Kasım kullanıcı kararıyla Sıralama dönem ödülleri kaldırıldığı için R047_02 ekranını kapsam dışı (Kategori F) olarak işaretle ve oyunda/tasarımda R047_01 üzerindeki 'ÖDÜL TABLOSU' bağlantısı ile birlikte kaldır.
- **`DEV-F-003` (`oyun-son/js/ui-social.js:257-266 & shared/rankper.js:94` — `F-001`):** Ölü rkRewards / rkClaim sıralama ödülleri kalıntısı — Kanıt: shared/rankper.js:94 'Sıralama ödülleri kaldırıldı.' yazıyor; ancak ACT.rkRewards canlı olarak hâlâ modal açabiliyor (3B_sancak_rkRewards.jpg doğrulandı). Çözüm: Grafik turu sonrasında ölü rkRewards/rkClaim ve ilgili buton/modal kırıntıları temizlenmeli; R047_02 kapsam dışı tutulmalı.
- **`DEV-F-004` (`oyun-son/js/ui-town.js:51-53 & ui-rapor.js (bakimPage) & X01/X02/X03` — `F-002`):** Kaldırılmış sistem kalıntıları (Örs Su Ver/Taş Üret/Bakım, Sunucu Seçimi, İlk Alım Paketi, Çevrimiçi Listesi) — Kanıt: ORS_PAGE ('up','reforge','stone','bakim'), ACT.server/X01, starterOpen/X02 ve ACT.onlineOpen/X03 kaynakta hâlâ canlı. Çözüm: Grafik turu sonrası kaldırılmış sistem kodları ürün kararlarına göre (Örs yalnız + Basma; Sunucu Bilgileri Y03_01 hariç kaldırılanlar) ayrıştırılmalı.
- **`DEV-F-005` (`oyun-son/js/ui-acilis.js (3A_05/3A_06)` — `F-003`):** Karakter seçim ekranında Sil düğmesi kontrolü — Kanıt: Canlı taramada karakter seçim ekranında Sil metni/düğmesi durumu: char_delete_text_found = False. Çözüm: R003_01 tasarımındaki Karakter Silme işlevi yalnızca güvenli onay mekanizması kararına göre teknik turda doğrulanmalı.
- **`DEV-F-006` (`oyun-son/kaynak.html:512 & css/p26-orman.css:5` — `F-004`):** Güvenlik kilit katmanı (#gvlock) z-index önceliğinin #p26orman altında kalması — Kanıt: Canlı çift oturum devri sınamasında öğretici orman açıkken #gvlock (z-index: 25) tetiklenmesine rağmen #p26orman (z-index: 45) tarafından görsel olarak örtüldü. Çözüm: Tam ekran güvenlik kilit katmanı #gvlock tüm oyun içi katmanların (z-index >= 130) üstünde konumlandırılmalı.

## 3. Arşivlenecek V2 Çifte Dosyalar ve Korunması Zorunlu 2 Geçici V2 Dosyası

### V3 Tarafından Devralınan ve Arşive Taşınabilecek 5 V2 Dosyası (`ARSIV_CIFTE`)
- `ekranlar/R039_02_Kristal_Nobeti_Aktif_ve_Sonuc.webp` -> Yerine V3 `R039_02_Kristal_Nobeti_Aktif_Dalga.webp` + `R039_03_Kristal_Nobeti_Sonuc.webp` geldi.
- `ekranlar/R042_01_Savas_HUD_Boss_Coklu_Birim.webp` -> Yerine V3 `R042_01_Savas_HUD_Boss_Lav_Yurek.webp` geldi.
- `ekranlar/R044_01_Meydan_Kan_Davasi_ve_Savunma.webp` -> Yerine V3 `R044_01_Meydan_Kan_Davasi.webp` + `R044_02_Meydan_Savunma.webp` geldi.
- `ekranlar/R065_01_Duyurular_ve_Diyar_Akisi.webp` -> Yerine V3 `R065_01_Duyurular.webp` + `R065_02_Diyar_Akisi.webp` geldi.
- `ekranlar/R065_02_Bildirimler_ve_Ayarlar.webp` -> Yerine V3 `R065_03_Bildirimler.webp` + `R065_04_Bildirim_Ayarlari.webp` geldi.

### V4 Teslimi Gelene Kadar SİLİNMEMESİ Gereken 2 V2 Dosyası
- `ekranlar/R025_02_Gorevler_Gunluk_Haftalik_Aylik.webp`: V3'te Günlük Görevler (`R025_04`) üretilmediği için `GEM-B-001` gelene dek tekil kaynak olarak korunur.
- `ekranlar/R062_01_Takvim_Etkinlikler_ve_7Gun.webp`: V3'te 7 Günlük Giriş (`R062_03`) üretilmediği için `GEM-B-002` gelene dek tekil kaynak olarak korunur.
