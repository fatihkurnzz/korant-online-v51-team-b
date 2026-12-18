#!/usr/bin/env python3
"""P8 A2-10: ozet.json'daki K1 sonucunu resmî seviye bantlarıyla yeniden değerlendirir (yeni koşu, yeni tohum yok).
Girdi ozet.json (eski s1_ozet_kul.py çıktısı; satırlar ve bootstrap GA değişmez), çıktı ozet_bant.json.
  python3 -I s1_ozet_bant.py ozet.json ozet_bant.json"""
import json, sys
from pathlib import Path


# Resmî bant ve Sv65 nominal alt sınır; arşivdeki s1_ozet_kul.py (SHA256SUMS ile mühürlü) değiştirilmez, eski 1,15 kuralı orada kalır.
def ks1_bantlari():
    tanim = next(k / 'test/denge/KS1_KABUL_TANIMI.json' for k in Path(__file__).resolve().parents
                 if (k / 'test/denge/KS1_KABUL_TANIMI.json').is_file())
    eco = json.loads(tanim.read_text())['economy']
    return {int(L): tuple(v) for L, v in eco['gear_ratio_ci95_inclusive'].items()}, eco['sv65_nominal_product_min']


def k1_bant_gecti(k1):
    """k1: {seviye: (nominal oran, [ga95 alt, üst])} → resmî bant ve Sv65 nominal alt sınır."""
    bant, sv65_min = ks1_bantlari()
    return (set(k1) == set(bant) and all(ga and bant[L][0] <= ga[0] <= ga[1] <= bant[L][1] for L, (_, ga) in k1.items())
            and k1[65][0] >= sv65_min)



girdi, cikti = Path(sys.argv[1]), Path(sys.argv[2])
d = json.loads(girdi.read_text())
bant, sv65_min = ks1_bantlari()
for E, o in d.items():
    eski = o['K1_gecti']
    o['K1_gecti'] = k1_bant_gecti({int(L): (v['oran'], v['ga95']) for L, v in o['K1'].items()})
    o['K1_gecti_eski_1_15'] = eski
    if int(E):
        o['TARAMA_GECTI'] = all(o.get(k) for k in ('K1_gecti', 'K2_gecti', 'K3_gecti', 'K4a_gecti', 'K4b_gecti', 'K4c_gecti', 'K4d_gecti'))
d['_bant'] = {'kaynak': 'test/denge/KS1_KABUL_TANIMI.json economy.gear_ratio_ci95_inclusive + sv65_nominal_product_min',
              'bant': {str(k): list(v) for k, v in bant.items()}, 'sv65_nominal_min': sv65_min, 'girdi': girdi.name}
cikti.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
print(json.dumps({E: {'K1_gecti': o['K1_gecti'], 'eski': o['K1_gecti_eski_1_15'], 'TARAMA_GECTI': o.get('TARAMA_GECTI')} for E, o in d.items() if E != '_bant'}, ensure_ascii=False))
