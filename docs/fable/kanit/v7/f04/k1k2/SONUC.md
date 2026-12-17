# V7 F04 · K1/K2 (Ö3, Ö4) · kaynak adfa1df1 + Karaborsa onay koruması (savaş girdisi değişmedi)

Komutlar (xp_r23/k1k2 ile aynı, açık geliştirici tohumları):

- `KIP=gear N=64 node tools/kabul/d1/s1_olc.mjs oyun-son E0_gear.jsonl` (4608 savaş)
- `KIP=zayif N=64 node tools/kabul/d1/s1_olc.mjs oyun-son E0_zayif.jsonl` (2048)
- `H1_EQUAL_N=8 node test/pve/b2_h1_equal.mjs oyun-son > E0_esit.jsonl` (3072 satır)
- `PYTHONPATH=test/pve python3 docs/B_KOORDINASYON/kanit_fable/v51k/b2/xp_r23/k1k2/s1_ozet_kul.py --dizin . --e 0 --bootstrap 667000003 --cikti ozet.json`

| Ölçüt | Değer | GA95 | Ön kayıt eşiği | Sonuç |
|---|---|---|---|---|
| K1 Sv30 | 1.1622 | [1.1526; 1.1715] | GA ⊂ [1,15; 1,30] | GEÇTİ |
| K1 Sv50 | 1.1735 | [1.1639; 1.1833] | GA ⊂ [1,15; 1,30] | GEÇTİ |
| K1 Sv65 | 1.1029 | [1.0943; 1.1111] | GA ⊂ [1,08; 1,30], nokta ≥ 1,10 | GEÇTİ |
| K2 eşit bütçe rol oranı | 1.1555 | | ≤ 1,50 | GEÇTİ |
| K2 en yüksek seviye/katman | 1.4963 | | ≤ 1,50 | GEÇTİ |
| Tam candan tek vuruş ölümü | 0 | | 0 | GEÇTİ |

Not: özet betiğinin `K1_gecti` alanı Sv65 için de 1,15 alt sınırını arar ve false yazar; Sv65 eşiği ön kayıtta (Ö3) ayrı tanımlıdır ve R23 kaydıyla aynıdır. Geliştirici ölçümüdür; bağımsız holdout değildir.
