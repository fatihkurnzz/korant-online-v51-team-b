import gzip, json, sys, numpy as np
from pathlib import Path
from scipy.optimize import linprog
s=Path(sys.argv[1])
old=Path('docs/B_KOORDINASYON_ROL/codex/koz-h1-kanit')
def score(r):
    b=r['bHp']
    return r['D']/b+min(.15,sum(min(cap,r[c]/b) for c,cap in [('H',.1),('A',.1),('M',.1),('C',.05)])) if r['ok'] else .03
raid=np.array([score(r) for f in (s/'frozen/baskin').glob('*/raw.jsonl') for line in f.open() for r in json.loads(line)['savas']])
with gzip.open(old/'gear.jsonl.gz','rt') as f:
    gear=[json.loads(line) for line in f]
g={(lv,g):np.array([score(r) for r in gear if r['L']==lv and r['gear']==g]) for lv in (30,50,65) for g in ('rare5','rare7')}
print('ranges',raid.min(),raid.max(),raid.mean(),[(k,v.mean(),v.min(),v.max()) for k,v in g.items()])
for k in [0.1,.2,.5,1,2.5,10,100]:
    for base in [1,100,500,1000,2000,5248]:
        cap=round((.30*1024000/54-base)/np.mean(-np.expm1(-(raid-.03)/k)))
        pay=lambda a: base+np.mean(np.round(cap*-np.expm1(-(a-.03)/k)))
        ratios=[pay(g[L,'rare7'])/pay(g[L,'rare5']) for L in (30,50,65)]
        print('exp',k,base,cap,*np.round(ratios,6))
knots=np.arange(.04,1.161,.01)
f=lambda a: np.r_[1,np.minimum(a[:,None]-.03,knots-.03).mean(axis=0)]
a,b=[],[]
for L in (30,50,65):
    less,more=f(g[L,'rare5']),f(g[L,'rare7'])
    a.extend([1.3*less-more, more-1.15*less])
    b.extend([0,0])
res=linprog(np.zeros(len(knots)+1),A_ub=-np.array(a),b_ub=b,A_eq=[f(raid)],b_eq=[.30*1024000/54],bounds=[(1,None)]+[(0,None)]*len(knots),method='highs')
print('concave piecewise feasibility',res.message)
if res.success: print([(k,x) for k,x in zip(np.r_[.03,knots],res.x) if x])
for L in (30,50,65):
    for gk in ('rare5','rare7'):
        v=[r for r in gear if r['L']==L and r['gear']==gk]
        print('component',L,gk,[(c,round(np.mean([r[c]/r['bHp'] for r in v]),5),sum(r[c]>0 for r in v)) for c in 'DHAMC'])
from collections import defaultdict
equal=defaultdict(list)
for line in (s/'equal-calibration.jsonl').open():
    r=json.loads(line)
    equal[r['level'],r['stratum'],r['path']].append(score({**r['contribution'],'ok':r['valid']}))
assert len(equal)==48 and all(len(v)==64 for v in equal.values())
for k in [.5,.75,1,1.25,1.5,2,2.5,5,10,100]:
    for base in [1,100,250,400,600,800]:
        cap=round((.30*1024000/54-base)/np.mean(-np.expm1(-(raid-.03)/k)))
        pay=lambda a: base+np.mean(np.round(cap*-np.expm1(-(np.array(a)-.03)/k)))
        ratios=[pay(g[L,'rare7'])/pay(g[L,'rare5']) for L in (30,50,65)]
        role=[]
        for L in (30,50,65):
            for gk in ('standard4','rare7'):
                v=[pay(a) for cell,a in equal.items() if cell[:2]==(L,gk)]
                role.append(max(v)/min(v))
        print('joint',k,base,cap,*np.round(ratios,6),*np.round(role,5))
print('basis upper bound Sv65', max((f(g[65,'rare7'])/f(g[65,'rare5']))), 'knots incl beyond max',knots[-1])
for k in [1,2.5,5,7.5,10,15,25,50]:
    for base in [1000,1200,1400,1600,1800,1900,2000,2100,2200,2300,2400,2500]:
        cap=round((.30*1024000/54-base)/np.mean(-np.expm1(-(raid-.03)/k)))
        pay=lambda a: base+np.mean(np.round(cap*-np.expm1(-(np.array(a)-.03)/k)))
        ratios=[pay(g[L,'rare7'])/pay(g[L,'rare5']) for L in (30,50,65)]
        role=max(max(v)/min(v) for L in (30,50,65) for gk in ('standard4','rare7') for v in [[pay(a) for cell,a in equal.items() if cell[:2]==(L,gk)]])
        if role<1.5: print('candidate',k,base,cap,*np.round(ratios,6),round(role,5))
for k in [20,25,30,40,50]:
    for base in [1950,1960,1970,1980,1990,2000]:
        cap=round((.30*1024000/54-base)/np.mean(-np.expm1(-(raid-.03)/k)))
        a,b,c=[base+round(cap*-np.expm1(-(x-.03)/k)) for x in [.31,.32,.33]]
        pay=lambda a: base+np.mean(np.round(cap*-np.expm1(-(np.array(a)-.03)/k)))
        ratios=[pay(g[L,'rare7'])/pay(g[L,'rare5']) for L in (30,50,65)]
        role=max(max(v)/min(v) for L in (30,50,65) for gk in ('standard4','rare7') for v in [[pay(a) for cell,a in equal.items() if cell[:2]==(L,gk)]])
        if c-b<=b-a and role<1.5:
            print('rounded',k,base,cap,a,b,c,*np.round(ratios,6),round(role,5))
