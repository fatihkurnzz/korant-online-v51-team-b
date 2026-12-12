#!/usr/bin/env python3
"""Score a preregistered Köz candidate without changing the game or replay draws."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
import random

from b2_koz_ozet import gear, interval, ratio, reads, status, trajectories
from koz_ayar import K0, pay


def rescore(row, candidate):
    if pay(row, K0)[0] != row['pay']:
        raise ValueError('Ham kayıt, kullanılan kaynak katsayılarıyla uyuşmuyor')
    return {**row, 'pay': pay(row, candidate)[0]}


def cohort_interval(rows, seed, repeats):
    # Progression RNG is shared across role/premium/faction within each economy seed.
    # Keep all 64 trajectories together when resampling one such block.
    cohorts = defaultdict(set)
    rows_by_cohort = defaultdict(list)
    for row in rows:
        label = Path(row['dosya']).stem.removeprefix('snap_')
        cohort, path, tier, faction = label.split('-')
        cohorts[cohort].add((path, tier, faction))
        rows_by_cohort[cohort].append(row)
    if len(cohorts) < 2 or any(len(roles) != 64 for roles in cohorts.values()):
        raise ValueError('En az iki tam ekonomi tohumu bloğu gerekir')
    reports = {key: trajectories(batch, seed, 0) for key, batch in rows_by_cohort.items()}
    totals = [(batch['old_total'], batch['new_total']) for batch in reports.values()]
    rnd = random.Random(seed)
    draws = []
    for _ in range(repeats):
        selection = rnd.choices(totals, k=len(totals))
        draws.append(ratio(sum(new for _, new in selection), sum(old for old, _ in selection)))
    ci, zero = interval(draws, repeats)
    return {'cohorts': reports, 'ratio_ci95': ci, 'zero_denominator_draws': zero,
            'status': status(ci, .95, 1.05)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('scope', choices=('gear', 'trajectories'))
    parser.add_argument('files', nargs='+', type=Path)
    parser.add_argument('--bonus-cap', type=int, required=True)
    parser.add_argument('--lo', type=float, required=True)
    parser.add_argument('--kap', type=float, required=True)
    parser.add_argument('--bootstrap-seed', type=int, required=True)
    parser.add_argument('--cohort-interval', action='store_true')
    args = parser.parse_args()
    if args.bonus_cap < 1 or not 0 <= args.lo < 1 or not args.kap > 0:
        parser.error('Geçersiz Köz katsayıları.')
    if args.cohort_interval and args.scope != 'trajectories':
        parser.error('--cohort-interval yalnız yörünge kanıtında kullanılabilir.')
    params = dict(bonusCap=args.bonus_cap, lo=args.lo, kap=args.kap)
    candidate = {**K0, **params}
    source = list(reads(args.files))
    seed, repeats = args.bootstrap_seed, 4000
    if args.scope == 'gear':
        result = {
            'baseline': gear(source, seed, repeats),
            'candidate': gear((rescore(row, candidate) for row in source), seed, repeats),
        }
    else:
        updated = [{**row, 'savas': [rescore(b, candidate) for b in row['savas']]}
                   for row in source]
        result = {
            'baseline': trajectories(source, seed, repeats),
            'candidate': trajectories(updated, seed, repeats),
        }
        if args.cohort_interval:
            result['baseline_cohort_interval'] = cohort_interval(source, seed, repeats)
            result['candidate_cohort_interval'] = cohort_interval(updated, seed, repeats)
    print(json.dumps({'classification': 'developer candidate only',
                      'parameters': params, 'bootstrap_seed': seed, 'repeats': repeats,
                      **result}, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
