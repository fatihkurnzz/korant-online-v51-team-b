import json,gzip,statistics as S
from collections import defaultdict
T='/home/user/korant-online-v51-team-b/docs/B_KOORDINASYON/rev04_r2829/kanit/'
def cells(f):
  d=json.load(gzip.open(f)); c=defaultdict(lambda:[0,0]); sp=defaultdict(lambda:[0,0]); 
  for r in d['rows']:
    v=1 if r['actual']=='a' else 0.5 if r['actual']=='D' else 0
    x=c[(r['stratum'],r['a'],r['b'])]; x[0]+=v; x[1]+=1; sp[r['a']][0]+=v; sp[r['a']][1]+=1; sp[r['b']][0]+=1-v; sp[r['b']][1]+=1
  return {k:100*w/n for k,(w,n) in c.items()},{k:100*w/n for k,(w,n) in sp.items()},d.get('secimler')
for pr in ['r28','r29']:
  dc=[];ds=[];dcs=[]
  for L in range(54,66):
    a,sa,se1=cells(T+f'T1/ham/{pr}-L{L}.json.gz'); b,sb,se2=cells(T+f'hedefli2/v1/{pr}-L{L}.json.gz')
    for k in a:
      same = pr=='r28' or (se1[str(L)][k[0]][k[1]]==se2[str(L)][k[0]][k[1]] and se1[str(L)][k[0]][k[2]]==se2[str(L)][k[0]][k[2]])
      (dc if same else dcs).append(b[k]-a[k])
    ds+= [sb[k]-sa[k] for k in sa]
  print(pr,'cell diff sd (same sel)',round(S.pstdev(dc),2),len(dc),' diff-sel sd',round(S.pstdev(dcs),2) if dcs else '-',len(dcs),' spec diff sd',round(S.pstdev(ds),2))
