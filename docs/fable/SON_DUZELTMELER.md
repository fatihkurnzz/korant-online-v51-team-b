# Son düzeltmeler (2. küme) — dal `f4/t_son`, 2026-12-02

Kapsam: düzeltme turunun kalan dört küçük işi. Kanıtlar `docs/fable/kanit/son2/`. Dokunulmayanlar: `oyun-son/shared/{battle,meydan-denge,items,hero,bots,katki}.js`,
`tools/denge/`. Meydan değişmezliği: `NA=400 NL=100 node test/pve/meydan_degismez.mjs /tmp/t_once/oyun-son oyun-son` → **GEÇTİ**, 500 savaşta
fark 0 (`kanit/son2/meydan_degismez.txt`; `/tmp/t_once` = görev başı `059a635`).

Ortam: 2 çekirdek, başka işlerle paylaşımlı; ortam iş sırasında bir kez yeniden başladı (ara çıktılar /tmp'de korunmuştu, kaldığı yerden sürdü).

## 1. Avcı Seferi standart rota, Standart +4, Sv 35 ve 45

**Kök neden.** `SOLO.lowGear.well` düğümleri Sv 25/30/40/50/65'teydi. Sv 35 ve 45 kademe eşiği arasıdır (35'te kademe 3, 45'te kademe 4
eşyası), düşmanlar seviyeyle büyürken eşya kademesi sabittir. Bu seviyeler 30–40 ve 40–50 ara değerini alıyordu, yanıt da yola göre çok
farklıydı: Sur her iki seviyede %0.

**Değişiklik.** `oyun-son/shared/solo.js:145–149` (gerekçe yorumu) ve `:150` (`lowGear.well`): her yola Sv 35 ve 45 düğümü eklendi. Öbür
düğümler değişmedi.
Değerler (35 / 45): Sur 1,18 / 1,33 · Yaran 1,08 / 0,94 · Ağu 1,05 / 1,03 · Nişancı 1,2 / 1,1 · Otacı 1,42 / 1,22 · Bozan 1,12 / 1,08 ·
Alazcı 1,0 / 0,98 · Boran 0,97 / 0,93.

**Yöntem** (5. tur ile aynı, `test/pve/ayar_avci5.mjs` ve `avci5_uydur.py`). İki ayar turu yapıldı, ikisi de OFF 7850000 ve N=96:
1. Kaba eğri: F ∈ {0,5; 0,6; 0,75; 0,9; 1,05; 1,25; 1,5; 1,8; 2,2}.
2. Her (yol, Sv) için tahminin ×{0,94; 0,97; 1; 1,03; 1,06} ince ızgarası.

Ardından logit ara değer alındı ve 2 basamağa yuvarlandı. Ham veriler: `a1_egri_7850000.jsonl`, `a1_ince_7850000.jsonl`.

**Hücre hedefi.** Sv 45'te hücrenin eski ortalaması %46,4 korundu. Sv 35'te ortalama korunmadı: eski ortalama %20,6 iken
"hiçbir yol < %25" ölçütü aritmetik olarak sağlanamaz. Hedef, komşu Sv 30 düğümünün hedefi olan **%46** alındı. Yani Sv 35'te Avcı
Seferi Standart +4 ile ortalamada kolaylaştı (önce 19,5 → sonra 44,6). Bu bilinçli bir ödünleşimdir; ödül bütçesi değişmedi.

**Doğrulama** (OFF 9850000, ayar tohumundan ayrı, ayar yok; iki kökte aynı tohum; Standart +4 Sv 35/45 N=192, öbürleri N=96;
`a1_dogrulama_{once,sonra}_9850000.jsonl`):

| Sv | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | fark | ort. |
|---|---|---|---|---|---|---|---|---|---|---|
| 35 önce | 0 | 4,7 | 18,8 | 6,8 | 3,6 | 17,2 | 49 | 55,7 | **55,7** | 19,5 |
| 35 sonra | 50,5 | 40,6 | 41,1 | 38,5 | 51,6 | 37 | 50 | 47,4 | **14,6** | 44,6 |
| 45 önce | 0 | 71,9 | 38 | 27,6 | 15,1 | 84,4 | 58,3 | 69,8 | **84,4** | 45,6 |
| 45 sonra | 54,2 | 40,6 | 51,6 | 40,6 | 43,2 | 49 | 43,2 | 47,9 | **13,6** | 46,3 |

- Ölçütler karşılandı: fark ≤ 25 (14,6 / 13,6) ve en düşük yol %37.
- Komşu düğümler Sv 30/40/50 Standart +4: önce = sonra, bayt bayt aynı (fark 10,4 / 11,5 / 23,9).
- Nadir +5 / +7, Sv 30–50 (40 hücre): %92–100 → %95–100. Bozulma yok.
- Ayar tohumunda son tablo (`a1_ayar_tablo_7850000.jsonl`): Sv 35 fark 6,2, Sv 45 fark 5,2.

**Açık bulgu (değiştirilmedi).** Düğümler arası seviyeler (33/37/42/47, N=96, `a1_ara_*`) önce de sonra da yayılımlı:

| Sv | önce fark | sonra fark | sonra en uçlar |
|---|---|---|---|
| 33 | 56 | 43 | Otacı 14 |
| 37 | 41 | 82 | Sur 0, Otacı 82 |
| 42 | 48 | 51 | — |
| 47 | 93 | 81 | — |

Sur'un düğümleri artık zikzak çiziyor (0,94 / 1,18 / 0,83 / 1,33 / 0,95), çünkü yanıt her seviyede kademe ve düşman büyümesiyle değişiyor.
Doğru çözüm seviye başına düğüm ya da çarpanı seviye yerine kademe açığına (eşya seviyesi – düşman seviyesi) bağlamaktır. Bu, iki tur
sınırını ve kapsamı aşıyor; ayrı bir iş olarak öneriliyor.

**Durum:** hedef karşılandı (Sv 35/45). Ara seviyeler açık bulgu.

## 2. Ağu Sv 60–62 düşük eşya ilerlemesi (Mirage Dagger)

**Soru.** Eşya dengesi turunda fikstür hücresi değişti (Sv60 q0.2 3-25 kapısı: %37,5 → %6,3). Bu gerçek ilerlemede bir kilit mi?

**Ölçüm.** `test/pve/xp_kapi.mjs`: XP_POLICY.mjs kaynağını değiştirmeden her bölüm savaşına bir günlük satırı ekler; rastgelelik ve
kararlar aynıdır. Kurulum:
- 8 yol × kademe 0–3, `POLICY_CAP=70 SEED_OFFSET=974000001 DAYS=60 STOP_AT_65=1`.
- Önce = `009f71c` (eşya değişikliği öncesi) `shared`'i, sonra = bu dal.
- Özet `kanit/son2/a2_kapi_ozet.txt`; ham günlükler `a2_kapi_{once,sonra}_974000001.jsonl.gz`.

**Bulgular**
- Olağan ilerlemede Ağu 3-25 kapısını **Sv 46–53'te** geçiyor (kademe 0–3: Sv 46 / 47 / 47 / 53; kuşanılan silah `w:bow:4`, `w:dagger:4`,
  `w:xbow:4:1`; Eşya Seviyesi 66–71). Sv 60–62'de bu kapıya hiç gelmiyor. Mirage Dagger (`w:dagger:6`) bu kapıdan sonra kuşanılıyor.
  Bu yüzden değişiklik ilerlemeye girmiyor.
- Aynı kapıda ön cephe başarısı (4 zafer / deneme):

  | Yol | Ağu | Sur | Bozan | Otacı | Yaran | Nişancı | Boran | Alazcı |
  |---|---|---|---|---|---|---|---|---|
  | Zafer / deneme | 4/19 | 4/65 | 4/33 | 4/31 | 4/16 | 4/13 | 4/8 | 4/7 |
  | Oran | %21 | %6 | %12 | %13 | %25 | %31 | %50 | %57 |

  Diğer yolların alt çeyreği ≈ %12,5; Ağu bunun üstünde, ortalarda.
- Komşu kapılarda (3-23, 3-24, 4-1, 4-2) Ağu öbür yollarla aynı düzeyde.
- Sv 60–62 savaşlarında Ağu %100 kazanıyor (1 336 savaş).
- Önce ve sonra kapı tablosu birebir aynı.
- **65. seviye günü** (Ağu, kademe 0/1/2/3): önce 40/38/33/30 → sonra 40/38/33/30, fark 0. Diğer 7 yolun 28 hücresi de aynı
  (`a2_xp65_{once,sonra}.txt`).

**Sonuç: ilerleme kilidi değil**, değişiklik yapılmadı. Fikstür hücresi (botPlayer q0.2, Sv 60, tüm kuşam ortalamanın altında) gerçek
ilerlemede oluşmayan yapay bir kuşamdır.

**Durum:** kanıtlandı, değişiklik yok.

## 3. Avcı Seferi ön ekranı düzen kusuru

**Kök neden.** `css/p23-savas.css:72`, "ek satırlı (boss) VS sığsın" kuralı. `.vs2` kart alanının ızgara satırı 150 px'e sabitlenmiş, ama
kutusu daraltılabilir bırakılmış (`flex:0 1 150px; min-height:0`). Av rotası kutusu (3 satır × 2 düğme + açıklama) sayfaya sığmayınca
`.vs2` kutusu küçülüyor, 150 px'lik kartlar ise kutudan taşıp sonraki öğenin, yani yarı saydam (`#0000005a`) rota kutusunun altında
kalıyordu. 880×406'da rota kutusu y=106'dan başlıyordu, kartlar 90–235 arasındaydı; "Karakter" düğmesi ve kahraman çizimi örtülüydü.
Dilden bağımsız bir kusur.

**Değişiklik**
- `oyun-son/js/ui-battle.js:207`: rota kutusuna `avci-rota` sınıfı eklendi; metin aynı.
- `oyun-son/css/p33-kabul.css:325–345`:
  - Avcı ekranında kart alanı küçülmez (150 px; kısa ekranlarda 120 px).
  - Rota kutusu donuk zeminli sıkı ızgara oldu (etiket + iki iz düğmesi, düğme en az 32 px yükseklikte, uzun ad iki satıra sarılır).
  - Sayfa dikey kayar; Oto/Başla şeridi altta yapışık kalır, sayfanın alt dolgusu 0.

**Doğrulama.** `test/tarayici/avci_on_ekran.js`, Playwright. İki halk × TR/EN × {667×375, 880×406, 390×844 dokunmatik (oyun döndürülmüş)},
toplam 12 çekim (`kanit/son2/avci_on_ekran/sonra/`; önce: `.../once/`, sancak TR 3 boyut). Ölçülen:
- Kart alanı ile rota kutusu kesişmesi: 12/12 çekimde **0**. Önce 880 ve 390'da kahraman çizimi, "Karakter" ve VS arması rota kutusunun
  altındaydı.
- Konsol hatası 0.

Çekimlerin hepsine kendim baktım. Aracın "örtülü" listesinde yalnız şu kalıyor: yapışık şeridin altına kaymış rota düğmeleri. Bunlar
kaydırılınca görünüyor; beklenen davranış.

**Kalan küçük kusur (önceden vardı, bu işin dışında).** 667×375'te orta sütunun kural kutusu (124 px) dar sütundan (112 px) taşıyor ve
kenarları kartların altında kalıyor ("…o dalga"). Bütün VS ekranlarında aynı, rota kutusuyla ilgisi yok. Ayrıca 880×406'da 120 px'lik
kart alanında kahraman çizimi küçük görünüyor. İkinci ayar turundaki görsel inceltme bunu belirgin değiştirmedi; kabul edildi.

**Durum:** düzeltildi.

## 4. Çanta ilk açılışı (eşya simgeleri)

**Kök neden.** Eşya simgeleri iki base64 modüldeydi:
- `js/esya2.js`: 702 boyalı simge, 4,6 MB modül, aktarılan 3,43 MB.
- `js/esya-png-veri.js`: 96 eski simge, 0,50 MB.

İlk simge isteğinde ikisi de bütünüyle iniyordu. Çanta ilk açılışında 3,45 MB aktarılıyordu (yavaş 4G'de ≥ 17 sn).

**Değişiklik.** 2. turun ikili paket mekanizması kullanıldı (baytlar AYNEN, yeniden kodlama yok):
- `tools/paket/paketle.mjs:181–190`, iki yeni `IKILI` girdisi:
  - **ESYA2** (`img/ik/esya2-<grup>.bin`):
    - silah kademe başına `w0`–`w7`;
    - takı kademe başına `j0`–`j7`;
    - zırh sınıf × kademe çifti `a-<sınıf>-0…3` (16);
    - eşsizler 8 karma grubu `u0`–`u7`;
    - başlangıç silahları `s`.
  - **ESYA** (`img/ik/esya-misc.bin`: iksir/taş/örs tozu/sandık; `esya-yedek.bin`: eski eşya simgeleri, bugün hiçbir tabanın
    kullanmadığı yedek; 702 tabanın hepsinin esya2 kimliği var).
  - Dizin `js/ikili-dizin.js` içinde (`ESYA2`, `ESYA`: anahtar → [grup, ofset, uzunluk]). Kaynak modüller depoda kalır, yayına girmez.
- `oyun-son/js/esya-png.js:4–43`: `ikiliSimgeler(T)` okuyucusu. Bir simge istenince yalnız onun grubu `fetch` edilir, Blob dilimi →
  `blob:` adresi; aynı anda inen gruplar tek `dd-esya2` olayı verir. `esyaUrl`, `esyaYukle` ve `ESYA_ADLARI` arayüzü aynı.
- `oyun-son/js/item-icons.js:7, 353–379`:
  - `newPngKey`/`newPngUrl` artık dizinden çalışıyor.
  - Boyalı simgesi olan eşya, grubu inene dek yalnız SVG glifi çizer. Önceden bu sırada eski paketi ve 3B görseli de indiriyordu.
  - `loadNewPng` uyumluluk için duruyor; yeni `itemIconOnYukle` eklendi.
- Dosya sayısı: yayın **445 → 486** (≤ 495; 9 boş yer). Yapıt derlemesi: `node tools/yapit/uret.mjs && node tools/yapit/partiler.mjs`
  → **499 / 511**.
- `test/statik/esya_ikili.mjs` (`calistir.sh`'a eklendi): 798 simgenin her biri paket diliminde kaynak base64 ile **bayt bayt aynı**.

**Ölçüm.** `tools/perf/akis_olc.js` koşulları: yavaş 4G (200 000 B/sn, 150 ms), 4× CPU, 667×375, sıkıştırmalı `sunucu.mjs`
(`DD_YEREL=1`, metin dosyaları önceden ısıtıldı), soğuk, 3 tekrar, `EKRANLAR=bag`, `SICAK=0`. "Önce" = görev başı `059a635` kopyası.

Araç değişikliği: `akis_olc.js:25–27`. `img/ik/esya*` fetch istekleri de "çizim" sayılır. Böylece çanta yalnız simge verisi gerçekten
geldiğinde "hazır" olur; önce aynı veri Script türündeydi ve zaten sayılıyordu. Ayrıca çantadaki boyalı simge / glif sayısı kaydedilir.
Kanıt: `kanit/son2/a4_perf_{once,sonra}.{json,txt}`. Yük ortalaması önce 4,1–6,8, sonra 5,8–6,6.

| Soğuk, medyan (tekiller), sn | Önce | Sonra |
|---|---|---|
| İlk etkileşimli ekran | 4,98 (5,09 · 4,84 · 4,98) | 4,96 (5,44 · 4,96 · 4,91) |
| Karakter seçimi | 18,7 (18,7 · 17,5 · 20,1) | 18,1 (18,5 · 17,9 · 18,1) |
| Başkent | 12,3 (12,3 · 13,0 · 11,8) | 12,8 (12,4 · 13,0 · 12,8) |
| İlk savaş: VS | 18,4 | 18,7 |
| İlk savaş: başlat | 7,6 | **1,8** |
| İlk savaş toplam | 26,1 | **20,5** |
| **Çanta ilk açılış** | **20,9** (21,3 · 20,9 · 20,5) | **1,9** (1,79 · 1,90 · 1,95) |
| Çanta 2. açılış | 0,81 | 0,74 |

- Çanta ilk açılışında aktarılan bayt **3,45 MB → 0,17 MB**: `esya-misc` 36 KB + `esya2-a-warrior-0` 56 KB + `esya2-w0` 100 KB.
- Önce ve sonra çantada aynı görüntü: 3 boyalı simge + 13 glif (ölçüm bağlamı Sv 30, `dev.level`; 2. turla aynı hazırlık).
- Savaş başlatma da kısaldı: savaş HUD'u iksir simgesi için eskiden 0,5 MB'lık `esya-png-veri.js`'i indiriyordu, şimdi 36 KB `misc`.
- Diğer adımlar gerilemedi; farklar tekil koşular arasındaki oynamanın içinde.
- Not: 2. turun belgelediği ilk ekran 4,9 sn ve çanta 23,5 sn idi. Bu ölçümde yük daha düşük (4–7; 2. turda 15–30).

**Fiziksel sınır.** Dolu kuşamlı bir çanta (ör. 5 farklı kademe/sınıf grubu + takılar) en çok ~6–8 grup ister: ≈ 0,5–0,8 MB →
≈ 3–4 sn aktarım + gidiş-dönüş. Bu da ≤ 5 sn hedefinin içinde. Tek simgelik dosyalar 702 dosya ekleyip sınırı aşacağı için seçilmedi.

**Durum:** hedef karşılandı (çanta ilk açılış 1,9 sn ≤ 5 sn; diğer adımlar gerilemedi).

## Testler (son hâl)

| Test | Sonuç |
|---|---|
| `NODE_PATH=… node tools/paket/paketle.mjs` + `node test/statik/paket_taze.mjs` | GEÇTİ |
| `node test/statik/dosya_siniri.mjs` | GEÇTİ, 486/511 |
| `node test/uyum/replay_kayit.mjs` | **1024/1024**, hata 0 (`kanit/son2/replay_kayit.txt`) |
| `node test/dil/en_kaynak.mjs` | GEÇTİ (çevrilmemiş 0) |
| `meydan_degismez.mjs` (NA=400 NL=100) | GEÇTİ, 500 savaş fark 0 |
| `node tools/yapit/uret.mjs && node tools/yapit/partiler.mjs` | çalışıyor, 499 dosya ≤ 511 |
| `bash test/calistir.sh` (tarayıcısız) | aşağıda |
| tarayıcı duman turu (iki halk) | aşağıda |
