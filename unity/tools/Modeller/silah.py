"""Korant'ın hazır silahlarını ağ ve tutuş koordinatlarıyla Unity'ye taşı."""
from pathlib import Path
import json,re,base64,struct,sys
import numpy as np

repo=Path(__file__).resolve().parents[3]
web=repo/'oyun-son'
hedef=repo/'unity/KorantKesit/Assets/StreamingAssets/modeller/Silah'
def oku(b):
    f=base64.b64decode(b,validate=True)
    imza,v,boy,l,tip=struct.unpack_from('<4sIII4s',f)
    assert (imza,v,boy,tip)==(b'glTF',2,len(f),b'JSON')
    a=json.loads(f[20:20+l])
    assert len(a['meshes'])==len(a['meshes'][0]['primitives'])==1
    prim=a['meshes'][0]['primitives'][0]
    def alan(i,dtype,c,w):
        t=a['accessors'][i];vv=a['bufferViews'][t['bufferView']]
        assert t['componentType']==c and 'byteStride' not in vv
        o=28+l+vv.get('byteOffset',0)+t.get('byteOffset',0)
        return np.frombuffer(f,dtype,t['count']*w,o).reshape(-1,w)
    return alan(prim['attributes']['POSITION'],'<f4',5126,3).astype(float),alan(prim['indices'],'<u4',5125,1).reshape(-1,3)

def oturt(p,t,h):
    # Eğik ve merkezden kaçık kabzayı üçgen-düzlem kesişimleriyle ölç.
    # Ham dosyadaki merkez etrafında dönmek sapı elin dışına taşır.
    a=p[t.ravel()];b=p[np.roll(t,1,axis=1).ravel()]
    def merkez(y):
        k=(a[:,1]<y)!=(b[:,1]<y)
        c=a[k]+(b[k]-a[k])*((y-a[k,1])/(b[k,1]-a[k,1]))[:,None]
        return (c.min(0)+c.max(0))*.5
    v=merkez(h+.04)-merkez(h-.04)
    v/=np.linalg.norm(v)
    x=np.cross(v,[0,0,1]);x/=np.linalg.norm(x)
    return (p-merkez(h))@np.stack((x,v,np.cross(x,v)),axis=1)

def renk(s):
    c=np.array(list(bytes.fromhex(s)))/255.
    return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)

# (özgün kesit, X merkezi, başlık ölçeği, avuç üstü boğum, alt uç)
agir={
    "iron_impact":(.426,-.021,1.19,.196,-.314),
    "hell_breaker":(.321,.114,1.18,.207,-.315),
    "giga_hammer":(.310,.084,1.19,.220,-.313),
    "mirage_sword":(.376,.001,1.33,.228,-.291),
    "lance":(-.055,-.063,1.69,.462,-.472),
}

def agirsap(ad,p,t,palet):
    # Kaynaktaki kıvrık, süslü sap kimi açılarda avuçtan daha kalın.
    # Başlığa çıkan yüzleri düzlemde kes, kalan özgün üst ağı koru.
    # Kesim çevresini bilezik içine al. Destek eli için düz, uzun bir sap dön.
    kes,x0,L,h,dip=agir[ad]
    v=(p-[x0,kes,0])*L
    v[:,1]+=h
    yuz=[];ek=[];kenar={}
    def kir(i,j):
        key=tuple(sorted((i,j)))
        if key not in kenar:
            q=v[i]+(v[j]-v[i])*((h-v[i,1])/(v[j,1]-v[i,1]))
            kenar[key]=len(v)+len(ek)
            ek.append(q)
        return kenar[key]
    sec=(v[t,1]>=h)
    yuz=t[sec.all(1)].tolist()
    for u in t[sec.any(1)&~sec.all(1)]:
        cevre=[]
        for i,j in zip(u,(u[1],u[2],u[0])):
            if v[i,1]>=h:cevre.append(i)
            if (v[i,1]>=h)!=(v[j,1]>=h):cevre.append(kir(i,j))
        for j in range(2,len(cevre)):yuz.append([cevre[0],cevre[j-1],cevre[j]])
    assert len(ek)>5
    v=np.vstack([v,ek])
    # Geçişin alt ucunu boğuma sığdır. Başlığı avuçta küçültme.
    f=np.clip((v[:,1]-h)/.129,0,1)
    katsayi=np.minimum(1,.031/np.maximum(1e-9,np.linalg.norm(v[:,[0,2]],axis=1)))
    v[:,[0,2]]*=(katsayi+(1-katsayi)*f*f*(3-2*f))[:,None]
    v=v.tolist()
    c=[renk(palet[0])]*len(v)
    bronz='ce914e' if ad!='mirage_sword' else 'b9bfda'
    demir='4f5061';sargi='512e26' if ad!='mirage_sword' else '322740'
    # Boyuna dikişsiz kesitler. Koyu çelik pabuç, pirinç ağız, sarılı deri.
    yol=[(dip,.001,demir),(dip+.016,.035,bronz),(dip+.028,.037,demir),
          (dip+.042,.031,bronz),(dip+.049,.022,sargi)]
    n=round((h-dip-.137)/.019)
    for a,b in zip(np.linspace(dip+.05,h-.087,n+1)[:-1],np.linspace(dip+.05,h-.087,n+1)[1:]):
        yol.extend([(a,.021,sargi),(a+.0028,.0228,'805541'),(b-.0008,.0223,sargi)])
    yol.extend([(h-.086,.023,demir),(h-.08,.034,bronz),(h-.07,.034,bronz),
                (h-.066,.029,demir),(h-.029,.033,demir),(h-.022,.041,bronz),
                (h+.002,.042,bronz),(h+.010,.038,demir),(h+.011,.001,demir)])
    m=16
    for i,(y,r,k) in enumerate(yol):
        pos=len(v)
        for j in range(m):
            a=2*np.pi*j/m
            v.append([np.cos(a)*r,y,np.sin(a)*r]);c.append(renk(k))
            if i:
                l=(j+1)%m
                yuz.extend([(pos-m+j,pos+j,pos+l),(pos-m+j,pos+l,pos-m+l)])
        if i in (0,len(yol)-1):
            for j in range(1,m-1):
                yuz.append((pos,pos+j,pos+j+1) if i==0 else (pos,pos+j+1,pos+j))
    return np.array(v),np.array(yuz),np.array(c)

def denetle(ad,p,t):
    if ad.endswith('shield'):return
    # Bilezik, ağız veya koruma değil, kesitin tamamı iki avucun içinde kalmalı.
    a=p[t.ravel()];b=p[np.roll(t,1,axis=1).ravel()]
    sol={'lance':-.242,'mirage_sword':-.163}.get(ad,-.124*1.39)
    for y in [0,sol] if ad in agir else [0]:
        for h in y+np.array([-.033,0,.033]):
            k=(a[:,1]<h)!=(b[:,1]<h)
            c=a[k]+(b[k]-a[k])*((h-a[k,1])/(b[k,1]-a[k,1]))[:,None]
            # Kalkan gövdesinin gerisindeki merkez tutamak.
            if ad.endswith('_shield'):c=c[c[:,2]<.045]
            w=c[:,[0,2]]
            en=np.ptp(w,axis=0)
            kayma=np.linalg.norm((w.max(0)+w.min(0))*.5)
            assert .021<en.min() and en.max()<.055 and kayma<.007,(ad,h,en,kayma)

def asa(ad):
    """w_staff_0, 7 ve 7_1 ikonlarındaki damar, sarım ve taş kafesleri, mm."""
    v,t,k=[],[],[]
    ahsap='754329';koyu='40251e';ip='aa7545';altin='d7a159';pirinc='956341'
    meseli=ad=='wood_staff'
    vaha=ad=='oasis_staff'
    metal='debf82' if vaha else '96819d'
    govde=ahsap if meseli else '503836' if vaha else '403341'
    renkler={}
    def boya(c):
        if c not in renkler:renkler[c]=renk(c)
        return renkler[c]
    def kesitler(halka):
        ilk=len(v)
        for i,(nokta,boya0) in enumerate(halka):
            n=len(nokta)
            q=len(v)
            v.extend(nokta);k.extend(boya0)
            if not i:continue
            for j in range(n):
                a=q+j;b=q+(j+1)%n
                t.extend([(a-n,a,b),(a-n,b,b-n)])
        for j in range(1,n-1):
            t.extend([(ilk,ilk+j,ilk+j+1),(q,q+j+1,q+j)])
    def mil(profil,n=16,damar=False):
        a=np.arange(n)*2*np.pi/n
        def halka(y,r,c):
            oran=np.sin(a*5+y*.004)*.069 if damar else np.zeros(n)
            x=4*np.sin(y*.014)*np.clip((y-90)/200,0,1) if damar else 0
            p=np.stack([x+r*(1+oran)*np.cos(a),np.full(n,y),r*(1+oran)*np.sin(a)],axis=1)
            return p,boya(c)[None,:]*(1+oran[:,None]*3.2)
        kesitler([halka(*h) for h in profil])
    def tel(y,r,kalinlik,c):
        mil([(y-kalinlik,r-3,pirinc),(y-kalinlik*.6,r,c),(y+kalinlik*.6,r,c),(y+kalinlik,r-3,pirinc)])
    def dal(aci,profil):
        # Her dal boyunca teğete dik sekizgen kesit, kenarlarda sıcak metal.
        a=np.arange(8)*np.pi/4
        yol=np.asarray([(r*np.cos(aci+d),y,r*np.sin(aci+d)) for y,r,d,w,c in profil])
        kesit=[]
        for o,b,(_,_,d,w,c) in zip(yol,np.gradient(yol,axis=0),profil):
            b=b/np.linalg.norm(b)
            e=np.cross(b,[-np.sin(aci+d),0,np.cos(aci+d)])
            e/=np.linalg.norm(e)
            p=o+w*(np.cos(a)[:,None]*e+np.sin(a)[:,None]*np.cross(e,b)*.64)
            kesit.append((p,[boya(altin if i in (2,6) else c) for i in range(8)]))
        kesitler(kesit)
    # Sapın iki kavrama bölgesi orijinin çevresinde kesintisiz ve doğrusal.
    mil([(-436,5,koyu),(-418,20,pirinc),(-389,18,govde),(-350,16,govde),(-110,14,govde),
         (94,15,govde),(207,18,govde),(368,16,govde),(550,20,govde),(643,19,govde),
         (751,24,govde),(809,19,govde),(861,25,govde),(898,29,govde),(920,28,koyu)],damar=True)
    for i in range(13):
        y=-86+i*14
        mil([(y,15,koyu),(y+3,18,ip),(y+10,18,ahsap),(y+13,16,koyu)],12)
    for y,r,h in [(-388,24,8),(-360,21,4),(-91,20,5),(99,21,5),(716,29,8),(739,30,5),(845,30,6)]:
        tel(y,r,h,pirinc if meseli else altin)
    if meseli:
        mil([(865,23,koyu),(895,34,ahsap),(948,43,ahsap),(1015,65,ahsap),
             (1086,69,'8d5d35'),(1120,51,'916338'),(1136,22,ahsap),(1138,5,koyu)],20,True)
        for i in range(5):
            dal(i*2*np.pi/5,[(892,24,0,9,koyu),(971,47,.29,11,ip),(1035,66,.47,10,ahsap),
                             (1090,66,.61,7,ip),(1135,16,.83,3,koyu)])
        for i in range(5):tel(899+i*11,39+i*2,5,ip if i in (1,3) else pirinc)
    else:
        mil([(868,21,pirinc),(905,44,metal),(930,34,pirinc),(960,28,altin),(988,4,metal)])
        isik,ton=('a9ffff','20cdd5') if vaha else ('eedbff','9376ff')
        mil([(948,5,ton),(1002,46,ton),(1060,63,isik),(1105,51,ton),(1165,7,isik)],8)
        for i in range(4):
            a=i*np.pi/2+.29
            if vaha:
                dal(a,[(881,21,0,10,koyu),(951,76,.08,19,pirinc),(1032,122,.21,23,metal),
                       (1111,115,.29,16,altin),(1174,71,.43,9,metal),(1207,26,.6,1,altin)])
            else:
                dal(a,[(873,24,0,10,koyu),(969,76,.4,15,metal),(1058,101,.93,20,pirinc),
                       (1132,83,1.32,12,metal),(1211,122,1.64,2,altin)])
                dal(a,[(909,34,0,14,metal),(957,104,.11,11,metal),(1025,128,.21,1,altin)])
    p=np.asarray(v)*.001;tri=np.asarray(t)
    e=np.sort(np.stack((tri,np.roll(tri,1,axis=1)),axis=-1).reshape(-1,2))
    assert np.all(np.unique(e,axis=0,return_counts=True)[1]==2)
    a,b,c=p[tri].transpose(1,0,2)
    assert np.linalg.norm(np.cross(b-a,c-a),axis=1).min()>1e-10
    return p,tri,np.array(k)

def tek_el(ad):
    """Lobo çekici ile Karakanat. El merkezi aynı kalır, tek parça kapalı kesitler."""
    v=[];t=[];k=[]
    deri='533022';kir='302329';bakir='aa7345';demir='475366';gumus='aab7c9';beyaz='dae4e6'
    kanat=ad=='dark_vane'
    def parca(profil,n=12,yatay=False,z=0):
        start=len(v)
        for i,(h,x,r,d,c) in enumerate(profil):
            q=len(v)
            for j in range(n):
                a=(j+.5)*2*np.pi/n
                u=r*np.cos(a);w=d*np.sin(a)
                v.append([h,x-u,z+w] if yatay else [x+u,h,z+w])
                k.append(renk(c if isinstance(c,str) else c[j%len(c)]))
            if i:
                for j in range(n):
                    a=q+j;b=q+(j+1)%n
                    t.extend([(a-n,a,b),(a-n,b,b-n)])
        for j in range(1,n-1):t.extend([(start,start+j,start+j+1),(q,q+j+1,q+j)])
    def mil(*p):parca([(y,0,r,r,c) for y,r,c in p])
    alt=-101 if kanat else -158
    ust=83 if kanat else 264
    mil((alt-18,12,demir),(alt-12,24,gumus),(alt,27,demir),(alt+13,22,kir),
        (alt+17,16,deri),(ust-20,15,deri),(ust,22,bakir),(ust+8,18,kir))
    for i,y in enumerate(range(alt+22,ust-26,19)):
        mil((y,15,kir),(y+3,18,bakir if i%5==0 else deri),(y+13,18,deri),(y+17,15,kir))
    if kanat:
        mil((-103,24,demir),(-97,27,'700f1c'),(-86,23,'e82535'),(-83,19,kir))
        # İnce ağızlar ve iki yanda yükselen sırt.
        celik=[beyaz,gumus,demir,'676a81','46445b',gumus,beyaz,gumus,demir,'676a81','46445b',gumus]
        parca([(74,0,22,10,demir),(94,0,40,11,kir),(125,0,45,12,celik),(159,0,33,10,celik),
               (290,2,29,9,celik),(372,10,23,7,celik),(429,22,15,5,celik),(475,44,1,1,beyaz)])
        for s in [-1,1]:
            for i in range(4):
                z=6-i*5
                parca([(62+i*8,4*s,10,7,kir),(65+i*11,31*s,13,7,demir),
                       (64+i*12,(69+i*6)*s,8,5,'655877'),(45+i*14,(87+i*10)*s,1,1,gumus)],8,z=z)
        mil((68,17,bakir),(73,22,demir),(83,19,gumus),(88,17,kir))
    else:
        mil((249,18,kir),(257,31,bakir),(272,33,gumus),(303,29,demir),
            (324,34,bakir),(344,24,demir),(409,32,demir),(456,18,gumus),(497,1,beyaz))
        # Sekizgen dövme yüz, omurga ve kıvrılan arka gaga.
        parca([(-182,442,2,2,beyaz),(-151,431,18,16,gumus),(-124,416,31,24,demir),
               (-81,384,40,31,demir),(-54,380,53,46,gumus),(-43,380,61,53,kir),
               (-16,380,74,58,demir),(6,380,76,64,gumus),(44,380,55,49,demir),
               (69,380,56,50,kir),(78,380,66,60,bakir),(89,380,68,62,demir),
               (105,380,70,64,gumus),(109,380,64,59,demir)],8,True)
        for s in [-1,1]:
            parca([(346,-4,32,9,kir),(369,0,52,16,demir),(384,0,51,20,gumus),
                   (403,-3,32,14,demir),(445,-38,11,8,demir),(466,-56,2,1,beyaz)],8,z=s*52)
        for y in [267,281,296]:
            mil((y-5,29,kir),(y-3,35,bakir),(y+3,35,bakir),(y+5,29,kir))
    return np.asarray(v)*.001,np.asarray(t),np.array(k)

def hazirla(ad,b,tablo):
    if ad in ('chitin_shield','dread_shield'):
        from siper import siper
        return siper(ad,renk)
    if ad in ('lobo_hammer','dark_vane'):return tek_el(ad)
    if ad in ('wood_staff','elixir_staff','oasis_staff'):return asa(ad)
    p,t=oku(b)
    if ad=='lance':return agirsap(ad,p,t,['c9d0d8','d9a93e'])
    d=tablo[ad]
    palet=[d['a'][2:],d.get('b',d['a'])[2:]]
    if ad in agir:return agirsap(ad,p,t,palet)
    if 'shield' in d:
        k=np.zeros(len(p),int)
    else:
        alt=p[t,1].mean(1)<float(d['grip'])
        p=oturt(p,t,float(d['h']))
        kalan,t=np.unique((t+len(p)*alt[:,None]).ravel(),return_inverse=True)
        k=kalan//len(p);p=p[kalan%len(p)];t=t.reshape(-1,3)
    p=p*float(d['L'])
    if ad=='mirage_dagger':p[:,0]*=.654+.346*np.clip((p[:,1]-.061)/.09,0,1)
    if ad in ('cleaver_dagger','dark_vane'):
        p[:,[0,2]]*=(.74+.26*np.clip((p[:,1]-.062)/.061,0,1))[:,None]
    return p,t,np.stack([renk(s) for s in palet])[k]

def paket(ad,p,t,k):
    denetle(ad,p,t)
    # Kaynak dizinleri 32 bit. Tek yüzey, yalnız kullanılan köşeler ve 16 bit dizin.
    u,v,w=p[t].transpose(1,0,2)
    n=np.cross(v-u,w-u)
    ok=np.linalg.norm(n,axis=1)>1e-10
    t=t[ok]
    # Bazı kaynaklarda aynı yüz iki yöne de yazılmıştır. Çift taraflı
    # malzemede üst üste ikinci üçgen gerekmez.
    _,ix=np.unique(np.sort(t,axis=1),axis=0,return_index=True)
    ix=np.sort(ix)
    t=t[ix];n=n[ok][ix]
    ns=np.zeros_like(p)
    for sutun in t.T:np.add.at(ns,sutun,n)
    # Ters sarımlı komşular birbirini tam olarak götürürse en geniş
    # komşunun normalini kullan. Sıfır normal dışarı çıkmaz.
    for j in np.unique(t)[np.linalg.norm(ns[np.unique(t)],axis=1)<1e-12]:
        komsu=n[(t==j).any(1)]
        ns[j]=komsu[np.linalg.norm(komsu,axis=1).argmax()]
    use,t=np.unique(t.ravel(),return_inverse=True)
    p,k,ns=p[use],k[use],ns[use]
    assert len(use)<65536 and np.isfinite(p).all()
    boy=np.linalg.norm(ns,axis=1,keepdims=True)
    assert boy.min()>1e-14,ad
    ns/=boy
    buf=bytearray()
    doc=dict(asset=dict(version='2.0',generator='Korant V51 / silah.py'),scene=0,scenes=[dict(nodes=[0])],
             nodes=[dict(name=ad,mesh=0)],bufferViews=[],accessors=[])
    def yaz(a,tur='VEC3',tip=5126,konum=False):
        a=np.asarray(a,{5126:'<f4',5123:'<u2'}[tip])
        i=len(doc['accessors'])
        doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,target=34963 if tip==5123 else 34962))
        acc=dict(bufferView=i,componentType=tip,count=len(a),type=tur)
        if konum:acc.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        doc['accessors'].append(acc)
        buf.extend(a.tobytes());buf.extend(bytes(-len(buf)%4))
        return i
    attr=dict(POSITION=yaz(p,konum=True),NORMAL=yaz(ns),COLOR_0=yaz(k))
    doc['meshes']=[dict(name=ad,primitives=[dict(attributes=attr,indices=yaz(t.ravel(),'SCALAR',5123),material=0)])]
    doc['materials']=[dict(name=ad,doubleSided=True,pbrMetallicRoughness=dict(roughnessFactor=.4,metallicFactor=.5))]
    doc['buffers']=[dict(byteLength=len(buf))]
    src=json.dumps(doc,separators=(',',':')).encode()
    src+=b' '*(-len(src)%4)
    return struct.pack('<4sIII4s',b'glTF',2,len(src)+len(buf)+28,len(src),b'JSON')+src+struct.pack('<I4s',len(buf),b'BIN\0')+buf

def uret(kontrol):
    kaynak=(web/'models/glb-paket.js').read_text(encoding='utf8')
    modeller=(web/'js/models.js').read_text(encoding='utf8').split('const GLB_ITEM = {',1)[1].split('};',1)[0]
    tablo={k:dict(re.findall(r"(\w+): ([\w.']+)",v)) for k,v in re.findall(r'(\w+): \{ ([^}]+)\}',modeller)}
    arsiv=dict(re.findall(r'"models/\w+/(\w+)\.glb":\s*"([^"]+)"',kaynak))
    assert len(arsiv)==14 and set(arsiv)==set(tablo)|{'lance'}
    if not kontrol:hedef.mkdir(exist_ok=True)
    for ad,b in arsiv.items():
        g=paket(ad,*hazirla(ad,b,tablo))
        f=hedef/(ad+'.glb')
        if kontrol:
            if f.read_bytes()!=g:raise ValueError('Model eski '+ad)
        else:f.write_bytes(g)
        print(ad,len(g))

if __name__=='__main__':uret('--denetle' in sys.argv)
