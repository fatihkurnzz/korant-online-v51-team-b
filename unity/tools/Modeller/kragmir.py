"""Kavrama v10 L2 gövdesini ve yeni Savaş Baltası'nı ayrı ağlarla paketle."""
import argparse
from pathlib import Path
from hashlib import sha256
import json
import struct
import numpy as np
from math import sin,cos,pi

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("kaynak",type=Path)
src=ap.parse_args().kaynak.read_bytes()
if sha256(src).hexdigest()!="6d03ae7d44a4f9eaafb4d11371b056c2899edc0171049bc19f94491abda17192":
    raise ValueError("Kavrama-L2 v10 bekleniyor")
size=struct.unpack_from("<I",src,12)[0]
g=json.loads(src[20:20+size])
old=src[28+size:]
# Anatomik gövdeye, malzemelerine ve el hareketine dokunmadan eski
# kor baltasının üç alt ağını veriyle birlikte çıkar.
blade=g['meshes'][1]
assert blade['name']=='Mesh_Balta_Model'
unused={k for part in blade['primitives'] for k in [part['indices'],*part['attributes'].values()]}
views={g['accessors'][k]['bufferView'] for k in unused}
buf=bytearray()
def view(raw,target=None):
    buf.extend(bytes(-len(buf)%4))
    item=dict(buffer=0,byteOffset=len(buf),byteLength=len(raw))
    if target:item['target']=target
    g['bufferViews'].append(item)
    buf.extend(raw)
    return len(g['bufferViews'])-1
raw_views=original=g['bufferViews']
g['bufferViews']=[]
mv={k:view(old[r['byteOffset']:r['byteOffset']+r['byteLength']],r.get('target'))
    for k,r in enumerate(original) if k not in views}
assert all('byteStride' not in r for r in original)
original=g['accessors']
g['accessors']=[]
ma={}
for k,item in enumerate(original):
    if k in unused:continue
    item['bufferView']=mv[item['bufferView']]
    ma[k]=len(g['accessors'])
    g['accessors'].append(item)
for image in g['images']:image['bufferView']=mv[image['bufferView']]
for skin in g['skins']:skin['inverseBindMatrices']=ma[skin['inverseBindMatrices']]
for mesh in g['meshes']:
    if mesh is blade:continue
    for prim in mesh['primitives']:
        prim['indices']=ma[prim['indices']]
        prim['attributes']={k:ma[v] for k,v in prim['attributes'].items()}
# V10'un ön ve arka kumaş uçlarıyla uylukları karakter paftasının
# gri boşluklarından uzak tut. Her UV adasını kendi paneline taşı.
def doku_alani(ad):
    p=next(m for m in g['meshes'] if m['name']==ad)['primitives'][0]
    assert p['material']==1 and g['images'][0]['mimeType']=='image/png'
    def dizi(k,t,boy):
        a=g['accessors'][k]
        v=g['bufferViews'][a['bufferView']]
        assert 'byteStride' not in v
        return np.frombuffer(buf,dtype=t,count=a['count']*boy,
            offset=v['byteOffset']+a.get('byteOffset',0)).reshape(-1,boy)
    uv=dizi(p['attributes']['TEXCOORD_0'],'<f4',2)
    indis=dizi(p['indices'],'<u2',1).reshape(-1,3)
    if ad=='Mesh_Etek':
        assert len(indis)==640
        for aralik,orta in [(indis[106:196],478),(indis[196:286],2016)]:
            sec=np.unique(aralik)
            x,y=(uv[sec]*[2496,1664]).T
            assert len(sec)==64 and np.max(np.abs(x-orta))<91
            d=np.clip((y-975)/210,0,1)
            x=orta+(x-orta)*(.94-.36*d)
            y=y-107*d*d*(3-2*d)
            uv[sec]=np.column_stack((x/2496,y/1664))
    else:
        assert len(indis)==262
        x,y=(uv*[2496,1664]).T
        on=x<1248
        orta=np.where(on,478,2016)
        uzaklik=np.abs(x-orta)
        # Her iki yanda şeritlerin arasında kalan deri ve zincir doku.
        x=orta+np.sign(x-orta)*np.interp(uzaklik,[0,50,105,151],[94,99,127,150])
        y=np.interp(y,[835,975,1166],[881,977,1100])
        uv[:]=np.column_stack((x/2496,y/1664))

doku_alani('Mesh_Etek')
doku_alani('Mesh_Bacak')
# Koyu arenada yüz ile dövme detaylarını ortam gölgesinde okunur tut.
for material in (g['materials'][1],g['materials'][4]):
    material['emissiveTexture']=dict(material['pbrMetallicRoughness']['baseColorTexture'])
    material['emissiveFactor']=[.19,.16,.125] if material['name']=='Dövme' else [.29,.25,.17]

def acc(array,key,ctype=5126,target=None):
    a=np.asarray(array,dtype={5126:'<f4',5123:'<u2'}[ctype])
    t=dict(bufferView=view(a.tobytes(),target),componentType=ctype,count=len(a),type=key)
    if key in ('SCALAR','VEC3'):
        t.update(min=np.atleast_1d(a.min(0)).tolist(),max=np.atleast_1d(a.max(0)).tolist())
    g['accessors'].append(t)
    return len(g['accessors'])-1
# İç yüz metal gibi gökyüzünü yansıtmasın. Ön ve arka etek panellerinin
# içini aynı kemik ağırlıklarıyla, dış yüzden 3 mm içeride ayrı ör.
def astar():
    etek=next(m for m in g['meshes'] if m['name']=='Mesh_Etek')
    ilk=etek['primitives'][0]
    def oku(k,t):
        a=g['accessors'][k]
        v=g['bufferViews'][a['bufferView']]
        assert 'byteStride' not in v
        return np.frombuffer(buf,dtype=t,count=v['byteLength']//np.dtype(t).itemsize,
                             offset=v['byteOffset']).reshape(a['count'],-1).copy()
    dis=oku(ilk['indices'],'<u2').reshape(-1,3)[106:286]
    sec,indis=np.unique(dis,return_inverse=True)
    ic=indis.reshape(-1,3)[:,[0,2,1]]
    def al(ad,t='<f4'):
        return oku(ilk['attributes'][ad],t)[sec]
    x=al('POSITION')
    x[:,2]-=.003*np.sign(x[:,2])
    ayar=dict(name='Bordo dokuma astar',doubleSided=False,
              pbrMetallicRoughness=dict(baseColorFactor=[.105,.017,.019,1],metallicFactor=0,roughnessFactor=.96))
    g['materials'].append(ayar)
    attrs=dict(POSITION=acc(x,'VEC3',target=34962),
               NORMAL=acc(-al('NORMAL'),'VEC3',target=34962),
               JOINTS_0=acc(al('JOINTS_0','u1'),'VEC4',5123,34962),
               WEIGHTS_0=acc(al('WEIGHTS_0'),'VEC4',target=34962))
    etek['primitives'].append(dict(attributes=attrs,indices=acc(ic.flatten(),'SCALAR',5123,34963),material=len(g['materials'])-1))
astar()

# Saldırı zamanlarını 0,45 ve 0,55 temasına getir. Desteği ve eli aynı saatle taşı.
for clip in g['animations']:
    name=clip['name']
    clip['name']='Korant_'+name
    change={'Saldiri1':(.5,.45),'Saldiri2':(.65,.55),'SaldiriAlcak':(.65,.55)}.get(name)
    if change:
        ki=clip['samplers'][0]['input']
        assert all(s['input']==ki for s in clip['samplers'])
        a=original[ki]
        t=np.frombuffer(old,dtype='<f4',count=a['count'],offset=raw_views[next(i for i,v in mv.items() if v==a['bufferView'])]['byteOffset'])
        u=t/t[-1]
        data=np.asarray(t[-1]*np.interp(u,[0,change[0],1],[0,change[1],1]),dtype='<f4')
        if name=='Saldiri1':
            # İlk saldırının saatini başka klip kullanmaz.
            times=ma[ki]
            start=g['bufferViews'][a['bufferView']]['byteOffset']
            buf[start:start+data.nbytes]=data.tobytes()
        else:
            times=acc(data,'SCALAR')
    for s in clip['samplers']:
        s['input']=times if change else ma[s['input']]
        s['output']=ma[s['output']]
# Birden çok hareket aynı zaman dizisini paylaşabilir.
basic=next(c for c in g['animations'] if c['name']=='Korant_Saldiri1')
assert all(s['input']!=basic['samplers'][0]['input'] for c in g['animations'] if c is not basic for s in c['samplers'])
g['nodes'][3]['name']='BaltaYuvasi'
g['nodes'][3]['children'].append(21)
g['scenes'][0]['nodes'].remove(21)
g['nodes'][21]={'name':'SavasBaltasi','mesh':1}
# Eksen +Y. Sap avuç merkezlerinden geçer. Bıçak düzlemi kemik uzayında ölçüldü.
pos=[];norm=[];cols=[];tri=[]
def face(p,col):
    k=len(pos)
    n=np.cross(p[1]-p[0],p[2]-p[0])
    assert np.linalg.norm(n)>1e-9
    n/=np.linalg.norm(n)
    pos.extend(p);norm.extend([n]*len(p))
    cols.extend([np.power(np.array(list(bytes.fromhex(col)))/255.,2.2)]*len(p))
    for i in range(2,len(p)):tri.extend([k,k+i-1,k+i])
def point(x,y,z):
    return np.array([.6391*x+.7691*z,y,.7691*x-.6391*z])
def band(y,z,r,s,tone,twist=0):
    def ring(a,height,radius):
        return point(radius*cos(a),height+twist*a/(2*pi),radius*sin(a))
    for i in range(12):
        a=i*pi/6;b=(i+1)*pi/6
        face([ring(a,y,r),ring(b,y,r),ring(b,z,s),ring(a,z,s)],tone)
def collar(y,r,tone):
    band(y-.013,y-.008,r-.012,r,tone)
    band(y-.008,y+.009,r,r,tone)
    band(y+.009,y+.014,r,r-.012,tone)
bronze='af8250'
band(-.79,.547,.021,.021,'67422d')
for i in range(40):
    y=-.73+i*.024
    band(y,y+.021,.022,.022,'482923' if i%2 else '55342c',.024)
for y in [-.747,-.665,-.423,-.172,.097,.225,.46,.526]:collar(y,.033,bronze)
band(-.807,-.76,.002,.039,'756f69')
band(-.76,-.738,.039,.023,bronze)
# Sap ağzındaki altıgen dövme ve ağırlık bilezikleri. İki eldeki
# kavrama, Destek, Efekt ve animasyon kanalları değişmez.
band(.245,.487,.048,.044,'403335')
for y,r in [(.253,.055),(.281,.052),(.45,.051),(.482,.053)]:
    band(y-.008,y-.005,r-.008,r,'755239')
    band(y-.005,y+.004,r,r,'c08f58')
    band(y+.004,y+.008,r,r-.008,'5a3925')
band(.487,.512,.044,.032,'535363')
band(.512,.518,.032,.033,'cb9959')
band(.518,.581,.033,.001,'b2b3b1')

# Kesitte her nokta tek bir yüzeye aittir. Damarları ikinci bir
# malzeme veya eş düzlemli kaplama yerine yüzün içine oy.
# Kök, oluk, bronz kakma, keskinleştirilmiş ağız.
profil=[(.0,.021,'47424a'),(.116,.032,'ab7241'),(.145,.035,'d6a566'),
        (.173,.028,'403339'),(.23,.031,'5f5860'),(.32,.033,'55505b'),
        (.39,.031,'3d3539'),(.416,.029,'c3864b'),(.45,.033,'533f3d'),
        (.525,.028,'494653'),(.604,.025,'56525e'),(.673,.023,'39333b'),
        (.699,.024,'b47b43'),(.73,.022,'454352'),(.814,.018,'656370'),
        (.847,.016,'34303a'),(.866,.017,'928a84'),(.953,.007,'c2bec1'),
        (.984,.003,'ede8db'),(1.,.001,'6c6770')]
n=24
def demir(i,j,side,sign):
    u=2*j/n-1
    a=abs(u)
    t,z,_=profil[i]
    # Tabanı dar, iki boynuzu sivri ve ortası geniş hilal.
    x=.023+t*(.241-.06*a*a-.024*a**4-.010*u)
    yuk=.062+.124*t**2.8
    if 5<=i<=10:
        x+=.011*(1-abs(i-7.5)/3.5)*(1-abs(u))*(1-4*abs((3*u+.5)%1-.5))
    y=.37+u*yuk-.008*t
    # Kabarık, bakır çerçeveli dörtgen göbek, dövme dişleri.
    tas=abs(i-5)/2.7+abs(j-n//2)/4
    z=(z+.019*max(0,1-tas))*(1-.36*a*a)
    return point(side*x,y,sign*z)
for side in (-1,1):
    for sign in (-1,1):
        for i,(_,_,c) in enumerate(profil[:-1]):
            for j in range(n):
                col=c
                tas=abs(i-4.5)/2.5+abs(j-11.5)/4.5
                if tas<.43:col='dc9250'
                elif tas<.75:col='78362a'
                elif tas<1.04:col='bf8c4f'
                elif j in (0,n-1) and i<16:col='9e7954'
                elif i==9 and j in (3,4,10,13,19,20):col='ad7849'
                elif i==10 and j in (5,9,14,18):col='cb9d68'
                p=[demir(k,l,side,sign) for k,l in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]]
                if side*sign>0:p.reverse()
                face(p,col)
    for j in (0,n):
        for i in range(len(profil)-1):
            cap=[demir(k,j,side,s) for k,s in [(i,-1),(i+1,-1),(i+1,1),(i,1)]]
            if (j==0)==(side>0):cap.reverse()
            face(cap,'807570' if i<16 else 'd0c9be')
    for j in range(n):
        for i in [0,len(profil)-1]:
            cap=[demir(i,k,side,s) for k,s in [(j,-1),(j+1,-1),(j+1,1),(j,1)]]
            if (i==0)==(side<0):cap.reverse()
            face(cap,'c8c5c2' if i else '403335')
metal=len(g['materials'])
g['materials'].append(dict(name='Savaş Baltası • çelik ve deri',doubleSided=True,
    pbrMetallicRoughness=dict(metallicFactor=.47,roughnessFactor=.44)))
attrs=dict(POSITION=acc(pos,'VEC3',target=34962),NORMAL=acc(norm,'VEC3',target=34962),COLOR_0=acc(cols,'VEC3',target=34962))
g['meshes'][1]=dict(name='SavasBaltasi',primitives=[dict(attributes=attrs,indices=acc(tri,'SCALAR',5123,34963),material=metal)])
# Kolçağın dış çelik levhası ve dikenleri astardan ayrıdır. Dolu
# yuvada iki kesitin toplamı özgün üçgen dizisini aynen geri verir.
def kolcak_ayir(yan, yuz, sinir):
    ad='Kolcak.'+yan
    dugum=next(n for n in g['nodes'] if n['name']==ad)
    ana=g['meshes'][dugum['mesh']]['primitives'][1]
    def oku(k):
        a=g['accessors'][k]
        v=g['bufferViews'][a['bufferView']]
        boy={'VEC3':3,'VEC4':4,'VEC2':2,'SCALAR':1}[a['type']]
        return np.frombuffer(buf,dtype={5126:'<f4',5123:'<u2',5121:'u1'}[a['componentType']],
            count=a['count']*boy,offset=v['byteOffset']+a.get('byteOffset',0)).reshape(-1,boy).copy()
    eski=oku(ana['indices']).ravel()
    assert eski[:yuz*3].max()==sinir-1 and eski[yuz*3:].min()==sinir
    ek=dict(attributes={},material=ana['material'])
    def ayir(k,dizi,kesim,indis=False):
        a=g['accessors'][k]
        v=g['bufferViews'][a['bufferView']]
        assert not a.get('byteOffset') and v['byteLength']==dizi.nbytes
        sol,sag=dizi[:kesim],dizi[kesim:]
        if indis:sag=sag-sinir
        def ayarla(o,t):
            o['count']=len(t)
            if 'min' in o:o.update(min=t.min(0).tolist(),max=t.max(0).tolist())
        ayarla(a,sol)
        b=dict(a,bufferView=view(sag.tobytes(),34963 if indis else 34962))
        ayarla(b,sag)
        g['accessors'].append(b)
        return len(g['accessors'])-1
    ek['indices']=ayir(ana['indices'],eski[:,None],yuz*3,True)
    assert np.array_equal(np.r_[oku(ana['indices']),oku(ek['indices'])+sinir].ravel(),eski)
    for oz,k in ana['attributes'].items():
        ek['attributes'][oz]=ayir(k,oku(k),sinir)
    ad='KolcakPlaka.'+yan
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(dugum,name=ad,mesh=len(g['meshes'])))
    g['meshes'].append(dict(name='Mesh_'+ad,primitives=[ek]))

kolcak_ayir('L',742,1288)
kolcak_ayir('R',735,1292)

buf.extend(bytes(-len(buf)%4))
g['buffers'][0]['byteLength']=len(buf)
j=json.dumps(g,separators=(',',':')).encode()
j+=b' '*(-len(j)%4)
out=Path(__file__).resolve().parents[2]/'KorantKesit/Assets/StreamingAssets/modeller/KragmirSavasci.glb'
out.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(buf),len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(out.name,len(tri)//3,'balta üçgeni',out.stat().st_size)
