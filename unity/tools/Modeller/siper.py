"""Kitin ve Ayaz. Simgeye göre katlı gövde, omurga, kuşaklar ve gerçek avuç merkezi."""
import numpy as np

def siper(ad,renk):
    v=[];t=[];k=[]
    buz=ad=='dread_shield'
    arka='453027';demir='48505e' if buz else '50463d'
    kenar='afc9db' if buz else 'b99c70'
    ana='34445d' if buz else '384b41'
    kabuk='62798e' if buz else '647262'
    golge='222432' if buz else '282c29'
    tas='92faff' if buz else '3dcea0'
    def ekle(p,c):
        v.extend(p)
        k.extend([c]*len(p))
    def kopru(a,b,n):
        for i in range(n):
            j=(i+1)%n
            t.extend([(a+i,a+j,b+j),(b+j,b+i,a+i)])
    # Kenar boyunca çift dönmeden ilerleyen kalkan ve kabartma katmanları.
    def plak(cizgi,merkez,yuzey):
        n=len(cizgi);ilk=len(v)
        for j,(r,h,c) in enumerate(yuzey):
            a=len(v)
            ekle([(merkez[0]*(1-r)+r*x,merkez[1]*(1-r)+r*y,h) for x,y in cizgi],c)
            if j:kopru(a-n,a,n)
        for m,s in [(ilk,-1),(a,1)]:
            o=len(v);ekle([(*merkez,v[m][2])],k[m])
            for i in range(n):t.append((o,m+i,m+(i+s)%n))
    def simetri(yari):
        return yari[::-1]+[(-x,y) for x,y in yari if x]
    yan=[(0,394),(68,342),(172,302),(244,287),(209,218),(212,74),(183,-154),(141,-262),(0,-422)]
    if not buz:
        yan=[(0,373),(77,334),(188,282),(243,255),(225,129),(190,110),(158,-258),(0,-396)]
    plak(simetri(yan),(0,0),[(.95,100,arka),(1,109,demir),(1,131,kenar),(.965,140,demir),
                             (.927,153,kenar),(.85,147,golge),(.81,148,ana),(.72,158,kabuk),(.12,170,ana)])
    # Facetli nervür. İki uç ve çevre kapalı, aynı düzlemde ikinci yüz yok.
    def parmak(yol,renkler,n=8):
        ilk=len(v)
        p=np.array([p[:3] for p in yol],float)
        for j,(o,d) in enumerate(zip(p,np.gradient(p,axis=0))):
            d/=np.linalg.norm(d)
            e=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0])
            e/=np.linalg.norm(e)
            f=np.cross(d,e)
            a=np.arange(n)*2*np.pi/n
            l=len(v)
            ekle(o+yol[j][3]*(np.cos(a)[:,None]*e+np.sin(a)[:,None]*f),renkler[j])
            if j:kopru(l-n,l,n)
        for i in range(1,n-1):t.extend([(ilk,ilk+i+1,ilk+i),(l,l+i,l+i+1)])
    for s in (-1,1):
        parmak([(-142,s*86,99,9),(0,s*86,98,12),(142,s*86,99,9)],[demir,kenar,demir])
        parmak([(0,s*86,0,15),(0,s*86,42,11),(0,s*86,107,20)],[demir,demir,kenar])
        for x,y in yan[1:-1]:
            parmak([(x*.9*s,y*.9,145,9),(x*.9*s,y*.9,158,9),(x*.9*s,y*.9,164,3)],[demir,kenar,kenar])
    parmak([(0,-96,0,13),(0,-72,0,18),(0,72,0,18),(0,96,0,13)],[demir,arka,arka,demir],12)
    for i,(y,w) in enumerate([(-152,119),(-44,136),(62,154),(165,185)]):
        d=158+8*i
        bord=simetri([(0,y+61),(w*.6,y+104),(w,y+91),(w*.73,y+7),(0,y-124)])
        plak(bord,(0,y),[(.94,d-16,golge),(1,d,demir),(.95,d+7,kenar),(.90,d+10,ana),(.53,d+25,kabuk),(.13,d+32,ana)])
        for s in [-1,1]:
            parmak([(s*w*.95,y+88,d+4,2),(s*w*.57,y+41,d+21,11),(0,y-32,d+33,8)],[kenar,demir,kenar])
    plak(simetri([(0,340),(27,247),(33,81),(26,-180),(0,-331)]),(0,0),
         [(.94,155,golge),(1,200,demir),(.79,219,kenar),(.37,228,demir)])
    boy=154 if buz else 78
    plak(simetri([(0,43+boy),(boy*.41,43),(0,43-boy)]),(0,43),
         [(.95,210,demir),(1,230,kenar),(.84,234,golge),(.74,239,tas),(.30,262,'cafffa' if buz else 'b7e4aa')])
    p=np.array(v)*.001;tri=np.array(t)
    a,b,c=p[tri].transpose(1,0,2)
    assert np.linalg.norm(np.cross(b-a,c-a),axis=1).min()>1e-10
    kenarlar=np.sort(np.stack((tri,np.roll(tri,1,axis=1)),axis=-1).reshape(-1,2))
    assert np.all(np.unique(kenarlar,axis=0,return_counts=True)[1]==2)
    return p,tri,np.array([renk(c) for c in k])
