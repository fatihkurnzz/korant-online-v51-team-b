#!/usr/bin/env python3
"""D-1 / S1 üçüncü deneme (Kül Öfkesi) ölçüt özeti. Ön kayıt: kanit_fable/b6/D1_S1_ON_KAYIT_3.md §4. Geliştirici ölçümü; kabul DEĞİL.

  python3 tools/kabul/d1/s1c_ozet.py --dizin <dizin> --etiket taban,A1,A2,A3 --bootstrap <tohum> --e 36 [--h1 A2=<ozet.json>] [--cikti x.json]

Her etiket için <dizin>/<etiket>_gear.jsonl(.gz), _zayif, _esit okunur (ilk etiket = taban, Kül Öfkesi kapalı).
K1: +7/+5 oranı, eşlenmiş bootstrap %95 GA (b2_koz_ozet.gear): Sv30/50 ⊂ [1,15; 1,30], Sv65 ⊂ [1,08; 1,30] (yürürlükteki bant);
    ayrıca bilgi olarak Sv65'in eski [1,15; 1,30] bandı. K2: eşit bütçe uzmanlık oranı ve gear rol oranı ≤ 1,50.
K4a: Sv65 rare5 ölüm ≥ taban + 5 puan. K4b: rare7 ölüm ≤ %50 (Sv30/50/65). K4c: tam candan tek vuruş 0, en büyük vuruş/can < 1.
K4d: zayıf oyuncu erken ölüm (toplam tur ≤ E) ≤ taban + 1 puan; geçerli katılım ≥ taban − 2 puan. Eşikler burada değiştirilmez.
"""
import argparse
import gzip
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from s1_ozet import gear, exact_role_budget, UNITS, rol_orani_gear, hayatta_ozet, erken_olum, oran  # noqa: E402

BANT = {30: (1.15, 1.30), 50: (1.15, 1.30), 65: (1.08, 1.30)}


def oku(d, ad):
    y = d / f'{ad}.jsonl'
    if y.exists():
        return y, [json.loads(s) for s in y.read_text().splitlines() if s]
    z = d / f'{ad}.jsonl.gz'
    return z, [json.loads(s) for s in gzip.decompress(z.read_bytes()).decode().splitlines() if s]


def esit_dosya(d, ad, tmp):
    y = d / f'{ad}.jsonl'
    if y.exists():
        return y
    t = tmp / f'{ad}.jsonl'
    t.write_bytes(gzip.decompress((d / f'{ad}.jsonl.gz').read_bytes()))
    return t


def degerlendir(d, et, bs, E, tmp, taban=None):
    _, g = oku(d, f'{et}_gear')
    _, z = oku(d, f'{et}_zayif')
    data = [{**r, 'cohort': 0, 'pay': r['payUnits'] / UNITS} for r in g]
    k1 = gear(data, bs, 4000)
    k1_gecti = set(k1) == {30, 50, 65} and all(v['ratio_ci95'] and BANT[L][0] <= v['ratio_ci95'][0] <= v['ratio_ci95'][1] <= BANT[L][1]
                                                for L, v in k1.items())
    esit = exact_role_budget(esit_dosya(d, f'{et}_esit', tmp))
    rg, rol_g = rol_orani_gear(g)
    hg = hayatta_ozet(g, lambda r: (r['L'], r['gear']))
    hz = hayatta_ozet(z, lambda r: (r['L'],))
    hp = hayatta_ozet([r for r in g if r['L'] == 65], lambda r: (r['gear'], r['path']))
    o = {'etiket': et, 'kul': sorted({json.dumps(r.get('kul'), sort_keys=True) for r in g + z}),
         'K1': {str(L): {'oran': v['ratio'], 'ga95': v['ratio_ci95'], 'bant': BANT[L], 'ort_odeme': v['per_gear_mean']} for L, v in sorted(k1.items())},
         'K1_gecti': k1_gecti,
         'K1_sv65_eski_bant_1_15': bool(k1[65]['ratio_ci95'] and 1.15 <= k1[65]['ratio_ci95'][0] <= k1[65]['ratio_ci95'][1] <= 1.30),
         'K1_uzmanlik_sv65': {p: oran(v['rare7'], v['rare5']) for p, v in k1[65]['role_means'].items()},
         'K2': {'esit_butce_rol_orani': esit['role_ratio'], 'seviye_katman': esit['role_ratio_by_level_stratum'], 'gear_rol_orani': rg,
                'gear_rol_ortalama': rol_g},
         'K2_gecti': bool(esit['role_pass'] and rg <= 1.50),
         'hayatta_gear': hg, 'hayatta_zayif': hz, 'hayatta_sv65_uzmanlik': hp,
         'K4c': {'tam_candan_tek_vurus': sum(r['tekVurus'] for r in g + z), 'max_tek_vurus_can_orani': max(r['maxVurus'] for r in g + z)},
         '_zayif_erken': erken_olum(z, E)}
    o['K4c_gecti'] = o['K4c']['tam_candan_tek_vurus'] == 0 and o['K4c']['max_tek_vurus_can_orani'] < 1
    o['K4b'] = {str(L): hg[f'{L}/rare7']['olum_orani'] for L in (30, 50, 65)}
    o['K4b_gecti'] = all(v <= 0.5 for v in o['K4b'].values())
    if taban is not None:
        tb = taban['hayatta_gear']['65/rare5']['olum_orani']
        o['K4a'] = {'sv65_rare5_olum': hg['65/rare5']['olum_orani'], 'taban': tb, 'sv65_rare7_olum': hg['65/rare7']['olum_orani']}
        o['K4a_gecti'] = hg['65/rare5']['olum_orani'] >= tb + 0.05
        o['K4d'] = {L: {'erken_olum': o['_zayif_erken'][L], 'taban_erken_olum': taban['_zayif_erken'][L], 'gecerli': hz[L]['gecerli_oran'],
                        'taban_gecerli': taban['hayatta_zayif'][L]['gecerli_oran'],
                        'pay_orani': oran(hz[L]['ort_pay'], taban['hayatta_zayif'][L]['ort_pay'])} for L in hz}
        o['K4d_gecti'] = all(v['erken_olum'] <= v['taban_erken_olum'] + 0.01 and v['gecerli'] >= v['taban_gecerli'] - 0.02 for v in o['K4d'].values())
    return o


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--dizin', type=Path, required=True)
    p.add_argument('--etiket', required=True)
    p.add_argument('--bootstrap', type=int, required=True)
    p.add_argument('--e', type=int, required=True, help='öfke başlangıç turu (K4d erken ölüm sınırı)')
    p.add_argument('--h1', action='append', default=[], help='<etiket>=<h1_s1 ozet.json>')
    p.add_argument('--cikti', type=Path)
    a = p.parse_args()
    ets = a.etiket.split(',')
    h1 = {k: json.loads(Path(v).read_text()) for k, v in (x.split('=', 1) for x in a.h1)}
    import tempfile
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        taban = degerlendir(a.dizin, ets[0], a.bootstrap, a.e, tmp)
        sonuc = {ets[0]: taban}
        for et in ets[1:]:
            sonuc[et] = degerlendir(a.dizin, et, a.bootstrap, a.e, tmp, taban)
    for et, o in sonuc.items():
        if et in h1:
            o['K3'] = {k: h1[et][k] for k in ('n_savas_gun', 'ortalama', 'ga95', 'kapi1_gecti')}
            o['K3_gecti'] = bool(h1[et]['kapi1_gecti'])
        if et != ets[0]:
            anahtar = ('K1_gecti', 'K2_gecti', 'K4a_gecti', 'K4b_gecti', 'K4c_gecti', 'K4d_gecti')
            o['K124_GECTI'] = all(o.get(k) for k in anahtar)
            o['HEPSI_GECTI'] = o['K124_GECTI'] and bool(o.get('K3_gecti'))
    metin = json.dumps(sonuc, ensure_ascii=False, indent=1) + '\n'
    if a.cikti:
        a.cikti.write_text(metin)
    for et, o in sonuc.items():
        print(et, json.dumps({'K1': {L: [round(v['oran'], 4)] + [round(x, 4) for x in v['ga95']] for L, v in o['K1'].items()}, 'K1g': o['K1_gecti'],
                              'K2': [round(float(o['K2']['esit_butce_rol_orani']), 4), round(max(float(x) for x in _duz(o['K2']['seviye_katman'])), 4), round(o['K2']['gear_rol_orani'], 4)],
                              'K2g': o['K2_gecti'], 'K4a': o.get('K4a'), 'K4ag': o.get('K4a_gecti'), 'K4b': o['K4b'], 'K4bg': o['K4b_gecti'],
                              'K4c': o['K4c'], 'K4cg': o['K4c_gecti'], 'K4dg': o.get('K4d_gecti'), 'K3': o.get('K3'), 'K124': o.get('K124_GECTI')}, ensure_ascii=False))


def _duz(x):
    if isinstance(x, dict):
        for v in x.values():
            yield from _duz(v)
    else:
        yield x


if __name__ == '__main__':
    main()
