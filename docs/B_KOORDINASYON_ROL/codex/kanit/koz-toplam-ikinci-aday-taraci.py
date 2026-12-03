#!/usr/bin/env python3
"""Explore internal payout parameters without using the reserved fourth cohort in fitting."""
import argparse
import itertools
import json
from pathlib import Path
import sys

import numpy as np


def read(path):
    return [json.loads(line) for line in path.read_text().splitlines()]


def cell_pay(sc, ok, cap, lo, shape):
    x = np.maximum(0, sc-lo)
    return np.where(ok, 2+np.floor(cap*x/(x+shape)+.5), 0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo', type=Path)
    parser.add_argument('proof', type=Path)
    args = parser.parse_args()
    sys.path.insert(0, str(args.repo/'test/pve'))
    from koz2_ayar import puan

    gear = read(args.proof/'gear/raw.jsonl')
    groups = {(level, gear_id): np.array(
        [i for i, row in enumerate(gear) if row['L'] == level and row['gear'] == gear_id]
    ) for level in (30,50,65) for gear_id in ('rare5','rare7')}
    gs, go = map(np.array, zip(*map(puan, gear)))
    groups_rows = []
    seeds = (991300001,993300001,995300001,997300001)
    for seed in seeds:
        files = sorted((args.proof/'raid-disjoint').glob(f'{seed}-*/raw.jsonl'))
        assert len(files) == 64
        groups_rows.append([battle for path in files for row in read(path) for battle in row['savas']])
    old = np.array([sum(r['eski'] for r in cohort) for cohort in groups_rows], float)
    assert (old > 0).all()
    ts, to = map(np.array, zip(*map(puan, itertools.chain.from_iterable(groups_rows[:3]))))
    xs, xo = map(np.array, zip(*map(puan, groups_rows[3])))
    starts = np.cumsum([0, *map(len, groups_rows[:2])])
    candidates = []
    for lo, shape in itertools.product(np.arange(.12,.381,.005),(.25,.5,.75,1,1.5,2,2.5,3,4,5,7,9)):
        v = np.maximum(0, ts-lo)
        x = v/(v+shape)
        bottom, top = 0, 91
        while top-bottom>1:
            cap = (top+bottom)//2
            if np.where(to, 2+np.floor(cap*x+.5), 0).sum() < old[:3].sum()*1000:
                bottom = cap
            else:
                top = cap
        for cap in range(max(1,bottom-2),min(90,top+2)+1):
            gp=cell_pay(gs,go,cap,lo,shape)
            rr=[float(gp[groups[l,'rare7']].mean()/gp[groups[l,'rare5']].mean()) for l in (30,50,65)]
            if not all(1.15<=r<=1.30 for r in rr):
                continue
            output=np.add.reduceat(np.where(to,2+np.floor(cap*x+.5),0),starts)/1000
            total=float(output.sum()/old[:3].sum())
            if not .95<=total<=1.05:
                continue
            ratios=output/old[:3]
            max_error=float(np.abs(ratios-1).max())
            gear_margin=min(min(v-1.15,1.30-v) for v in rr)
            score=(max_error,abs(total-1),-gear_margin)
            candidates.append((score,dict(bonusCap=cap,lo=round(float(lo),6),kap=shape,
                                         training_total=total,training_ratios=ratios.tolist(),gear=rr)))
    candidates.sort(key=lambda candidate:candidate[0])
    best=candidates[0][1] if candidates else None
    if best:
        best['validation_point']=float(cell_pay(xs,xo,best['bonusCap'],best['lo'],best['kap']).sum()/1000/old[3])
    print(json.dumps(dict(fit_seeds=seeds[:3], validation_seed=seeds[3], old_events=old.tolist(),
                          candidates=len(candidates), selected=best),indent=2))


if __name__ == '__main__':
    main()
