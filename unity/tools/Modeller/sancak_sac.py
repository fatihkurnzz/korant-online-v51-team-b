"""Elentha'nın miğferden bağımsız, baş eklemine bağlı saç geometrisi."""
from math import sin, cos, pi, asin
import numpy as np


def ekle(g, kaynak, oku, yaz, kadin):
    skin=kaynak['skins'][0]
    bas=next(i for i,n in enumerate(skin['joints'])
             if g['nodes'][n]['name'].split(':')[-1]=='Head')
    mat=np.linalg.inv(np.array(oku(kaynak,skin['inverseBindMatrices'])[bas]).reshape(4,4).T)
    v,t,renk=[],[],[]
    def nokta(p,boya):
        v.append(p)
        renk.append(boya)
    def serit(i,n):
        for j in range(n):
            a=i+j
            b=i+(j+1)%n
            t.extend([(a-n,b-n,a),(b-n,b,a)])

    # Önden enseye değişen saç çizgisi, şakak ve kulak oyuntusu.
    # Dış kabuğun olukları saçın tarama yönünü sürdürür.
    n=144
    m=21
    ton=np.array((.031,.017,.013) if kadin else (.106,.049,.022))
    for i in range(m):
        u=i/m
        for j in range(n):
            a=j*2*pi/n
            on=cos(a)
            yan=sin(a)
            alt=np.interp(on,[-1,-.52,-.14,.15,.36,.63,.85,1],
                         [-.007,.017,.076,.078,.061,.099,.129,.119])
            alt+=.0025*sin(9*a)+.001*sin(22*a)
            y0,z0,rx,ry,rz=(.071,.025,.081,.119,.111) if kadin else (.081,.012,.080,.120,.108)
            b=asin((alt-y0)/ry)
            b+=u*(pi/2-b)
            kivrim=.36*u*sin(a) if kadin else -.63*u+.09*sin(u*pi)
            aci=a+kivrim
            desen=.5+.5*cos(32*a+.52*sin(7*a)+.43*sin(3*a+2*u))
            tarak=.5+.5*cos(11*a+1.7*sin(3*a)+1.25*u)
            kabari=(.0005+.0034*desen)*(.35+.65*sin(u*pi))
            if not kadin:
                kabari+=(.006+.006*tarak)*max(0.,-cos(aci))**.65*sin(u*pi)
                kabari+=.0065*tarak*max(0.,on)*sin(u*pi)
            r=cos(b)
            x=(rx+kabari)*r*sin(aci)
            y=y0+(ry+kabari)*sin(b)
            z=z0+(rz+kabari)*r*cos(aci)
            if kadin:
                z-=.023*u*u
            else:
                # Önden yukarı, yana ve arkaya taranmış kısa saç.
                y+=.014*max(on,0)*sin(pi*u)
                x-=.009*u*u
                # Ense üstünde eski saç dokusunun dış kabuğu delmesini önle.
                x*=1.+.073*max(0.,-cos(aci))+.042*u
                y+=.004*tarak*sin(pi*u)
            if i==0:
                x*=.84
                z=z0+(z-z0)*.85
            nokta((x,y,z),ton*(.31+.65*desen+.22*tarak+.11*cos(5*a))*(.64+.36*u))
        if i:serit(len(v)-n,n)
    top=len(v)
    nokta((0,.19,.002) if kadin else (-.009,.201,.012),ton)
    for j in range(n):
        t.append((top-n+j,top-n+(j+1)%n,top))

    def fitil(p,r,c,k=8):
        p=np.array(p)
        en=np.array([1.,0,0])
        ilk=len(v)
        for i,o in enumerate(p):
            yon=p[min(i+1,len(p)-1)]-p[max(i-1,0)]
            yon/=np.linalg.norm(yon)
            en-=yon*np.dot(en,yon)
            en/=np.linalg.norm(en)
            derin=np.cross(yon,en)
            for j in range(k):
                a=2*pi*j/k
                nokta(o+r[i]*(cos(a)*en+sin(a)*derin),c*(.84+.12*cos(a*3)))
            if i:serit(len(v)-k,k)
        son=len(v)-k
        for j in range(1,k-1):
            t.extend([(ilk,ilk+j+1,ilk+j),(son,son+j,son+j+1)])

    if kadin:
        # Üç tutam örgüde sırayla üstten ve alttan geçer. Ense ve
        # kürek kemiği arasında, olası sadak tarafını boş bırak.
        def hat(u):
            return np.array([.041*u,.16+.025*sin(min(u*5,1)*pi)-.351*u**1.36,
                             -.054-.091*(1-(1-u)**5)-.031*u])
        for i in range(3):
            p,r=[],[]
            for u in np.linspace(0,1,61):
                a=2*pi*i/3+9*pi*u
                q=.015*(1-.55*u)
                p.append(hat(u)+q*np.array([sin(a),.46*cos(2*a)*(1-u),cos(2*a)]))
                r.append(.0175*(1-.52*u))
            fitil(p,r,ton*(.79+i*.27))
        fitil([hat(u) for u in [.004,.028,.054,.081,.116]],
              [.022,.034,.036,.032,.026],ton)
        fitil([hat(u) for u in [.082,.089,.111,.117]],
              [.029,.035,.035,.029],np.array([.52,.254,.071]),14)
        fitil([hat(u) for u in [.947,.952,.978,.984]],
              [.014,.019,.019,.014],np.array([.52,.254,.071]),12)
        fitil([hat(1)+[0,-y,0] for y in [0,.016,.042]],[.009,.015,.001],ton)
    p=np.array(v)@mat[:3,:3].T+mat[:3,3]
    f=np.array(t)
    a,b,c=p[f].transpose(1,0,2)
    normals=np.cross(b-a,c-a)
    if not np.all(np.linalg.norm(normals,axis=1)>1e-12):
        raise ValueError('Sıfır alanlı saç yüzeyi')
    norm=np.zeros_like(p)
    for i in range(3):np.add.at(norm,f[:,i],normals)
    norm/=np.linalg.norm(norm,axis=1)[:,None]
    if not np.isfinite(norm).all():raise ValueError('Saç normali bozuk')
    attrs={}
    for key,rows in [('POSITION',p.tolist()),('NORMAL',norm.tolist()),('COLOR_0',renk),
                     ('JOINTS_0',[(bas,0,0,0)]*len(p)),('WEIGHTS_0',[(1.,0.,0.,0.)]*len(p))]:
        idx=yaz(rows,'VEC'+str(len(rows[0])),'H' if key=='JOINTS_0' else 'f',key=='POSITION')
        g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34962
        attrs[key]=idx
    idx=yaz([(i,) for tri in t for i in tri],'SCALAR','H')
    g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
    ad='Sancak_Orgu' if kadin else 'Sancak_KisaSac'
    mal=len(g['materials'])
    g['materials'].append(dict(name=ad,pbrMetallicRoughness=dict(metallicFactor=0.,roughnessFactor=.59)))
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(name=ad,mesh=len(g['meshes']),skin=0))
    g['meshes'].append(dict(name=ad,primitives=[dict(attributes=attrs,indices=idx,material=mal)]))
