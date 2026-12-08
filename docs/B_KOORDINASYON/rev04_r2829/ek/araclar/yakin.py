import json,gzip,sys
from collections import defaultdict
R='/home/user/korant-online-v51-team-b/docs/B_KOORDINASYON/rev04_r2829/kanit/T1/ham/'
K=json.load(open('/home/user/korant-online-v51-team-b/test/denge/KS1_KABUL_TANIMI.json'))['specialist']['roles']
for proto in ['r28','r29']:
  print('==',proto)
  for L in range(12,66):
    d=json.load(gzip.open(R+f'{proto}-L{L}.json.gz'))
    c=defaultdict(lambda:[0,0]); sp=defaultdict(lambda:[0,0])
    for r in d['rows']:
      v=1 if r['actual']=='a' else 0.5 if r['actual']=='D' else 0
      x=c[(r['stratum'],r['a'],r['b'])]; x[0]+=v; x[1]+=1
      sp[r['a']][0]+=v; sp[r['a']][1]+=1; sp[r['b']][0]+=1-v; sp[r['b']][1]+=1
    out=[]
    for (s,a,b),(w,n) in c.items():
      p=100*w/n
      if p<24 or p>76: out.append(f'{a[:3]}-{b[:3]}/{s[:3]}:{p:.1f}')
    for a,(w,n) in sp.items():
      p=100*w/n; lo,hi=K[a]['absolute_score_inclusive']
      if p<lo+2 or p>hi-2: out.append(f'SP {a}:{p:.1f}[{lo},{hi}]')
    if out: print(L,' '.join(out))
