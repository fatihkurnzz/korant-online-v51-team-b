import json
import sys
import numpy as np
from pathlib import Path
from scipy.optimize import differential_evolution
s=Path(sys.argv[1])
gear=[json.loads(line) for line in (s/'gear.jsonl').open()]
equal=[json.loads(line) for line in (s/'equal.jsonl').open()]
def raw(r):
    return np.array([r[c]/r['bHp'] for c in 'DHAMC'])
g=np.array([[raw(r) for r in gear if r['L']==lv and r['gear']==slot] for lv in (30,50,65) for slot in ('rare5','rare7')]).reshape(3,2,2048,5)
paths=sorted(set(r['path'] for r in equal))
e=np.array([[raw(r['contribution']) for r in equal if r['level']==lv and r['stratum']==slot and r['path']==p] for lv in (30,50,65) for slot in ('standard4','rare7') for p in paths]).reshape(6,8,64,5)
cap=np.array([.1,.1,.1,.05])
def pay(a, w, base, inv_k):
    sc=a[...,0]+np.minimum(.15,np.minimum(cap,a[...,1:]*w).sum(-1))-.03
    return base+(-np.expm1(-inv_k*sc)/inv_k if inv_k else sc)
def measure(x):
    w=10**x[:4]
    base,inv_k=x[4:]
    g_pay=pay(g,w,base,inv_k).mean(-1)
    e_pay=pay(e,w,base,inv_k).mean(-1)
    ratio=g_pay[:,1]/g_pay[:,0]
    fair=(e_pay.max(-1)/e_pay.min(-1)).max()
    return ratio,fair
for mode in ['Sv65 only','all equipment and fairness']:
    def objective(x):
        ratio,fair=measure(x)
        return -ratio[2] if mode=='Sv65 only' else max(.0,fair-1.5)+max(.0,1.15-ratio.min())
    result=differential_evolution(objective,[(-4,2)]*4+[(0,.25),(0,5)],seed=1473000001,popsize=10,maxiter=100,tol=.000001)
    print(mode,'weights',10**result.x[:4],'base/slope',result.x[4],'inverse_k',result.x[5],'ratios/fair',measure(result.x),flush=True)
    rnd=np.random.default_rng(1473000002)
    levels=pay(g,10**result.x[:4],*result.x[4:]).reshape(3,2,8,256)
    draws=[]
    for _ in range(4000):
        indices=rnd.integers(256,size=(1,1,8,256))
        summed=np.take_along_axis(levels,indices,axis=-1).sum(axis=(-1,-2))
        draws.append(summed[:,1]/summed[:,0])
    print('paired bootstrap 95% (Sv30/Sv50/Sv65)',np.quantile(draws,[.025,.975],axis=0),flush=True)
