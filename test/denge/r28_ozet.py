#!/usr/bin/env python3
"""KS1 merkezi kabul motoru ve özetleyici (REV04 + geriye dönük R28_HEDEFLERI desteği).

Özellikler:
- Tamamen Python 3 stdlib (numpy/scipy bağımlılığı yok)
- Exact Fraction ile yuvarlamasız kapsayıcı sınır denetimi (KS1_KABUL_TANIMI.json)
- Tohum kümeli (seed-clustered) SE ve kesin Student-t 95% güven aralığı
- Tekil/ardışık eşleşme ve uzmanlık kuralları, 54-seviye eşit ağırlıklı makro,
  genel beraberlik ve R28+R29 ilk hamle [45, 55] kapısı
- .json ve .json.gz girdi desteği
"""
from __future__ import annotations

import collections
from fractions import Fraction
import gzip
import itertools
import json
import math
import pathlib
import sys


Z_975 = 1.959963984540054


def _betacf(a: float, b: float, x: float) -> float:
    maxit = 200
    eps = 3e-14
    fpmin = 1e-300
    qab = a + b
    qap = a + 1.0
    qam = a - 1.0
    c = 1.0
    d = 1.0 - qab * x / qap
    if abs(d) < fpmin:
        d = fpmin
    d = 1.0 / d
    h = d
    for m in range(1, maxit + 1):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1.0 + aa * d
        if abs(d) < fpmin:
            d = fpmin
        c = 1.0 + aa / c
        if abs(c) < fpmin:
            c = fpmin
        d = 1.0 / d
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1.0 + aa * d
        if abs(d) < fpmin:
            d = fpmin
        c = 1.0 + aa / c
        if abs(c) < fpmin:
            c = fpmin
        d = 1.0 / d
        delta = d * c
        h *= delta
        if abs(delta - 1.0) < eps:
            break
    return h


def _betainc(a: float, b: float, x: float) -> float:
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    bt = math.exp(
        math.lgamma(a + b)
        - math.lgamma(a)
        - math.lgamma(b)
        + a * math.log(x)
        + b * math.log(1.0 - x)
    )
    if x < (a + 1.0) / (a + b + 2.0):
        return bt * _betacf(a, b, x) / a
    return 1.0 - bt * _betacf(b, a, 1.0 - x) / b


def t_crit_95(df: int) -> float:
    """İki taraflı %95 Student-t kritik değeri (p = 0.975)."""
    if not isinstance(df, int) or isinstance(df, bool) or df < 1:
        raise ValueError(f'df pozitif tam sayı olmalı: {df}')
    if df >= 100000:
        return Z_975
    a = 0.5 * df
    b = 0.5
    lo, hi = 0.0, 1.0
    target = 0.05  # I_x(df/2, 1/2) = 2 * (1 - 0.975) = 0.05
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if _betainc(a, b, mid) < target:
            lo = mid
        else:
            hi = mid
    x = 0.5 * (lo + hi)
    return math.sqrt(df * (1.0 - x) / x)


def cluster_stats(values: list[float]) -> dict:
    """Tohum çifti düzeyindeki yüzdeler için ortalama, küme SE ve %95 GA."""
    k = len(values)
    if k == 0:
        return {'k': 0, 'mean': None, 'se': None, 'df': 0, 't_crit': None, 'ga95': None}
    mean = math.fsum(values) / k
    if k == 1:
        return {'k': 1, 'mean': mean, 'se': None, 'df': 0, 't_crit': None, 'ga95': None}
    var = math.fsum((x - mean) ** 2 for x in values) / (k - 1)
    se = math.sqrt(var / k)
    df = k - 1
    tc = t_crit_95(df)
    return {
        'k': k,
        'mean': mean,
        'se': se,
        'df': df,
        't_crit': tc,
        'ga95': [mean - tc * se, mean + tc * se],
    }


def _wilson(k: float, n: int, z: float = 1.96) -> tuple[float, float]:
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    d = 1.0 + z * z / n
    c = (p + z * z / (2.0 * n)) / d
    h = z * math.sqrt(p * (1.0 - p) / n + z * z / (4.0 * n * n)) / d
    return (100.0 * (c - h), 100.0 * (c + h))


def read_json_any(path: pathlib.Path) -> dict:
    if str(path).endswith('.gz'):
        with gzip.open(path, 'rt', encoding='utf-8') as f:
            return json.load(f)
    return json.loads(path.read_text(encoding='utf-8'))


def load_rows(files: list[str | pathlib.Path]) -> list[dict]:
    rows: list[dict] = []
    for fp in files:
        rows.extend(read_json_any(pathlib.Path(fp))['rows'])
    return rows


def _frac(x) -> Fraction:
    return Fraction(str(x))


def _max_consecutive_runs(level_flags: list[tuple[int, bool]], bad_predicate) -> list[dict]:
    """Bitişik seviyeler (L_prev + 1 == L_curr) boyunca kesintisiz True serilerini bul."""
    runs = []
    cur: list[int] = []
    prev_l = None
    for lv, is_bad in level_flags:
        if is_bad:
            if prev_l is not None and lv == prev_l + 1:
                cur.append(lv)
            else:
                if cur:
                    runs.append({'levels': cur, 'length': len(cur)})
                cur = [lv]
            prev_l = lv
        else:
            if cur:
                runs.append({'levels': cur, 'length': len(cur)})
                cur = []
            prev_l = lv
    if cur:
        runs.append({'levels': cur, 'length': len(cur)})
    return [r for r in runs if bad_predicate(r['length'])]


def evaluate_ks1(rows: list[dict], spec: dict, *, incomplete_ok: bool = False) -> dict:
    """KS1_KABUL_TANIMI.json kurallarını yuvarlamasız exact Fraction aritmetiğiyle değerlendirir."""
    scope = spec['scope']
    pair_spec = spec['pair']
    spec_cfg = spec['specialist']
    roles_cfg = spec_cfg['roles']
    other_spec = spec['other']

    expected_levels = list(scope['levels'])
    expected_roles = list(scope['specialists'])
    expected_strata = list(scope['strata'])
    expected_pairs = list(itertools.combinations(expected_roles, 2))
    expected_pair_set = set(expected_pairs)
    expected_strata_set = set(expected_strata)
    expected_role_set = set(expected_roles)
    expected_level_set = set(expected_levels)
    expected_n_per_cell = scope['measurement_seed_pairs']
    expected_variants = scope['side_faction_variants']
    expected_battles_per_cell = expected_n_per_cell * expected_variants
    turn_cap = scope['actor_turn_limit']

    blocked_reasons: list[dict] = []
    seen_identities: set[tuple] = set()
    invalid_rows = 0
    duplicate_rows = 0

    # Per-level accumulators
    by_level: dict[int, list[dict]] = collections.defaultdict(list)
    for r in rows:
        lv = r.get('L')
        a = r.get('a')
        b = r.get('b')
        st = r.get('stratum')
        n_idx = r.get('n')
        swap = r.get('swap')
        fs = r.get('fs')
        actual = r.get('actual')
        first = r.get('first')
        turns = r.get('turns')
        if (
            type(lv) is not int or lv not in expected_level_set
            or a not in expected_role_set or b not in expected_role_set or a == b
            or (a, b) not in expected_pair_set
            or st not in expected_strata_set
            or type(n_idx) is not int or not 0 <= n_idx < expected_n_per_cell
            or type(swap) is not bool or type(fs) is not bool
            or actual not in ('a', 'b', 'D')
            or first not in ('A', 'B')
            or type(turns) is not int or not (0 <= turns <= turn_cap)
        ):
            invalid_rows += 1
            continue
        key = (lv, a, b, st, n_idx, swap, fs)
        if key in seen_identities:
            duplicate_rows += 1
            continue
        seen_identities.add(key)
        by_level[lv].append(r)

    if invalid_rows:
        blocked_reasons.append({'kod': 'gecersiz_satir', 'sayi': invalid_rows})
    if duplicate_rows:
        blocked_reasons.append({'kod': 'yinelenen_satir', 'sayi': duplicate_rows})

    present_levels = sorted(by_level)
    missing_levels = [lv for lv in expected_levels if lv not in by_level]
    if missing_levels:
        blocked_reasons.append({'kod': 'eksik_seviyeler', 'sayi': len(missing_levels), 'ornek': missing_levels[:10]})

    # Threshold Fractions
    pair_pri_lo, pair_pri_hi = map(_frac, pair_spec['primary_inclusive'])
    pair_abs_lo, pair_abs_hi = map(_frac, pair_spec['absolute_inclusive'])
    pair_pref_lo, pair_pref_hi = map(_frac, pair_spec['diagnostic_preferred'])
    max_pair_out_per_lv = pair_spec['max_outside_primary_per_level']
    max_pair_consec = pair_spec['max_consecutive_outside_primary_same_pair_stratum']

    max_spec_consec = spec_cfg['max_consecutive_outside_primary_same_specialist']
    od_max = _frac(other_spec['overall_draw_max_per_level'])
    fm_lo, fm_hi = map(_frac, other_spec['first_move_inclusive_per_level'])

    out_levels: dict[str, dict] = {}
    violations: list[tuple] = []

    pair_cell_status: dict[tuple[str, str, str], list[tuple[int, bool]]] = collections.defaultdict(list)
    spec_cell_status: dict[str, list[tuple[int, bool]]] = collections.defaultdict(list)
    spec_level_scores: dict[str, list[Fraction]] = collections.defaultdict(list)

    total_pair_cells = 0
    pair_primary_count = 0
    pair_outside_primary_count = 0
    pair_outside_absolute_count = 0
    pair_preferred_outside_count = 0
    total_spec_cells = 0
    spec_primary_count = 0
    spec_unique_outside_primary_count = 0
    spec_outside_absolute_count = 0
    incomplete_pair_cells = 0
    incomplete_seed_grid = 0

    for lv in present_levels:
        rl = by_level[lv]
        seeds_set = {r['n'] for r in rl}
        spec_tot = collections.defaultdict(lambda: [0, 0, 0])  # w, d, n
        spec_by_seed = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, 0]))
        pair_tot = collections.defaultdict(lambda: [0, 0, 0])
        pair_by_seed = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, 0]))
        pair_variants = collections.defaultdict(set)
        first_tot = [0, 0, 0]
        first_by_seed = collections.defaultdict(lambda: [0, 0, 0])
        fac_tot = [0, 0, 0]
        fac_by_seed = collections.defaultdict(lambda: [0, 0, 0])
        draw_by_seed = collections.defaultdict(lambda: [0, 0])
        dr_tot = 0

        for r in rl:
            a, b, o, st, n_idx = r['a'], r['b'], r['actual'], r['stratum'], r['n']
            if o == 'D':
                dr_tot += 1
            draw_by_seed[n_idx][0] += int(o == 'D')
            draw_by_seed[n_idx][1] += 1

            for s, side_tok in ((a, 'a'), (b, 'b')):
                sx = spec_tot[s]
                sx[2] += 1
                sxs = spec_by_seed[s][n_idx]
                sxs[2] += 1
                if o == side_tok:
                    sx[0] += 1
                    sxs[0] += 1
                elif o == 'D':
                    sx[1] += 1
                    sxs[1] += 1

            pkey = (a, b, st)
            px = pair_tot[pkey]
            px[2] += 1
            pxs = pair_by_seed[pkey][n_idx]
            pxs[2] += 1
            if o == 'a':
                px[0] += 1
                pxs[0] += 1
            elif o == 'D':
                px[1] += 1
                pxs[1] += 1
            pair_variants[pkey].add((n_idx, r['swap'], r['fs']))

            seat_a = 'b' if r['swap'] else 'a'
            fw = seat_a if r['first'] == 'A' else ('a' if seat_a == 'b' else 'b')
            first_tot[2] += 1
            first_by_seed[n_idx][2] += 1
            if o == fw:
                first_tot[0] += 1
                first_by_seed[n_idx][0] += 1
            elif o == 'D':
                first_tot[1] += 1
                first_by_seed[n_idx][1] += 1

            sw = 'a' if not r['fs'] else 'b'
            fac_tot[2] += 1
            fac_by_seed[n_idx][2] += 1
            if o == sw:
                fac_tot[0] += 1
                fac_by_seed[n_idx][0] += 1
            elif o == 'D':
                fac_tot[1] += 1
                fac_by_seed[n_idx][1] += 1

        # Completeness inside level
        expected_level_pairs = {(a, b, st) for a, b in expected_pairs for st in expected_strata}
        missing_pair_cells = expected_level_pairs - set(pair_tot)
        if missing_pair_cells:
            incomplete_pair_cells += len(missing_pair_cells)
        for pkey, vset in pair_variants.items():
            if len(vset) != expected_battles_per_cell:
                incomplete_seed_grid += 1

        # Specialists
        S = {}
        for s in expected_roles:
            if s not in spec_tot or spec_tot[s][2] == 0:
                continue
            w, d, n = spec_tot[s]
            rc = roles_cfg[s]
            score_f = Fraction(100 * (2 * w + d), 2 * n)
            win_f = Fraction(100 * w, n)
            draw_f = Fraction(100 * d, n)

            p_s_lo, p_s_hi = map(_frac, rc['primary_score_inclusive'])
            p_w_min = _frac(rc['primary_win_min'])
            p_d_max = _frac(rc['primary_draw_max'])
            a_s_lo, a_s_hi = map(_frac, rc['absolute_score_inclusive'])
            a_w_min = _frac(rc['absolute_win_min'])
            a_d_max = _frac(rc['absolute_draw_max'])

            pri_score_ok = p_s_lo <= score_f <= p_s_hi
            pri_win_ok = win_f >= p_w_min
            pri_draw_ok = draw_f <= p_d_max
            pri_ok = pri_score_ok and pri_win_ok and pri_draw_ok

            abs_score_ok = a_s_lo <= score_f <= a_s_hi
            abs_win_ok = win_f >= a_w_min
            abs_draw_ok = draw_f <= a_d_max
            abs_ok = abs_score_ok and abs_win_ok and abs_draw_ok

            total_spec_cells += 1
            if pri_ok:
                spec_primary_count += 1
            else:
                spec_unique_outside_primary_count += 1
            if not abs_ok:
                spec_outside_absolute_count += 1
                violations.append((lv, 'uzmanlik_mutlak_duvar', s, {
                    'skor': float(score_f),
                    'zafer': float(win_f),
                    'beraberlik': float(draw_f),
                    'mutlak_alt_ust': rc['absolute_score_inclusive'],
                    'mutlak_zafer_min': rc['absolute_win_min'],
                    'mutlak_ber_max': rc['absolute_draw_max'],
                }))

            spec_cell_status[s].append((lv, not pri_ok))
            spec_level_scores[s].append(score_f)

            seed_vals = [
                100.0 * (sw + 0.5 * sd) / sn
                for _, (sw, sd, sn) in sorted(spec_by_seed[s].items())
                if sn > 0
            ]
            cstats = cluster_stats(seed_vals)
            S[s] = {
                'skor': float(score_f),
                'zafer': float(win_f),
                'beraberlik': float(draw_f),
                'w': w,
                'd': d,
                'n': n,
                'tohum_sayisi': cstats['k'],
                'se': cstats['se'],
                'df': cstats['df'],
                'ga95': cstats['ga95'],
                'hedef': rc['primary_score_inclusive'],
                'mutlak_hedef': rc['absolute_score_inclusive'],
                'gecti': pri_ok,
                'mutlak_gecti': abs_ok,
                'detay_ihlal': [
                    name for name, ok_flag in (
                        ('skor', pri_score_ok),
                        ('zafer', pri_win_ok),
                        ('beraberlik', pri_draw_ok),
                    ) if not ok_flag
                ],
            }

        # Pairs
        P = []
        lv_out_pri = 0
        lv_out_abs = 0
        lv_out_pref = 0
        for pkey in sorted(pair_tot):
            a, b, st = pkey
            w, d, n = pair_tot[pkey]
            if n == 0:
                continue
            score_f = Fraction(100 * (2 * w + d), 2 * n)
            draw_f = Fraction(100 * d, n)
            pri_ok = pair_pri_lo <= score_f <= pair_pri_hi
            abs_ok = pair_abs_lo <= score_f <= pair_abs_hi
            pref_ok = pair_pref_lo <= score_f <= pair_pref_hi

            total_pair_cells += 1
            if pri_ok:
                pair_primary_count += 1
            else:
                pair_outside_primary_count += 1
                lv_out_pri += 1
            if not abs_ok:
                pair_outside_absolute_count += 1
                lv_out_abs += 1
                violations.append((lv, 'esleme_mutlak_duvar', f'{a}-{b}/{st}', float(score_f)))
            if not pref_ok:
                pair_preferred_outside_count += 1
                lv_out_pref += 1

            pair_cell_status[pkey].append((lv, not pri_ok))

            p_seed_vals = [
                100.0 * (pw + 0.5 * pd) / pn
                for _, (pw, pd, pn) in sorted(pair_by_seed[pkey].items())
                if pn > 0
            ]
            pc = cluster_stats(p_seed_vals)
            P.append({
                'a': a,
                'b': b,
                'katman': st,
                'skor': float(score_f),
                'ber': float(draw_f),
                'w': w,
                'd': d,
                'n': n,
                'tohum_sayisi': pc['k'],
                'se': pc['se'],
                'df': pc['df'],
                'ga95': pc['ga95'],
                'sert': pri_ok,
                'mutlak': abs_ok,
                'tercih': pref_ok,
            })

        if lv_out_pri > max_pair_out_per_lv:
            violations.append((lv, 'seviye_esleme_birincil_fazla', '', {'dis_sayi': lv_out_pri, 'sinir': max_pair_out_per_lv}))

        # Level overall draw & first-move & Elentha
        total_n = len(rl)
        od_f = Fraction(100 * dr_tot, total_n)
        if od_f > od_max:
            violations.append((lv, 'genel_beraberlik', '', float(od_f)))
        od_stats = cluster_stats([
            100.0 * ds[0] / ds[1] for _, ds in sorted(draw_by_seed.items()) if ds[1] > 0
        ])

        fm_f = Fraction(100 * (2 * first_tot[0] + first_tot[1]), 2 * first_tot[2])
        if not (fm_lo <= fm_f <= fm_hi):
            violations.append((lv, 'ilk_hamle_skor', '', float(fm_f)))
        fm_stats = cluster_stats([
            100.0 * (fs_v[0] + 0.5 * fs_v[1]) / fs_v[2]
            for _, fs_v in sorted(first_by_seed.items()) if fs_v[2] > 0
        ])

        fc_f = Fraction(100 * (2 * fac_tot[0] + fac_tot[1]), 2 * fac_tot[2])
        fc_stats = cluster_stats([
            100.0 * (fv[0] + 0.5 * fv[1]) / fv[2]
            for _, fv in sorted(fac_by_seed.items()) if fv[2] > 0
        ])

        out_levels[str(lv)] = {
            'savas': total_n,
            'tohum_cifti': len(seeds_set),
            'genel_beraberlik': float(od_f),
            'genel_beraberlik_se': od_stats['se'],
            'genel_beraberlik_ga95': od_stats['ga95'],
            'ilk_hamle_skor': float(fm_f),
            'ilk_hamle_se': fm_stats['se'],
            'ilk_hamle_ga95': fm_stats['ga95'],
            'ilk_hamle_gecti': fm_lo <= fm_f <= fm_hi,
            'elentha_skor': float(fc_f),
            'elentha_se': fc_stats['se'],
            'elentha_ga95': fc_stats['ga95'],
            'uzmanlik': S,
            'esleme_sayisi': len(P),
            'sert_ihlal': lv_out_pri,
            'mutlak_ihlal': lv_out_abs,
            'tercih_ihlal': lv_out_pref,
            'eslemeler': P,
        }

    if incomplete_pair_cells:
        blocked_reasons.append({'kod': 'eksik_esleme_hucreleri', 'sayi': incomplete_pair_cells})
    if incomplete_seed_grid:
        blocked_reasons.append({'kod': 'eksik_tohum_veya_varyant_hucresi', 'sayi': incomplete_seed_grid})

    # Global pair counts & consecutive runs
    if pair_outside_primary_count > pair_spec['max_outside_primary']:
        violations.append(('GENEL', 'esleme_birincil_toplam_fazla', '', {
            'dis': pair_outside_primary_count, 'sinir': pair_spec['max_outside_primary'],
        }))
    if not blocked_reasons and pair_primary_count < pair_spec['min_primary_count']:
        violations.append(('GENEL', 'esleme_birincil_min_yetersiz', '', {
            'ic': pair_primary_count, 'sinir': pair_spec['min_primary_count'],
        }))

    pair_consec_violations = []
    for pkey, flags in sorted(pair_cell_status.items()):
        bad_runs = _max_consecutive_runs(flags, lambda l: l > max_pair_consec)
        for run in bad_runs:
            item = {'esleme': f'{pkey[0]}-{pkey[1]}/{pkey[2]}', **run}
            pair_consec_violations.append(item)
            violations.append(('ARŞIV', 'esleme_ardisik', item['esleme'], run))

    # Global specialist counts, consecutive runs, and 54-level equal-weight macro
    if spec_unique_outside_primary_count > spec_cfg['max_unique_outside_primary']:
        violations.append(('GENEL', 'uzmanlik_tekil_birincil_fazla', '', {
            'tekil_dis': spec_unique_outside_primary_count,
            'sinir': spec_cfg['max_unique_outside_primary'],
        }))
    if not blocked_reasons and spec_primary_count < spec_cfg['min_primary_count']:
        violations.append(('GENEL', 'uzmanlik_birincil_min_yetersiz', '', {
            'ic': spec_primary_count, 'sinir': spec_cfg['min_primary_count'],
        }))

    spec_consec_violations = []
    for s in expected_roles:
        bad_runs = _max_consecutive_runs(spec_cell_status.get(s, []), lambda l: l > max_spec_consec)
        for run in bad_runs:
            item = {'uzmanlik': s, **run}
            spec_consec_violations.append(item)
            violations.append(('GENEL', 'uzmanlik_ardisik', s, run))

    makro = {}
    for s in expected_roles:
        scores = spec_level_scores.get(s, [])
        if not scores:
            continue
        macro_f = sum(scores) / len(scores)
        m_lo, m_hi = map(_frac, roles_cfg[s]['macro_score_inclusive'])
        m_ok = m_lo <= macro_f <= m_hi
        if not m_ok:
            violations.append(('MAKRO', 'uzmanlik_makro', s, {
                'skor': float(macro_f),
                'hedef': roles_cfg[s]['macro_score_inclusive'],
            }))
        ses = [out_levels[str(lv)]['uzmanlik'][s]['se'] for lv in present_levels if s in out_levels[str(lv)]['uzmanlik']]
        macro_se = None
        if ses and all(x is not None for x in ses):
            macro_se = math.sqrt(math.fsum(x * x for x in ses)) / len(ses)
        makro[s] = {
            'skor': float(macro_f),
            'se': macro_se,
            'ga95': [float(macro_f) - Z_975 * macro_se, float(macro_f) + Z_975 * macro_se] if macro_se is not None else None,
            'hedef': roles_cfg[s]['macro_score_inclusive'],
            'seviye_sayisi': len(scores),
            'gecti': m_ok,
        }

    if blocked_reasons and not incomplete_ok:
        status = 'BLOCKED'
    elif blocked_reasons and incomplete_ok:
        status = 'DIAGNOSTIC_INCOMPLETE'
    elif violations:
        status = 'FAIL'
    else:
        status = 'PASS'

    return {
        'revision': spec['revision'],
        'status': status,
        'blocked_reasons': blocked_reasons,
        'tam_kanit': not blocked_reasons,
        'toplam_savas': len(rl_total := [r for lv in present_levels for r in by_level[lv]]),
        'gecersiz_veya_yinelenen': invalid_rows + duplicate_rows,
        'seviye_sayisi': len(present_levels),
        'ks1_ozet': {
            'esleme_toplam': total_pair_cells,
            'esleme_birincil_ic': pair_primary_count,
            'esleme_birincil_dis': pair_outside_primary_count,
            'esleme_mutlak_dis': pair_outside_absolute_count,
            'esleme_tercih_dis': pair_preferred_outside_count,
            'esleme_ardisik_ihlal': len(pair_consec_violations),
            'uzmanlik_toplam': total_spec_cells,
            'uzmanlik_birincil_ic': spec_primary_count,
            'uzmanlik_tekil_birincil_dis': spec_unique_outside_primary_count,
            'uzmanlik_mutlak_dis': spec_outside_absolute_count,
            'uzmanlik_ardisik_ihlal': len(spec_consec_violations),
            'makro_ihlal': sum(1 for v in makro.values() if not v['gecti']),
        },
        'makro': makro,
        'seviyeler': out_levels,
        'ihlaller': violations,
        'ihlal_sayisi': len(violations),
    }


def evaluate_legacy(rows: list[dict], R: dict) -> dict:
    """Eski R28_HEDEFLERI.json biçimiyle geriye dönük uyumlu özet (küme SE/GA95 + ilk hamle dahil)."""
    G = R['gates']
    out = {'toplam_savas': len(rows), 'seviyeler': {}}
    levels = sorted({r['L'] for r in rows})
    fails = []
    for L in levels:
        rl = [r for r in rows if r['L'] == L]
        seeds = len({r['n'] for r in rl})
        spec = collections.defaultdict(lambda: [0, 0, 0])
        spec_by_seed = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, 0]))
        pair = collections.defaultdict(lambda: [0, 0, 0])
        first = [0, 0, 0]
        fac = [0, 0, 0]
        dr = 0
        for r in rl:
            a, b, o, n_idx = r['a'], r['b'], r['actual'], r['n']
            if o == 'D':
                dr += 1
            if a != b:
                for s, w in ((a, 'a'), (b, 'b')):
                    x = spec[s]
                    x[2] += 1
                    xs = spec_by_seed[s][n_idx]
                    xs[2] += 1
                    if o == w:
                        x[0] += 1
                        xs[0] += 1
                    elif o == 'D':
                        x[1] += 1
                        xs[1] += 1
            k = (a, b, r['stratum'])
            x = pair[k]
            x[2] += 1
            if o == 'a':
                x[0] += 1
            elif o == 'D':
                x[1] += 1
            seatA = 'b' if r['swap'] else 'a'
            fw = seatA if r['first'] == 'A' else ('a' if seatA == 'b' else 'b')
            first[2] += 1
            first[0] += (o == fw)
            first[1] += (o == 'D')
            sw = 'a' if not r['fs'] else 'b'
            fac[2] += 1
            fac[0] += (o == sw)
            fac[1] += (o == 'D')

        S = {}
        for s, t in R['roles'].items():
            w, d, n = spec[s]
            if not n:
                continue
            sc = 100 * (w + 0.5 * d) / n
            seed_vals = [100 * (sw + 0.5 * sd) / sn for _, (sw, sd, sn) in sorted(spec_by_seed[s].items()) if sn]
            cs = cluster_stats(seed_vals)
            ci = cs['ga95'] if cs['ga95'] is not None else list(_wilson(w + 0.5 * d, n))
            ok = t['score_min'] <= sc <= t['score_max'] and 100 * w / n >= t['win_min'] and 100 * d / n <= t['draw_max']
            S[s] = {
                'skor': sc, 'se': cs['se'], 'ga95': ci,
                'zafer': 100 * w / n, 'beraberlik': 100 * d / n,
                'n': n, 'hedef': [t['score_min'], t['score_max']], 'gecti': ok,
            }
            if not ok:
                fails.append((L, 'uzmanlik', s, sc))
        P = []
        hard = pref = 0
        for (a, b, st), (w, d, n) in sorted(pair.items()):
            sc = 100 * (w + 0.5 * d) / n
            if a == b:
                continue
            h = G['hard_pair_score_min_pct'] <= sc <= G['hard_pair_score_max_pct']
            p = G['preferred_pair_score_min_pct'] <= sc <= G['preferred_pair_score_max_pct']
            hard += not h
            pref += not p
            P.append({'a': a, 'b': b, 'katman': st, 'skor': sc, 'ber': 100 * d / n, 'n': n, 'sert': h, 'tercih': p})
            if not h:
                fails.append((L, 'sert_esleme', f'{a}-{b}/{st}', sc))
        od = 100 * dr / len(rl)
        if od > G['overall_draw_max_pct']:
            fails.append((L, 'genel_beraberlik', '', od))
        fs = 100 * (first[0] + 0.5 * first[1]) / first[2]
        if not 45.0 <= fs <= 55.0:
            fails.append((L, 'ilk_hamle_skor', '', fs))
        fc = 100 * (fac[0] + 0.5 * fac[1]) / fac[2]
        out['seviyeler'][L] = {
            'savas': len(rl), 'tohum_cifti': seeds, 'genel_beraberlik': od,
            'ilk_hamle_skor': fs, 'elentha_skor': fc, 'uzmanlik': S,
            'esleme_sayisi': len(P), 'sert_ihlal': hard, 'tercih_ihlal': pref, 'eslemeler': P,
        }
    out['ihlaller'] = fails
    out['ihlal_sayisi'] = len(fails)
    out['status'] = 'FAIL' if fails else 'PASS'
    return out


def summarize_files(spec_path: str | pathlib.Path, files: list[str | pathlib.Path], *, incomplete_ok: bool = False) -> dict:
    spec = json.loads(pathlib.Path(spec_path).read_text(encoding='utf-8'))
    rows = load_rows(files)
    if 'pair' in spec and 'specialist' in spec and 'scope' in spec:
        return evaluate_ks1(rows, spec, incomplete_ok=incomplete_ok)
    return evaluate_legacy(rows, spec)


def main(argv: list[str] | None = None) -> int:
    args = sys.argv[1:] if argv is None else argv
    flags = {a for a in args if a.startswith('--')}
    pos = [a for a in args if not a.startswith('--')]
    if len(pos) < 2:
        print('Kullanım: r28_ozet.py <spec.json> <ham1.json[.gz]> [...] [--json] [--incomplete-ok] [--exit-code]', file=sys.stderr)
        return 2
    out = summarize_files(pos[0], pos[1:], incomplete_ok='--incomplete-ok' in flags)
    if '--json' in flags:
        print(json.dumps(out, ensure_ascii=False))
    else:
        print(f"Durum: {out.get('status')} | Savaş: {out['toplam_savas']} | Seviye: {len(out['seviyeler'])} | İhlal: {out['ihlal_sayisi']}")
        if out.get('blocked_reasons'):
            print(f"BLOCKED nedenleri: {out['blocked_reasons']}")
        if 'ks1_ozet' in out:
            kz = out['ks1_ozet']
            print(
                f"KS1 Eşleşme: birincil dışı {kz['esleme_birincil_dis']}/{kz['esleme_toplam']} "
                f"(mutlak dışı {kz['esleme_mutlak_dis']}, ardışık {kz['esleme_ardisik_ihlal']})"
            )
            print(
                f"KS1 Uzmanlık: tekil birincil dışı {kz['uzmanlik_tekil_birincil_dis']}/{kz['uzmanlik_toplam']} "
                f"(mutlak dışı {kz['uzmanlik_mutlak_dis']}, ardışık {kz['uzmanlik_ardisik_ihlal']}, makro {kz['makro_ihlal']})"
            )
        for L, v in out['seviyeler'].items():
            print(
                f"L{L}: savaş {v['savas']} tohum {v['tohum_cifti']} ber %{v['genel_beraberlik']:.2f} "
                f"ilk-hamle {v['ilk_hamle_skor']:.2f} sert-ihlal {v['sert_ihlal']}/{v['esleme_sayisi']}"
            )
            print(
                '   ' + '  '.join(
                    f"{s}:{x['skor']:.2f}{'' if x['gecti'] else '!'}(z{x['zafer']:.1f}/b{x['beraberlik']:.1f})"
                    for s, x in v['uzmanlik'].items()
                )
            )
    if '--exit-code' in flags:
        return 0 if out.get('status') in ('PASS', 'DIAGNOSTIC_INCOMPLETE') else 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
