from ortak import *
import glob,yeni_b
def rd(p): return [json.loads(l) for f in sorted(glob.glob(p)) for l in open(f)]
def karsi(n,key,win=lambda r:r['w']=='A'):
    E,YN,D=oku(n,True),oku(n),rd(f'dog/ham/{n}_[0-9].jsonl')
    ks=sorted({key(r) for r in YN if key(r) is not None},key=str)
    for k in ks:
        f=lambda R:(lambda L:f'{100*sum(L)/len(L):.0f} (n{len(L)})' if L else '-')([win(r) for r in R if key(r)==k])
        print('  ',k,'| eski',f(E),'| bugün',f(YN),'| bugün+eski kemer',f(D))
print('ÇETİN');karsi('tur1_corta',lambda r:r['y'])
print('YAMAN');karsi('tur2_yorta',lambda r:r['y'])
print('BEY PARTİ');karsi('oda_o',lambda r:r['kad'] if r['evre']!='wave' else None)
print('TAKIM');karsi('takim_t',lambda r:(r['k'],r['y']))
def du(R):
    c=collections.defaultdict(list)
    for r in R:
        if r['a']==r['b']: continue
        c[r['a']].append(r['w']=='A'); c[r['b']].append(r['w']=='B')
    return {KS[y]:f"{100*sum(c[y])/len(c[y]):.0f}" for y in Y},len(R)
for a,R in(('eski',oku('duello_iyi',True)),('bugün',oku('duello_iyi')),('+eski kemer',rd('dog/ham/duello_iyi_[0-9].jsonl'))): print(a,du(R))
