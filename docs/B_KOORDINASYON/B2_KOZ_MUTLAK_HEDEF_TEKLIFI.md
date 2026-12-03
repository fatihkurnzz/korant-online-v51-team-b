# B2-02 Mutlak Köz Arz Hedefi — Düzeltilmiş Sayısal Ekonomik Gerekçe, 8×4 Erişim ve Güç Doğrulaması

- **Tarih:** 2026-12-03 (Rev. 2 — **KESİN KARAR İLE YERİNE GEÇİLDİ:** Etkin karar belgesi `docs/B_KOORDINASYON/B2_KOZ_URUN_KARARI_H1.md`)
- **Durum:** **H1 (`0,30` Köz/oyuncu/65 gün) KESİN ÜRÜN KARARI OLARAK ONAYLANDI (H2 reddedildi); B2-02 ve B2 kabulü AÇIK kalır.**
  - **Düzeltme notu:** Aşağıdaki §3'te yer alan `~28–100+ Köz` kaba tahmini **doğrulanmış oyuncu arzı değildir** (ortak baraj sıfır kalabilir, Akın ödülü haftalık sabit değildir; geliştirici hibeleri hariçtir). Kesin kabul kapıları (Kapı 1 `[0,285; 0,315]`, Kapı 2 uzmanlık `≤ 1,50` + Nadir `+7/+5` `[1,15; 1,30]` + XP `40/36/32/28 ± 1`, Kapı 3 `65/180/365` gün kaynak–harcama–bakiye defteri ve tekrarlanabilir Normal oyuncu rotası) ile Sonnet `16 blok × 64 = 1.024` yörünge bağımsız doğrulaması için `B2_KOZ_URUN_KARARI_H1.md` esastır.
- **Zorunlu Raporlama Şartı:** Eski `%50` basamak kuralı ile karşılaştırma tüm doğrulama ve kabul raporlarında **korunmaya devam eder** (rapordan kaldırılmaz).

## 1. Korunan Ürün ve Mekanik Değişmezler

1. Eski `%50` hasar eşiğine geri dönülmez (`opts.kz === 1` akışı korunur; yalnız kayıtsız eski replay sözleşmesi `modes.js:548` kalır).
2. Sabit noktalı iç birikim (`1 Köz = 1.024.000` tam sayı birim; `p.kozp` binlik alanı UI uyumu için korunur, alt-birim kalanı `p.kozr` eski kayıtlar için `0`).
3. Rol adaleti (`D/H/A/M/C`), pozitif katılım tabanı, içbükey azalan getiri, ekipmanın gerçek savaş katkısı üzerinden avantajı ve tüm istismar korumaları korunur.
4. **Eşya avantajı kapısı:** Sv30, Sv50 ve Sv65 Nadir `+7/+5` oranlarının **%95 güven aralıklarının tamamı `[1,15, 1,30]` içinde** olacaktır.
5. **İlerleme ekonomisi kapısı:** XP/Sv65 ilerleme günleri **`40 / 36 / 32 / 28 ± 1`** korunacaktır.
6. **Köz arzı istatistiksel kapısı:** Onaylanacak mutlak arz hedefi etrafında **`±%5` bant ve `%95` güven aralığı** korunacaktır.

## 2. Örs `+6–+10` Yükseltme Tüketimi (`oyun-son/shared/items.js`)

Kaynak sabitleri: `SAFE_PLUS = 5`, `UP_CHANCE = [1, 1, 1, 0.90, 0.85, 0.60, 0.45, 0.35, 0.25, 0.15]`, `EMBER_MULT = 1.2`, `UP_STONES[5..9] = [2, 3, 5, 8, 12]`.

Tam Markov ilk-geçiş hesabı (tek eşya `+5 → +hedef`, `+6` ve üstünde Tav Közü kullanıldığında):

| Hedef | Muskasız (Közsüz Deneme) | Muskasız (+6'dan Közlü Deneme / **Köz Tüketimi**) | Muskalı (+6'dan Közlü Deneme / **Köz Tüketimi**) | Köz Başarı Artışı |
|---|---:|---:|---:|---:|
| `+5 → +6` | `1,67` | `1,67` (`0,00` Köz; `+5`'te kullanılırsa `1,39` Köz) | `1,67` (`0,00` Köz) | `%60 → %72` (`+12` yp) |
| `+5 → +7` | `5,93` | `4,94` (**`1,85` Köz**, `-0,99` deneme) | `3,52` (**`1,85` Köz**) | `%45 → %54` (`+9` yp) |
| `+5 → +8` | `16,69` | `11,84` (**`6,79` Köz**, `-4,86` deneme) | `5,90` (**`4,23` Köz**) | `%35 → %42` (`+7` yp) |
| `+5 → +9` | `52,99` | `31,27` (**`21,65` Köz**, `-21,73` deneme) | `9,23` (**`7,57` Köz**) | `%25 → %30` (`+5` yp) |
| `+5 → +10` | `265,37` | `125,34` (**`94,88` Köz**, `-140,03` deneme) | `14,79` (**`13,12` Köz**) | `%15 → %18` (`+3` yp) |

**65 Günlük Çok-Parçalı Örs Tüketim Senaryoları (7 ana donanım yuvası: 1 ana silah + 1 ikincil + 5 zırh):**
- 7 parça `+5 → +7`: **`12,95` Köz**
- 1 ana silah `+5 → +8` + 6 parça `+5 → +7`: **`17,89` Köz** (Muskalı **`15,33` Köz**)
- 1 ana silah `+5 → +9` + 6 parça `+5 → +7`: **`32,75` Köz** (Muskalı **`18,67` Köz**)

## 3. Bütün Oyun İçi Köz Kaynakları ve 65 Günlük Toplam Arz (`oyun-son/shared/`)

| Kaynak | Dosya / Kural | 65 Günlük Beklenen Kişisel Arz | Not |
|---|---|---|---|
| **Dünya Baskını — Ortak Sunucu Barajı** | `baskin.js` L23–26 (`+2` Kademe 1, `+5` Kademe 3; 9 hafta sonu) | **`18 – 63` Köz** | Kademe 1 açılırsa `18`, tüm barajlar açılırsa `63` Köz (sunucu nüfus katılımına bağlı) |
| **Aylık Görevler (6/6)** | `meta.js` L49 (`MONTHLY_ALL`: `2` Köz/ay) | **`~4` Köz** | ~2 aylık döngü |
| **Akın Etkinliği** | `modes.js` L646, `rules.js` L13 (`score >= 500` → `1` Köz) | **`~2 – 8` Köz** | Etkinlik takvimi ve başarıya bağlı |
| **Kule / Derinlik Son Kat** | `pvp.js` L186 (`f === CLIMB.floors` → `1` Köz) | **`~1 – 2` Köz** | Sezonluk |
| **Nöbet Sandıkları** | `nobet.js` L32–33 (Yeşil `1`, Mavi `3` Köz) | **Değişken (`0 – 12+`)** | Katılım ve sandık başarısına bağlı |
| **Yaratık / Boss Düşümleri** | `drops.js` L53 (`e: %0,2, c: %3, b: %5` × zorluk `1×/2×/4×`, `pvp.js` L146–149) | **`~3 – 15` Köz** | Aşama/boss kesim sayısı ve zorluk kademesine bağlı |
| **Dünya Baskını — Kişisel Katkı (`katki.js`)** | `modes.js` L543–547 (`54` baskın denemesi / 65 gün) | **H1: `0,30` Köz** (H2: `0,15` Köz) | Bireysel rol katkısı + ekipman avantajı kanalı |
| **TOPLAM (Tüm Kaynaklar)** | Aktif oyuncu, 65 gün | **`~28 – 100+` Köz** | Kişisel baskın katkısı (H1=`0,30`) toplam arzın **`~%0,3 – %1,1`**'idir |

**Ekonomik sonuç:**
- Tek eşya `+5 → +7` (`1,85` Köz) ve tam set `+7/+8` (`15–33` Köz) tüketimi, tüm kaynakların toplam arzıyla dengelenir; Dünya Baskını kişisel katkısı (`H1 = 0,30` Köz/65 gün) toplam arzın yalnızca ~`%0,3–%1,1`'i olduğu için Örs enflasyonu yaratmaz.
- **Sabit kazanım hızında 1 tam Köz süresi (düzeltilmiş hesap):**
  - **H1 (`0,30` Köz / oyuncu / 65 gün):** `65 / 0,30 =` **`216,7 ≈ 217` gün** (~7,2 ay).
  - **H2 (`0,15` Köz / oyuncu / 65 gün):** `65 / 0,15 =` **`433,3 ≈ 433` gün** (~14,4 ay).
- **Önemli not:** Ortalama arzdan bireysel garanti veya "Sv65 öncesi sıfır Köz" çıkarımı yapılmaz; aşağıda 256 gerçek yörüngedeki dağılım doğrudan raporlanmıştır (ve bu dağılım yalnızca kişisel baskın katkısını kapsar; diğer kaynaklarla birlikte oyuncular Sv65 öncesi ve 65 gün içinde tam Köz elde eder).

## 4. Sekiz Uzmanlık × Dört Premium Kademesinde Gerçek Erişim Süreleri (256 Gerçek Yörünge, H1 = `0,30`)

Kaynak veri: Codex `865c529` (`koz-kok-kanit/koz-kok-ham.tar.gz`, 4 bağımsız blok × 64 yörünge = **256 gerçek yörünge**, 54.618 katmanlı baskın savaşı; mevcut ortalama `0,3376` Köz/oyuncu/65 gün → H1 ölçeği `0,8887×`).

### A. Sekiz Uzmanlık Bazında (H1 = `0,30` Köz/oyuncu/65 gün)

| Uzmanlık | 65 Gün Ort. (Köz) | Min – Medyan – Maks (Köz) | 1 Tam Köz Süresi (Ort. / En Hızlı – En Yavaş) | Sv65 Öncesi Ort. / Maks (Köz) | 65 Günde `≥1` Köz (Yalnız Kişisel Katkı) | Eski `%50` Kuralında `0` Alanlar |
|---|---:|---:|---:|---:|---:|---:|
| `sur` | `0,386` | `0,313 – 0,380 – 0,496` | **`168` g** (`131 – 208` g) | `0,144` / `0,197` | `0 / 32` | `15 / 32` (%46,9) |
| `bozan` | `0,371` | `0,327 – 0,363 – 0,456` | **`175` g** (`142 – 199` g) | `0,169` / `0,248` | `0 / 32` | `30 / 32` (%93,8) |
| `otaci` | `0,369` | `0,318 – 0,368 – 0,423` | **`176` g** (`154 – 205` g) | `0,163` / `0,205` | `0 / 32` | `26 / 32` (%81,3) |
| `agu` | `0,342` | `0,235 – 0,358 – 0,410` | **`190` g** (`158 – 277` g) | `0,164` / `0,245` | `0 / 32` | `28 / 32` (%87,5) |
| `nisanci` | `0,297` | `0,217 – 0,291 – 0,416` | **`219` g** (`156 – 299` g) | `0,125` / `0,232` | `0 / 32` | `32 / 32` (%100) |
| `boran` | `0,232` | `0,185 – 0,227 – 0,315` | **`280` g** (`206 – 351` g) | `0,100` / `0,186` | `0 / 32` | `32 / 32` (%100) |
| `yaran` | `0,207` | `0,168 – 0,193 – 0,315` | **`313` g** (`207 – 387` g) | `0,118` / `0,183` | `0 / 32` | `31 / 32` (%96,9) |
| `alaz` | `0,196` | `0,117 – 0,183 – 0,307` | **`332` g** (`212 – 554` g) | `0,097` / `0,161` | `0 / 32` | `32 / 32` (%100) |

### B. Dört Premium Kademesi Bazında (H1 = `0,30` Köz/oyuncu/65 gün)

| Premium Kademesi (Sv65 Hedef Günü) | 65 Gün Ort. (Köz) | Min – Medyan – Maks (Köz) | 1 Tam Köz Süresi (Ort. / En Hızlı – En Yavaş) | Sv65 Öncesi Ort. / Maks (Köz) | 65 Günde `≥1` Köz (Yalnız Kişisel Katkı) | Eski `%50` Kuralında `0` Alanlar |
|---|---:|---:|---:|---:|---:|---:|
| `Normal (0)` (`40.` gün) | `0,297` | `0,155 – 0,315 – 0,456` | **`219` g** (`142 – 420` g) | `0,166` / `0,248` | `0 / 64` | `54 / 64` (%84,4) |
| `Bronz (1)` (`36.` gün) | `0,307` | `0,165 – 0,321 – 0,432` | **`212` g** (`150 – 393` g) | `0,152` / `0,241` | `0 / 64` | `55 / 64` (%85,9) |
| `Altın (2)` (`32.` gün) | `0,287` | `0,117 – 0,314 – 0,417` | **`226` g** (`156 – 554` g) | `0,107` / `0,157` | `0 / 64` | `60 / 64` (%93,8) |
| `Platin (3)` (`28.` gün) | `0,309` | `0,169 – 0,343 – 0,496` | **`210` g** (`131 – 384` g) | `0,115` / `0,164` | `0 / 64` | `57 / 64` (%89,1) |
| **Toplam (`256` yörünge)** | **`0,300`** | **`0,117 – 0,496`** | **`217` g** (`131 – 554` g) | **`0,135` / `0,248`** | **`0 / 256`** | **`226 / 256` (%88,3)** |

*(Not: Bu tablo mevcut içbükey eğrinin H1=`0,30` ölçekli profilidir; Codex sabit-nokta ve Sv30/50/65 Nadir `+7/+5 ∈ [1,15, 1,30]` kalibrasyonunu tamamladığında kesin 8×4 tablosu aday katsayılarla yeniden üretilecektir. Ayrıca H2=`0,15` seçilirse süreler tam `2×` uzar: ortalama `433` gün, aralık `262–1.108` gün.)*

## 5. Sekiz Blok İçin `%90` İstatistiksel Güç Doğrulaması (Kesin Monte Carlo, $M = 100.000$)

Kabul olayı: rastgele örneklem ortalaması $\bar{X}$ ve örneklem standart sapması $S$ ($df = B - 1$) ile oluşturulan `%95` Student-$t$ güven aralığının tamamının hedef `±%5` bandında kalması:
$$\text{Güç} = \Pr\!\left(\bar{X} - t_{0,975,B-1}\frac{S}{\sqrt{B}} \ge 0,95\,\mu_0 \;\;\text{ve}\;\; \bar{X} + t_{0,975,B-1}\frac{S}{\sqrt{B}} \le 1,05\,\mu_0\right)$$

Gözlenen 4-blok yeni sistem değişim katsayısı: **$CV_{\text{gözlenen}} = 0,0206$** (`21,968 / 20,985 / 21,579 / 21,889`).

| Gerçek Blok `CV` | Kalibrasyon Sapması (`bias`) | `B=4` (`256` yör.) | `B=6` (`384` yör.) | **`B=8` (`512` yör.)** | `B=10` (`640` yör.) | `B=12` (`768` yör.) | `B=16` (`1.024` yör.) |
|---|---:|---:|---:|---:|---:|---:|---:|
| **`0,021`** (gözlenen) | `%0` | `%77,7` | `%99,0` | **`%100,0`** | `%100,0` | `%100,0` | `%100,0` |
| **`0,021`** (gözlenen) | `%1` | `%69,7` | `%95,7` | **`%99,6`** | `%100,0` | `%100,0` | `%100,0` |
| `0,025` | `%0` | `%60,2` | `%94,3` | **`%99,5`** | `%100,0` | `%100,0` | `%100,0` |
| `0,025` | `%1` | `%53,5` | `%87,3` | **`%97,0`** | `%99,4` | `%99,9` | `%100,0` |
| `0,030` | `%0` | `%41,6` | `%80,7` | **`%95,9`** | `%99,4` | `%99,9` | `%100,0` |
| `0,030` | `%1` | `%37,1` | `%71,7` | **`%89,5`** | `%96,1` | `%98,7` | `%99,9` |
| `0,035` (muhafazakâr) | `%0` | `%28,3` | `%62,6` | **`%86,5`** (`< %90`) | **`%95,8`** | `%98,9` | `%99,9` |
| `0,035` (muhafazakâr) | `%1` | `%25,6` | `%55,4` | **`%77,7`** (`< %90`) | `%89,1` | **`%94,9`** | `%98,9` |

**Doğrulama Sonucu (Düzeltme):**
- **`B = 8` blok (`512` yörünge)**, gözlenen `CV = 0,021` (`%99,6–%100,0`), `CV = 0,025` (`%97,0–%99,5`) ve sıfır sapmalı `CV = 0,030` (`%95,9`) için **`%90` gücünü açıkça sağlar**.
- Ancak muhafazakâr üst sınır `CV = 0,035` hedefleniyorsa `B = 8` yalnızca `%86,5` (`bias=%0`) / `%77,7` (`bias=%1`) verir; **`CV = 0,035` altında `≥ %90` güç için `B = 10` (`640` yörünge, `bias=%0`: `%95,8`) veya `%1` sapmaya dayanıklı `B = 12` (`768` yörünge, `%94,9`)** gerekir.
- **Öneri:** Geliştirici doğrulaması `B = 8` (`512` yörünge) ile yürütülüp gözlenen `CV` raporlanır; eğer aday eğride gözlenen `CV > 0,028` çıkarsa `B = 10` (`640`) veya `B = 12` (`768`) bloğa çıkarılır.

## 6. Kullanıcı / GPT Nihai Onayına Sunulan Aday Hedef

- **Tercih Edilen Aday (H1):** **`0,30` Köz / oyuncu / 65 gün** (`19,20` Köz / 64 oyunculuk kohort; `±%5` `%95 GA` bandı: **`0,285–0,315` Köz/oyuncu** veya **`18,24–20,16` Köz / 64 oyuncu**).
- **Alternatif (H2 — tutucu):** `0,15` Köz / oyuncu / 65 gün (`9,60` Köz / 64 oyuncu; `433` gün / 1 Köz).
- **Karar Kilidi:** Nihai sayısal hedef kullanıcı tarafından açıkça onaylanana kadar dondurulmaz; özgün kabul kapısı açık kalır; eski `%50` sistemiyle karşılaştırma rapordan kaldırılmaz.
