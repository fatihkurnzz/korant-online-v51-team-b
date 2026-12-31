import json,csv,re,os
from collections import defaultdict,OrderedDict
C='/dev/shm/k/3b/paket/'
m=json.load(open('/dev/shm/k/tmp/parca.json'))
E={x['kimlik']:x for x in json.load(open('/tmp/claude-0/s/333146627877/scratchpad/devir/paket/KORANT_ASTRA_DEVIR/veri/esyalar.json',encoding='utf-8'))}
ES={"w:xbow:1:1":"w:xbow:1","w:sword:2:1":"w:sword:5","w:dagger:2:1":"w:dagger:2","w:dagger:5:1":"w:dagger:3","w:staff:4:1":"w:staff:3","w:staff:4:2":"w:staff:4","w:mace:1":"w:mace:2","w:mace:3":"w:mace:2"}
SI={'warrior':'Savaşçı','rogue':'Suikastçı','priest':'Şifacı','mage':'Büyücü'}
sil=defaultdict(list); yok=[]; zir=defaultdict(list)
def takim(k,ocak):
    p=k.split(':')
    if p[0]=='a': return {'warrior':'w','rogue':'r','priest':'p','mage':'m'}[p[1]]+str(int(p[2])+1)
    q=re.match(r'u:set([78])_([wprm])',k)
    if q:
        return {'7':{'w':'kizil_ejder','p':'ay_isigi','m':'kor_bilgesi','r':'aslan_yelesi' if ocak else 'r7'},'8':{'w':'w8','p':'p8','m':'m8','r':'altin_pence' if ocak else 'gece_muhafizi'}}[q[1]][q[2]]
for k,x in E.items():
    if x['grup'] in('silahlar','kalkanlar') or set(x['yuvalar'])&{'wr','wl'}:
        a=ES.get(k,k); d=m.get(a)
        if d and d[2]!='null': sil[d[2]].append((k,x,a!=k))
        else: yok.append((k,x['ad']))
    elif set(x['yuvalar'])&{'helm','chest','legs','gloves','boots'}:
        t={takim(k,False),takim(k,True)}
        if None in t: yok.append((k,x['ad'])); continue
        for n in t: zir[n].append((k,x,None if len(t)==1 else ('Kragmir' if n==takim(k,True) else 'Elentha')))
print('modelsiz',yok); print('silah dosyası',len(sil),'eşya',sum(map(len,sil.values()))); print('listede eşyası olmayan silah dosyaları',sorted({v[2] for v in m.values() if v[2]!='null'}-set(sil)))
print('kimlikleri:',{d:[k for k,v in m.items() if v[2]==d] for d in sorted({v[2] for v in m.values() if v[2]!='null'}-set(sil))})
print('zırh dosyası',len(zir),sorted(zir),'eşya',len({k for l in zir.values() for k,_,_ in l}))
from collections import Counter
print(Counter(x['grup'] for x in E.values()))
for n in('w1','w8','r7','kizil_ejder','altin_pence'):
    print(n,[(x['ad'],x['kusanmaSeviyesi'],h) for k,x,h in zir[n]])
json.dump({'sil':{d:[(k,o) for k,_,o in l] for d,l in sil.items()},'zir':{d:[(k,h) for k,_,h in l] for d,l in zir.items()}},open('/dev/shm/k/tmp/esle.json','w'))
