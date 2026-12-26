# Kuralların etkisi: aynı karakter ve tohum, eski kural -> bugünkü kural
from ortak import *
def rd(p): return [json.loads(l) for f in sorted(glob.glob(p)) for l in open(f)]
def veri():
    o={}; w=lambda R:ort(r['w']=='A' for r in R)
    for ad,key in(('tur1_corta',lambda r:('tur1_corta',r['y'])),('tur2_yorta',lambda r:('tur2_yorta',r['y'])),('oda_o',lambda r:('oda',r['kad']) if r['evre']!='wave' else None),('takim_t',lambda r:('takim',r['k'],r['y']))):
        E,D=oku(ad,True),rd(S+f'denge2/dog/ham0/{ad}_[0-9].jsonl'); assert len(E)==len(D)
        for k in {key(r) for r in E}-{None}: o[k]=(w([r for r in E if key(r)==k]),w([r for r in D if key(r)==k]))
    du=[]
    for R in(oku('duello_iyi',True),rd(S+'denge2/dog/ham0/duello_iyi_[0-9].jsonl')):
        c=collections.defaultdict(list)
        for r in R:
            if r['a']!=r['b']: c[r['a']].append(r['w']=='A'); c[r['b']].append(r['w']=='B')
        du.append({y:ort(c[y]) for y in Y})
    for y in Y: o['duello',y]=(du[0][y],du[1][y])
    return o
