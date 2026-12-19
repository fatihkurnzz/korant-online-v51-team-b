"""Elentha'nın miğferden bağımsız, baş eklemine bağlı saç geometrisi."""
from math import sin, cos, pi, asin
import numpy as np


def ekle(g, kaynak, oku, yaz, kadin):
    skin=kaynak['skins'][0]
    bas=next(i for i,n in enumerate(skin['joints'])
             if g['nodes'][n]['name'].split(':')[-1]=='Head')
    mat=np.linalg.inv(np.array(oku(kaynak,skin['inverseBindMatrices'])[bas]).reshape(4,4).T)
    v,t,renk,merkezler=[],[],[],[]
    def nokta(p,boya,merkez=None):
        merkezler.append(p if merkez is None else merkez)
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
                nokta(o+r[i]*(cos(a)*en+sin(a)*derin),c*(.84+.12*cos(a*3)),o)
            if i:serit(len(v)-k,k)
        son=len(v)-k
        for j in range(1,k-1):
            t.extend([(ilk,ilk+j+1,ilk+j),(son,son+j,son+j+1)])

    def kaydet(ad):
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
        # Baş döndüğünde ense altındaki uçlar omuz üstünden geçmesin.
        # Saç kökü başta, sırta düşen bölüm gövdeye yumuşakça bağlanır.
        eklemler=[(bas,0,0,0)]*len(p)
        agirliklar=[(1.,0.,0.,0.)]*len(p)
        if ad in ('Sancak_Orgu_3','Sancak_Orgu_4','Sancak_Orgu_5'):
            sirt=next(i for i,n in enumerate(skin['joints'])
                      if g['nodes'][n]['name'].split(':')[-1]=='Spine2')
            # Aynı kesitteki tüm köşeleri birlikte taşı. Tam omurga
            # kilidi baş çevrilirken örgüyü ortasından kırar.
            u=np.clip((.155-np.array(merkezler)[:,1])/.32,0.,1.)
            agirliklar=[(1.-w,w,0.,0.) for w in .32*u*u*(3.-2.*u)]
            eklemler=[(bas,sirt,0,0)]*len(p)
        attrs={}
        for key,rows in [('POSITION',p.tolist()),('NORMAL',norm.tolist()),('COLOR_0',renk),
                         ('JOINTS_0',eklemler),('WEIGHTS_0',agirliklar)]:
            idx=yaz(rows,'VEC'+str(len(rows[0])),'H' if key=='JOINTS_0' else 'f',key=='POSITION')
            g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34962
            attrs[key]=idx
        idx=yaz([(i,) for tri in t for i in tri],'SCALAR','H')
        g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
        mal=len(g['materials'])
        g['materials'].append(dict(name=ad,pbrMetallicRoughness=dict(metallicFactor=0.,roughnessFactor=.59)))
        g['scenes'][0]['nodes'].append(len(g['nodes']))
        g['nodes'].append(dict(name=ad,mesh=len(g['meshes']),skin=0))
        g['meshes'].append(dict(name=ad,primitives=[dict(attributes=attrs,indices=idx,material=mal)]))

        v.clear()
        merkezler.clear()
        t.clear()
        renk.clear()

    kaydet('Sancak_Orgu' if kadin else 'Sancak_KisaSac')
    if not kadin:
        return

    # Başın hacmi tek kalır. Yalnız seçili tutamı etkinleştir.
    # İskeletteki baş eklemini, zırhı veya kaydın saç kimliğini değiştirme.
    altin=np.array([.52,.254,.071])
    def tutam(kontrol,kalin,renk,adet=18):
        a,b,c,d=np.array(kontrol)
        u=np.linspace(0,1,adet)
        hat=[(1-i)**3*a+3*i*(1-i)**2*b+3*i*i*(1-i)*c+i**3*d for i in u]
        fitil(hat,[kalin*(1-.94*i**3) for i in u],renk)

    for secim in (3,4,5,6,8,9):
        if secim==5 or secim==3:
            # Üç tutam örgüde sırayla üstten ve alttan geçer. Ense ve
            # kürek kemiği arasında, olası sadak tarafını boş bırak.
            def hat(u):
                return np.array([.017*u,.16+.025*sin(min(u*5,1)*pi)-(.303 if secim==3 else .266)*u**1.36,
                                 -.054-.091*(1-(1-u)**5)-.100*u])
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
        if secim==3:
            # Uzun seçenekte ortadaki ana örgüye iki yandan toplanan
            # ince tutamlar eşlik eder. Omuzların üstünü açık bırak.
            for yan in [-1,1]:
                for a in range(3):
                    tutam([(yan*.048,.131,.068),(yan*.097,.174-a*.013,.031),
                           (yan*.071,.137-a*.013,-.086),(yan*.008,.169,-.101)],
                          .0074,ton*(1.1+.27*a))
        if secim==4:
            # Saç demetinin merkezi dolu, uçları aynı eğriye yaklaşır.
            for i in range(12):
                u=np.linspace(0,1,22)
                a=i*pi/6
                def merkez(t):
                    aci=a+.74*t
                    genis=(.013+.021*sin(pi*t))*(1-.74*t**3)
                    return (.036*sin(4*t)*t+genis*sin(aci),
                            .142+.064*sin(min(1,t*2.4)*pi)-(.263+.016*cos(a*3))*t**1.7,
                            -.048-.142*(1-(1-t)**4)-.055*t*t+genis*cos(aci))
                fitil([merkez(t) for t in u],
                      [(.012+.007*sin(pi*t))*(1-.72*t**4) for t in u],ton*(.7+.36*cos(4*a)))
            fitil([(0,.17,-.078),(0,.182,-.09),(0,.188,-.103)],
                  [.031,.036,.032],altin,14)
        if secim==6:
            for i in range(4):
                a=i*pi/2
                u=np.linspace(0,1,41)
                fitil([(.038*cos(a+7.85*i),.15+.042*i,-.066+.038*sin(a+7.85*i)) for i in u],
                      [.017-.005*i for i in u],ton*(.68+.21*i))
            fitil([(0,.148,-.07),(0,.179,-.078),(0,.205,-.078),(0,.218,-.078)],
                  [.033,.043,.035,.003],ton)
        if secim==8:
            for yan in (-1,1):
                for i in range(3):
                    u=np.linspace(0,1,49)
                    faz=i*2*pi/3
                    fitil([(yan*(.047-.015*t)+.011*sin(faz+8*pi*t),.147-.216*t**1.45,
                            -.017-.172*(1-(1-t)**4)-.024*t+.008*cos(2*faz+16*pi*t)) for t in u],
                          [.013*(1-.58*t) for t in u],ton*(.69+.31*i))
                fitil([(yan*.034,y,-.211) for y in [-.041,-.047,-.059,-.064]],
                      [.013,.018,.018,.012],altin,12)
        if secim==9:
            for i in range(11):
                x=(i-5)*.011
                r=abs(i-5)/5
                z=.027*cos(i*2.7)
                tutam([(x,.127,.072),(x-.032,.207-.032*r,.067+z*.3),
                       (x+.025,.206-.016*r+z*.5,.029+z),
                       (x*.33+.023,.206-.024*r+z,-.047+.022*r)],.013,ton*(1.3+.29*sin(i*4)))
        kaydet('Sancak_Orgu_'+str(secim))
