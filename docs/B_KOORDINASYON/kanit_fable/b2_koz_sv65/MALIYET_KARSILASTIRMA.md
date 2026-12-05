# B2/K1 — Köz Sv65 Nadir +7/+5: resmî fikstür ↔ tekdüze kuşanım maliyet karşılaştırması

Üretici: `tools/denge/koz_sv65_maliyet.mjs` (salt ölçüm; N=200.000 örnek/kuşanım, tohum 1373000003). Ham sonuç: `maliyet_karsilastirma.json`.
Girdi: `test/pve/PLANS_R33.json` (sha256 `fa737548c4f2b6fc…`), `oyun-son/shared/items.js` (sha256 `2590d745f8df622f…`).
Bu belge TEŞHİSTİR; resmî fikstür, H1, kabul bandı ve hiçbir oyun kuralı değiştirilmemiştir.

## 1. Tanımlar

- **Resmî "Nadir +7"** = `PLANS_R33.json` `rare7` planı (eşit bütçe planı; her parça +7 DEĞİL). **Resmî "Nadir +5"** = aynı planın `min(5, artı)` kırpılmışı (`test/pve/ortak.mjs` `oyuncu()`).
- **Tekdüze +7 / +5** = `test/pve/b2_koz_tekduze.mjs`: aynı taban ve derece, her parçaya doğrudan +7 / +5 yazılır (Örs tavanı denetlenmez).
- **Yasal +7 / +5** = tekdüzenin Örs'te gerçekten yapılabilen karşılığı: artı = `min(hedef, maxPlusOf)`.
- **Bütçe** = planın `targetA` / `targetS` alanı: **1.571.102 akçe** (taş akçe karşılığı dahil) ve **146,11 İnce Bileği Taşı** (= 4.383 toz). Bu, 12 yuvalı Yaran/Nişancı tam yasal Nadir +7 kuşanımının BEKLENEN maliyetidir.
- Maliyet = `refPrice` (taban eşya) + Örs ücreti (`upFee`) + taş × 800 akçe. Köz, Muska, sis ve halk/klan indirimi yok (fikstür tanımıyla aynı).
- Örs kuralı (items.js): +5'e kadar başarısızlıkta eşya aynı kalır; +6 ve üstünde başarısız deneme bir artı düşürür (+5 altına inmez); kırılma yok.

## 2. Yuva yuva kuşanım (Nadir, derece 1; hepsi kademe 7 tabanı)

| Uzmanlık | Yuva | Resmî +7 artıları (yuva sırasıyla) | Resmî +5 | Örs tavanı < 7 olan yuvalar |
|---|---:|---|---|---|
| sur | 13 | helm +7, chest +7, legs +7, gloves +7, boots +7, ear1 +4, ear2 +4, neck +1, ring1 +2, ring2 +1, belt +5, wr +7, wl +7 | +5 +5 +5 +5 +5 +4 +4 +1 +2 +1 +5 +5 +5 | ear1 (Crystal Earring, tavan +5), ear2 (Crystal Earring, tavan +5), neck (Red Dragon Necklace, tavan +2), ring1 (Diamond Ring, tavan +2), ring2 (Diamond Ring, tavan +2) |
| yaran | 12 | helm +7, chest +7, legs +7, gloves +7, boots +7, ear1 +5, ear2 +5, neck +2, ring1 +2, ring2 +2, belt +7, wr +7 | +5 +5 +5 +5 +5 +5 +5 +2 +2 +2 +5 +5 | ear1 (Crystal Earring, tavan +5), ear2 (Crystal Earring, tavan +5), neck (Red Dragon Necklace, tavan +2), ring1 (Diamond Ring, tavan +2), ring2 (Diamond Ring, tavan +2) |
| agu | 13 | helm +5, chest +7, legs +7, gloves +7, boots +7, ear1 +4, ear2 +4, neck +1, ring1 +1, ring2 +2, belt +7, wr +7, wl +7 | +5 +5 +5 +5 +5 +4 +4 +1 +1 +2 +5 +5 +5 | ear1 (Crystal Earring, tavan +5), ear2 (Crystal Earring, tavan +5), neck (Red Dragon Necklace, tavan +2), ring1 (Diamond Ring, tavan +2), ring2 (Diamond Ring, tavan +2) |
| nisanci | 12 | helm +7, chest +7, legs +7, gloves +7, boots +7, ear1 +5, ear2 +5, neck +2, ring1 +2, ring2 +2, belt +7, wr +7 | +5 +5 +5 +5 +5 +5 +5 +2 +2 +2 +5 +5 | ear1 (Crystal Earring, tavan +5), ear2 (Crystal Earring, tavan +5), neck (Red Dragon Necklace, tavan +2), ring1 (Diamond Ring, tavan +2), ring2 (Diamond Ring, tavan +2) |
| otaci | 13 | helm +7, chest +7, legs +7, gloves +7, boots +7, ear1 +4, ear2 +4, neck +1, ring1 +1, ring2 +2, belt +7, wr +7, wl +5 | +5 +5 +5 +5 +5 +4 +4 +1 +1 +2 +5 +5 +5 | ear1 (Crystal Earring, tavan +5), ear2 (Crystal Earring, tavan +5), neck (Red Dragon Necklace, tavan +2), ring1 (Diamond Ring, tavan +2), ring2 (Diamond Ring, tavan +2) |
| bozan | 13 | helm +7, chest +7, legs +7, gloves +7, boots +7, ear1 +4, ear2 +4, neck +1, ring1 +1, ring2 +2, belt +5, wr +7, wl +7 | +5 +5 +5 +5 +5 +4 +4 +1 +1 +2 +5 +5 +5 | ear1 (Crystal Earring, tavan +5), ear2 (Crystal Earring, tavan +5), neck (Red Dragon Necklace, tavan +2), ring1 (Diamond Ring, tavan +2), ring2 (Diamond Ring, tavan +2) |
| alaz | 12 | helm +7, chest +7, legs +5, gloves +7, boots +7, ear1 +5, ear2 +7, neck +5, ring1 +6, ring2 +7, belt +5, wr +5 | +5 +5 +5 +5 +5 +5 +5 +5 +5 +5 +5 +5 | yok |
| boran | 12 | helm +6, chest +6, legs +6, gloves +7, boots +7, ear1 +7, ear2 +6, neck +6, ring1 +7, ring2 +7, belt +5, wr +5 | +5 +5 +5 +5 +5 +5 +5 +5 +5 +5 +5 +5 | yok |

## 3. Maliyet (beklenen değer kesin; yüzdelikler örnekleme)

| Uzmanlık | Kuşanım | Yasal mı | E[akçe] | E[taş] | P50 akçe | P90 akçe | P99 akçe | E[deneme] | P(≥1 düşme) | Bütçeden kalan (E) | P(akçe+taş ≤ bütçe) |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| sur | resmi7 | evet | 1.574.070 | 146,0 | 1.530.400 | 2.030.720 | 2.554.240 | 89,0 | 99,6% | -2.968 | 54,7% |
| sur | resmi5 | evet | 410.100 | 47,5 | 408.000 | 441.600 | 480.480 | 47,5 | 0,0% | 1.161.003 | 100,0% |
| sur | tekduze7 | HAYIR (5 yuva) | 2.618.062 | 244,7 | 2.577.520 | 3.210.400 | 3.835.360 | 138,8 | 100,0% | -1.046.960 | 0,0% |
| sur | tekduze5 | HAYIR (3 yuva) | 553.292 | 61,7 | 549.680 | 593.040 | 636.720 | 61,7 | 0,0% | 1.017.810 | 100,0% |
| sur | yasal7 | evet | 1.781.255 | 164,5 | 1.738.640 | 2.272.640 | 2.822.560 | 99,3 | 99,8% | -210.153 | 30,5% |
| sur | yasal5 | evet | 451.003 | 51,9 | 447.680 | 487.040 | 527.200 | 51,9 | 0,0% | 1.120.099 | 100,0% |
| yaran | resmi7 | evet | 1.571.102 | 146,1 | 1.526.400 | 2.030.400 | 2.555.040 | 89,1 | 99,6% | 0 | 55,2% |
| yaran | resmi5 | evet | 407.132 | 47,6 | 404.000 | 440.880 | 479.760 | 47,6 | 0,0% | 1.163.970 | 100,0% |
| yaran | tekduze7 | HAYIR (5 yuva) | 2.407.910 | 226,3 | 2.365.520 | 2.974.480 | 3.583.360 | 128,6 | 100,0% | -836.807 | 0,3% |
| yaran | tekduze5 | HAYIR (3 yuva) | 509.421 | 57,5 | 506.240 | 547.600 | 588.960 | 57,5 | 0,0% | 1.061.682 | 100,0% |
| yaran | yasal7 | evet | 1.571.102 | 146,1 | 1.526.560 | 2.028.000 | 2.552.960 | 89,1 | 99,6% | 0 | 55,1% |
| yaran | yasal5 | evet | 407.132 | 47,6 | 404.000 | 441.040 | 480.000 | 47,6 | 0,0% | 1.163.970 | 100,0% |
| agu | resmi7 | evet | 1.574.070 | 146,0 | 1.530.560 | 2.029.920 | 2.553.600 | 89,0 | 99,6% | -2.968 | 54,7% |
| agu | resmi5 | evet | 410.100 | 47,5 | 408.000 | 441.600 | 480.480 | 47,5 | 0,0% | 1.161.003 | 100,0% |
| agu | tekduze7 | HAYIR (5 yuva) | 2.618.062 | 244,7 | 2.574.880 | 3.212.320 | 3.844.480 | 138,8 | 100,0% | -1.046.960 | 0,0% |
| agu | tekduze5 | HAYIR (3 yuva) | 553.292 | 61,7 | 549.680 | 593.040 | 635.680 | 61,7 | 0,0% | 1.017.810 | 100,0% |
| agu | yasal7 | evet | 1.781.255 | 164,5 | 1.736.800 | 2.267.360 | 2.812.000 | 99,3 | 99,8% | -210.153 | 30,5% |
| agu | yasal5 | evet | 451.003 | 51,9 | 447.680 | 487.040 | 526.960 | 51,9 | 0,0% | 1.120.099 | 100,0% |
| nisanci | resmi7 | evet | 1.571.102 | 146,1 | 1.526.320 | 2.028.240 | 2.551.760 | 89,1 | 99,6% | 0 | 55,2% |
| nisanci | resmi5 | evet | 407.132 | 47,6 | 404.000 | 440.880 | 480.240 | 47,6 | 0,0% | 1.163.970 | 100,0% |
| nisanci | tekduze7 | HAYIR (5 yuva) | 2.407.910 | 226,3 | 2.364.320 | 2.975.120 | 3.580.480 | 128,6 | 100,0% | -836.807 | 0,3% |
| nisanci | tekduze5 | HAYIR (3 yuva) | 509.421 | 57,5 | 506.240 | 547.600 | 588.720 | 57,5 | 0,0% | 1.061.682 | 100,0% |
| nisanci | yasal7 | evet | 1.571.102 | 146,1 | 1.528.320 | 2.030.480 | 2.558.080 | 89,1 | 99,6% | 0 | 54,9% |
| nisanci | yasal5 | evet | 407.132 | 47,6 | 404.000 | 440.880 | 479.760 | 47,6 | 0,0% | 1.163.970 | 100,0% |
| otaci | resmi7 | evet | 1.574.070 | 146,0 | 1.531.200 | 2.032.640 | 2.559.360 | 89,0 | 99,6% | -2.968 | 54,7% |
| otaci | resmi5 | evet | 410.100 | 47,5 | 408.000 | 441.600 | 480.480 | 47,5 | 0,0% | 1.161.003 | 100,0% |
| otaci | tekduze7 | HAYIR (5 yuva) | 2.618.062 | 244,7 | 2.576.800 | 3.211.680 | 3.843.440 | 138,8 | 100,0% | -1.046.960 | 0,0% |
| otaci | tekduze5 | HAYIR (3 yuva) | 553.292 | 61,7 | 549.680 | 593.040 | 636.720 | 61,7 | 0,0% | 1.017.810 | 100,0% |
| otaci | yasal7 | evet | 1.781.255 | 164,5 | 1.738.000 | 2.272.560 | 2.816.480 | 99,3 | 99,8% | -210.153 | 30,5% |
| otaci | yasal5 | evet | 451.003 | 51,9 | 447.680 | 487.040 | 527.200 | 51,9 | 0,0% | 1.120.099 | 100,0% |
| bozan | resmi7 | evet | 1.574.070 | 146,0 | 1.530.560 | 2.030.720 | 2.567.840 | 89,0 | 99,6% | -2.968 | 54,7% |
| bozan | resmi5 | evet | 410.100 | 47,5 | 408.000 | 441.600 | 480.480 | 47,5 | 0,0% | 1.161.003 | 100,0% |
| bozan | tekduze7 | HAYIR (5 yuva) | 2.618.062 | 244,7 | 2.574.400 | 3.210.880 | 3.839.120 | 138,8 | 100,0% | -1.046.960 | 0,0% |
| bozan | tekduze5 | HAYIR (3 yuva) | 553.292 | 61,7 | 549.680 | 593.040 | 635.680 | 61,7 | 0,0% | 1.017.810 | 100,0% |
| bozan | yasal7 | evet | 1.781.255 | 164,5 | 1.736.800 | 2.270.640 | 2.825.120 | 99,3 | 99,8% | -210.153 | 30,5% |
| bozan | yasal5 | evet | 451.003 | 51,9 | 447.680 | 487.040 | 526.960 | 51,9 | 0,0% | 1.120.099 | 100,0% |
| alaz | resmi7 | evet | 1.573.852 | 145,2 | 1.531.840 | 1.998.240 | 2.512.000 | 94,7 | 99,2% | -2.750 | 55,0% |
| alaz | resmi5 | evet | 535.096 | 57,5 | 529.440 | 574.080 | 618.720 | 57,5 | 0,0% | 1.036.006 | 100,0% |
| alaz | tekduze7 | evet | 2.530.474 | 226,3 | 2.486.880 | 3.125.120 | 3.753.760 | 128,6 | 100,0% | -959.372 | 0,3% |
| alaz | tekduze5 | evet | 535.096 | 57,5 | 529.440 | 574.080 | 618.720 | 57,5 | 0,0% | 1.036.006 | 100,0% |
| alaz | yasal7 | evet | 2.530.474 | 226,3 | 2.484.960 | 3.121.920 | 3.757.280 | 128,6 | 100,0% | -959.372 | 0,3% |
| alaz | yasal5 | evet | 535.096 | 57,5 | 529.440 | 574.080 | 618.720 | 57,5 | 0,0% | 1.036.006 | 100,0% |
| boran | resmi7 | evet | 1.571.837 | 144,5 | 1.530.240 | 1.967.200 | 2.437.440 | 95,4 | 98,2% | -735 | 55,7% |
| boran | resmi5 | evet | 535.096 | 57,5 | 529.440 | 574.080 | 618.720 | 57,5 | 0,0% | 1.036.006 | 100,0% |
| boran | tekduze7 | evet | 2.530.474 | 226,3 | 2.488.640 | 3.125.280 | 3.761.440 | 128,6 | 100,0% | -959.372 | 0,3% |
| boran | tekduze5 | evet | 535.096 | 57,5 | 529.440 | 574.080 | 618.720 | 57,5 | 0,0% | 1.036.006 | 100,0% |
| boran | yasal7 | evet | 2.530.474 | 226,3 | 2.487.360 | 3.128.320 | 3.759.040 | 128,6 | 100,0% | -959.372 | 0,3% |
| boran | yasal5 | evet | 535.096 | 57,5 | 529.440 | 574.080 | 618.720 | 57,5 | 0,0% | 1.036.006 | 100,0% |

Not: `tekduze7/5` satırlarında "HAYIR" olan kuşanımların maliyeti VARSAYIMSALDIR (Örs tavanı yok sayılarak genel olasılık tablosuyla hesaplandı); oyunda bu eşyalar Örs'te üretilemez, gerçek maliyeti tanımsızdır.

## 4. Oranlar ve farkı yaratan yuvalar

| Uzmanlık | Yasal +7 / Resmî +7 (E akçe) | (E taş) | (P90 akçe) | Tekdüze +7 tavansız / Resmî +7 | Tekdüze +5 tavansız / Resmî +5 | +5→+7 artış maliyeti: resmî / yasal / tavansız | Farkı yaratan yuvalar (resmî artı → yasal tekdüze) |
|---|---:|---:|---:|---:|---:|---|---|
| sur | 1,132× | 1,126× | 1,119× | 1,663× | 1,349× | 1.163.970 / 1.330.252 / 2.064.770 | ear1 +4→+5 (17.412), ear2 +4→+5 (17.412), neck +1→+2 (3.040), ring2 +1→+2 (3.040), belt +5→+7 (166.281) |
| yaran | 1,000× | 1,000× | 0,999× | 1,533× | 1,251× | 1.163.970 / 1.163.970 / 1.898.489 | yok (resmî = yasal tavan) |
| agu | 1,132× | 1,126× | 1,117× | 1,663× | 1,349× | 1.163.970 / 1.330.252 / 2.064.770 | helm +5→+7 (166.281), ear1 +4→+5 (17.412), ear2 +4→+5 (17.412), neck +1→+2 (3.040), ring1 +1→+2 (3.040) |
| nisanci | 1,000× | 1,000× | 1,001× | 1,533× | 1,251× | 1.163.970 / 1.163.970 / 1.898.489 | yok (resmî = yasal tavan) |
| otaci | 1,132× | 1,126× | 1,118× | 1,663× | 1,349× | 1.163.970 / 1.330.252 / 2.064.770 | ear1 +4→+5 (17.412), ear2 +4→+5 (17.412), neck +1→+2 (3.040), ring1 +1→+2 (3.040), wl +5→+7 (166.281) |
| bozan | 1,132× | 1,126× | 1,118× | 1,663× | 1,349× | 1.163.970 / 1.330.252 / 2.064.770 | ear1 +4→+5 (17.412), ear2 +4→+5 (17.412), neck +1→+2 (3.040), ring1 +1→+2 (3.040), belt +5→+7 (166.281) |
| alaz | 1,608× | 1,558× | 1,562× | 1,608× | 1,000× | 1.038.756 / 1.995.378 / 1.995.378 | legs +5→+7 (166.281), ear1 +5→+7 (166.281), neck +5→+7 (166.281), ring1 +6→+7 (125.215), belt +5→+7 (166.281), wr +5→+7 (166.281) |
| boran | 1,610× | 1,567× | 1,590× | 1,610× | 1,000× | 1.036.741 / 1.995.378 / 1.995.378 | helm +6→+7 (125.215), chest +6→+7 (125.215), legs +6→+7 (125.215), ear2 +6→+7 (125.215), neck +6→+7 (125.215), belt +5→+7 (166.281), wr +5→+7 (166.281) |

## 5. Duyarlılık (yalnız yasal kuşanımlar)

| Uzmanlık | Kuşanım | E[akçe] Kragmir (Örs −%10) | Her riskli denemede Muska: E[akçe] | E[taş] | gereken Muska (beklenen) |
|---|---|---:|---:|---:|---:|
| sur | resmi7 | 1.430.723 | 1.222.722 | 117,5 | 15,6 |
| sur | yasal7 | 1.618.663 | 1.379.715 | 131,9 | 17,8 |
| yaran | resmi7 | 1.427.865 | 1.219.754 | 117,6 | 15,6 |
| yaran | yasal7 | 1.427.865 | 1.219.754 | 117,6 | 15,6 |
| agu | resmi7 | 1.430.723 | 1.222.722 | 117,5 | 15,6 |
| agu | yasal7 | 1.618.663 | 1.379.715 | 131,9 | 17,8 |
| nisanci | resmi7 | 1.427.865 | 1.219.754 | 117,6 | 15,6 |
| nisanci | yasal7 | 1.427.865 | 1.219.754 | 117,6 | 15,6 |
| otaci | resmi7 | 1.430.723 | 1.222.722 | 117,5 | 15,6 |
| otaci | yasal7 | 1.618.663 | 1.379.715 | 131,9 | 17,8 |
| bozan | resmi7 | 1.430.723 | 1.222.722 | 117,5 | 15,6 |
| bozan | yasal7 | 1.618.663 | 1.379.715 | 131,9 | 17,8 |
| alaz | resmi7 | 1.430.389 | 1.272.696 | 120,8 | 13,3 |
| alaz | yasal7 | 2.297.838 | 1.928.163 | 177,5 | 26,7 |
| boran | resmi7 | 1.428.517 | 1.320.874 | 124,1 | 11,1 |
| boran | yasal7 | 2.297.838 | 1.928.163 | 177,5 | 26,7 |

Uğur Muskası'nın akçe fiyatı yoktur (yakut/klan/etkinlik/düşüm kaynaklı); bütçeye akçe olarak eklenemez. Muska satırı yalnız bilgi içindir.

## 6. Sonuç

1. **Teşhisteki tekdüze +7 kuşanımı 6/8 uzmanlıkta (sur, yaran, agu, nisanci, otaci, bozan) YASAL DEĞİLDİR.** Bu uzmanlıkların takıları özel tabanlıdır: Crystal Earring Örs tavanı +5, Red Dragon Necklace ve Diamond Ring tavanı +2. `anvil.upgrade` bu tavanın üstüne basmayı reddeder (`max-plus`); teşhis betiği artıyı doğrudan yazdığı ve `item.equip` artıyı denetlemediği için kuşanım kuruldu, `itemStats` da tavan üstü artıyı uzatarak stat verdi. Tekdüze +5 de aynı uzmanlıklarda kolye ve iki yüzükte tavanı aşar. Bu kuşanımların gerçek maliyeti tanımsızdır (üretilemez).
2. **Yasal karşılığı (artı = min(7, tavan))**: Yaran ve Nişancı'da resmî fikstürle AYNIDIR (1,000×; resmî bütçe zaten bu kuşanımın beklenen maliyetidir). Sur/Ağu/Otacı/Bozan'da 1,132× akçe, 1,126× taş (bütçeyi beklenen değerde 210.153 akçe aşar). Alaz/Boran'da 1,608×–1,610× akçe, 1,558×–1,567× taş (bütçeyi 959.372 akçe aşar).
3. **Bütçeyle karşılanabilirlik**: resmî bütçe bir BEKLENEN DEĞER bütçesidir; resmî kuşanımın kendisi bile bütçe içinde yalnız 55,2% olasılıkla biter (P90 = 2.030.400 akçe = bütçenin 1,29 katı; en az bir düşme olasılığı 99,6%). Yasal tekdüze +7 aynı bütçeyle Sur/Ağu/Otacı/Bozan'da 30,5%, Alaz/Boran'da 0,3% olasılıkla karşılanır. Beklenen değerde yalnız Yaran ve Nişancı bütçe içindedir (resmî fikstürle özdeş oldukları için); %90 yüzdelikte HİÇBİR kuşanım (resmî dahil) bütçeye sığmaz, yasal tekdüze +7'nin P90'ı resmî P90'ın 1,12 (Sur/Ağu/Otacı/Bozan) ve 1,56–1,59 (Alaz/Boran) katıdır.
4. **Ekonomik eşitlik SAĞLANMIYOR.** Yasal tekdüze +7 kuşanımının uzmanlıklar arası maliyeti 1.571.102–2.530.474 akçe (en yüksek/en düşük 1,611×); resmî fikstürde bu fark ≤ %0,2'dir. Tavan yok sayılarak hesaplanan varsayımsal tekdüze +7 maliyeti resmî bütçenin 1,53–1,66 katıdır.
5. Dolayısıyla tekdüze teşhisteki Sv65 ≈ 1,216 oranı "eşit yasal bütçe" koşulunu sağlayan bir ölçüm DEĞİLDİR: altı uzmanlıkta üretilemeyen takı artılarının statını içerir, iki büyücü uzmanlığında bütçenin ~1,6 katını harcar. Resmî tanımı değiştirmek için ekonomik adalet kanıtı bu veriden ÇIKMAZ.

## 7. Varsayımlar ve doğrulanmayanlar

- Satın alma bedeli `refPrice` (pazar referans değeri) alındı; gerçek pazar fiyatı / düşüm süresi ölçülmedi (fikstür tanımıyla aynı varsayım). Taş 800 akçe/adet sayıldı (STONES.akce); taşın toz ya da düşümle elde edilme süresi ölçülmedi.
- `PLANS_R33.json` üreten betik depoda bulunamadı: "eşit yasal bütçe" tanımı JSON alanlarından (`targetA`, `targetS`, `beforeA`, `c`) çıkarıldı; planların `c` maliyeti bu betikte yeniden hesaplanıp 1e-6 içinde doğrulandı. Üreticinin en iyileme ölçütü (hangi yuvanın düşürüleceği) DOĞRULANMADI.
- "Nadir +5" için ayrı bir bütçe tanımı yoktur (resmî +5 = +7 planının kırpılmışı); +5 kuşanımları yalnız +7 bütçesine ve birbirine göre raporlandı.
- Tav Közü (başarı ×1,2), sisli hava ve klan Demirhane indirimi hesaba katılmadı; Kragmir −%10 ve Muska yalnız duyarlılık satırıdır. Muska'nın akçe karşılığı yoktur.
- Tavan üstü artıların savaşta verdiği stat katkısının 1,216 oranındaki payı bu betikte ÖLÇÜLMEDİ (savaş koşturulmadı); yalnız bu artıların yasal olmadığı ve `itemStats`'ın tavan üstünde de arttığı kod ve değerle gösterildi (ör. Crystal Earring def +5: 40, +7: 70).
- Yüzdelikler N örnekli Monte Carlo'dur (sabit tohum); beklenen değerler kesindir.

