# XP süresi ve ekonomi doğrulaması (xp3) — dal `f3/d_xp`, 2026-12-01

Kapsam: (A) 65. seviyeye ulaşma süresinin hedefe ayarlanması (XP eğrisi R20 → R21) ve kayıt göçü; (B) ekonomi doğrulaması
(akçe, Yakut, taş, Örs, premium, istismar taraması, gerçek HTTP testleri); (C) Köz katkı sisteminin gerçek eşya dağılımıyla
karşılaştırılması ve yeniden ayarı. `battle.js`, `meydan-denge.js`, `bots.js`, `items.js`, `hero.js`, `tools/denge` değişmedi.
Premium bonus oranları (XP %0/10/27/47, akçe %0/10/20/30, maden %0/5/10/15, düşme %0/5/10/20), Bronz 500 Yakut, seviye
sınırı 65, +5 Örs koruması ve tek kademe düşüş değişmedi. Bütün sayılar yerel benzetimdir; canlı oyuncu verisi değildir.

## A. 65. seviye süresi

### A1. Hedefin tanımı ve referans politika (kaynaklardan)

| Kaynak | Söylediği |
|---|---|
| `korant_src/TUM/GIRDILER/fable_teslim/00_V50_FABLE_NIHAI_HEDEFLER.md` §2 K-07 | "yoğun aktif 65. seviye referans hedefleri **40/36/32/28 gün**" |
| aynı belge §5 | "65 tavan … **70/100 günlük kapasite** … premium XP %0/10/27/47 … Bronz 500 Yakut" |
| `KORANT_V51_B1_XP_EKONOMI_HAM_KAYITLAR_VE_ADAY.zip` → `00_RAPOR_VE_ENTEGRASYON_TALIMATI.md` | Korunan sabitler: "**100 farm üst sınırı, 70 farm referans davranışı**"; tablo başlığı "70 Farm Referans & 100 Farm Üst Sınır"; doğrulama komutu `XP_POLICY.mjs … POLICY_CAP=70` |
| `KORANT_V51_FABLE_BIRLESIK_MEKANIK_NIHAI_TESLIM_TUR46.zip` → `NEON_TESLIM/00_TESLIM.md` | "70 ve 100 kapasiteyi aynı güne zorlamak için hiçbir XP/premium/limit katsayısı değiştirilmedi"; "70 kapasitedeki 32 mevcut defter aynen korunur" |
| `shared/content.js` R16/R20 notları | "R13 70 entries / 80% wins / two full chests"; "R20: mixed 70-entry / 80% conditional calibration" |
| `KORANT_V51_A02_GPT_ICERIK_VE_XP_KONTROL.zip` → `00_A02_DEVIR.md` | XP pilotu "dört oturum/gün … Hedef 40/36/32/28. K07 kabul açık" |
| `test/pve/XP_POLICY.mjs` (TUR46, değiştirilmedi) kapsam metni | 4 oturum/gün (6 saat arayla), enerji ya da günlük sınır bitene kadar; sınır aşaması önce, sonra son 12 sonuca göre beklenen XP/enerji en yüksek tekrar; günde bir Avcı Seferi; silah +5 hedefi; sandık; dönem görevleri; Bronz ilk uygun oturumda Yakut'la; NPC eşyası, dünya görevi, PvP, pazar, gerçek ödeme yok |

**Sonuç:** hedefin tanımı, `XP_POLICY.mjs` ile **POLICY_CAP = 70** (günde en çok 70 bölge girişi; 4 oturum) "yoğun aktif oyuncu"
politikasıdır; 100 giriş üst sınır/duyarlılık senaryosudur. Kaynaklardaki "%80 zafer" bir ayar notudur (R13–R20); politika
zaferi dayatmaz, gerçek savaş sonucunu kullanır (ölçülen tekrar zafer oranı ~%99). Bu tanım sonuca bakılmadan seçildi.
Kademe = premium kademesi (0 Normal, 1 Bronz: Yakut'la, 2 Gümüş / 3 Platin: benzetimde yerel `applyPurchase`, gerçek ödeme yok).

### A2. Eğri değişikliği (R20 → R21)

`content.js`: `XP_CURVE_R21[L] = round(XP_CURVE_R20[L] × (1 + 0,04 × (L − 20) / 44))`, yalnız **Sv 21–64**; Sv 1–20 ve 65 aynen.
Kaynak başına XP (aşama, tekrar, Avcı, sandık, Destan, Mini Dizi) değişmedi; premium oranları değişmedi.
1 → 65 toplam XP: 7.179.714 → 7.391.077 (**+%2,94**). Sv 1–20 toplamı 33.460 (aynı).

| Sv | R20 gereken | R21 gereken | fark |
|---|---|---|---|
| 1 | 58 | 58 | 0 |
| 10 | 1.300 | 1.300 | 0 |
| 20 | 4.200 | 4.200 | 0 |
| 21 | 5.365 | 5.370 | +%0,09 |
| 25 | 12.584 | 12.641 | +%0,45 |
| 30 | 29.946 | 30.218 | +%0,91 |
| 35 | 61.613 | 62.453 | +%1,36 |
| 40 | 114.577 | 116.660 | +%1,82 |
| 45 | 162.498 | 166.191 | +%2,27 |
| 50 | 222.153 | 228.212 | +%2,73 |
| 55 | 294.814 | 304.194 | +%3,18 |
| 60 | 362.739 | 375.930 | +%3,64 |
| 64 | 423.733 | 440.682 | +%4,00 |
| 65 (tavan çubuğu) | 37.050 | 37.050 | 0 |

Neden rampa: bölge ve özellik açılış günlerini en az kaydırır (fark Sv 40'a kadar ≤ %1,8), ek süre XP'nin zaten yoğunlaştığı geç
seviyelere gelir. Tek ölçekli (Sv 21–64 × k) seçenek de denendi (kestirimde aynı uzlaşmayı verir, orta seviyeleri daha çok kaydırır).

**Ayar süreci (ayar tohumları 967000001 ve 967500001; doğrulama tohumları hiç kullanılmadı).** Önce R20 ölçümünün
(kanit/xp2.tar.gz) günlük birikimli XP eğrilerinden aday eğriler için gün kestirimi (`/tmp` betiği; seviye geri beslemesi yok), sonra
gerçek koşu. Aday a = 0,05 (Sv 64'te +%5) 967000001'de 39,9 / 37,0 / 31,4 / 27,9; aynı veriden a = 0,04 kestirimi 39,5 / 36,9 /
31,4 / 27,9 (en büyük sapma 1,0 → 0,88). Seçilen a = 0,04, ikinci ayar tohumunda ölçüldü:

| ayar 967000001, aday a = 0,05 | kademe | n | medyan | ortalama | P10 | P90 | en az–en çok | hedef | sapma (ort.) |
|---|---|---|---|---|---|---|---|---|---|
| | Normal | 8 | 40 | 39,88 | 38 | 41,3 | 38–42 | 40 | -0,12 |
| | Bronz | 8 | 37 | 37 | 35,7 | 38,3 | 35–39 | 36 | 1 |
| | Gümüş | 8 | 32 | 31,38 | 30 | 32 | 30–32 | 32 | -0,62 |
| | Platin | 8 | 28 | 27,88 | 27 | 29 | 27–29 | 28 | -0,12 |

| ayar 967500001, seçilen a = 0,04 | kademe | n | medyan | ortalama | P10 | P90 | en az–en çok | hedef | sapma (ort.) |
|---|---|---|---|---|---|---|---|---|---|
| | Normal | 8 | 39,5 | 39,12 | 37,7 | 40,3 | 37–41 | 40 | -0,88 |
| | Bronz | 8 | 37 | 36,62 | 35 | 38,3 | 35–39 | 36 | 0,62 |
| | Gümüş | 8 | 31,5 | 31,62 | 30,7 | 32,6 | 30–34 | 32 | -0,38 |
| | Platin | 8 | 27 | 27,25 | 26 | 28,6 | 26–30 | 28 | -0,75 |

### A2b. Sonraki değişiklik (R21 → R22, 10.12.2026)

Çevrimdışı Sandık kaldırılınca (B03) dört kademe Sv65 süresi bandın dışına çıktı (sandıksız A/B: 42,55 / 38,88 / 33,62 / 29,43 gün).
Sonuçtan önce yazılmış merdivenle (`docs/B_KOORDINASYON/kanit_fable/v51k/b2/xp_r22/ON_KAYIT.md`) `XP_CURVE_R22[L] = round(XP_CURVE_R21[L] × 0,95)`,
yalnız **Sv 21–64** seçildi (Sv 1–20 ve 65 aynen; etiket `p35-r22`; göç `p35-r21` → `p35-r22` aynı oransal kuralla). Küçük küme (64 yörünge/kol)
ve tam H1 16×64 sonuçları `xp_r22/kucuk/SONUC.md` ve `xp_r22/tam/SONUC.md` dosyalarındadır.

**R22 tam H1'de KALDI** (kademe 1 = 37,09 gün; küçük küme yalnız blok 0 olduğundan 0,6–0,9 gün iyimserdi). Sonuçtan önce yazılan ikinci adım
(`xp_r22/ON_KAYIT_2.md`) **R23** = `round(XP_CURVE_R21[L] × 0,93)`, Sv 21–64 seçti (etiket `p35-r23`; göç `p35-r22`/`p35-r21`/… → `p35-r23`).
R23 tam H1 16×64 (`xp_r23/SONUC.md`): **39,63 / 36,42 / 31,64 / 27,77 gün**, 256/256 Sv65, Kapı 1 GA [0,2961; 0,3014] — hepsi GEÇTİ;
K1/K2 ve ekonomi defteri (gate3) GEÇTİ. Keşif deneyim payı R23 ile k4x4 kademe 2'de bandın 0,36 gün dışına çıktığı için ön kayıtlı alt sınır
0,02'ye indirildi (`xp_r23/ON_KAYIT_3.md`). Aşağıdaki A2–A8 bölümleri R21 dönemine aittir (tarihsel).

### A3. Kademe aralıkları tek ölçekle neden tutmuyor (Bronz)

Ölçülen oranlar (doğrulama): Bronz/Normal 0,935, Gümüş/Normal 0,798, Platin/Normal 0,705; hedef 0,90 / 0,80 / 0,70.
Gümüş ve Platin hedef oranında; Bronz yaklaşık 1,4 gün "yavaş". Kök neden, kademeye bağlı enerji/sınır **değil** (enerji
120/205 714 ms, günlük 100 savaş sınırı ve politikanın 70 girişi her kademede aynı; premium'un `idleHours`, bilet ve ilan yuvası
XP'ye dokunmaz):
1. **Bronz geç başlar.** Bronz yalnız Yakut'la alınır; politika 500 Yakut'a ilk ulaştığı oturumda alır: ortalama **9,1. gün**
   (65 günlük koşularda 8–12; o gün oyuncu ~Sv 43–45). İlk ~9 günün XP'si bonussuz kazanılır. Gümüş/Platin 1. günden etkindir.
2. **Bonus seyreltilir.** Premium XP oranı aşama ve Avcı XP'sine uygulanır, çevrimdışı sandık XP'sine uygulanmaz
   (`sandik.js`); sandık toplam XP'nin %4,6–6,6'sı (§B2). Etkin oran Bronz ~%9,4, Gümüş ~%25,6, Platin ~%44,8.
3. **Üst sınır hesabı:** Bronz 1. günden etkin olsa bile (yalnız XP bonusuyla) Bronz/Normal ≈ 1/1,094 = 0,914; Normal 40 gün iken
   Bronz ≈ 36,6 gün (Bronz'un %5 düşme bonusunun etkisi küçüktür).
   Yani 40 ile 36 arasındaki 4 günlük fark, değişmez kurallar (%10 bonus, Yakut'la alım) altında **erişilemez**; eğriyle
   (hangi biçimde olursa olsun) kapatılamaz: Gümüş/Platin bütün süre boyunca etkin olduğundan eğri biçimi onların oranını
   değiştirmez, Bronz'a ise ek süre Sv 44 sonrasına yığılsa bile en çok ~0,2 gün kazandırır (kestirim).

Uzlaşma: Normal'i 40'ın biraz altında tutup Bronz'u 36'nın biraz üstünde bırakan tek parametre (a) seçildi; doğrulamada
dört kademenin ortalama sapması −0,80 / +0,65 / −0,70 / −0,35 gün (hepsi ±1 içinde; ±1 ince ayar hedefidir, kabul ölçütü değildir).
Premium avantajına (oran, fiyat, Bronz alım koşulu, Yakut gelirleri) dokunulmadı.

> **Not (09.12.2026):** Bu bölüm 01.12 ölçümünün tarihsel kaydıdır. 09.12.2026 kullanıcı kararıyla (Bronz hedefi 36±1 gün; seviye atlama
> +120 enerji kararından sonra ölçüm 37,31'e çıkmıştı) Bronz XP oranı %10 → **%13** yapıldı (`shared/content.js` `PREMIUM[1].xp = 0.13`).
> Buradaki sayılar değiştirilmedi; güncel ölçüm ve gerekçe: `docs/B_KOORDINASYON/kanit_fable/v51k/b2/xp_bronz/SONUC.md`.

### A4. Doğrulama (bağımsız tohumlar 968000001, 969000001, 970000001, 971000001, 972000001; 8 uzmanlık × 4 kademe × 5 = 160 koşu)

Komut (her iş bir dosya, `nice -n 10`, en çok 2 paralel, devam ettirilebilir): `bash test/pve/xp3_kos.sh oyun-son <çıktı> <işler>`
(iş satırı `yol kademe 70 tohum`; `PATHS=<yol> TIERS=<k> POLICY_CAP=70 SEED_OFFSET=<s> DAYS=70 STOP_AT_65=1`).
Özet: `python3 test/pve/xp3_ozet.py '<çıktı>/*.json'`. "Gün" = 65'e ulaşılan günün sonu (tam sayı).

| önce: R20 (xp2; 961/962/963000001) | kademe | n | medyan | ortalama | P10 | P90 | en az–en çok | hedef | sapma (ort.) |
|---|---|---|---|---|---|---|---|---|---|
| | Normal | 24 | 38 | 38,12 | 36,3 | 40 | 36–41 | 40 | -1,88 |
| | Bronz | 24 | 36 | 35,75 | 34 | 37,7 | 34–38 | 36 | -0,25 |
| | Gümüş | 24 | 30 | 30,29 | 29 | 31,7 | 29–33 | 32 | -1,71 |
| | Platin | 24 | 27 | 26,96 | 26 | 28 | 26–29 | 28 | -1,04 |

| sonra: R21 doğrulama (968…972000001) | kademe | n | medyan | ortalama | P10 | P90 | en az–en çok | hedef | sapma (ort.) |
|---|---|---|---|---|---|---|---|---|---|
| | Normal | 40 | 39 | 39,2 | 38 | 41 | 37–41 | 40 | -0,8 |
| | Bronz | 40 | 37 | 36,65 | 35 | 38 | 34–39 | 36 | 0,65 |
| | Gümüş | 40 | 31 | 31,3 | 30 | 33 | 30–35 | 32 | -0,7 |
| | Platin | 40 | 27 | 27,65 | 27 | 29 | 26–30 | 28 | -0,35 |

Uzmanlık başına ortalama (doğrulama, 5 tohum):

| yol | Normal | Bronz | Gümüş | Platin | Bölge 4 giriş günü (Normal) |
|---|---|---|---|---|---|
| agu | 39,4 | 37,2 | 32,8 | 29,2 | 13 |
| alaz | 39,4 | 36,2 | 30,6 | 27,2 | 10 |
| boran | 38,2 | 35 | 30,4 | 27 | 10,6 |
| bozan | 40 | 37,8 | 31,8 | 28 | 20,4 |
| nisanci | 38,4 | 36,4 | 30,4 | 27 | 10,6 |
| otaci | 40,8 | 37,8 | 32,4 | 28,2 | 19,2 |
| sur | 39,6 | 37,2 | 31,4 | 27,6 | 16,2 |
| yaran | 37,8 | 35,6 | 30,6 | 27 | 11,4 |

Önce (R20, xp2) uzmanlık ortalamaları, karşılaştırma için:

| yol | Normal | Bronz | Gümüş | Platin | Bölge 4 giriş günü (Normal) |
|---|---|---|---|---|---|
| agu | 39,67 | 37 | 32 | 28,33 | 16,7 |
| alaz | 38,67 | 36 | 29,33 | 26,67 | 9,7 |
| boran | 36,33 | 34 | 29 | 26 | 9 |
| bozan | 38,67 | 36,67 | 31 | 27,67 | 19 |
| nisanci | 37 | 34,67 | 29,67 | 26,33 | 10 |
| otaci | 40,33 | 37,33 | 31,33 | 27,33 | 17,3 |
| sur | 37,67 | 35,67 | 30,67 | 27 | 11,3 |
| yaran | 36,67 | 34,67 | 29,33 | 26,33 | 11,7 |

**Hızlı kopya ve eşdeğerlik.** Ortam 2 çekirdeği başka işlerle paylaştığı için doğrulama `test/pve/XP_POLICY_HIZLI.mjs` ile
koşuldu: `XP_POLICY.mjs`'nin birebir kopyası, tek fark savaş başına yalnız denetim amaçlı ikinci `replay` çağrısının olmaması
(sunucunun `battle.finish`'i aynı tekrarı zaten yapar ve uyuşmazlıkta reddeder). Eşdeğerlik doğrulama tohumunda özgün `XP_POLICY.mjs` ile yeniden koşularak gösterildi: 4 koşu (sur Normal, agu Bronz, otacı Gümüş, boran Platin; 968000001) JSON çıktısı `checks` sayısı dışında **bayt bayt aynı** (`kanit/xp3/esdegerlik.txt`). Ayar koşuları da aynı hızlı kopyayla yapıldı.

### A5. Duyarlılık (POLICY_CAP 50 ve 100)

| POLICY_CAP=50 (968000001 + 969000001) | kademe | n | medyan | ortalama | P10 | P90 | en az–en çok | hedef | sapma (ort.) |
|---|---|---|---|---|---|---|---|---|---|
| | Normal | 16 | 52,5 | 52,44 | 50,5 | 54,5 | 50–56 | 40 | 12,44 |
| | Bronz | 16 | 48 | 48,69 | 46,5 | 52 | 46–53 | 36 | 12,69 |
| | Gümüş | 16 | 41,5 | 41,94 | 40 | 43,5 | 40–45 | 32 | 9,94 |
| | Platin | 16 | 36,5 | 36,5 | 35 | 38 | 35–39 | 28 | 8,5 |

| POLICY_CAP=100 (968000001 + 969000001) | kademe | n | medyan | ortalama | P10 | P90 | en az–en çok | hedef | sapma (ort.) |
|---|---|---|---|---|---|---|---|---|---|
| | Normal | 16 | 33,5 | 33,5 | 32,5 | 34 | 32–36 | 40 | -6,5 |
| | Bronz | 16 | 31 | 31,12 | 30 | 32 | 30–33 | 36 | -4,88 |
| | Gümüş | 16 | 26,5 | 26,75 | 25,5 | 28,5 | 25–29 | 32 | -5,25 |
| | Platin | 16 | 23 | 22,75 | 22 | 23,5 | 22–24 | 28 | -5,25 |

Duyarlılık (iki doğrulama tohumu × 8 uzmanlık × 4 kademe, her biri 64 koşu): R21 ile günde 100 giriş 33,5 / 31,1 / 26,8 / 22,8 gün
(R20 ile önceki ölçüm ~32 / 30 / 26 / 23); 50 giriş 52,4 / 48,7 / 41,9 / 36,5 gün. Hedef 70 girişe göre tanımlıdır; 50 ve 100
yalnız politikanın yoğunluğuna karşı duyarlılığı gösterir (süre girişle yaklaşık ters orantılı) ve kabul ölçütü değildir.
Kademeler arası sıralama ve oranlar üç yoğunlukta da korunur.

### A6. Erken seviye deneyimi, bölgesel gelişim, görev payı

* **Sv 1–20 bayt bayt aynı:** eğri Sv 1–20'de aynı olduğundan iki kökte (R21 öncesi `git archive adf7bab` ve R21) aynı hesap,
  aynı tohumlarla ilk gün davranışı oynandığında 8 uzmanlığın her birinde Sv 3 → 20 arasındaki her seviye aynı savaş sırasında,
  aynı akçe/XP ile geçilir (`test/pve/erken_seviye.mjs`: 144/144 seviye noktası aynı; Sv 21 ve 22 de aynı savaşta, çünkü fark
  +%0,09). Öğretici (`tut.skip` / adımlar) ve ilk gün akışı değişmedi. Benzetimde Sv 20'ye 1. gün içinde ulaşılır (önce ve sonra).
* **Bölge ve özellik açılışları** (önce: R20, xp2 3 tohum; sonra: R21 doğrulama 5 tohum; bölge girişi = o bölgenin ilk aşamasının
  açılması, yani önceki 25 aşamanın geçilmesi; açılış seviyeleri `UNLOCK` değişmedi):

  | kademe | ölçüt | önce (R20, xp2) | sonra (R21) | fark (gün) |
  |---|---|---|---|---|
  | Normal | Bölge 2 | 2,25 | 2,33 | 0,08 |
  | Normal | Bölge 3 | 5,54 | 5,85 | 0,31 |
  | Normal | Bölge 4 | 13,08 | 13,93 | 0,85 |
  | Normal | 100 aşama | 18,08 | 19,93 | 1,85 |
  | Normal | Sv20 | 1 | 1 | 0 |
  | Normal | Sv25 | 2 | 2 | 0 |
  | Normal | Sv30 | 3 | 3,02 | 0,02 |
  | Normal | Sv35 | 4,88 | 4,85 | -0,03 |
  | Normal | Sv40 | 7,33 | 7,42 | 0,09 |
  | Normal | Sv50 | 15,29 | 15,62 | 0,33 |
  | Normal | Sv60 | 29 | 29,77 | 0,77 |
  | Bronz | Bölge 2 | 2,25 | 2,33 | 0,08 |
  | Bronz | Bölge 3 | 5,54 | 5,85 | 0,31 |
  | Bronz | Bölge 4 | 13,29 | 13,57 | 0,28 |
  | Bronz | 100 aşama | 18,04 | 18,9 | 0,86 |
  | Bronz | Sv20 | 1 | 1 | 0 |
  | Bronz | Sv25 | 2 | 2 | 0 |
  | Bronz | Sv30 | 3 | 3,02 | 0,02 |
  | Bronz | Sv35 | 4,88 | 4,85 | -0,03 |
  | Bronz | Sv40 | 7,33 | 7,42 | 0,09 |
  | Bronz | Sv50 | 14,75 | 15,1 | 0,35 |
  | Bronz | Sv60 | 27,29 | 27,9 | 0,61 |
  | Gümüş | Bölge 2 | 2,04 | 2,08 | 0,04 |
  | Gümüş | Bölge 3 | 4,88 | 4,92 | 0,04 |
  | Gümüş | Bölge 4 | 11 | 11,22 | 0,22 |
  | Gümüş | 100 aşama | 15,29 | 15,05 | -0,24 |
  | Gümüş | Sv20 | 1 | 1 | 0 |
  | Gümüş | Sv25 | 2 | 2 | 0 |
  | Gümüş | Sv30 | 2,04 | 2,2 | 0,16 |
  | Gümüş | Sv35 | 4 | 4 | 0 |
  | Gümüş | Sv40 | 6 | 6,28 | 0,28 |
  | Gümüş | Sv50 | 12,33 | 12,6 | 0,27 |
  | Gümüş | Sv60 | 23,17 | 23,8 | 0,63 |
  | Platin | Bölge 2 | 2,04 | 2,08 | 0,04 |
  | Platin | Bölge 3 | 4,96 | 5 | 0,04 |
  | Platin | Bölge 4 | 9,58 | 10,28 | 0,7 |
  | Platin | 100 aşama | 14,33 | 15,15 | 0,82 |
  | Platin | Sv20 | 1 | 1 | 0 |
  | Platin | Sv25 | 2 | 2 | 0 |
  | Platin | Sv30 | 2,04 | 2,08 | 0,04 |
  | Platin | Sv35 | 3,96 | 4 | 0,04 |
  | Platin | Sv40 | 5,54 | 5,55 | 0,01 |
  | Platin | Sv50 | 11,12 | 11,43 | 0,31 |
  | Platin | Sv60 | 20,5 | 21,12 | 0,62 |

  Bölge girişleri en çok 0,85 gün, Sv 60 en çok 0,77 gün kayar; Sv 40'a kadar fark ≤ 0,3 gün. (Önce/sonra farklı tohum
  kümeleridir; 0,3 günün altındaki farklar tohum gürültüsü mertebesindedir.)
* **Görev XP payı:** günlük/haftalık/aylık görevler ve ana görev zinciri XP vermez (enerji, taş, akçe, Yakut verir); politikada
  XP'nin %87–89'u bölge savaşından, %6,2–6,5'i Avcı Seferi'nden, %4,6–6,6'sı çevrimdışı sandıktan gelir (§B2). Yalnız eğri
  değiştiği için kaynakların birbirine göre payı aynıdır; her kaynağın bir seviyenin gereğine oranı Sv 21–64'te en çok %4 azalır.
  Destan ve Mini Dizi XP'si seviyeye bağlı yaratık XP'sidir (sabit değil), değişmedi.

### A7. Uzmanlıklar arası yayılım

Tohum içi uzmanlık yayılımı (en hızlı − en yavaş, tohum ortalaması): Normal 3,2, Bronz 3,2, Gümüş 3,2, Platin 2,6 gün
(önce 4,7 / 3,7 / 3,0 / 2,3). Kök neden PvE ilerleme hızıdır, eğri değil: 65. seviye günü ile Bölge 4'e giriş günü arasında
korelasyon **r = 0,72** (Normal, 40 koşu; eğim 0,18 gün/gün). Bölge 4'e Alaz/Boran/Nişancı 10–11. günde, Otacı/Büyübozan
19–20. günde girer; Bölge 4'ün tekrar XP/enerjisi Bölge 3'ten yüksektir (`modes.js repeatStageXp` bölge çarpanları 1,14 / 0,98
sonrası bile), ilk girişteki gecikme bütün süreye yayılır. Eğri herkes için aynı olduğundan bu yayılımı eğriyle azaltmak mümkün
değildir. Azaltma yolları (uygulanmadı, rapor): Bölge 3 ve 4'ün tekrar XP/enerjisini birbirine yaklaştırmak (`repeatStageXp`
bölge çarpanı; kaynak başına XP, PvE zorluğuna dokunmaz) ya da yavaş yolların Bölge 3 son aşamalarındaki zorluğunu ele almak
(PvE dengesi; bu görevin kapsamı dışında, Meydan/PvE görevleri değiştiriyor).

### A8. Mevcut kayıtların göçü

`state.js upgradeState` (her işlemden önce `tick` ile çalışır): etiket `p35-r21` değilse ve etiket boş (ilk eğri 50L + 8L²),
`p35-r7`, `p35-r16` ya da `p35-r20` ise:
* seviye **aynen kalır** (asla düşmez);
* içinde bulunulan seviyenin çubuk oranı korunur: `yeni xp = min(yeniGereken − 1, ⌊eski xp × yeniGereken / eskiGereken⌋)`;
  Sv 65'te `min(tavan, xp)`;
* etiket `p35-r21` olur; ikinci kez çalışınca hiçbir şey değişmez (idempotent);
* geçersiz eski XP (eksi, gerekenden büyük, sayı olmayan seviye) ve bilinmeyen etiket (`'__proto__'` dahil) bilerek göçmez
  (önceki göçlerle aynı ilke; kurtarma/doğrulama ayrı iştir).

Belgelenmiş eşdeğerlik: göç seviyeyi ve çubuk yüzdesini korur; toplam ilerleme oranı (birikimli XP / 1 → 65 toplamı) çok az
düşer, çünkü kalan seviyeler biraz daha pahalıdır (ör. R20 Sv 40 %37: 0,1128 → 0,1105; Sv 60: 0,7451 → 0,7424). Sv 1–20'deki
geçerli kayıtların XP'si aynen kalır.

Testler: `test/birim/xp_goc.mjs` — R21 öncesi kodla (`git archive adf7bab`) üretilmiş **201 eski kayıt**
(`test/birim/veri/xp_eski_kayitlar.json.gz`, üretici `veri/xp_goc_uret.mjs`: 4 etiket × 16 seviye × 3 çubuk konumu, 4 gerçek
dispatch'le oynanmış kayıt, 5 geçersiz kayıt) → seviye aynı, beklenen XP, oran ±1/gereken, xp/xpCurve dışında hiçbir alan
değişmez, idempotent; 10 kayıt gerçek `MemoryStore + world.dispatch('ping')` yoluyla; oynanmış kayıtlar göçten sonra yeni
eğriyle seviye atlar (1 541 denetim, GEÇTİ). `test/sunucu/guvenlik.test.mjs` "k) XP eğrisi göçü … gerçek HTTP" (Sv 15/40/64/65).
`KORANT_V23_XP_RULE_TEST`: R20 → R21 göçü eklendi (64 seviye × 2 taraf × 4 etiket × 7 oran), Sv 1–20/65 eşitliği, yeni kayıt
etiketi; ölçüt gevşetilmedi (20 763 denetim, GEÇTİ).

## B. Ekonomi doğrulaması

### B1. Yöntem

`test/pve/EKONOMI_65.mjs` = `XP_POLICY` + gün sonu anlık görüntü + defterde birikimli XP (`cxp`); 65 gün, durmadan, 8 uzmanlık
× 4 kademe, tohum 968000001 (`DAYS=65 STOP_AT_65=0`). Defter her eylem türünün akçe/Yakut/taş/cevher farkını tutar ve her
koşuda başlangıç + defter = bitiş denetlenir (XP_POLICY'nin kendi denetimi). Özet `test/pve/ekonomi_ozet.py`.
Kapsam sınırı: politika yalnız XP odaklı oyuncudur; pazar, Bakım (upkeep), +6 üstü Örs, su verme, NPC eşyası, klan bağışı,
PvP ve dünya etkinlikleri harcaması yoktur. Bu yüzden aşağıdaki akçe birikimi tek başına enflasyon kanıtı değildir.

### B2. 65 günlük kaynak/harcama dengesi (uzmanlık ortalaması, oyuncu başına)

| kademe | akçe giriş | akçe çıkış | çıkış/giriş | gün sonu bakiye 10 / 20 / 40 / 65 | başlıca giriş | başlıca çıkış |
|---|---|---|---|---|---|---|
| Normal | 9.600.827 | 1.414.886 | %14.7 | 635.095 / 1.689.122 / 4.376.031 / 8.186.440 | finish_stage 69%, mine_trade 14%, finish_well 5%, offline_chest 5% | pot 1.172.455, mine_upgrade 185.250, anvil 57.182 |
| Bronz | 9.843.297 | 1.083.286 | %11.0 | 662.993 / 1.845.145 / 4.802.654 / 8.760.511 | finish_stage 69%, mine_trade 14%, finish_well 6%, offline_chest 5% | pot 841.662, mine_upgrade 185.250, anvil 56.374 |
| Gümüş | 10.104.713 | 824.036 | %8.2 | 870.924 / 2.171.667 / 5.263.956 / 9.281.176 | finish_stage 69%, mine_trade 15%, finish_well 6%, offline_chest 5% | pot 572.151, mine_upgrade 185.250, anvil 66.635 |
| Platin | 9.995.042 | 874.439 | %8.7 | 901.062 / 2.146.506 / 5.194.761 / 9.121.103 | finish_stage 67%, mine_trade 16%, finish_well 7%, offline_chest 5% | pot 636.397, mine_upgrade 185.250, anvil 52.792 |

| kademe | Yakut giriş | Yakut çıkış | gün sonu bakiye 10 / 20 / 40 / 65 | giriş kalemleri | Kaba / İnce / Usta taş net |
|---|---|---|---|---|---|
| Normal | 1.514 | 0 | 563 / 858 / 1.239 / 1.514 | gift 715, finish_stage 310, daily_reward 175, monthly_reward 160, weekly_reward 109, tutorial 30, daily_bonus 15 | 1.435 / 556 / 99 |
| Bronz | 1.494 | 1.000 | 194 / 346 / 344 / 494 | gift 715, finish_stage 310, daily_reward 164, monthly_reward 160, weekly_reward 101, tutorial 30, daily_bonus 15 | 1.310 / 535 / 104 |
| Gümüş | 1.436 | 0 | 630 / 861 / 1.161 / 1.436 | gift 715, finish_stage 310, monthly_reward 160, daily_reward 122, weekly_reward 83, tutorial 30, daily_bonus 15 | 1.205 / 502 / 104 |
| Platin | 1.474 | 0 | 616 / 869 / 1.199 / 1.474 | gift 715, finish_stage 310, monthly_reward 160, daily_reward 148, weekly_reward 96, tutorial 30, daily_bonus 15 | 1.141 / 489 / 102 |

| kademe | XP kaynak payı: bölge savaşı / Avcı Seferi / çevrimdışı sandık |
|---|---|
| Normal | %87.2 / %6.2 / %6.6 |
| Bronz | %87.6 / %6.3 / %6.1 |
| Gümüş | %88.4 / %6.4 / %5.2 |
| Platin | %88.9 / %6.5 / %4.6 |

Yorum:
* **Akçe:** giriş ~9,6–10,1 M, politikanın harcaması %8–15 (çoğu iksir). Gün sonu bakiye doğrusal büyür (~140 bin/gün; 65. gün
  8,2–9,3 M). Kıtlık yok. Enflasyon riski harcama kapılarına bağlıdır: 65. gün birikimi, 12 yuvanın tamamını Nadir kademe 6'da
  +7'ye (~170 bin/yuva) ya da +8'e (~460 bin/yuva) çıkarmaya yeter; +9/+10 (yuva başına 1,5 M / 7,9 M; Eşsiz +10 ~27 M) ve su
  verme uzun vadeli büyük kapılardır (§B3). Politika bunları kullanmadığından birikim üst sınırdır. Ek akçe musluğu ya da kesintisi
  önermedim (B1'in akçe ayarları onaylı; canlı harcama verisi olmadan değiştirmek tahmin olur).
* **Yakut:** giriş ~1.440–1.510 / 65 gün (~23/gün: günlük giriş 11, görevler, ilk geçişler). Normal kademede harcanmadan birikir.
* **Taş:** Kaba ~1.150–1.440, İnce ~490–560, Usta ~100 birikir; politika yalnız silahı +5'e bastığından taş da harcama kapısı
  bekleyen bir stoktur (+10 Nadir için ~1.030 İnce gerekir).

### B3. Örs: +5 koruması, tek kademe düşüş ve beklenen maliyet (+1 … +10)

Kural (`items.js` değişmedi): `MAX_PLUS = 10`, `SAFE_PLUS = 5`; +5 ve altında başarısızlık zararsız (yalnız taş ve ücret gider),
+6 ve üstünde başarısızlık **tam bir artı** düşürür ve +5'in altına inmez; ayrı kırılma yok, eşya yok olmaz. **+11 … +15
yoktur**: Örs +10'da `max-plus` ile reddeder (testte denetlendi); +10 sonrası güçlenme yolu su vermedir (+7 ve üstü, artıyı
sıfırlar, taban ×1,6; ücret 2.000 × (kademe+1) + 10 Usta taşı).

Beklenen bedel `T_k = (ücret_k + taş_k + düşme_k × T_{k−1}) / başarı_k` (`test/pve/ors_maliyet.mjs`, taraf/klan indirimi yok, sis yok):

**Standart kılıç, kademe 0** (`w:sword:0`, nadirlik 0; taş: Kaba)

| hedef | başarı | düşme | +1'den beklenen deneme | +1'den beklenen akçe | +1'den beklenen taş | taş dahil akçe karşılığı | her denemede Köz: akçe / Köz | +6↑ her denemede Muska: akçe / Muska |
|---|---|---|---|---|---|---|---|---|
| +2 | 1,00 | 0,00 | 1,00 | 160 | 1,00 | 360 | 160 / 0,00 | 160 / 0,00 |
| +3 | 1,00 | 0,00 | 2,00 | 520 | 2,00 | 920 | 520 / 0,00 | 520 / 0,00 |
| +4 | 0,90 | 0,00 | 3,11 | 1.231 | 3,11 | 1.853 | 1.160 / 1,00 | 1.231 / 0,00 |
| +5 | 0,85 | 0,00 | 4,29 | 2.408 | 4,29 | 3.265 | 2.160 / 2,00 | 2.408 / 0,00 |
| +6 | 0,60 | 0,00 | 5,95 | 4.808 | 7,62 | 6.332 | 4.160 / 3,39 | 4.808 / 0,00 |
| +7 | 0,45 | 0,55 | 10,21 | 12.096 | 18,36 | 15.769 | 9.493 / 6,42 | 9.163 / 2,22 |
| +8 | 0,35 | 0,65 | 20,98 | 32.947 | 52,59 | 43.466 | 22.954 / 13,00 | 16.477 / 5,08 |
| +9 | 0,25 | 0,75 | 57,28 | 108.460 | 187,29 | 145.918 | 65.161 / 31,66 | 29.437 / 9,08 |
| +10 | 0,15 | 0,85 | 269,66 | 563.030 | 1030,58 | 769.147 | 279.661 / 122,26 | 56.104 / 15,75 |

**Nadir kılıç, kademe 3** (`w:sword:3`, nadirlik 1; taş: İnce)

| hedef | başarı | düşme | +1'den beklenen deneme | +1'den beklenen akçe | +1'den beklenen taş | taş dahil akçe karşılığı | her denemede Köz: akçe / Köz | +6↑ her denemede Muska: akçe / Muska |
|---|---|---|---|---|---|---|---|---|
| +2 | 1,00 | 0,00 | 1,00 | 1.280 | 1,00 | 2.080 | 1.280 / 0,00 | 1.280 / 0,00 |
| +3 | 1,00 | 0,00 | 2,00 | 4.160 | 2,00 | 5.760 | 4.160 / 0,00 | 4.160 / 0,00 |
| +4 | 0,90 | 0,00 | 3,11 | 9.849 | 3,11 | 12.338 | 9.280 / 1,00 | 9.849 / 0,00 |
| +5 | 0,85 | 0,00 | 4,29 | 19.261 | 4,29 | 22.691 | 17.280 / 2,00 | 19.261 / 0,00 |
| +6 | 0,60 | 0,00 | 5,95 | 38.461 | 7,62 | 44.557 | 33.280 / 3,39 | 38.461 / 0,00 |
| +7 | 0,45 | 0,55 | 10,21 | 96.772 | 18,36 | 111.461 | 75.947 / 6,42 | 73.305 / 2,22 |
| +8 | 0,35 | 0,65 | 20,98 | 263.578 | 52,59 | 305.654 | 183.629 / 13,00 | 131.819 / 5,08 |
| +9 | 0,25 | 0,75 | 57,28 | 867.677 | 187,29 | 1.017.511 | 521.288 / 31,66 | 235.499 / 9,08 |
| +10 | 0,15 | 0,85 | 269,66 | 4.504.238 | 1030,58 | 5.328.706 | 2.237.292 / 122,26 | 448.833 / 15,75 |

**Nadir kılıç, kademe 6** (`w:sword:6`, nadirlik 1; taş: İnce)

| hedef | başarı | düşme | +1'den beklenen deneme | +1'den beklenen akçe | +1'den beklenen taş | taş dahil akçe karşılığı | her denemede Köz: akçe / Köz | +6↑ her denemede Muska: akçe / Muska |
|---|---|---|---|---|---|---|---|---|
| +2 | 1,00 | 0,00 | 1,00 | 2.240 | 1,00 | 3.040 | 2.240 / 0,00 | 2.240 / 0,00 |
| +3 | 1,00 | 0,00 | 2,00 | 7.280 | 2,00 | 8.880 | 7.280 / 0,00 | 7.280 / 0,00 |
| +4 | 0,90 | 0,00 | 3,11 | 17.236 | 3,11 | 19.724 | 16.240 / 1,00 | 17.236 / 0,00 |
| +5 | 0,85 | 0,00 | 4,29 | 33.706 | 4,29 | 37.136 | 30.240 / 2,00 | 33.706 / 0,00 |
| +6 | 0,60 | 0,00 | 5,95 | 67.306 | 7,62 | 73.403 | 58.240 / 3,39 | 67.306 / 0,00 |
| +7 | 0,45 | 0,55 | 10,21 | 169.351 | 18,36 | 184.040 | 132.907 / 6,42 | 128.284 / 2,22 |
| +8 | 0,35 | 0,65 | 20,98 | 461.262 | 52,59 | 503.337 | 321.351 / 13,00 | 230.684 / 5,08 |
| +9 | 0,25 | 0,75 | 57,28 | 1.518.435 | 187,29 | 1.668.269 | 912.255 / 31,66 | 412.124 / 9,08 |
| +10 | 0,15 | 0,85 | 269,66 | 7.882.417 | 1030,58 | 8.706.884 | 3.915.261 / 122,26 | 785.457 / 15,75 |

**Eşsiz zırh, kademe 7 (u:chitin_w_chest)** (`u:chitin_w_chest`, nadirlik 2; taş: Usta)

| hedef | başarı | düşme | +1'den beklenen deneme | +1'den beklenen akçe | +1'den beklenen taş | taş dahil akçe karşılığı | her denemede Köz: akçe / Köz | +6↑ her denemede Muska: akçe / Muska |
|---|---|---|---|---|---|---|---|---|
| +2 | 1,00 | 0,00 | 1,00 | 7.680 | 1,00 | 10.680 | 7.680 / 0,00 | 7.680 / 0,00 |
| +3 | 1,00 | 0,00 | 2,00 | 24.960 | 2,00 | 30.960 | 24.960 / 0,00 | 24.960 / 0,00 |
| +4 | 0,90 | 0,00 | 3,11 | 59.093 | 3,11 | 68.427 | 55.680 / 1,00 | 59.093 / 0,00 |
| +5 | 0,85 | 0,00 | 4,29 | 115.564 | 4,29 | 128.427 | 103.680 / 2,00 | 115.564 / 0,00 |
| +6 | 0,60 | 0,00 | 5,95 | 230.764 | 7,62 | 253.627 | 199.680 / 3,39 | 230.764 / 0,00 |
| +7 | 0,45 | 0,55 | 10,21 | 580.631 | 18,36 | 635.716 | 455.680 / 6,42 | 439.831 / 2,22 |
| +8 | 0,35 | 0,65 | 20,98 | 1.581.469 | 52,59 | 1.739.252 | 1.101.775 / 13,00 | 790.916 / 5,08 |
| +9 | 0,25 | 0,75 | 57,28 | 5.206.063 | 187,29 | 5.767.942 | 3.127.731 / 31,66 | 1.412.996 / 9,08 |
| +10 | 0,15 | 0,85 | 269,66 | 27.025.431 | 1030,58 | 30.117.182 | 13.423.751 / 122,26 | 2.692.996 / 15,75 |

Gerçek dispatch Monte Carlo (N = 400 eşya, `anvil.upgrade`, sisli olmayan an): `w:sword:3` +7: deneme 10,23 (analitik 10,21), akçe 96.927 (analitik 96.772), taş 18,39 (analitik 18,36); `w:sword:0` +10: deneme 274,88 (analitik 269,66), akçe 574.989 (analitik 563.030), taş 1053,99 (analitik 1030,58). Her denemede denetlenen değişmez: 456.195 (başarıda +1; +5 ve altında başarısızlıkta artı aynı; +6 ve üstünde tam bir artı düşüş, +5 altına inmez; taş ve ücret tam kural kadar; eşya yok olmaz; +10'da `max-plus`).

Testler: `ors_maliyet.mjs` (yukarıdaki Monte Carlo + değişmezler); `guvenlik.test.mjs` "k) Örs …" gerçek HTTP'de 120 deneme
(her yanıt: başarıda +1, +5 ve altında başarısızlıkta aynı, +6 ve üstünde tam bir alt kademe, ≥ +5; taş/ücret kural kadar; +10'da
`max-plus`; Muska ≤ +5'te ve Köz kesin başarıda reddedilir, Muska'lı +6 denemesi asla düşmez). Mevcut `KORANT_V22_ORS_TEST` de geçer.

### B4. Premium'a oyun içi Yakut ile erişim

* **Bronz** (500 Yakut / 30 gün): ilk alım ortalama **9,1. gün** (doğrulama 40 koşu; 65 günlük koşularda 8–12. gün), 65 günde
  2 alım, etkin gün oranı **%87,3**; Yakut bakiyesi alımlardan sonra 329–494 arasında kalır → sürdürülebilir.
* **Gümüş / Platin:** yalnız gerçek parayla (`pay.js` `prem2/prem3`, `yakut: 0`); Yakut'la alınamaz (`premium.buy` reddi
  `guvenlik.test.mjs` g) ile denetli). Ödemesiz erişim süresi: **erişilemez** (tasarım gereği). Benzetimdeki Gümüş/Platin yerel
  `applyPurchase` ile verilir; gerçek ödeme yapılmadı, gerçek ödeme sistemi eklenmedi.

### B5. İstismar taraması

`test/pve/ekonomi_istismar.mjs` (8.376 eşya: bütün tabanlar × nadirlik × artı 0/3/5/7, iki taraf; kural tablolarından): kapalı döngüde
en büyük kâr — yapay satıcıdan al → yapay alıcıya sat **−3 akçe** (en ucuz eşyada; `BOT_MARKET.buyHi 0,7 ≤ sellLo 0,7`, vergi +
ilan ücreti), yapay → Tüccar −32, Tüccar → Tüccar −75, Tüccar → yapay −46, Tüccar → Örs +k → yapay **−616**: **kârlı kapalı
döngü yok.** Tek yönlü dönüşümler: cevher → akçe (1 → 3) / taş (60 → 1 Kaba); toz + akçe → taş; nişan → Oba Dükkânı (haftalık
sınırlı); Yakut → Kervan/Karaborsa. Taş, toz, cevher, nişan ve Yakut akçeye ya da birbirine geri çevrilemez. Oyuncu postası eşya
ve akçe taşımaz. Klan hazinesi yalnız tesis yükseltmesine harcanır (üyeye geri ödeme yok).

Bulgu (döngü değil, musluk; yalnız `DD_BOTS` yapay pazar açıkken): yapay alıcı düşen eşyayı adil değerin %70'ine alır, bu Tüccar
satış fiyatının ~4 katıdır (Nadir kademe 6 +1: 1.105 net akçe ↔ Tüccar 280). Günde 20 pazar işlemi ve 8 ilan yuvasıyla sınırlı
(~20 bin akçe/gün; politikanın ~150 bin/gün gelirinin yanında küçük). Değiştirilmedi.

Gerçek HTTP testleri (`test/sunucu/guvenlik.test.mjs`, mevcut a–j'ye ek "k)" bölümü; hepsi GEÇTİ):
* Örs +5 koruması / tek kademe düşüş / +10 tavanı / Muska-Köz boşa harcanmaz (yukarıda);
* günlük sınırlar 24 paralel istekte aşılmaz: Tüccar malı (5), Kervan enerji (3), parşömen (2), oyuncu postası (20; istemcinin
  `give/akce/items` alanları yok sayılır, alıcıya akçe geçmez), klan bağışı (günlük 20.000 sınırı: 5.000'lik 4 bağış);
* döngü: Tüccar'dan al → Tüccar'a sat / parçala, Tüccar'dan al → yapay alıcının tavan fiyatına sat → akçe azalır;
* XP göçü (A8).
Mevcut testlerde zaten kapsananlar (yeniden yazılmadı): günlük ödül/görev/sandık/çark/posta eki/promosyon/takvim tam bir kez,
savaş sonucu tek ödül, çift harcama, eşya kopyalama, pazar yarışı, klan hazinesi kayıp güncelleme, G-01 yapay pazar döngüsü,
eksi/NaN/Infinity/büyük sayılar, istemci saati.

## C. Köz: gerçek eşya dağılımıyla eski kural ↔ katkı sistemi

Ayrıntı: `docs/fable/KOZ_KATKI_SISTEMI.md` §9. Özet: 65 günlük benzetimin anlık görüntüleriyle (8 uzmanlık × 4 kademe, hafta sonu
günleri, Sv ≥ 15) her savaşta eski kural (boss hasarı ≥ %50 → 1 Köz) ve katkı payı aynı savaştan hesaplandı (katmanlı örnekleme,
ayar ve doğrulama ayrı tohumlarla, her biri 57.592 savaş).

| | eski kural | pve4 sabitleri (20‰ / 200‰) | oran | xp3 sabitleri (2‰ / 29‰) | oran |
|---|---|---|---|---|---|
| ayar (967…) | 6,33 Köz | 54,27 | 8,57 | 6,31 | 0,997 |
| doğrulama (968…) | 6,63 Köz | 54,27 | 8,19 [%95 GA 5,79–13,22] | 6,31 | **0,952** [0,68–1,52] |

(Toplam: 32 oyuncu × 65 gün; oyuncu başına ~0,2 Köz.) pve4 sabitleri ±%5 dışında olduğu için `katki.js` taban ve bonus tavanı
aynı oranda küçültüldü (`base 2, bonusCap 29`, rampa `lo 0,30 / hi 0,80` aynı). Uzmanlıklar arası en büyük hücre içi fark
1,0 puan (≤ 10), gerçek dağılımda yol başına 0,47 puan; `test/birim/katki.mjs` 30/30; `koz_ayar.py` ile eşitlik denetimi geçer.
Belirsizlik ve yan etki (eşit ağırlıklı pve4 dağılımında toplam artık eskinin 0,13 katı) §9'da açıkça yazılıdır.

**koz2 (2026-12-02):** formül adil taban + azalan verimli bonusa çevrildi ve 2 ayar / 2 doğrulama tohumuyla yeniden ölçüldü
(`KOZ_KATKI_SISTEMI.md` §10): ayar oranı 1,000, doğrulama 1,48 (oyuncu düzeyinde %95 GA 0,69–6,73; eski kural toplamının
%45–47'si tek oyuncudan geliyor, ±%5 bu örneklemle doğrulanamıyor).

## Yapılamayanlar / açık kalanlar

* Gerçek oyuncu verisi yok: hedef ve bütün süreler tek bir otomatik politikanın yerel benzetimidir.
* Bronz 36 gün hedefi, değişmez kurallar (Bronz %10, Yakut'la alım) altında Normal 40 iken erişilemez (§A3); uzlaşma: Bronz
  ortalama 36,65 (+0,65).
  (09.12.2026 kullanıcı kararıyla Bronz XP %13 oldu; bkz. §A3 notu.)
* Uzmanlık yayılımı (2,6–3,2 gün) eğriyle azaltılamaz; azaltma yolu rapor edildi, uygulanmadı (§A7).
* Akçe/taş birikiminin enflasyona dönüşüp dönüşmediği politika dışı harcamalara bağlıdır; ölçülmedi, ayar yapılmadı (§B2).
* Köz oranının %95 güven aralığı geniştir (eski kural olayları seyrek); nokta kestirimi ±%5 içinde (§C).
* Doğrulama, eşdeğerliği gösterilen hızlı kopyayla koşuldu (§A4).
* Duyarlılık (50/100 giriş) 2 tohumla koşuldu (70 girişin 5 tohumuna karşılık); ayrıntılı tablo için yeterli, dar güven aralığı için değil.
* Gerçek cihaz/çevrimiçi sunucu ölçümü yok; HTTP testleri yerel `createServer` + bellek deposuyla.

## Ham sonuçlar

`docs/fable/kanit/xp3/` — `kosular.tar.xz` (bütün koşuların sıkıştırılmış JSON'u: doğrulama 160, duyarlılık 128, ayar 64, 65 günlük ekonomi 32, eşdeğerlik 4; `days` alanı dizi biçiminde, alan adları `daysFields`), `koz_ayar.tsv.xz` / `koz_dogrulama.tsv.xz` (Köz savaş satırları; biçim dosya başında), özetler `ozet_*.json` (önce/sonra, ayar, duyarlılık, ekonomi, Köz), `ors.json`, `istismar.json`, `erken.json`, `esdegerlik.txt`. Önce: `kanit/xp2.tar.gz`.
