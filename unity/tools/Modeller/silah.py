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
            w=c[:,[0,2]]
            en=np.ptp(w,axis=0)
            kayma=np.linalg.norm((w.max(0)+w.min(0))*.5)
            assert .021<en.min() and en.max()<.055 and kayma<.007,(ad,h,en,kayma)

def hazirla(ad,b,tablo):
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
    if ad.endswith('_staff'):
        # Sapı incelt. Uçtaki küre ve süsler avuçla birlikte daralmasın.
        a={'wood_staff':.35,'oasis_staff':.48,'elixir_staff':.445}[ad]
        r=np.linalg.norm(p[:,[0,2]],axis=1)
        p[:,[0,2]]*=(a+(1-a)*np.clip((r-.066)/.083,0,1))[:,None]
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
