# Sur Bekçisi ve R29: kök mekanik çalışması (dal `f3/b_sur`, motor v91 — yayımlanmadı)

Ham sonuçlar: `docs/fable/kanit/kok/` (dosya adları aşağıda; büyük OLCUM ham çıktıları sıkıştırılmış). Araç: `tools/denge/meydan_kalibre.mjs`
(yeni kip `KOK=1`, genel `FREN=0`). Kalibrasyon/ölçüm tohumları 352–353 milyon; ön ölçüm 988 milyon. Kabul tohumları (980–986, 991–999 milyon)
kullanılmadı. Fikstürler (`test/denge/evidence/fixtures_*.json`) değiştirilmedi.

## 1. Özet

**Kök nedenler (sayılarla, fren kapalı, aynı tohum):**
* **Sur'un çift el topuz üstünlüğü** (Sv30 %52,7 → %76,6) üç parçalı: (i) **bütçe** — eşit fiyatta çift el 16+14t saldırı + 2+2t savunma,
  tek el 10+9t; R28 fikstürü Sur'u **sol eli boş** (kalkansız) ölçüyor, yani olağan Sur işlevsiz bir kurulum (standart katmanda farkın tamamı:
  saldırı nakli −21,6, savunma nakli −6,8 puan); (ii) **silah sınıfı direnci** — kolye her kademe aralığında tek sınıfa 1,5× savunma veriyor:
  Sv40–49 kılıç (Sur Sv40 farkının −8,7'si, Sv45'in −8,5'i), Sv50–59 balta (Zırh Yaran balta → çift el kılıç +17,2'nin −16,6'sı); (iii) nadir
  katmanda fikstürün **yan stat zarı** (topuz kritik, kılıç güç çekmiş; mekanik değil, ölçüm artefaktı). Kritik/element/pasif/yetenek
  ölçeklemesi silah türüne bağlı değil (yetenekler `u.atk` ile ölçeklenir).
* **Nişancı arbaleti** (Sv50 +13,9): hız askıda (`SPEED_OFF`), yayın tek artısı hiçbir kipte işlemiyor; saldırı nakli −10,4.
* **İşlevsiz "saldırı" kurulumları** (Sv30 nişancı %6, alaz %16, boran %18, ağu %25): v47–v81 araştırma çarpanları hasarı azami can /
  saldırı oranına bağlıyor (A68/A71/A72/A75/A86…). Topluca kaldırmak yeni baskın kurulumlar doğuruyor (ağu +18, boran +14); yalnız yay
  (nişancı) payı kaldırıldı (nişancı yayılımı 36–48 → 6).
* Ağu (hançer ≈ jamadar, +3,9) ve Zırh Yaran Sv30 (balta ≈ çift el kılıç) sağlıklı.

**Yapılan değişiklikler:** iki elle kavrama (sol el boşken tek el ×1,5; `hero.js:119-139`), Meydan'da silah sınıfı savunma ortalaması
(`battle.js:8, 516-519, 1161`), arbalet saldırısı = yay (`items.js:83`), çift el topuz saldırısı 14+12t (`items.js:79`), nişancı yay
çarpanları v91'de kapalı (`battle.js:520-523, 638, 885, 910`), kurulum freni silah türünden arındırıldı ve oyuncuya açıldı (`ww=0`,
`cap=0,2`, tablo boş; `meydan-denge.js:161-179`), TR+EN metinler (`ui-core.js:13-15,122`, `ui-esya.js:6,182`, `ui-rehber.js:108,203-204`,
`en-ui.js:1329-1333`). PvE: bölge aşamaları + Yeraltı Ocağı + Kül Kulesi 10 560 savaş, **hücrelerin hepsi birebir aynı**. Eski kayıt:
**1024/1024**.

**Etkisi:** Sur kılıç → topuz farkı Sv30 +23,9 → **+3,2** (standart katman +0,6; kalan nadir kritik zarı), Sv50 → **+0,7**; Zırh Yaran Sv50
+17,2 → **−0,1**; nişancı Sv50 standart +8 → **+2,1**. R29 (353 milyon, aynı tohum): kalibrasyondan bağımsız "seçili − olağan" (a)'da
4,5–8,2, (b)'de −0,8–4,0, (c)'de 0,9–7,4 (Sv65 dışında ≤ 4,7). Mutlak R29 ölçüleri deneme kalibrasyonunun örneklemine bağlı: Sv30'da
N=12 → N=40 rmse 8,2 → 3,2, sert 7 → 2; açık kurulum dengesiyle (**d**) sert **0** — (b) ile eşit (rmse 3,18 vs 1,88).

**Fren önerisi:** silah imzalı gizli fren kaldırıldı; geriye kalan, oyuncuya açık **"kurulum dengesi"** (yalnız stat oranı + yetenek
düzeni, en çok ~%10) — yeni mekanikte deneme kalibrasyonu çok küçük değerler buluyor (4 seviyede en çok −0,18; Sv30'da −0,028) ama Sv30'daki
iki sert ihlali o kapatıyor. Tablo ana oturumun 54 seviyelik kalibrasyonunda üretilecek (§10).

## 2. Yöntem

* **KOK=1 (alan nakli):** bir uzmanlığın aynı stat/yetenek düzeniyle iki silah kurulumu (A, B) — eşya planı aynı, yalnız sağ el değişir
  (`WA`, `WB`; `sword+shield` sol ele kalkan koyar, bütçe farkı `match()` ile artılar oynatılarak eşitlenir, sapma ≤ %0,35 akçe) — olağan
  (default) profildeki 7 rakibe karşı; her tohumda 4 taraf/halk bileşimi; **bütün değişkenlerde aynı savaş tohumları** (ortak rastlantı).
  `B<f`: B kurulumu, f alanı A'nınki (savaş kurulurken birim alanı takas edilir; kaynak değişmez). `res`: rakibin B silah sınıfına
  savunması A sınıfınakine eşitlenir. `all`: bütün alanlar — denetim: `B<all` her koşuda A ile aynı sonucu verdi (ör. Sv30: 52,7 = 52,7).
  `WSEED`: iki silaha aynı yan stat tohumu (yan stat zarı etkisini ayırmak için).
* **FREN=0:** kurulum freni (MEYDAN_KURULUM) kapalı ölçüm. Ayrıştırmalar fren kapalıyken yapıldı (çıplak mekanik).
* **TURNUVA=1** (24 kurulum × 24) ve **OLCUM=1** (R29: turnuva → en iyi yanıt → ölçüm) özgün araç kipleri; özetler
  `tools/denge/kok_turnuva_ozet.py`, `kok_uclar.py`, `kok_r29_ozet.py`, `kok_karsilastir.py`.
* Bütün sayılar skor yüzdesidir (zafer + ½ beraberlik). N=40 tohum × 7 rakip × 2 katman × 4 bileşim = 2 240 savaş/değişken; tek
  değişkenin örnekleme hatası ~±2 puan, aynı tohumlu iki değişkenin farkı daha az gürültülüdür.

## 3. Ayrıştırma (görev 1)

### 3.1 Sur Bekçisi Sv30: kalkansız tek el kılıç (R28 "default" fikstürü) → çift el topuz (eşit fiyat)

`kok_sur_L30_fren0.json` (fikstürün kendi yan stat zarlarıyla) ve `kok_sur_L30_fren0_ws.json` (iki silaha aynı yan stat tohumu):

| değişken | skor (fikstür zarı) | Δ | standart katman | nadir katman | skor (aynı zar) | Δ |
|---|---|---|---|---|---|---|
| A: kılıç | 52,7 | | 52,3 | 53,0 | 50,6 | |
| B: çift el topuz | **76,6** | **+23,9** | 82,2 | 70,9 | **72,7** | **+22,1** |
| B, saldırı A'dan | 67,1 | −9,5 | 60,6 (−21,6) | 73,6 (+2,7) | 56,6 | −16,1 |
| B, savunma A'dan | 71,1 | −5,5 | 75,4 (−6,8) | 66,8 (−4,1) | 66,2 | −6,5 |
| B, kritik A'dan | 68,0 | −8,6 | 82,2 (0) | 53,8 (−17,1) | 72,7 | 0 |
| B, silah sınıfı (wt) A'dan | 76,6 | 0 | | | 72,7 | 0 |
| B, rakip direnci eşit (res) | 76,6 | 0 | | | 72,7 | 0 |
| B, pasif/yan etkiler (mods) A'dan | 76,7 | +0,1 | | | — | |
| B, bütün alanlar A'dan (denetim) | 52,7 | −23,9 | | | 50,6 | −22,1 |

Birim değerleri (tohum 0): standart katman kılıç saldırı 459 / savunma 311 / kritik 0,08 → topuz 478 / 323 / 0,08 (+%4,1 saldırı, +%3,9
savunma). Nadir katman kılıç 741 / 474 / 0,171 → topuz 726 / 497 / 0,267 (görevde verilen değerler). Nadir katmanda fark yan stat zarıdır:
fikstürde kılıç `Güç +%12,25` (+3 ve +6'da güçlenmiş) ve `İsabet`, topuz `Kritik +%9,61` (+3 ve +6'da güçlenmiş) ve `İsabet` çekmiş; yan
statların tohumu `hash(taban#kimlik)` olduğu için yalnız silah türü değişince zar da değişir.

**Kök nedenler (Sv30):**
1. **Bütçe:** eşit fiyatta çift el topuzun taban saldırısı (16+14t) tek el kılıcınkinin (10+9t) 1,57 katı, üstüne savunma (2+2t). Tek el
   kılıç bu bütçeyi sol el ile tamamlamak için tasarlanmış (kalkan ya da ikinci silah), fakat R28 fikstürü Sur'u **sol eli boş** ölçüyor:
   ölçülen "olağan Sur" işlevsiz bir kurulum. Standart katmanda farkın tamamı buradan: saldırı ~%72, savunma ~%23 (+%4,1 saldırı ≈ +22 puan).
2. **Yan stat zarı (ölçüm artefaktı):** nadir katmandaki farkın tamamı topuzun fikstürde kritik çekmesi. Oyunda zar rastgeledir; fikstürde
   silah türüne bağlı sabit. Mekanik değil; aşağıdaki bütün karşılaştırmalarda (a)/(b)/(c) için aynıdır.
3. Silah sınıfı direnci, element (her ikisi +7 zehir), pasifler: Sv30'da **0** (kademe 3 kolyesi hançer savunması verir; zırhta kılıç = topuz).
4. Yetenekler silah hasarına değil birimin toplam saldırısına (`power = u.atk`) bağlı; Sur düzeninde silah ustalığı (`f.wt`) olan yetenek
   yok. Silahın katkısı yalnız toplam saldırı/savunma/kritik üzerinden geçer. Sur'a özgü saldırı eşikli araştırma çarpanları (A97 Sv42–58,
   A100 Sv23–37) saldırı farkını büyütür; bu etki "saldırı A'dan" satırının içindedir.
5. **Duyarlılık:** bire bir düelloda sonuç çok diktir: +%4 saldırı ≈ +20 puan, +%4 savunma ≈ +7 puan. Eşit bütçeli kurulumlar arasında
   %1–2'lik etkin güç farkı bile "baskın kurulum" üretir.

### 3.2 Sur Sv40 ve Sv45 (R29'un en kötü seviyeleri)

| | Sv40 | Δ | Sv45 | Δ |
|---|---|---|---|---|
| A: kılıç | 49,1 | | 49,5 | |
| B: çift el topuz | **74,2** | **+25,1** | **69,3** | **+19,8** |
| B, silah sınıfı A'dan (= rakip direnci eşit) | 65,5 | **−8,7** | 60,8 | **−8,5** |
| B, savunma A'dan | 66,0 | −8,2 | 62,6 | −6,7 |
| B, saldırı A'dan | 72,5 | −1,7 | 68,3 | −1,0 |
| B, kritik / pasif A'dan | 74,2 | 0 | 69,3 | 0 |

**Kök neden (Sv40–49): silah sınıfı direnç dağılımı.** Kolye kademeye göre tek bir silah sınıfına 1,5 kat savunma verir
(`NECK_ROT = [hançer, kılıç, balta, ok, topuz]`, kademe 3'ten başlayarak). Bütün rakipler aynı kolyeyi taşıdığı için her kademe aralığında
bir silah sınıfı rakipsiz cezalanır: Sv30–39 hançer, **Sv40–49 kılıç**, **Sv50–59 balta**, Sv60–62 ok, Sv63–65 topuz. Sv40–49'da Sur'un kılıcı,
topuza göre ~9 puan bu yüzden kaybediyor; kalan fark 3.1'deki bütçe (savunma, saldırı).

### 3.3 Sur'un eşit bütçeli silah seçenekleri (Sv30, aynı yan stat tohumu)

| kurulum | skor (olağan rakipler) |
|---|---|
| kılıç, sol el boş (R28 fikstürü) | 50,6 |
| çift el kılıç | 70,8 |
| çift el topuz | 72,7 |
| kılıç + kalkan (eşit bütçe: artılar düşürüldü) | **85,8** |

Kalkanlı kılıç eşit bütçede bile en güçlüsü (Sur kimliği: kalkan, 13 eşya — artı maliyeti dışbükey olduğundan eşya sayısı avantajı).
Olağan ölçülen kurulum (kalkansız kılıç) ise açık ara en zayıfı: **R28 Sur katsayısı işlevsiz bir kurulumda kalibre edildiği için her gerçek
Sur kurulumu (topuz, çift el kılıç, kalkan) aşırı güçlü kalıyordu.** Kurulum freni bunu silah imzasıyla gizlice frenliyordu.

### 3.4 Öbür uzmanlıkların alternatif silahları (fren kapalı, özgün kaynak)

| uzmanlık, Sv | A → B | A | B | Δ | ayrıştırma | kök neden |
|---|---|---|---|---|---|---|
| Zırh Yaran Sv30 | çift el balta → çift el kılıç | 51,4 | 49,2 | −2,2 | saldırı baltada (+6,5), kritik kılıçta (−7,8) | sağlıklı: eşit |
| Zırh Yaran Sv50 | çift el balta → çift el kılıç | 51,8 | **69,0** | **+17,2** | silah sınıfı A'dan: 52,4 (**−16,6**) | kolye: Sv50–59 balta savunması |
| Ağu Ustası Sv30 | hançer → jamadar | 52,1 | 56,0 | +3,9 | saldırı ~yarısı (−2,1), kritik/delme 0 | sağlıklı (küçük) |
| Keskin Nişancı Sv50 | yay → arbalet | 51,7 | **65,6** | **+13,9** | saldırı −10,4; hız 0; delme −1,9; nadir katman +19,7 | hız askıda (`SPEED_OFF`): yayın hız artısı hiçbir kipte işlemiyor, arbalet yalnız saldırı fazlası taşıyor; nadir katmanda ayrıca yan stat zarı |

(Ağu ve nişancı koşularında "mods/all" nakli araçtaki bir hata yüzünden geçersizdi — mods nesnesi birleştirilmeden değiştiriliyordu; araç
düzeltildi, tabloda kullanılmadı.)

### 3.5 R29'un en kötü seviyelerindeki eşleşmeler (seçili kurulumlarla, fren kapalı, özgün kaynak)

| eşleşme (R29 seçimi) | topuz / çift el kılıç | kılıç / çift el balta | silahın payı | kalan neden |
|---|---|---|---|---|
| Sv40 sur:alt – agu:alt | 99,4 | 93,8 | ~6 | silah değil: Sur'un can+kontrol düzeni ile Ağu'nun can düzeni karşıtlığı (Ağu Sv40–41'de genel olarak zayıf, R29 %36–38) |
| Sv45 sur:alt – nisanci:alt | 95,0 | 65,6 | **~29** (sınıf −5, savunma −4, saldırı −4) | silah (3.1 + 3.2); kalan +16 eşleşme |
| Sv29 yaran:alt – nisanci:alt | 53,8 (std 90 / nadir 17,5) | 48,1 (std 87,5 / nadir 8,8) | ~5 | silah değil: eşleşme ekipman kademesine göre tersine dönüyor (katsayı ara değeri + kademeye özgü sert fren X + nadir yan stat zarı) |

`pair_L40_*`, `pair_L45_*`, `pair_L29_*`. R29 (nihai, 986 milyon) Sv40/41/43/44/45 sert ihlallerinin çoğu `sur-agu`, `sur-nisanci`: Sur'un
seçili kurulumu her zaman çift el topuz (alt/offense), yani 3.1–3.2'deki silah kökü bu seviyelerde katsayı ve frene rağmen kalıyordu.

### 3.6 Stat oranına bağlı gizli araştırma çarpanları (A63–A107) — deney

`battle.js`'te yalnız bire bir Meydan'da işleyen ~15 araştırma çarpanı birimin **kendi stat oranına** göre hasarı değiştirir (ör. A68/A71/A75/
A86: azami can / saldırı oranı büyüdükçe yay, hançer ve hücum vuruşu güçlenir; A72: Sv25–50 büyüde 12×seviye üstü büyü ~%12 değerle işler;
A93/A94: Sv50–61 Otacı fiziksel gücü 535+5(L−50) çevresine sıkıştırılır; A97/A100: Sur hasarı saldırı eşiğine bağlı). Oyuncuya görünmezler.
Hepsini v91'de kapatıp (`patch_sx.py`, kanıt dizininde) Sv30 katsayısını yeniden kalibre ederek TURNUVA (24 kurulum) ölçüldü:

| Sv30 TURNUVA (olağan rakiplere karşı) | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | baskın kurulum (olağandan ≥10 puan iyi) |
|---|---|---|---|---|---|---|---|---|---|
| yayılım: özgün, fren kapalı | 45,7 | 3,0 | 31,6 | 48,2 | 13,0 | 13,6 | 38,9 | 39,3 | sur:off +21 |
| yayılım: bütün stat çarpanları kapalı (sx) | 39,5 | 46,6 | 17,7 | 5,0 | 9,3 | 15,0 | 27,3 | 23,9 | sur:off +21, **agu:off +18**, **boran:alt +14** |
| yayılım: kavrama + sınıf ortalaması + sx | 33,9 | 47,0 | 10,7 | 2,3 | 12,1 | 12,3 | 25,9 | 20,9 | agu:off +11 |
| yayılım: kavrama + sınıf ortalaması + arbalet (c) | 42,5 | 4,3 | 26,8 | 36,4 | 22,7 | 19,1 | 35,5 | 35,0 | — |
| yayılım: (c) + yalnız yay çarpanları kapalı | 42,5 | 3,6 | 31,4 | **6,3** | 23,6 | 12,0 | 35,4 | 38,2 | boran:alt +10 |

Yayılımın büyük kısmı **işlevsiz** "offense" kurulumlarından gelir (Sv30 özgün: nişancı %6, alaz %16, boran %18, ağu %25 — bkz. §8).
Çarpanların hepsini kapatmak işlevsiz kurulumları azaltıyor ama yeni baskın kurulumlar doğuruyor (ağu saldırı +18, boran can +14) ve Zırh
Yaran'ın can kurulumunu çökertiyor (%10): bu çarpanlar uzmanlık dengesine örülmüş; topluca kaldırmak tam yeniden tasarım ister. **Yalnız
yay (nişancı) çarpanları** kaldırıldı: nişancı yayılımı 36–48 → 6, yeni baskın kurulum yok (§4).

## 4. Temel mekanik çözüm (görev 2)

| # | değişiklik | dosya:satır | kök neden | kapsam |
|---|---|---|---|---|
| 1 | **İki elle kavrama:** sol el boşken sağ eldeki tek el silahının saldırı ve büyüsü ×1,5 (`GRIP = 0.5`, savaşçının sol el silah payı `OFF_ATK` ile aynı) | `oyun-son/shared/hero.js:119-139` (`GRIP`, `gripOf`, `gearStats`) | 3.1/3.3: kalkansız tek el işlevsiz kurulumdu; eşit fiyatta çift el 1,57× | bütün kipler (birim statı); sol el doluysa hiçbir şey değişmez |
| 2 | **Meydan silah sınıfı savunma ortalaması:** bire bir düelloda silah sınıfı kesintisi `R[saldıranın sınıfı]` değil, savunanın 7 silah sınıfı savunmasının ortalaması | `oyun-son/shared/battle.js:8, 516-519, 1161` (`WC_KEYS`, `wcCut`) | 3.2/3.4: kolyenin dönen tek sınıf savunması (Sv40–49 kılıç, Sv50–59 balta …) | yalnız `soloPvp()` ve v≥91; PvE/grup değişmez |
| 3 | **Arbalet saldırısı yayla eşit:** 16+14t → 14+12t | `oyun-son/shared/items.js:83` | 3.4: hız askıdayken yayın tek artısı (hız) işlemiyor | bütün kipler (arbalet kullananlar) |
| 4 | **Çift El Topuz saldırısı:** 16+14t → 14+12t (savunma artısının karşılığı) | `oyun-son/shared/items.js:79` | 3.1: eşit fiyatta topuz = çift el kılıç saldırısı + savunma; kavramadan sonra kalan Sur farkı (Sv30 standart: +9,8 puanın tamamı savunma nakliyle kapanıyordu) | bütün kipler (topuz kullananlar) |
| 5 | **Nişancı yay vuruşu yalnız saldırıyla ölçeklenir:** v91'de A68 (yay payı), A71 (yay), A101 kapalı | `oyun-son/shared/battle.js:520-523, 638, 885, 910` (`yayStat`) | 3.6: can/saldırı oranına bağlı gizli çarpan; saldırı kurulumu işlevsizdi (%4–6) | yalnız `soloPvp()` ve v≥91 |
| 6 | **Kurulum freni silah türünden arındırıldı ve açıldı:** `ww = 0` (silah imzası yok), `cap = 0,2` (en çok hasar ×0,905 / alınan ×1,105), tablo boş (ana oturum KUR=1 ile üretir) | `oyun-son/shared/meydan-denge.js:161-179` | gizli ekipman cezası; eski tablonun 354 frenli hücresinin 106'sı Sur'un çift el topuzuydu | §9 |
| 7 | Oyuncuya açık metin (TR + EN) | `oyun-son/js/ui-core.js:13-15, 122`, `ui-esya.js:6, 182`, `ui-rehber.js:108, 203`, `js/i18n/en-ui.js:1329-1332` | | §7 |

Doğrulama (aynı tohumlar, fren kapalı, katsayılar yeniden kalibre edilmeden ya da deneme kalibrasyonuyla):

| ölçüm | önce | 1+2 (kavrama + sınıf ortalaması) | 1+2+3+4+5 (son) |
|---|---|---|---|
| Sur Sv30 kılıç → topuz | 52,7 → 76,6 (**+23,9**) | 58,1 → 66,8 (+8,7) | 52,9 → 56,1 (**+3,2**; standart katman +0,6, kalan nadir katman kritik zarı) |
| Sur Sv40 kılıç → topuz | 49,1 → 74,2 (**+25,1**) | 65,0 → 69,5 (+4,5) | — |
| Sur Sv45 kılıç → topuz | 49,5 → 69,3 (**+19,8**) | 62,8 → 64,5 (+1,7) | — |
| Sur Sv50 kılıç → topuz | — | — | 52,6 → 53,3 (**+0,7**) |
| Sur Sv30 kalkanlı kılıç (eşit bütçe) → topuz | 85,8 → 72,7 | 74,3 → 66,8 | — |
| Zırh Yaran Sv50 balta → çift el kılıç | 51,8 → 69,0 (**+17,2**) | 61,8 → 61,7 (**−0,1**) | — |
| Nişancı Sv50 yay → arbalet | 51,7 → 65,6 (**+13,9**; standart +8) | — | 42,7 → 53,0 (standart **+2,1**; nadir +18,3 = yan stat zarı: arbalet Güç+Savunma, yay Direnç+İsabet) |

`g_*`, `gx_*`, `c2_*` dosyaları. Sur'un kalkanlı kurulumu eşit bütçede hâlâ ~7 puan üstün (kimlik; §8). Zırh Yaran Sv30'da balta ≈ çift el
kılıç (değişmedi). Ağu hançer ≈ jamadar (kavrama ikisine eşit işler).

**Neden bu çözümler:** (1) "tek el + kalkan ile çift el arasında bütçe eşitliği"nin kalkansız ucu: oyuncunun sol eli boşsa silah çift el
karşılığı kadar vurur; kalkan/ikinci silah takan için hiçbir şey değişmez (PvE planlarının hepsinde sol el dolu). (2) Silah sınıfı savunması
Meydan'da kademe aralığına göre bir silahı rakipsiz cezalandırıyordu; ortalama, karşı eşya (imza katsayıları) seçimini korur ama tek sınıfa
yığılmayı düelloda seyreltir. (3)(4) eşit fiyatlı çift el silahların her biri tek bir ikincil artı taşır (kılıç kritik, balta saldırı, topuz
savunma); topuz ikisini birden taşıyordu, arbalet ise işlemeyen bir bedel (hız) ödüyordu. (5) gizli, stat oranına bağlı bir hasar
kuralı; nişancıda kaldırmak yeni baskın kurulum doğurmadı.

## 5. Karşılaştırma (a) / (b) / (c) (görev 3, 5)

Durumlar: **(a)** fren yok + eski mekanik (özgün kaynak, `FREN=0`) · **(b)** mevcut kurulum freni (özgün kaynak) · **(c)** temel mekanik çözüm,
fren kapalı (`K` boş), uzmanlık katsayısı 4 referans seviyede deneme kalibrasyonuyla (`SPEC=1 START=1`, kalibrasyon tohumları 352,3–352,9 milyon).
c'nin üç kalibrasyon düzeyi ayrı gösterilir: **c₆** (N=6; arbalet+kavrama+sınıf+yay, topuz düzeltmesinden önce), **c₁₂** (N=12; son mekanik),
**c₄₀** (N=40; son mekanik, yalnız Sv30). **d** = c₄₀ + açık kurulum dengesi (silah türü ağırlığı 0, üst sınır 0,2; `KUR=1` Sv30).
Ölçüm: OLCUM (R29), aynı tohum tabanı **353 000 000**, N=60 tohum (NT=5 turnuva), 13 440 savaş/satır. Kaynak: `kanit/kok/ozet_olcum_*.json`.

| Sv | durum | savaş | rmse (merkez) | uzmanlık aralığı dışı /8 | sert ihlal /56 | tercih ihlal /56 | yayılım (en iyi − en zayıf profil, ort.) | seçili − olağan (ort.) | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12 | a | 13440 | 5.85 | 3 | 2 | 8 | 17.9 | 5.1 | 60.5! (off) | 47.4! (def) | 47.8 (def) | 47.8 (def) | 39.2 (alt) | 43.6 (alt) | 56.5 (alt) | 57.3! (alt) |
| 12 | b | 13440 | 2.19 | 0 | 1 | 2 | 17.0 | 3.6 | 52.2 (def) | 50.7 (def) | 50.1 (def) | 49.9 (def) | 43.3 (alt) | 45.9 (alt) | 53.4 (alt) | 54.6 (alt) |
| 12 | c₆ | 13440 | 9.17 | 4 | 11 | 24 | 15.9 | 2.9 | 54.5! (off) | 44.5! (def) | 55.6 (def) | 55.0 (def) | 37.2 (alt) | 30.5! (def) | 56.5 (alt) | 66.2! (alt) |
| 12 | c₁₂ | 13440 | 3.67 | 2 | 1 | 10 | 19.3 | 4.7 | 50.2 (def) | 46.2! (off) | 52.7 (def) | 53.0 (def) | 43.8 (alt) | 43.4 (def) | 53.0 (alt) | 57.8! (alt) |
| 30 | a | 13440 | 8.67 | 3 | 4 | 15 | 28.5 | 4.5 | 71.4! (off) | 47.4! (def) | 50.0 (def) | 47.1 (def) | 38.9 (def) | 46.2 (def) | 46.6! (def) | 52.4 (alt) |
| 30 | b | 13440 | 1.88 | 0 | 0 | 5 | 26.8 | -0.8 | 50.6 (off) | 50.9 (def) | 52.4 (def) | 50.0 (def) | 42.8 (alt) | 49.5 (alt) | 49.3 (alt) | 54.6 (def) |
| 30 | c₆ | 13440 | 6.64 | 4 | 5 | 19 | 24.6 | 1.6 | 61.3! (off) | 53.7 (alt) | 56.8 (def) | 55.6 (def) | 42.6 (alt) | 42.3! (alt) | 44.4! (alt) | 43.3! (alt) |
| 30 | c₁₂ | 13440 | 8.21 | 6 | 7 | 25 | 27.2 | 0.9 | 38.3! (def) | 39.7! (alt) | 57.2! (alt) | 46.9! (def) | 46.6 (alt) | 57.8! (alt) | 52.6 (alt) | 60.8! (alt) |
| 30 | c₄₀ | 13440 | 3.23 | 0 | 2 | 14 | 28.9 | 0.9 | 44.3 (def) | 48.2 (alt) | 53.6 (alt) | 51.7 (def) | 42.9 (alt) | 47.1 (alt) | 56.5 (alt) | 55.7 (alt) |
| 30 | d | 13440 | 3.18 | 0 | 0 | 9 | 26.4 | 1.4 | 46.2 (def) | 48.4 (off) | 54.1 (alt) | 52.1 (def) | 40.4 (alt) | 45.8 (alt) | 56.0 (alt) | 56.9 (alt) |
| 50 | a | 13440 | 8.67 | 6 | 8 | 34 | 29.7 | 5.7 | 61.3! (off) | 62.3! (alt) | 46.2! (alt) | 62.0! (alt) | 31.6! (alt) | 37.6! (def) | 49.0 (alt) | 50.1 (def) |
| 50 | b | 13440 | 2.18 | 0 | 2 | 14 | 29.3 | 0.3 | 47.9 (off) | 49.9 (alt) | 53.2 (def) | 54.8 (def) | 39.9 (alt) | 46.0 (alt) | 54.2 (alt) | 54.2 (def) |
| 50 | c₆ | 13440 | 8.96 | 6 | 13 | 28 | 26.2 | 3.8 | 55.9! (off) | 63.6! (def) | 49.8 (alt) | 63.2! (alt) | 33.2! (alt) | 32.6! (alt) | 46.7! (alt) | 54.9 (def) |
| 50 | c₁₂ | 13440 | 8.88 | 4 | 9 | 22 | 27.8 | 1.0 | 50.9 (off) | 38.3! (def) | 49.1 (alt) | 69.3! (alt) | 39.6 (alt) | 46.7 (alt) | 59.9! (def) | 46.2! (def) |
| 65 | a | 13440 | 10.09 | 6 | 18 | 24 | 20.9 | 8.2 | 64.1! (off) | 37.9! (def) | 53.8 (alt) | 52.6 (alt) | 31.3! (def) | 39.1! (def) | 63.5! (alt) | 57.7! (alt) |
| 65 | b | 13440 | 5.63 | 3 | 10 | 23 | 18.1 | 4.0 | 47.8 (off) | 45.4! (def) | 47.8 (alt) | 51.5 (def) | 39.4 (def) | 46.9 (def) | 63.8! (alt) | 57.4! (alt) |
| 65 | c₆ | 13440 | 10.01 | 6 | 16 | 26 | 20.6 | 7.2 | 67.8! (off) | 50.3 (def) | 59.1! (alt) | 57.4! (def) | 30.0! (def) | 35.3! (alt) | 54.9 (alt) | 45.1! (alt) |
| 65 | c₁₂ | 13440 | 11.00 | 6 | 20 | 32 | 17.8 | 7.4 | 59.8! (off) | 36.0! (def) | 53.8 (alt) | 49.0 (def) | 32.0! (def) | 38.6! (def) | 66.7! (alt) | 64.1! (alt) |

`!` = R28 uzmanlık aralığı dışında; parantezde R29'un seçtiği profil (def = olağan, alt = can + kontrol, off = saldırı; Sur'da "alt" ve "off" çift el topuzlu). Profil tanımları özgün fikstürlerdir.

**Okuma.** (1) Kalibrasyondan bağımsız ölçü olan **seçili − olağan** (R29'un seçtiği kurulumun, olağan rakiplere karşı olağan kurulumdan
üstünlüğü) (c)'de (a)'dan küçük ve (b)'ye yakın: Sv30 0,9 (a 4,5, b −0,8), Sv50 1,0 (a 5,7, b 0,3), Sv12 4,7 (a 5,1, b 3,6); Sv65'te 7,4 (a 8,2,
b 4,0; bkz. §8 Iron Impact). Sur artık "off" (çift el topuz) seçse de (Sv50) olağan kurulumla aynı yerde: Sur'un silah baskınlığı yok.
(2) Mutlak ölçüler (rmse, aralık, sert) (c)'de (b)'den kötü; ama **c₁₂'nin katsayıları R28 dünyasında bile taze tohumda tutmuyor** (ön ölçüm
§5.1: R28 rmse 3,4–6,4) — fark çoğunlukla kalibrasyon örnekleminden: aynı mekanikte N=12 → N=40 Sv30'da R29 rmse 8,21 → **3,23**, aralık dışı
6 → **0**, sert 7 → **2** (b: 1,88 / 0 / 0). Tohum kümesi varyansı yüksek (bot kurulumları tohuma göre değişiyor): bir tohum kümesinde %50'ye
çekilen uzmanlık başka kümede %38–62 ölçülebiliyor. (b)'nin bu seviyelerdeki katsayıları büyük örneklemli iki inceltmeden (spk4, spk6)
geçmişti. (3) c₄₀'ın kalan iki sert ihlali `sur-yaran/standart 10,8` (yaran:alt — can kurulumu) ve `yaran-boran/standart 83,3`. Açık kurulum
dengesinin Sv30 kalibrasyonu (`kur_d4_L30.json`) yalnız bu hücreyi frenliyor (Zırh Yaran can kurulumu, standart katman, **−0,028** ln →
hasar ×0,986): **d** Sv30'da sert ihlal **0**, aralık dışı 0, tercih 9, rmse 3,18 — sert/aralık ölçüsünde (b)'ye eşit; kalan rmse ve tercih farkı
katsayı inceltmesidir (b'nin Sv30 katsayıları N≫40 ile inceltilmişti).

### 5.1 Ön ölçüm (c₁₂, kendi deneme kalibrasyonum; tohum **988 000 000**, N=100)

| Sv | R28 (özgün araç `r28_actual.mjs`, ayna dahil 28 800 savaş) | R29 (OLCUM, 22 400 savaş) |
|---|---|---|
| 12 | 28800 ber %0.19 rmse 3.37 aralık-dışı 1 ['yaran'] sert 1 tercih 8 — sur:52.5  yaran:46.0  agu:52.9  nisanci:53.7  otaci:44.3  bozan:46.2  alaz:49.2  boran:55.1 | 22400 ber %0.13 rmse 4.9 aralık-dışı 3 ['yaran', 'agu', 'bozan'] sert 1 tercih 19 baskınlık-ort 21.3 — sur:48.7  yaran:46.5  agu:61.9  nisanci:54.0  otaci:41.1  bozan:41.7  alaz:51.4  boran:54.6   seçim sur:def yaran:off agu:alt nisanci:def otaci:def bozan:def alaz:alt boran:def |
| 30 | 28800 ber %0.12 rmse 6.17 aralık-dışı 5 ['sur', 'yaran', 'nisanci', 'bozan', 'boran'] sert 2 tercih 15 — sur:42.2  yaran:44.4  agu:51.8  nisanci:46.9  otaci:43.2  bozan:56.4  alaz:54.2  boran:61.0 | 22400 ber %0.09 rmse 8.38 aralık-dışı 7 ['sur', 'yaran', 'agu', 'nisanci', 'bozan', 'alaz', 'boran'] sert 11 tercih 25 baskınlık-ort 24.7 — sur:37.6  yaran:39.9  agu:59.0  nisanci:45.1  otaci:45.6  bozan:57.2  alaz:57.2  boran:58.2   seçim sur:def yaran:alt agu:alt nisanci:def otaci:alt bozan:alt alaz:alt boran:alt |
| 50 | 28800 ber %0.08 rmse 6.36 aralık-dışı 4 ['yaran', 'nisanci', 'alaz', 'boran'] sert 2 tercih 18 — sur:50.2  yaran:42.8  agu:53.0  nisanci:60.1  otaci:43.4  bozan:48.8  alaz:59.4  boran:42.3 | 22400 ber %0.06 rmse 8.08 aralık-dışı 4 ['yaran', 'nisanci', 'alaz', 'boran'] sert 6 tercih 20 baskınlık-ort 29.0 — sur:48.0  yaran:42.6  agu:57.0  nisanci:66.9  otaci:41.3  bozan:47.0  alaz:57.1  boran:40.2   seçim sur:off yaran:alt agu:alt nisanci:off otaci:def bozan:alt alaz:def boran:def |
| 65 | 28800 ber %0.04 rmse 4.86 aralık-dışı 4 ['yaran', 'otaci', 'alaz', 'boran'] sert 3 tercih 20 — sur:50.2  yaran:47.8  agu:51.3  nisanci:52.5  otaci:35.5  bozan:44.5  alaz:57.9  boran:60.4 | 22400 ber %0.08 rmse 11.21 aralık-dışı 6 ['sur', 'yaran', 'agu', 'otaci', 'bozan', 'alaz'] sert 20 tercih 29 baskınlık-ort 20.3 — sur:59.0  yaran:33.7  agu:58.8  nisanci:53.1  otaci:31.6  bozan:40.1  alaz:69.6  boran:54.2   seçim sur:off yaran:def agu:alt nisanci:alt otaci:def bozan:alt alaz:alt boran:off |

Karşılaştırma için (b)'nin kabul ölçümleri (Fable, N=200; R28 981 milyon, R29 986 milyon; `docs/fable/denge/NIHAI_R2x_HAM_OZET.json`):

| Sv | (b) R28 | (b) R29 |
|---|---|---|
| 12 | savaş 44800 rmse 1.57 aralık-dışı 0 [] sert 0 tercih 3 ber %0.25 — sur:50.5  yaran:51.4  agu:51.2  nisanci:51.0  otaci:41.5  bozan:47.1  alaz:51.9  boran:55.5 | savaş 44800 rmse 2.22 aralık-dışı 0 [] sert 0 tercih 3 ber %0.19 yayılım-ort 17.1 seçili−olağan 1.7 seçim sur:off yaran:def agu:alt nisanci:def otaci:def bozan:alt alaz:alt boran:def — sur:49.8  yaran:51.7  agu:48.0  nisanci:49.4  otaci:43.4  bozan:49.3  alaz:54.7  boran:53.8 |
| 30 | savaş 44800 rmse 0.71 aralık-dışı 0 [] sert 0 tercih 3 ber %0.09 — sur:49.3  yaran:53.3  agu:51.4  nisanci:52.4  otaci:42.5  bozan:49.0  alaz:50.6  boran:51.5 | savaş 44800 rmse 1.42 aralık-dışı 0 [] sert 0 tercih 5 ber %0.11 yayılım-ort 26.7 seçili−olağan -0.1 seçim sur:off yaran:off agu:alt nisanci:alt otaci:def bozan:def alaz:alt boran:alt — sur:50.4  yaran:50.0  agu:51.2  nisanci:52.5  otaci:42.5  bozan:50.0  alaz:51.5  boran:51.9 |
| 50 | savaş 44800 rmse 1.25 aralık-dışı 0 [] sert 0 tercih 13 ber %0.04 — sur:47.2  yaran:51.8  agu:52.8  nisanci:50.2  otaci:42.9  bozan:48.7  alaz:53.4  boran:52.9 | savaş 44800 rmse 1.72 aralık-dışı 0 [] sert 1 tercih 10 ber %0.09 yayılım-ort 32.3 seçili−olağan -1.4 seçim sur:off yaran:alt agu:def nisanci:alt otaci:alt bozan:alt alaz:alt boran:def — sur:46.9  yaran:50.1  agu:53.0  nisanci:54.0  otaci:43.5  bozan:49.7  alaz:51.9  boran:51.0 |
| 65 | savaş 44800 rmse 1.14 aralık-dışı 0 [] sert 0 tercih 9 ber %0.07 — sur:47.5  yaran:53.2  agu:53.7  nisanci:52.1  otaci:41.3  bozan:46.6  alaz:52.0  boran:53.6 | savaş 44800 rmse 3.99 aralık-dışı 2 ['nisanci', 'alaz'] sert 3 tercih 16 ber %0.05 yayılım-ort 16.2 seçili−olağan 1.4 seçim sur:off yaran:def agu:def nisanci:alt otaci:def bozan:def alaz:alt boran:off — sur:49.9  yaran:48.9  agu:56.1  nisanci:46.7  otaci:38.7  bozan:47.0  alaz:59.2  boran:53.5 |

## 6. PvE yan etkisi (önce/sonra, aynı tohum)

`test/pve/olc.mjs` (gerçek dispatch, her hücrenin ilk savaşı replay denetimli), `OFF=7900000 N=8`; önce = özgün `shared/` (609208c),
sonra = son `shared/` (74f062d; sonraki ada4e96 yalnız boş Meydan fren tablosunun ayarını değiştirir, PvE dışı). `docs/fable/kanit/kok/pve/`:

| sistem | savaş (her taraf) | hücre | birebir aynı hücre | zafer oranı önce → sonra |
|---|---|---|---|---|
| bölge aşamaları (`stage`: 4 bölge × 5 blok × olağan + kapı, 3 ekipman, 8 uzmanlık) | 6 720 | 840 | **840** | 0,8036 → 0,8036 |
| Yeraltı Ocağı zindanı (`depth`, Sv30/50/65) | 2 304 | 288 | **288** | 0,8472 → 0,8472 |
| Kül Kulesi (`kule`, kat 1–60) | 1 536 | 192 | **192** | 0,8802 → 0,8802 |

Satır karmaları (sha256) önce ve sonra aynı. Neden sıfır: (2) ve (5) yalnız `soloPvp()`'de işler; (1) yalnız sol eli boş tek el silahta
işler — PvE eşit bütçe planlarının (`PLANS_R33.json`) ve botların hepsinde sol el dolu (Sur/Otacı/Büyübozan kalkan, Ağu çift hançer);
(3) arbalet ve (4) çift el topuz bu planlarda yok. Gerçek oyuncu üzerindeki etki (yalnız ilgili eşyayı kuşananlar, bütün kiplerde):
sol eli boş tek el kullanan **+%3–5 saldırı** (Sv30 Sur, fikstür ortalaması 600 → 630); çift el topuz kullanan **−%2 saldırı** (Sv30 602 → 590);
arbalet kullanan **−%2,6 saldırı** (Sv50 631 → 615). Bu üçü bilinçli eşya dengesidir ve eşya ekranında görünür.

Eski kayıt uyumu: `node test/uyum/replay_kayit.mjs` → **1024/1024** (V11, V19, V82, V90; özet + olay akışı sha256 eşit). Birim statı savaş
kurulumunda saklandığı için eşya değeri değişikliği eski kayıtları etkilemez; motor kapıları (`v >= 91`) v≤90 yolunu değiştirmez.

## 7. Oyuncuya açık kural metinleri (TR + EN; kodda)

| yer | TR | EN (`js/i18n/en-ui.js`) |
|---|---|---|
| Eşya satırı ve Kodeks (tek el silah) | `· Tek el (sol el boşken iki elle kavranır: saldırı ve büyü ×1,5)` | `· One-handed (gripped with both hands while the off hand is empty: attack and magic ×1.5)` |
| Rehber › Eşyalar › **İki elle kavrama** | Sol el boşken sağ eldeki tek el silahı (kılıç, balta, hançer, jamadar, topuz) iki elle kavranır: silahın saldırı ve büyü değeri ×1,5 olur. Sol ele kalkan ya da ikinci bir silah takılınca kavrama biter. Çift el silahlar bu kuraldan etkilenmez. | While the off hand is empty, a one-handed main-hand weapon (sword, axe, dagger, jamadar, mace) is gripped with both hands: its attack and magic values become ×1.5. Equipping a shield or a second weapon in the off hand ends the grip. Two-handed weapons are not affected by this rule. |
| Rehber › Meydan › **Düello kuralları** | Bire bir Meydan düellosunda silah sınıfı savunmaları ortalama olarak işler: rakip hangi silahı kuşanmış olursa olsun, savunmanın yedi silah sınıfına (kılıç, balta, mızrak, hançer, ok, topuz, asa) karşı katsayılarının ortalaması kadar hasar keser. Element ve büyü dirençleri olduğu gibi işler. | In a one-on-one Arena duel, weapon-class defenses work as an average: whatever weapon the opponent wields, damage is cut by the average of the defender's coefficients against the seven weapon classes (sword, axe, spear, dagger, bow, mace, staff). Elemental and magic resistances work as usual. |
| Rehber › Meydan › **Kurulum dengesi** | Her uzmanlığın düello katsayısı o uzmanlığın olağan kurulumuna göre ayarlanır. Stat dağılımı (saldırının ya da büyünün azami cana oranı) ya da yetenek düzeni (kontrol, şifa, kalkan ve arındırma yeteneklerinin payı) olağandan belirgin biçimde ayrılan bir kurulum, olağan rakiplere karşı olağan kurulumdan daha çok kazanıyorsa, o kurulumun düello hasarı en çok yaklaşık %10 azalır ve aldığı hasar en çok yaklaşık %10 artar. Silah türü bu hesaba girmez; zayıf kurulumlar güçlendirilmez. | Each specialization's duel coefficient is tuned to its usual build. If a build whose stat distribution (attack or magic relative to max HP) or skill loadout (share of control, healing, shield and cleanse skills) clearly differs from the usual one wins more against usual opponents than the usual build does, that build deals up to about 10% less duel damage and takes up to about 10% more. Weapon type is not part of this calculation; weaker builds are not boosted. |

Arbalet ve Çift El Topuz değerleri eşya ekranında zaten görünür (statlar formülden); ek metin gerekmez. Nişancı çarpanlarının kaldırılması
gizli bir kuralın kalkmasıdır (oyuncuya yeni sınırlama yok). Sözlük denetimi: `i18n.tr()` beş metni de çeviriyor (eşya satırında
"Sv. 30 · Tek el (…×1,5) · Saldırı +37" → "Lv. 30 · One-handed (…×1.5) · Attack +37"); `test/icerik/en_anahtar.mjs`: bu değişiklikle bayatlayan
anahtar 0; `metin`, `butunluk`, `adlar` GEÇTİ; sözdizimi ve göreli import (236 modül) temiz.

## 8. Kalan uçlar: olağan dışı kurulumların birbirine karşı (görev 4)

Son mekanik + c₁₂ katsayılarıyla TURNUVA (24 kurulum, N=6, `tur_c3_L30/L50.json`; ayrıca R29 ön ölçümün sert listeleri). Sınıf kuralı
(`tools/denge/kok_uclar.py`): kurulumun bütün rakiplere ortalaması < %35 → **işlevsiz**; olağan rakiplere karşı kendi olağan kurulumundan
≥ 10 puan iyi → **baskın**; ikisi de değilse → **karşıtlık**.

| Sv | %25–75 dışı eşleşme | işlevsiz kurulumdan | baskın kurulumdan | karşıtlık |
|---|---|---|---|---|
| 30 özgün (fren kapalı) | 73 | 60 (agu/nişancı/otacı/alaz/boran "off") | 1 (**sur:off +21**) | 12 |
| 30 son | 68 | 53 (sur "alt", agu/otacı/alaz/boran "off") | **0** | 15 |
| 50 son | 101 | 69 (yaran/agu/otacı/bozan/boran "off") | 1 (bozan:alt +11, N=6 gürültü sınırında) | 31 |

* **İşlevsiz kurulum (çoğunluk):** "offense" profili (stat puanının %90'ı ana stata, hasar düzeni) büyücü ve rahiplerde ve Sv50'de Ağu/Zırh
  Yaran'da %4–32 — kök neden §3.6'daki stat oranına bağlı gizli çarpanlar (A72 büyü sıkıştırması: 12×Sv üstü büyü ~%12 değerle; A93/A94 Otacı
  gücü sıkıştırması; A68/A75/A86 can→hasar). Sur'un "alt" kurulumu (can + kontrol düzeni) %11–23: Sur'un kontrol düzeni hasar vermiyor.
  Bunlar oyuncunun kötü seçimidir; **baskın** değildir, R29 onları seçmez. Ortadan kaldırmak §3.6 çarpanlarının yeniden tasarımını ister.
* **Baskın kurulum:** son mekanikte Sur'un silah baskınlığı yok (Sv30 kılıç 42,6 / topuz 40,5; Sv50 55,4 / 57,7). Kalan tek örnek **Sv63–65
  Iron Impact** (`w:mace2:7`, birebir KO değeri: saldırı 130 + 10 yıldırım; aynı kademede Çift El Kılıç 80, Çift El Balta 85): Sur "off" R29
  Sv65'te %59–60, deneme frenini −0,147 isteyen tek silah kaynaklı hücre. Kullanıcının KO eşya listesine dokunmadım (onaylı ürün kararı);
  karar kullanıcının: Iron Impact'i 7. kademe çift el tabanından çıkarmak ya da değerini kademe formülüne yaklaştırmak.
* **Karşıtlık (sağlıklı sayılanlar):** büyücü/rahip can kurulumları → saldırı kurulumları (%79–90); Sv50 nişancı (her profil) → Sur (%79–100):
  okçu–tank uzmanlık karşıtlığı, uzmanlık katsayısının ve sert eşleşme freninin (X) işi. **Kademeye göre tersine dönen karşıtlık:** Sv29
  yaran:alt – nişancı:alt standart %88–90 / nadir %9–18 — silah değil (§3.5); katsayı ara değeri (gS↔gR) + kademeye özgü sert fren + nadir yan
  stat zarı. Sv40 sur:alt – agu:alt %94–99: silahın payı ~6; Ağu'nun Sv40–41 genel zayıflığı (R29 %36–38) — katsayı işi.
* **Ölçüm artefaktı:** nadir katmanda yan stat zarı silah tabanına bağlı (`hash(taban#kimlik)`): silah değiştiren her R29 kurulumu farklı zar
  taşır (Sv30 Sur topuz kritik +%9,6 ↔ kılıç güç +%12; Sv50 arbalet güç+savunma ↔ yay direnç+isabet). Fikstür değiştirilmediği için bu, (a)/(b)/(c)
  için aynıdır; R29 kurulum farklarını yorumlarken akılda tutulmalı.

## 9. Fren için öneri

1. **Silah imzalı gizli fren kaldırıldı** (uygulandı). Görevi mekanikte giderildi: eski tablonun frenli 354 hücresinin 106'sı Sur "off"
   (çift el topuz), 32'si Zırh Yaran "off" (çift el kılıç; Sv50–59 kolye kökü); yeni mekanikte aynı KUR ölçümü Sur için 4 seviyenin üçünde 0,
   Sv65'te yalnız Iron Impact hücresi.
2. **(c) R29'u (b)'den iyi yapmıyor** (§5): kalibrasyondan bağımsız ölçüde (seçili − olağan) eşdeğer, mutlak ölçülerde deneme kalibrasyonu
   kadar iyi. Freni tümden kaldırınca Sv30'da iki sert ihlal kalıyor (Zırh Yaran'ın can + kontrol kurulumu Sur'a karşı %89). Bu yüzden
   frenin **yalnız stat oranı + yetenek düzeni** kısmı tutuldu, **açık** kural olarak (uygulandı): `ww = 0` (silah türü hesaba girmez),
   `cap = 0,2` ln (en çok hasar ×0,905 / alınan ×1,105), Rehber › Meydan › Kurulum dengesi (TR + EN). Sv30 denemesi: tek hücre −0,028 →
   sert 0. Bu kural, uzmanlık katsayısı olağan kurulumda kalibre edildiği sürece R28 ile R29'u aynı dünyada tutmanın açık bedelidir.
3. Tablo boş bırakıldı: 54 seviye `KUR=1` ile ana oturumda (§10). Tablo boşken kural işlemez (metin "en çok" der; doğru kalır). Ana oturum
   freni hiç istemezse: `MEYDAN_KURULUM.K = {}` bırakıp Rehber'deki "Kurulum dengesi" satırını (ve `en-ui.js` karşılığını) silmeli.
4. `KUR=1` aracı düzeltildi: dik yanıtta kiriş adımı salınıyor ve son değer 0'a dönebiliyordu (`kur_d4_L30_salinim_eski_arac.json`: aynı
   koşu 0 buldu); artık ölçülmüş en iyi fren yazılır.

## 10. Ana oturum için tam kalibrasyon talimatı

Önkoşul: bu dal (`f3/b_sur`) birleştirilmiş; `MEYDAN_UZMAN.S` satırları eski mekaniğe göre (başlangıç noktası); `MEYDAN_KURULUM.K` boş.
Bütün komutlar `test/denge` içinden, kök `../../oyun-son`; en çok 2 paralel; kabul tohumları (980–986, 991–999 milyon) kalibrasyonda kullanılmaz.

```bash
cd test/denge; mkdir -p kal_uzman kal_kur
# 1) Uzmanlık katsayısı, 54 seviye (sıra önemsiz). N en az 40: deneme N=12 taze tohumda R28 rmse 3,4–6,4 verdi; N=40 Sv30'da R29 rmse 3,2.
#    Süre (yüksüz makine): seviye başına ~10–13 dk → 54 seviye 2 paralelde ~5 saat.
for L in $(seq 12 65); do
  SPEC=1 START=1 LEVEL=$L N=40 ITER=4 PITER=2 OFF=360000000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs ../../oyun-son > kal_uzman/L$L.json 2> kal_uzman/L$L.log
done
python3 -I ../../tools/denge/uzman_satir_yaz.py kal_uzman/L12.json ../../oyun-son/shared/meydan-denge.js $(for L in $(seq 13 65); do echo kal_uzman/L$L.json; done)
# 2) Açık kurulum dengesi tablosu (ww=0, cap=0,2 kaynakta), uzmanlık satırları yazıldıktan SONRA, 54 seviye (~5 dk/seviye)
for L in $(seq 12 65); do
  KUR=1 LEVEL=$L N=10 ITER=4 NQ=24 OFF=361000000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs ../../oyun-son > kal_kur/L$L.json 2> kal_kur/L$L.log
done
python3 -I ../../tools/denge/kurulum_satir_yaz.py ../../oyun-son/shared/meydan-denge.js kal_kur/L*.json
# 3) İnceltme (önerilir): 1. adımı START=1, yeni tohum tabanıyla (OFF=362000000) bir kez daha; ardından 2. adım yeniden.
# 4) Ön ölçüm (bağımsız tohum, ör. 988 milyon) ve kabul (kabul tohumları, N=200):
for L in 12 30 50 65; do
  LEVEL=$L N=200 OFF=<kabul> MIRROR=1 node r28_actual.mjs ../../oyun-son > r28_L$L.json
  OLCUM=1 LEVEL=$L N=200 NT=10 OFF=<kabul> node ../../tools/denge/meydan_kalibre.mjs ../../oyun-son > r29_L$L.json
done
python3 -I ../../tools/denge/kok_r29_ozet.py R28_HEDEFLERI.json r28_L*.json r29_L*.json   # ya da özgün r28_ozet.py / r29_ozet.sh
```

Notlar: `uzman_satir_yaz.py` 1-2-1 yumuşatma yapmaz (eski `uzman_yaz.py` beş parçalı satır biçimini desteklemiyor); yumuşatma istenirse
yazımdan önce uygulanmalı. Deneme satırlarım (`spec_c3_L*.json`, `spec_c4_L30.json`) START noktası olarak kullanılabilir. Kaynaktaki
`MEYDAN_UZMAN.S` satırlarına dokunmadım (54 seviyelik tutarlı tablo yerine 4 seviyelik yama koymamak için); bu yüzden dalın şu anki hâli
Meydan'da **kalibre edilmemiş**tir — birleştirmeden sonra 1. adım zorunlu.

## 11. Ham sonuçlar (`docs/fable/kanit/kok/`)

* `kok_*.json` / `g_*` / `gx_*` / `c_*` / `c2_*` / `yaran_*` / `pair_*`: KOK=1 ayrıştırmaları (dosya adı: uzmanlık, seviye, silahlar, kök);
  `*.log` aynı koşunun ilerleme satırları. `q*.txt` / `q*.sh`: koşu kuyrukları (tam komutlar).
* `tur_*.json`: TURNUVA matrisleri (`tur_L30_mevcut_fren0` özgün; `tur_L30_sx` bütün stat çarpanları kapalı; `tur_L30_gsx`; `tur_L30_c`,
  `tur_L30_c2` ara durumlar; `tur_c3_L30/L50` son mekanik).
* `spec_*.json`: deneme kalibrasyonları (`spec_c3_L{12,30,50,65}` N=12, `spec_c4_L30` N=40; `spec_c_*` ara durum N=6; `spec_L30_sx/gsx/c`
  deneyler). `kur_*.json`: kurulum dengesi denemeleri (`kur_d3_*` silah ağırlıksız, c₁₂ üzerinde; `kur_d4_L30` son araç).
* `ozet_olcum_*.json`, `ozet_on_*.json`: OLCUM / r28_actual ham çıktılarının eşleşme özetleri (NIHAI biçimi: `a|b|katman → [a zaferi,
  beraberlik, savaş]`, seçimler, baskınlık); `tools/denge/kok_nihai_ozet.py` ile okunur. Satır satır ham çıktılar boyut sınırı (≤1 MB)
  nedeniyle depoda yok; aynı komutlarla (q*.sh) birebir yeniden üretilir.
* `pve/`: PvE önce/sonra metin çıktıları ve `PVE_ONCE_SONRA.json` (satır karmaları).
* `patch_sx.py`, `patch_yay.py`, `patch_grip.py`, `patch_wres.py`: deney kökleri için uygulanan yamalar (grip, wres, yay kaynağa uygulandı; sx yalnız deney).
