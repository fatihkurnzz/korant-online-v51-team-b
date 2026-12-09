# Korant Online V51 — HUD ve Başkent Geliştirme Paketi  
## Bağımsız Kapsamlı Danışmanlık Raporu

**Hazırlayan:** Bağımsız Teknik Danışmanlık (Grok)  
**Tarih:** 9 Aralık 2026  
**Hedef Alıcı:** Fable (Nihai Entegratör)  
**Kapsam:** `KORANT_V51_NIHAI_HUD_TESLIM_PAKETI.zip` (Google Drive ID: 1pPmSo1qOdDeZbu7CC9fcBJnLci94DEnA)  
**Durum Notu:** Bu rapor, paketin içindeki belgeler, ölçüm scripti, referans görseller, Gemini v11.1 üretim grafikleri, önizleme ekran kayıtları ve GitHub deposundaki ilgili koordinasyon belgeleri temel alınarak hazırlanmıştır. Canlı oyun entegrasyonu sonrası gerçek cihaz ölçümleri bu pakette **doğrulanmamıştır**.

---

## 1. Yönetici Özeti

Paket, onaylı kullanıcı referansları **2737.jpg (Elentha)** ve **2739.jpg (Kragmir)** esas alınarak Gemini tarafından üretilmiş v11.1 HUD/başkent varlıkları, koordinat sistemi, entegrasyon kılavuzu ve statik SSIM ölçümlerini içeren bir **geliştirme girdisidir**. Nihai görsel kabul veya bağımsız teknik kabul **değildir** (paket içi `00_BASLA.md` açıkça belirtir).

**Temel ölçüm sonucu (statik, 1334×750, sabit demo değerleri):**

| Irk       | Genel SSIM | PixelSim | Hedef (≥90%) |
|-----------|------------|----------|--------------|
| Elentha   | **87.17%** | 96.43%   | Kaldı (~2.8 puan) |
| Kragmir   | **85.85%** | 96.58%   | Kaldı (~4.2 puan) |

Merkez başkent + etiketler hedefe yakın/ulaşmış durumda (~90-91%), ancak sohbet paneli, alt 6’lı menü, kaynak çubuğu ve oyuncu paneli belirgin şekilde geridedir (68-80%).  

**Sonuç:** Hedef “her iki ırkta genel ekran ve bütün arayüz bileşenlerinde ayrı ayrı en az %90 SSIM” **henüz karşılanmamıştır**. Paket, mevcut GitHub dalındaki eski HUD yaklaşımlarına göre daha yüksek sadakatli bir temel sunmaktadır; ancak gerçek oyuna eksiksiz uygulanması, zayıf bölgelerde hedefli iyileştirme, canlı ölçüm ve entegrasyon sonrası yeniden doğrulama gerektirir.

---

## 2. Paket İçeriği ve Yapısı

| Bileşen | Açıklama | Durum |
|---------|----------|-------|
| `assets/` | Arka planlar (16:9 + 20:9), çerçeveler, paneller, ikonlar (Elentha/Kragmir ayrı) | Üretim grafikleri (Gemini v11.1) |
| `src/korant-hud.js` + `.css` | Birleşik koordinat dönüşümü, state yönetimi, i18n iskeleti | Teknik altyapı |
| `docs/referanslar/` | Onaylı 2737.jpg / 2739.jpg + WebP türevleri | Bağlayıcı görsel referans |
| `docs/karsilastirma/` | Üst: referans, alt: Gemini ekran kaydı karşılaştırma görselleri | Görsel fark analizi |
| `docs/GPT_OLCUM.json` + `measure_fidelity.py` | Wang-Bovik SSIM, PixelSim, MAE (7 bölge) | Ölçüm kanıtı |
| `preview/` | Statik demo HTML + 3 yatay profil ekran kayıtları | Önizleme (yayın dışı) |
| Entegrasyon kılavuzu + koordinat JSON | 11 bina, safe-area, 16:9/20:9 mantığı | Uygulama sözleşmesi |

Paket yalnızca HUD/başkent konusunda önceki teslimleri geçersiz kılar; ana mekanikler, R28/R29 denge sonuçları ve mevcut oyun kaynakları korunmalıdır.

---

## 3. Ölçüm Sonuçları ve Görsel Değerlendirme

### 3.1 Genel ve Bölgesel SSIM (GPT ölçümü — Gemini v11.1 ekran kayıtları vs. onaylı JPG)

**Elentha:**
- Genel: 87.17%
- Merkez başkent + etiketler: **90.96%** ✓
- Sol ray: 87.23%
- Savaş/Deneme: 85.56%
- Kaynaklar (sağ üst): 79.82%
- Oyuncu paneli (sol üst): 79.03%
- Alt 6 menü: 75.39%
- **Sohbet paneli: 71.70%** (en zayıf)

**Kragmir:**
- Genel: 85.85%
- Merkez: 89.73%
- Sol ray: 85.43%
- Savaş/Deneme: 83.03%
- Kaynaklar: 77.21%
- Oyuncu paneli: 79.76%
- Alt 6 menü: 73.81%
- **Sohbet paneli: 68.68%** (en zayıf)

PixelSim yüksek (~96%) olmasına rağmen SSIM (yapısal benzerlik) hedefin altındadır. SSIM, metin netliği, çerçeve hizası, gölge, kenar yumuşaklığı ve bileşen yerleşimindeki küçük sapmalara daha duyarlıdır.

### 3.2 Görsel Gözlemler (Karşılaştırma görsellerinden)

- Arka plan sahnesi ve bina yerleşimi oldukça yakındır; merkez SSIM’in yüksek olması bunu doğrular.
- HUD bileşenlerinde (özellikle sohbet balonu, alt menü karoları, kaynak ikonları ve oyuncu çerçevesi) çerçeve kalınlığı, ikon iç detayı, tipografi hizası ve renk doygunluğunda farklar görülmektedir.
- Etiketler ve bina isimleri büyük ölçüde örtüşmektedir.
- 16:9 / 20:9 arka plan genişletmesi (kenar pad) tanımlanmış; merkez sahne korunmuştur.

**Doğrulanmamış:** Canlı oyundaki dinamik metinler (gerçek isim, sayı, hava ikonu, sohbet mesajı), animasyonlar, farklı cihaz DPI’leri ve TR/EN dil geçişlerinin SSIM etkisi.

---

## 4. Teknik Altyapı Değerlendirmesi

**Güçlü yönler:**
- Birleşik `computeStageTransform` + `projectNormalizedPoint` ile 16:9 / 20:9 otomatik seçim ve normalize koordinat sistemi.
- 11 bina etkileşimi (Kral Otağı etiketsiz ancak tıklanabilir) korunmuş.
- 44×44 CSS px hedefi için yapılandırma ve ön test iddiaları mevcut.
- Safe-area (`env(safe-area-inset-*)`) desteği.
- i18n iskeleti (TR/EN) ve boş state ile başlama.

**Riskler ve eksikler:**
- Ölçümler yalnızca statik PNG ekran kayıtları üzerinde yapılmıştır; gerçek DOM render, font anti-aliasing, CSS transform ve cihaz ölçeklemesi farklı sonuç verebilir.
- Atlas / tekil varlık tarih uyumsuzluğu riski (kılavuzda belirtilmiş).
- Büyük CSS/JS paket boyutu performansı (soğuk ≤30 sn / sıcak ≤10 sn hedefi) etkileyebilir.
- Popover, sohbet sekmeleri ve dinamik badge’lerin 44 px ve çakışma kontrolleri canlıda yeniden doğrulanmalıdır.
- Gemini önizleme audit’inin <43.5 eşiği kullanması; gerçek 44 px ve tam x/y kırpılma kontrolü gereklidir.

---

## 5. Eksikler, Hatalar, Riskler ve İyileştirme Fırsatları

### 5.1 Görsel / SSIM Eksikleri (Öncelik sırasıyla)
1. **Sohbet paneli** (68-72%): Çerçeve, balon şekli, tipografi ve sekme stili.
2. **Alt 6’lı navigasyon** (73-75%): Karo çerçeveleri, ikon iç detayı, badge konumu.
3. **Kaynak çubuğu** (77-80%): İkon + sayı hizası, arka plan hap şekli.
4. **Oyuncu paneli** (79%): Avatar çerçevesi, seviye halkası, isim/güç yerleşimi.
5. Genel ekran: Yukarıdaki bileşenlerin ağırlıklı etkisi.

### 5.2 Diğer Konular
- **Ölçeklendirme / Yerleşim:** 20:9 kenar genişletmesi ve pin clamp kuralları canlıda test edilmeli.
- **Animasyon:** Bina animasyon ankrajları tanımlı; gerçek animasyon SSIM’e dahil edilmemiş.
- **Kullanılabilirlik:** 44 px iddiası var; gerçek dokunma alanı ve çakışma canlı doğrulanmalı.
- **Oyun entegrasyonu:** Gerçek veri bağlama (enerji +120 seviye bonusu, Premium, XP, sohbet kanalları, ödül sandığı vb.) yapılmamış; Gemini örnek verisi üretimde kullanılmamalı.
- **Irk kimliği:** Elentha (altın/lacivert/taş) ve Kragmir (koyu demir/bordo/gölge) kimlikleri korunmalıdır.

### 5.3 Geniş Bağlam (GitHub B3 kayıtlarından)
Önceki tur puanlamalarında 108 ekranın ortalaması ~86-88 civarında seyretmiş, birçok ekran 85/90 eşiğinin altında kalmıştır. Bu paket başkent HUD’u için daha yüksek bir taban sunsa da genel ekran seti ile uyum ve tutarlılık Fable’ın sorumluluğundadır.

---

## 6. Alternatif Teknik Yaklaşımlar (Mevcut Yöntemlerden Daha İyi Sonuç Verebilecek)

Mevcut yöntem (raster çerçeve + CSS overlay + statik SSIM) sınırlarına yaklaşmıştır. Aşağıdaki alternatifler özellikle zayıf bölgelerde daha yüksek SSIM ve sürdürülebilirlik sağlayabilir:

1. **Vektor tabanlı HUD bileşenleri (SVG / CSS pure)**  
   Raster çerçeveler yerine SVG veya pure CSS ile ölçeklenebilir çerçeveler. Metin ve ikonlar net kalır, SSIM artışı beklenir (özellikle sohbet ve menü).

2. **Bileşen bazlı hizalama + maskeli SSIM**  
   Her UI bileşeni için ayrı ROI ve otomatik hizalama (feature matching). Mevcut sabit ROI’ler küçük kaymalarda puan düşürür.

3. **Canlı Playwright / Chromium ölçüm hattı**  
   Gerçek oyun state’i (sabit demo değerleriyle) üzerinde ekran kaydı → SSIM. Statik PNG yerine dinamik render.

4. **Hybrid: Arka plan raster + UI vektör**  
   Başkent sahnesi mevcut WebP, HUD elemanları vektör. Performans ve sadakat dengesi.

5. **Yüksek çözünürlüklü asset yeniden üretim + manual polish**  
   Zayıf bölgeler için (sohbet, nav, resources) referanstan daha yüksek çözünürlüklü veya el ile düzeltilmiş asset’ler.

6. **CSS Container Queries + modern layout**  
   Mevcut transform tabanlı yaklaşımı tamamlayıcı olarak container-based responsive.

**Öneri:** Önce zayıf 4 bileşende hedefli raster iyileştirme + vektör denemesi yapın; SSIM’i 90’ın üzerine çıkarın, ardından canlı ölçüme geçin.

---

## 7. Fable İçin Uygulanabilir Öneriler ve Yol Haritası

### Kısa vadeli (öncelikli)
- Zayıf bölgeler (sohbet, alt menü, kaynaklar, oyuncu paneli) için asset/CSS revizyonu.
- Mevcut `measure_fidelity.py` ile her revizyonda yeniden ölçüm (ROI ve çözünürlük sabit kalsın).
- Entegrasyon sonrası **canlı** ekran kaydı ile aynı script’i çalıştırın.
- 44×44 px, 0 çakışma/taşma, TR/EN ve 3 yatay profil (667×375, 880×406, 915×412) doğrulaması.

### Orta vadeli
- Gerçek oyun verisine bağlama (enerji, Premium, sohbet, ödüller, bina eylemleri).
- Performans hedefleri (soğuk/sıcak süre) ve paket boyutu (511 dosya, ≤30 MB ZIP) kontrolü.
- Animasyon ve safe-area gerçek cihaz testleri.

### Doğrulama Kuralları
- SSIM ≥90’ı bileşen bazında ayrı ayrı raporlayın; genel ortalamayla telafi etmeyin.
- PixelSim’i ayrıca raporlayın ancak SSIM yerine kullanmayın.
- Başarı iddiasını yalnızca ölçüm sayılarıyla destekleyin.
- Mevcut mekanikleri (R28/R29, enerji davranışı, kimlikler) bozmayın.

---

## 8. Doğrulanamayan Hususlar

- Canlı oyun entegrasyonu sonrası gerçek SSIM değerleri.
- Gerçek cihaz (farklı DPI, çentik, yatay/dikey) performansı ve kullanılabilirlik.
- Animasyon durumları ve geçişlerin görsel etkisi.
- Tam TR/EN dil geçişinde metin taşması/kırılması.
- Atlas eşleşmesi ve tüm varlıkların güncel olup olmadığı.
- Önceki B3 108 ekran setiyle görsel tutarlılık (bu paket yalnızca başkent HUD odaklı).

---

## 9. Sonuç ve Tavsiye

Paket, onaylı referanslara yakın, teknik olarak iyi kurgulanmış bir HUD/başkent temeli sunmaktadır. Ancak **%90 SSIM hedefi her iki ırkta genel ve bileşen bazında henüz karşılanmamıştır**. En büyük kazanç zayıf bölgelerde (özellikle sohbet ve alt menü) hedefli iyileştirme ile elde edilebilir.

**Fable’a tavsiye:** Paketi entegrasyon girdisi olarak kabul edin, zayıf bileşenleri iyileştirin, canlı ölçüm hattını kurun ve yalnızca ölçüm kanıtlarıyla ilerleyin. Mevcut hazırlıklarla sınırlı kalmayın; vektör veya hybrid yaklaşımları zayıf bölgelerde deneyin.

Bu rapor, paketin mevcut haliyle “onaylı tasarımları gerçek oyuna eksiksiz uygulama” hedefini henüz karşılamadığını, ancak doğru iyileştirmelerle ulaşılabileceğini göstermektedir.

---

**Ekler (referans):**  
- Onaylı referanslar: 2737.jpg (Elentha), 2739.jpg (Kragmir)  
- Karşılaştırma görselleri pakette mevcuttur.  
- Ölçüm scripti: `docs/measure_fidelity.py`  
- GitHub deposu: fatihkurnzz/korant-online-v51-team-b (team-b/batu-devam ve ilgili koordinasyon belgeleri)

*Rapor sonu.*