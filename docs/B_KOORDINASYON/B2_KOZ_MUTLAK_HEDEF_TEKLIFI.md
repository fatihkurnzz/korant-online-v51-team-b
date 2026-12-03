# B2-02 Mutlak Köz Arz Hedefi — Sayısal Ekonomik Gerekçe ve GPT/Kullanıcı Onay Teklifi

- **Tarih:** 2026-12-03
- **Dayanak:** GPT A1 koşullu onayı (A2, B ve C şimdilik uygulanmaz); hedef **test sonucuna bakılarak sonradan seçilmemiş**, doğrudan oyun kaynak kodundaki Örs yükseltme olasılıkları, `+6–+10` maliyetleri, Dünya Baskını takvimi ve 65 günlük ilerleme ekonomisinden öncül (a priori) türetilmiştir.
- **Kapı Durumu:** **ÖZGÜN KABUL KAPISI AÇIK** — Yeni mutlak arz hedefi kullanıcı/GPT tarafından sayısal olarak onaylanana kadar B2 Köz kapısı açık kalır; B2 erken kapatılmaz.
- **Zorunlu Raporlama Şartı:** Eski `%50` basamak kuralı ile karşılaştırma tüm doğrulama ve kabul raporlarında **korunmaya devam eder** (rapordan kaldırılmaz).

## 1. Korunan Ürün ve Mekanik Değişmezler

1. Eski `%50` hasar eşiğine geri dönülmez (`opts.kz === 1` akışı korunur; yalnız kayıtsız eski replay sözleşmesi `modes.js:548` kalır).
2. Sabit noktalı iç birikim (`1 Köz = 1.024.000` tam sayı birim; `p.kozp` binlik alanı UI uyumu için korunur, alt-birim kalanı `p.kozr` eski kayıtlar için `0`).
3. Rol adaleti (`D/H/A/M/C`), pozitif katılım tabanı, içbükey azalan getiri, güçlü ekipmanın gerçek savaş katkısı üzerinden avantajı ve tüm istismar korumaları (AFK, `minActs/minEff/minSc`, overheal, çift sayım, sunucu replay otoritesi) korunur.
4. **Eşya avantajı kapısı:** Sv30, Sv50 ve Sv65 Nadir `+7/+5` oranlarının **%95 güven aralıklarının tamamı `[1,15, 1,30]` içinde** olacaktır.
5. **İlerleme ekonomisi kapısı:** XP/Sv65 ilerleme günleri **`40 / 36 / 32 / 28 ± 1`** korunacaktır.
6. **Köz arzı istatistiksel kapısı:** Onaylanan mutlak arz hedefi etrafında **`±%5` bant ve `%95` güven aralığı** korunacaktır.

## 2. Örs `+6–+10` Yükseltme Ekonomisi ve Köz Tüketimi (`oyun-son/shared/items.js`)

Kaynak sabitleri: `SAFE_PLUS = 5`, `UP_CHANCE = [1, 1, 1, 0.90, 0.85, 0.60, 0.45, 0.35, 0.25, 0.15]`, `EMBER_MULT = 1.2`, `UP_STONES[5..9] = [2, 3, 5, 8, 12]`.

Tam Markov ilk-geçiş hesabı (tek eşya `+5 → +hedef`, `+6` ve üstünde Tav Közü kullanıldığında):

| Hedef | Muskasız (Közsüz Deneme) | Muskasız (+6'dan Közlü Deneme / **Köz Tüketimi**) | Muskalı (+6'dan Közlü Deneme / **Köz Tüketimi**) | Köz Başarı Artışı |
|---|---:|---:|---:|---:|
| `+5 → +6` | `1,67` | `1,67` (`0,00` Köz; `+5`'te kullanılırsa `1,39` Köz) | `1,67` (`0,00` Köz) | `%60 → %72` (`+12` yp) |
| `+5 → +7` | `5,93` | `4,94` (**`1,85` Köz**, `-0,99` deneme) | `3,52` (**`1,85` Köz**) | `%45 → %54` (`+9` yp) |
| `+5 → +8` | `16,69` | `11,84` (**`6,79` Köz**, `-4,86` deneme) | `5,90` (**`4,23` Köz**) | `%35 → %42` (`+7` yp) |
| `+5 → +9` | `52,99` | `31,27` (**`21,65` Köz**, `-21,73` deneme) | `9,23` (**`7,57` Köz**) | `%25 → %30` (`+5` yp) |
| `+5 → +10` | `265,37` | `125,34` (**`94,88` Köz**, `-140,03` deneme) | `14,79` (**`13,12` Köz**) | `%15 → %18` (`+3` yp) |

- Tek bir ana silahı `+5 → +7` yapmak **`1,85` Köz**, `+5 → +8` yapmak **`4,23–6,79` Köz**; 3 çekirdek parçayı `+5 → +7` yapmak **`5,55` Köz** tüketir.

## 3. 65 Günlük Oyuncu Gelişimi, Baskın Takvimi ve Ödüle Erişim

- **Dünya Baskını takvimi (`baskin.js`):** Cumartesi–Pazar, günde `BASKIN.tries = 3` hak, `lvl = 15` açılış. 65 günde 9 hafta sonu = **18 baskın günü = 54 toplam deneme** (Sv15 açılışı ~3.–5. gün → aktif oyuncu pratikte **48–54 deneme** yapar).
- **Diğer oyun içi Köz kaynakları (kıtlık bağlamı):** Ortak sunucu baraj ödülleri (`baskin.js`: Kademe 1 `+2`, Kademe 3 `+5`), aylık görevler (`meta.js`: `2` Köz/ay), Akın (`modes.js`: skor ≥500), Kule son kat (`pvp.js`: `1` Köz), Nöbet sandıkları (`nobet.js`: `1–3` Köz), nadir boss düşümü (`drops.js`).
- **Kişisel baskın katkısının ekonomik rolü:**
  - Çok düşük olursa (`< 0,15` Köz / 65 gün): Standart/orta oyuncu 65 günde 1 tam Köz'ün beşte birine dahi ulaşamaz (eski `%50` kuralında 256 oyuncunun 222'si — **%86,7'si** — sıfır Köz alıyordu).
  - Çok yüksek olursa (`> 1,00` Köz / 65 gün): Sv65 öncesi (28–40. günler) tam Köz birikerek erken `+6/+7` ivmesi yaratabilir ve diğer etkinlik kaynaklarını gölgeleyebilir.
  - **Sv65 öncesi erken hızlanma = `0` kuralı:** Ortalama oyuncunun 65 günlük birikimi `< 0,50` Köz olduğunda, Sv65'e ulaşılan 28–40. günlerde birikim `< 0,25` Köz kalır; dolayısıyla Sv65 öncesi fazladan tam Köz üretimi olmaz ve **`40 / 36 / 32 / 28 ± 1`** XP dengesi doğal olarak korunur.

## 4. GPT / Kullanıcı Onayına Sunulan Mutlak Arz Hedefi Seçenekleri

*(Her iki seçenek de sabit-nokta birikimi, içbükey azalan getiri ve Sv30/50/65 Nadir `+7/+5 ∈ [1,15, 1,30]` ile birebir uygulanabilir; seçim ekonomik politika kararıdır.)*

### Önerilen Hedef (H1 — Dengeli Erişim ve Örs Kıtlığı)
- **Hedef:** **`0,30` Köz / oyuncu / 65 gün** (`19,20` Köz / 64 oyunculuk tam katmanlı kohort)
- **±%5 Kabul Bandı (`%95 GA` tamamı içeride):**
  - Oyuncu başına: **`0,285 – 0,315` Köz / 65 gün**
  - 64 oyunculuk kohort başına: **`18,24 – 20,16` Köz**
- **Ekonomik gerekçe:**
  1. Tek eşya `+5 → +7` maliyetinin (`1,85` Köz) yalnızca **%16,2'sini**, `+5 → +8` maliyetinin (`6,79` Köz) **%4,4'ünü** karşılar → Örs `+6–+10` kıtlığı kesinlikle korunur.
  2. Sv65'e ulaşım günlerinde (`28–40.` gün) ortalama birikim `~0,12–0,18` Köz kalır → Sv65 öncesi tam Köz enflasyonu `0`; `40/36/32/28 ± 1` bozulmaz.
  3. Aktif oyuncu ~3–4 aylık (güçlü Nadir `+7` ile ~2–3 aylık) kişisel baskın katkısıyla **garantili 1 tam Tav Közü** (`1.000‰`) biriktirir; 8 uzmanlık ve Standart `+4` için anlamlı erişim sağlanır.
  4. 54 baskın denemesinde ortalama **`~5,56‰`/deneme** (`~5.689` sabit-nokta birim); pozitif taban + içbükey bonus ölçeği temizdir.

### Tutucu Alternatif (H2 — Eski Ortalama Arz Düzeyine Yakın Sıkı Bütçe)
- **Hedef:** **`0,15` Köz / oyuncu / 65 gün** (`9,60` Köz / 64 oyunculuk tam katmanlı kohort)
- **±%5 Kabul Bandı (`%95 GA` tamamı içeride):**
  - Oyuncu başına: **`0,1425 – 0,1575` Köz / 65 gün**
  - 64 oyunculuk kohort başına: **`9,12 – 10,08` Köz**
- **Ekonomik gerekçe:**
  1. Eski `%50` kuralının 4-blok gözlenen ortalamasına (`0,127` Köz/oyuncu; `8,13` Köz / 64 oyuncu — fakat %86,7'si sıfır alan aşırı çarpık dağılım) en yakın toplam arz düzeyini korurken ödülü tüm 8 uzmanlığa adil biçimde dağıtır.
  2. Tek eşya `+5 → +7` maliyetinin yalnızca **%8,1'ini** karşılar; en yüksek enflasyon korumasıdır.
  3. Ödünleşim: Ortalama oyuncunun yalnızca kişisel baskın katkısıyla 1 tam Köz biriktirmesi ~6–7 ay (3+ tam 65-günlük döngü) sürer.

## 5. İstatistiksel Güç ile Örneklem Büyüklüğü Belirlemesi

- Yeni katkı sisteminde 4 bağımsız blokta (her blok = 64 yörünge: 8 uzmanlık × 4 premium × 2 halk) gözlenen blok değişim katsayısı **$CV_{\text{blok}} \approx 0,021$ (~%2,1)**.
- Muhafazakâr üst sınır $CV = 0,035$ ve Student-$t$ kritik değeriyle `%95 GA` yarı genişliği ($\le 5\%$, `%90` istatistiksel güç):
  - **`B = 8` bağımsız ilerleme bloğu = `512` bağımsız oyuncu yörüngesi** (her blok 64 yörünge, ayrık ilerleme + baskın tohumları).
  - Beklenen `%95 GA` yarı genişliği: muhafazakâr `CV = 0,035` altında **`±2,93%`**, gözlenen `CV = 0,021` altında **`±1,75%`** (`±%5` bandı içinde yüksek güç).
- **Eski sistemle kıyaslama:** Aynı `512` yörüngede eski `%50` basamak kuralının toplamı, blok dağılımı ve `yeni / eski` oranı da şeffaflık için raporlanmaya devam edecektir (ancak kabul kapısı eski kuralın 18,7× oynaklığına değil, onaylanan mutlak arz hedefine bağlanır).
