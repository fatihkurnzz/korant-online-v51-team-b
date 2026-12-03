#!/usr/bin/env python3
"""Audit archived Köz counts, matched equipment replay, and conditional sampling variance."""
import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path
import random
from statistics import mean, variance


def read(path):
    with path.open() as stream:
        yield from map(json.loads, stream)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('raid', type=Path)
    parser.add_argument('probe', type=Path)
    args = parser.parse_args()
    attributes = {(r['label'],r['day']):r for r in read(args.probe/'gear-history.jsonl')}
    totals = defaultdict(Counter)
    players = Counter()
    thresholds = defaultdict(Counter)
    strata = defaultdict(Counter)
    flat = []
    snapshot_by_player = defaultdict(list)
    for f in sorted(args.raid.glob('*/raw.jsonl')):
        player = f.parent.name
        seed, path, tier, side = player.split('-')
        for r in read(f):
            battles = r['savas']
            n = len(battles)
            old = sum(b['eski'] for b in battles)
            bd = mean(b['bd'] for b in battles)
            g = attributes[player,r['day']]
            assert path == r['path'] and int(tier) == r['tier'] and g['level'] == r['lvl']
            assert n == 64
            for b in battles:
                # bd is rounded in the archive. The exact legacy flag is authoritative at 0.5000.
                assert b['bd'] == .5 or b['eski'] == (b['bd'] > .5)
                thresholds[seed][str(int(b['bd']*100))] += 1
            players[player] += old
            totals[seed].update(days=1,battles=n,old=old,valid=sum(b['ok'] for b in battles))
            key = (path, tier, side)
            strata[key].update(days=1,battles=n,old=old)
            group = 'high' if bd >= .40 else 'middle' if bd >= .30 else 'low'
            flat.append({'label':player,'day':r['day'],'n':n,'old':old,'mean_damage':bd,
                         'band':group,'level':r['lvl'],'faction':g['faction'],'itemLevel':g['itemLevel'],
                         'atk':g['atk'],'def':g['def'],'weapon':g['weapon']})
            snapshot_by_player[player].append(old/n)
    assert len(flat) == len(attributes) == 4608 and len(players) == 256
    assert [totals[k]['old'] for k in sorted(totals)] == [519,21,68,91]
    assert {tuple((n['days'],n['battles'])) for n in totals.values()} == {(1152,73728)}
    assert {tuple((n['days'],n['battles'])) for n in strata.values()} == {(72,4608)}
    # Every eligible day carries 3 rights. More simulations of a day only refine its mean.
    strata_totals = {b:{'snapshots':len(ds),'old':sum(r['old'] for r in ds)}
                     for b in ('low','middle','high') if (ds:=[r for r in flat if r['band']==b])}
    # Orthogonal variance scale: within snapshot Monte Carlo vs actual between seed blocks.
    conditional_variance = sum(9*(r['old']/64)*(1-r['old']/64)/63 for r in flat)
    cohort_totals = [3*c['old']/64 for c in totals.values()]
    events_by_player = [3*sum(outcomes) for outcomes in snapshot_by_player.values()]
    crossover = {
        'equipment': analyze_cross(args.probe, 'crossover', 256),
        'weapon': analyze_cross(args.probe, 'weapon', 128),
    }
    result = {
        'cohorts':dict(sorted(totals.items())), 'legacy_by_damage_percent':thresholds,
        'legacy_events_by_player':dict(players.most_common()),
        'old_positive_players':sum(value>0 for value in players.values()),
        'old_events_by_stratum':{'/'.join(k):v for k,v in sorted(strata.items())},
        'old_event_bands':strata_totals, 'active_day_factor':3,
        'variance_fixed_population_monte_carlo':conditional_variance,
        'variance_mean_per_economy_cohort':variance(cohort_totals)/len(cohort_totals),
        'variance_mean_per_player_unstratified':variance(events_by_player)/len(events_by_player),
        'crossover':crossover,
        'sur_platinum': [r for r in flat if '-sur-3-' in r['label']],
    }
    print(json.dumps(result,indent=2))


def analyze_cross(probe,kind,repeats):
    cross = defaultdict(dict)
    for file in sorted(probe.glob(f'{kind}-[01].jsonl')):
        for row in read(file):
            k = row['day'],row['factionIndex'],row['seed']
            variant = row['build'],row['gear']
            assert variant not in cross[k]
            cross[k][variant] = row
    a,b = '991300001','993300001'
    groups = defaultdict(list)
    for k, variants in cross.items():
        assert set(variants) == {(a,a),(a,b),(b,a),(b,b)}
        groups[k[:2]].append(variants)
    assert set(groups) == {(40,0),(40,1),(62,0),(62,1)}
    crossover = []
    rng = random.Random(1707101832)
    for (day,side), variants in sorted(groups.items()):
        assert len(variants) == repeats
        old_diff = [mean([v[(a,a)]['old']-v[(a,b)]['old'],v[(b,a)]['old']-v[(b,b)]['old']]) for v in variants]
        damage_diff = [mean([v[(a,a)]['damage']-v[(a,b)]['damage'],v[(b,a)]['damage']-v[(b,b)]['damage']]) for v in variants]
        def paired(values):
            boot = sorted(mean(rng.choices(values,k=len(values))) for _ in range(4000))
            return {'delta':mean(values),'ci95':[boot[99],boot[3900]]}
        crossover.append({'day':day,'side':side,
            'cells':{f'{x}/{y}': {'mean_damage':mean(v[x,y]['damage'] for v in variants),
                                 'old_events':sum(v[x,y]['old'] for v in variants)}
                     for x,y in sorted(variants[0])},
            'gear_damage':paired(damage_diff),'gear_old':paired(old_diff)})
    return crossover


if __name__ == '__main__':
    main()
