from ortak_p import *
R=al(); A=R['yog']; P4=R['prem4']; A2=[r for r in A if r['t'] in '12']
def bant(Q):
    b=[1,33,40,45,50,55,60,65]; return {f'{x}-{y}':round(mn([gunS(r,y)-(gunS(r,x) if x>1 else 0) for r in Q]),1) for x,y in zip(b,b[1:])}
print('bant yog',bant(A2)); print('bant prem4',bant(P4))
for a,Q in (('yog',A2),('prem4',P4)):
    t=pay(Q,1,65,3); print(a,'yakut kaynak',{k:round(v/len(Q)) for k,v in t.most_common(12)},'top',round(sum(t.values())/len(Q)))
    t=pay(Q,1,65,0); print(a,'akçe',round(sum(t.values())/len(Q)/1e3),{k:round(v/len(Q)/1e3) for k,v in t.most_common(9)})
# gün 1 yakut kaynakları
t=collections.Counter()
for r in A2:
    for k,v in r['gun'][0]['df'].items(): t[k]+=v[3]/len(A2)
print('gün1 yakut',{k:round(v) for k,v in t.most_common(8)})
# savaş başına deneyim oranı: aynı bölüm, seri savaş (Premium düzeyine göre)
def seri(r): 
    o={}
    for a,b in zip(r['gun'],r['gun'][1:]):
        if b['sv0']<65 and a['sinir']=='bitti' and b['sv']<65: o[b['gun']]=(b['df']['seri'][2]-a['df'].get('seri',[0]*4)[2])/max(1,b['s']['seri'][0])
    return o
E={(r['y'],r['t']):seri(r) for r in A2}; q=collections.defaultdict(list)
for r in P4:
    s=seri(r); lv={d['gun']:(d['prem'][1]) for d in r['gun']}
    for g,v in s.items():
        if g in E[(r['y'],r['t'])]: q[lv[g]].append(v/E[(r['y'],r['t'])][g])
print('seri savaş deneyim oranı prem/yok',{k:(round(mn(v),3),len(v)) for k,v in sorted(q.items())})
for a,Q in (('yog',A2),('prem4',P4)): print(a,'köz alınan',mn([son65(r)['kozAl'] for r in Q]),'kozharc',mn([son65(r)['ohKoz'] for r in Q]),'meydan 12-49',end=' '); v=[d['s'].get('meydan',[0,0]) for r in Q for d in r['gun'] if d['sv0']<50]; print(round(100*sum(x[1] for x in v)/sum(x[0] for x in v)),'50-64',md(Q),'en az para 50+',min(d['akce'] for r in Q for d in r['gun'] if d['sv']>=50)/1e6, 'arti',arti(Q,65,'z'),arti(Q,65,'wr'))
# premium karşılaştırma çiftleri
C=[(r,p) for r in A2 for p in P4 if (r['y'],r['t'])==(p['y'],p['t'])]; print(len(C),'gün65 farkı',collections.Counter(gunS(r,65)-gunS(p,65) for r,p in C),'gün50',collections.Counter(gunS(r,50)-gunS(p,50) for r,p in C)); d=[son65(p)['akce']-son65(r)['akce'] for r,p in C]; import statistics as st; print('para farkı',mn(d)/1e3,st.stdev(d)/4/1e3)
# aynı günde (17) seviye
print('gün17 sv',collections.Counter(r['gun'][16]['sv'] for r in A2),collections.Counter(p['gun'][16]['sv'] for p in P4))
print('Ç/Y yen',sum(yen(r,65,99,'C')+yen(r,65,99,'Y') for r in A),'takılınan en uzun', max(collections.Counter(d['sinir'] for d in r['gun'] if d['sinir'][0] not in 'CYb').most_common(1)[0][1] if any(d['sinir'][0] not in 'CYb' for d in r['gun']) else 0 for r in A))
