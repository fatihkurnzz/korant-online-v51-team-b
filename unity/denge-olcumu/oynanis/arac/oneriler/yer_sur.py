from sinif_on import *
import re
def L(r): return [x for x in r['sefer'] if x[5]=='0' and 20<=int(x[1])<48]
for k,d in {'bugün':[r for r in oku('setli') if r['y']=='sur'],**{k:[r for r in oku2(k) if r['y']=='sur'] for k in('n10','n0','uclu','iki','m33b','m33c','m33a')}}.items():
    if not d: continue
    c=collections.Counter(min(int(x[1])//2*2,46) for r in d for x in L(r)); n=len(d)
    print(f"{k:6s} n{n}",{s:round(c[s]/n,1) for s in range(20,48,2) if c[s]})
    for s in (24,28,30,32,34,36,38,42): print('   ',s,collections.Counter(re.sub(r' \+(\d+)',r'+\1',ilk(r,s,'esya')['wr'][0]) for r in d).most_common(4)) if k in('bugün','n10','iki') else None
