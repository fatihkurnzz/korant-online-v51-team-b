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

def hazirla(ad,b,tablo):
    p,t=oku(b)
    if ad=='lance':
        x,y,z=p.T
        celik=(y>=.13)|(y<-.18)|(abs(x-(-.041+.35*y))>.034)
        altin=((y>-.15)&(y<-.11))|((y>.105)&(y<.13))
        sargi=(y>-.08)&(y<.09)
        k=np.select([celik,altin,sargi&(np.floor((y+1)/.016)%2==1),sargi],[0,1,1,2],3)
        palet=['c9d0d8','d9a93e','4a2e18','2b1b12']
        p=oturt(p,t,-.225)*2
    else:
        d=tablo[ad]
        if 'shield' in d:
            k=np.zeros(len(p),int)
        else:
            # Renk sınırındaki köşeleri ayır. Diğer köşelerde normal süreklidir.
            alt=p[t,1].mean(1)<float(d['grip'])
            h=float(d['h'])
            if ad=='iron_impact':h=.42 # .25'te balçak, kullanılabilir sap .38'de başlar
            p=oturt(p,t,h)
            kalan,t=np.unique((t+len(p)*alt[:,None]).ravel(),return_inverse=True)
            k=kalan//len(p);p=p[kalan%len(p)];t=t.reshape(-1,3)
        p=p*float(d['L'])
        palet=[d['a'][2:],d.get('b',d['a'])[2:]]
    return p,t,np.stack([renk(s) for s in palet])[k]

def paket(ad,p,t,k):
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
