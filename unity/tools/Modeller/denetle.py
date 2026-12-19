"""Yerel savaş GLB'lerinin klip, iskelet ve hareket kontrolleri. NumPy gerekir."""
from pathlib import Path
import json
import struct
import numpy as np

root=Path(__file__).resolve().parents[2]/'KorantKesit/Assets/StreamingAssets/modeller'
base={'Bekleme','Hazirlik','Giris','Saldiri1','Saldiri2','Vurulma','Buyu','Olum','Dirilme','Zafer'}

def check(ok, reason):
    if not ok:raise ValueError(reason)

def read(model):
    src=(root/(model+'.glb')).read_bytes()
    magic,version,size,l,kind=struct.unpack_from('<4sIII4s',src)
    check((magic,version,size,kind)==(b'glTF',2,len(src),b'JSON'),model)
    g=json.loads(src[20:20+l])
    data=src[28+l:]
    def values(i):
        a=g['accessors'][i]
        view=g['bufferViews'][a['bufferView']]
        width={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        check(a['componentType']==5126 and 'byteStride' not in view,'beklenmeyen biçim')
        idx=view.get('byteOffset',0)+a.get('byteOffset',0)
        return np.frombuffer(data,'<f4',a['count']*width,idx).reshape(-1,width)
    return g,values

def rotate(q,x):
    c=np.cross(q[:,:3],x)
    return x+2*np.cross(q[:,:3],c)+2*q[:,3:]*c

def measure(model):
    hero=model=='KragmirSavasci'
    g,values=read(model)
    nodes=g['nodes']
    ids={n['name']:j for j,n in enumerate(nodes)}
    parents={k:i for i,n in enumerate(nodes) for k in n.get('children',[])}
    motions={a['name']:a for a in g['animations']}
    expected=base|({'SaldiriAlcak'} if hero else set())
    check(len(motions)==len(g['animations']) and set(motions)=={'Korant_'+n for n in expected},model+' klip listesi')
    check(len(g['skins'][0]['joints'])==(20 if hero else 21),model+' kemikler')
    if hero:
        check(parents[ids['SavasBaltasi']]==ids['BaltaYuvasi'],'silah bağı')
        check('Balta_Model' not in ids,'çift balta')
        for part in ['Omuz.L','Omuz.R','Eldiven.L','Eldiven.R','Orgu','Tepelik','Govde','Bacak']:
            check('skin' in nodes[ids[part]],'iskelet eksik '+part)
    else:
        check(nodes[0]['name']==model,'yanlış yaratık')
    worst=0.
    for name,a in motions.items():
        channels={}
        for c in a['channels']:
            s=a['samplers'][c['sampler']]
            key=c['target']
            times=values(s['input'])[:,0]
            v=values(s['output'])
            check(len(v)==len(times) and np.all(np.diff(times)>0) and np.isfinite(v).all(),name+' anahtar')
            if key['path']=='rotation':
                check(np.abs(np.linalg.norm(v,axis=1)-1).max()<.001,name+' döndürme')
            channels[key['node'],key['path']]=v
        if not hero:
            for j in range(5,21):
                check((j,'rotation') in channels and (j,'translation') in channels,name+' bacak')
            if name.startswith('Korant_Saldiri'):
                t=.45 if name.endswith('1') else .55
                check(min(abs(times/times[-1]-t))<1e-5,name+' darbe saati')
            continue
        # Anahtarlar ve ara pozlarda küresel iki el farkı. Birbirine yakın
        # dönmeler için normalleştirilmiş doğrusal ara değerleme.
        def world(n):
            j=ids[n]
            x=np.zeros((len(times)*2-1,3))
            while (j,'translation') in channels:
                def between(kind):
                    v=channels[j,kind]
                    u=np.empty((len(x),v.shape[1]))
                    u[::2]=v
                    if kind=='rotation':
                        # q ve -q aynı dönüştür. Kısa yayı izlemek gerekir.
                        signs=np.where((v[:-1]*v[1:]).sum(axis=1,keepdims=True)<0,-1.,1.)
                        u[1::2]=(v[:-1]+v[1:]*signs)*.5
                    else:
                        u[1::2]=(v[:-1]+v[1:])*.5
                    return u
                q=between('rotation')
                q/=np.linalg.norm(q,axis=1,keepdims=True)
                x=rotate(q,x*between('scale'))+between('translation')
                j=parents[j]
            return x
        grip=np.linalg.norm(world('Destek')-world('SolAvuc'),axis=1)
        check(grip.max()<.0015,f'{name} tutuş {grip.max()*1000:.3f} mm')
        worst=max(worst,grip.max())
        if name.startswith('Korant_Saldiri'):
            t=.45 if name.endswith('1') else .55
            i=np.argmin(abs(times/times[-1]-t))
            pos=world('Efekt')[2*i]
            check(pos[2]>1.0 and abs(pos[0])<.11,name+' ileri uzanım')
            if name.endswith('Alcak'):check(pos[1]<1.0,'alçak hedef')
    print(model,len(motions),'klip',('en büyük tutuş farkı %.3f mm'%(worst*1000)) if hero else '8 çift kemikli bacak')

if __name__=='__main__':
    for m in ['Karadul','YamyamTarantula','Tarantula','KragmirSavasci']:measure(m)
