import json,gzip,sys
R='/home/user/korant-online-v51-team-b/docs/B_KOORDINASYON/rev04_r2829/kanit/T1/ham/'
L=sys.argv[1]; st=sys.argv[2]
d=json.load(gzip.open(R+f'r29-L{L}.json.gz'))
t=d['turnuvalar'][L]; B=t['B']; M=t['M'][st]
sec=d['secimler'][L][st]
print('sec',sec)
print('bask',json.dumps(d['baskinlik'][L][st]))
names=[f"{p[:3]}.{q[:3]}" for p,q in B]
print('       '+' '.join(f'{n:>7}' for n in names))
for i,n in enumerate(names):
  print(f'{n:>7}'+' '.join('   -   ' if M[i][j] is None else f'{100*M[i][j]:7.1f}' for j in range(len(B))))
# final measured pair cells
rows=d['rows']; from collections import defaultdict
c=defaultdict(lambda:[0,0,0])
for r in rows:
  if r['stratum']!=st: continue
  k=(r['a'],r['b']); x=c[k]; x[2]+=1
  if r['actual']=='a': x[0]+=1
  elif r['actual']=='D': x[1]+=1
print({f'{a}-{b}':round(100*(w+0.5*D)/n,1) for (a,b),(w,D,n) in c.items()})
