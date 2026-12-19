"""Ocak savaşçısının yüzü, saçları, malzemeleri ve hareketli sırt kumaşı."""
from math import sin, cos, pi, atan2, hypot
import copy
import numpy as np


def boya(g):
    # Yüz ve ellerin özgün doku ayrıntısını koru. Yaratıkla ortak doku değişmez.
    ten = copy.deepcopy(g['materials'][0])
    ten['name'] = 'Ocak_Zeytin'
    ten['pbrMetallicRoughness'].update(baseColorFactor=[.241, .568, .278, 1.], metallicFactor=.05, roughnessFactor=.72)
    ten['emissiveFactor'] = [.045, .083, .029]
    zirh=g['materials'][0]
    zirh['pbrMetallicRoughness'].update(baseColorFactor=[.39,.31,.29,1.],roughnessFactor=.58)
    zirh['emissiveFactor']=[.14,.10,.085]
    g['materials'].append(ten)
    return len(g['materials']) - 1


def dokuma(g, blok, sancak=False):
    """Pelerin UV alanında çözgü, atkı ve kor sırması. Tek malzeme ve çizim."""
    import struct
    import zlib
    w, h = 256, 512
    y, x = np.mgrid[0:h, 0:w]
    u, v = (x+.5)/w, (y+.5)/h
    a = np.abs(2*u-1)
    # Işığın yönünü sabitlemeden pile diplerini ve dikişleri koyulaştır.
    lif = np.sin(x*2.71 + np.sin(y*.042)) * np.cos(y*2.26)
    damar = .46*np.cos(21*u+9*v) + .42*np.sin(73*u-6*v) + .12*np.cos(189*u+v)
    asinti = (x*3419+y*6131+x*y*217) % 193 / 192
    parlaklik = .85+.07*lif+.08*damar+.052*asinti+.10*np.sin(5*pi*a-2*v)
    parlaklik *= 1-.40*np.clip((v-.7)/.3,0,1)**2
    # İki sıra tel, yanlarda düğümlü örgü, üst sırtta kor baklavası.
    baklava = a+.92*np.abs(2*v-.74)
    ic = a+.7*np.abs(2*v-.74)
    serit = (np.abs(a-.905)<.009)|(np.abs(a-.97)<.012)
    dugum = (np.abs(a-.86-.025*np.cos(v*109))<.008)&(v>.09)&(v<.92)
    alt = np.abs(v-.906+.015*np.cos(12*pi*u))<.005
    arma = (np.abs(baklava-.234)<.012)|(np.abs(baklava-.292)<.006)
    kanat = (a>.21)&(a<.7)&(np.abs(v-.42+.29*(a-.21)-.016*np.cos(a*16))<.008)
    metal = serit|dugum|alt|arma|kanat
    boya = np.array([141.,26.,36.]) * parlaklik[:,:,None]
    boya[ic<.115]=np.array([209.,59.,15.])*(1-ic[ic<.115,None]*3)
    boya[metal]=np.array([224.,151.,78.])*(.68+.2*lif[metal,None]+.21*asinti[metal,None])
    if sancak:
        # Güneşli mavi sancak. UV en boy oranı 1:2.
        r = np.hypot(a, 3.64*(v-.403))
        aci = np.arctan2(3.64*(v-.403), 2*u-1)
        kol = np.cos(12*aci)*.5+.5
        isin = (.14+.39*kol**4)*(.79+.21*np.cos(4*aci)**2)
        altin = (r<isin) | (np.abs(r-.178)<.012) | (np.abs(r-.208)<.004)
        altin |= serit|dugum|alt | (np.abs(v-.938)<.009)
        altin |= (np.abs(.039*np.cos(10*pi*u)+v-.831)<.006)&(a<.86)
        boya = np.array([24.,64.,144.])*parlaklik[:,:,None]
        boya[altin]=np.array([253.,195.,92.])*(.71+.11*lif[altin,None]+.19*asinti[altin,None])
        boya[r<.094]=np.array([255.,232.,182.])
    piksel = np.clip(np.rint(boya),0,255).astype('uint8')
    def kesim(k,b):
        return struct.pack('>I',len(b))+k+b+struct.pack('>I',zlib.crc32(k+b))
    ham = b''.join(b'\x00'+satir.tobytes() for satir in piksel)
    veri = b'\x89PNG\r\n\x1a\n'+kesim(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))
    veri += kesim(b'IDAT',zlib.compress(ham,9))+kesim(b'IEND',b'')
    g['images'].append(dict(name='Sancak_Dokuma' if sancak else 'Kor_Dokuma',mimeType='image/png',bufferView=blok(veri)))
    g['textures'].append(dict(source=len(g['images'])-1))
    return dict(index=len(g['textures'])-1)


def pelerin(g, yaz, blok, sancak=False):
    kemikler = [g['nodes'][i]['name'].split(':')[-1] for i in g['skins'][0]['joints']]
    sirt, bel, kalca = [kemikler.index(k) for k in ('Spine2','Spine1','Hips')]
    # Yükseklik, yarı genişlik, arka yüz, kıvrım, bel ve kalça ağırlığı.
    # Kürek kemikleri üzerinde tek yüzey, kuyrukta daha geniş ve derin pile.
    hat = [
        (.895, .153, -.140, .004, 0, 0),
        (.851, .202, -.218, .007, 0, 0),
        (.822, .227, -.252, .010, 0, 0),
        (.783, .235, -.271, .012, 0, 0),
        (.746, .237, -.283, .014, 0, 0),
        (.683, .239, -.293, .015, 0, 0),
        (.602, .232, -.295, .016, .07, 0),
        (.505, .223, -.288, .018, .22, 0),
        (.401, .224, -.291, .019, .37, .06),
        (.315, .237, -.303, .020, .44, .21),
        (.208, .256, -.336, .023, .29, .51),
        (.096, .281, -.382, .026, .16, .79),
        (.018, .298, -.417, .031, .06, .94),
        (-.102, .314, -.455, .036, 0, 1),
        (-.245, .337, -.515, .042, 0, 1),
        (-.391, .359, -.565, .048, 0, 1),
        (-.470, .372, -.588, .051, 0, 1),
        (-.494, .376, -.598, .052, 0, 1),
        (-.538, .381, -.612, .054, 0, 1),
    ]
    aralik = 40
    positions, joints, agirlik, uv = [], [], [], []
    ucgenler = []
    for i,(y,w,z,pile,wb,wk) in enumerate(hat):
        for k in range(aralik+1):
            u = k*2/aralik - 1
            # Omuz hareketi için iki yanda boşluk bırak.
            w_omuz = w * (1 - .198*max(0.,min(1.,(y-.34)/.29)))
            x = .003 + w_omuz*u
            dalga = cos(5*pi*u + .45*sin(4*y)) + .26*cos(9*pi*u + y)
            uc = min(1., max(0., (-y-.10)/.34))
            asagi = y+uc*(.15*abs(u)**2+.020*cos(7*pi*u))
            if i == len(hat)-1:
                asagi += (.027 if k%7==1 else -.012 if k%5==0 else 0.)
            aciklik = max(0.,min(1.,(y-.36)/.22))
            sarkma = max(0.,min(1.,(-y+.03)/.22))
            arka = z+(.045-.046*aciklik)*u*u-pile*dalga
            if i: arka -= .025*aciklik + .079*sarkma
            if sancak:
                # Sancak muhafızının omzu daha alçak, beli daha ince.
                # Kaskın alt kenarında kısa tutulmuş iç dikiş.
                x *= .95
                asagi = .714 + (asagi-.895)*.948
                arka = .88*arka-.017
                if i==0:arka += .036
            positions.append((x,asagi,arka))
            joints.append((sirt,bel,kalca,0))
            agirlik.append((max(0.,1-wb-wk),wb,wk,0.))
            uv.append(((u+1)*.5,i/(len(hat)-1)))
            if k and i:
                m = len(positions)-1
                a,b,c,d = m-aralik-2,m-aralik-1,m,m-1
                ucgenler.extend(((a,b,c),(a,c,d)))
    noktalar = np.asarray(positions)
    ucgen = np.asarray(ucgenler)
    norm = np.zeros_like(noktalar)
    p,q,r = noktalar[ucgen].transpose(1,0,2)
    n = np.cross(q-p,r-p)
    if not (n[:,2] < -1e-7).all():
        raise ValueError('Pelerin yüzü ters döndü')
    for i in range(3):
        np.add.at(norm,ucgen[:,i],n)
    norm /= np.linalg.norm(norm,axis=1)[:,None]
    if not np.allclose(np.sum(agirlik,axis=1),1):
        raise ValueError('Sırt ağırlıkları')
    attrs = {}
    for ad,dizi in [('POSITION',positions),('NORMAL',norm.tolist()),('JOINTS_0',joints),('WEIGHTS_0',agirlik),('TEXCOORD_0',uv)]:
        a = yaz(dizi, 'VEC'+str(len(dizi[0])), 'H' if ad=='JOINTS_0' else 'f', ad=='POSITION')
        g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
        attrs[ad]=a
    kumas = dokuma(g,blok,sancak)
    mal = len(g['materials'])
    g['materials'].append(dict(name='Sancak_Sirma' if sancak else 'Kor_Sirma',doubleSided=True,
        emissiveTexture=kumas,emissiveFactor=[.083,.067,.047],
        pbrMetallicRoughness=dict(baseColorTexture=kumas,metallicFactor=.04,roughnessFactor=.84)))
    idx = yaz([(j,) for t in ucgenler for j in t],'SCALAR','H')
    g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
    # Dönüşte savrulma. Omuz dikişini sabit tut. Kalçanın altında
    # kenarları dışarı taşıyarak botlara adım payı bırak.
    fark=[]
    for j,(x,y,z) in enumerate(positions):
        u = (j%(aralik+1))*2/aralik-1
        ust = min(1.,max(0.,((.714 if sancak else .895)-y)/.135))
        etek = min(1.,max(0.,(.18-y)/.32))
        dalga = sin(u*2*pi+y*4)
        fark.append((etek*(.041+.023*dalga),etek*(.075+.014*dalga),
                    -ust*(.038+.082*max(0.,1.-((y-.57)/.34)**2))-etek*(.098+.046*u*u+.013*dalga)))
    kabar = yaz(fark,'VEC3',bounds=True)
    g['bufferViews'][g['accessors'][kabar]['bufferView']]['target']=34962
    parcalar = [dict(attributes=attrs,indices=idx,material=mal,targets=[dict(POSITION=kabar)])]
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    ad='Sancak_Pelerin' if sancak else 'Kor_Pelerin'
    g['nodes'].append(dict(name=ad,mesh=len(g['meshes']),skin=0))
    g['meshes'].append(dict(name=ad,primitives=parcalar,weights=[0.],extras=dict(targetNames=['Savrulma'])))


def tepe(dizi,ucgenler):
    """Kaynak saçın hacmini tek kapalı çevrimden kes. Şakak ve kaşı koru."""
    p=np.asarray(dizi['POSITION'])
    x,y,z=p.T
    t=np.asarray(ucgenler,int).reshape(-1,3)
    sil=((y-.30*z>1.115)&(np.abs(x)<.147))[t].any(1)
    _,g=np.unique(p.round(5),axis=0,return_inverse=True)
    g=g.ravel()
    kenar={}
    for a,b,c in t[sil]:
        for i,j in ((a,b),(b,c),(c,a)):
            u,v=g[i],g[j]
            if (v,u) in kenar:del kenar[v,u]
            else:kenar[u,v]=i
    ileri={u:v for u,v in kenar}
    if len(ileri)!=len(kenar) or len(kenar)!=58:
        raise ValueError('Kafa kesiti değişti')
    ilk=i=next(iter(ileri))
    hat=[]
    while i in ileri:
        j=ileri.pop(i)
        hat.append(kenar[i,j])
        i=j
    if ileri or i!=ilk:raise ValueError('Kafa kesitinde açık kenar')
    alt=p[hat]
    aci=np.unwrap(np.arctan2(alt[:,0],alt[:,2]+.014))
    if np.min(np.diff(aci))<=0:raise ValueError('Kafa kesiti ters')
    # Çevreyi koruyarak alın çizgisinden tepeye doğru normalleri yumuşat.
    # Tüm hat baş kemiğine yüzde yüz bağlı. Yeni kesitle aynı ağırlığı kullan.
    n=len(hat)
    once=hat
    yuz=list(t[~sil])
    def ekle(q,norm,j):
        i=len(dizi['POSITION'])
        dizi['POSITION'].append(tuple(q))
        dizi['NORMAL'].append(tuple(norm/np.linalg.norm(norm)))
        dizi['TEXCOORD_0'].append((.503+.128*q[0],.133-.042*q[2]))
        for ad in ['WEIGHTS_0','JOINTS_0']:dizi[ad].append(dizi[ad][hat[j]])
        return i
    for kat in range(1,11):
        u=kat/11
        a=u*pi/2
        cevre=[]
        for j,b in enumerate(aci):
            r=cos(a)
            # Yanlarda daha geniş, tepede hafifçe arkaya yatık.
            yatay=np.array([.092*sin(b),.112*cos(b)])
            f=min(1.,u*3.)
            f=f*f*(3-2*f)
            yatay=yatay*f+(alt[j,[0,2]]+[0,.014])*(1-f)
            q=(yatay[0]*r,alt[j,1]+(1.244-alt[j,1])*sin(a),-.014+yatay[1]*r-.009*u)
            norm=np.array([sin(b)*r/.092,sin(a)/.135,cos(b)*r/.112])
            cevre.append(ekle(q,norm,j))
        for j in range(n):
            k=(j+1)%n
            yuz.extend([(once[j],once[k],cevre[j]),(once[k],cevre[k],cevre[j])])
        once=cevre
    ust=ekle((0.,1.244,-.023),np.array([0.,1.,0.]),0)
    yuz.extend((once[j],once[(j+1)%n],ust) for j in range(n))
    return np.asarray(yuz).reshape(-1,1).tolist()


def cene(dizi):
    """Kafatasını, alt çeneyi ve boynu bağ pozunda biçimlendir."""
    p=np.asarray(dizi['POSITION'],float)
    def gecis(t):
        t=np.clip(t,0.,1.)
        return t*t*(3.-2.*t)
    def bicim(p):
        x,y,z=p.T
        u=x-.003
        bas=gecis((y-.901)/.070)*(1-gecis((np.abs(u)-.123)/.055))
        cene=bas*(1-gecis((y-1.01)/.089))
        kas=bas*np.exp(-((y-1.132)/.021)**2)
        burun=bas*np.exp(-((y-1.061)/.025)**2)*np.exp(-(u/.025)**2)
        on=gecis((z-.012)/.048)
        return np.stack((x+u*(bas*.14+cene*.42+burun*.46),
                         y-on*(.004*kas+.005*cene),
                         z+on*(.026*cene+.014*kas+.006*burun)),axis=1)
    # UV kesimlerinde aynı kopyalara aynı konum ve normal dönüşümü.
    n=np.asarray(dizi['NORMAL'],float)
    j=np.stack([(bicim(p+h)-bicim(p-h))/.00002 for h in np.eye(3)*.00001],axis=1)
    yeni=np.linalg.solve(j,n[:,:,None])[:,:,0]
    yeni/=np.linalg.norm(yeni,axis=1)[:,None]
    dizi['NORMAL']=yeni.tolist()
    dizi['POSITION']=bicim(p).tolist()
    # Kazınmış kafa için aynı atlasın alındaki ten bölgesini kullan.
    # Kapalı kaynak saç rengini yeni deri kabuğu eklemeden ayır.
    x,y,z=p.T
    u=np.abs(x-.003)
    kis=gecis((.135-u)/.025)
    esik=1.083+.50*z-.012*gecis((u-.045)/.037)
    maske=kis*gecis((y-esik+.008)/.027)
    uv=np.array(dizi['TEXCOORD_0'])
    alin=np.stack((.503+(x-.003)*.148,.133-.038*(z-.02)),axis=1)
    uv[maske>.99]=alin[maske>.99]
    dizi['TEXCOORD_0']=uv.tolist()
    renk=np.ones((len(p),3))-maske[:,None]*np.array([.40,.47,.52])
    dizi['COLOR_0']=renk.tolist()


def baslik(g, yaz):
    """Örgüden bağımsız kulak ve alt dişler. İkisi de aynı başa bağlı."""
    eklem=next(i for i,n in enumerate(g['skins'][0]['joints'])
               if g['nodes'][n]['name'].split(':')[-1]=='Head')
    v,renk,t=[],[],[]
    def halka(yol,yaricap,boya,k=7,yon=(1,0,0),yassi=1.):
        p=np.array(yol,dtype=float)
        a=np.asarray(yon,dtype=float)
        for i,o in enumerate(p):
            d=p[min(i+1,len(p)-1)]-p[max(i-1,0)]
            d/=np.linalg.norm(d)
            a=a-np.dot(a,d)*d
            a/=np.linalg.norm(a)
            b=np.cross(d,a)
            h=len(v)
            for j in range(k):
                r=2*pi*j/k
                v.append(o+yaricap[i]*(a*cos(r)+b*yassi*sin(r)))
                renk.append(boya[i] if isinstance(boya,list) else boya)
                if i:
                    q=h+j
                    l=h+(j+1)%k
                    t.extend(((q-k,l-k,q),(l-k,l,q)))
        for j in range(1,k-1):
            t.extend(((h,h+j,h+j+1),(h-(len(p)-1)*k,h-(len(p)-1)*k+j+1,h-(len(p)-1)*k+j)))
    sac=(.034,.018,.014)
    koyu=(.013,.009,.008)
    tel=(.060,.033,.023)
    kemik=(.89,.72,.46)
    ten=(.34,.34,.086)
    bakir=(.54,.215,.051)
    for yon in (-1,1):
        def taraf(x,y,z):return (.003+yon*x,y,z)
        halka([taraf(.026,1.004,.064),taraf(.031,1.015,.093),taraf(.033,1.024,.104),
               taraf(.034,1.045,.106),taraf(.035,1.053,.106)],
               [.013,.012,.009,.005,.0007],[(.31,.20,.084),(.57,.37,.20),kemik,kemik,kemik],9)
        halka([taraf(.068,1.075,.002),taraf(.087,1.079,.006),taraf(.112,1.094,-.007),
               taraf(.14,1.115,-.027),taraf(.162,1.149,-.051)],
              [.026,.035,.029,.014,.001], [ten,ten,(.254,.24,.087),(.26,.197,.08),(.17,.115,.052)],9,(0,1,0),.42)
        # Kulak kıvrımının önü ve içi. İkinci bir kulak kabuğu ekleme.
        kenar=[(.088,1.062,.009),(.083,1.094,.018),(.105,1.113,.009),
               (.132,1.128,-.012),(.155,1.142,-.040),(.128,1.096,-.012),
               (.103,1.065,.006)]
        halka([taraf(x,y,z) for x,y,z in kenar],
              [.002,.004,.005,.004,.0012,.003,.0016],(.40,.39,.102),6,(0,0,1))
        halka([taraf(.088,1.073,.017),taraf(.096,1.092,.020),
               taraf(.112,1.104,.008),taraf(.138,1.124,-.018)],
              [.003,.009,.007,.001],(.115,.105,.034),7,(0,1,0),.41)
    _bas_parcasi(g,yaz,eklem,v,renk,t,'Ocak_Bas','Ocak_DisKulak')
    v,renk,t=[],[],[]
    # Saçın tarama yönünü tepedeki kabartılar da izler.
    for j in range(-4,5):
        u=j/5
        hat=[]
        for i in range(11):
            a=-1.02+i*.29
            hat.append((.003+u*(.092-.032*max(0,a-1)),
                        1.156+.116*cos(a)*(1-.49*u*u),
                        -.015-.114*sin(a)*(1-.55*u*u)))
        halka(hat,[.006,.015,.017,.018,.019,.020,.019,.018,.017,.012,.004],
              (sac,koyu,tel)[j%3],7)
    for yon in (-1,1):
        def taraf(x,y,z):return (.003+yon*x,y,z)
        # Şakaklardan kulağın arkasına inen üç tutam, iki ayrı bakır bağ.
        halka([taraf(.092+.038*a,1.153-.207*a,-.038-.057*sin(a*pi))
               for a in np.linspace(0,1,15)],[.014]*15,koyu,7)
        for m in range(3):
            hat=[]
            for i in range(36):
                a=i/35
                aci=m*2*pi/3+a*7*pi
                hat.append(taraf(.092+.038*a+.009*sin(aci),
                                 1.153-.207*a,
                                 -.038-.057*sin(a*pi)+.006*cos(2*aci)))
            halka(hat,[.012-.001*(i/35)**2 for i in range(36)],(sac,tel,koyu)[m],5)
        for u in (.43,.89):
            halka([taraf(.092+.038*a,1.153-.207*a,-.038-.057*sin(a*pi))
                   for a in [u-.034,u-.024,u+.024,u+.034]],
                  [.020,.023,.023,.020],[bakir,(.72,.34,.10),bakir,(.69,.32,.10)],9)
    _bas_parcasi(g,yaz,eklem,v,renk,t,'Ocak_Sac','Ocak_Orgu')


def _bas_parcasi(g,yaz,eklem,v,renk,t,ad,malzeme):
    p=np.array(v)
    e=np.array(t)
    a,b,c=p[e].transpose(1,0,2)
    n=np.cross(b-a,c-a)
    norm=np.zeros_like(p)
    for i in range(3):
        np.add.at(norm,e[:,i],n)
    norm/=np.linalg.norm(norm,axis=1)[:,None]
    if not np.isfinite(norm).all() or np.min(np.linalg.norm(n,axis=1))<1e-10:
        raise ValueError('Geçersiz saç ya da yüz geometrisi')
    attrs={}
    for key,rows in [('POSITION',p.tolist()),('NORMAL',norm.tolist()),('COLOR_0',renk),
                     ('JOINTS_0',[(eklem,0,0,0)]*len(p)),('WEIGHTS_0',[(1.,0.,0.,0.)]*len(p))]:
        a=yaz(rows,'VEC'+str(len(rows[0])),'H' if key=='JOINTS_0' else 'f',key=='POSITION')
        g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
        attrs[key]=a
    idx=yaz([(i,) for tri in t for i in tri],'SCALAR','H')
    g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
    mal=len(g['materials'])
    g['materials'].append(dict(name=malzeme,pbrMetallicRoughness=dict(metallicFactor=.05,roughnessFactor=.58)))
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(name=ad,mesh=len(g['meshes']),skin=0))
    g['meshes'].append(dict(name=ad,primitives=[dict(attributes=attrs,indices=idx,material=mal)]))


def omuzlari_ayir(dizi, ucgenler):
    """Yalnız eski iki omuz kabuğu ile dört yan perçini bağlantılarından ayır."""
    p=np.array(dizi['POSITION'])
    _,k=np.unique(p.round(4),axis=0,return_inverse=True)
    k=k.ravel()
    t=np.asarray(ucgenler,int).reshape(-1,3)
    temsil=np.arange(k.max()+1)
    for a,b,c in k[t]:
        x=a
        while temsil[x]!=x:x=temsil[x]
        for y in (b,c):
            while temsil[y]!=y:y=temsil[y]
            temsil[y]=x
    while np.any(temsil[temsil]!=temsil):
        temsil=temsil[temsil]
    etiket=temsil[k]
    dis=np.zeros(len(p),bool)
    sayi=[]
    for i in np.unique(etiket):
        sec=etiket==i
        u=p[sec]
        if np.min(abs(u[:,0]))>.15 and np.max(abs(u[:,0]))<.70 and u[:,1].min()>.65:
            dis|=sec
            sayi.append(len(u))
    if sorted(sayi)!=[48,88,88,88,587,1246] or not (dis[t].all(1)==dis[t].any(1)).all():
        raise ValueError('Omuz bağlantıları değişmiş: '+str(sayi))
    return t[~dis[t[:,0]]].reshape(-1,1).tolist()


def omuz(g,yaz):
    """Tek kabukta birbirini izleyen üç plaka ve kenar bordürleri."""
    adlar=[g['nodes'][i]['name'].split(':')[-1] for i in g['skins'][0]['joints']]
    tunc=(.61,.30,.104)
    pirinc=(.89,.54,.23)
    celik=(.118,.083,.091)
    golge=(.024,.017,.024)
    isik=(.23,.16,.135)
    hat=[(.228,.141,golge),(.237,.185,tunc),(.247,.191,pirinc),(.253,.192,tunc),
         (.263,.193,celik),(.302,.227,isik),(.346,.247,celik),(.361,.257,tunc),
         (.373,.260,pirinc),(.378,.256,tunc),(.381,.218,golge),
         (.390,.218,celik),(.445,.235,isik),(.471,.246,celik),(.481,.250,tunc),
         (.490,.251,pirinc),(.497,.243,tunc),(.499,.201,golge),
         (.510,.200,celik),(.572,.213,isik),(.610,.220,celik),(.623,.223,tunc),
         (.635,.227,pirinc),(.642,.222,tunc),(.644,.185,golge)]
    v,j,renk,t=[],[],[],[]
    n=32
    for yon,ad in [(1,'LeftArm'),(-1,'RightArm')]:
        ilk=len(v)
        yuz=len(t)
        for i,(x,r,c) in enumerate(hat):
            for q in range(n+1):
                f=2*q/n-1.
                a=f*(1.62+.32*(x-.23))
                k=max(0.,1.-abs(f)*3.8)
                uc=max(0.,1.-abs(abs(f)-.57)*5.8)
                pay=(.043*k+.024*uc)*min(1.,(x-.22)*12.)
                satir=1.+.085*k+.038*uc
                yuk=r*satir*(1.+.21*k*max(0.,1.-abs(x-.355)*12))
                # Üst kenarı köprücükte bırak. Kolun kalkan dönüşünü
                # olduğu gibi izleyen sert kabuk yüze ve bele girer.
                taban=.24+.60*(x+pay-.24)
                dikey,arka=yuk*cos(a),r*sin(a)
                aci=atan2(arka,dikey)*.50-.20
                yaricap=hypot(dikey,arka)*.84
                v.append((.003+yon*taban,.789+yaricap*cos(aci),-.067+yaricap*sin(aci)))
                j.append((adlar.index(ad.replace("Arm","Shoulder")),adlar.index(ad),0,0))
                renk.append(tunc if q in (0,n) else tuple(b*(1-.28*abs(f)) for b in c))
                if i and q:
                    m=len(v)-1
                    a,b,d,e=m-n-2,m-n-1,m,m-1
                    for tri in [(a,b,d),(a,d,e)]:t.append(tri if yon>0 else tri[::-1])
        # Sert plakanın altında köprücükten dış kenara yükselen deri
        # astar. Tek parça, su geçirmez ağ, ön ve arka kenarları da kapalı.
        adet=len(v)-ilk
        for i in range(adet):
            satir,q=divmod(i,n+1)
            u=satir/(len(hat)-1)
            f=2*q/n-1.
            x=.235+.38*u
            r=.064+.059*u*u
            aci=f*(.80+.045*u)-.20
            ic=(.003+yon*(.24+.60*(x-.24)),.769+r*cos(aci),-.067+r*sin(aci))
            # Çapraz savuruşta eldiven dış köşeyi sıyırır. Son plakanın
            # astarını o köşede incelt, iç askının genişliğini koru.
            pay=.95*max(0.,min(1.,(q-23)/6))*max(0.,min(1.,(satir-13)/6))
            v.append(tuple(a*pay+b*(1.-pay) for a,b in zip(v[ilk+i],ic)))
            j.append(j[ilk+i])
            renk.append((.061,.027,.020) if q in (0,n) else golge)
        t.extend([(a+adet,c+adet,b+adet) for a,b,c in t[yuz:]])
        sinir=[ilk+i*(n+1) for i in range(len(hat)-1)]
        sinir.extend(range(ilk+adet-n-1,ilk+adet-1))
        sinir.extend(ilk+i*(n+1)+n for i in range(len(hat)-1,0,-1))
        sinir.extend(range(ilk+n,ilk,-1))
        if yon>0:sinir.reverse()
        for a,b in zip(sinir,sinir[1:]+sinir[:1]):
            t.extend([(b,a,a+adet),(b,a+adet,b+adet)])
    # Her kenarın iki üçgende ters yönde yer aldığını denetle.
    from collections import Counter
    kenar=Counter((a,b) for uc in t for a,b in zip(uc,uc[1:]+uc[:1]))
    if any(k!=1 or kenar[b,a]!=1 for (a,b),k in kenar.items()):
        raise ValueError('Açık omuzluk kenarı')
    p=np.array(v)
    tri=np.array(t)
    a,b,c=p[tri].transpose(1,0,2)
    nrm=np.cross(b-a,c-a)
    norm=np.zeros_like(p)
    for i in range(3):
        np.add.at(norm,tri[:,i],nrm)
    norm/=np.linalg.norm(norm,axis=1)[:,None]
    if not np.isfinite(norm).all() or np.min(np.linalg.norm(nrm,axis=1))<1e-9:
        raise ValueError('Geçersiz omuz yüzeyi')
    attrs={}
    for key,rows in [('POSITION',v),('NORMAL',norm.tolist()),('COLOR_0',renk),
                     ('JOINTS_0',j),('WEIGHTS_0',[(.96,.04,0.,0.)]*len(p))]:
        a=yaz(rows,'VEC'+str(len(rows[0])),'H' if key=='JOINTS_0' else 'f',key=='POSITION')
        g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
        attrs[key]=a
    idx=yaz([(i,) for tri in t for i in tri],'SCALAR','H')
    g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
    mal=len(g['materials'])
    g['materials'].append(dict(name='Kor_Muhafiz',doubleSided=True,
                               pbrMetallicRoughness=dict(metallicFactor=.56,roughnessFactor=.44)))
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(name='Zirh_chest_1',mesh=len(g['meshes']),skin=0))
    g['meshes'].append(dict(name='Zirh_chest_1',primitives=[dict(attributes=attrs,indices=idx,material=mal)]))
