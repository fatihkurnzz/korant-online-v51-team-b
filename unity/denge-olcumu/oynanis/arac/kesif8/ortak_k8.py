# 8 saatlik keşif kuralı: yeni koşu (/dev/shm/k/oy_b/k) ile eski koşu (/dev/shm/k/eski/k) yan yana
import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/biriktir')
import oku_b
from rapor_b import *
import math
YENI,ESKI='/dev/shm/k/oy_b/k/','/dev/shm/k/eski/k/'
def okuk(kol,kok): oku_b.K=kok; return oku_b.oku(kol)
BL=json.load(open(V+'bolumler.json')); BL=BL if isinstance(BL,list) else next(v for v in BL.values() if isinstance(v,list)); BA={b['id']:(b['ad'],b['lvl']) for b in BL}
g=lambda Q,y:[r for r in Q if y in(r['y'],'hepsi')]
yz=lambda a,b:round(100*(math.exp((a-b)/2)-1)); gm=lambda R,k:mn([sv(r,k)['guc'] for r in R]); im=lambda v:('+' if v>0 else '−' if v<0 else '')+f'%{abs(v)}'
ar=lambda l:f"{min(l)}" if min(l)==max(l) else f"{min(l)}–{max(l)}"
def md(R): v=[d['s'].get('meydan',[0,0]) for r in R for d in r['gun'] if 50<=d['sv0']<65]; return round(100*sum(x[1] for x in v)/sum(x[0] for x in v))
def yb(R): q=[x for r in R for x in r['sefer'] if x[2][0]=='Y' and x[5]!='0']; return mn([float(x[7]) for x in q]),mn([float(x[8]) for x in q])
def yer(R,n=3):
    c=collections.Counter(x[2] for r in R for x in r['sefer'] if x[5]=='0' and x[2][0] not in 'CY'); return [(f"{BA[k][0]} ({k}, Sv {BA[k][1]})",v) for k,v in c.most_common(n)]
def b100(R): q=[next(d for d in r['gun'] if d['sinir']=='bitti' or d['sinir'][0] in 'CY') for r in R]; return [d['gun'] for d in q],[d['sv'] for d in q]
def kes(R): D=[son65(r) for r in R]; return dict(sayi=mn([d['kesif'][0]/d['gun'] for d in D]),saat=mn([d['kesif'][2]/60/d['gun'] for d in D]),para=mn([d['kesif'][4] for d in D]))
def kespay(R): D=[son65(r)['df'] for r in R]; G,_=gelir(R); return 100*G['kesif.claim']/sum(G.values()),100*mn([d['kesif.claim'][2]/sum(v[2] for v in d.values()) for d in D])
def kural(A,H,F):  # koşunun istenen kurallarla oynandığını ham dosyadan denetler
    for r in A+H:
        d=[x for x in r['gun'] if x['sv']<50][-1]; assert not orsay(d) and sum(v[0] for v in d['orsG'].values())<=1 and d['oh'][1]==d['oh'][2]==d['kozAl']==d['oh'][5]==0
    for r in A+H+F: assert max(orsay(r['gun'][-1]),default=0)<=7
    assert all(not orsay(r['gun'][-1]) for r in H)
def kesgun(Q):  # her gün keşif süresi: üst sınır, eksik günler (son gün hariç; karakter gün ortasında bitirebilir)
    ust=max(v for r in Q for v in r['gun'][-1]['kesGun'].values()); eksik=[(r['kol'],r['y'],r['t'],k,v) for r in Q for k,v in list(sorted(r['gun'][-1]['kesGun'].items()))[:-1] if v<480]; ret=sum(r['gun'][-1]['kesRet'] for r in Q)
    gunler=sum(len(r['gun'])-len(r['gun'][-1]['kesGun']) for r in Q); return ust,eksik,ret,gunler
ok=lambda a,b,b_='.1f':f"{f(a,b_)} → {f(b,b_)}"
