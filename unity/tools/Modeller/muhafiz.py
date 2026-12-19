"""Ocak savaşçısının yüzü, saçları, malzemeleri ve hareketli sırt kumaşı."""
from math import sin, cos, pi
import copy
import numpy as np


def boya(g):
    # Yüz ve ellerin özgün doku ayrıntısını koru. Yaratıkla ortak doku değişmez.
    ten = copy.deepcopy(g['materials'][0])
    ten['name'] = 'Ocak_Zeytin'
    ten['pbrMetallicRoughness'].update(baseColorFactor=[.37, .65, .42, 1.], metallicFactor=.05, roughnessFactor=.72)
    ten['emissiveFactor'] = [.079, .115, .071]
    zirh=g['materials'][0]
    zirh['pbrMetallicRoughness'].update(baseColorFactor=[.39,.31,.29,1.],roughnessFactor=.58)
    zirh['emissiveFactor']=[.14,.10,.085]
    g['materials'].append(ten)
    return len(g['materials']) - 1


def dokuma(g, blok):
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
    piksel = np.clip(np.rint(boya),0,255).astype('uint8')
    def kesim(k,b):
        return struct.pack('>I',len(b))+k+b+struct.pack('>I',zlib.crc32(k+b))
    ham = b''.join(b'\x00'+satir.tobytes() for satir in piksel)
    veri = b'\x89PNG\r\n\x1a\n'+kesim(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))
    veri += kesim(b'IDAT',zlib.compress(ham,9))+kesim(b'IEND',b'')
    g['images'].append(dict(name='Kor_Dokuma',mimeType='image/png',bufferView=blok(veri)))
    g['textures'].append(dict(source=len(g['images'])-1))
    return dict(index=len(g['textures'])-1)


def pelerin(g, yaz, blok):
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
    kumas = dokuma(g,blok)
    mal = len(g['materials'])
    g['materials'].append(dict(name='Kor_Sirma',doubleSided=True,
        emissiveTexture=kumas,emissiveFactor=[.083,.067,.047],
        pbrMetallicRoughness=dict(baseColorTexture=kumas,metallicFactor=.04,roughnessFactor=.84)))
    idx = yaz([(j,) for t in ucgenler for j in t],'SCALAR','H')
    g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
    # Dönüşte savrulma. Omuz dikişini sabit tut. Kalçanın altında
    # kenarları dışarı taşıyarak botlara adım payı bırak.
    fark=[]
    for j,(x,y,z) in enumerate(positions):
        u = (j%(aralik+1))*2/aralik-1
        ust = min(1.,max(0.,(.895-y)/.135))
        etek = min(1.,max(0.,(.18-y)/.32))
        dalga = sin(u*2*pi+y*4)
        fark.append((etek*(.041+.023*dalga),etek*(.075+.014*dalga),
                    -ust*(.038+.082*max(0.,1.-((y-.57)/.34)**2))-etek*(.098+.046*u*u+.013*dalga)))
    kabar = yaz(fark,'VEC3',bounds=True)
    g['bufferViews'][g['accessors'][kabar]['bufferView']]['target']=34962
    parcalar = [dict(attributes=attrs,indices=idx,material=mal,targets=[dict(POSITION=kabar)])]
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(name='Kor_Pelerin',mesh=len(g['meshes']),skin=0))
    g['meshes'].append(dict(name='Kor_Pelerin',primitives=parcalar,weights=[0.],extras=dict(targetNames=['Savrulma'])))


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
        return np.stack((x+u*(bas*.072+cene*.31+burun*.38),
                         y-on*(.004*kas+.005*cene),
                         z+on*(.024*cene+.012*kas+.005*burun)),axis=1)
    # UV kesimlerinde aynı kopyalara aynı konum ve normal dönüşümü.
    n=np.asarray(dizi['NORMAL'],float)
    j=np.stack([(bicim(p+h)-bicim(p-h))/.00002 for h in np.eye(3)*.00001],axis=1)
    yeni=np.linalg.solve(j,n[:,:,None])[:,:,0]
    yeni/=np.linalg.norm(yeni,axis=1)[:,None]
    dizi['NORMAL']=yeni.tolist()
    dizi['POSITION']=bicim(p).tolist()
    # Saç çizgisi şakaklardan enseye iner. Altındaki özgün saçın
    # bakır tonunu yalnız bu gövdede, renk köşeleri ile koyulaştır.
    x,y,z=p.T
    u=np.abs(x-.003)
    kis=gecis((.136-u)/.035)
    esik=1.185-.061*gecis((.085-z)/.07)-.15*gecis((-.006-z)/.087)
    maske=kis*gecis((y-esik+.014)/.033)
    renk=np.ones((len(p),3))-maske[:,None]*np.array([.94,.964,.937])
    dizi['COLOR_0']=renk.tolist()


def baslik(g, yaz):
    """Baş kemiğiyle hareket eden örgü, kulak ve dişler. Tek çizim."""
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
        halka([taraf(.022,1.004,.062),taraf(.026,1.015,.091),taraf(.027,1.024,.103),
               taraf(.029,1.041,.104),taraf(.030,1.046,.103)],
               [.011,.010,.008,.004,.0007],[(.31,.20,.084),(.57,.37,.20),kemik,kemik,kemik],9)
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
    g['materials'].append(dict(name='Ocak_Orgu',pbrMetallicRoughness=dict(metallicFactor=.05,roughnessFactor=.58)))
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(name='Ocak_Bas',mesh=len(g['meshes']),skin=0))
    g['meshes'].append(dict(name='Ocak_Bas',primitives=[dict(attributes=attrs,indices=idx,material=mal)]))
