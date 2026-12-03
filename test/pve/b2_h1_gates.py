#!/usr/bin/env python3
"""Developer H1 acceptance measurements. The inferential unit is the economy block."""
import argparse
from collections import defaultdict
import itertools
import json
from pathlib import Path
from statistics import mean, stdev
from math import sqrt

from scipy.stats import t

from b2_ekonomi import PATHS, TARGETS, sha
from b2_koz_kok import read
from b2_koz_ozet import gear

UNITS = 1024000
MILLI = 1024


def in_band(ci, lower, upper):
    return ci is not None and lower <= ci[0] <= ci[1] <= upper


def check_pay(row):
    units = row['payUnits']
    if type(units) is not int or units < 0 or units != row['pay'] * MILLI:
        raise ValueError('Geçersiz tam sayı Köz payı')
    return units


def raid(raids, economy, samples=8):
    manifest = json.loads((raids/'manifest.json').read_bytes())
    economy_manifest = economy/'manifest.json'
    assert manifest['economy_manifest_sha256'] == sha(economy_manifest)
    expected = json.loads(economy_manifest.read_bytes())['jobs']
    assert manifest['battles_per_snapshot'] >= 3
    cohorts = defaultdict(dict)
    profile = defaultdict(list)
    fights = 0
    for path,tier,side,seed in expected:
        label = f'{seed}-{path}-{tier}-{side}'
        folder = raids/label
        raw,proof = folder/'raw.jsonl',json.loads((folder/'proof.json').read_bytes())
        assert proof['raw_sha256'] == sha(raw)
        key = (path,tier,side)
        assert key not in cohorts[seed]
        accrual = 0
        observed = 0
        old = 0
        days=set()
        for day in read(raw):
            assert day['day'] not in days and day['dosya'] == f'snap_{label}.jsonl'
            assert day['path']==path and day['tier']==tier
            days.add(day['day'])
            n = len(day['savas'])
            assert n == manifest['battles_per_snapshot']
            pay = [check_pay(row) for row in day['savas']]
            accrual += 3*mean(pay)/UNITS
            old += 3*mean(row['eski'] for row in day['savas'])
            observed += sum(pay[:3])
            fights += n
        assert len(days)==18
        cohorts[seed][key] = {
            'personal':accrual,'legacy':old,'spendable_observed':observed//UNITS,
            'remainder_observed':observed%UNITS,
        }
        profile[key].append(accrual)
    assert len(cohorts) == samples
    grid = set(itertools.product(PATHS,range(4),range(2)))
    assert all(set(group)==grid for group in cohorts.values())
    block = [mean(r['personal'] for r in group.values()) for group in cohorts.values()]
    avg = mean(block)
    half = float(t.ppf(.975,len(block)-1))*stdev(block)/sqrt(len(block))
    ci = [avg-half,avg+half]
    return {'n_blocks':len(block),'n_trajectories':len(cohorts)*64,'battles':fights,
            'block_means':dict(zip(cohorts,block)), 'personal_mean':avg,'ci95':ci,
            'cv':stdev(block)/avg, 'gate1':in_band(ci,.285,.315),
            'matched_old_by_block':{seed:mean(r['legacy'] for r in rows.values()) for seed,rows in cohorts.items()},
            'whole_and_remainder_start_zero':{seed:{'/'.join(map(str,k)):{'whole':v['spendable_observed'],
                                                       'remaining_units':v['remainder_observed']}
                                                 for k,v in rows.items()} for seed,rows in cohorts.items()},
            'role_tier_faction':{'/'.join(map(str,k)):mean(v) for k,v in sorted(profile.items())}}


def equipment(file):
    rows = list(read(file))
    data = [{**r,'cohort':0,'pay':check_pay(r)/UNITS} for r in rows]
    result = gear(data,1373000002,4000)
    role_cells = defaultdict(list)
    for (level,group,path),samples in itertools.groupby(
        sorted(data,key=lambda r:(r['L'],r['gear'],r['path'])),
        key=lambda r:(r['L'],r['gear'],r['path'])):
        values = list(samples)
        assert len(values)%2==0 and {r['k']%2 for r in values}=={0,1}
        role_cells[path].append(mean(r['pay'] for r in values))
    assert len(role_cells)==8 and {len(cells) for cells in role_cells.values()}=={9}
    role = {p:mean(means) for p,means in role_cells.items()}
    ratio = max(role.values())/min(role.values())
    return {'profiles':len(rows),'role_means_equal_gear_budget':role,'role_ratio':ratio,
            'role_pass':ratio<=1.50,'rare7_over_rare5':result,
            'gear_pass':set(result)=={30,50,65} and all(
                in_band(v['ratio_ci95'],1.15,1.30) for v in result.values())}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gear',type=Path)
    parser.add_argument('--raids',type=Path)
    parser.add_argument('--economy',type=Path)
    parser.add_argument('--samples',type=int,default=8)
    args=parser.parse_args()
    if bool(args.raids) != bool(args.economy):
        parser.error('--raids ve --economy birlikte gerekir.')
    out={}
    if args.gear:
        out['gear']=equipment(args.gear)
    if args.raids:
        out['personal']=raid(args.raids,args.economy,args.samples)
        xp=json.loads((args.economy/'summary.json').read_bytes())
        out['xp'] = {**xp,'pass':len(xp['groups'])==4 and not xp['failures'] and
                     all(g['reached']==args.samples*16 and abs(g['days_mean']-target)<=1
                         for g,target in zip(xp['groups'],TARGETS,strict=True))}
    print(json.dumps(out,indent=2))


if __name__=='__main__':
    main()
