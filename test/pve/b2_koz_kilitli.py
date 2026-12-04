#!/usr/bin/env python3
"""Evaluate archived curve fits on fresh, unevenly sampled raid draws."""
import argparse
from collections import defaultdict
import json
from pathlib import Path

import numpy as np

from b2_koz_egri import KNOTS, read
from b2_koz_katman import exact_block_ci
from b2_koz_ozet import gear
from koz2_ayar import puan
from b2_ekonomi import sha


def evaluate(scores, eligible, curve):
    # Match the integer prototype rounding. Values are expressed in whole Ember.
    return np.where(eligible, np.floor((np.interp(scores,KNOTS,curve)*1024)+.5)/1024000, 0)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('locked',type=Path)
    p.add_argument('validation',type=Path)
    p.add_argument('gear',type=Path,nargs='+')
    a=p.parse_args()
    frozen=json.loads(a.locked.read_bytes())
    models={k:v['curve_milli_ember'] for k,v in frozen.items()
            if isinstance(v,dict) and 'curve_milli_ember' in v}
    for shape in ('rational','exponential'):
        x=np.maximum(0,KNOTS-.15)
        part=x/(x+.28) if shape=='rational' else -np.expm1(-x/.28)
        models['prototype_'+shape]=10/1024+16*part
    blocks=defaultdict(list)
    for f in sorted(a.validation.glob('*.json')):
        data=json.loads(f.read_bytes())
        blocks[data['label'].split('-')[0]].extend(data['rows'])
    assert len(blocks)==4 and all(len(v)==1152 for v in blocks.values())
    mapped={}
    for k,days in blocks.items():
        battles=[b for day in days for b in day['battles']]
        w=np.concatenate([np.full(len(day['battles']),3/len(day['battles'])) for day in days])
        score,eligible=np.array([puan(row) for row in battles]).T
        mapped[k]=(w,score,eligible==1,np.array([b['old'] for b in battles]))
    old={k:float(w @ y) for k,(w,_,_,y) in mapped.items()}
    gear_sample=[{**r,'cohort':i} for i,path in enumerate(a.gear) for r in read(path)]
    gs,go=np.array([puan(x) for x in gear_sample]).T
    out={}
    for name,curve in models.items():
        new={}
        for k,(w,score,elig,_) in mapped.items():
            new[k]=float(w @ evaluate(score,elig,curve))
        gear_pay=evaluate(gs,go==1,curve)
        intervals=gear(({**row,'pay':float(pay)} for row,pay in zip(gear_sample,gear_pay,strict=True)),1707101833,4000)
        out[name]={
            'ratio':sum(new.values())/sum(old.values()),'block_ci95':exact_block_ci(old,new),
            'block_ratios':{k:new[k]/old[k] for k in old},
            'gear':{k:{metric:v[metric] for metric in ('ratio','ratio_ci95','status')} for k,v in intervals.items()},
        }
    print(json.dumps({'locked_sha256':sha(a.locked),'old_weighted_by_block':old,'models':out},indent=2))


if __name__=='__main__':
    main()
