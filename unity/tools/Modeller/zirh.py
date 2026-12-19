"""Savaş gövdelerini iskeletin etki alanlarına göre ayrı giyilebilir yüzeylere ayır."""
import numpy as np

yuvalar=('ic','helm','chest','gloves','legs','boots','okluk','ten')

def ocak_teni(body,uv,t):
    # Yüz, açık kollar ve iki elin UV adaları. Dikişler ayrı köşe olsa
    # da aynı UV üzerindeki parçalar tek gruptur. Atlas değişirse dur.
    aranan={
        'mage':{(444,222,87),(1108,713,218),(317,84,270),(317,642,765)},
        'orc':{(856,17,336),(463,13,843),(463,825,700),(386,649,3),(350,205,162),(112,35,599)}
    }[body]
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _,sira=np.unique(uv.round(5),axis=0,return_inverse=True)
    sira=sira.ravel()
    e=sira[t]
    mat=coo_matrix((np.ones(e.size),(e.ravel(),e[:,[1,2,0]].ravel())),shape=(sira.max()+1,)*2)
    n,k=connected_components(mat,directed=False)
    ada=k[sira]
    ten=np.zeros(len(uv),bool)
    for i in range(n):
        bolum=ada==i
        damga=(int(bolum.sum()),*np.rint(uv[bolum].min(0)*1000).astype(int))
        if damga in aranan:
            aranan.remove(damga)
            ten|=bolum
    if aranan:raise ValueError('Ocak ten adaları değişti: '+str(aranan))
    assert (ten[t].any(1)==ten[t].all(1)).all()
    return ten[t[:,0]]

def bol(body,mesh,skin,nodes,attr,inds,ibm,ten=False):
    # Web dosyalarında miğfer ile gövde ve kirpik ile kıyafet adları ters.
    # Her üçgenin üç köşesindeki eklem ağırlıklarını topla.
    adlar=[nodes[i]['name'].split(':')[-1] for i in skin['joints']]
    bolge=[]
    for ad in adlar:
        if ad.startswith(('Head','Neck')) or 'Eye' in ad: kod='helm'
        elif 'Hand' in ad or 'ForeArm' in ad: kod='gloves'
        elif 'UpLeg' in ad or 'Hips' in ad: kod='legs'
        elif ad.endswith('Leg') or 'Toe' in ad or 'Foot' in ad: kod='boots'
        else:kod='chest'
        bolge.append(yuvalar.index(kod))
    p=np.asarray(attr['POSITION'],float)
    t=np.array(inds,dtype=int).reshape(-1,3)
    j=np.asarray(attr['JOINTS_0'],int)
    w=np.asarray(attr['WEIGHTS_0'])
    assert len(w)==len(j)==len(p) and np.allclose(w.sum(axis=1),1)
    b=np.asarray(bolge)[j]
    agirlik=np.stack([(w*(b==k)).sum(1) for k in range(len(yuvalar))],axis=1)
    sinif=agirlik[t].sum(1).argmax(1)
    # Parmaklar ve yüzler kendi malzemesini korur.
    yuz=sinif==1
    if body!='paladin':
        el=np.array(['Hand' in a for a in adlar])[j]
        sinif[(w*el).sum(1)[t].mean(1)>.51]=0
        sinif[yuz]=0
    if body=='ocak_avci' and mesh=='Lower_Armor':
        # Yüz Head_Hands üzerindedir. Aynı kapüşon kumaşında yüz ve
        # göğüs malzemesi arasında zikzak bir sınır oluşturma.
        sinif[yuz]=yuvalar.index('chest')
    # Body_MAT başın yanı sıra pazu ve önkol derisini de taşıyor.
    # Kaynak bunları Eyelashes adıyla saklıyor. Zırh kademesi teni boyamasın.
    if body=='archer' and mesh in ('Erika_Archer_Eyes_Mesh','Erika_Archer_Clothes_Mesh','Erika_Archer_Eyelashes_Mesh'):
        sinif[:]=0
    if ten:
        sinif[ocak_teni(body,np.asarray(attr['TEXCOORD_0']),t)]=yuvalar.index('ten')
    # Aynı konumun UV ve normal dikişi yüzünden birden çok kopyası olabilir.
    # Başka yuvaya dokunan tüm kopyaları sabit bırak.
    _,g=np.unique(np.round(p,5),axis=0,return_inverse=True)
    g=g.ravel()
    M=np.linalg.inv(np.asarray(ibm).reshape(-1,4,4).transpose(0,2,1))
    if body=='archer' and mesh=='Erika_Archer_Body_Mesh':
        # Sırttaki sadağı ve okları dikişler boyunca ayır. Yakın dövüşte gizlenir.
        h=np.linalg.inv(M[adlar.index('Head')])
        yer=p@h[:3,:3].T+h[:3,3]
        # Beşinci okun tüyü diğerlerine göre yaklaşık 2 cm öndedir.
        sec=((yer[t,2]<-.177)|((yer[t,2]<-.135)&(yer[t,1]>.025)&(yer[t,0]<-.12))).any(1)
        while True:
            bagli=np.isin(g[t],g[t[sec]]).any(1)
            if np.array_equal(sec,bagli):break
            sec=bagli
        assert sec.sum()==296,sec.sum()
        sinif[sec]=yuvalar.index('okluk')
    n=g.max()+1
    a=np.full(n,100);z=np.full(n,-1)
    np.minimum.at(a,g[t],sinif[:,None]);np.maximum.at(z,g[t],sinif[:,None])
    sabit=a[g]!=z[g]
    # Tamamen dış sınırda kalan köşeleri de kilitle.
    e=np.sort(np.stack([g[t].ravel(),np.roll(g[t],1,axis=1).ravel()],axis=1),axis=1)
    kenar,sayi=np.unique(e,axis=0,return_counts=True)
    sabit |= np.isin(g,kenar[sayi==1])
    # Birbirine bağlı kıvrımları aynı miktarda yükselt. Yerel kalınlık
    # en kısa kenarın dörtte birini geçmez, ince parmaklara taşmaz.
    hedef=np.zeros((n,3))
    normal=np.asarray(attr['NORMAL'])
    np.add.at(hedef,g,normal)
    hedef/=np.maximum(np.linalg.norm(hedef,axis=1,keepdims=True),1e-8)
    yukseklik=np.linalg.norm(M[adlar.index('Head'),:3,3]-M[adlar.index('Hips'),:3,3])
    en=np.full(n,.023*yukseklik)
    boy=np.linalg.norm(p[t]-p[np.roll(t,1,axis=1)],axis=2)
    np.minimum.at(en,g[t],np.minimum(boy,np.roll(boy,-1,axis=1))*.23)
    d=hedef[g]*en[g,None]
    if body=='ocak_avci' and mesh=='Lower_Armor':
        # Kapüşon, alınlıkla birlikte başa oturur. Göğüs zırhının
        # kalınlığı onu dışarı itmesin. Yaka dikişi de ortak kalır.
        sabit |= np.isin(g,g[t[yuz]])
    d[sabit]=0
    # Dar ve uzun üçgenler yerel normal yönünde devrilmemeli.
    def alan(q):
        x,y,z=q[t].transpose(1,0,2)
        return np.cross(y-x,z-x)
    ilk=alan(p)
    for _ in range(12):
        son=alan(p+d)
        ters=(ilk*son).sum(1)<.30*(ilk*ilk).sum(1)
        if not ters.any():break
        d[np.isin(g,g[t[ters]])]=0
    assert not ters.any() and not d[sabit].any()
    toplam=0
    for i,yuva in enumerate(yuvalar):
        sec=t[sinif==i]
        if not len(sec):continue
        toplam+=len(sec)
        u,ix=np.unique(sec.ravel(),return_inverse=True)
        assert np.array_equal(u[ix.reshape(-1,3)],sec)
        yield yuva,u,ix.reshape(-1,1).tolist(),d[u].tolist()
    assert toplam==len(t)
