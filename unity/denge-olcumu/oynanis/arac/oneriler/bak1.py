from coz_on import *
T=oku('setli');Z=oku('setsiz')
for k in ('bos0','bos15','bos20','bos25'):
    A=oku2(k)
    if A:
        if k=='bos15': E=es(A,T); print(boss(E,'temel eşi')); print(boss(es(A,Z),'setsiz eşi'))
        print(boss(A,k))
A=oku2('bos0'); print('bos0 sv eşit:',all(all(r['sv'][s]==next(t for t in T if (t['y'],t['t'])==(r['y'],r['t']))['sv'][s] if False else (r['sv'][s]['guc'],r['sv'][s]['dk'],r['sv'][s]['akce'])==tuple(next(t for t in T if (t['y'],t['t'])==(r['y'],r['t']))['sv'][s][q] for q in('guc','dk','akce')) for s in r['sv']) for r in A) if A else None)
print(dag(T,Z,'temel'))
for k in ('dag1','dag2'):
    A=oku2(k)
    if A: print(dag(A,es(A,Z),k))
