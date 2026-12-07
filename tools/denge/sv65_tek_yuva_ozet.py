#!/usr/bin/env python3
"""sv65_tek_yuva.mjs ham çıktısının özeti: eşlenmiş (aynı tohum) tek yuva farkları, tavan öncesi/sonrası katkı, taban sıkıştırması.
  python3 tools/denge/sv65_tek_yuva_ozet.py <ham.jsonl> [--katki <cikar.mjs çıktısı>] > ozet.json
Katkı sabitleri verilmezse katki.js varsayılanları (v1) kullanılır: cap H/A/M .1, C .05, sup .15, base 1960, bonusCap 441944, kap 30."""
import argparse
from collections import defaultdict
import json
import math
from statistics import fmean, stdev

CAP = {'H': .1, 'A': .1, 'M': .1, 'C': .05}
SUP, BASE, BONUS, KAP, MINSC = .15, 1960, 441944, 30, .03


def ayrisim(r):
    B = max(1, r['bHp'] or 1)
    ham = {c: max(0, r[c] or 0) / B for c in 'HAMC'}
    kesik = {c: min(CAP[c], ham[c]) for c in 'HAMC'}
    sup_on = sum(kesik.values())
    return {'d': max(0, r['D'] or 0) / B, **{f'{c}_ham': ham[c] for c in 'HAMC'}, **{f'{c}_tavan': kesik[c] for c in 'HAMC'},
            'sup_tavan_oncesi': sup_on, 'sup': min(SUP, sup_on), 'sup_tavanda': sup_on > SUP,
            'bilesen_tavanda': [c for c in 'HAMC' if ham[c] > CAP[c]], 'pay': r['payUnits'] / 1024}


def ci(xs):
    if len(xs) < 2:
        return None
    m, h = fmean(xs), 1.959964 * stdev(xs) / math.sqrt(len(xs))
    return [m - h, m + h]


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('ham')
    a = p.parse_args()
    eş = defaultdict(dict)
    for line in open(a.ham):
        r = json.loads(line)
        eş[(r['path'], r['k'])][r['varyant']] = r
    yol = defaultdict(lambda: defaultdict(list))
    for (path, k), v in eş.items():
        t5, t7 = ayrisim(v['r5']), ayrisim(v['r7'])
        yol[path]['pay5'].append(t5['pay'])
        yol[path]['pay7'].append(t7['pay'])
        toplam_tek = 0
        for ad, r in v.items():
            if not ad.startswith('s:'):
                continue
            t = ayrisim(r)
            d = {x: t[x] - t5[x] for x in ('pay', 'd', 'H_ham', 'A_ham', 'M_ham', 'C_ham', 'H_tavan', 'A_tavan', 'M_tavan',
                                          'C_tavan', 'sup', 'sup_tavan_oncesi')}
            for x, val in d.items():
                yol[path][f'{ad}|{x}'].append(val)
            for st in r['stat']:
                yol[path][f'{ad}|stat_{st}'].append((r['stat'][st] or 0) - (v['r5']['stat'][st] or 0))
            yol[path][f'{ad}|olum'].append(r['deaths'] - v['r5']['deaths'])
            toplam_tek += d['pay']
        yol[path]['toplam_tek_yuva_dpay'].append(toplam_tek)
        yol[path]['tam_dpay'].append(t7['pay'] - t5['pay'])
        for etiket, t in (('r5', t5), ('r7', t7)):
            for x in ('d', 'sup', 'sup_tavan_oncesi', 'H_ham', 'A_ham', 'M_ham', 'C_ham'):
                yol[path][f'{etiket}_{x}'].append(t[x])
            yol[path][f'{etiket}_sup_tavanda'].append(1 if t['sup_tavanda'] else 0)
            for c in 'HAMC':
                yol[path][f'{etiket}_{c}_tavanda'].append(1 if c in t['bilesen_tavanda'] else 0)
        yol[path]['r5_olum'].append(v['r5']['deaths'])
        yol[path]['r7_olum'].append(v['r7']['deaths'])
    cikti = {}
    tum5, tum7 = [], []
    for path, s in sorted(yol.items()):
        p5, p7 = fmean(s['pay5']), fmean(s['pay7'])
        tum5 += s['pay5']
        tum7 += s['pay7']
        taban = BASE / 1024
        sc5, sc7 = fmean(s['r5_d']) + fmean(s['r5_sup']), fmean(s['r7_d']) + fmean(s['r7_sup'])
        yuvalar = sorted({k.split('|')[0] for k in s if k.startswith('s:')})
        cikti[path] = {
            'n_es': len(s['pay5']), 'pay_r5': p5, 'pay_r7': p7, 'oran_r7_r5': p7 / p5,
            'tam_dpay_ci95': ci(s['tam_dpay']),
            'toplam_tek_yuva_dpay': fmean(s['toplam_tek_yuva_dpay']), 'tam_dpay': fmean(s['tam_dpay']),
            'katkilik_orani_tek_toplam_bolu_tam': fmean(s['toplam_tek_yuva_dpay']) / fmean(s['tam_dpay']) if fmean(s['tam_dpay']) else None,
            'skor_r5': sc5, 'skor_r7': sc7, 'skor_orani': sc7 / sc5,
            'taban_payi_r5': taban / p5,
            'tabansiz_oran': (p7 - taban) / (p5 - taban),
            'icbukeylik_kaybi': {'r5': 1 - (p5 - taban) / (BONUS / 1024 * (sc5 - MINSC) / KAP),
                                 'r7': 1 - (p7 - taban) / (BONUS / 1024 * (sc7 - MINSC) / KAP)},
            'r5': {x: fmean(s[f'r5_{x}']) for x in ('d', 'sup', 'sup_tavan_oncesi', 'H_ham', 'A_ham', 'M_ham', 'C_ham',
                                                     'sup_tavanda', 'H_tavanda', 'A_tavanda', 'M_tavanda', 'C_tavanda', 'olum')},
            'r7': {x: fmean(s[f'r7_{x}']) for x in ('d', 'sup', 'sup_tavan_oncesi', 'H_ham', 'A_ham', 'M_ham', 'C_ham',
                                                     'sup_tavanda', 'H_tavanda', 'A_tavanda', 'M_tavanda', 'C_tavanda', 'olum')},
            'yuva': {y: {**{x: fmean(s[f'{y}|{x}']) for x in ('pay', 'd', 'sup', 'sup_tavan_oncesi', 'H_ham', 'H_tavan',
                                                               'A_ham', 'A_tavan', 'M_ham', 'M_tavan', 'C_ham', 'C_tavan', 'olum')},
                         'dpay_ci95': ci(s[f'{y}|pay']),
                         'stat_farki': {k.split('stat_')[1]: fmean(v) for k, v in s.items()
                                        if k.startswith(f'{y}|stat_') and fmean(v) != 0}}
                     for y in yuvalar},
        }
    cikti['_tum'] = {'pay_r5': fmean(tum5), 'pay_r7': fmean(tum7), 'oran': fmean(tum7) / fmean(tum5),
                     'not': 'Eşlenmiş tek tohum ölçümü (resmî ölçüm DEĞİL); resmî oran tohumları ayrı (koz_olc.mjs hash gear içerir).'}
    print(json.dumps(cikti, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
