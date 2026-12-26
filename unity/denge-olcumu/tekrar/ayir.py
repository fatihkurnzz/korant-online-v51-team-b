# Aynı karakterlerle (eski tohum) eski kural / bugünkü kural: farkın kural mı, eşya şansı mı olduğunu ayırır
from ortak import *
def rd(p): return [json.loads(l) for f in sorted(glob.glob(p)) for l in open(f)]
def f(R): return f'{100*ort(r["w"]=="A" for r in R):.0f} (n{len(R)})' if R else '-'
for ad,key in(('tur1_corta',lambda r:r['y']),('tur2_yorta',lambda r:r['y']),('oda_o',lambda r:r['kad'] if r['evre']!='wave' else None),('takim_t',lambda r:(r['k'],r['y']))):
    E,D,N=oku(ad,True),rd(f'dog/ham0/{ad}_[0-9].jsonl'),oku(ad)
    print(ad,len(E),len(D),len(N))
    for k in sorted({key(r) for r in E if key(r) is not None},key=str): print('  ',k,'| eski kural, eski karakter',f([r for r in E if key(r)==k]),'| yeni kural, eski karakter',f([r for r in D if key(r)==k]),'| yeni kural, yeni karakter',f([r for r in N if key(r)==k]))
def du(R):
    c=collections.defaultdict(list)
    for r in R:
        if r['a']==r['b']: continue
        c[r['a']].append(r['w']=='A'); c[r['b']].append(r['w']=='B')
    return {KS[y]:f"{100*sum(c[y])/len(c[y]):.0f}" for y in Y},len(R)
for a,R in(('eski/eski',oku('duello_iyi',True)),('yeni kural/eski karakter',rd('dog/ham0/duello_iyi_[0-9].jsonl')),('yeni/yeni',oku('duello_iyi'))): print(a,du(R))
