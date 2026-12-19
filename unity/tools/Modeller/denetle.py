"""Yerel savaş GLB'lerinin klip, iskelet ve hareket kontrolleri. NumPy ve SciPy gerekir."""
from pathlib import Path
import json
import struct
import numpy as np

root=Path(__file__).resolve().parents[2]/'KorantKesit/Assets/StreamingAssets/modeller'
base={'Bekleme','Hazirlik','Giris','Saldiri1','Saldiri2','Vurulma','Buyu','Olum','Dirilme','Zafer'}

def check(ok, reason):
    if not ok:raise ValueError(reason)

def read(model):
    src=(root/(model+'.glb')).read_bytes()
    magic,version,size,l,kind=struct.unpack_from('<4sIII4s',src)
    check((magic,version,size,kind)==(b'glTF',2,len(src),b'JSON'),model)
    g=json.loads(src[20:20+l])
    data=src[28+l:]
    def values(i):
        a=g['accessors'][i]
        view=g['bufferViews'][a['bufferView']]
        width={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        if a['componentType']==5121 and a['type']=='VEC4':
            idx=view.get('byteOffset',0)+a.get('byteOffset',0)
            return np.frombuffer(data,'u1',a['count']*4,idx).reshape(-1,4)
        check(a['componentType']==5126 and 'byteStride' not in view,'beklenmeyen biçim')
        idx=view.get('byteOffset',0)+a.get('byteOffset',0)
        return np.frombuffer(data,'<f4',a['count']*width,idx).reshape(-1,width)
    return g,values

def rotate(q,x):
    c=np.cross(q[:,:3],x)
    return x+2*np.cross(q[:,:3],c)+2*q[:,3:]*c

solucanlar={'blood_worm': 'KanSolucani', 'cave_leech': 'MagaraSulugu', 'devsolucan': 'DevSolucan', 'earth_worm': 'ToprakSolucani', 'wood_leech': 'OrmanSulugu', 'worm': 'ZirhliSolucan'}

iskeletler={'burning_skeleton': 'YananIskelet', 'skeleton': 'Iskelet', 'skeleton_champion': 'IskeletErBasi', 'skeleton_knight': 'IskeletSovalye', 'skeleton_lord': 'IskeletBey', 'skeleton_warrior': 'IskeletSavasci'}

taslar={'mudman': 'CamurAdam', 'sand_man': 'KumAdam', 'dark_stone': 'KaraTas', 'desert_golem': 'ColGolemi', 'flame_rock': 'AtesKayasi', 'giant_golem': 'DevGolem', 'giant_rock': 'DevKaya', 'stone_golem': 'TasGolem', 'volcanic_rock': 'VolkanKayasi'}

agaclar={'titan_sapling': 'TitanFilizi', 'tree_ghost': 'AgacHayaleti', 'tree_ghost_king': 'AgacBeyi', 'tree_ghost_variant': 'KulHayaleti'}
zirhlilar={'ash_knight': 'KulSovalyesi', 'undying': 'Olumsuz'}
sazlik={'lizardman': 'Kertenkele', 'lizardman_captain': 'KertenkeleBeyi', 'lizardman_warrior': 'KertenkeleEri', 'zombie': 'Zombi', 'decayed_zombie': 'Curumus', 'rotten_eyes': 'CurukGoz'}

kediler={'machairodus': 'BuzDis', 'meganthereon': 'KocDis', 'saber_tooth': 'KilicDis', 'smilodon': 'KemikDis', 'wild_smilodon': 'YabanDis'}
kurtlar={'lycan': 'Likan', 'loup_garou': 'BozkurtSaman'}

def measure(model):
    kedi=model in kediler.values()
    surungen=model in ('Kertenkele','KertenkeleBeyi','KertenkeleEri')
    curumus=model in ('Zombi','Curumus','CurukGoz')
    yumruk=model in taslar.values() or model in agaclar.values()
    kemik=surungen or model in zirhlilar.values() or model in iskeletler.values() or model in ('Tepegoz','Karadun','Kapkacci')
    bandikut=model in kurtlar.values() or model in ('LescilBandikut','YamyamBandikut','Kurtadam')
    halka=model in solucanlar.values() and model!='MagaraSulugu'
    hero=model=='KragmirSavasci'
    akrep=model in ('FelcEden','KiskacliAkrep','Akrep')
    g,values=read(model)
    nodes=g['nodes']
    ids={n['name']:j for j,n in enumerate(nodes)}
    parents={k:i for i,n in enumerate(nodes) for k in n.get('children',[])}
    motions={a['name']:a for a in g['animations']}
    expected=base|({'SaldiriAlcak'} if hero else set())
    check(len(motions)==len(g['animations']) and set(motions)=={'Korant_'+n for n in expected},model+' klip listesi')
    check(len(g['skins'][0]['joints'])==(20 if hero else 29 if akrep else 25 if surungen or kedi else 21),model+' kemikler')
    if hero:
        check(parents[ids['SavasBaltasi']]==ids['BaltaYuvasi'],'silah bağı')
        check('Balta_Model' not in ids,'çift balta')
        for part in ['Omuz.L','Omuz.R','Eldiven.L','Eldiven.R','Orgu','Tepelik','Govde','Bacak']:
            check('skin' in nodes[ids[part]],'iskelet eksik '+part)
    else:
        check(nodes[0]['name']==model,'yanlış yaratık')
        for mesh in g['meshes']:
            for primitive in mesh['primitives']:
                pos=values(primitive['attributes']['POSITION'])
                renk=values(primitive['attributes']['COLOR_0'])
                check((renk>=0).all() and (renk<=1).all(),model+' renk sınırı')
                check(np.isfinite(pos).all() and np.max(np.abs(pos))<5,model+' ölçü dışı köşe')
    if model=='CifteIgne':
        from scipy.spatial import cKDTree
        mesh=g['meshes'][0]['primitives'][0]['attributes']
        P=values(mesh['POSITION'])
        J=values(mesh['JOINTS_0'])[:,0]
        kuyruk=np.isin(J,[10,11,12])
        govde=np.isin(J,[0,1,2,5,6,7,8,19,20])
        check(kuyruk.any() and govde.any(),'eksik kuyruk veya gövde')
    worst=0.
    for name,a in motions.items():
        channels={}
        for c in a['channels']:
            s=a['samplers'][c['sampler']]
            key=c['target']
            times=values(s['input'])[:,0]
            v=values(s['output'])
            check(len(v)==len(times) and np.all(np.diff(times)>0) and np.isfinite(v).all(),name+' anahtar')
            if key['path']=='rotation':
                check(np.abs(np.linalg.norm(v,axis=1)-1).max()<.001,name+' döndürme')
            channels[key['node'],key['path']]=v
        if not hero:
            if kemik:
                for k in ('Spine','Head','Jaw','LeftHand','RightHand','Silah'):
                    check(np.max(np.ptp(channels[ids[k],'rotation'],axis=0))>.001,model+' sabit '+k+' '+name)
                if name=='Korant_Bekleme':
                    for k in ('RightFoot','LeftFoot'):
                        check(np.max(np.abs(channels[ids[k],'translation']))<1e-6,model+' yere basma')
                eller=['RightHand']
                if model in ('IskeletErBasi','IskeletSavasci','Tepegoz','Karadun','KulSovalyesi','Olumsuz','KertenkeleBeyi'):eller.append('LeftHand')
                for el in eller:
                    for tip in ('translation','rotation'):
                        fark=channels[ids[el],tip]-channels[ids['Silah'],tip]
                        check(np.max(np.abs(fark))<1e-5,model+' sap kayması '+el+' '+name)
            if surungen:
                for k in range(1,5):
                    check(np.ptp(channels[ids['Tail'+str(k)],'rotation'],axis=0).max()>.001,model+' kuyruk')
            if curumus:
                from dovuscu import Dovuscu
                for side,(a,m,b) in zip(('Right','Left'),Dovuscu().kol):
                    def eklem(k,p):
                        return rotate(channels[ids[k],'rotation'],np.array([p]))+channels[ids[k],'translation']
                    for x,y,p in [('Spine',side+'Arm',a),(side+'Arm',side+'ForeArm',m),(side+'ForeArm',side+'Hand',b)]:
                        check(np.linalg.norm(eklem(x,p)-eklem(y,p),axis=1).max()<1e-5,model+' eklem '+x+' '+name)
                    if name=='Korant_Saldiri'+('1' if side=='Right' else '2'):
                        el=eklem(side+'Hand',b)
                        check(el[:,2].max()>.74,model+' pençe erişimi')
            if yumruk:
                from yumruk import Yumruk
                rig=Yumruk()
                def konum(k,p):
                    return rotate(channels[ids[k],'rotation'],np.array([p]))+channels[ids[k],'translation']
                for i,son in enumerate(('R','L')):
                    for uzuv,zincir in [(rig.arm[i],['Spine','Arm'+son,'Forearm'+son,'Fist'+son]),
                                          (rig.leg[i],['Hips','Thigh'+son,'Shin'+son,'Foot'+son])]:
                        for p,k,l in zip(uzuv,zincir,zincir[1:]):
                            hata=np.linalg.norm(konum(k,p)-konum(l,p),axis=1)
                            check(hata.max()<.00001,model+' eklem ayrıldı '+name+' '+k)
                    if name=='Korant_Bekleme':
                        p=rig.leg[i][2]
                        check(abs(konum('Foot'+son,p)-p).max()<.00001,model+' ayak kayması')
                    if name=='Korant_Saldiri'+str(i+1):
                        iz=konum('Fist'+son,rig.arm[i][2])
                        at=np.argmin(abs(times/times[-1]-(.45 if i==0 else .55)))
                        check(iz[at,2]>1.14 and abs(iz[at,0])<.19 and np.ptp(iz[:,2])>1.,model+' yumruk erişimi')
            if model=='Tavsan' or kedi:
                from sicrama import Sicrama
                rig=Sicrama()
                def hareket(k,p):
                    return rotate(channels[ids[k],'rotation'],np.array([p]))+channels[ids[k],'translation']
                for i,(a,m,b,*_) in enumerate(rig.legs):
                    ust,alt,ayak=rig.bones[9+3*i:12+3*i]
                    for k,l,p in [('Spine',ust,a),(ust,alt,m),(alt,ayak,b)]:
                        check(np.linalg.norm(hareket(k,p)-hareket(l,p),axis=1).max()<1.e-5,name+' ayrılan eklem '+l)
                    iz=hareket(ayak,b)
                    check(iz[:,1].min()>=.0729,name+' zeminden geçti')
                    if name=='Korant_Bekleme':check(abs(iz-b).max()<1e-5,name+' pati kaydı')
                    if name.startswith('Korant_Saldiri'):
                        t=.45 if name.endswith('1') else .55
                        x=iz[np.argmin(abs(times/times[-1]-t))]-b
                        check(x[1]>.12 and x[2]>.24,name+' sıçrama')
                for k in ('EarL','EarR','Jaw','Tail'):
                    check(np.max(np.ptp(channels[ids[k],'rotation'],axis=0))>.001,model+' sabit '+k+' '+name)
            if halka:
                for k in ('Halka7','Halka8','Halka9'):
                    check(np.max(np.abs(channels[ids[k],'translation']))<1e-6,model+' yerde kayma '+k)
                    check(np.max(np.abs(channels[ids[k],'rotation'][:,:3]))<1e-6,model+' taban döndü '+k)
                for k in ('Halka0','Spine','Head','Jaw','LeftHand','RightHand'):
                    check(np.max(np.ptp(channels[ids[k],'rotation'],axis=0))>.001,model+' sabit '+k+' '+name)
                if name.startswith('Korant_Saldiri'):
                    bas=ids['Head']
                    p=rotate(channels[bas,'rotation'],np.array([[0.,1.473,.408]]))+channels[bas,'translation']
                    i=np.argmin(abs(times/times[-1]-(.45 if name.endswith('1') else .55)))
                    check(p[i,2]>1 and np.ptp(p[:,2])>.64,name+' baş erişimi')
            if model=='MagaraSulugu':
                for k in ('Kuyruk3','Head','SolDis','SagDis','Pence5','Pence15'):
                    check(np.max(np.ptp(channels[ids[k],'rotation'],axis=0))>.001,model+' sabit '+k+' '+name)
            if bandikut or model in ('AlKanat','Dogan','CifteIgne'):
                ekler=tuple('Kuyruk'+str(i) for i in range(6)) if model=='CifteIgne' else ('WingL','WingTipL','WingR','WingTipR')
                if bandikut:ekler=tuple("Tail"+str(i) for i in range(6))
                for k in (*ekler,'Jaw','LeftHand','RightHand'):
                    check(np.max(np.ptp(channels[ids[k],'rotation'],axis=0))>.001,model+' sabit '+k+' '+name)
                if name=='Korant_Bekleme':
                    for k in ('FootL','FootR'):
                        check(np.max(np.abs(channels[ids[k],'translation']))<1e-5,model+' ayak kayması')
            if model=='CifteIgne':
                # Derinin gerçek köşelerini klip anahtarlarında ve aralarında örnekle.
                js=g['skins'][0]['joints']
                qs=np.array([channels[j,'rotation'] for j in js])
                us=np.array([channels[j,'translation'] for j in js])
                for k in range(2*len(times)-1):
                    i=k//2
                    u,q=us[:,i],qs[:,i]
                    if k%2:
                        u=(u+us[:,i+1])*.5
                        q=q+qs[:,i+1]*np.where(np.sum(q*qs[:,i+1],axis=1,keepdims=True)<0,-1.,1.)
                        q/=np.linalg.norm(q,axis=1,keepdims=True)
                    x=rotate(q[J],P)+u[J]
                    d=cKDTree(x[govde]).query(x[kuyruk],distance_upper_bound=.024)[0]
                    check(np.isinf(d).all(),name+' iğneyle gövde yakın '+str(k))
                    if name=='Korant_Saldiri2' and abs(times[i]/times[-1]-.55)<1e-5 and not k%2:
                        check(x[kuyruk,2].max()>1.,'iğne erişimi')
            for j in range(2,31 if akrep else 27 if surungen or kedi else 23):
                check((j,'rotation') in channels and (j,'translation') in channels,name+' bacak')
            if name.startswith('Korant_Saldiri'):
                t=.45 if name.endswith('1') else .55
                check(min(abs(times/times[-1]-t))<1e-5,name+' darbe saati')
            continue
        # Anahtarlar ve ara pozlarda küresel iki el farkı. Birbirine yakın
        # dönmeler için normalleştirilmiş doğrusal ara değerleme.
        def world(n):
            j=ids[n]
            x=np.zeros((len(times)*2-1,3))
            while (j,'translation') in channels:
                def between(kind):
                    v=channels[j,kind]
                    u=np.empty((len(x),v.shape[1]))
                    u[::2]=v
                    if kind=='rotation':
                        # q ve -q aynı dönüştür. Kısa yayı izlemek gerekir.
                        signs=np.where((v[:-1]*v[1:]).sum(axis=1,keepdims=True)<0,-1.,1.)
                        u[1::2]=(v[:-1]+v[1:]*signs)*.5
                    else:
                        u[1::2]=(v[:-1]+v[1:])*.5
                    return u
                q=between('rotation')
                q/=np.linalg.norm(q,axis=1,keepdims=True)
                x=rotate(q,x*between('scale'))+between('translation')
                j=parents[j]
            return x
        grip=np.linalg.norm(world('Destek')-world('SolAvuc'),axis=1)
        check(grip.max()<.0015,f'{name} tutuş {grip.max()*1000:.3f} mm')
        worst=max(worst,grip.max())
        if name.startswith('Korant_Saldiri'):
            t=.45 if name.endswith('1') else .55
            i=np.argmin(abs(times/times[-1]-t))
            pos=world('Efekt')[2*i]
            check(pos[2]>1.0 and abs(pos[0])<.11,name+' ileri uzanım')
            if name.endswith('Alcak'):check(pos[1]<1.0,'alçak hedef')
    print(model,len(motions),'klip',('en büyük tutuş farkı %.3f mm'%(worst*1000)) if hero else 'çene, silah, tutuş ve ayaklar' if kemik else 'iki ayak, kuyruk, çene ve pençeler' if bandikut else 'sarmal, boyun ve çene' if halka else '6 bacak ve 4 kuyruk halkası' if model=='MagaraSulugu' else 'çift iğne, oraklar ve sabit ayaklar' if model=='CifteIgne' else 'kanatlar, çene, pençeler ve sabit ayaklar' if model in ('AlKanat','Dogan') else '8 bacak ve 8 kuyruk eklemi' if akrep else 'dört pati, eklemler ve sıçrama' if model=='Tavsan' or kedi else 'iki ayrı yumruk, eklem ve ayak' if yumruk else 'omuz, dirsek ve pençe' if curumus else '8 çift kemikli bacak')

def savas_kaynagi():
    """Ürün kimliklerini model üretiminden ve Unity eşlemesinden ayrı oku."""
    import re
    varlik=root.parents[1]
    kaynak=Path(__file__).resolve().parents[3]/'oyun-son/models/models.json'
    web=json.loads(kaynak.read_bytes())['characters']
    liste=json.loads((varlik/'_Korant/Savas/karakter_kimlikleri.json').read_bytes())['canavarlar']
    suru=(varlik/'Scripts/Savas/Model/SuruGorunumu.cs').read_text(encoding='utf8')
    kume={'Kurt':{'wolfhound','dire_wolf','hell_hound','gloom_hound'},
          'Fare':{'bandicoot','wild_bandicoot','rabid_bandicoot'}}
    kimlik={m['id'] for m in liste if m['tur']=='quad'}
    renkler=set()
    for aile,uyeler in kume.items():
        girdiler=re.findall(r'"mob:(\w+)"\s*=>\s*new Tur\('+aile+r',([^)]+)\)',suru)
        check(len(girdiler)==len(uyeler) and {u for u,_ in girdiler}==uyeler<=kimlik,aile+' kimlikleri')
        for ad,palet in girdiler:
            renk=tuple(int(x,16) for x in palet.split(','))
            check(len(renk)==8 and all(0<=x<=0xffffff for x in renk) and renk not in renkler,ad+' UV paleti')
            renkler.add(renk)
    print('Dört ayaklılar',len(renkler),'ayrı post paleti, iki gövde')
    siniflar={'goblin':'Goblin','orc':'Trol','dark_knight':'KaraMuhafiz'}
    beklenen={}
    for u in liste:
        ad=u['anahtar']
        kayit=web.get(ad.removeprefix('mob:'))
        if kayit is None or u['tur']!='insansi':continue
        model=Path(kayit['file']).stem
        if model not in siniflar:continue
        beklenen[ad]=(siniflar[model],u['silah'])
    kod=(varlik/'Scripts/Savas/Veri/GorunumCozumu.cs').read_text(encoding='utf8')
    ozel=dict(re.findall(r'OnekMob \+ "(\w+)"\s*=>\s*"modeller/(\w+)\.glb"',kod))
    check(ozel.get('rabbit')=='Tavsan' and ozel.get('snatcher')=='Kapkacci','Tavşan ve Kapkaççı')
    check((kediler|kurtlar).items()<=ozel.items(),'Kurt ve kedi eşlemeleri')
    check((taslar|agaclar|zirhlilar|sazlik).items()<=ozel.items(),'İkinci bölge eşlemesi')
    for isim in ozel.values():check((root/(isim+'.glb')).is_file(),isim+' dosyası yok')
    ilk={x['id'] for x in liste if x['bolge']==1}
    modeller=set(ozel)|set.union(*kume.values())|{k[4:] for k in beklenen}|{'small_bandicoot'}
    check(len(ilk)==33 and ilk<=modeller,'İlk bölge eksik '+str(ilk-modeller))
    ikinci={x['id'] for x in liste if x['bolge']==2}
    check(len(ikinci)==28 and ikinci<=modeller,'İkinci bölge eksik '+str(ikinci-modeller))
    print('İlk iki bölge',len(ilk),'+',len(ikinci),'kimlik, kayıtlı model yolu veya iskelet')
    for ad,m in iskeletler.items():
        silah={'burning_skeleton':'staff','skeleton_champion':'axe'}.get(ad,'sword')
        check(any(u['id']==ad and u['silah']==silah for u in liste),ad+' silah değişti')
        check(('OnekMob + "'+ad+'" => "modeller/'+m+'.glb"') in kod,ad+' model adresi')
    for ad,m in solucanlar.items():
        check(any(u['id']==ad and u['tur']=='worm' for u in liste),ad+' türü değişti')
        check(('OnekMob + "'+ad+'" => "modeller/'+m+'.glb"') in kod,ad+' yol yanlış')
    satirlar=re.findall(r'"(mob:\w+)"\s*=>\s*\("modeller/(\w+)\.glb",\s*"(\w+)"\)',kod)
    gercek={k:(m,w) for k,m,w in satirlar}
    check(len(beklenen)==25 and len(gercek)==len(satirlar) and gercek==beklenen,
          'Gövde veya silah eşleşmesi değişti '+str(gercek.items()^beklenen.items()))
    check({w for m,w in gercek.values()}=={'sword','axe','scythe','club','dagger'},'silah kapsamı')
    print('Düşman eşlemesi',len(gercek),'kimlik',len(set(gercek.values())),'gövde ve silah birleşimi')
    for model in ('ElenthaSavasci','ElenthaAvci','ElenthaSifaci','KragmirBuyucu',*siniflar.values()):
        g,values=read(model)
        zorunlu={'idle','walk','agree','Korant_Saldiri1','Korant_Saldiri2','Korant_Vurulma','Korant_Olum'}
        if model!='ElenthaSavasci':zorunlu.update(('Korant_Buyu','Korant_Buyu2','Korant_Yay'))
        klipler=g['animations']
        check({a['name'] for a in klipler}==zorunlu and len(klipler)==len(zorunlu),model+' klip listesi')
        for yan in ('Right','Left'):
            for ek in ('Hand','ForeArm','Arm'):
                check(sum(n.get('name','').endswith(yan+ek) for n in g['nodes'])==1,model+' el zinciri '+yan+ek)
        for anim in klipler:
            hareket=set()
            for c in anim['channels']:
                s=anim['samplers'][c['sampler']]
                hedef=c['target']
                kemik=g['nodes'][hedef['node']]['name']
                if hedef['path']=='rotation':
                    q=values(s['output'])
                    check(np.allclose(np.linalg.norm(q,axis=1),1,atol=1e-4),model+' bozuk dönüş '+kemik)
                    if float(np.max(np.ptp(q,axis=0)))>.001:hareket.add(kemik)
                if hedef['path']=='translation' and kemik.endswith('Hips'):
                    check(np.max(np.ptp(values(s['output'])[:,[0,2]],axis=0))<1e-5,model+' yatay kayma')
            check(len(hareket)>=4,model+' durağan klip '+anim['name'])
        print(model,len(klipler),'klip, iki kol zinciri ve kök konumu')

if __name__=='__main__':
    for m in ['Karadul','YamyamTarantula','Tarantula','AlKanat','Dogan','FelcEden','KiskacliAkrep','Akrep','CifteIgne',*solucanlar.values(),*iskeletler.values(),'LescilBandikut','YamyamBandikut','Tepegoz','Karadun','Kurtadam','Kapkacci','Tavsan',*taslar.values(),*agaclar.values(),*sazlik.values(),*zirhlilar.values(),*kediler.values(),*kurtlar.values(),'KragmirSavasci']:measure(m)
    savas_kaynagi()
