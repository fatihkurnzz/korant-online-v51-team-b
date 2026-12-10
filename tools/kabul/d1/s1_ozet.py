#!/usr/bin/env python3
"""D-1 / S1 ölçüt özeti (ön kayıt kanit_fable/b6/D1_S1_ON_KAYIT.md §3). Geliştirici ölçümü; kabul kanıtı DEĞİL.

  python3 tools/kabul/d1/s1_ozet.py --dizin <ölçüm dizini> --e 0,50,44,38 --bootstrap 561000002 [--h1 E=<h1_s1 ozet.json> ...]

Her E için <dizin>/E{E}_gear.jsonl (s1_olc KIP=gear), E{E}_zayif.jsonl (KIP=zayif), E{E}_esit.jsonl (b2_h1_equal) okunur.
K1: Nadir +7/+5 oranı ve eşlenmiş bootstrap %95 GA (test/pve/b2_koz_ozet.gear, aynı yöntem) her seviyede [1,15; 1,30].
K2: eşit bütçe uzmanlık oranı (b2_h1_gates.exact_role_budget) ≤ 1,50 ve gear dosyasında rol oranı (aynı formül) ≤ 1,50.
K3: h1_s1.py özeti (verilirse). K4a–d: taban (E=0) ile karşılaştırma. Eşikler ön kayıttan; burada değiştirilmez.
"""
import argparse
from collections import defaultdict
import itertools
import json
from pathlib import Path
from statistics import mean
import sys

DEPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(DEPO / 'test/pve'))
from b2_koz_ozet import gear  # noqa: E402
from b2_h1_gates import exact_role_budget, UNITS  # noqa: E402


KUL_OFKE_TUR = 36  # BASKIN.ofke.turn

def satirlar(yol):
    return [json.loads(s) for s in Path(yol).read_text().splitlines() if s]


def rol_orani_gear(rows):
    hucre = defaultdict(list)
    for (L, g, p), grp in itertools.groupby(sorted(rows, key=lambda r: (r['L'], r['gear'], r['path'])),
                                           key=lambda r: (r['L'], r['gear'], r['path'])):
        hucre[p].append(mean(r['payUnits'] / UNITS for r in grp))
    rol = {p: mean(v) for p, v in hucre.items()}
    return max(rol.values()) / min(rol.values()), rol


def oran(x, y):
    return x / y if y else None


def hayatta_ozet(rows, anahtar):
    g = defaultdict(list)
    for r in rows:
        g[anahtar(r)].append(r)
    out = {}
    for k, v in sorted(g.items()):
        olen = [r for r in v if r['deaths'] > 0]
        out['/'.join(map(str, k))] = {
            'n': len(v), 'olum_orani': len(olen) / len(v), 'ort_tur': mean(r['turns'] for r in v),
            'ort_olum_turu': mean(r['olumTur'] for r in olen) if olen else None,
            'max_tek_vurus_can_orani': max(r['maxVurus'] for r in v), 'tam_candan_tek_vurus': sum(r['tekVurus'] for r in v),
            'en_yuksek_ofke': max(r['ofke'] for r in v), 'gecerli_oran': mean(r.get('ok', 0) for r in v),
            'ort_pay': mean(r['payUnits'] / UNITS for r in v)}
    return out


def degerlendir(d, E, bs, taban=None):
    g = satirlar(d / f'E{E}_gear.jsonl')
    z = satirlar(d / f'E{E}_zayif.jsonl')
    # Sv65 satırları Dünya Baskını Kül Öfkesi ile enrageTurn = 36 taşır (oyun-son/shared/baskin.js BASKIN.ofke.turn; 4d94a0c);
    # diğer seviyeler ölçüm E değerini taşır. Hesap yöntemi değişmez (kanıt: kanit_fable/v51k/b2/xp_r23/k1k2/).
    assert all(r['enrageTurn'] == (KUL_OFKE_TUR if r['L'] >= 65 else E) for r in g + z), 'satırların enrageTurn değeri beklenenden farklı'
    data = [{**r, 'cohort': 0, 'pay': r['payUnits'] / UNITS} for r in g]
    k1 = gear(data, bs, 4000)
    k1_gecti = set(k1) == {30, 50, 65} and all(v['ratio_ci95'] and 1.15 <= v['ratio_ci95'][0] <= v['ratio_ci95'][1] <= 1.30
                                                for v in k1.values())
    esit = exact_role_budget(d / f'E{E}_esit.jsonl')
    rg, rol_g = rol_orani_gear(g)
    k2_gecti = esit['role_pass'] and rg <= 1.50
    hg = hayatta_ozet(g, lambda r: (r['L'], r['gear']))
    hz = hayatta_ozet(z, lambda r: (r['L'],))
    ozet = {'E': E, 'K1': {str(L): {'oran': v['ratio'], 'ga95': v['ratio_ci95'], 'durum': v['status'],
                                     'ort_odeme': v['per_gear_mean']} for L, v in sorted(k1.items())},
            'K1_gecti': k1_gecti,
            'K1_uzmanlik_sv65': {p: oran(v['rare7'], v['rare5']) for p, v in k1[65]['role_means'].items()},
            'K2': {'esit_butce_rol_orani': esit['role_ratio'], 'seviye_katman': esit['role_ratio_by_level_stratum'],
                   'gear_rol_orani': rg, 'gear_rol_ortalama': rol_g}, 'K2_gecti': k2_gecti,
            'hayatta_gear': hg, 'hayatta_zayif': hz,
            'K4c_tek_vurus': {'tam_candan_tek_vurus': sum(r['tekVurus'] for r in g + z),
                              'max_tek_vurus_can_orani': max(r['maxVurus'] for r in g + z)}}
    ozet['K4c_gecti'] = ozet['K4c_tek_vurus']['tam_candan_tek_vurus'] == 0 and ozet['K4c_tek_vurus']['max_tek_vurus_can_orani'] < 1
    ozet['K4b_gecti'] = all(hg[f'{L}/rare7']['olum_orani'] <= 0.5 for L in (30, 50, 65))
    if taban is not None:
        tb = taban['hayatta_gear']['65/rare5']['olum_orani']
        ozet['K4a'] = {'sv65_rare5_olum': hg['65/rare5']['olum_orani'], 'taban': tb}
        ozet['K4a_gecti'] = hg['65/rare5']['olum_orani'] >= tb + 0.05
        zt = {k: v for k, v in taban['_zayif_erken'].items()}
        ze = erken_olum(z, E)
        ozet['_zayif_erken'] = ze
        ozet['K4d'] = {L: {'erken_olum': ze[L], 'taban_erken_olum': zt[L], 'gecerli': hz[L]['gecerli_oran'],
                           'taban_gecerli': taban['hayatta_zayif'][L]['gecerli_oran']} for L in hz}
        ozet['K4d_gecti'] = all(v['erken_olum'] <= v['taban_erken_olum'] + 0.01 and v['gecerli'] >= v['taban_gecerli'] - 0.02
                                for v in ozet['K4d'].values())
    else:
        ozet['_zayif_erken'] = None
    return ozet


def erken_olum(z, E):
    """Öfke başlamadan (toplam tur ≤ E; E=0 iken tavan 60) ölüm oranı, seviye başına."""
    sinir = E or 60
    g = defaultdict(list)
    for r in z:
        g[str(r['L'])].append(1 if r['olumTur'] is not None and r['olumTur'] <= sinir else 0)
    return {k: mean(v) for k, v in g.items()}


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--dizin', type=Path, required=True)
    p.add_argument('--e', default='0,50,44,38')
    p.add_argument('--bootstrap', type=int, required=True)
    p.add_argument('--h1', action='append', default=[], help='E=<h1_s1 ozet.json>')
    p.add_argument('--cikti', type=Path)
    a = p.parse_args()
    es = [int(x) for x in a.e.split(',')]
    h1 = {int(k): json.loads(Path(v).read_text()) for k, v in (x.split('=', 1) for x in a.h1)}
    sonuc = {}
    taban = degerlendir(a.dizin, 0, a.bootstrap)
    # taban erken ölüm, adayların E sınırıyla karşılaştırılır: her aday için tabanı aynı sınırla yeniden say
    z0 = satirlar(a.dizin / 'E0_zayif.jsonl')
    for E in es:
        if E == 0:
            sonuc[0] = taban
            continue
        taban['_zayif_erken'] = erken_olum(z0, E)
        sonuc[E] = degerlendir(a.dizin, E, a.bootstrap, taban)
    taban['_zayif_erken'] = erken_olum(z0, 0)
    for E, o in sonuc.items():
        if E in h1:
            o['K3'] = {k: h1[E][k] for k in ('n_savas_gun', 'ortalama', 'ga95', 'kapi1_gecti')}
            o['K3_gecti'] = h1[E]['kapi1_gecti']
        if E:
            o['TARAMA_GECTI'] = all(o.get(k) for k in ('K1_gecti', 'K2_gecti', 'K3_gecti', 'K4a_gecti', 'K4b_gecti', 'K4c_gecti',
                                                         'K4d_gecti'))
    metin = json.dumps(sonuc, ensure_ascii=False, indent=1) + '\n'
    if a.cikti:
        a.cikti.write_text(metin)
    print(metin)


if __name__ == '__main__':
    main()
