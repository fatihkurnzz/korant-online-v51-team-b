# 4'e 4 ölçümünün tabloları (gt/ham/ana/*.jsonl). Eşleşme iki yönde oynanır; bağımsız birim eşleşmedir.
import json,glob,collections,itertools
import numpy as np
K=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']; PR={'otaci','bozan'}
def skor(r): return .5 if r['w']=='D' else float(r['w']=='1')
def oku(kls):
    E=collections.defaultdict(list)
    for f in sorted(glob.glob(kls+'/**/tana_*.jsonl',recursive=True)):
        for l in open(f):
            r=json.loads(l); E[r['kip'],r['diz'],r['b'],r['sv'],r['s']].append(r)
    return {k:{'t1':v[0]['T1'].split('+'),'t2':v[0]['T2'].split('+'),'p':sum(map(skor,v))/len(v),'v':v} for k,v in E.items()}
def sec(E,kip=None,diz=None,b=None,sv=None):
    s=lambda a,x: a is None or (x in a if isinstance(a,(tuple,list,set)) else x==a)
    return [e for k,e in E.items() if s(kip,k[0]) and s(diz,k[1]) and s(b,k[2]) and s(sv,k[3])]
def pay(P):
    if len(P)<12: return None
    return float(np.mean(P)),1.96*float(np.std(P))/len(P)**.5,len(P)
def ikili(es,x,y):
    "biri takımında x, öbürü aynı yerde y oynarken x'in takımının payı"
    return pay([e['p'] if x in e['t1'] else 1-e['p'] for e in es if (x in e['t1'] and y in e['t2'] and y not in e['t1'] and x not in e['t2']) or (y in e['t1'] and x in e['t2'] and x not in e['t1'] and y not in e['t2'])])
def fazla(es,y):
    "takımında y'den rakibinden çok olan tarafın payı"
    P=[]
    for e in es:
        a,b=e['t1'].count(y),e['t2'].count(y)
        if a!=b: P.append(e['p'] if a>b else 1-e['p'])
    return pay(P)
def sifacili(es,kume):
    "takımda bu şifacı var, rakipte hiç şifacı yok"
    P=[]
    for e in es:
        a,b=set(e['t1']),set(e['t2'])
        if a&kume and not b&PR: P.append(e['p'])
        elif b&kume and not a&PR: P.append(1-e['p'])
    return pay(P)
def etki(es):
    "bir karakterin ortalama karaktere göre takıma kattığı kazanma puanı (en küçük kareler), 200 tekrarlı güven payı"
    X=np.array([[e['t1'].count(y)-e['t2'].count(y) for y in K] for e in es],float); Y=np.array([e['p']-.5 for e in es])
    def coz(i): return np.linalg.lstsq(np.vstack([X[i],np.ones(8)*1e3]),np.append(Y[i],0),rcond=None)[0]
    n=len(es); R=np.random.default_rng(1); B=np.array([coz(R.integers(0,n,n)) for _ in range(200)]); c=coz(np.arange(n))
    return {y:(100*c[j],196*B[:,j].std()) for j,y in enumerate(K)}
def takimlar(es):
    D=collections.defaultdict(list)
    for e in es: D['+'.join(e['t1'])].append(e['p']); D['+'.join(e['t2'])].append(1-e['p'])
    return sorted(((k,)+pay(v) for k,v in D.items() if len(v)>=12),key=lambda z:-z[1])
def ataraf(es): return float(np.mean([.5 if r['w']=='D' else float((r['w']=='1')==(r['yon']==0)) for e in es for r in e['v']]))
if __name__=='__main__':
    import sys; E=oku(sys.argv[1]); f=lambda x:'-' if x is None else f'{100*x[0]:.0f}±{100*x[1]:.0f}'
    print(sum(len(e['v']) for e in E.values()),'savaş',len(E),'eşleşme')
    for kip,diz in sorted({k[:2] for k in E}):
        svs=sorted({k[3] for k in E if k[:2]==(kip,diz)}); bs=sorted({k[2] for k in E if k[:2]==(kip,diz)}); kol=[(b,s) for b in bs for s in svs]+[(b,None) for b in bs]+[(None,None)]
        T=sec(E,kip,diz); print(f'\n## {kip} {diz}: {len(T)} eşleşme, A tarafı %{100*ataraf(T):.1f}, tur {np.mean([r["t"] for e in T for r in e["v"]]):.0f}'+(f', raunt {np.mean([r["r"] for e in T for r in e["v"]]):.1f}, yıkım {np.mean([r["yik"] for e in T for r in e["v"]]):.2f}' if kip=='anit' else ''))
        print(' '*14,' '.join(f"{(b or 'hep')[:3]}{s or ''}".rjust(7) for b,s in kol))
        sat=lambda ad,fn: print(ad.ljust(14),' '.join(f(fn(sec(E,kip,diz,b,s))).rjust(7) for b,s in kol))
        if diz=='sinif':
            for x,y in(('sur','yaran'),('agu','nisanci'),('otaci','bozan'),('alaz','boran')): sat(f'{x}>{y}',lambda es,x=x,y=y: ikili(es,x,y))
            for z in takimlar(T): print('  ',z[0].ljust(30),f(z[1:]),z[3])
        else:
            for y in K: sat(y,lambda es,y=y: fazla(es,y))
            for ad,k in(('otaci/yok',{'otaci'}),('bozan/yok',{'bozan'}),('sifaci/yok',PR)): sat(ad,lambda es,k=k: sifacili(es,k))
            q=[etki(sec(E,kip,diz,b,s)) for b,s in kol]
            for y in K: print(('etki '+y).ljust(14),' '.join(('%+.0f±%.0f'%z[y]).rjust(7) for z in q))
