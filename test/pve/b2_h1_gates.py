#!/usr/bin/env python3
"""Developer H1 acceptance measurements. The inferential unit is the economy block."""
import argparse
from collections import defaultdict
import itertools
import json
from pathlib import Path
from statistics import mean, stdev
import math

from b2_ekonomi import PATHS, TARGETS, sha
from b2_koz_kok import read
from b2_koz_ozet import gear

UNITS = 1024000
MILLI = 1024
T975_15 = 2.131449545559323
T975_7 = 2.3646242515927844


def _betacf(a, b, x):
    qab, qap, qam = a + b, a + 1.0, a - 1.0
    c, d = 1.0, 1.0 - qab * x / qap
    if abs(d) < 1e-300:
        d = 1e-300
    d = 1.0 / d
    h = d
    for m in range(1, 201):
        m2 = 2 * m
        for aa in (m * (b - m) * x / ((qam + m2) * (a + m2)),
                   -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))):
            d = 1.0 + aa * d
            if abs(d) < 1e-300:
                d = 1e-300
            c = 1.0 + aa / c
            if abs(c) < 1e-300:
                c = 1e-300
            d = 1.0 / d
            delta = d * c
            h *= delta
            if abs(delta - 1.0) < 3e-15:
                return h
    return h


def _betainc(a, b, x):
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    bt = math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log(1.0 - x))
    if x < (a + 1.0) / (a + b + 2.0):
        return bt * _betacf(a, b, x) / a
    return 1.0 - bt * _betacf(b, a, 1.0 - x) / b


def t_crit(df):
    if df < 1:
        raise ValueError('En az 2 blok (df >= 1) gerekli')
    if df == 1:
        saf = 1.0 / math.tan(math.pi * 0.025)
    elif df == 2:
        saf = math.sqrt(2.0) * 0.95 / math.sqrt(1.0 - 0.95 * 0.95)
    else:
        lo, hi = 1.5, 4.5
        for _ in range(80):
            mid = 0.5 * (lo + hi)
            if _betainc(0.5 * df, 0.5, df / (df + mid * mid)) > 0.05:
                lo = mid
            else:
                hi = mid
        saf = 0.5 * (lo + hi)
    try:
        from scipy.stats import t as scipy_t
        deger = float(scipy_t.ppf(.975, df))
    except ImportError:
        deger = None
    if deger is not None and abs(deger - saf) > 1e-12:
        raise RuntimeError('scipy t(0,975;df) saf Python hesabıyla uyuşmuyor')
    if df == 15:
        if abs(saf - T975_15) > 1e-12:
            raise RuntimeError('t(0,975;15) sabitle uyuşmuyor')
        return T975_15
    if df == 7:
        if abs(saf - T975_7) > 1e-12:
            raise RuntimeError('t(0,975;7) sabitle uyuşmuyor')
        return T975_7
    return saf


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
    half = t_crit(len(block)-1)*stdev(block)/math.sqrt(len(block))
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


def exact_role_budget(file):
    cells = defaultdict(dict)
    budgets = defaultdict(set)
    for row in read(file):
        key = row['level'],row['stratum'],row['path'],row['tier'],row['faction']
        k = row['k']
        assert row['valid'] and k not in cells[key]
        cells[key][k] = row['payUnits']/UNITS
        budgets[key[:2]].add(tuple(row['cost'][x] for x in ('a','s','dust')))
    assert {len(v) for v in budgets.values()} == {1}
    grid = set(itertools.product((30,50,65),('standard4','rare7'),PATHS,range(4),('sancak','ocak')))
    assert set(cells) == grid and {frozenset(v) for v in cells.values()} == {frozenset(range(8))}
    path_pay = {path:mean(mean(v.values()) for key,v in cells.items() if key[2]==path) for path in PATHS}
    by_level = {}
    for L,group in sorted(budgets):
        values = [mean(mean(v.values()) for key,v in cells.items() if key[:3]==(L,group,path)) for path in PATHS]
        by_level[f'{L}/{group}'] = max(values)/min(values)
    ratio = max(path_pay.values())/min(path_pay.values())
    return {'n':sum(map(len,cells.values())), 'equal_budget_cells':len(budgets),
            'pay_per_role':path_pay,'role_ratio':ratio,'role_ratio_by_level_stratum':by_level,
            'role_pass':ratio<=1.50 and all(value<=1.50 for value in by_level.values()),
            'role_tier_faction':{'/'.join(map(str,key)):mean(v.values()) for key,v in sorted(cells.items())}}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gear',type=Path)
    parser.add_argument('--equal',type=Path)
    parser.add_argument('--raids',type=Path)
    parser.add_argument('--economy',type=Path)
    parser.add_argument('--samples',type=int,default=8)
    args=parser.parse_args()
    if bool(args.raids) != bool(args.economy):
        parser.error('--raids ve --economy birlikte gerekir.')
    out={}
    if args.gear:
        out['gear']=equipment(args.gear)
    if args.equal:
        out['equal_budget'] = exact_role_budget(args.equal)
    if args.raids:
        out['personal']=raid(args.raids,args.economy,args.samples)
        xp=json.loads((args.economy/'summary.json').read_bytes())
        out['xp'] = {**xp,'pass':len(xp['groups'])==4 and not xp['failures'] and
                     all(g['reached']==args.samples*16 and abs(g['days_mean']-target)<=1
                         for g,target in zip(xp['groups'],TARGETS,strict=True))}
    print(json.dumps(out,indent=2))


if __name__=='__main__':
    main()
