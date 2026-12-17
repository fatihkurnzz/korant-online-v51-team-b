# B4 · Soğuk başkent 139,3 sn ölçümünün ayrıştırması (V3 Fable görevi 2)

Kaynak ölçüm: `docs/fable/kanit/v7/b4_acilis.json` (ürün `9da9708d`; kayıt `93d5c7f2`). Koşul: 667×375, CDP 4× CPU, 1,6 Mbit iniş / 750 kbit
çıkış / 150 ms, sıkıştırmalı yerel sunucu, kalıcı profil, servis çalışanı engelli, başsız Chromium (GPU yok). Üç soğuk koşu aynı sırayı verir.

## 1. Ölçüm geçerli mi?
- **Başkent anı geçerli.** Altı koşunun hepsinde `baskente_varildi: true`, `hub2d: sancak`, bina etiketleri okunuyor.
- **Ölçülen yol geri dönen oyuncudur.** Karakter hazırlık adımında önceden oluşturulmuştu; karakter oluşturma ve öğretici ölçülen yolda
  **yoktu**. Dolayısıyla 139 sn içinde bu iki ekranın payı 0'dır.
- **`karakter_ms` (8,4 sn) geçersizdi.** Koşul `#tkenter, #hud` idi; `#hud` `index.html` içinde sabit olduğundan hemen sağlanıyordu.
  `4853d7b8` ile düzeltildi (görünür `#tkenter`, oluşturulmuş karakter ya da `hub2d`); `YENI=1` gerçek yeni oyuncu yolunu ölçer. Eski sayı kullanılmaz.

## 2. Süre nereye gidiyor? (soğuk, medyan koşu)
| Pencere (sn) | Olan | Tür |
|---|---|---|
| 0–5,2 | Belge + CSS, ilk boyama | ağ |
| 5,2–8,2 | İlk etkileşimli ekran (8,2 sn) | ağ + işleme |
| 5,2–97,6 | `img/r4/astra.bin` (9,66 MB) + `kit.bin` (7,58 MB); oyun modülü bu ikisini bekler | **ağ (≈ %66)** |
| 98–104 | `pk-oyun` (0,85 MB) | ağ |
| 105–114,5 | `simge` + `kahraman` paketleri | ağ |
| 114,7–137,2 | Başkent kümesi (`vahran`, p35 kutuları, ortam sesi, `p26-orman` …) | ağ |
| 137,2–139,3 | Çizim + otomasyon beklemesi | en çok ≈ 2 sn |

Başkente dek 25,07 MB / 112 istek iner; tanımlı ağda (200 kB/sn) kuramsal alt sınır ≈ 125 sn. Yani 139 sn'nin ≈ %90'ı ağ aktarımıdır;
otomasyon beklemesi ve işleme toplam ≈ 2–5 sn. **Ölçüm hatası değil, gerçek ilk indirme yüküdür.**

## 3. Hedefle karşılaştırma
| Ölçü | Soğuk | Sıcak | Geçerli hedef |
|---|---|---|---|
| İlk etkileşimli ekran (FAZ_KAPILARI/PERFORMANS.md B4 tanımı) | 8,2 sn | 3,7 sn | < 10 sn (ideal < 6) — **tutuyor** (soğuk idealin üstünde) |
| Başkent (oyuna varış) | 139,3 sn | 5,8 sn | V7 30/10 sn sınırı bu kilometre taşına uygulanırsa soğuk **aşıyor** |

## 4. Azaltılabilir pay (alt sınır sondası)
`tools/perf/r4_anahtar_sonda.js` iki halkta açılıştan başkente dek DOM'da çizilen REV04 anahtarlarını sayar (`anahtar_*.json`, `anahtar_boy.txt`):
astra 267 anahtarın 10'u (1,03 / 9,66 MB), kit 213 anahtarın 22'si (1,41 / 7,58 MB). Bu **alt sınırdır** (tuval çizimleri, tıklama kıvılcımı,
sonra açılan pencereler görülmez). İki kutu ilk kullanım ekranına göre bölünürse soğuk başkent kabaca 125 → 45–60 sn bandına inebilir (ölçülmedi, tahmin).

## 5. Karar
Bu adayda bölme **yapılmadı**; D6 açık maddedir. Gerekçe: (a) V7 §6.5 "hedef tutuyorsa genel optimizasyon turu açma" ve B4'ün depodaki
tanımı ilk ekranı ölçer; (b) `r4Url` eşzamanlı çağıranları denetlenmedi, tembel yüklemede boş görsel riski var; (c) yeniden paketleme Yapıt
üreticisini/doğrulayıcısını ve bütün son kontrolleri etkiler. Oyuncu etkisi: yavaş bağlantıda **yalnız ilk açılışta** oyuna giriş ≈ 2 dk 20 sn,
sonraki açılışlar ≈ 6 sn. Özel Yapıt'ta platformun büyük dosyaları önbelleğe alıp almadığı ölçülemedi.

Son aday SHA'sında tek başına yeniden ölçüm (geri dönen oyuncu + `YENI=1`) `b4_acilis_son*.json` olarak eklenir.
