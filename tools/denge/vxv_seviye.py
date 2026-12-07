import json,os,sys,gzip
P=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran'];PROF=['default','alt','offense'];ST=['standard4','rare7']
mdir=sys.argv[1];out={}
for L in range(12,66):
    f=f'{mdir}/L{L}.json';t=json.load(open(f))['turnuvalar'][str(L)];B=[tuple(x) for x in t['B']];W={}
    for m in t['matches']:
        k=(m['stratum'],m['i'],m['j']);w,n=W.get(k,(0.0,0));W[k]=(w+(1 if m['winner']=='i' else .5 if m['winner']=='D' else 0),n+1)
    def sc(st,x,y):
        if (st,x,y) in W: w,n=W[(st,x,y)];return w/n
        w,n=W[(st,y,x)];return 1-w/n
    idx={b:i for i,b in enumerate(B)};V={a:set(PROF) for a in P}
    for _ in range(10):
        av={(a,pa):sum(sc(st,idx[(a,pa)],idx[(b,pb)]) for st in ST for b in P if b!=a for pb in V[b])/sum(1 for st in ST for b in P if b!=a for pb in V[b]) for a in P for pa in PROF}
        nv={a:{pa for pa in PROF if av[(a,pa)]>=max(av[(a,q)] for q in PROF)-0.06} for a in P}
        if nv==V:break
        V=nv
    c=0;ex=[]
    for st in ST:
        for i in range(8):
            for j in range(i+1,8):
                for pa in V[P[i]]:
                    for pb in V[P[j]]:
                        v=sc(st,idx[(P[i],pa)],idx[(P[j],pb)])
                        if v<.25 or v>.75: c+=1;ex.append(f'{st[:4]} {P[i]}:{pa}-{P[j]}:{pb} {round(100*v)}')
    out[L]={'sert':c,'ornek':ex[:6]}
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
print(' '.join(f'{L}:{v["sert"]}' for L,v in out.items()))
