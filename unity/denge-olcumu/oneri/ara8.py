# ara6.py: ara3 + Balta ve Hançer'e birer alan vuruşu + alan yetenekleri için ayrı kol
# ara6.py <ad> <tur> <TO> [başlangıç.json]: seviye basamağına göre çarpan arar (gizli çarpanlar kapalı). Kısma/artırma yalnız oyuncuya ("pv"), Şifacı'nınki herkese.
import sys,json,os,subprocess,math,shutil,collections
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/dev/shm/k/m'); sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/denge2')
import oz,dort
from oz import Y,ort,L,W
YT=json.load(open('/tmp/claude-0/s/333146627877/scratchpad/devir/paket/KORANT_ASTRA_DEVIR/veri/yetenekler.json'))
AGAC=dict(yaran='hucum',agu='hancer',nisanci='yay',alaz='ates',boran='yildirim')
M={y['kimlik']:[e['m'] for e in y['etkiler'] if e['k']=='dmg' and e.get('m')][0] for y in YT if any(e['k']=='dmg' and e.get('m') for e in y['etkiler'])}
UY={u:[y['kimlik'] for y in YT if y.get('agac')==ag and y['kimlik'] in M] for u,ag in AGAC.items()}   # ağaç yetenekleri
DUZ={'sur':['pv/w_k1','pv/w_k3','pv/siper5','pv/ofke2','pv/ofke4','pv/ofke6'],'otaci':['p_k1','p_k3','p_basic'],'bozan':['lanet1','lanet10']}   # yalnız düz çarpan
SABIT=['hedef/hucum10:1','hedef/hancer10:1']
ALAN=dict(yaran=['hucum10'],agu=['hancer10'],nisanci=['yay2','yay9','yay10'],alaz=['ates6','ates10','ates13'],boran=['yildirim10','yildirim11'])
# x: A,u = düz çarpan; B,u = sıralamayı koruyan sıkıştırma üssü (yeni = A * ort * (m/ort)^B, B>0 olduğundan güçlü yetenek güçlü kalır); alan,u = alan vuruşlarının ek çarpanı
COKLU=('yildirim10','yildirim11','yildirim5','yay5','yay11')   # birden çok kez vuran: yalnız düz çarpan
def kat(x,u,k):
    o=math.exp(ort([math.log(M[q]) for q in UY[u] if q not in COKLU])); 
    if k in COKLU: return x['A',u]*(x['alan',u] if k in ALAN[u] else 1)
    return x['A',u]*(M[k]/o)**(x['B',u]-1)*(x['alan',u] if k in ALAN[u] else 1)
def degerler(x):
    d={}
    for u in UY:
        for k in UY[u]: d['pv/'+k]=kat(x,u,k)
    for u,L_ in DUZ.items():
        for s in L_: d[s]=x['A',u]
    return d
def oneri(x): return ','.join(SABIT+[f'{s}:{v:.4f}' for s,v in degerler(x).items()])
BA={10:0,16:0,20:1,26:1,30:1,36:2,40:2,46:3,56:3,65:3}
ILK={'yaran':.8,'nisanci':.75,'alaz':.65,'otaci':2.,'bozan':1.}
def kos(d,on,to,nd=3,na=14):
    k=W+d; shutil.rmtree(k,ignore_errors=True); J=[]
    for s in range(4):
        J.append(('d',s,['dnpvp',s,4,nd],dict(DB='iyi,essiz',DL=','.join(map(str,BA)),TO=to)))
        for kp,kip,sv in(('a','anit','26,36,46,56,65'),('b','banner','46,56,65')): J.append((kp,s,['tana',s,4,na],dict(DB='iyi,ust',SV=sv,KIP=kip,DIZ='serbest',KIT1=f'aday/secim_{kip}.txt',TO=to+50000)))
    J.sort(key=lambda j:'bad'.index(j[0]))
    def bir(j):
        kd,s,ar,ev=j; q=f'{k}/{kd}'; os.makedirs(q,exist_ok=True); e=dict(os.environ,CY='hepsi',CIK=q+'/',ONERI=on,TMPDIR='/dev/shm/k/m/tmp',**{a:str(b) for a,b in ev.items()})
        r=subprocess.run(['dotnet','ik/f/donolc.dll']+list(map(str,ar)),env=e,cwd='/dev/shm/k/m',stdout=open(f'{q}/l{s}','w'),stderr=subprocess.STDOUT); assert r.returncode==0,(kd,s,open(f'{q}/l{s}').read()[:300])
    with ThreadPoolExecutor(4) as P: list(P.map(bir,J))
    return k
def don(k):
    global H4
    "uzmanlık × basamak: %50'den uzaklık (düello %50, 4'e 4 %50 ağırlık)"
    g=oz.puan(L(k+'/d/dnpvp_*.jsonl'),lambda r:BA[r['sv']]); E={kd:dort.oku(f'{k}/{kd}') for kd in 'ab'}; H={}; H4={}
    for y in Y:
        for i in range(4):
            d=ort(g[y,i])-.5; t=[]
            for kd in 'ab':
                r=dort.fazla([e for q,e in E[kd].items() if BA[q[3]]==i],y)
                if r: t.append(r[0]-.5)
            H[y,i]=d if not t else .5*d+.5*ort(t)
    for y in ALAN:
        t=[r[0]-.5 for kd in 'ab' if (r:=dort.fazla(list(E[kd].values()),y))]; H4[y]=ort(t)-ort([ort(g[y,i])-.5 for i in range(1,4)])
    return g,H,E
def yaz(ad,g,H,E):
    for i,b in enumerate(('10-16','20-30','36-40','46-65')): print(f'{ad} 1e1 {b}'.ljust(16)+' '.join(f'{100*ort(g[y,i]):6.0f}' for y in Y))
    for kd,a in(('a','anit'),('b','sancak')): print(f'{ad} {a}'.ljust(16)+' '.join(f"{100*(dort.fazla(list(E[kd].values()),y) or [.5])[0]:6.0f}" for y in Y))
    print('   kutu uzaklığı %.1f'%(100*ort([abs(ort(g[y,i])-.5) for y in Y for i in range(4)])),flush=True)
if __name__=='__main__':
    ad,tur,to=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    x={('A',u):v for u,v in dict(sur=1.1,yaran=.84,agu=1.12,nisanci=.75,otaci=2.4,bozan=.67,alaz=.77,boran=1.2).items()}
    x.update({('B',u):v for u,v in dict(yaran=.25,agu=.53,nisanci=.5,alaz=.67,boran=.88).items()}); x.update({('alan',u):v for u,v in dict(yaran=1.,agu=.75,nisanci=1.,alaz=.9,boran=.68).items()})
    y_=lambda x:' '.join(f"{a}.{u}:{v:.2f}" for (a,u),v in x.items())
    print(' '*16+' '.join(oz.KA[y].rjust(6) for y in Y)); top=[]
    for t in range(tur):
        print('  '+y_(x)); g,H,E=don(kos(f'ara/{ad}',oneri(x),to+100*t,4,16)); yaz(str(t),g,H,E); top.append(dict(x)); kk=.9 if t<2 else .6
        for u in Y: x['A',u]=min(3.,max(.35,x['A',u]*math.exp(-kk*ort([H[u,i] for i in range(4)]))))
        for u in UY:
            x['B',u]=min(1.4,max(.25,x['B',u]-kk*.8*(ort([H[u,2],H[u,3]])-ort([H[u,0],H[u,1]])))); x['alan',u]=min(2.,max(.4,x['alan',u]*math.exp(-kk*.8*H4[u])))
    print('son '+y_(x)); json.dump([{repr(k):v for k,v in q.items()} for q in top+[x]],open(f'gec_{ad}.json','w'))
