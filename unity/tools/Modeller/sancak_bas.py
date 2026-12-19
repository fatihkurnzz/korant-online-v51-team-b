"""Elentha'da başlığı açarken özgün sakallı yüzün açık kenarını tamamla."""
from math import sin,cos,pi
import numpy as np
from .muhafiz import _bas_parcasi


def acik_bas(g,kaynak,oku,yaz,kaynaklar):
    _yaka(g,kaynak,oku,yaz,kaynaklar)
    no=next(i for i,m in enumerate(kaynak['meshes']) if m['name']=='Head_Hands')
    skin_no=kaynaklar[no]["skin"]
    skin=kaynak['skins'][skin_no]
    bas=next(i for i,n in enumerate(skin['joints']) if g['nodes'][n]['name'].split(':')[-1]=='Head')
    yer=np.array(oku(kaynak,skin['inverseBindMatrices'])[bas]).reshape(4,4).T
    don=np.linalg.inv(yer)
    ana=kaynak['meshes'][no]['primitives'][0]
    p=np.array(oku(kaynak,ana['attributes']['POSITION']))
    p=p@yer[:3,:3].T+yer[:3,3]
    t=np.asarray(oku(kaynak,ana['indices']),int).reshape(-1,3)
    # UV dikişlerini birleştir, yalnız yüzün ana dış sınırını bul.
    _,ilk,k=np.unique(p.round(5),axis=0,return_index=True,return_inverse=True)
    e=k.ravel()[t]
    es=np.sort(np.stack((e.ravel(),np.roll(e,1,axis=1).ravel()),axis=1),axis=1)
    kenar,sayi=np.unique(es,axis=0,return_counts=True)
    bag={}
    for a,b in kenar[sayi==1]:
        if abs(p[ilk[a],0])<.16:
            bag.setdefault(a,[]).append(b)
            bag.setdefault(b,[]).append(a)
    ust=max(bag,key=lambda i:p[ilk[i],1])
    yol=[ust,max(bag[ust],key=lambda i:p[ilk[i],0])]
    while len(yol)<44:
        sec,=[i for i in bag[yol[-1]] if i!=yol[-2]]
        yol.append(sec)
    assert ust in bag[yol[-1]] and len(set(yol))==44
    hat=p[ilk[yol]]
    assert hat[0,1]>.09 and hat[:,2].max()<.12
    v,t,renk=[],[],[]
    def kaydet(ad):
        pt=np.array(v)@don[:3,:3].T+don[:3,3]
        _bas_parcasi(g,yaz,bas,pt.tolist(),renk,t,ad,ad)
        g['nodes'][-1]['skin']=skin_no
        v.clear();renk.clear();t.clear()
    def halka(m):
        ilk=len(v)-m
        for j in range(m):
            a=ilk+j
            b=ilk+(j+1)%m
            t.extend(((a-m,b-m,a),(b-m,b,a)))
    def tutam(yol,r,c,m=8):
        ilk=len(v)
        pt=np.array(yol)
        en=np.array([1.,0,0])
        for i,o in enumerate(pt):
            d=pt[min(i+1,len(pt)-1)]-pt[max(i-1,0)]
            d/=np.linalg.norm(d)
            en-=d*np.dot(en,d)
            en/=np.linalg.norm(en)
            z=np.cross(d,en)
            for j in range(m):
                f=2*pi*j/m
                v.append(o+r[i]*(cos(f)*en+sin(f)*z))
                renk.append(c*(.88+.17*sin(3*f+i*.3)))
            if i:halka(m)
        son=len(v)-m
        for i in range(1,m-1):t.extend(((ilk,ilk+i+1,ilk+i),(son,son+i,son+i+1)))
    # Kafatası ve saç yüzün 44 köşesinden başlar. Çene altı enseye döner.
    m=len(hat)
    ton=np.array([.020,.012,.010])
    for i in range(17):
        u=i/17
        for j,p0 in enumerate(hat):
            a=2*pi*j/m
            f=a-.30*u
            r=cos(u*pi*.5)
            bombe=sin(pi*min(1.,u*2))
            tarak=.5+.5*cos(15*a+.76*sin(4*a)+.9*u)
            kabari=(.002+.006*tarak)*bombe
            x=(.086+kabari)*sin(f)*r
            y=.026+(.131+kabari)*cos(f)*r
            z=.023-.130*sin(u*pi*.5)
            k=min(1.,u*3)
            asagi=max(0.,-cos(a))
            p=(1.-k)*p0+k*np.array([x,y,z])
            p[1]-=.022*asagi*sin(pi*u)
            v.append(p)
            renk.append(ton*(.69+.62*tarak+.11*cos(3*a)))
        if i:halka(m)
    top=len(v)
    v.append((0,.026,-.107));renk.append(ton)
    for j in range(m):t.append((top-m+j,top-m+(j+1)%m,top))
    # Ayrım çizgisinden enseye doğru büyüyen kısa saç tutamları.
    for i in range(-7,8):
        s=i/8
        yol=[];rad=[]
        for u in np.linspace(0.,1.,17):
            f=-1.08+3.30*u
            r=1-s*s*.42
            yol.append((.077*s-.017*sin(pi*u)*r,.057+.103*r*cos(f),.007-.118*r*sin(f)))
            rad.append(.001+.016*sin(pi*u)**.49)
        tutam(yol,rad,ton*(.81+.22*cos(i*2.2)))
    kaydet('Sancak_TaraliSac')
    ten=np.array([.37,.17,.102])
    for s in (-1,1):
        tutam([(s*x,y,z) for x,y,z in [( .068,-.021,.035),(.078,-.009,.030),(.083,.013,.028),(.087,.032,.028),(.084,.041,.022)]],
              [.009,.014,.015,.011,.003],ten)
    tutam([(0,-.184,-.005),(0,-.122,.003),(0,-.061,.014),(0,-.015,.012)],
          [.086,.072,.066,.057],ten*.7,24)
    kaydet('Sancak_Ense')
    for s in (-1,1):
        for k in range(6):
            a=.4+k*.43
            h=.13+.015*sin(3*k)
            yol=[(s*(.088*sin(a)+.006*sin(7*u)),.082-u*(h+.077),.006-.104*cos(a)-.05*u*u) for u in np.linspace(0.,1.,12)]
            tutam(yol,[.003+.020*sin(pi*u)**.66 for u in np.linspace(0.,1.,12)],ton*(.58+.16*cos(k)))
    kaydet('Sancak_UzunSac')

def _yaka(g,kaynak,oku,yaz,kaynaklar):
    # Kapüşon kaldırılınca cübbenin çevresinde kalan 48 kenarı aynı
    # konum ve eklem ağırlıklarıyla devam ettir. Kumaşa çift yüz ekleme.
    from .zirh import bol
    no=next(i for i,m in enumerate(kaynak['meshes']) if m['name']=='Lower_Armor')
    skin_no=kaynaklar[no]['skin']
    skin=kaynak['skins'][skin_no]
    adlar=[g['nodes'][n]['name'].split(':')[-1] for n in skin['joints']]
    bas=adlar.index('Head')
    ibm=oku(kaynak,skin['inverseBindMatrices'])
    h=np.array(ibm[bas]).reshape(4,4).T
    don=np.linalg.inv(h)
    ana=kaynak['meshes'][no]['primitives'][0]
    a={k:oku(kaynak,v) for k,v in ana['attributes'].items()}
    a['WEIGHTS_0']=[tuple(x/sum(r) for x in r) for r in a['WEIGHTS_0']]
    p=np.array(a['POSITION'])
    _,k=np.unique(p.round(5),axis=0,return_inverse=True)
    e={}
    for ad,u,t,_ in bol('priest','Lower_Armor',skin,g['nodes'],a,oku(kaynak,ana['indices']),ibm):
        ix=u[np.array(t).reshape(-1,3)]
        e[ad]={(k.ravel()[i],k.ravel()[j]):int(i) for i,j in zip(ix.ravel(),np.roll(ix,-1,axis=1).ravel())}
    d={i:(j,e['chest'][j,i]) for i,j in e['ic'] if (j,i) in e['chest']}
    assert len(d)==48
    # d[i] içinde göğüs üçgeninin karşı yöndeki ilk köşesi j bulunur.
    yol=[]
    i=next(iter(d))
    for _ in range(len(d)):
        i,s=d[i]
        yol.append(s)
    assert len(set(yol))==48 and i==next(iter(d))
    alan=p[yol]@h[:3,:3].T+h[:3,3]
    on=np.argmin(np.abs(alan[:,0])+np.maximum(0,-alan[:,2]))
    yol=np.roll(yol,-on)
    m=len(yol)
    v=[];renk=[];t=[];ek=[];w=[]
    lacivert=np.array([.028,.022,.046])
    altin=np.array([.47,.235,.053])
    for i,(r,y,c) in enumerate([(0,0,lacivert*.46),(.176,-.050,lacivert*.51),
                              (.181,-.046,altin*.72),(.181,-.042,altin),(.174,-.032,lacivert),
                              (.164,-.009,lacivert*1.85),(.153,.011,lacivert*1.26),
                              (.134,.019,altin),(.131,.026,altin*1.38),(.126,.029,lacivert),
                              (.100,.034,lacivert*1.58),(.051,-.006,lacivert*.48),(.026,-.052,lacivert*.3)]):
        for j,s in enumerate(yol):
            f=2*pi*j/m
            x=r*sin(f)
            b=cos(f)
            z=-.024+.88*r*b
            yy=-.090-.071*b-.018*max(b,0)**8+y-.014*max(b,0)**4
            pt=don[:3,:3]@np.array([x,yy,z])+don[:3,3]
            v.append(p[s] if not i else pt)
            renk.append(c*(.91+.10*sin(3*f)))
            if not i:
                ek.append(a['JOINTS_0'][s]);w.append(a['WEIGHTS_0'][s])
            else:
                pay=.08+.38*min(1,i/10)
                ek.append((bas,adlar.index('Neck'),0,0))
                w.append((pay,1.-pay,0,0))
                a0=(i-1)*m+j
                b0=(i-1)*m+(j+1)%m
                t.extend(((a0,b0,a0+m),(b0,b0+m,a0+m)))
    _bas_parcasi(g,yaz,bas,v,renk,t,'Sancak_Yaka','Sancak_Isleme',(ek,w))
    g['nodes'][-1]['skin']=skin_no
