import glob,json,collections,statistics as st,math
Y='sur yaran agu nisanci otaci bozan alaz boran'.split()
K=('setli','setsiz'); C={k:sorted(glob.glob(f'{k}/*.gun.jsonl')) for k in K}
ad=lambda f:f.split('/')[1].split('.')[0]
print('eş',[ad(f) for f in C['setli']]==[ad(f) for f in C['setsiz']])
# boss ilk deneme
for k in K:
    d=collections.defaultdict(lambda:[0,0,0,0]); 
    for f in glob.glob(f'{k}/*.sefer.txt'):
        gor=set()
        for l in open(f):
            x=l.rstrip('\n').split('|')
            if x[3]!='boss': continue
            e=d[x[2]]; e[0]+=1; e[1]+=x[5]=='1'
            if x[2] not in gor: gor.add(x[2]); e[2]+=1; e[3]+=x[5]=='1'
    print(k,'boss ilk denemede geçen', {b:f'{v[3]}/{v[2]}' for b,v in sorted(d.items(),key=lambda t:[int(q) for q in t[0].split("-")])})
    t=[sum(v[i] for v in d.values()) for i in range(4)]; print(k,'toplam boss',t, 'ilk %',round(100*t[3]/t[2]))
# hız: eşli fark
def gun(f): return [json.loads(l) for l in open(f)]
def ilk(f,sv):
    t=0
    for g in gun(f):
        t+=g['dk']
        if g['sv']>=sv: return t,g['gun']
G={k:{ad(f):gun(f) for f in C[k]} for k in K}
# para, taş, güç: seviye geçişinde gün sonu
for k in K:
    r=[]
    for sv in (30,40,50,60,65):
        v=[]
        for a,gs in G[k].items():
            for g in gs:
                if g['sv']>=sv: v.append((g['akce'],g['hurda'][0],g['dusus'])); break
        r.append((sv,round(st.median(x[0] for x in v))))
    print(k,'akçe ort',r,'toplam dk',round(st.mean(sum(g['dk'] for g in gs) for gs in G[k].values())))
print(list(G['setli'].values())[0][3].keys()); g=list(G['setli'].values())[0][3]; print({q:g[q] for q in g if q not in('esya','tree','act','pts')})
