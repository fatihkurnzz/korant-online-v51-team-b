#!/usr/bin/env python3
"""Preregister and assess uneven raid allocation on fixed archived player trajectories."""
import argparse
from bisect import bisect_left
from collections import Counter, defaultdict
import hashlib
import itertools
import json
import math
from pathlib import Path
from statistics import mean, variance

from b2_koz_kok import read

RATES = {'low':2, 'middle':16, 'high':128}
BASE = 1523000000


def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def create(source):
    files = sorted(source.glob('*/raw.jsonl'))
    assert len(files)==256
    jobs = []
    next_seed = BASE
    old_seeds = sorted({seed for file in files for row in read(file) for b in row['savas']
                        for seed in (b['seed'],b['seed']+1)})
    for file in files:
        label = file.parent.name
        proof = json.loads((file.parent/'proof.json').read_bytes())
        assert proof['raw_sha256'] == sha(file)
        before = file.parent/f'snap_{label}.jsonl'
        assert proof['snapshot_sha256'] == sha(before)
        days = []
        for row in read(file):
            damage = mean(b['bd'] for b in row['savas'])
            band = 'high' if damage >= .40 else 'middle' if damage >= .30 else 'low'
            n = RATES[band]
            while (j := bisect_left(old_seeds,next_seed)) < len(old_seeds) and old_seeds[j] < next_seed+2*n:
                next_seed = old_seeds[j]+1
            days.append({'day':row['day'],'band':band,'n':n,'start':next_seed})
            next_seed += 2*n
        jobs.append({'label':label,'input':proof['snapshot_sha256'],'archive':proof['raw_sha256'],'days':days})
    return {'prior':'9f3b14e71e36dd57c3850e25c499d0b53e23ffe1',
            'fixed_developer_population':True, 'daily_rights':3, 'allocation':RATES,
            'jobs':jobs,'count':sum(d['n'] for j in jobs for d in j['days'])}


def exact_block_ci(old,new):
    ratios = []
    for draw in itertools.product(sorted(old),repeat=len(old)):
        denominator = sum(old[key] for key in draw)
        if not denominator:
            return None
        ratios.append(sum(new[key] for key in draw)/denominator)
    ratios.sort()
    return [ratios[math.floor(.025*(len(ratios)-1))],ratios[math.ceil(.975*(len(ratios)-1))]]


def inspect(planfile, output, source):
    plan = json.loads(planfile.read_bytes())
    plan_hash = sha(planfile)
    assert plan == create(source)
    old,new = defaultdict(float),defaultdict(float)
    counts,events = Counter(),Counter()
    conditioned_variance = 0
    seed_set = set()
    from koz2_ayar import puan
    conditional_variances = defaultdict(float)
    for job in plan['jobs']:
        label = job['label']
        block = label.split('-')[0]
        artifact = json.loads((output/(label+'.json')).read_bytes())
        assert artifact['label']==label and artifact['identity']==plan_hash
        assert [r['day'] for r in artifact['rows']]==[d['day'] for d in job['days']]
        for row,expected in zip(artifact['rows'],job['days'],strict=True):
            n,band = expected['n'],expected['band']
            assert row['band']==band and len(row['battles'])==n
            y = []
            marginal = []
            for i,b in enumerate(row['battles']):
                seed = expected['start']+2*i
                assert b['seed']==seed and seed not in seed_set
                seed_set.add(seed)
                assert b['old']==int(b['damage']>=.5)
                x = puan(b)[1]
                assert x==b['ok']
                y.append(b['old'])
                marginal.append(b['pay']/1000-b['old'])
            counts[band]+=n
            events[band]+=sum(y)
            old[block]+=3*mean(y)
            new[block]+=3*mean(b['pay']/1000 for b in row['battles'])
            # Jeffreys posterior variance avoids assigning zero variance to all-zero cells.
            a,beta = sum(y)+.5,n-sum(y)+.5
            conditional_variances[band]+=9*a*beta/((a+beta)**2*(a+beta+1))
            conditioned_variance+=9*variance(marginal)/n
    assert len(seed_set)==plan['count']
    tally = {'battles':len(seed_set),'old_events_unweighted':sum(events.values()),
             'battles_by_band':counts,'events_by_band':events,'old_weighted_by_block':old,
             'new_weighted_by_block':new,'block_ci95':exact_block_ci(old,new),
             'paired_conditional_difference_se':math.sqrt(conditioned_variance),
             'old_conditional_design_se_jeffreys':math.sqrt(sum(conditional_variances.values())),
             'approx_required_blocks_for_5pct_halfwidth':math.ceil(
                 (1.96*math.sqrt(variance(old.values()))/(.05*mean(old.values())))**2
             ) if mean(old.values()) else None}
    print(json.dumps(tally,indent=2))


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('plan',type=Path)
    p.add_argument('--inspect',type=Path)
    a=p.parse_args()
    if a.inspect:
        inspect(a.plan,a.inspect,a.source)
    else:
        result = create(a.source)
        if a.plan.exists():
            assert json.loads(a.plan.read_bytes())==result
        else:
            temporary = a.plan.with_suffix('.tmp')
            temporary.write_text(json.dumps(result,indent=2)+'\n')
            temporary.replace(a.plan)
        print(result['count'])


if __name__=='__main__':
    main()
