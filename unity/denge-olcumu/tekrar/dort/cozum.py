# 4v4 sonuçları: python3 cozum.py <klasör>
import json,glob,sys,collections,math,itertools
import numpy as np
K=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']; AD=dict(zip(K,['Sur','Yaran','Ağu','Nişancı','Otacı','Bozan','Alaz','Boran']))
R=[json.loads(l) for d in sys.argv[1:] for f in glob.glob(d+'/tana*.jsonl') for l in open(f)]
def skor(r): return .5 if r['w']=='D' else 1.0 if r['w']=='1' else 0.0
# eşleşme = iki yönün ortalaması (bağımsız birim)
E=collections.defaultdict(list)
for r in R: E[(r['kip'],r['diz'],r['b'],r['sv'],r['s'])].append(r)
def grup(f): 
    g=collections.defaultdict(list)
    for k,v in E.items():
        if f(k): g[k]=v
    return g
def oran(es,sart):
    """sart(T1,T2) -> 1: T1 lehine say, 2: T2 lehine, None: kullanma"""
    P=[]
    for v in es.values():
        for t,o in sart(v[0]['T1'].split('+'),v[0]['T2'].split('+')):
            m=sum(skor(r) for r in v)/len(v); P.append(m if t==1 else 1-m)
    if len(P)<8: return None
    m=np.mean(P); return 100*m,196*np.std(P)/len(P)**.5,len(P)
def yazim(x): return '-' if x is None else f"{x[0]:.0f}±{x[1]:.0f}"
if __name__=='__main__':
    print(len(R),'savaş',len(E),'eşleşme')
    kipler=sorted({k[:2] for k in E})
    for kip,diz in kipler:
        svs=sorted({k[3] for k in E if k[:2]==(kip,diz)}); bs=sorted({k[2] for k in E if k[:2]==(kip,diz)})
        print('\n##',kip,diz)
        yon=[r for k,v in E.items() if k[:2]==(kip,diz) for r in v]; a=np.mean([.5 if r['w']=='D' else float((r['w']=='1')==(r['yon']==0)) for r in yon]); print('A tarafı %%%.1f'%(100*a),'ort. tur %.0f'%np.mean([r['t'] for r in yon]), ('raunt %.1f yıkım %.2f öldürme %.1f'%(np.mean([r['r'] for r in yon]),np.mean([r['yik'] for r in yon]),np.mean([r['p1']+r['p2'] for r in yon]))) if kip=='anit' else '')
        kol=[(b,s) for b in bs for s in svs]+[('hep',0)]
        print(' '*12,' '.join(f"{b[:3]}{s or ''}".rjust(7) for b,s in kol))
        def sec(b,s): return grup(lambda k:k[:2]==(kip,diz) and (b=='hep' or (k[2]==b and k[3]==s)))
        # bir takımda var, ötekinde yok
        for y in K:
            def s1(t1,t2,y=y):
                if diz=='sinif':
                    if (y in t1)!=(y in t2): yield (1 if y in t1 else 2),0
                elif t1.count(y)!=t2.count(y): yield (1 if t1.count(y)>t2.count(y) else 2),0
            print(AD[y].ljust(12),' '.join(yazim(oran(sec(b,s),s1)).rjust(7) for b,s in kol))
        if diz=='serbest':
            P={'otaci','bozan'}
            for ad,kume in (('Otacı/yok',{'otaci'}),('Bozan/yok',{'bozan'}),('Şifacı/yok',P)):
                def s2(t1,t2,kume=kume):
                    a=kume&set(t1); b=kume&set(t2)
                    if a and not P&set(t2): yield 1,0
                    elif b and not P&set(t1): yield 2,0
                print(ad.ljust(12),' '.join(yazim(oran(sec(b,s),s2)).rjust(7) for b,s in kol))
            # doğrusal etki: takımda bir karakter ortalamanın yerine geçince kazanma puanı
            print('etki (puan; ortalama karakter yerine)'); sat=collections.defaultdict(list)
            for b,s in kol:
                g=sec(b,s); X=[];Y=[]
                for v in g.values(): t1=v[0]['T1'].split('+');t2=v[0]['T2'].split('+'); X.append([t1.count(y)-t2.count(y) for y in K]); Y.append(np.mean([skor(r) for r in v])-.5)
                X=np.array(X,float);Y=np.array(Y); c,*_=np.linalg.lstsq(np.vstack([X,np.ones(8)*1e3]),np.append(Y,0),rcond=None)
                for y,z in zip(K,c): sat[y].append(100*z)
            for y in K: print(AD[y].ljust(12),' '.join(('%+.0f'%z).rjust(7) for z in sat[y]))
        else:
            g=sec('hep',0); D=collections.defaultdict(list)
            for v in g.values():
                m=np.mean([skor(r) for r in v]); D[v[0]['T1']].append(m); D[v[0]['T2']].append(1-m)
            s=sorted(D.items(),key=lambda x:-np.mean(x[1])); print('takımlar:'); [print('  %-30s %%%.0f (%d)'%(' '.join(AD[y] for y in k.split('+')),100*np.mean(v),len(v))) for k,v in s]
