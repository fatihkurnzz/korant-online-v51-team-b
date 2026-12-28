# oynanmış karakterlerin silahı: kullanıcının "eşsiz sayılsın" dediği liste (A), güçlü adaylar (B), gerçek eşsiz (u:), sıradan
import json,glob,collections
A=['w:sword:2','w:axe1:5','w:axe1:7','w:axe2:7','w:mace2:7:1','w:club1:7','w:mace2:7','w:bow:5','w:bow:6','w:xbow:5','w:xbow:7','w:dagger:1','w:dagger:7','w:pstaff:4','w:pstaff:6','w:staff:5','w:staff:6']
B=['w:bow:7','w:dagger:6','w:shield:6:1','w:dagger:5','w:spear1:6','w:staff:7','w:lance:4','w:pclub:7']
t={}
for lv in(20,30,40,50,60,65):
    c=collections.Counter(); ay=[]
    for f in sorted(glob.glob(f'/dev/shm/k/an/*-{lv}.json')):
        p=json.load(open(f)); I={str(i['id']):i for i in p['items']}; w=I[str(p['heroes']['h0']['eq']['wr'])]; b=w['b']; k='A' if b in A else 'B' if b in B else 'essiz' if b[0]=='u' else 'sıradan'; c[k]+=1; ay.append(f"{f.split('/')[-1].split('-')[0]}:{b}+{w['p']}/{w['g']}")
    print(lv,dict(c),ay if lv in(20,40,65) else '')
