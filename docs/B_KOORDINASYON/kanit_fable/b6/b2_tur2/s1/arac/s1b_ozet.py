#!/usr/bin/env python3
"""D-1 / S1 ikinci deneme ölçüt özeti (ön kayıt kanit_fable/b6/D1_S1_ON_KAYIT_2.md §4). Geliştirici ölçümü; kabul kanıtı DEĞİL.
Eşikler ön kayıttan; burada değiştirilmez. Yöntemler tools/kabul/d1/s1_ozet.py ile aynı (K1: test/pve/b2_koz_ozet.gear eşlenmiş
bootstrap 4000; K2: b2_h1_gates.exact_role_budget + gear rol oranı); yalnız K4d ön kayıt §4'teki yeni tanımla.

  python3 s1b_ozet.py --dizin <d> --etiket taban,C1,C2 --bootstrap 567000002 [--h1 C1=<ozet.json> ...] --cikti <json>
Dosyalar: <d>/<etiket>_gear.jsonl, <etiket>_zayif.jsonl, <etiket>_esit.jsonl.
"""
import argparse
from collections import defaultdict
import itertools
import json
from pathlib import Path
from statistics import mean
import sys

DEPO = Path(__file__).resolve().parents[7]
sys.path.insert(0, str(DEPO / 'test/pve'))
from b2_koz_ozet import gear  # noqa: E402
from b2_h1_gates import exact_role_budget, UNITS  # noqa: E402


def satirlar(yol):
    return [json.loads(s) for s in Path(yol).read_text().splitlines() if s]


def rol_orani_gear(rows):
    hucre = defaultdict(list)
    for (L, g, p), grp in itertools.groupby(sorted(rows, key=lambda r: (r['L'], r['gear'], r['path'])),
                                           key=lambda r: (r['L'], r['gear'], r['path'])):
        hucre[p].append(mean(r['payUnits'] / UNITS for r in grp))
    rol = {p: mean(v) for p, v in hucre.items()}
    return max(rol.values()) / min(rol.values()), rol


def hayatta(rows, anahtar):
    g = defaultdict(list)
    for r in rows:
        g[anahtar(r)].append(r)
    out = {}
    for k, v in sorted(g.items()):
        olen = [r for r in v if r['deaths'] > 0]
        out['/'.join(map(str, k))] = {
            'n': len(v), 'olum_orani': len(olen) / len(v), 'ort_tur': mean(r['turns'] for r in v),
            'ort_olum_turu': mean(r['olumTur'] for r in olen if r['olumTur'] is not None) if olen else None,
            'max_tek_vurus_can_orani': max(r['maxVurus'] for r in v), 'tam_candan_tek_vurus': sum(r['tekVurus'] for r in v),
            'gecerli_oran': mean(r.get('ok', 0) for r in v), 'ort_pay': mean(r['payUnits'] / UNITS for r in v)}
    return out


def degerlendir(d, et, bs, taban=None):
    g = satirlar(d / f'{et}_gear.jsonl')
    z = satirlar(d / f'{et}_zayif.jsonl')
    data = [{**r, 'cohort': 0, 'pay': r['payUnits'] / UNITS} for r in g]
    k1 = gear(data, bs, 4000)
    k1_gecti = set(k1) == {30, 50, 65} and all(v['ratio_ci95'] and 1.15 <= v['ratio_ci95'][0] <= v['ratio_ci95'][1] <= 1.30
                                                for v in k1.values())
    esit = exact_role_budget(d / f'{et}_esit.jsonl')
    rg, rol_g = rol_orani_gear(g)
    hg = hayatta(g, lambda r: (r['L'], r['gear']))
    hz = hayatta(z, lambda r: (r['L'],))
    o = {'etiket': et, 'n_gear': len(g), 'n_zayif': len(z),
         'K1': {str(L): {'oran': v['ratio'], 'ga95': v['ratio_ci95'], 'ort_odeme': v['per_gear_mean']} for L, v in sorted(k1.items())},
         'K1_gecti': k1_gecti,
         'K1_uzmanlik_sv65': {p: (v['rare7'] / v['rare5'] if v['rare5'] else None) for p, v in k1[65]['role_means'].items()},
         'K2': {'esit_butce_rol_orani': esit['role_ratio'], 'seviye_katman': esit['role_ratio_by_level_stratum'],
                'gear_rol_orani': rg, 'gear_rol_ortalama': rol_g},
         'K2_gecti': bool(esit['role_pass'] and rg <= 1.50),
         'hayatta_gear': hg, 'hayatta_zayif': hz,
         'K4c': {'tam_candan_tek_vurus': sum(r['tekVurus'] for r in g + z), 'max_tek_vurus_can_orani': max(r['maxVurus'] for r in g + z)}}
    o['K4c_gecti'] = o['K4c']['tam_candan_tek_vurus'] == 0 and o['K4c']['max_tek_vurus_can_orani'] < 1
    o['K4b_gecti'] = all(hg[f'{L}/rare7']['olum_orani'] <= 0.5 for L in (30, 50, 65))
    if taban is not None:
        tb = taban['hayatta_gear']['65/rare5']['olum_orani']
        o['K4a'] = {'sv65_rare5_olum': hg['65/rare5']['olum_orani'], 'taban': tb}
        o['K4a_gecti'] = hg['65/rare5']['olum_orani'] >= tb + 0.05
        # K4d (ön kayıt 2 §4): zayıf oyuncu (q0,3) her seviyede geçerli katılım ≥ taban − 2 puan ve ortalama Köz payı ≥ 0,90 × taban
        o['K4d'] = {L: {'gecerli': hz[L]['gecerli_oran'], 'taban_gecerli': taban['hayatta_zayif'][L]['gecerli_oran'],
                        'ort_pay': hz[L]['ort_pay'], 'taban_ort_pay': taban['hayatta_zayif'][L]['ort_pay'],
                        'olum': hz[L]['olum_orani'], 'taban_olum': taban['hayatta_zayif'][L]['olum_orani']} for L in hz}
        o['K4d_gecti'] = all(v['gecerli'] >= v['taban_gecerli'] - 0.02 and v['ort_pay'] >= 0.90 * v['taban_ort_pay'] for v in o['K4d'].values())
    return o


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--dizin', type=Path, required=True)
    p.add_argument('--etiket', default='taban,C1,C2')
    p.add_argument('--bootstrap', type=int, required=True)
    p.add_argument('--h1', action='append', default=[], help='etiket=<s1b_h1 ozet.json>')
    p.add_argument('--cikti', type=Path, required=True)
    a = p.parse_args()
    h1 = dict(x.split('=', 1) for x in a.h1)
    taban = degerlendir(a.dizin, 'taban', a.bootstrap)
    sonuc = {'taban': taban}
    for et in [e for e in a.etiket.split(',') if e != 'taban']:
        o = degerlendir(a.dizin, et, a.bootstrap, taban)
        if et in h1:
            k3 = json.loads(Path(h1[et]).read_text())
            o['K3'] = {k: k3[k] for k in ('n_savas_gun', 'yorunge', 'ortalama', 'ga95')}
            o['K3_gecti'] = bool(k3['kapi1_gecti'])
        else:
            o['K3'] = None
            o['K3_gecti'] = None
        o['tarama_gecti'] = all(o[k] for k in ('K1_gecti', 'K2_gecti', 'K4a_gecti', 'K4b_gecti', 'K4c_gecti', 'K4d_gecti')) and o['K3_gecti'] is not False
        sonuc[et] = o
    for et in [e for e in a.etiket.split(',') if e == 'taban'] and []:
        pass
    if 'taban' in h1:
        k3 = json.loads(Path(h1['taban']).read_text())
        taban['K3'] = {k: k3[k] for k in ('n_savas_gun', 'yorunge', 'ortalama', 'ga95', 'onek_uyusmaz_gun')}
    a.cikti.write_text(json.dumps(sonuc, ensure_ascii=False, indent=1) + '\n')
    for et, o in sonuc.items():
        print(et, json.dumps({'K1': {L: [round(v['oran'], 4), [round(x, 4) for x in v['ga95']]] for L, v in o['K1'].items()},
                              **{k: o.get(k) for k in ('K1_gecti', 'K2_gecti', 'K3_gecti', 'K4a_gecti', 'K4b_gecti', 'K4c_gecti',
                                                       'K4d_gecti', 'tarama_gecti')}}, ensure_ascii=False))


if __name__ == '__main__':
    main()
