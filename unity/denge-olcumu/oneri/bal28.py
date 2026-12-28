# bugünkü denge ölçümü (28.12, yeni tohumlar) ile 27.12 ölçümünü yan yana koyar
import sys,json; O='/tmp/claude-0/s/333146627877/scratchpad/devir/depo/unity/denge-olcumu/oneri'
sys.path[:0]=[O,'/tmp/claude-0/s/333146627877/scratchpad/denge2']; sys.argv=['x','acik','acik']
import oz,pve; kod=open(O+'/r10.py').read().split("if __name__")[0]
K={'eski':'/dev/shm/k/m/eski/h/','yeni':'/dev/shm/k/m/yeni_h/'}; T={}
for k,w in K.items():
    oz.W=w; pve.W=w; G={}; exec(kod.replace("import sys; AD=sys.argv[1]; AP=sys.argv[2]; sys.argv=['x'];","import sys;").replace('from oz import *;','from oz import *; W=%r;'%w),G)
    D={n:G['du'](d) for n,d in(('bugün','acik'),('çarpansız','hepsi'))}; t=T[k]={}
    for n,R in D.items():
        for b in('iyi','essiz'):
            for y,v in G['b1'](R,b).items(): t['1e1',n,b,y]=v
    for n,d in(('bugün','acik'),('çarpansız','hepsi')):
        for kp in('anit','banner'):
            for y,v in G['d4'](d,kp).items():
                if v: t['4e4',n,kp,y]=100*v[0]; t['4e4±',n,kp,y]=100*v[1]
    for n,d in(('bugün','acik'),('sınıf gücü kapalı','sinif')):
        P=pve.oku(d)
        for b in('orta','iyi','essiz'):
            for yer in('+0','+5','+10','cetin','yaman','kule60','kule80','kule100'):
                for y in G['Y']:
                    q=P.get((y,b,yer))
                    if q: t['pve',n,b+' '+yer,y]=100*G['ort']([a[0] for a in q])
    t['sayı']=sum(len(R) for R in D.values())
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
S=sorted({k[:3] for t in T.values() for k in t if isinstance(k,tuple) and '±' not in k[0]}); print('sınıf: eski→yeni',' '.join(Y)); F=[]
for s in S:
    r=[]
    for y in Y:
        a,b=T['eski'].get(s+(y,)),T['yeni'].get(s+(y,)); r.append('-' if a is None or b is None else f'{a:.0f}→{b:.0f}')
        if a is not None and b is not None: F.append((abs(a-b),s,y,round(a),round(b)))
    print(' | '.join(s),'|',' '.join(x.rjust(8) for x in r))
print('ortalama fark %.1f puan, en büyükler'%(sum(f[0] for f in F)/max(1,len(F))),sorted(F,reverse=True)[:8]); json.dump({'|'.join(k) if isinstance(k,tuple) else k:v for k,v in T['yeni'].items()},open('yeni.json','w'),ensure_ascii=False,indent=0)
