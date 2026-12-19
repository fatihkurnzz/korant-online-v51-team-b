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


def etkileri_sirala(eklemler, agirliklar):
    # Eklemi ağırlığıyla birlikte taşı. Eşitlikte özgün sıra korunur.
    a=np.asarray(agirliklar)
    sira=np.argsort(-a,axis=1,kind='stable')
    return (np.take_along_axis(np.asarray(eklemler),sira,axis=1).tolist(),
            np.take_along_axis(a,sira,axis=1).tolist())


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
    joints,agirlik=etkileri_sirala(joints,agirlik)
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
        # Anatomik kıvrımlar bağ pozunda. Burun kanadı, elmacık ve ağız
        # çevresindeki çukurlar da normal dönüşümüne katılır.
        a=np.abs(u)
        def yumru(cx,cy,w,h):
            return np.exp(-((a-cx)/w)**2-((y-cy)/h)**2)
        yanak=.011*yumru(.052,1.077,.022,.020)-.005*yumru(.048,1.053,.015,.017)
        kanat=.006*yumru(.014,1.055,.009,.01)
        dudak=.005*yumru(.009,1.025,.021,.008)-.004*yumru(.007,1.037,.023,.005)
        on=gecis((z-.012)/.048)
        boyun=.47*(1.-gecis((y-.963)/.032))*(1.-gecis((abs(u)-.123)/.042))*gecis((y-.869)/.020)
        return np.stack((x+u*(bas*.14+cene*.42+burun*.46-boyun),
                         y-on*(.004*kas+.005*cene),
                         z-boyun*(z+.038)+on*(.026*cene+.014*kas+.006*burun+yanak+kanat+dudak)),axis=1)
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
    # RG bağ pozundaki yüz koordinatları. B kafa derisi, A ön yüz.
    # Sabit alanda örneklenir, dünya dönüşü ve hareketle kaymaz.
    xx,yy,zz=np.asarray(dizi['POSITION']).T
    renk[:,0]=np.clip(.5+(xx-.003)*4,0,1)
    renk[:,1]=np.clip((yy-.95)*4,0,1)
    dizi['COLOR_0']=np.column_stack((renk,gecis((zz-.01)/.04))).tolist()


def avci_kapusonu(g,yaz):
    """Kragmir suikastçısı. Yüz açıklığı kalın bordürle astara döner."""
    from collections import Counter
    eklem=next(i for i,n in enumerate(g['skins'][0]['joints'])
               if g['nodes'][n]['name'].split(':')[-1]=='Head')
    # Alından enseye ölçülen kesitler. Tepeyi geriye yatır.
    profil=[(.927,.142,.125,-.025,.32),(.943,.151,.145,-.022,.37),
       (.963,.145,.151,-.015,.48),(.984,.148,.145,-.012,.65),
       (1.010,.135,.151,-.009,.76),(1.044,.130,.157,-.007,.81),
       (1.076,.132,.158,-.007,.78),(1.109,.134,.163,-.007,.67),
       (1.137,.133,.165,-.009,.48),(1.154,.129,.166,-.010,.26),
       (1.166,.125,.169,-.011,.12),(1.172,.123,.169,-.012,0),
       (1.190,.116,.157,-.014,0),(1.212,.105,.144,-.022,0),
       (1.236,.087,.118,-.039,0),(1.258,.064,.087,-.057,0),
       (1.272,.033,.052,-.077,0),(1.278,.012,.020,-.094,0)]
    v,renk,t=[],[],[]
    n=36
    def ag(ters,*uc):
        t.append(tuple(reversed(uc)) if ters else uc)
    dugum={}
    for ic in (0,1):
        for i,(y,rx,rz,z,a) in enumerate(profil):
            for j in range(n+1):
                if not a and j==n:
                    dugum[ic,i,j]=dugum[ic,i,0]
                    continue
                k=min(j,n-j)
                s=k*2./n
                if k<=3:
                    ince=(0.,.013,.023,.051)[k]
                    s=ince+(s-ince)*max(0.,min(1.,(i-10)/4))
                f=a+(pi-a)*s
                if j>n//2:f=-f
                kat=sin(7*f+.52*i)*.003+sin(11*f-.3*i)*.002
                genis=(1.-i/len(profil))
                kivrim=kat*genis
                kenar=a and k<=2
                r=kivrim+.004*bool(kenar)-ic*.006
                # Deri şerit biçimi tepeye kadar yüzeyde kalır.
                dikis=abs(f)<.18 and i>=11
                x=.003+(rx+r)*sin(f)
                h=y+.018*max(0.,cos(f))**4*max(0.,1.-abs(i-11)/4.)-ic*.005*max(0.,(i-11)/6.)
                z1=z+(rz+r)*cos(f)
                c=(.018,.015,.022)
                if not ic:
                    ton=.87+.15*sin(f*7+.45*i)+.10*cos(f*3-.66*i)
                    c=tuple(b*ton for b in (.031,.032,.045))
                    if i in (0,1):c=(.101,.019,.011) if i else (.21,.052,.019)
                    if kenar or dikis:
                        c=(.28,.13,.046) if k==1 and i<12 else (.086,.027,.016)
                    elif k==3 and i<10:c=(.092,.086,.094)
                dugum[ic,i,j]=len(v)
                v.append((x,h,z1));renk.append(c)
            if i:
                for j in range(n):
                    a0,b0,c0,d0=(dugum[ic,row,col] for row,col in ((i-1,j),(i-1,j+1),(i,j+1),(i,j)))
                    ag(ic,a0,b0,c0);ag(ic,a0,c0,d0)
        tip=len(v)
        v.append((.003,1.282-ic*.006,-.098));renk.append((.028,.026,.031))
        for j in range(n):
            ag(ic,dugum[ic,i,j],dugum[ic,i,j+1],tip)
    # Yüz ve yaka kesiminde açık kenar bırakma.
    sinir=[(i,0) for i in range(11,-1,-1)]+[(0,j) for j in range(1,n+1)]+[(i,n) for i in range(1,12)]
    for a,b in zip(sinir,sinir[1:]):
        x,y=dugum[(0,)+a],dugum[(0,)+b]
        u,w=dugum[(1,)+a],dugum[(1,)+b]
        t.extend(((y,x,u),(y,u,w)))
    e=Counter((a,b) for uc in t for a,b in zip(uc,uc[1:]+uc[:1]))
    if any(k!=1 or e[b,a]!=1 for (a,b),k in e.items()):raise ValueError('Açık kapüşon')
    _bas_parcasi(g,yaz,eklem,v,renk,t,'Ocak_Kapuson','Ocak_AvciKumasi')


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
    _bas_parcasi(g,yaz,eklem,v,renk,t,'Ocak_Bas','Ocak_DisKulak')
    v,renk,t=[],[],[]
    for yon in (-1,1):
        def taraf(x,y,z):return (.003+yon*x,y,z)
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
    _bas_parcasi(g,yaz,eklem,v,renk,t,'Ocak_Kulak','Ocak_KulakTeni')
    avci_kapusonu(g,yaz)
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
    # Çenenin altındaki örgüler baş eklemine bağlıdır. Ağız ve dişlerin
    # önünü açık bırak, örgü uçlarını yakada tut.
    v,renk,t=[],[],[]
    for yan in (-1,1):
        for i in range(7):
            e=i/6.
            yol=[(.003+yan*x,y,z) for x,y,z in [
                (.079-.057*e,1.072-.068*e,.012+.077*e),
                (.081-.060*e,1.024-.026*e,.049+.052*e),
                (.069-.053*e,.995-.024*e,.066+.042*e),
                (.045-.032*e,.966-.032*e,.085+.042*e),
                (.034-.027*e,.951-.022*e,.109+.019*e)]]
            halka(yol,[.008,.017,.021,.014,.004],(koyu,tel,sac)[i%3],7)
    for yan in (-1,0,1):
        def merkez(u):
            return np.array([.003+yan*(.058+.018*u),
                             .998+.019*abs(yan)-u*(.058-.009*abs(yan)),
                             .104-.028*abs(yan)+.023*u])
        kalin=.017 if not yan else .010
        for m in range(3):
            yol=[]
            for u in np.linspace(0.,1.,28):
                aci=2*pi*m/3+u*5*pi
                yol.append(merkez(u)+kalin*(1.-.46*u)*np.array([sin(aci),.36*cos(2*aci),cos(2*aci)]))
            halka(yol,[kalin*(1.05-.6*u) for u in np.linspace(0.,1.,28)],(sac,tel,koyu)[m],6)
        halka([merkez(u) for u in (.78,.80,.86,.88)],
              [kalin*a for a in (1.38,1.51,1.51,1.38)],[bakir,(.78,.43,.16),bakir,(.69,.32,.10)],9)
        halka([merkez(u) for u in (.89,.99,1.12)],
              [kalin,kalin*.88,.001],sac,7)
    _bas_parcasi(g,yaz,eklem,v,renk,t,'Ocak_Sakal','Ocak_CeneOrgusu')


def _bas_parcasi(g,yaz,eklem,v,renk,t,ad,malzeme,agirlik=None):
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
                     ('JOINTS_0',agirlik[0] if agirlik else [(eklem,0,0,0)]*len(p)),
                     ('WEIGHTS_0',agirlik[1] if agirlik else [(1.,0.,0.,0.)]*len(p))]:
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


def omuz(g,yaz,kor=False):
    """Tek kabukta birbirini izleyen üç plaka ve kenar bordürleri."""
    adlar=[g['nodes'][i]['name'].split(':')[-1] for i in g['skins'][0]['joints']]
    tunc=(.61,.30,.104)
    pirinc=(.89,.54,.23)
    celik=(.118,.083,.091)
    golge=(.024,.017,.024)
    isik=(.23,.16,.135)
    if kor:
        tunc=(.32,.178,.103)
        pirinc=(.55,.383,.248)
        celik=(.085,.059,.062)
        isik=(.185,.14,.125)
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
                if kor:
                    # Üst plakanın kendi yüzeyini yükselt. İkinci bir kabuk
                    # veya havada asılı diken kökü oluşmasın.
                    taban=.212+.738*(x+pay-.228)
                    aci=atan2(arka,dikey)*.84-.062
                    yaricap=hypot(dikey,arka)*.95
                    tepe=max(0.,1.-abs(q-16)/3.)*max(0.,1.-abs(i-6)/2.5)
                    dis=max(0.,1.-abs(abs(q-16)-8)/3.)*max(0.,1.-abs(i-13)/2.)
                    taban+=.043*tepe+.038*dis
                    yaricap+=.136*tepe+.084*dis
                v.append((.003+yon*taban,.789+yaricap*cos(aci),-.067+yaricap*sin(aci)))
                j.append((adlar.index(ad.replace("Arm","Shoulder")),adlar.index(ad),0,0))
                renk.append(tunc if q in (0,n) else tuple(b*(1-.28*abs(f)) for b in c))
                if kor:
                    if tepe>.14 or dis>.11:
                        renk[-1]=(.385,.284,.218) if tepe+dis>.8 else (.077,.062,.067)
                    elif (i==5 and q in (11,12,19,20,21)) or (i==6 and q in (12,20)) or (i==12 and abs(q-16) in (6,7,8,9,10)):
                        renk[-1]=(1.,.094,.009)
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
    ad='Zirh_chest_kor' if kor else 'Zirh_chest_1'
    g['materials'].append(dict(name='Kor_Savasci' if kor else 'Kor_Muhafiz',doubleSided=True,
                               pbrMetallicRoughness=dict(metallicFactor=.56,roughnessFactor=.44)))
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(name=ad,mesh=len(g['meshes']),skin=0))
    g['meshes'].append(dict(name=ad,primitives=[dict(attributes=attrs,indices=idx,material=mal)]))

def savasci_govdesi(g,yaz):
    """Çıplak savaşçı gövdesi ve iki yandan kemere bağlanan ayrı askı."""
    from math import exp, sqrt
    isimler=[g['nodes'][i]['name'].split(':')[-1] for i in g['skins'][0]['joints']]
    v,renk,j,w,t=[],[],[],[],[]
    def ekle(p,c,agirlik):
        v.append(p)
        renk.append(c)
        toplam=sum(agirlik.values())
        j.append(([isimler.index(a) for a in agirlik]+[0]*4)[:4])
        w.append(([x/toplam for x in agirlik.values()]+[0.]*4)[:4])
    def yuzey_or(satir,adet,kapali=True):
        ilk=len(v)-adet*satir
        for s in range(satir-1):
            for i in range(adet if kapali else adet-1):
                a=ilk+s*adet+i
                b=ilk+s*adet+(i+1)%adet
                t.extend(((a,b,b+adet),(a,b+adet,a+adet)))
    def kapat(satir,adet):
        # Aynı sınır kenarlarını ters sırada kullan. Silindir ucundan
        # bakıldığında arka plan veya alttaki bot parçası görünmesin.
        for halka,yon in ((len(v)-satir*adet,-1),(len(v)-adet,1)):
            merkez=len(v)
            v.append(tuple(np.mean(v[halka:halka+adet],axis=0)))
            renk.append(renk[halka])
            j.append(j[halka])
            w.append(w[halka])
            for k in range(adet):
                t.append((merkez,halka+k,halka+(k+yon)%adet))
    def cik(ad,mal,metal):
        if ad!='Zirh_chest_aski':
            from collections import Counter
            kenar=Counter((a,b) for uc in t for a,b in zip(uc,uc[1:]+uc[:1]))
            if any(k!=1 or kenar[b,a]!=1 for (a,b),k in kenar.items()):
                raise ValueError(ad+' açık kenar')
        p=np.array(v)
        tri=np.array(t)
        a,b,c=p[tri].transpose(1,0,2)
        yuz=np.cross(b-a,c-a)
        n=np.zeros_like(p)
        for i in range(3):np.add.at(n,tri[:,i],yuz)
        if len(p)>65535 or np.min(np.linalg.norm(yuz,axis=1))<1e-10:
            raise ValueError(ad+' yüzey hatası')
        n/=np.linalg.norm(n,axis=1)[:,None]
        if not np.isfinite(n).all() or np.min(w)<0 or not np.allclose(np.sum(w,axis=1),1.):
            raise ValueError(ad+' normal ya da kemik hatası')
        eklemler,agirlik=etkileri_sirala(j,w)
        attrs={}
        for k,r in [('POSITION',v),('NORMAL',n.tolist()),('COLOR_0',renk),('JOINTS_0',eklemler),('WEIGHTS_0',agirlik)]:
            a=yaz(r,'VEC'+str(len(r[0])),'H' if k=='JOINTS_0' else 'f',k=='POSITION')
            g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
            attrs[k]=a
        idx=yaz([(i,) for tri in t for i in tri],'SCALAR','H')
        g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
        m=len(g['materials'])
        g['materials'].append(dict(name=mal,pbrMetallicRoughness=dict(metallicFactor=metal,roughnessFactor=.62)))
        g['scenes'][0]['nodes'].append(len(g['nodes']))
        g['nodes'].append(dict(name=ad,mesh=len(g['meshes']),skin=0))
        g['meshes'].append(dict(name=ad,primitives=[dict(attributes=attrs,indices=idx,material=m)]))
        for x in (v,renk,j,w,t):x.clear()

    def yumusak(x):
        s=max(0.,min(1.,x))
        return s*s*(3.-2.*s)
    def omurga(y):
        bel=1.-yumusak((y-.26)/.16)
        karin=(1.-bel)*(1.-yumusak((y-.39)/.18))
        boyun=yumusak((y-.885)/.10)*.70
        return {'Hips':bel,'Spine1':karin,'Spine2':max(0.,1.-bel-karin-boyun),'Neck':boyun}
    # Göğüs kafesi, bel ve trapez. Kesitler bağ pozundaki omurgayı izler.
    hat=np.array([(.26,.154,.129),(.32,.182,.147),(.38,.197,.167),
                  (.46,.211,.170),(.54,.248,.180),(.63,.283,.198),
                  (.70,.311,.208),(.77,.327,.206),(.84,.308,.179),
                  (.885,.254,.142),(.915,.192,.129),(.948,.138,.105),(.975,.109,.087),(.995,.078,.058)])
    def kesit(y):
        return tuple(np.interp(y,hat[:,0],hat[:,i]) for i in (1,2))
    def kas(x,y):
        u=abs(x)
        gogus=exp(-((u-.133)/.153)**4-((y-.725)/.098)**4)*yumusak(u/.052)
        oluk=exp(-((y-.616)/.021)**2)*exp(-((u-.136)/.114)**4)
        karin=exp(-((u-.060)/.058)**4)*sum(exp(-((y-h)/.037)**4) for h in (.425,.495,.565))
        return .066*gogus-.020*oluk+.032*karin
    def on(x,y):
        a,b=kesit(y)
        z=sqrt(max(0.,1.-(x/a)**2))
        return -.031+b*z+kas(x,y)*z
    def ten(k):return (.231*k,.279*k,.058*k)
    for y in np.linspace(.26,.995,46):
        a,b=kesit(y)
        for i in range(48):
            f=i*2*pi/48
            x=a*sin(f)
            z=on(x,y) if cos(f)>0 else -.031+b*cos(f)
            # Deri gölgeleri kaburga, karın ve göğüs çizgilerine bağlıdır.
            kasik=exp(-((y-.614)/.017)**2)*yumusak((.264-abs(x))/.08)
            kanal=exp(-(x/.018)**2)*yumusak((.84-y)/.1)
            c=ten(.75+(.17-.27*kasik-.18*kanal+kas(x,y)*2.1)*max(0.,cos(f)))
            ekle((.003+x,y,z),c,omurga(y))
    yuzey_or(46,48)
    kapat(46,48)
    # Deltoit, pazu ve triseps hacmi dirsek kıvrımında ön kol kemiğine geçer.
    kol=[(.196,.076),(.242,.119),(.296,.143),(.354,.155),(.394,.153),
         (.438,.134),(.473,.12),(.515,.127),(.571,.129),(.612,.117),
         (.657,.098),(.693,.083),(.722,.081),(.753,.069),(.807,.067),(.885,.060),(.978,.055),(1.043,.052)]
    for s,ad in [(1,'Left'),(-1,'Right')]:
        for x,r in kol:
            b=yumusak((x-.19)/.208)
            e=yumusak((x-.631)/.145)
            for i in range(20):
                f=i*2*pi/20
                pazu=exp(-((x-.535)/.085)**2)*max(0.,cos(f))**3
                rr=r*(1.+.156*pazu)
                ekle((.003+s*x,.809-s*sin(f)*rr,-.063+cos(f)*rr),
                     ten(.80+.22*pazu+.07*max(0.,cos(f))),{ad+'Shoulder':1-b,ad+'Arm':b-e,ad+'ForeArm':e})
        yuzey_or(len(kol),20)
        kapat(len(kol),20)
    cik('Ocak_Govde','Ocak_GovdeTen',.015)

    # Şeritleri tek bir yüzeye bastırmak yerine göğsün eğriliği boyunca ör.
    deri=(.094,.037,.018)
    golge=(.026,.01,.008)
    bakir=(.49,.24,.092)
    celik=(.21,.16,.115)
    for s in (-1,1):
        for y in np.linspace(.365,.918,48):
            x=s*(y-.614)*.773
            a,b=kesit(y)
            for q,h,c in [(-1,0,golge),(-.92,.006,deri),(-.81,.007,bakir),(-.74,.006,deri),
                          (0,.009,deri),(.74,.006,deri),(.81,.007,bakir),(.92,.006,deri),(1,0,golge)]:
                u=(x+q*.039)*min(1.,a*.977/(abs(x)+.039))
                # Omuz ve kemerde kayışın ucunu gövdeye göm.
                pay=yumusak((y-.907)/.011)+yumusak((.399-y)/.034)
                z=on(u,y)+h+.014+.016*yumusak((y-.83)/.056)-.064*pay+(.015 if s==1 else 0)*exp(-((y-.614)/.087)**4)
                ekle((.003+u,y,z),c,omurga(y))
        yuzey_or(48,9,False)
    for y,h,c in [(.289,.011,golge),(.307,.022,bakir),(.314,.022,deri),
                  (.37,.022,deri),(.379,.023,bakir),(.386,.018,golge)]:
        a,b=kesit(y)
        for i in range(32):
            f=i*2*pi/32
            ekle((.003+(a+h)*sin(f),y,-.031+(b+h)*cos(f)),c,omurga(y))
    yuzey_or(6,32)
    for y,x,r in [(.614,0,.068),(.34,0,.064)]+[(y,s*(y-.614)*.773,.014) for s in (-1,1) for y in (.456,.751,.814)]:
        for a,h,c in [(1.,-.012,golge),(.98,.002,celik),(.81,.009,bakir),(.70,.008,golge),(.34,.015,bakir),(.04,.021,celik)]:
            for i in range(8):
                f=i*2*pi/8
                xx=x+a*r*cos(f);yy=y+a*r*sin(f)
                ekle((.003+xx,yy,on(xx,yy)+h+(.036 if x==0 else .021)),c,omurga(yy))
        yuzey_or(6,8)
    cik('Zirh_chest_aski','Ocak_Askilar',.34)

    # Üç hafif sınıfta başın dönüşünden bağımsız omuz örtüsü.
    # Etek ucu sırtta iki eski pelerin bağlantısının altına iner.
    kumas=(.042,.027,.032)
    dikis=(.25,.127,.058)
    yaka=[(.0,.377,.303,golge),(.015,.385,.310,dikis),(.036,.39,.315,deri),
          (.061,.39,.315,dikis),(.085,.387,.310,kumas),
          (.21,.377,.301,kumas),(.38,.349,.286,(.066,.037,.032)),
          (.48,.329,.263,kumas),(.61,.288,.223,deri),(.67,.245,.193,golge),
          (.70,.228,.188,(.112,.037,.024)),(.756,.217,.193,(.197,.032,.017)),
          (.78,.201,.169,(.061,.009,.006)),(.803,.203,.178,(.115,.017,.013)),
          (.856,.195,.175,(.22,.042,.021)),(.898,.182,.152,(.073,.012,.008)),
          (.941,.18,.159,(.171,.023,.013)),(.975,.17,.154,(.225,.041,.018)),
          (1.,.149,.134,(.096,.011,.008)),(.986,.091,.094,golge),
          (.77,.111,.117,golge),(.54,.20,.168,golge),(.16,.26,.227,golge)]
    n=48
    for u,rx,rz,c in yaka:
        for i in range(n):
            f=2*pi*i/n
            yan=abs(sin(f))
            on=max(0.,cos(f))
            alt=.54+.245*yan**3+.116*on**3-.078*on**18
            ust=1.011-.098*on**4+.009*sin(f*2+.8)
            y=alt+(ust-alt)*u+.011*sin(f*3+u*9)*u*(1-u)
            dalga=.009*cos(8*f-2*u)*(1-u)
            x=.003+(rx+dalga)*sin(f)
            z=-.034+.034*u+(rz+dalga)*cos(f)
            boyun=.53*yumusak((u-.72)/.26)
            ton=1+.15*sin(8*f+u*4)
            renkli=tuple(k*ton for k in c)
            ekle((x,y,z),renkli,{'Spine2':1-boyun,'Neck':boyun})
    yuzey_or(len(yaka),n)
    for i in range(n):
        a=(len(yaka)-1)*n+i
        b=(len(yaka)-1)*n+(i+1)%n
        t.extend(((a,b,(i+1)%n),(a,(i+1)%n,i)))
    cik('Ocak_Boyunluk','Ocak_BordoAstar',.07)
    # Savaşçıya özgü bacak silueti. Diz kıvrımı bağ konumundaki
    # UpLeg/Leg ekseni çevresinde daralır, bilekte ayak kemiğine geçer.
    demir=(.087,.066,.068)
    kenar=(.31,.249,.215)
    lav=(.96,.105,.018)
    def bacak(y,ad):
        diz=yumusak((-.274-y)/.128)
        ayak=yumusak((-.788-y)/.112)
        kalca=yumusak((y-.041)/.112)
        return {'Hips':kalca,ad+'UpLeg':1.-kalca-diz,ad+'Leg':diz-ayak,ad+'Foot':ayak}
    def silindir(profil,n,desen):
        for y,rx,rz,z,c in profil:
            for k in range(n):
                f=taraf*k*2*pi/n
                x=.133+rx*sin(f)
                dy,dz,renkli=desen(y,f,c)
                ekle((.003+taraf*x,y+dy,z+rz*cos(f)+dz),renkli,bacak(y,ad))
        yuzey_or(len(profil),n)
        # Yansıma iki yanda da dış yüz üretmeli.
        i=len(t)-2*n
        a,b,d=(np.array(v[k]) for k in t[i])
        if np.cross(b-a,d-a)[2]<=0.:
            raise ValueError('Bacak yüz yönü '+ad)
        kapat(len(profil),n)
    def kaslar(y,f,c):
        hat=max(0.,cos(f))**3*exp(-((y+.14)/.095)**2)
        return 0.,.018*hat,ten(.88+.18*hat+.06*cos(3*f))
    for taraf,ad in [(1,'Left'),(-1,'Right')]:
        silindir([(-.318,.073,.078,-.014,None),(-.265,.102,.108,-.008,None),
                  (-.227,.110,.121,-.012,None),(-.155,.121,.135,-.015,None),
                  (-.092,.125,.144,-.016,None),(-.027,.127,.141,-.019,None),
                  (.046,.116,.133,-.026,None),(.089,.104,.127,-.027,None),
                  (.13,.082,.091,-.041,None)],24,kaslar)
    cik('Ocak_Uyluk','Ocak_BacakTen',.015)
    for taraf,ad in [(1,'Left'),(-1,'Right')]:
        # Eğik deri kayış ve çift kenar.
        silindir([(-.107,.117,.136,-.015,golge),(-.099,.133,.162,-.015,bakir),
                  (-.093,.134,.164,-.015,deri),(-.055,.135,.165,-.015,deri),
                  (-.050,.134,.164,-.015,bakir),(-.042,.121,.135,-.015,golge)],
                  24,lambda y,f,c:(.032*sin(f)*taraf,0.,c))
    cik('Zirh_legs_kayis','Ocak_Kayis',.27)
    # Dış uylukta, dizlikten yukarıda biten iki bağımsız etek kanadı.
    # Deri ve dövme çelik aynı yuvaya ait. İkisi birlikte çizilmez.
    # Bir kanadın bütün kabartması tek kapalı yüzey, tabanda ayrı kopya yok.
    for tam in (False, True):
        for taraf,ad in [(1,'Left'),(-1,'Right')]:
            ilk=len(v)
            m=24
            # Boyuna kesit. Alt kenar iki V, üstü kayışa kıvrılan tek levha.
            kesitler=[(0.,-.009,golge),(.019,.002,kenar),(.046,.006,bakir),
                      (.070,.006,kenar),(.082,-.001,golge),(.16,.002,demir),
                      (.27,.004,celik),(.37,.005,demir),(.38,-.002,golge),
                      (.394,.009,kenar),(.427,.010,bakir),(.446,.006,demir),
                      (.55,.006,celik),(.635,.004,demir),(.65,-.001,golge),
                      (.664,.012,kenar),(.691,.013,bakir),(.72,.008,demir),
                      (.81,.005,celik),(.925,.003,demir),(.945,.005,kenar),
                      (.975,.002,bakir),(1.,-.007,golge)]
            if not tam:
                kesitler=[(0.,-.008,golge),(.025,.002,deri),(.046,.002,bakir),
                          (.06,.001,deri),(.37,0.,deri),(.67,0.,deri),
                          (.93,0.,deri),(.955,.003,bakir),(1.,-.006,golge)]
            for u,relief,c in kesitler:
                for i in range(m+1):
                    # İnce iç sınır avuç ve balta sapından uzakta kalır.
                    f=-.49+2.69*i/m
                    kaburga=max(0.,1-abs(i-6)/4.)+.72*max(0.,1-abs(i-18)/5.)
                    alt=-.138-.067*kaburga+.027*sin(f)
                    y=alt*(1-u)+(.091+.036*sin(f))*u
                    kalinlik=.022 if tam else .013
                    r=relief+kalinlik+(.013 if tam else .004)*kaburga
                    ton=c
                    if i in (0,m):ton=golge
                    elif i in (1,m-1):ton=bakir if tam else deri
                    elif tam and .45<u<.65 and i in (5,6,7,17,18,19):
                        ton=lav if (i in (6,18))==bool(u>.6) else golge
                    elif tam and i in (6,18) and .1<u<.35:ton=kenar
                    elif not tam and i%6==0:ton=golge
                    x=.133+(.138+r)*sin(f)
                    z=-.015+(.164+r)*cos(f)
                    ekle((.003+taraf*x,y,z),ton,bacak(y,ad))
            # Ters yüzde yalnız dış sınırları ve uçları izle.
            for i in range(m+1):
                f=-.49+2.69*i/m
                x=.133+.138*sin(f)
                z=-.015+.164*cos(f)
                ekle((.003+taraf*x,.032*sin(f)-.045,z),golge,bacak(-.045,ad))
            n=len(kesitler)+1
            def yuz(a,b,c):
                t.append((a,b,c) if taraf>0 else (a,c,b))
            for k in range(n):
                for i in range(m):
                    a=ilk+k*(m+1)+i
                    b=ilk+(k+1)%n*(m+1)+i
                    yuz(a,a+1,b+1)
                    yuz(a,b+1,b)
            for i in (0,m):
                merkez=ilk+(n-1)*(m+1)+i
                for k in range(n-2):
                    a=ilk+k*(m+1)+i
                    if i==0:yuz(merkez,a,a+m+1)
                    else:yuz(merkez,a+m+1,a)
        if tam:cik('Zirh_legs_plaka','Ocak_DovmeEtek',.48)
        else:cik('Ocak_DeriEtek','Ocak_TalimEtegi',.06)
    def cizme(y,f,c):
        on=max(0.,cos(f))
        uc=on**10
        yuk=yumusak((y+.443)/.140)
        iz=abs(y+.63+.047*sin(f))<.012 and on>.82
        return .059*yuk*uc,.039*uc,lav if iz else c
    for taraf,ad in [(1,'Left'),(-1,'Right')]:
        silindir([(-.904,.074,.085,-.044,golge),(-.87,.098,.118,-.05,kenar),
                  (-.853,.100,.121,-.05,demir),(-.817,.094,.114,-.06,demir),
                  (-.804,.096,.119,-.065,bakir),(-.79,.095,.117,-.074,golge),
                  (-.729,.089,.125,-.092,demir),(-.681,.095,.127,-.10,demir),
                  (-.648,.103,.134,-.106,demir),(-.637,.108,.141,-.11,demir),
                  (-.626,.112,.145,-.110,demir),(-.609,.116,.150,-.108,demir),
                  (-.586,.12,.154,-.102,demir),(-.548,.122,.156,-.096,demir),
                  (-.529,.124,.155,-.09,kenar),(-.52,.124,.154,-.089,golge),
                  (-.505,.111,.144,-.086,deri),(-.447,.115,.133,-.069,deri),
                  (-.429,.117,.141,-.053,bakir),(-.417,.123,.143,-.048,demir),
                  (-.374,.127,.147,-.038,demir),(-.34,.129,.15,-.028,celik),
                  (-.318,.126,.150,-.018,demir),(-.300,.123,.15,-.011,kenar),
                  (-.29,.121,.146,-.010,golge),(-.285,.092,.096,-.010,golge)],
                  24,cizme)
        # Bot ucu metatars kıvrımında ayaktan parmağa geçer.
        katlar=[(-.147,.073,.129,deri),(-.108,.104,.181,demir),(-.046,.112,.198,celik),
                (.022,.113,.195,kenar),(.032,.112,.176,golge),(.060,.116,.169,celik),
                (.085,.118,.161,kenar),(.092,.117,.143,golge),(.115,.119,.147,demir),
                (.142,.121,.141,kenar),(.148,.117,.131,golge),(.19,.115,.127,celik),
                (.233,.105,.122,demir),(.261,.087,.11,kenar),(.278,.066,.094,demir),
                (.282,.032,.063,golge)]
        for z,r,h,c in katlar:
            parmak=yumusak((z-.065)/.106)
            for i in range(20):
                f=2*pi*i/20
                x=taraf*(.122+.076*yumusak((z+.12)/.344))-r*sin(f)
                y=-.994+h*(.5+.5*cos(f))**.75
                ekle((.003+x,y,z),c if cos(f)>-.53 else golge,
                     {ad+'Foot':1.-parmak,ad+'ToeBase':parmak})
        yuzey_or(len(katlar),20)
        kapat(len(katlar),20)
    cik('Zirh_boots_kor','Ocak_Baldir',.51)

    # Bileğe doğru daralan perçinli kolçak. Avuç eksenini değiştirme.
    bilek=[(.718,.082,golge),(.738,.115,kenar),(.747,.114,demir),(.791,.123,demir),
           (.812,.126,bakir),(.818,.127,golge),(.822,.133,kenar),(.848,.131,demir),
           (.897,.118,celik),(.952,.107,demir),(.976,.09,golge),(.982,.097,bakir),
           (.996,.096,deri),(1.014,.089,golge),(1.025,.072,deri)]
    for taraf,ad in [(1,'Left'),(-1,'Right')]:
        for x,r,c in bilek:
            for i in range(16):
                f=i*2*pi/16
                sirt=max(0.,cos(f))**6
                ridge=exp(-((x-.866)/.072)**2)*sirt
                rr=r+.032*ridge
                ton=lav if .823<x<.956 and (i==0 or (x==.897 and i==1)) else c
                ekle((.003+taraf*x,.809-taraf*sin(f)*rr,-.063+cos(f)*rr),
                     ton,{ad+'ForeArm':1.})
        yuzey_or(len(bilek),16)
        kapat(len(bilek),16)
    cik('Zirh_gloves_kor','Ocak_Kolcak',.49)
