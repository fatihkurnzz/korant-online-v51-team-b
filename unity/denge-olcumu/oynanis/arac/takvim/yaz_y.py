# yaz_y.py: 1den65e_takvim.md raporunu ölçümden üretir
import sys,json,os,statistics as st
sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/yayma')
from rapor_y import *
AD={'birik':'Günde 4 giriş, süre sınırsız','iki':'Günde 2 giriş, 20’şer dakika','bir':'Günde 1 giriş, 20 dakika'}
E={k:[olc(oku(f'/dev/shm/k/eski/{k}',u)) for u in U] for k in AD}
R={k:[oku(f'/dev/shm/k/oy_b/k/son-{k}',u) for u in U] for k in AD}; Y={k:[olc(r) for r in v] for k,v in R.items()}
assert all(len(v)==8 for v in Y.values())
v1=lambda x:f'{x:.1f}'.replace('.',',').replace(',0','') if x is not None else '-'
m=lambda A,k:st.mean([a[k] for a in A if a[k] is not None]); g=lambda e,y,k:f'{v1(m(e,k))} → {v1(m(y,k))}'
tb=lambda b,s:'| '+' | '.join(b)+' |\n|'+'---|'*len(b)+'\n'+'\n'.join('| '+' | '.join(map(str,r))+' |' for r in s)
bin_=lambda n:f'{round(n):,}'.replace(',','.')
T1=tb(['Oyuncu','Sv 30','Sv 50','Sv 60','Sv 65','65’e saat'],[[AD[k]]+[g(E[k],Y[k],x) for x in(30,50,60,65,'saat')] for k in AD])
T2=tb(['Oyuncu','Hikâyenin bittiği gün','Biterken seviye','65’e kadar yeni bölüm açılan gün','Yeni bölümsüz en uzun ara (gün)','8 karakterin toplam yenilgisi'],[[AD[k],g(E[k],Y[k],'hikaye'),g(E[k],Y[k],'hikayeSv'),g(E[k],Y[k],'yeni'),f"{max(a['enUzunBos'] for a in E[k])} → {max(a['enUzunBos'] for a in Y[k])}",f"{sum(a['yen'] for a in E[k])} → {sum(a['yen'] for a in Y[k])}"] for k in AD])
fz=lambda A,z:st.mean([f for a in A for b,f in a['ilkFark'] if b[0]==z])
T3=tb(['Bölge']+[AD[k] for k in AD],[[z+'. bölge']+[f"{v1(fz(E[k],z))} → {v1(fz(Y[k],z))}" for k in AD] for z in'1234'])
TAM={u:{'15':0,'25':0,'45':0} for u in U}
for i,u in enumerate(U):
    for z in('15','25','45'): TAM[u][z]=max(X[k][i]['setN'][z] for X in(E,Y) for k in AD)
assert all(Y[k][i]['setN']==TAM[u] for k in AD for i,u in enumerate(U)),'yeni koşuda eksik set parçası var'
eksik=[(k,u,z) for k in AD for i,u in enumerate(U) for z in TAM[u] if E[k][i]['setN'][z]<TAM[u][z]]; print('eski koşuda eksik:',eksik,file=sys.stderr); assert len(eksik)==2
def ss(A,s,i,k=None):   # ortanca; eski koşuda parçası gelmeden kesilen karakter en sona konur
    v=sorted((a['set'][s][i] if (k,u,s) not in eksik else 999) for a,u in zip(A,U)); return (v[3]+v[4])/2
T4=tb(['Set']+[AD[k] for k in AD],[[s+' seti son parça']+[f"gün {v1(ss(E[k],s,0,k))} → {v1(ss(Y[k],s,0))}, Sv {v1(ss(E[k],s,1,k))} → {v1(ss(Y[k],s,1))}" for k in AD] for s in('15','25','45')])
AS=250000; us={}
for k in AD:
    z=[];b=[]
    for r in R[k]:
        G=r['gun']; s=next(x['gun'] for x in G if x['sv']>=65); G=[x for x in G if x['gun']>=s]
        for a,c in zip(G,G[1:-1]): (b if a['sinir']=='bitti' else z).append(c['ust']-a['ust'])   # son gün yarıda kesildiği için sayılmaz
    us[k]=(z,b)
T5=tb(['Oyuncu','Çetin ve Yaman sürerken günlük deneyim','İkisi bitince günlük deneyim','İkisi bitince günde Ustalık'],[[AD[k],bin_(st.mean(us[k][0])),bin_(st.median(us[k][1])),v1(st.median(us[k][1])/AS)] for k in('birik','iki')])
import json as js
B=[]; hiz=[]
SA=dict(agu='Ağu Ustası',alaz='Alazcı',boran='Boran Bilgesi',bozan='Büyübozan',nisanci='Keskin Nişancı',otaci='Otacı',sur='Sur Bekçisi',yaran='Zırh Yaran')
for u in U:
    G=[js.loads(l) for l in open(f'/dev/shm/k/oy_b/k/bir28/{u}-1.gun.jsonl')]; s0=next(x['gun'] for x in G if x['sv']>=65)
    k={x['gun']:x for x in G}; bas=k[s0]['ust']; assert s0+28 in k,(u,s0,max(k)); say=lambda n:next((g-s0 for g in range(s0,s0+29) if (k[g]['ust']-bas)/AS>=n),None)
    bit=next(g for g in range(s0,max(k)+1) if k[g]['sinir']=='bitti'); R2=[k[g+1]['ust']-k[g]['ust'] for g in range(bit,s0+28)]; hiz+=R2
    B.append([SA[u],s0,bit-s0,int((k[s0+28]['ust']-bas)//AS)]+[(f'{say(n)}. gün' if say(n) is not None else '-') for n in(10,25,45)]+[v1(st.mean(R2)/AS),round(28*st.mean(R2)/AS)])
B28=B; T6=tb(['Uzmanlık','65 olduğu gün','Çetin ve Yaman kaç günde bitti','65’ten sonraki 28 günde Ustalık','10’a varış','25’e varış','45’e varış','İkisi bitince günde Ustalık','O hızla 28 günde'],B)
print({k:(len(z),len(b)) for k,(z,b) in us.items()},file=sys.stderr)
t=open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/yayma/taslak_y.md',encoding='utf-8').read()
for i,x in enumerate((T1,T2,T3,T4,T5,T6),1): assert f'@T{i}@' in t; t=t.replace(f'@T{i}@',x)
open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/yayma/1den65e_takvim.md','w',encoding='utf-8').write(t); print(t)
