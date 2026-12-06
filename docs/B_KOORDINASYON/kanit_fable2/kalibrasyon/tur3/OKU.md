# Tur 3 · kurulum freni yeniden ölçümü (geliştirici; holdout DEĞİL)
- Kaynak: T2 (132f3b74…) kökü; `KUR=1`, OFF 750000000, N=40, Sv12–65 (54/54), `tools/denge/b2_spec.py --kip kur`.
- T3 = T2 + 54 yeni MEYDAN_KURULUM `{s,d}` satırı (`kurulum_satir_yaz.py`). K15 `z` satırları düştü (v92/kit v1'e ölçülmüştü).
  MEYDAN_UZMAN satırları T2 ile birebir (R28 olağan kurulum ölçümü değişmez). cap 0,2 kaynakta sabit.
- Ham: `ham_kur750/` (L*.json.gz + HAM_SHA256SUMS). Tablo: `T3_meydan-denge.js`, `T3.sha256`.
- Ölçüm: R29 650M → 670M (NT=10), sonuç D-2 tur tablosunda.
