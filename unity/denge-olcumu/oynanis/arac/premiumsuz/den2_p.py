from yaz_p import *
for k in ('3-25','3-10','2-20','3-15','4-15','4-20','1-25'):
    o={}
    for a in T3:
        v=[]
        for r in HAM[a]:
            q=[x for x in r['sefer'] if x[2]==k and x[3]=='boss']
            if q: v.append((int(q[0][1]),q[0][5]!='0'))
        o[a]=(f(mn([x[0] for x in v])),f"{sum(x[1] for x in v)}/{len(v)}")
    print(BA[k][0],k,o)
print('örnek satır',N3[0]['sefer'][:2])
RUT=('quest.bonus','daily.gift','quest.claim','cal.claim','weekly.claim')
yk=lambda d,k: d['df'].get(k,[0]*4)[3]
for a in ('bir','iki','yog','prem1'):
    on=[];so=[];ks=collections.Counter();n=0
    for r in HAM[a]:
        e=next(d for d in r['gun'] if d['sv']>=65); z=r['gun'][-1]
        on.append(sum(yk(e,k) for k in RUT)/e['gun'])
        if z['gun']-e['gun']>=5: 
            n+=1; so.append(sum(yk(z,k)-yk(e,k) for k in RUT)/(z['gun']-e['gun'])); 
            for k in RUT: ks[k]+=(yk(z,k)-yk(e,k))/(z['gun']-e['gun'])
    print(a,'rutin yakut/gün 65 öncesi',f(mn(on)),'65 sonrası',f(mn(so)) if so else '-',n,{k:round(v/max(1,n),1) for k,v in ks.items()})
m=[]
for a in T3:
    c=collections.Counter()
    for r in HAM[a]:
        p=0
        for d in r['gun']:
            v=yk(d,'mail.claim'); 
            if v-p>=100: c[(d['gun'],v-p)]+=1
            p=v
    print(a,'büyük posta yakutu (gün,miktar)',c.most_common(8))
ey=lambda r: next((d['enK'].get('yakut',0) for d in r['gun'] if d['sv']>=65),0)
print('enerji yakut adet 65’te bir',sorted(ey(r) for r in HAM['bir']),'df anahtar',[k for k in N3[-1]['gun'][-1]['df'] if 'nerj' in k or 'energy' in k or k.startswith('buy') or 'shop' in k], {k:v[3] for k,v in N3[-1]['gun'][-1]['df'].items() if v[3]<0})
