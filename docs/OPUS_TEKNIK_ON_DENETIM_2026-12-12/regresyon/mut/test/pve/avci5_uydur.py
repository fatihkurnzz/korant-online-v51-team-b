import json,sys,math,collections
rows=[json.loads(l) for f in sys.argv[2:] for l in open(f) if l.strip()]
T=json.loads(sys.argv[1])
d=collections.defaultdict(dict)
for r in rows:
    if r['F']!='cur': d[(r['L'],r['path'])][r['F']]=r['win']
lg=lambda p: math.log((min(max(p,0.5),99.5))/(100-min(max(p,0.5),99.5)))
out={}
for (L,p),c in sorted(d.items()):
    t=T[str(L)]; Fs=sorted(c)
    est=None
    for a,b in zip(Fs,Fs[1:]):
        if c[a]<=t<=c[b] and c[b]>c[a]:
            x=(lg(t)-lg(c[a]))/(lg(c[b])-lg(c[a])) if lg(c[b])!=lg(c[a]) else .5
            est=a+(b-a)*x;break
    out.setdefault(p,{})[L]=round(est,3) if est else None
    print(L,p,' '.join(f'{k}:{v}' for k,v in sorted(c.items())),'->',est and round(est,3))
print(json.dumps(out))
