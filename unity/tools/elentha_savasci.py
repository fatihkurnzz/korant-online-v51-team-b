"""Korant web kaynaklarını değiştirmeden aynı iskeleti ve klipleri Unity için paketler."""
import base64
import json
from pathlib import Path
import struct
import math
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'oyun-son/models'
OUTPUT = ROOT / 'unity/KorantKesit/Assets/StreamingAssets/modeller/ElenthaSavasci.glb'

def blob(uri):
    return base64.b64decode(uri.split(',', 1)[1], validate=True)

def read(g, index):
    a = g['accessors'][index]
    v = g['bufferViews'][a['bufferView']]
    data = blob(g['buffers'][v['buffer']]['uri'])
    code = {5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}[a['componentType']]
    width = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    unpack = struct.Struct('<' + code * width)
    offset = v.get('byteOffset',0) + a.get('byteOffset',0)
    values = [unpack.unpack_from(data, offset+i*v.get('byteStride',unpack.size)) for i in range(a['count'])]
    if a.get('normalized'):
        limit = {'b':127,'B':255,'h':32767,'H':65535}[code]
        return [tuple(max(-1,x/limit) for x in row) for row in values]
    return values

def tangents(attrs,indices):
    def sub(a,b):return tuple(x-y for x,y in zip(a,b))
    def dot(a,b):return sum(x*y for x,y in zip(a,b))
    def cross(a,b):return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
    def unit(a):return tuple(x/math.sqrt(dot(a,a)) for x in a)
    points,uv=attrs['POSITION'],attrs['TEXCOORD_0']
    tangent=[[0,0,0] for _ in points]
    other=[[0,0,0] for _ in points]
    for k in range(0,len(indices),3):
        i,j,l=(v[0] for v in indices[k:k+3])
        x,y=sub(points[j],points[i]),sub(points[l],points[i])
        u,v=sub(uv[j],uv[i]),sub(uv[l],uv[i])
        den=u[0]*v[1]-u[1]*v[0]
        if abs(den)<1e-12:continue
        for index in (i,j,l):
            for dim in range(3):
                tangent[index][dim]+=(v[1]*x[dim]-u[1]*y[dim])/den
                other[index][dim]+=(u[0]*y[dim]-v[0]*x[dim])/den
    for n,t,b in zip(attrs['NORMAL'],tangent,other):
        vec=sub(t,[v*dot(n,t) for v in n])
        if dot(vec,vec)<1e-14:vec=cross(n,(0,1,0) if abs(n[1])<.9 else (1,0,0))
        vec=unit(vec)
        yield (*vec, -1 if dot(cross(n,vec),b)<0 else 1)

def time_keys(clip,keys):
    # 240 aralıklı kılıç ucu izlemi. Klibin giriş ve çıkışını koru.
    # Kaynak vuruşunu görsel çizelgedeki VurusAni noktasına taşı.
    anchors={'attack':(15/36,.45),'special':(139/240,.55)}
    if clip not in anchors:return keys
    original,target=anchors[clip]
    end=keys[-1][0]
    def remap(t):
        f=t/end
        return end*(f*target/original if f<=original else target+(f-original)*(1-target)/(1-original))
    return [(remap(t),) for t, in keys]

def tek_deri(source):
    """Kara Muhafız'ın aynı malzemeli parçalarını ortak bağ uzayında birleştir."""
    import numpy as np

    skins=source['skins']
    nodes=[n for n in source['nodes'] if 'mesh' in n]
    if len(nodes)!=len(source['meshes']) or any(set(n)-{'mesh','skin','name'} for n in nodes):
        raise ValueError('Muhafız düğüm düzeni değişti')
    if any((k['joints'],k['skeleton'])!=(skins[0]['joints'],skins[0]['skeleton']) for k in skins):
        raise ValueError('Muhafız iskeletleri farklı')
    # En geniş parçayı bağ tabanı olarak seç. B[i] uzayında p konumunun
    # her kemik için B[ref] @ M @ p ile aynı kaldığını üretirken doğrula.
    bind=np.array([read(source,k['inverseBindMatrices']) for k in skins]).reshape(len(skins),-1,4,4).transpose(0,1,3,2)
    ref=int(np.argmax(bind[:,0,0,0]))
    inv=np.linalg.inv(bind[ref])
    arrays={}
    triangles=[]
    for node in nodes:
        parts=source['meshes'][node['mesh']]['primitives']
        if len(parts)!=1 or parts[0]['material']!=0 or parts[0].get('mode',4)!=4:
            raise ValueError('Muhafız malzemesi veya üçgen biçimi değişti')
        prim=parts[0]
        decoded={k:read(source,i) for k,i in prim['attributes'].items()}
        idx=read(source,prim['indices'])
        transform=inv@bind[node['skin']]
        m=transform[0]
        if not np.allclose(transform,m,rtol=0,atol=1e-6) or not np.allclose(m[:3,:3],np.eye(3)*m[0,0],rtol=0,atol=1e-6):
            raise ValueError('Bağ uzayında ek dönüş veya farklı ölçek')
        if m[0,0]==0 and not np.any(decoded['POSITION']):
            # İki sıfır ölçekli kaynak parça. Tek noktaya çökmüş, yüzey yok.
            continue
        if m[0,0]<=0:
            raise ValueError('Ters veya sıfır ölçek')
        p=np.asarray(decoded['POSITION'])
        yeni=(p@m[:3,:3].T+m[:3,3]).astype('<f4')
        j=np.asarray(decoded['JOINTS_0'])
        for k in np.unique(j):
            eski=bind[node['skin'],k]
            b=bind[ref,k]
            maske=(j==k).any(axis=1)
            fark=p[maske]@eski[:3,:3].T+eski[:3,3]-(yeni[maske]@b[:3,:3].T+b[:3,3])
            if abs(fark).max()>1e-6:
                raise ValueError('Kemik bağ konumu kaydı')
        decoded['POSITION']=yeni.tolist()
        decoded['NORMAL']=[tuple(x/math.sqrt(sum(y*y for y in row)) for x in row) for row in decoded['NORMAL']]
        decoded['WEIGHTS_0']=[tuple(x/sum(row) for x in row) for row in decoded['WEIGHTS_0']]
        # Tek malzemede normal haritası yok, ek teğet dizisi gerekmiyor.
        if 'normalTexture' in source['materials'][0]:
            decoded['TANGENT']=list(tangents(decoded,idx))
        offset=len(arrays.get('POSITION',()))
        triangles.extend((x+offset,) for x, in idx)
        for key,rows in decoded.items():
            arrays.setdefault(key,[]).extend(rows)
    if not triangles or max(triangles)[0]>=65536 or len({len(rows) for rows in arrays.values()})!=1:
        raise ValueError('Birleşik gövde dizini')
    # Düğüm sırası ve animasyon hedefleri değişmez.
    for node in nodes:
        del node['mesh'],node['skin']
    nodes[0].update(mesh=0,skin=0)
    return skins[ref],arrays,triangles

# Trolün yumruğu kaynak insansı elden daha geniş. Kapalı sağ elin
# eklem merkezlerini sap eksenine yaklaştır. Bilek ve saldırı yolu sabit.
TROL_AVUC={
    'mixamorig:RightHandIndex1':(-.049842,.030015,.003628),
    'mixamorig:RightHandMiddle1':(.025775,-.003123,-.001934),
    'mixamorig:RightHandRing1':(.04352,.003557,.000149),
    'mixamorig:RightHandPinky1':(-.078067,.00773,.008995)
}

def kavrama(ek,q):
    a,b,c=ek
    d=math.sqrt(1-a*a-b*b-c*c)
    x,y,z,w=q
    return (d*x+w*a+b*z-c*y,d*y+w*b+c*x-a*z,d*z+w*c+a*y-b*x,d*w-a*x-b*y-c*z)

def build(body='paladin', extra=False, kahraman=False, ocak=False):
    source = json.loads((SOURCE/'characters/paket.json').read_bytes())['characters/'+body+'.json']
    clips = json.loads((SOURCE/'anims/paket.json').read_bytes())
    g = {key:source[key] for key in ('materials','samplers','nodes','scene','scenes')}
    # Ten ağlarını dönüşümsüz ana kökün yanına taşı.
    root=g['nodes'][0]
    for node in g['nodes']:
        for i in list(node.get('children',())):
            if 'skin' in g['nodes'][i]:
                node['children'].remove(i)
                g['scenes'][0]['nodes'].append(i)
                if not node['children']:del node['children']
    g.update(asset={'version':'2.0','generator':'Korant V51'}, meshes=[], skins=[], textures=[], images=[],
             bufferViews=[], accessors=[], animations=[])
    data = bytearray()
    def view(raw):
        i = len(g['bufferViews'])
        g['bufferViews'].append(dict(buffer=0,byteLength=len(raw),byteOffset=len(data)))
        data.extend(raw)
        data.extend(bytes(-len(data)%4))
        return i
    def write(rows, kind, fmt='f', bounds=False):
        pack = struct.Struct('<'+fmt*len(rows[0]))
        raw = b''.join(pack.pack(*x) for x in rows)
        a = dict(bufferView=view(raw),type=kind,count=len(rows),componentType={'f':5126,'H':5123}[fmt])
        if bounds:
            a.update(min=list(map(min,zip(*rows))),max=list(map(max,zip(*rows))))
        g['accessors'].append(a)
        return len(g['accessors'])-1
    # Ayrı ortam ışığı olmayan yerlerde de zırh dokusunun tonlarını koru.
    for mat in g['materials']:
        metal = mat['pbrMetallicRoughness']
        metal['roughnessFactor'] = .47
        mat['emissiveTexture'] = dict(metal['baseColorTexture'])
        mat['emissiveFactor'] = [.53,.59,.72] if body=='paladin' else [.28,.24,.21]
    for img in source['images']:
        # glTFast'in standart PNG yolu. Kaynak piksel boyutu ve alfa kanalı korunur.
        raw = subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-frames:v','1','-vf','setsar=1','-pix_fmt','rgba','-c:v','png',
                              '-threads','1','-f','image2pipe','pipe:1'],input=blob(img['uri']),stdout=subprocess.PIPE,check=True).stdout
        g['images'].append(dict(name=img['name'],mimeType='image/png',bufferView=view(raw)))
    for tex in source['textures']:
        g['textures'].append(dict(source=tex['extensions']['EXT_texture_webp']['source'],sampler=tex['sampler']))
    if body=='dark_knight':
        skin,arrays,triangles=tek_deri(source)
        ibm=write(read(source,skin['inverseBindMatrices']),'MAT4')
        g['skins'].append(dict(skin,inverseBindMatrices=ibm))
        if kahraman:
            from Modeller.zirh import bol
            from Modeller.muhafiz import boya,cene,baslik,omuzlari_ayir,omuz,tepe
            triangles=omuzlari_ayir(arrays,triangles)
            triangles=tepe(arrays,triangles)
            cene(arrays)
            deri=boya(g)
            alanlar=bol(body,'',skin,g['nodes'],arrays,triangles,read(source,skin['inverseBindMatrices']))
        else:
            alanlar=[('ic',range(len(arrays['POSITION'])),triangles,None)]
        for say,(bolge,kose,ucgen,kabarma) in enumerate(alanlar):
            attrs={}
            for key,rows in arrays.items():
                if key=='COLOR_0' and bolge!='ic':
                    continue
                attrs[key]=write([rows[k] for k in kose],'VEC'+str(len(rows[0])),'H' if key=='JOINTS_0' else 'f',key=='POSITION')
                g['bufferViews'][g['accessors'][attrs[key]]['bufferView']]['target']=34962
            tri=write(ucgen,'SCALAR','H')
            g['bufferViews'][g['accessors'][tri]['bufferView']]['target']=34963
            parca=dict(attributes=attrs,indices=tri,material=0)
            bicim=dict(name='KaraMuhafiz_Govde',primitives=[parca])
            if kahraman:
                if say:
                    n=dict(mesh=say,skin=0)
                    g['scenes'][0]['nodes'].append(len(g['nodes']))
                    g['nodes'].append(n)
                else:n=next(a for a in g['nodes'] if a.get('mesh')==0)
                n['name']=bicim['name']='Zirh_'+bolge+'_0'
                if bolge=='ic':parca['material']=deri
                if bolge!='ic':
                    a=write(kabarma,'VEC3',bounds=True)
                    g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
                    parca['targets']=[dict(POSITION=a)]
                    bicim.update(weights=[0.0],extras=dict(targetNames=['Kabartma']))
            g['meshes'].append(bicim)
        if kahraman:
            from Modeller.muhafiz import savasci_govdesi
            savasci_govdesi(g,write)
            omuz(g,write)
            omuz(g,write,kor=True)
            baslik(g,write)
        # Muhafız ve Kragmir gövdesi aynı bağ uzayında. Muhafızlarda
        # yalnız pelerinli üç kimlik bu yüzeyi etkinleştirir.
        from Modeller.muhafiz import pelerin
        pelerin(g,write,view)
    else:
        for skin in source['skins']:
            ibm = write(read(source,skin['inverseBindMatrices']),'MAT4')
            g['skins'].append(dict(skin,inverseBindMatrices=ibm))
        izci=kahraman and body=='priest'
        if izci:
            from Modeller.ocak_avci import renkler,disler
            g['materials'][0]['emissiveFactor']=[.018,.012,.007]
            g['materials'][0]['pbrMetallicRoughness'].update(roughnessFactor=.68,metallicFactor=.22)
        tenli=body=='mage' or (body=='orc' and kahraman)
        if tenli:
            from copy import deepcopy
            ten=deepcopy(g['materials'][0])
            ten['name']='Ocak_Ten'
            ten['emissiveFactor']=[.053,.084,.034]
            ten['pbrMetallicRoughness'].update(metallicFactor=.025,roughnessFactor=.68,
                baseColorFactor=([.38,.72,.214,1.] if body=='mage' else [.58,.90,.36,1.]))
            tenNo=len(g['materials'])
            g['materials'].append(ten)
        giyilen=kahraman or body in ('paladin','archer','priest','mage')
        if giyilen:from Modeller.zirh import bol
        kaynaklar={n['mesh']:n for n in g['nodes'] if 'mesh' in n}
        if ocak:
            from Modeller.ocak_kadin import bas_ekle
            assert body=='archer' and len(g['nodes'])==72
            g['scenes'][0]['nodes']=[i for i in g['scenes'][0]['nodes'] if i<68]
            g['nodes']=g['nodes'][:68]
            # Avuçlar, gövde ve ellerin özgün normal haritasını koru.
            m=g['materials'][3]
            m['pbrMetallicRoughness']['baseColorFactor']=[.192,.735,.285,1.]
            m['emissiveFactor']=[.045,.108,.039]
        for no,mesh in enumerate(source['meshes']):
            if ocak and no not in (1,2):continue
            yuzeyler={}
            node=kaynaklar[no]
            skin=source['skins'][node['skin']]
            for prim in mesh['primitives']:
                decoded={}
                for key,i in prim['attributes'].items():
                    vals=read(source,i)
                    if key=='WEIGHTS_0':
                        vals=[tuple(x/sum(row) for x in row) for row in vals]
                    if key=='NORMAL':
                        vals=[tuple(x/sum(y*y for y in row)**.5 for x in row) for row in vals]
                    decoded[key]=vals
                indices=read(source,prim['indices'])
                if ocak or (body=='archer' and no==1):
                    from Modeller.ocak_kadin import ayikla
                    adlar=[g['nodes'][j]['name'].split(':')[-1] for j in skin['joints']]
                    decoded,indices=ayikla(no,decoded,indices,read(source,skin['inverseBindMatrices']),adlar)
                decoded['TANGENT']=list(tangents(decoded,indices))
                if izci:
                    decoded['COLOR_0']=renkler(mesh['name'],decoded['POSITION'])
                alanlar=bol('ocak_avci' if izci else body,mesh['name'],skin,g['nodes'],decoded,indices,read(source,skin['inverseBindMatrices']),tenli and prim['material']==0) if giyilen else [
                    ('ic',range(len(decoded['POSITION'])),indices,None)]
                if body=='goblin' and mesh['name']=='Gobiln_eyes':
                    from Modeller.goblin import ayir
                    bas=next(i for i,j in enumerate(skin['joints']) if g['nodes'][j]['name'].split(':')[-1]=='Head')
                    alanlar,sekiller=ayir(decoded,indices,read(source,skin['inverseBindMatrices']),bas)
                for bolge,kose,ucgen,kalinlik in alanlar:
                    attrs={}
                    for key,vals in decoded.items():
                        tip='VEC4' if key=='TANGENT' else 'VEC3' if izci and key=='COLOR_0' else source['accessors'][prim['attributes'][key]]['type']
                        a=write([vals[k] for k in kose],tip,'H' if key=='JOINTS_0' else 'f',key=='POSITION')
                        attrs[key]=a
                        g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
                    # Göğüsteki rün ikinci UV kanalında, omurga ile esner.
                    # İki eksende de merkez .5 olduğundan dikey UV çevrimi
                    # simetrik motifi ters çeviremez. Arka yüz işaret dışıdır.
                    if bolge=='chest' and (body in ('paladin','archer') or (body=='priest' and not kahraman)):
                        orta=.577 if body=='archer' else .475 if body=='priest' else .63
                        def run_uv(k):
                            x,y,z=decoded['POSITION'][k]
                            return (.5+x,.5+y-orta) if z>.047 else (.5+x,1.35)
                        a=write([run_uv(k) for k in kose],'VEC2')
                        attrs['TEXCOORD_1']=a
                        g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
                    tri=write(ucgen,'SCALAR','H')
                    g['bufferViews'][g['accessors'][tri]['bufferView']]['target']=34963
                    parca=dict(attributes=attrs,indices=tri,material=prim['material'])
                    if bolge=='ten':
                        parca['material']=tenNo
                    elif bolge=='yuz':
                        parca['targets']=[]
                        for fark in sekiller.values():
                            a=write(fark,'VEC3',bounds=True)
                            g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
                            parca['targets'].append(dict(POSITION=a))
                    elif bolge!='ic':
                        a=write(kalinlik,'VEC3',bounds=True)
                        g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
                        parca['targets']=[dict(POSITION=a)]
                    yuzeyler.setdefault(bolge,[]).append(parca)
            for say,(bolge,prims) in enumerate(yuzeyler.items()):
                if not say and not ocak:n=node
                else:
                    n=dict(skin=node['skin'])
                    if ocak:n['name']='Ocak_Govde_'+str(no)
                    g['scenes'][0]['nodes'].append(len(g['nodes']))
                    g['nodes'].append(n)
                n['mesh']=len(g['meshes'])
                ad=mesh['name']
                bicim=dict(name=ad,primitives=prims)
                if bolge=='ten':
                    bicim['name']=n['name']='Ocak_Ten'
                elif bolge=='yuz':
                    bicim['name']=n['name']='Goblin_Yuz'
                    bicim.update(weights=[0.0]*len(sekiller),extras=dict(targetNames=list(sekiller)))
                elif bolge!='ic':
                    bicim['name']=n['name']='Zirh_'+bolge+'_'+str(no)
                    bicim.update(weights=[0.0],extras=dict(targetNames=['Kabartma']))
                g['meshes'].append(bicim)
        if izci:disler(g,write,kaynaklar[2]['skin'])
        if ocak:bas_ekle(g,source,read,write,view,OUTPUT.with_name('KragmirSavasci.glb'))
    if body=='priest' and not kahraman:
        from Modeller.sancak_bas import acik_bas
        acik_bas(g,source,read,write,kaynaklar)
    if body=='paladin':
        from Modeller.muhafiz import pelerin
        pelerin(g,write,view,sancak=True)
    if body in ('paladin','archer') and not ocak:
        from Modeller.sancak_sac import ekle
        ekle(g,source,read,write,body=='archer')
    target = {n['name']:i for i,n in enumerate(g['nodes'])}
    actions=[('combat_idle','idle'),('run','walk'),('attack','Korant_Saldiri1'),('special','Korant_Saldiri2'),
                      ('hit','Korant_Vurulma'),('death','Korant_Olum'),('victory','agree')]
    if extra:
        actions.extend([('cast','Korant_Buyu'),('cast2','Korant_Buyu2'),('shoot','Korant_Yay')])
    for clip,name in actions:
        origin=clips['anims/'+clip+'.json']
        anim=origin['animations'][0]
        samplers,channels,times=[],[],{}
        for channel in anim['channels']:
            bone=origin['nodes'][channel['target']['node']]['name']
            path=channel['target']['path']
            key=anim['samplers'][channel['sampler']]
            if key['input'] not in times:
                times[key['input']]=write(time_keys(clip,read(origin,key['input'])),'SCALAR',bounds=True)
            values=read(origin,key['output'])
            if path=='translation' and bone=='mixamorig:Hips':
                # Yatay konumu motor belirliyor. Web'deki klip sabitlemesi ile aynı.
                values=[(values[0][0],v[1],values[0][2]) for v in values]
            if body=='orc' and path=='rotation' and bone in TROL_AVUC:
                values=[kavrama(TROL_AVUC[bone],q) for q in values]
            if path=='rotation':
                values=[tuple(x/sum(y*y for y in row)**.5 for x in row) for row in values]
            out=write(values,origin['accessors'][key['output']]['type'])
            channels.append(dict(sampler=len(samplers),target=dict(node=target[bone],path=path)))
            samplers.append(dict(input=times[key['input']],output=out,interpolation=key['interpolation']))
        g['animations'].append(dict(name=name,channels=channels,samplers=samplers))
    if body=='dark_knight':
        # Artık boş olan kaynak mesh düğümleri dışarı taşınmaz. Eklemleri
        # ve animasyon hedeflerini aynı indis dönüşümüyle güncelle.
        keep=[i for i,n in enumerate(g['nodes']) if set(n)!={'name'}]
        mapping={i:j for j,i in enumerate(keep)}
        g['nodes']=[g['nodes'][i] for i in keep]
        for n in g['nodes']:
            if 'children' in n:
                n['children']=[mapping[i] for i in n['children'] if i in mapping]
                if not n['children']:del n['children']
        for scene in g['scenes']:
            scene['nodes']=[mapping[i] for i in scene['nodes'] if i in mapping]
        for skin in g['skins']:
            skin['joints']=[mapping[i] for i in skin['joints']]
            skin['skeleton']=mapping[skin['skeleton']]
        for anim in g['animations']:
            for c in anim['channels']:
                c['target']['node']=mapping[c['target']['node']]
    g['buffers']=[dict(byteLength=len(data))]
    header=json.dumps(g,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    return struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(data),len(header),b'JSON')+header+struct.pack('<I4s',len(data),b'BIN\0')+data

if __name__=='__main__':
    gruplar={
        '--orgu':[('archer','KragmirOrgu')],
        '--ocak':[('dark_knight','KragmirMuhafiz'),('priest','KragmirAvci'),('orc','KragmirSaman')],
        '--yaratiklar':[('goblin','Goblin'),('orc','Trol'),('dark_knight','KaraMuhafiz')],
        '--siniflar':[('archer','ElenthaAvci'),('priest','ElenthaSifaci'),('mage','KragmirBuyucu')]
    }
    if len(sys.argv)>1 and sys.argv[1] in gruplar and sys.argv[2:] in ([],['--denetle']):
        for kaynak,ad in gruplar[sys.argv[1]]:
            hedef=OUTPUT.with_name(ad+'.glb')
            sonuc=build(kaynak,True,sys.argv[1]=='--ocak',sys.argv[1]=='--orgu')
            if '--denetle' in sys.argv:
                if not hedef.is_file() or hedef.read_bytes()!=sonuc:sys.exit(ad+' GLB güncel değil')
            else:hedef.write_bytes(sonuc)
            print(hedef.name,len(sonuc))
        sys.exit(0)
    result=build()
    if sys.argv[1:]==['--denetle']:
        if not OUTPUT.is_file() or OUTPUT.read_bytes()!=result:sys.exit('Elentha GLB güncel değil')
    elif not sys.argv[1:]:
        OUTPUT.write_bytes(result)
    else:sys.exit('elentha_savasci.py [--yaratiklar | --siniflar | --ocak | --orgu] [--denetle]')
    print(OUTPUT.name,len(result))
