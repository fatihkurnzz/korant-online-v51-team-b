# Sur Bekçisi kolları: karakter başına Sv 20-48 yenilgileri (eşli), 40 ve 45'e varış, eldeki silah
import re
from sinif_on import *
def yk(r,a,b): return sum(x[5]=='0' and a<=int(x[1])<b for x in r['sefer'])
Q={k:{r['t']:r for r in oku2(k) if max(r['sv'])>=45} for k in sys.argv[1:]}
Q['bugün']={r['t']:r for r in oku('setli') if r['y']=='sur'} | Q.pop('bugun',{})
for k,d in Q.items():
    t=sorted(d); a=[yk(d[i],20,46) for i in t]; b=[yk(d[i],30,46) for i in t]
    if not t: print(k,'yok'); continue
    print(f"{k:6s} n{len(t)} Sv20-45 yenilgi {st.mean(a):.1f} {a} | Sv30-45 {st.mean(b):.1f} | dk Sv40 {med([ilk(d[i],40,'dk') for i in t]):.0f} Sv45 {med([ilk(d[i],45,'dk') for i in t]):.0f} | güç30/35/40/45",[round(st.mean([ilk(d[i],s,'guc') for i in t]),2) for s in(30,35,40,45)],'| Sv36 elde',collections.Counter(re.sub(r' \+\d','',ilk(d[i],36,'esya')['wr'][0]) for i in t).most_common(3))
