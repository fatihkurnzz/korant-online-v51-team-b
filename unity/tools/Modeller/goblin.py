"""Yedi goblin akrabasının ortak iskelette ayrı baş biçimleri."""
import numpy as np

def ayir(a,uc,bind,bas):
    # Kaynak isimleri ters. Gobiln_eyes içinde gövde, yüz ve tüm aksesuarlar var.
    p=np.asarray(a['POSITION'])
    t=np.asarray(uc).reshape(-1,3)
    b=np.asarray(bind[bas]).reshape(4,4).T
    v=(p@b[:3,:3].T+b[:3,3])*1000.
    # UV ve normal dikişlerinde aynı noktaları tek bileşende izle.
    _,g=np.unique(p.round(5),axis=0,return_inverse=True)
    g=g.ravel()
    c=np.arange(g.max()+1)
    def bul(i):
        while c[i]!=i:i=c[i]
        return i
    for i,j,k in g[t]:
        c[bul(i)]=bul(j)
        c[bul(k)]=bul(j)
    baslar=np.array([bul(i)==bul(g[39]) for i in g])
    if baslar.sum()!=1262:raise ValueError('Goblin yüz ve boyun ağı değişti')
    # Topuz ve bağı baştan ayrı iki bağlı parça. Etiketleri ve adetleri
    # değişirse sessizce başka bir parçayı gizleme.
    sac=np.array([bul(i) in (bul(g[0]),bul(g[1301])) for i in g])
    assert sac.sum()==98 and v[sac,1].min()>250
    yuz=baslar[t].all(1)&(v[t,1].mean(1)>-175)
    govde=~yuz & ~sac[t].all(1)
    def bol(ad,sec):
        k,ix=np.unique(t[sec],return_inverse=True)
        return ad,k,ix.reshape(-1,1).tolist(),None
    alan=[bol('ic',govde),bol('yuz',yuz)]
    ortak=np.intersect1d(alan[0][1],alan[1][1])
    sabit=np.isin(g,g[ortak])
    # Aynı göz yuvaları ile kafatasını korurken çene, burun ve kulakları
    # başın yerel milimetreleriyle biçimlendir. Gözler ayrı ağda.
    def gec(a,b,x):
        k=np.clip((x-a)/(b-a),0,1)
        return k*k*(3.-2.*k)
    k=alan[1][1]
    x,y,z=v[k].T
    yan=np.abs(x)
    bag=gec(-175,-75,y)*~sabit[k]
    burun=gec(201,267,z)*gec(80,20,y)*gec(-65,-12,y)*gec(87,21,yan)
    cene=gec(42,-67,y)*gec(17,177,z)*gec(197,105,yan)
    kulak=gec(157,261,yan)*gec(-48,53,y)
    elmacik=gec(58,132,yan)*gec(209,155,yan)*gec(95,30,y)*gec(-150,-56,y)
    def yap(en,uzun,alt,kas,uc):
        d=np.column_stack((x*(en*cene+kas*elmacik+.15*uc*kulak),
                          alt*cene+uc*kulak*61+uzun*.07*burun,
                          uzun*burun+en*124*cene+kas*33*elmacik-uc*kulak*24))
        d*=bag[:,None]
        return (d@np.linalg.inv(b[:3,:3]).T/1000).tolist()
    sekil={
        'goblin':yap(-.07,9,2,-.025,.30),
        'goblin_bouncer':yap(.29,-35,-11,.18,-.52),
        'goblin_juggler':yap(-.15,36,-13,-.10,.86),
        'goblin_necromancer':yap(-.19,-14,-23,-.17,.05),
        'bugbear':yap(.28,-29,-13,.19,-.56),
        'hobgoblin':yap(.21,-15,-13,.11,.12),
        'kobold':yap(.12,72,-4,-.12,-.31)}
    tri=np.asarray(alan[1][2]).reshape(-1,3)
    def normal(yer):
        a,b,c=yer[tri].transpose(1,0,2)
        n=np.cross(b-a,c-a)
        return n/np.linalg.norm(n,axis=1)[:,None]
    # Bağlantı dikişinin iki tarafı bitişik kalmalı. Yüz üçgeninin
    # normalindeki 60 derece üzeri bir sapma yeniden ölçüm gerektirir.
    once=normal(p[k])
    for ad,o in sekil.items():
        son=normal(p[k]+o)
        if not np.all(np.sum(once*son,axis=1)>.50) or np.any(np.asarray(o)[sabit[k]]):
            raise ValueError('Goblin biçimi veya boyun dikişi bozuldu: '+ad)
    return alan,sekil
