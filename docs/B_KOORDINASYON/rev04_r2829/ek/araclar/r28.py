import json,gzip,sys
from collections import defaultdict
R='/home/user/korant-online-v51-team-b/docs/B_KOORDINASYON/rev04_r2829/kanit/T1/ham/'
for L in sys.argv[1].split(','):
  d=json.load(gzip.open(R+f'r28-L{L}.json.gz'))
  c=defaultdict(lambda:[0,0,0]); sp=defaultdict(lambda:[0,0])
  for r in d['rows']:
    k=(r['stratum'],r['a'],r['b']); x=c[k]; x[2]+=1
    v=1 if r['actual']=='a' else 0.5 if r['actual']=='D' else 0
    x[0]+=v; sp[r['a']][0]+=v; sp[r['a']][1]+=1; sp[r['b']][0]+=1-v; sp[r['b']][1]+=1
  print('R28',L,{k:round(100*a/b,1) for k,(a,b) in sp.items()})
  for st in ['standard4','rare7']:
    print(' ',st,' '.join(f'{a[:3]}-{b[:3]}:{100*w/n:.1f}' for (s,a,b),(w,_,n) in c.items() if s==st))
