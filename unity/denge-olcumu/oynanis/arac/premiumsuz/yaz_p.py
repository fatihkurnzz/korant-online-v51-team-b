# premiumsuz.md: bütün sayılar ham dosyadan
from ortak_p import *
R=al(); T3=['yog','iki','bir']; TA=dict(yog='Günde 4 giriş, süre sınırsız',iki='Günde 2 giriş, 20’şer dakika',bir='Günde 1 giriş, 20 dakika')
sa65=lambda r: sv(r,65)['dk']/60
HAM={a:okuk(k,YENI) for a,k in KOL}; SAY={a:len(HAM[a]) for a in HAM}
def gs(r,k): return gunS(r,k)
def o1(l): return f(mn(l))
def arg(l,ek=''): return ar(l)+ek
def yb_(Q): v=[kbit(r,'Y') for r in Q]; b=[x for x in v if x]; return (arg(b) if len(b)==len(v) else f"{arg(b)} ({len(b)}/{len(v)})")
def cb_(Q): v=[kbit(r,'C') for r in Q]; b=[x for x in v if x]; return (arg(b) if len(b)==len(v) else f"{arg(b)} ({len(b)}/{len(v)})")
def varist():
    s=[]
    for a in T3:
        Q=HAM[a]; s.append([TA[a],f(mn([dkort(r,1,65) for r in Q]),'.0f')+' dk',arg([gs(r,50) for r in Q]),arg([gs(r,60) for r in Q]),arg([gs(r,65) for r in Q]),f(mn([sa65(r) for r in Q])),cb_(Q),yb_(Q)])
    return tb(['Oyuncu','Günde','Sv 50','Sv 60','Sv 65','65’e saat','Çetin','Yaman'],s)
def sinift():
    s=[]
    for y in Y:
        q={a:g(HAM[a],y) for a in T3}; L=yer(q['yog']+q['iki']+q['bir'],1)
        s.append([AD[y],*(ar([gs(r,65) for r in q[a]]) for a in T3),*(('-' if not [kbit(r,'Y') for r in q[a] if kbit(r,'Y')] else ar([kbit(r,'Y') for r in q[a] if kbit(r,'Y')]))+('' if all(kbit(r,'Y') for r in q[a]) else f" ({sum(bool(kbit(r,'Y')) for r in q[a])}/{len(q[a])})") for a in T3),f(mn([sa65(r) for r in q['yog']])),' / '.join(f(mn([yen(r,1,66) for r in q[a]])) for a in T3),L[0][0].split(' (')[0] if L else 'yok'])
    return tb(['Uzmanlık','Sv 65: 4 giriş','2 giriş','1 giriş','Yaman: 4 giriş','2 giriş','1 giriş'],[x[:7] for x in s])+'\n\n@@\n\n'+tb(['Uzmanlık','65’e saat','Yenilgi: 4 giriş','2 giriş','1 giriş','En çok yenildiği'],[[x[0],x[7],*x[8].split(' / '),x[9]] for x in s])
BANT=[1,33,40,45,50,55,60,65]
def bant(Q): return [mn([gs(r,y)-(gs(r,x) if x>1 else 0) for r in Q]) for x,y in zip(BANT,BANT[1:])]
def bantt():
    v={a:bant(HAM[a]) for a in T3}; return tb(['Seviye aralığı']+[TA[a] for a in T3],[[f'Sv {x}–{y}']+[f(v[a][i])+' gün' for a in T3] for i,(x,y) in enumerate(zip(BANT,BANT[1:]))])
def payt():
    s=[]; t=[pay(HAM['yog'],1,33),pay(HAM['yog'],33,50),pay(HAM['yog'],50,65)]; tt=[sum(x.values()) for x in t]
    for k,v in KY: s.append([k]+[f"%{100*sum(q[z] for z in v)/n:.0f}" for q,n in zip(t,tt)])
    h=[z for _,v in KY for z in v]; s.append(['Kalanlar']+[f"%{100*(n-sum(q[z] for z in h))/n:.0f}" for q,n in zip(t,tt)]); return tb(['Deneyimin kaynağı','Sv 1–33','Sv 33–50','Sv 50–65'],s)
def yert(n=8):
    Q=HAM['yog']+HAM['iki']+HAM['bir']; c=collections.Counter(x[2] for r in Q for x in r['sefer'] if x[5]=='0' and x[2][0] not in 'CY'); s=[]
    for k,v in c.most_common(n):
        kim=collections.Counter(r['y'] for r in Q for x in r['sefer'] if x[5]=='0' and x[2]==k); sl=[int(x[1]) for r in Q for x in r['sefer'] if x[5]=='0' and x[2]==k]
        s.append([BA[k][0],k,f"Sv {BA[k][1]}",f"Sv {ar(sl)}",v,', '.join(AD[y] for y,_ in kim.most_common(3))])
    return tb(['Boss','Bölüm','Bossun seviyesi','Yenilenlerin seviyesi','Yenilgi','En çok kim'],s)
P4=HAM['prem4']; A2=[r for r in HAM['yog'] if r['t'] in '12']; P1=HAM['prem1']; B2=[r for r in HAM['bir'] if (r['y'],r['t']) in {(p['y'],p['t']) for p in P1}]
def premt():
    def st_(Q): D=[son65(r) for r in Q]; return [o1([gs(r,50) for r in Q]),o1([gs(r,60) for r in Q]),o1([gs(r,65) for r in Q]),f(mn([sv(r,65)['akce'] for r in Q])/1e6)+' milyon',f(mn([d['kesif'][4]/d['gun'] for d in D])/1000)+' bin',f(mn([yen(r,1,66) for r in Q]))]
    q=[st_(x) for x in(A2,P4,B2,P1)]; return tb(['Konu','4 giriş, Premium yok','4 giriş, Premium','1 giriş, Premium yok','1 giriş, Premium'],[[k]+[v[i] for v in q] for i,k in enumerate(['Sv 50 günü','Sv 60 günü','Sv 65 günü','Sv 65’te para','Günlük keşif parası','Yenilgi'])])
E65={a:[son65(r) for r in HAM[a]] for a in HAM}; YN=lambda a: f(mn([yen(r,1,66) for r in HAM[a]])); DOLU=lambda a: round(100*mn([d['sefer']>=100 for r in HAM[a] for d in r['gun'] if d['sv']<65]))
N3=[r for a in T3 for r in HAM[a]]; _y=sorted(int(x[1]) for r in N3 for x in r['sefer'] if x[5]=='0' and x[2][0] not in 'CY')
FARK1=mn([gs(r,65) for r in HAM['bir']])-mn([gs(r,65) for r in HAM['yog']]); YS={a:mn([kbit(r,'Y')-gs(r,65) for r in HAM[a]]) for a in T3}
PARA={a:mn([sv(r,65)['akce'] for r in HAM[a]])/1e6 for a in T3}; ENAZ=min(d['akce'] for r in N3 for d in r['gun'] if d['sv']>=50)/1e6; KOZ=mn([son65(r)['kozAl'] for r in N3]); YAN=mn([son65(r)['kay'][0] for r in N3])
_e=[next(d['sv'] for d in r['gun'] if sum(d['enK'].values())) for r in HAM['bir']]; ENSV=ar(_e); ENY=mn([-d['df'].get('shop.buy',[0]*4)[3] for d in E65['bir']]); ZOR_='21–38'
if __name__=='__main__':
    print('yenilgi toplam',len(_y),'21-38 arası',sum(21<=v<=38 for v in _y),'dışı',[v for v in _y if not 21<=v<=38],file=sys.stderr); assert all(kbit(r,'Y') for r in N3) and len(N3)==64
    m=open('taslak_p.md').read() if len(sys.argv)<2 else '@V@'
    if len(sys.argv)>1:
        for h in (varist,sinift,bantt,payt,yert,premt): print(h.__name__); print(h()); print()
    else:
        m=re.sub(r'@(\w+)@',lambda x:globals()[x[1]](),m);  m=m.replace('@@','65’e kadar oynanan saat (günde 4 giriş) ve karakter başına yenilgi:'); m=re.sub(r'\{\{(.+?)\}\}',lambda x:str(eval(x[1],globals())),m); assert not bul,bul; open('premiumsuz.md','w').write(m); print(m)
