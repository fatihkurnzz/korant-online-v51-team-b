"""Korant E006, E078, E121. Sağ el koordinatları, +Y yukarı, +Z ileri. NumPy ile GLB üretimi."""
from pathlib import Path
import json, struct, argparse
from math import sin,cos,pi,sqrt
import numpy as np

names={'E006':'Karadul','E078':'YamyamTarantula','E121':'Tarantula'}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',nargs='?',choices=names,default='E006')
code=parser.parse_args().id
name_glb=names[code]
skull=code=='E078'
fur=code=='E121'

def v(*xyz):return np.array(xyz,dtype=float)
def unit(x):return x/max(np.linalg.norm(x),1e-12)
def rgb(h):return np.power(np.array(list(bytes.fromhex(h)))/255.,2.2)
def turn(x,y):
    a,b=unit(x),unit(y)
    return unit(np.r_[np.cross(a,b),1+np.dot(a,b)])
def rot(q,p):return p+2*np.cross(q[:3],np.cross(q[:3],p)+q[3]*p)
def combine(a,b):
    return np.r_[a[3]*b[:3]+b[3]*a[:3]+np.cross(a[:3],b[:3]),a[3]*b[3]-np.dot(a[:3],b[:3])]
def quat(axis,a):return np.r_[axis*sin(a*.5),cos(a*.5)]
def mix(a,b,t):return a+(b-a)*t
def bell(t,c,w):return max(0.,1-((t-c)/w)**2)**2
def smooth(t):
    t=min(1.,max(0.,t))
    return t*t*(3-2*t)

ink='211827'; plum='42263e'; steel='67556d'; rim='ad91a1'; horn='9f7767'
if fur or skull:
    ink='211916';plum='47332c';steel='775246';rim='cf975c';horn='e4c895'
if skull:steel='665657';rim='998273'
points=[];colors=[];joints=[];indices=[[],[]]
bones=['Gogus','Head','Karin','SolDis','SagDis']
# Kapalı, değişken kalınlıklı kesitler. Her çizgi ayrı bir gerçek yüzeydir.
def sweep(b,coords,widths,col,segments=10,flat=1.,glow=False):
    track=np.array(coords,float)
    axis=unit(track[1]-track[0])
    guide=v(1,0,0) if abs(axis[0])<.85 else v(0,0,1)
    last=None
    for i,(p,r) in enumerate(zip(track,widths)):
        tangent=unit(track[min(i+1,len(track)-1)]-track[max(0,i-1)])
        other=unit(np.cross(tangent,guide));guide=unit(np.cross(other,tangent))
        start=len(points);size=segments if r>0 else 1
        base=rgb(col if isinstance(col,str) else col[i])
        for j in range(size):
            a=2*pi*j/segments
            rad=guide*cos(a)+other*sin(a)*flat
            points.append(p+rad*r)
            colors.append(base*(.78+.22*max(-1.,rad[1])) if not glow else base)
            joints.append([b,0,0,0])
        if last is not None:
            k,n=last
            for j in range(segments):
                lo,hi=k+j%n,k+(j+1)%n
                x,y=start+j%size,start+(j+1)%size
                if lo!=hi:indices[int(glow)].extend((lo,hi,x))
                if x!=y:indices[int(glow)].extend((hi,y,x))
        last=start,size

def bulb(b,p,w,h,l,col,seg=14,glow=False):
    a=np.linspace(-pi/2,pi/2,9)
    sweep(b,[p+v(0,0,l*sin(t)) for t in a],[0]+[w*cos(t) for t in a[1:-1]]+[0],col,seg,h/w,glow)
def spike(b,p,q,r,curve,col=steel):
    sweep(b,[p,mix(p,q,.09),mix(p,q,.29)+curve*.7,mix(p,q,.58)+curve,mix(p,q,.86)+curve*.55,q],
          [0,r,r*.82,r*.51,r*.19,0],[ink,col,col,steel,rim,rim],8)
def ruby(b,p,normal,w,h):
    y=unit(normal)
    sweep(b,[p-y*.032,p-y*.015,p,p+y*.012,p+y*.041,p+y*.056],
          [0,w*1.31,w*1.25,w*1.09,w*.45,0],[ink,ink,rim,ink,plum,plum],6,h/w)
    sweep(b,[p+y*.006,p+y*.024,p+y*.06,p+y*.085],[0,w,w*.56,0],
          ['530533','ad0851','ff2769','ffbac5'],6,h/w,True)
# Göğüs ve karın plakaları
bulb(0,v(0,.385,.09),.246,.207,.342,plum,20)
if fur:
    abd=v(0,.53,-.32)
    # Koyu kürk içinden çıkan çift taraflı kehribar renkli şeritler.
    bulb(2,abd,.341,.295,.417,'41332c',26)
    for j in range(3):
        z=-.195+.175*j
        for side in (-1,1):
            line=[]
            for i in range(12):
                a=i*.137
                dz=z-.056*cos(a*2.4)
                r=sqrt(1-(dz/.417)**2)
                line.append(abd+v(side*.341*r*sin(a),.295*r*cos(a),dz))
            sweep(2,line,[0,.015,.03,.035,.035,.035,.031,.026,.024,.016,.008,0],'b47842',6)
    rng=np.random.default_rng(121)
    for i in range(260):
        q=unit(rng.normal(size=3));q[1]=abs(q[1])
        a=abd+q*v(.336,.289,.412)
        p=a+.036*q+v(0,.004,-.061)
        sweep(2,[a-.017*q,a,p],[0,.011,0],['463023',rng.choice(['51382d','81523a','573b2f']),'ad7651'],4)
else:
    for i in range(3):
        z=-.122+i*.159
        sweep(0,[v(0,.416,z+d) for d in (-.09,-.055,.021,.095,.105,.119)],
              [0,.185,.24-i*.012,.225-i*.012,.215-i*.012,0],[ink,plum,steel,plum,rim,ink],18,.84)
    abd=v(0,.635,-.343)
    bulb(2,abd,.356,.352,.408,'472d24' if skull else '301d36',24)
    # Üst üste binen, konik uçlu kitin kaburgalar.
    for side in (-1,1):
        for j in range(4):
            ridge=[]
            for i in range(11):
                t=i*.1
                a=.12+1.84*t
                lat=.96-.44*j-.18*sin(pi*t)+.105*sin(pi*2*t)
                ridge.append(abd+v(side*.355*cos(lat)*sin(a),.351*cos(lat)*cos(a),.407*sin(lat)))
            sweep(2,ridge,[0,.026,.039,.047,.048,.043,.037,.033,.023,.015,0],
                  [ink,plum,steel,plum,steel,plum,steel,rim,steel,plum,ink],7)
        # Çene yönüne bakan zırh oyması
        for j in range(2):
            track=[]
            for i in range(12):
                a=.17+i*.134
                lat=1.18+.19*j+.065*sin(2.*a)
                track.append(abd+v(side*.36*cos(lat)*sin(a),.355*cos(lat)*cos(a),.411*sin(lat)))
            sweep(2,track,[0,.012,.018,.019,.018,.014,.016,.015,.012,.011,.009,0],
                'ab815b' if skull else '9a537f',7)
    for side in (-1,1):
        for i in range(3):
            t=i*.19
            p=abd+v(side*(.165+.064*i),.18-.084*i,.064-t)
            bulb(2,p,.122,.143,.203,'573929' if skull else '593048',12)
            spike(2,p+v(side*.017,.022,.04),p+v(side*.139,.146,-.178),.083,v(side*.018,-.018,.016))
        spike(2,abd+v(side*.17,.19,.02),abd+v(side*.318,.411,-.115),.073,v(side*.042,-.033,0))
        for j in range(3):
            z=.19-j*.152
            sweep(2,[abd+v(side*x,y,z-.12*x) for x,y in [(0,.328),(.06,.339),(.15,.32),(.225,.274),(.273,.218)]],
                  [0,.027,.034,.018,0],[ink,rim,steel,rim,ink],8)
        for j in range(2):
            spike(2,abd+v(side*.075,-.08,-.313),abd+v(side*.11,-.18,-.50+j*.022),.034,v(0,.024,0),horn)
    if skull:
        for j in range(3):
            p=abd+v(0,.325,.12-j*.151)
            spike(2,p-v(0,.054,0),p+v(0,.134,-.105),.057,v(0,.028,-.011),horn)
    else:
        ruby(2,abd+v(0,.254,.257),v(0,.78,.64),.111,.143)
        ruby(2,abd+v(0,.171,-.325),v(0,.43,-1),.048,.108)
if fur or skull:
    head=v(0,.428,.322)
    bone='e0ca9e'
    if skull:
        bulb(1,head,.21,.19,.19,bone,18)
        bulb(1,head+v(0,-.15,.1),.122,.13,.068,ink,14)
        bulb(1,head+v(0,-.081,.131),.115,.053,.087,bone,14)
        bulb(1,head+v(0,-.243,.122),.115,.059,.075,bone,14)
    else:
        bulb(1,head,.224,.151,.167,'734633',18)
    for side in (-1,1):
        def at(x,y,z):return head+v(side*x,y,z)
        b=3+(side==1)
        if skull:
            bulb(1,at(.088,.001,.147),.072,.06,.035,ink,12)
            bulb(1,at(.09,-.003,.173),.033,.022,.021,'ff2522',10,True)
            bulb(1,at(.016,-.052,.202),.016,.027,.012,ink,10)
            spike(1,at(.008,.023,.17),at(.206,.112,.093),.047,v(0,.011,.027),bone)
            sweep(1,[at(*p) for p in [(.125,.04,.012),(.153,.093,.008),(.214,.142,.019),(.261,.20,.052),(.272,.264,.108),(.251,.325,.124)]],
                  [0,.066,.05,.034,.016,0],[ink,'986d47',horn,'ae8051',horn,bone],12)
            for i in range(4):
                x=.014+i*.022
                spike(1,at(x,-.088,.19),at(x,-.147,.213),.014,v(0,0,.006),bone)
                spike(1,at(x,-.243,.17),at(x,-.194,.195),.014,v(0,0,.006),bone)
            spike(b,at(.084,-.049,.157),at(.068,-.195,.224),.024,v(side*.011,0,.016),bone)
        else:
            for x,y,z,r in [(.04,.067,.155,.032),(.102,.072,.123,.021),(.026,.021,.168,.014),(.076,.024,.156,.014)]:
                p=at(x,y,z)
                bulb(1,p,r*1.2,r*1.2,r,ink,9)
                bulb(1,p+v(0,0,.009),r*.82,r*.82,r,'fa9823',9,True)
            bulb(b,at(.066,-.102,.164),.061,.103,.063,'542e24')
            spike(b,at(.067,-.154,.176),at(.018,-.26,.206),.025,v(.018*side,0,.019),ink)
        sweep(b,[at(*p) for p in [(.107,-.02,.059),(.137,-.064,.095),(.178,-.124,.156),(.171,-.158,.182),(.146,-.191,.202),(.105,-.217,.21)]],
              [0,.041,.029,.025,.014,0],[ink,steel,plum,rim,plum,ink],8)
else:
    head=v(0,.40,.353)
    bulb(1,head,.205,.164,.165,'33263f',20)
    ruby(1,head+v(0,.112,.109),v(0,.46,1),.03,.049)
    for side in (-1,1):
        def front(x,y,z):return head+v(x*side,y,z)
        bulb(1,front(.085,.005,.062),.107,.098,.089,steel)
        for i in range(3):
            p=front(.074+i*.039,.014+i*.029,.152-i*.022)
            bulb(1,p,.044-i*.01,.034-i*.007,.027,ink,10)
            bulb(1,p+v(0,.003,.017),.029-i*.007,.021-i*.006,.018,'d95aff',10,True)
        spike(1,front(.012,.036,.173),front(.236,.142,.028),.044,v(0,.008,.011))
        sweep(1,[front(*p) for p in [(.10,.061,.017),(.12,.101,.04),(.162,.164,.06),(.187,.22,.045),(.174,.29,.003),(.15,.338,-.027)]],
              [0,.06,.05,.037,.019,0],[ink,horn,'553b3e',horn,steel,rim],10)
        fang=3+(side==1)
        sweep(fang,[front(*p) for p in [(.065,-.012,.095),(.078,-.063,.152),(.087,-.108,.18),(.078,-.154,.20),(.04,-.214,.186),(.014,-.229,.156)]],
              [0,.04,.039,.026,.01,0],[ink,plum,horn,horn,'e1be92',rim],10)
        spike(fang,front(.123,-.047,.039),front(.19,-.15,.207),.034,v(.029*side,-.024,0))
        spike(fang,front(.187,-.141,.19),front(.117,-.244,.233),.025,v(.017*side,-.02,0))
        for i in range(2):
            spike(1,front(.012+.023*i,-.055,.147),front(.009+.019*i,-.123,.164),.014,v(0,0,.004),horn)
# Her bacağın çıkış, diz ve uç koordinatları. Bacaklar birbirlerinin izini kesmez.
legs=[]
for side in (-1,1):
    for i,(z,x,kz,ky,tx,tz) in enumerate([
        (.281,.424,.50,.55,.507,.794),(.166,.575,.267,.605,.803,.425),
        (.021,.609,-.115,.634,.841,-.264),(-.087,.515,-.367,.676,.634,-.765)]):
        a=v(side*.166,.337,z);k=v(side*x,ky,kz);t=v(side*tx,.002,tz)
        b=len(bones);bones.extend([f'Kok{b}',f'Pence{b}'])
        legs.append((a,k,t,b,(i+(side==1))%2))
        sweep(b,[mix(a,k,c) for c in (0,.074,.18,.29,.68,.90,1)],
              [0,.067,.073,.043,.038,.054,0],[ink,steel,plum,ink,plum,steel,ink],9)
        bulb(b,k,.061,.061,.065,plum,9)
        if not fur:spike(b,k+v(-side*.056,-.004,.01),k+v(side*.081,.14,-.065),.056,v(side*.026,-.018,.01))
        bend=v(.04*side,.014,0)
        def arc(c):return mix(k,t,c)+bend*sin(c*pi)
        sweep(b+1,[arc(c) for c in (-.015,.03,.09,.135,.25,.40,.44,.48,.53,.59,.81,.94,1)],
              [0,.047,.072,.06,.041,.032,.046,.028,.043,.046,.027,.013,0],
              [ink,ink,rim,steel,plum,plum,steel,ink,rim,steel,plum,steel,rim],9,.86)
        if fur:
            for j in range(15):
                c=rng.uniform(.14,.79)
                p=arc(c)
                vec=unit(v(side,rng.uniform(-.4,.4),rng.uniform(-1.,1.)))
                sweep(b+1,[p+.022*vec,p+.042*vec,p+.079*vec-v(0,.041,.013)],[0,.011,0],steel,4)
            continue
        for c in (.1,.56,.76):
            p=arc(c)
            spike(b+1,p,p+v(.079*side,.091,-.034)*(1-c*.62),.026,v(.01*side,0,0))

# Tek deri, rijit kitin parçaları. İki çizim grubu aynı kemikleri kullanır.
buf=bytearray()
doc=dict(asset=dict(version='2.0',generator='Korant V51 / '+code),scene=0,
         scenes=[dict(nodes=[0,1])],nodes=[dict(name=name_glb,mesh=0,skin=0),dict(name='Iskelet',children=list(range(2,len(bones)+2)))],
         bufferViews=[],accessors=[],animations=[])
doc['nodes'].extend(dict(name=n) for n in bones)
def data(values,kind='VEC3',ctype=5126,bounds=False):
    ar=np.array(values,dtype={5126:'<f4',5123:'<u2',5121:'u1'}[ctype])
    assert np.isfinite(ar).all()
    view=dict(buffer=0,byteOffset=len(buf),byteLength=ar.nbytes)
    acc=dict(bufferView=len(doc['bufferViews']),componentType=ctype,count=len(ar),type=kind)
    if bounds:
        acc.update(min=np.atleast_1d(ar.min(axis=0)).tolist(),max=np.atleast_1d(ar.max(axis=0)).tolist())
    buf.extend(ar.tobytes());buf.extend(bytes(-len(buf)%4))
    doc['bufferViews'].append(view);doc['accessors'].append(acc)
    return len(doc['accessors'])-1
pos=np.array(points)
normal=np.zeros_like(pos)
for group in indices:
    tri=np.reshape(group,(-1,3))
    p,q,r=pos[tri].transpose(1,0,2)
    n=np.cross(q-p,r-p)
    assert np.linalg.norm(n,axis=1).min()>1e-10
    for ix in tri.T:np.add.at(normal,ix,n)
normal/=np.linalg.norm(normal,axis=1,keepdims=True)
attr=dict(POSITION=data(pos,bounds=True),NORMAL=data(normal),COLOR_0=data(colors),
          JOINTS_0=data(joints,'VEC4',5121),WEIGHTS_0=data([[1,0,0,0]]*len(pos),'VEC4'))
prims=[dict(attributes=attr,indices=data(g,'SCALAR',5123),material=i) for i,g in enumerate(indices)]
for idx in attr.values():doc['bufferViews'][doc['accessors'][idx]['bufferView']]['target']=34962
for prim in prims:doc['bufferViews'][doc['accessors'][prim['indices']]['bufferView']]['target']=34963
doc['meshes']=[dict(name=name_glb+'_Kabuk',primitives=prims)]
doc['materials']=[dict(name='Kitin',pbrMetallicRoughness=dict(metallicFactor=.06 if fur else .30,roughnessFactor=.78 if fur else .38)),
                  dict(name='Kristal',emissiveFactor=[.5,.16,.018] if fur else [.33,.015,.105],pbrMetallicRoughness=dict(metallicFactor=.12,roughnessFactor=.24))]
doc['skins']=[dict(joints=list(range(2,len(bones)+2)),skeleton=1,
                   inverseBindMatrices=data([np.eye(4).reshape(-1)]*len(bones),'MAT4'))]
def pose(name,t):
    # Duruş süresi oyun çizelgesi tarafından ölçeklenir. İki çapraz dörtlü dönüşümlü basar.
    die=smooth((t if name=='Olum' else 1-t)/.87) if name in ('Olum','Dirilme') else 0
    hit=bell(t,.35,.32) if name=='Vurulma' else 0
    strike=name=='Saldiri2'
    contact=.55 if strike else .45
    jump=bell(t,contact,.19 if strike else .15) if name.startswith('Saldiri') else 0
    wind=bell(t,.23,.20) if name.startswith('Saldiri') else 0
    cast=bell(t,.45,.39) if name=='Buyu' else 0
    victory=(bell(t,.32,.275)+.69*bell(t,.69,.25)) if name=='Zafer' else 0
    ready=bell(t,.49,.42) if name=='Hazirlik' else 0
    up=cast+.8*victory+.54*ready
    phase=t*2*pi
    run=name=='Giris'
    breathe=sin(phase)*(1-die)
    # Isırıkta öne hamle, ağır darbede önce yükselip ön iki pençeyle yere iniş.
    rear=bell(t,.335,.245) if strike else 0
    delta=v(.039*hit-.036*rear,.015*breathe-.164*die+.071*up-.04*wind+.130*rear+(-.043 if strike else .047)*jump,
            .197*jump-.065*wind-.107*hit)
    nod=.085*breathe+.14*jump-.35*up-.47*rear+.34*die
    hq=quat(v(1,0,0),nod)
    rotors=[(delta,v(0,0,0,1)),(head+delta-rot(hq,head),hq)]
    aq=quat(v(1,0,0),.047*breathe+.17*wind-.17*cast-.20*die)
    rotors.append((abd+delta-rot(aq,abd),aq))
    for side in (-1,1):
        p=head+v(.06*side,-.05,.09)
        q=combine(hq,quat(v(0,0,1),side*(.09*breathe+.55*wind+.39*up-.10*jump)))
        rotors.append((head+delta+rot(hq,p-head)-rot(q,p),q))
    for a,k,tip,b,offset in legs:
        u=(t+.5*offset)%1
        lift=max(0.,sin(u*2*pi))**2 if run else 0
        step=-.125*cos(u*2*pi) if run else 0.
        curl=die*.38
        toe=tip+v(-tip[0]*curl,lift*.128+.085*die,step-tip[2]*curl)
        if b in (5,13):
            lift=rear+.64*cast+.76*victory+.26*ready
            toe+=v(np.sign(tip[0])*(.091*lift-.13*jump),.421*lift+.057*jump,.123*lift+.242*jump)
        hip=a+delta
        # İki kemik için sabit uzunluklu ters kinematik. Diz dışarı ve yukarı bükülür.
        L=np.linalg.norm(k-a);M=np.linalg.norm(tip-k);r=unit(toe-hip)
        dist=min(L+M-.00001,max(abs(L-M)+.00001,np.linalg.norm(toe-hip)))
        x=(L*L-M*M+dist*dist)/(2*dist)
        pole=unit(k-a-r*np.dot(k-a,r))
        knee=hip+r*x+pole*sqrt(max(0.,L*L-x*x))
        q=turn(k-a,knee-hip);s=turn(tip-k,toe-knee)
        rotors.extend([(hip-rot(q,a),q),(knee-rot(s,k),s)])
        assert np.linalg.norm(knee+rot(s,tip-k)-toe)<.0001,(name,b,t)
    return rotors
for name,duration in [('Bekleme',2.2),('Hazirlik',.63),('Giris',.52),('Saldiri1',.75),('Saldiri2',.86),
                      ('Buyu',1.06),('Vurulma',.48),('Olum',.98),('Dirilme',1.),('Zafer',1.3)]:
    steps=max(18,round(30*duration))
    ts=np.linspace(0,1,steps+1)
    if name.startswith('Saldiri'):
        at=.55 if name=='Saldiri2' else .45
        ts[np.argmin(abs(ts-at))]=at
    samples=[pose(name,t) for t in ts]
    time=data(ts*duration,'SCALAR',bounds=True)
    anim=dict(name='Korant_'+name,samplers=[],channels=[])
    for b in range(len(bones)):
        for i,key in enumerate(['translation','rotation']):
            vals=[s[b][i] for s in samples]
            anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=b+2,path=key)))
            anim['samplers'].append(dict(input=time,output=data(vals,'VEC4' if i else 'VEC3')))
    doc['animations'].append(anim)
doc['buffers']=[dict(byteLength=len(buf))]
src=json.dumps(doc,separators=(',',':')).encode()
src+=b' '*(-len(src)%4)
glb=struct.pack('<4sIII4s',b'glTF',2,len(src)+len(buf)+28,len(src),b'JSON')+src+struct.pack('<I4s',len(buf),b'BIN\0')+buf
out=Path(__file__).resolve().parents[2]/'KorantKesit/Assets/StreamingAssets/modeller'/(name_glb+'.glb')
out.write_bytes(glb)
print(name_glb,len(points),'vertices',sum(map(len,indices))//3,'triangles',len(bones),'bones',len(glb),'bytes')
