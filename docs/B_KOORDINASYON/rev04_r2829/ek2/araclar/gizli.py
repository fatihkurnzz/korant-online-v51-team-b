import json,gzip,sys
R=sys.argv[1]; P=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
tot=0; sat=[]
for L in range(12,66):
    D={T:json.load(gzip.open(f'{R}/kanit/{T}/ham/r29-L{L}.json.gz')) for T in ('T1','T2')}
    for st in ('standard4','rare7'):
        B=D['T1']['turnuvalar'][str(L)]['B']; idx={(a,b):i for i,(a,b) in enumerate(B)}
        M1=D['T1']['turnuvalar'][str(L)]['M'][st]; M2=D['T2']['turnuvalar'][str(L)]['M'][st]
        cand={p:set() for p in P}
        for T in D:
            s=D[T]['secimler'][str(L)][st]
            for p in P: cand[p].add(s[p])
            k=D[T]['kararlilik'][str(L)][st].get('splitHalf',{})
            for h in ('halfA','halfB'):
                for p in P:
                    if h in k: cand[p].add(k[h][p])
        for i,a in enumerate(P):
            for b in P[i+1:]:
                for pa in cand[a]:
                    for pb in cand[b]:
                        m1=M1[idx[(a,pa)]][idx[(b,pb)]]; m2=M2[idx[(a,pa)]][idx[(b,pb)]]; m=50*(m1+m2)
                        if m>80 or m<20: tot+=1; sat.append((L,st[:3],f'{a}.{pa[:3]}-{b}.{pb[:3]}',round(100*m1,1),round(100*m2,1),'KESIN' if len(cand[a])==1 and len(cand[b])==1 else ''))
print('gizli ihlal hücresi',tot,'seviye',len({x[0] for x in sat}))
for x in sat: print(x)
