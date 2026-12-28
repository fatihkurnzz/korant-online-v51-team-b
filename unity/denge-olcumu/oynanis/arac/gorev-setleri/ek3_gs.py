import glob,json,collections,statistics as st
K=('setli','setsiz'); gun=lambda f:[json.loads(l) for l in open(f)]
son={k:{f.split('/')[1][:-10]:gun(f) for f in glob.glob(f'{k}/*.gun.jsonl')} for k in K}
def topla(k,q,i): return [r[-1]['df'].get(q,[0,0,0,0])[i] for r in son[k].values()]
for k in K: print(k,'harcama kişi başı',{q:round(st.mean(topla(k,q,1))) for q in('anvil.upgrade','mine.upgrade','market.buy','npc.pot','npc.buy')},'kalan akçe',round(st.mean(r[-1]['akce'] for r in son[k].values())),'düşüş',round(st.mean(r[-1]['dusus'] for r in son[k].values()),1))
def at(r,sv,q,i): 
    g=next(x for x in r if x['sv']>=sv); return g['df'].get(q,[0,0])[i] if q!='akce' else g['akce']
for sv in (20,30,40,50): print('Sv',sv,{k:{q:round(st.mean(at(r,sv,q,1) for r in son[k].values())) for q in('anvil.upgrade','market.buy','npc.buy','npc.pot','mine.upgrade')} for k in K},{k:round(st.mean(at(r,sv,'akce',0) for r in son[k].values())) for k in K})
def seri(f,i):
    o={}
    for l in open(f): x=l.split('|'); o[int(x[0])]=float(x[i])
    return o
def al(o,sv): return o[min(k for k in o if k>=sv)]
import math
for sv in (10,15,20,25,30,35,40,45,50,55,60,65):
    v=[];w=[]
    for a in sorted(glob.glob('setli/*.sv.txt')):
        b=a.replace('setli','setsiz'); v.append((al(seri(a,2),sv)/al(seri(b,2),sv)-1)*100); w.append((al(seri(a,3),sv)-al(seri(b,3),sv))/1000)
    e=lambda x:1.96*st.stdev(x)/len(x)**.5
    print(sv,'süre %',round(st.mean(v),1),'±',round(e(v),1),'| güç %',*(round((math.exp(q/2)-1)*100,1) for q in(st.mean(w),st.mean(w)-e(w),st.mean(w)+e(w))))
# seviye aralıklarında setin sağladığı zaman kazancı
for a,b in((1,10),(10,20),(20,30),(30,40),(40,50),(50,65)):
    r=[]
    for k in K: r.append(st.mean(al(seri(f,2),b)-(al(seri(f,2),a) if a>1 else 0) for f in glob.glob(f'{k}/*.sv.txt')))
    print(a,b,[round(x) for x in r])
# 45 setinin parça türüne göre takılı hali; 'esya' : [ad,artı,g,?]
yuva={'zırh':('helm','chest','legs','gloves','boots'),'takı':('ear1','ear2','ring1','ring2','neck','belt'),'silah/kalkan':('wr','wl')}
