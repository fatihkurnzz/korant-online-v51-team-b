import itertools
import json
import sys
from pathlib import Path
import numpy as np

# Geliştirici kalibrasyonu. Bağımsız holdout girdileri kullanmayın.
repo, cohort_a, cohort_b, trajectory_dir = map(Path, sys.argv[1:])
sys.path.insert(0, str(repo / 'test/pve'))
from b2_koz_ozet import gear as gear_interval, trajectories as trajectory_interval
from koz2_ayar import puan

def load_rows(path):
    import gzip
    open_rows = gzip.open if path.suffix == '.gz' else open
    with open_rows(path, 'rt', encoding='utf8') as source:
        return [json.loads(line) for line in source]

gear = [{**row, 'cohort': cohort} for cohort, path in enumerate((cohort_a, cohort_b))
        for row in load_rows(path)]
files = sorted(trajectory_dir.glob('*/raw.jsonl'))
snapshots = [snapshot for path in files for snapshot in load_rows(path)]
trajectories = [[battle for snapshot in load_rows(path) for battle in snapshot['savas']]
                for path in files]
actual = list(itertools.chain.from_iterable(trajectories))
breaks = np.cumsum([0, *map(len, trajectories)])
old_rows = np.array([battle['eski'] for battle in actual], float)
old = np.add.reduceat(old_rows, breaks[:-1])
gs,go=map(np.array,zip(*[puan(x) for x in gear]))
rs,ro=map(np.array,zip(*[puan(x) for x in actual]))
groups={(l,g):np.array([i for i,x in enumerate(gear) if x['L']==l and x['gear']==g]) for l in (30,50,65) for g in ('standard4','rare5','rare7')}
def pay(sc,ok,cap,lo,shape):
    x=np.maximum(0,sc-lo)
    return np.where(ok,2+np.floor(cap*x/(x+shape)+.5),0)
def ratios(p):
    return [float(p[groups[l,'rare7']].mean()/p[groups[l,'rare5']].mean()) for l in (30,50,65)]
assert np.array_equal(pay(gs,go,90,.16,2.5),np.array([x['pay'] for x in gear]))
assert np.array_equal(pay(rs,ro,90,.16,2.5),np.array([x['pay'] for x in actual]))
samples=[]
for lo,shape in itertools.product(np.arange(.04,.301,.01),(.2,.25,.3,.35,.5,.75,1,1.5,2,2.5,3,4,5)):
    low,high=0,180
    while high-low>1:
        cap=(high+low)//2
        if pay(rs,ro,cap,lo,shape).sum()<old.sum()*1000: low=cap
        else: high=cap
    for cap in range(max(0,low-1),high+2):
        ratio=float(pay(rs,ro,cap,lo,shape).sum()/old.sum()/1000)
        if not .95<=ratio<=1.05: continue
        r=ratios(pay(gs,go,cap,lo,shape))
        margin=min(min(x-1.15,1.3-x) for x in r)
        samples.append((margin,-abs(ratio-1),cap,float(lo),shape,ratio,r))
samples.sort(reverse=True)
count=sum(x[0]>=0 for x in samples)
rng=np.random.default_rng(977600002)
draw=rng.integers(0,len(old),(4000,len(old)))
denom=old[draw].sum(axis=1)
top=[]
for margin,_,cap,lo,shape,ratio,r in samples[:8]:
    new=np.add.reduceat(pay(rs,ro,cap,lo,shape),breaks[:-1])/1000
    ci=None if (denom==0).any() else list(np.percentile(new[draw].sum(axis=1)/denom,[2.5,97.5]))
    top.append(dict(bonusCap=cap,lo=lo,kap=shape,total=ratio,ratio_ci95=ci,ratios=r,margin=margin))
best = top[0]
parameters = (best['bonusCap'], best['lo'], best['kap'])
gear_pay = iter(pay(gs, go, *parameters))
trajectory_pay = iter(pay(rs, ro, *parameters))
best_gear = gear_interval(
    ({**row, 'pay': int(next(gear_pay))} for row in gear), 977600002, 4000
)
best_trajectory = trajectory_interval(
    ({**snapshot, 'savas': [{**battle, 'pay': int(next(trajectory_pay))}
                            for battle in snapshot['savas']]}
     for snapshot in snapshots), 977600002, 4000
)
print(json.dumps({
    'base': 2, 'total_candidates': len(samples), 'gear_point_candidates': count,
    'top': top, 'zero_old_numpy_bootstrap_draws': int(np.count_nonzero(denom == 0)),
    'matching_current_raw_rewards': len(actual) + len(gear),
    'best_gear_intervals': best_gear, 'best_trajectory_interval': best_trajectory,
}, indent=2))
