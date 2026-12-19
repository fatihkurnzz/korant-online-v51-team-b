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

def measure(model):
    kemik=model in iskeletler.values() or model in ('Tepegoz','Karadun')
    bandikut=model in ('LescilBandikut','YamyamBandikut','Kurtadam')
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
    check(len(g['skins'][0]['joints'])==(20 if hero else 29 if akrep else 21),model+' kemikler')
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
                if model in ('IskeletErBasi','IskeletSavasci','Tepegoz','Karadun'):eller.append('LeftHand')
                for el in eller:
                    for tip in ('translation','rotation'):
                        fark=channels[ids[el],tip]-channels[ids['Silah'],tip]
                        check(np.max(np.abs(fark))<1e-5,model+' sap kayması '+el+' '+name)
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
            for j in range(2,31 if akrep else 23):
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
    print(model,len(motions),'klip',('en büyük tutuş farkı %.3f mm'%(worst*1000)) if hero else 'çene, silah, tutuş ve ayaklar' if kemik else 'iki ayak, kuyruk, çene ve pençeler' if bandikut else 'sarmal, boyun ve çene' if halka else '6 bacak ve 4 kuyruk halkası' if model=='MagaraSulugu' else 'çift iğne, oraklar ve sabit ayaklar' if model=='CifteIgne' else 'kanatlar, çene, pençeler ve sabit ayaklar' if model in ('AlKanat','Dogan') else '8 bacak ve 8 kuyruk eklemi' if akrep else '8 çift kemikli bacak')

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
    for m in ['Karadul','YamyamTarantula','Tarantula','AlKanat','Dogan','FelcEden','KiskacliAkrep','Akrep','CifteIgne',*solucanlar.values(),*iskeletler.values(),'LescilBandikut','YamyamBandikut','Tepegoz','Karadun','Kurtadam','KragmirSavasci']:measure(m)
    savas_kaynagi()
