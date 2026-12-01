# PvE ve toplu savaş — dördüncü tur (dal `f3/c_pve`)

Üçüncü turun (PVE_TOPLU_SAVAS_3.md) açık kalanları ve Köz ödülü katkı sistemi. Tohumlar: **ayar** OFF 7700000 (+ alt ofsetler
7700011 merdiven, 7710000 Sancak ikinci tur, 7720000 düşük eşya ikinci tur); **doğrulama** OFF 9700000 (+ 9700011 merdiven,
9710000 Gök Yarığı/Avcı Seferi son tablosu). Doğrulama tohumunda ayar yapılmadı: 9700000'deki ilk Gök Yarığı/Avcı Seferi
doğrulamasından sonra tablo AYAR tohumunda (7720000) inceltildi ve son tablo **yeni** doğrulama tohumu 9710000'de ölçüldü.
"Önce" kökü: `git archive 1eff446 oyun-son/shared` (/tmp/c_once). Ham sonuçlar ve küçük betikler: `kanit/pve4/` (≤ 1 MB).
Köz sistemi ayrıntısı: **KOZ_KATKI_SISTEMI.md**.

## Özet

| Madde | Durum | Kısa |
|---|---|---|
| A1 Sancak Sv 50/65 Sur/Yaran q0,8 | **düzeltildi** | Kök neden: Sur'un katkısı sabit q0,5 müttefiklerden geçiyor. Eşya duyarlı pay. 9700000 N=240: q0,8 40,8 → 55,0 ve 41,0 → 51,7; q0,3 52,1 / 48,8 (4/4 hücre %45–55) |
| A2 Gök Yarığı / Avcı Seferi Standart +4 | **büyük ölçüde** | Düşük eşya dayanıklılık payı (eşya açığında). 9710000: Gök Yarığı 88 → 25, 67 → 17; Avcı std 71 → 25, 42 → 21; Avcı Sv 30 58 → 50 (gürültü tabanı ~30, N=24) |
| A3 Kül Kulesi Boran | **düzeltildi** (Nadir +5) / **büyük ölçüde** (Nadir +7) | Kanıt: sersemletme düşman hamlelerinin ~%28'i; temiz ablasyon üstünlüğün tamamını siliyor. Muhafızlara denetim direnci 0,85. 9700011: 104 → 84,3; >110 → 107,5 |
| A4 Hisar tur sınırı | **düzeltildi** | Kök neden: dalga kuyruğunda tek kalan düşman rahibin/savaşçının Yorgunluk penceresi (60 kendi turu). Hisar'a özgü pencere [12, 24]. 9700000: 4 → 0/1152 (olc), Sv 65 rahip teşhis 18 → 4/192 |
| A5 Yan etkiler | **temiz** | stage, tier, depth, seal, clanboss (Oba Avı), akin, yemin, destan, Nöbet: önce = sonra; değişenler yalnız hedeflenen hücreler |
| B Köz katkı sistemi | **uygulandı** | Taban + tavanlı katkı bonusu, sunucu otoriteli; ekonomi 5,30 → 5,27 (0,996); yollar arası en büyük fark 70,3 → 7,0 puan |

## A1) Sancak Sv 50 / Sv 65 Sur Bekçisi ↔ Zırh Yaran, iyi eşya

**Kök neden.** `test/pve/sancak_sur_teshis.mjs` (grup_rol runCell'in aynısı + kahraman başı hasar/alınan/emilen/şifa): q0,3 → q0,8
geçişinde Sur'un aldığı hasar 24,8 bin → 37,0 bin (Bağlama/Kışkırtma ile hasarı üstüne çekiyor), Yaran'ın verdiği hasar 16,4 → 42,8 bin.
Sur'un değeri müttefiklerini korumaktan (taunt, Fedakârlık şifası, kalkan) gelir; Sancak müttefikleri ise oyuncunun eşyasından
bağımsız **hep q0,5** grup botudur (`modes.js` banner.build `groupTeam(env, p.lvl, 0.5, …)`). Yaran'ın değeri kendi hasarıdır ve
kendi eşyasıyla büyür. **Ablasyon** (ayar tohumu, N=40, aynı kurulum): müttefikler kahramanla aynı kalitede kurulunca rol Sv 50 q0,3
%36,3 / q0,8 %50,0 — eğim tersine döner; q0,5 müttefikle yeniden kurulunca %51,3 / %38,8 (özgün %53,8 / %40,0'ı tekrarlar).
Yani fark, kahramanın eşyasının müttefiklere göre göreli düzeyinden. Sv 40'ta eğim yok (q0,3 %56,5 / q0,8 %57,5; Kışkırtma Sv 45).

**Değişiklik.** `oyun-son/shared/grup.js:38–55` `GRUP_REF_IL` (q0,5 grup botunun Eşya Seviyesi, `test/pve/grup_esya_ref.mjs`,
400 tohum), `GRUP_ESYA.banner.sur = { b: üs, c: merkez }`, `grupGearFactor` = c(Sv) × clamp(Eşya Seviyesi / ref, 0,5, 1,6)^b(Sv);
`grup.js:56–58` `grupUnit(u, mode, path, il)`; `modes.js:564` banner.build oyuncu kahramanına `heroItemLevel(p, id)` verir
(müttefik/rakip botları etkilenmez). Sv 40'ta b = 0, c = 1 (değişiklik yok). Ayar: 7650000 (3. tur) eğimlerinden ilk tahmin, ayar
tohumu 7700000 (N=200) → düzeltme → 7710000 (N=200, 4/4 bantta) → Sv 65 üssü iki ayar turunun ortak eğimiyle 0,70.

**Doğrulama (OFF 9700000, N=240 çift, aynı tohum iki kökte, `grup_rol.mjs`):**

| Hücre | önce rol [%95] | sonra rol [%95] | sonra taraf | ölçüt |
|---|---|---|---|---|
| Sancak Sv 50 q0,3 | 52,7 [48,5–57,0] | 52,1 [47,6–56,6] | 49,2 | ✓ |
| Sancak Sv 50 q0,8 | **40,8** [36,4–45,2] | **55,0** [50,6–59,4] | 51,3 | ✓ (nokta bant sınırında) |
| Sancak Sv 65 q0,3 | 55,0 [50,6–59,4] | 48,8 [44,4–53,2] | 53,3 | ✓ |
| Sancak Sv 65 q0,8 | **41,0** [36,3–45,8] | **51,7** [46,9–56,4] | 49,2 | ✓ |

Öbür 52 hücre (Anıt, Sancak Sv 40, öbür çiftler) kod yolu gereği değişmez (Eşya Seviyesi yalnız Sur'un Sancak payına girer; b = 0 olan
Sv 40'ta çarpan tam 1). Sonuç: 3. turun ölçümüyle birlikte **56/56** hücre ölçütte (3. turda karşılanmayan iki hücre bantta). Kanıt: `kanit/pve4/a1_*`.

## A2) Gök Yarığı Sv 50/65 ve Avcı Seferi standart rota, Standart +4

**Kök neden.** `test/pve/teshis.mjs` (Gök Yarığı Sv 50 Standart +4, N=16): Ağu 39 turda, Büyübozan 51 turda ölüyor (alınan 6,5 bin /
8,3 bin), Sur 96 turda 12,2 bin alıp sağ kalıyor. İki mod da arada can dolmayan çok dalgalı yıpratma; Nadir +5 ve üstünde her yol
%96–100, Standart +4'te düşük can/savunmalı yollar dalga 2–3'te ölüyor. Fark eşyaya bağlı: tek bir seviye çarpanı Nadir +5'i bozmadan
Standart +4'ü kapatamaz.

**Değişiklik.** `oyun-son/shared/solo.js:127–140` `SOLO.lowGear` (rift, well; yol × Sv düğümü) ve `lowGearIL` (Standart +4 / Nadir +5
Eşya Seviyesi düğümleri, `PLANS_R33` planlarından); `solo.js:176–182` `lowGearHero`: çarpan can ve savunmaya, yalnız eşya açığında
(Eşya Seviyesi Standart +4 düzeyindeyse tam, Nadir +5 düzeyine doğru doğrusal olarak 1). `modes.js:230` (Avcı Seferi yalnız standart
rota; derin rota kendi `wellDeep` tablosunda) ve `modes.js:367` (Gök Yarığı). Değerler hücrenin 8 yol ortalamasını **korur** (zayıf
yollar > 1, Standart +4'te de %80–100 geçen savaşçılar < 1); ayar: F ∈ {0,85; 1; 1,2; 1,45} (7700000, N=24) ve ×{0,94; 1; 1,06}
inceltme (7720000, N=48), alt sınır 0,85 (ölçülen aralık dışına çıkılmadı). `test/pve/ayar_dusuk_esya.mjs`.

**Doğrulama (OFF 9710000 — yeni doğrulama tohumu, N=24, `olc.mjs` aynı tohum iki kökte), Standart +4 zafer %:**

| Hücre | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran | yayılım | ort. |
|---|---|---|---|---|---|---|---|---|---|---|
| Gök Yarığı Sv 50 önce | 83,3 | 87,5 | 8,3 | 33,3 | 29,2 | 0 | 50 | 37,5 | **88** | 41,1 |
| Gök Yarığı Sv 50 sonra | 41,7 | 37,5 | 29,2 | 33,3 | 37,5 | 29,2 | 50 | 54,2 | **25** | 39,1 |
| Gök Yarığı Sv 65 önce | 100 | 95,8 | 66,7 | 87,5 | 79,2 | 33,3 | 50 | 37,5 | **67** | 68,8 |
| Gök Yarığı Sv 65 sonra | 87,5 | 83,3 | 75 | 70,8 | 70,8 | 75 | 75 | 79,2 | **17** | 77,1 |
| Avcı std Sv 30 önce | 79,2 | 83,3 | 75 | 25 | 29,2 | 37,5 | 58,3 | 25 | **58** | 51,6 |
| Avcı std Sv 30 sonra | 54,2 | 16,7 | 37,5 | 66,7 | 54,2 | 50 | 50 | 45,8 | **50** | 46,9 |
| Avcı std Sv 50 önce | 79,2 | 62,5 | 58,3 | 29,2 | 50 | 8,3 | 62,5 | 50 | **71** | 50,0 |
| Avcı std Sv 50 sonra | 58,3 | 50 | 54,2 | 37,5 | 50 | 50 | 62,5 | 41,7 | **25** | 50,5 |
| Avcı std Sv 65 önce | 100 | 95,8 | 75 | 58,3 | 95,8 | 100 | 83,3 | 66,7 | **42** | 84,4 |
| Avcı std Sv 65 sonra | 100 | 95,8 | 91,7 | 83,3 | 79,2 | 83,3 | 87,5 | 83,3 | **21** | 88,0 |

Nadir +5 / Nadir +7 ve derin rota: zafer oranları aynı (Sv 65 Nadir +5'te Eşya Seviyesi 126 < 128 olan üç hücrede yalnız ortalama tur
±0,3). İlk tablo 9700000'de (aynı tohumla) Gök Yarığı Sv 50 79 → 50, Sv 65 54 → 42 vermişti; inceltme ayar tohumunda yapıldı.
**Kalan:** Avcı Sv 30'da Yaran %16,7 (ayarda %58–88): iki ayar turu da Yaran'ı düşürmeyi önermişti, doğrulamada fazla düştü; N=24'te
8 hücrenin yayılımının gürültü tabanı ~30 puan. Daha büyük N ile bir ayar turu önerilir (ayar tohumunda). Kanıt: `kanit/pve4/a2_*`.

## A3) Kül Kulesi'nde Boran üstünlüğü

**Kanıt (sersemletme).** `test/pve/kule_kontrol.mjs oran` (ayar tohumu, Nadir +5, N=16, olay akışındaki tur atlamaları): Boran
düşman hamlelerinin kat 70'te %29,9'unu, kat 90'da %27,3'ünü kaybettiriyor; öbür yedi yol %0. **Temiz ablasyon:** kule muhafızlarına
tam denetim bağışıklığı (ccRes 1; zar aynı çekilir, yalnız tutmaz) → Boran %50 katı Nadir +5 105,7 → 78,8, Nadir +7 >110 → 95,7
(öbür yollar 68–104): üstünlüğün tamamı denetimden. Zincirleme kilit değil: "hamle kaybeden birim bir sonraki hamlesine kadar
bağışık" denemesi yalnız 105,7 → 102,5 (geri alındı). Neden kulede: kat ölçeği yaratık saldırısını katla büyütür; yüksek katlar
hayatta kalma yarışıdır ve hamle kaybettirmek gelen hasarı aynı oranda keser (~%40 etkili can; bölgelerdeki hasar yarışında değil).
3. turun yıldırım zayıflığı payı (`kulePath.boran.mag 0,91`) ayrı ve korunuyor.

**Değişiklik.** `oyun-son/shared/kule.js:21–29` `KULE.ccRes = 0,85`; `kule.js:44, 49` her kule yaratığı ve adsız bu direnci taşır
(Avcı Seferi kaptanlarındaki `ccRes 0,4` ile aynı mekanizma; motor değişmedi, dalga savaş kaydına yazılır). Ayar (7700011, N=16,
Boran %50 katı N+5 / N+7): 0,4 → 103,8 / >110; 0,6 → 101,1 / >110; 0,8 → 86 / 108,3; 0,9 → 83,3 / 105,6.

**Doğrulama (merdiven, OFF 9700011, N=16, %50 katı):**

| | sur | yaran | agu | nisanci | otaci | bozan | alaz | boran önce → sonra |
|---|---|---|---|---|---|---|---|---|
| Nadir +5 | 75 | 84,4 | 70 | 75 | 73,3 | 71,4 | 87,1 | **104 → 84,3** |
| Nadir +7 | 92,9 | 97,5 | 84 | 88,3 | 82,2 | 82,7 | 100 | **>110 → 107,5** |

Öbür yollar bayt bayt aynı. Tek kat ölçümü (`olc kule`, 9700000, N=24): yalnız Boran satırları değişti (Standart +4 kat 30 %83 → %67,
kat 40 %8 → %0). **Kalan:** Nadir +7'de Boran hâlâ en üstte (107,5; Alazcı 100). Boran en iyi denetimci kalır (sınıf kimliği).

## A4) Hisar Kuşatması: tur sınırı

**Kök neden.** `test/pve/hisar_teshis.mjs` (ayar tohumu, Sv 65 rahipler, N=48): tur sınırına dayanan her savaşta dalganın son düşmanı
tek kalmış bir rahip ya da savaşçı; kahraman canı yüksek (%60–100), dalga turları 100–150. v91 Yorgunluk (`battle.js` DAMP_AT 20,
DAMP_LEN 40) şifayı birimin kendi turuyla söndürür; iki birimlik kuyrukta düşman kendi 60. turuna ~120 savaş turunda varıyor, dört
dalga 300 turluk ortak bütçeye sığmıyordu. Kilitlenme yok (şifa sonunda söner), ama süre bitiyor.

**Değişiklik.** Kipe özgü Yorgunluk penceresi: `battle.js:110–111` (v91, kurulumdan `damp`), `battle.js:212` `dampOf`;
`modes.js` `setupOf` `damp`; `modes.js:142` `SIEGE_DAMP = [12, 24]`, `modes.js:589` Hisar kurulumu (kayda yazılır). Sancak, Anıt,
Destan varsayılan pencerede. Sınıf kimliği korunur: şifa dalganın ilk 12 kendi turunda tamdır, 36. turda söner (iki taraf için aynı).
Ayar (7700000, N=24, 1152 savaş, `test/pve/ayar_hisar_yorgunluk.mjs`): tur sınırı yok 9 → [12,24] 1 → [10,20] 1; zafer oranları
çoğu hücrede aynı. Tur sınırında sonuç: geçilen dalgaların puanı yazılır, zafer artısı yok — yenilgiyle aynı ve süreye bağlı
skorla tutarlı (değiştirilmedi).

**Doğrulama (OFF 9700000):** `olc siege` N=24: tur sınırı **4 → 0 / 1152**; zafer farkları hücre başına ≤ 12,5 puan, iki yönde
(Sv 50 q0,8 Sur 41,7 → 54,2, Otacı 66,7 → 58,3 …; N=24 gürültü düzeyi). `hisar_teshis` Sv 65 Otacı/Büyübozan N=48: tur sınırı
**18 → 4 / 192**; zafer Otacı q0,8 44 → 52, Büyübozan q0,8 50 → 60, q0,3 4 → 2 / 2 → 0. Kalan 4'ü 4. dalgada (q0,75 dört
kahraman) yavaş hasar; kalıcı kilit değil.

## A5) Yan etki denetimi (aynı tohum iki kökte; `test/pve/yan_karsilastir.py`)

OFF 9700000 (`olc.mjs`; stage/tier N=16, baskin/clanboss N=16, öbürleri N=24), merdiven 9700011, Taş Yemini/Destan `olc_f.mjs`,
Kristal Nöbeti `nobet_solo.mjs` (Sv 50/65) ve `nobet_coop.mjs` (Sv 50/65, q0,3/0,55):

| Sistem | Satır | Sonuç |
|---|---|---|
| Bölge aşamaları (stage) | 840 | **aynı** |
| Çetin/Yaman kademe (tier) | 480 | **aynı** |
| Yeraltı Ocağı (depth) | 288 | **aynı** |
| Mühürlü Oda (seal) | 72 | **aynı** |
| Oba Avı (clanboss) | 144 | **aynı** |
| Akın | 72 | **aynı** |
| Taş Yemini | 96 | **aynı** |
| Destan | 276 | **aynı** |
| Kristal Nöbeti tek / ortak oda | 48 / 12 | **aynı** (çıktı dosyaları kök alanı dışında bayt bayt aynı) |
| Dünya Baskını | 48 | hasar, akçe, zafer **aynı**; yalnız Köz alanları (yeni kural; `olc` her savaşı yeni oyuncuyla koştuğu için birikim 1'e varmaz, beklenen Köz `koz_olc.mjs` ile) |
| Kül Kulesi | 192 + merdiven 16 | yalnız Boran satırları |
| Gök Yarığı / Avcı Seferi | 48 / 144 | yalnız Standart +4 satırları (+ Sv 65 N+5 üç hücrede tur ±0,3) |
| Hisar | 48 | tur sınırı 4 → 0; zafer ≤ 12,5 puan iki yönde |
| Sancak | — | yalnız Sur kahramanı (A1) |

**Meydan değişmezliği:** `node test/pve/meydan_degismez.mjs /tmp/c_once/oyun-son oyun-son` → **GEÇTİ**, 500 Meydan/Canlı Meydan savaşı bayt bayt aynı (fark 0; `kanit/pve4/meydan_degismez.txt`).
**Eski kayıtlar:** `node test/uyum/replay_kayit.mjs` → **1024/1024** (hata 0).
**65. seviye süresi** (`PATHS=sur,agu,otaci,alaz TIERS=0,1,2,3 POLICY_CAP=70 SEED_OFFSET=966000001 DAYS=60 STOP_AT_65=1`):
önce → sonra, gün (kademe ortalaması sur/agu/otaci/alaz): kademe 0 39,25 → 39,25; kademe 1 36,50 → 36,25; kademe 2 30,50 → 30,75;
kademe 3 27,25 → 27,25. Tek hücre farkları ≤ 1 gün, **bir istisna: Ağu kademe 1 39 → 37 gün (−2)**; Ağu kademe 2 32 → 33, Otacı
kademe 1 36 → 37. Ağu'nun Standart eşyalı Gök Yarığı/Avcı Seferi payının (A2) yan etkisi olması olası; kanıtlanmadı (tek tohum,
yörüngedeki her farklı savaş sonucu sonrakileri kaydırır). XP ayarı ayrı görevde. `kanit/pve4/xp_once.txt`, `xp_sonra.txt`.
**`bash test/calistir.sh`** (tarayıcısız): **TÜMÜ GEÇTİ** (30 adım GEÇTİ + 1 rapor, çıkış 0; yeni `birim/katki` ve `guvenlik.test` f) dahil; `kanit/pve4/calistir_ozet.txt`)

## B) Köz katkı sistemi

Ayrıntı **KOZ_KATKI_SISTEMI.md**. Özet: `oyun-son/shared/katki.js` (yeni; olay toplayıcı + pay formülü), `battle.js:106–109,
1164–1169, 1187` (v91 `kz` notu `mit`), `game.js:252–264` (sunucu tekrarına bağlı toplayıcı; settle'a ayrı argüman), `modes.js:534,
541–548` (baskın kurulumu ve Köz payı birikimi; kz'siz eski savaş eski eşikle), `state.js:27–28` (`kozp`), `ui-baskin.js:47–60`,
`ui-battle.js:279`, `css/temel.css` (.bk-katki, .bk-kural), `i18n/en-ui.js:600–605`. Testler: `test/birim/katki.mjs` (30/30),
`test/sunucu/guvenlik.test.mjs` f). Doğrulama (9700000, 4 608 savaş): toplam beklenen Köz 5,30 → 5,27 (%−0,6), yollar arası en büyük
fark 70,3 → 7,0 puan (hedef ≤ 10 tuttu). Duyarlılık: yalnız Standart +4 / Nadir +7 ağırlığında toplam 7,68 → 5,17 (±%5 dışında;
Köz yüksek eşyadan orta eşyaya kaydı, belgede).

## Commitler
`git log 1eff446..HEAD` (dal f3/c_pve).
