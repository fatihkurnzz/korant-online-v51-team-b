#!/usr/bin/env python3
"""Developer Köz diagnostics. Keep zero-denominator draws visible."""
import argparse
from collections import defaultdict
import json
import math
from pathlib import Path
import random
from statistics import mean


def interval(draws, count):
    valid = sorted(value for value in draws if value is not None)
    zero = count - len(valid)
    if not valid or zero:
        return None, zero
    lo = valid[int(0.025 * (len(valid) - 1))]
    hi = valid[math.ceil(0.975 * (len(valid) - 1))]
    return [lo, hi], zero


def ratio(new, old):
    return new / old if old > 0 else None


def status(ci, lower, upper):
    if ci is None:
        return 'belirsiz'
    if lower <= ci[0] and ci[1] <= upper:
        return 'kalibrasyon_aralik_icinde'
    if ci[1] < lower or ci[0] > upper:
        return 'kalibrasyon_aralik_disinda'
    return 'belirsiz'


def reads(files):
    for cohort, file in enumerate(files):
        with file.open() as stream:
            for line in stream:
                yield {**json.loads(line), 'cohort': cohort}


def gear(rows, seed, repeats):
    groups = defaultdict(dict)
    for row in rows:
        key = (row['L'], row['path'], row['cohort'], row['k'])
        if row['gear'] in groups[key]:
            raise ValueError(f'Yinelenen eşya ölçümü: {key}')
        groups[key][row['gear']] = row['pay']
    output = {}
    rnd = random.Random(seed)
    for level in sorted({key[0] for key in groups}):
        paths = defaultdict(list)
        for (lv, path, _, _), values in groups.items():
            if lv != level:
                continue
            if set(values) != {'standard4', 'rare5', 'rare7'}:
                raise ValueError(f'Eksik eşya katmanı: {level}/{path}')
            paths[path].append(values)
        cells = [item for values in paths.values() for item in values]
        if len(paths) != 8 or len({len(values) for values in paths.values()}) != 1:
            raise ValueError(f'Dengesiz uzmanlık kapsamı: {level}')
        draws = []
        for _ in range(repeats):
            selection = [rnd.choice(values) for values in paths.values() for _ in values]
            draws.append(ratio(sum(x['rare7'] for x in selection), sum(x['rare5'] for x in selection)))
        ci, zero = interval(draws, repeats)
        output[level] = {
            'per_gear_mean': {k: mean(item[k] for item in cells) for k in cells[0]},
            'ratio': ratio(sum(x['rare7'] for x in cells), sum(x['rare5'] for x in cells)),
            'ratio_ci95': ci, 'zero_denominator_draws': zero,
            'status': status(ci, 1.15, 1.30),
            'role_means': {
                p: {k: mean(item[k] for item in values) for k in values[0]}
                for p, values in paths.items()
            },
        }
    return output


def trajectories(rows, seed, repeats):
    players = defaultdict(lambda: [0., 0.])
    seen = set()
    fights = old_events = 0
    for row in rows:
        player = row['dosya']
        key = (player, row['day'])
        battles = row['savas']
        if key in seen or not battles:
            raise ValueError(f'Yinelenen veya boş anlık görüntü: {key}')
        seen.add(key)
        old = [b['eski'] for b in battles]
        pay = [b['pay'] for b in battles]
        if any(x not in (0, 1) for x in old) or any(
            type(x) not in (int, float) or not math.isfinite(x) or x < 0 for x in pay
        ):
            raise ValueError(f'Geçersiz Köz ödülü: {key}')
        players[player][0] += 3 * mean(old)
        players[player][1] += 3 * mean(pay) / 1000
        fights += len(battles)
        old_events += sum(old)
    data = list(players.values())
    if not data:
        raise ValueError('Yörünge kanıtı yok')
    old = sum(row[0] for row in data)
    new = sum(row[1] for row in data)
    rnd = random.Random(seed)
    draws = []
    for _ in range(repeats):
        sampled = [rnd.choice(data) for _ in data]
        draws.append(ratio(sum(y for _, y in sampled), sum(e for e, _ in sampled)))
    ci, zero = interval(draws, repeats)
    return {
        'trajectory_count': len(data), 'snapshot_count': len(seen), 'battles': fights,
        'old_reward_events': old_events, 'old_total': old, 'new_total': new,
        'ratio': ratio(new, old), 'ratio_ci95': ci, 'zero_denominator_draws': zero,
        'status': status(ci, .95, 1.05),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('scope', choices=('gear', 'trajectories'))
    parser.add_argument('files', type=Path, nargs='+')
    parser.add_argument('--bootstrap-seed', type=int, required=True)
    args = parser.parse_args()
    analyze = gear if args.scope == 'gear' else trajectories
    results = analyze(reads(args.files), args.bootstrap_seed, 4000)
    print(json.dumps({'classification': 'developer calibration', 'bootstrap_seed': args.bootstrap_seed,
                      'repeats': 4000, 'results': results}, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
