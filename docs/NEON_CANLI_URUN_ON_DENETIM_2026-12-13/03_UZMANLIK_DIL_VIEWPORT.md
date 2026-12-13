# 03 — 8 uzmanlık, TR/EN ve 3 mobil profil (koşucu 02b2)

- **Ham kanıt:** `kanit/02b2_uzmanlik_dil/uzmanlik_dil_viewport_yalin.json` ve ekran görüntüleri.
- **Betik:** `betik/02b2_uzmanlik_dil_viewport_yalin.py`.
- **Ortam:** port 18083/18093, izole PG `korant_neon_audit`, ürün SHA `bd6491a`.

**Kanıt türü:** FİKSTÜR_CANLI.
- Dört hesap Lv25 ve 100.000 akçeye PG ile getirildi; öğreticileri PG'de bitmiş işaretlendi.
- Bundan sonraki bütün işlemler gerçek Chromium'da gerçek dokunma/tıklamayla yapıldı. Durum PG'den okundu.
- Bu, doğal Sv25'e ulaşma kanıtı değildir. Doğal ilerleyiş için 06'ya bakın.

## A. 8 uzmanlık seçimi ve değişimi — 8/8 GEÇTİ

| Karakter | Halk/Sınıf | 1. yol (PG) | 2. yol (PG) | Akçe (1. seçim sonrası → 2. seçim sonrası) |
|---|---|---|---|---|
| SpecWar | sancak/savaşçı | sur | yaran | 100.000 → 100.000 |
| SpecRog | sancak/suikastçı | agu | nisanci | 100.000 → 100.000 |
| SpecPri | ocak/şifacı | otaci | bozan | 100.000 → 100.000 |
| SpecMag | ocak/büyücü | alaz | boran | 100.000 → 100.000 |

**Yol:** Karakter → Yetenek → Yol → `pathPick` → onay `pathGo` → PG kontrolü → `pathChange` → 2. yol → onay → PG kontrolü.

**Bedel:** Onay penceresi "Bedel: Bedelsiz · Sonraki değişiklik 12.500 akçe" der. PG'de akçe değişmedi, yani ilk değişiklik bedelsizdir; metin ile durum tutarlı. Sonraki ücretli değişiklik canlı denenmedi (açık).

**Hata:** 0 sayfa hatası.

## B. TR/EN × 2 halk × 880×406 / 667×375 / 412×915 — 12/12 satır açıldı

**Dil değişimi:** Her satırda dil arayüzden değiştirildi: Çekmece → Ayarlar → Dil → `ayLang` → pencereyi kapat. Ardından `html[lang]` tr/en doğrulandı (12/12).

**Ölçülen ekranlar:** ana ekran, Karakter, Görevler, Klan, Ansiklopedi, Kapı, Kapı › Zindanlar (her satırda 7/7). Adım hatası 0, sayfa hatası 0.

**412×915 dik profil:** Oyun döndürülmüş kipte açıldı. Giriş kutusuna odaklanınca oyunun kendi yatay klavyesi açılır (`ui-klavye.js`, tasarım gereği).

**İşlev erişimi ölçümleri (estetik değil):**

| Ölçüm | Sonuç |
|---|---|
| `overflowX` | 0 ekranda |
| <44 px hedef | Kapı'da 1: "Diyar Haritası" düğmesi 132×38 (her satırda) |
| <11 px metin | Ocak Karakter ekranında 2 adet 9 px "E" rozeti |
| `fs:0` öğeler | Simge yerine geçen gizli metinler; ölçüm yan ürünü, bulgu değil |

Ölçüm sayıları üç profilde aynıdır. Ölçüm mantıksal (ölçekli) düzende yapılır; fiziksel piksel değildir. Dokunma/metin boyu QC'si Antigravity'ye göre Astra geliştirici QC kapsamındadır; burada yalnız gözlem olarak kaydedildi, yeni bulgu açılmadı.

## Koşucu düzeltmeleri (ürün değil)

İlk 02b2 koşusundaki adım hataları koşucu kaynaklıydı. O koşunun görüntüleri `kanit/02b2_uzmanlik_dil_ilk_kosu_kosucu_hatali/` altında korunur.
- `#win [data-a="closeWin"]` önce örtülü `scrim` öğesini seçiyordu; düzeltme: `#win header button[data-a="closeWin"]`.
- 412×915'te oyun klavyesi giriş düğmesini örtüyordu; düzeltme: odak bırakıldı.

Bu sorunlar ürün kusuru olarak sayılmadı. Eski `02b` (ais) koşucusu da başarısız kaldı; kaydı `kanit/02b_ais_kosucu_hatali/` altındadır.

## Açık

- Ücretli ikinci yol değişimi.
- EN modunda metinlerin eksiksiz İngilizce olması: bu koşu yalnız `lang` değişimini ve ekran açılışını ölçtü, metin dökümü yapmadı. AI Studio TR/EN içerik maddeleri için 00 raporuna bakın.
