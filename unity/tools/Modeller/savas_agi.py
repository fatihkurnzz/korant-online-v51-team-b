"""Korant savaş modellerinde ortak ağ, omurga, klip ve glTF çıktısı."""
from pathlib import Path
import json, struct
from math import sin,cos,pi
import numpy as np

def v(*xyz):return np.array(xyz,dtype=float)
def unit(x):return x/max(np.linalg.norm(x),1e-12)
def rgb(h):return np.power(np.array(list(bytes.fromhex(h)))/255.,2.2)
def turn(x,y):
    a,b=unit(x),unit(y)
    return unit(np.r_[np.cross(a,b),1+np.dot(a,b)])
def rot(q,p):return p+2*np.cross(q[:3],np.cross(q[:3],p)+q[3]*p)
def combine(a,b):
    return np.r_[a[3]*b[:3]+b[3]*a[:3]+np.cross(a[:3],b[:3]),a[3]*b[3]-np.dot(a[:3],b[:3])]
def quat(axis,a):return np.r_[axis*sin(a*.5),cos(a*.5)]
def mix(a,b,t):return a+(b-a)*t
def bell(t,c,w):return max(0.,1-((t-c)/w)**2)**2
def smooth(t):
    t=min(1.,max(0.,t))
    return t*t*(3-2*t)

def atolye(points,colors,joints,indices):
    # Kapalı, değişken kalınlıklı kesitler. Her çizgi ayrı bir gerçek yüzeydir.
    def sweep(b,coords,widths,col,segments=10,flat=1.,glow=False,guide=None):
        track=np.array(coords,float)
        axis=unit(track[1]-track[0])
        if guide is None:guide=v(1,0,0) if abs(axis[0])<.85 else v(0,0,1)
        last=None
        for i,(p,r) in enumerate(zip(track,widths)):
            tangent=unit(track[min(i+1,len(track)-1)]-track[max(0,i-1)])
            other=unit(np.cross(tangent,guide));guide=unit(np.cross(other,tangent))
            start=len(points);size=segments if r>0 else 1
            base=rgb(col if isinstance(col,str) else col[i])
            for j in range(size):
                a=2*pi*j/segments
                rad=guide*cos(a)+other*sin(a)*flat
                points.append(p+rad*r)
                colors.append(base*(.78+.22*max(-1.,rad[1])) if not glow else base)
                joints.append([b,0,0,0])
            if last is not None:
                k,n=last
                for j in range(segments):
                    lo,hi=k+j%n,k+(j+1)%n
                    x,y=start+j%size,start+(j+1)%size
                    if lo!=hi:indices[int(glow)].extend((lo,hi,x))
                    if x!=y:indices[int(glow)].extend((hi,y,x))
            last=start,size

    def bulb(b,p,w,h,l,col,seg=14,glow=False):
        a=np.linspace(-pi/2,pi/2,9)
        sweep(b,[p+v(0,0,l*sin(t)) for t in a],[0]+[w*cos(t) for t in a[1:-1]]+[0],col,seg,h/w,glow)
    return sweep,bulb

def yaz(name_glb,code,bones,points,colors,joints,indices,pose,fur=False,malzemeler=None,doku=None):
    # Tek deri, rijit kitin parçaları. İki çizim grubu aynı kemikleri kullanır.
    buf=bytearray()
    doc=dict(asset=dict(version='2.0',generator='Korant V51 / '+code),scene=0,
             scenes=[dict(nodes=[0,1])],nodes=[dict(name=name_glb,mesh=0,skin=0),dict(name='Iskelet',children=list(range(2,len(bones)+2)))],
             bufferViews=[],accessors=[],animations=[])
    doc['nodes'].extend(dict(name=n) for n in bones)
    def data(values,kind='VEC3',ctype=5126,bounds=False):
        ar=np.array(values,dtype={5126:'<f4',5123:'<u2',5121:'u1'}[ctype])
        assert np.isfinite(ar).all()
        view=dict(buffer=0,byteOffset=len(buf),byteLength=ar.nbytes)
        acc=dict(bufferView=len(doc['bufferViews']),componentType=ctype,count=len(ar),type=kind)
        if bounds:
            acc.update(min=np.atleast_1d(ar.min(axis=0)).tolist(),max=np.atleast_1d(ar.max(axis=0)).tolist())
        buf.extend(ar.tobytes());buf.extend(bytes(-len(buf)%4))
        doc['bufferViews'].append(view);doc['accessors'].append(acc)
        return len(doc['accessors'])-1
    assert len(points)<65536
    pos=np.array(points)
    normal=np.zeros_like(pos)
    for group in indices:
        tri=np.reshape(group,(-1,3))
        p,q,r=pos[tri].transpose(1,0,2)
        n=np.cross(q-p,r-p)
        assert np.linalg.norm(n,axis=1).min()>1e-10
        for ix in tri.T:np.add.at(normal,ix,n)
    normal/=np.linalg.norm(normal,axis=1,keepdims=True)
    if malzemeler:
        # Temas gölgesi. Her köşenin üst yarımküresindeki yakın yüzeyleri
        # örnekle. Bakış açısından bağımsızdır, ek mobil çizim gerektirmez.
        from scipy.spatial import cKDTree
        yakin=cKDTree(pos)
        colors=np.asarray(colors)
        for k in range(0,len(pos),640):
            x=pos[k:k+640]
            dist,ix=yakin.query(x,k=96,distance_upper_bound=.145)
            ix=np.minimum(len(pos)-1,ix)
            cosinus=np.einsum('ijk,ik->ij',pos[ix]-x[:,None,:],normal[k:k+640])/np.maximum(dist,.00002)
            kesir=np.maximum(cosinus-.068,0)*np.maximum(0,1-dist/.145)
            golge=np.maximum(.29,np.exp(-np.sum(kesir,axis=1)*.086))
            colors[k:k+640]*=golge[:,None]
    attr=dict(POSITION=data(pos,bounds=True),NORMAL=data(normal),COLOR_0=data(colors),
              JOINTS_0=data(joints,'VEC4',5121),WEIGHTS_0=data([[1,0,0,0]]*len(pos),'VEC4'))
    if doku:
        from kabuk import kapla
        kapla(doku,pos,doc,attr,data,buf,malzemeler)
    prims=[dict(attributes=attr,indices=data(g,'SCALAR',5123),material=i) for i,g in enumerate(indices)]
    for idx in attr.values():doc['bufferViews'][doc['accessors'][idx]['bufferView']]['target']=34962
    for prim in prims:doc['bufferViews'][doc['accessors'][prim['indices']]['bufferView']]['target']=34963
    doc['meshes']=[dict(name=name_glb+'_Govde' if malzemeler else name_glb+'_Kabuk',primitives=prims)]
    doc['materials']=malzemeler or [dict(name='Kitin',pbrMetallicRoughness=dict(metallicFactor=.06 if fur else .30,roughnessFactor=.78 if fur else .38)),
                      dict(name='Kristal',emissiveFactor=[.5,.16,.018] if fur else [.33,.015,.105],pbrMetallicRoughness=dict(metallicFactor=.12,roughnessFactor=.24))]
    doc['skins']=[dict(joints=list(range(2,len(bones)+2)),skeleton=1,
                       inverseBindMatrices=data([np.eye(4).reshape(-1)]*len(bones),'MAT4'))]
    for name,duration in [('Bekleme',2.2),('Hazirlik',.63),('Giris',.52),('Saldiri1',.75),('Saldiri2',.86),
                          ('Buyu',1.06),('Vurulma',.48),('Olum',.98),('Dirilme',1.),('Zafer',1.3)]:
        steps=max(18,round(30*duration))
        ts=np.linspace(0,1,steps+1)
        if name.startswith('Saldiri'):
            at=.55 if name=='Saldiri2' else .45
            ts[np.argmin(abs(ts-at))]=at
        samples=[pose(name,t) for t in ts]
        time=data(ts*duration,'SCALAR',bounds=True)
        anim=dict(name='Korant_'+name,samplers=[],channels=[])
        for b in range(len(bones)):
            for i,key in enumerate(['translation','rotation']):
                vals=[s[b][i] for s in samples]
                anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=b+2,path=key)))
                anim['samplers'].append(dict(input=time,output=data(vals,'VEC4' if i else 'VEC3')))
        doc['animations'].append(anim)
    doc['buffers']=[dict(byteLength=len(buf))]
    src=json.dumps(doc,separators=(',',':')).encode()
    src+=b' '*(-len(src)%4)
    glb=struct.pack('<4sIII4s',b'glTF',2,len(src)+len(buf)+28,len(src),b'JSON')+src+struct.pack('<I4s',len(buf),b'BIN\0')+buf
    out=Path(__file__).resolve().parents[2]/'KorantKesit/Assets/StreamingAssets/modeller'/(name_glb+'.glb')
    out.write_bytes(glb)
    print(name_glb,len(points),'vertices',sum(map(len,indices))//3,'triangles',len(bones),'bones',len(glb),'bytes')
