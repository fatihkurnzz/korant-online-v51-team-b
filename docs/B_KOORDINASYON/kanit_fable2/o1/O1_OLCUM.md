# Ö1 — A/B/C ayrı ve birleşik denge etkisi (geliştirici ölçümü; tablo yeniden kalibre edilmeden)

R28 biçimi (`test/denge/r28_actual.mjs`, dondurulmuş), N=200, OFF 863000000, Sv34–41, ürün kiti v1 (Ö1 etkisini ayırmak için
`KIT_URUN=1`), tablo `cd799760…` (B2-A15). Varyant kökleri `tools/denge/b2_tarama.py` (shared kopyası + `ENGINE_V`/`LS93` yaması).
Ham özet: `r28_863M_Sv34_41_karsilastir.json`, kök/çıktı SHA-256: `r28_863M_tamam.json`.

| Varyant | İlk hamle ort. | en yüksek | >55 seviye | Sert | Tercih | Uzmanlık ihlali |
|---|---|---|---|---|---|---|
| v92 (eski) | 55,77 | 56,47 | 8/8 | 0 | 20 | 0 |
| **v93 (A+B+C+D)** | **53,81** | **54,80** | **0/8** | 1 | 15 | 4 |
| yalnız A | 54,35 | 55,21 | 1/8 | 1 | 21 | 4 |
| yalnız B | 55,18 | 55,94 | 5/8 | 0 | 13 | 0 |
| yalnız C | 55,67 | 56,39 | 7/8 | 0 | 20 | 0 |

Seviye bazında ilk hamle (v92 → v93): 34: 56,24→54,15 · 35: 56,47→54,35 · 36: 55,42→53,30 · 37: 55,61→53,28 · 38: 55,13→52,78 ·
39: 55,80→53,81 · 40: 56,34→54,80 · 41: 55,19→54,01.

Hüküm:
- Etki sırası A (−1,4 puan) ≫ B (−0,6) > C (−0,1); birleşik −2,0. Etkiler kabaca toplanır.
- v93 bu tohum tabanında ilk hamle ölçütünü sekiz seviyenin hepsinde 55'in altına indiriyor (v92: 8/8 aşım).
- Bedel: A, Boran'ın (Zincir Şimşek 4 vuruş) son karşılık kazancını kaldırdığı için Boran uzmanlık skoru Sv34–37'de hedefin altına
  düşüyor (%44,5–46,8) ve Yaran–Boran (Sv37, standart) sert sınırı aşıyor (79,5). Bu mekanik doğruluğun beklenen sonucudur
  (Fable K2: tablo bakışımsız kurala göre kalibre) → **etkiyle sınırlı uzmanlık yeniden kalibrasyonu** (Boran satırları) gerekir.
- B ve C tek başına uzmanlık/sert ihlali açmıyor.
