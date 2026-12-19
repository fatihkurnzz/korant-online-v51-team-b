"""Ortak menzilli ve büyü hareketlerine Ocak yüz, boyun ve örgülerini yeniden bağla."""
from pathlib import Path
import json,struct
import numpy as np

def ayikla(no,attr,indis,ibm,adlar):
    # Dosyanın mesh adları rolleriyle uyuşmuyor. Baş ve kapüşon, avuçlar ve
    # kıyafet ile aynı ağda bulunuyor. Üçgen merkezinden kesip delik açma.
    p=np.asarray(attr['POSITION'])
    t=np.asarray(indis,int).reshape(-1,3)
    M=np.asarray(ibm).reshape(-1,4,4).transpose(0,2,1)[adlar.index('Head')]
    konum=p@M[:3,:3].T+M[:3,3]
    u,v=np.unique(np.round(konum,4),axis=0,return_inverse=True)
    dizin=v.ravel()[t]
    ata=np.arange(len(u))
    def kok(i):
        while ata[i]!=i:
            ata[i]=ata[ata[i]]
            i=ata[i]
        return i
    for a,b,c in dizin:
        i=kok(a)
        ata[kok(b)]=i
        ata[kok(c)]=i
    grup=np.array([kok(i) for i in dizin[:,0]])
    sec=np.zeros(len(t),bool)
    sac=0
    for g in np.unique(grup):
        mask=grup==g
        xyz=konum[t[mask].ravel()]
        # Omuz ile başı karıştırma. Üst giyside yalnız kapüşon,
        # vücutta ise baş ve ağız içi çıkar.
        if no==1:
            if xyz[:,1].max()>.16:
                assert mask.sum()==982
                continue
            if xyz[:,1].max()>.04 and xyz[:,2].min()>-.02:
                # Kapüşondan ayrık kahkül kartları. Sadağın tüylerini koru.
                sac+=mask.sum()
                continue
        elif no==2:
            if np.abs(xyz[:,0]).max()<.29:continue
        else:raise ValueError(no)
        sec|=mask
    if no==1:assert sac==166,sac
    assert (~sec).any() and sec.any()
    ix,tri=np.unique(t[sec].ravel(),return_inverse=True)
    return {k:[v[i] for i in ix] for k,v in attr.items()},tri.reshape(-1,1).tolist()

def bas_ekle(g,source,read,write,view,kaynak):
    b=Path(kaynak).read_bytes()
    l=struct.unpack_from('<I',b,12)[0]
    k=json.loads(b[20:20+l]);raw=b[28+l:]
    def veri(i):
        a=k['accessors'][i];v=k['bufferViews'][a['bufferView']]
        assert not v.get('byteStride')
        d={5126:'<f4',5123:'<u2',5121:'u1'}[a['componentType']]
        n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        x=np.frombuffer(raw,d,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
        return x.astype(float)/np.iinfo(x.dtype).max if a.get('normalized') else x
    def adlar(doc,sk):
        return [doc['nodes'][i]['name'].split(':')[-1] for i in sk['joints']]
    eski=k['skins'][0];yeni=g['skins'][1]
    n=adlar(k,eski);a=adlar(g,yeni)
    bas=n.index('Head');gogus=n.index('Chest')
    B=veri(eski['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    Y=np.asarray(read(source,source['skins'][1]['inverseBindMatrices'])).reshape(-1,4,4).transpose(0,2,1)
    # Baş kemiği yerel uzayında göz hizası ve ense payı. Örgülerin uçları
    # omurgayı izlemeye devam eder. Animasyon izleri veya kemik boyları değişmez.
    hizala=np.eye(4);hizala[:3,:3]*=.913
    hizala[:3,3]=[0,-.052,.011]
    Q=np.linalg.inv(Y[a.index('Head')])@hizala@B[bas]
    N=np.linalg.inv(Q[:3,:3]).T
    esle=np.zeros(len(n),int)
    esle[bas]=a.index('Head');esle[gogus]=a.index('Spine2')
    # Saç, ten ve baş ayrı dokularını korur. Yalnız kullanılanları taşı.
    mal={};resimler={};dokular={}
    def malzeme(i):
        if i in mal:return mal[i]
        m=k['materials'][i]
        m.pop('extensions',None)
        for ozellik in [m,m.get('pbrMetallicRoughness',{})]:
            for key,d in ozellik.items():
                if not key.endswith('Texture'):continue
                j=d['index']
                if j not in dokular:
                    r=k['textures'][j]['source']
                    if r not in resimler:
                        im=k['images'][r].copy()
                        v=k['bufferViews'][im['bufferView']]
                        o=v.get('byteOffset',0)
                        im['bufferView']=view(raw[o:o+v['byteLength']])
                        resimler[r]=len(g['images']);g['images'].append(im)
                    dokular[j]=len(g['textures'])
                    g['textures'].append(dict(source=resimler[r],sampler=0))
                d['index']=dokular[j]
        mal[i]=len(g['materials']);g['materials'].append(m)
        return mal[i]
    for node in k['nodes']:
        if node['name'] not in ('Bas','Goz','Orgu','Tepelik','Boyun'):continue
        liste=[]
        for prim in k['meshes'][node['mesh']]['primitives']:
            attrs={}
            for name,ix in prim['attributes'].items():
                x=veri(ix);typ=k['accessors'][ix]['type']
                if name=='POSITION':x=x@Q[:3,:3].T+Q[:3,3]
                if name=='NORMAL':
                    x=x@N.T;x/=np.linalg.norm(x,axis=1,keepdims=True)
                if name=='JOINTS_0':
                    w=veri(prim['attributes']['WEIGHTS_0'])
                    assert set(np.unique(x[w>0]))<={bas,gogus}
                    x=esle[x]
                if name=='TANGENT':continue
                acc=write(x.tolist(),typ,'H' if name=='JOINTS_0' else 'f',name=='POSITION')
                attrs[name]=acc
                g['bufferViews'][g['accessors'][acc]['bufferView']]['target']=34962
            idx=write(veri(prim['indices']).tolist(),'SCALAR','H')
            g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
            liste.append(dict(indices=idx,attributes=attrs,material=malzeme(prim['material'])))
        ad='Ocak_'+node['name']
        g['scenes'][0]['nodes'].append(len(g['nodes']))
        g['nodes'].append(dict(name=ad,skin=1,mesh=len(g['meshes'])))
        g['meshes'].append(dict(name=ad,primitives=liste))
