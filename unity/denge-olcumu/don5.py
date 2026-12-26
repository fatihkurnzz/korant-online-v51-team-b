from don4 import *
from donoku import S,A
K=dd(lambda:[0,0]); coz('dnpvp',K)
F=dd(lambda:[0,0])
for o in oku('dnfark_parca'):
    if o['b']!='esilah' or o['a']==o['z']: continue
    s=o['w']=='A' or .5*(o['w']=='D'); F[o['a'],o['sv']][0]+=s; F[o['a'],o['sv']][1]+=1
print('eşsiz silah +5 (öbürleri iyi) − iyi, puan'); 
for y in Y: print(f'  {AD[y]:16}',*[f"{100*F[y,s][0]/F[y,s][1]:4.0f}-{100*ort(K,['iyi'],[s],y,Y):3.0f}={100*F[y,s][0]/F[y,s][1]-100*ort(K,['iyi'],[s],y,Y):+4.0f} {A[S[y,s]['er']]['ad'][:12] if S[y,s]['er'] else '-':12}" for s in SV])
B_=dd(lambda:[0,0])
for n in('dnpvp','dnpvp_ara'):
    for o in oku(n):
        for y in(o['a'],o['z']):
            for k in((o['b'],y),(o['b'],'hep')): B_[k][0]+=o['w']=='D'; B_[k][1]+=1
print('beraberlik'); 
for y in Y+['hep']: print(f'  {AD.get(y,y):16}',*[P(*B_[b,y]) for b in B])
d={e['kimlik']:e for e in json.load(open('../devir/zipden/KORANT_ASTRA_DEVIR/veri/esyalar.json'))}
u={i for o in S.values() for i in o['et']}|{o['er'] for o in S.values() if o['er']}|{o['el'] for o in S.values() if o['el']}
for i in sorted(u,key=lambda i:(d[i]['grup'],d[i]['dusmeSeviyesi'] or 0)): print(d[i]['ad'],i,'kuşanma',d[i]['kusanmaSeviyesi'],'düşme',d[i]['dusmeSeviyesi'])
nt={i for o in S.values() for i in o['nt']}; print('normal takı düşme',sorted({(d[i]['dusmeSeviyesi'],d[i]['ad']) for i in nt}))
