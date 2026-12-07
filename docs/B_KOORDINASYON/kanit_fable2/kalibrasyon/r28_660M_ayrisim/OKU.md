# R28 660M etki ayrıştırması — Ö1 (v93) ve Ö2 (kit v2) ayrı (geliştirici ölçümü; kabul değil)

Aynı tohum (660M), aynı tablo (`cd799760…`, v92 kalibrasyonu), dondurulmuş `test/denge/r28_actual.mjs`, 54 sv × N=200, resmî özetleyici.
Ham v92k2: `../checkpoint/r28_660_v92k2/L*.json.gz` (SHA: `v92k2_HAM_SHA256SUMS`); aday: `../r28_660M_aday/`; vFIN arşivi.
Komut: `python3 tools/denge/b2_tarama.py <d> --tur r28 --seviye 12-65 --off 660000000 --varyant "v92k2=ENGINE_V=92"`; `r28_karsilastir.py`.

| Varyant | motor | kit | sert | tercih | uzmanlık | ilk hamle ort / maks / >55 |
|---|---|---|---|---|---|---|
| vFIN (temel) | v92 | v1 | 0 | 95 | 1 | 52,21 / 55,06 / 1 |
| v92k2 (yalnız Ö2) | v92 | v2 | 103 | 241 | 40 | 52,23 / 55,10 / 1 |
| aday (Ö1+Ö2) | v93 | v2 | 107 | 264 | 57 | 50,86 / 53,19 / 0 |

Hüküm:
- Sert eşleşme ihlallerinin 103/107'si ve uzmanlık ihlallerinin 40/57'si **kit v2'den** (Otacı/Bozan kitleri değiştiği hâlde tablo
  v1 kitlerine göre kalibre). Ö2 ilk hamleyi etkilemiyor.
- Ö1 (v93) ilk hamle ölçütünü düzeltir (>55: 1 → 0, ort. −1,4) ve Boran uzmanlık ihlallerini (3 → 14) ile Sv14–15 Alaz'ı ekler
  (Fable K2 öngörüsü: tablo bakışımsız kurala göre kalibre).
- Sonuç: iki değişiklik de tablo yeniden kalibrasyonu gerektirir; ihlaller ürün kuralı hatası değil tablo–kural uyumsuzluğu.
