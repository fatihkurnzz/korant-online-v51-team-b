import json,sys,collections
P=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran'];PR=['default','alt','offense']
def load(f,L):
    t=json.load(open(f))['turnuvalar'][str(L)];B=[tuple(x) for x in t['B']];W=collections.defaultdict(lambda:[0,0])
    for m in t['matches']:
        v=1 if m['winner']=='i' else .5 if m['winner']=='D' else 0
        W[(m['stratum'],m['i'],m['j'])][0]+=v;W[(m['stratum'],m['i'],m['j'])][1]+=1
    def sc(st,x,y):
        if (st,x,y) in W: w,n=W[(st,x,y)];return w/n
        w,n=W[(st,y,x)];return 1-w/n
    return B,sc
tot=collections.Counter()
for L in map(int,sys.argv[2].split(',')):
    B,sc=load(sys.argv[1]%L,L);idx={b:i for i,b in enumerate(B)}
    # V: profiles within 6 pts of best avg vs all opp profiles
    av={b:sum(sc(st,idx[b],idx[c]) for st in ['standard4','rare7'] for c in B if c[0]!=b[0])/(2*21) for b in B}
    V={b for b in B if av[b]>=max(av[(b[0],p)] for p in PR)-0.06}
    for st in ['standard4','rare7']:
        for a in V:
            for b in V:
                if a[0]>=b[0] or a[0]==b[0]: continue
                s=sc(st,idx[a],idx[b])
                if 0.25<=s<=0.75: continue
                strong,weak=(a,b) if s>0.75 else (b,a)
                cls='GUCLU_OLAGAN' if strong[1]=='default' else 'z2_ile_frenlenebilir'
                tot[cls]+=1; print(L,st,strong,weak,round(100*max(s,1-s)),cls)
print(dict(tot))
