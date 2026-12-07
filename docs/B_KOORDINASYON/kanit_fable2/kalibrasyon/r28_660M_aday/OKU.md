# R28 tam ölçüm — aday (v93 + kit v2), geliştirici tohumu 660M, 54 seviye × N=200

- Kod: `oyun-son/shared` = `7b8a56e` ağacı (KOK_SHARED_SHA256; yama yok). Koşucu: dondurulmuş `test/denge/r28_actual.mjs` (b2_tarama.py `--tur r28`).
- Komut: `python3 tools/denge/b2_tarama.py <dizin> --tur r28 --seviye 12-65 --off 660000000 --jobs 2 --varyant "aday="`
- Ham: `ham/L*.json.gz` (gzip -9n; açılmış SHA-256 = HAM_SHA256SUMS), `ham/L*.err`.
- Temel (v92 + kit v1, tablo cd7997, aynı 660M): arşiv `vFIN` (TEMEL_vFIN_SHA256SUMS). Miras nokta denetimi: v92k1 L36 yeniden
  koşuldu; bütün satırlar/izler aynı, yalnız iç `checks` sayacı 628195 → 628196 (sonuç alanı değil) → temel miras alındı.
- Özet (`karsilastir_vFIN_aday.json`, resmî `test/denge/r28_ozet.py`):

| | sert | tercih | uzmanlık | ilk hamle ort / maks / >55 |
|---|---|---|---|---|
| temel vFIN | 0 | 95 | 1 | 52,21 / 55,06 / 1 |
| aday | 107 | 264 | 57 | 50,86 / 53,19 / 0 |

Sert ihlallerin neredeyse tamamı Sv46–65'te otacı/bozan eşleşmeleri (kit v2 yolları) ve Sv34–53 Boran uzmanlığı (v93).
Etki ayrıştırması (v92 motor + kit v2) ayrı koşuda. Bu bir GELİŞTİRİCİ ölçümüdür; kabul değildir.
