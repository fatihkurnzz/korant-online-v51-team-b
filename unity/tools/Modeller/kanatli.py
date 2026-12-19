"""E020 Al Kanat, E042 Doğan, E119 Çifte İğne. +Y yukarı, +Z burun. İki kanat eklemi, çene, pençeler ve kuyruk."""
from math import sin,cos,pi
import argparse
import numpy as np
from savas_agi import v,unit,rgb,mix,atolye,yaz,rot

from kabuk import kabartma
ordu={'E095':'AlEjderYavru','E044':'TasIblis','E058':'Harpi','E059':'HarpiKralice','E092':'KuzgunHarpi'}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',choices=['E020','E042','E119','E062',*ordu])
code=parser.parse_args().id
hornet=code=='E062'
sting=code=='E119' or hornet
red=code!='E042'
model='Esekarisi' if hornet else 'CifteIgne' if sting else 'AlKanat' if red else 'Dogan'
bones=['Spine','Head','Jaw','Tail0','Tail1','LeftArm','LeftForeArm','RightArm','RightForeArm',
       'WingL','WingTipL','WingR','WingTipR','ThighL','KneeL','FootL','ThighR','KneeR','FootR','LeftHand','RightHand']
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
dark,low,skin,hi,bright=(('26131c','531f2b','91343c','b4514c','d38064') if red else
                         ('1b1618','382e2d','5c4840','846754','b08c69'))
bone='dec59a' if red else 'a78563'
horn='55322c' if red else '443635'
if sting:
    dark,low,skin,hi,bright='171419','312829','544846','807371','cbb799'
    bone,horn='ab9579','534439'
    tail=[3,4,9,10,11,12]
    for i,b in enumerate(tail):bones[b]='Kuyruk'+str(i)
if hornet:
    bones+=['WingL','WingR','WingRearL','WingRearR']
    dark,low,skin,hi,bright='161417','372829','564039','99613A','D9A851'
black='150e14'
gold='e9b550'
X,Y,Z=np.eye(3)
harpy=code in ('E058','E059','E092')
statue=code=='E044'
hatch=code=='E095'
queen=code=='E059'
raven=code=='E092'
if code in ordu:
    model=ordu[code]
    red=statue or hatch
    dark,low,skin,hi,bright={
        'E095':('2b1417','6d2424','a33627','da5934','dbb27c'),
        'E044':('231e1d','433d39','625f5e','91877a','bbb1a1'),
        'E058':('19161f','322c36','524950','786660','b69c85'),
        'E059':('1b101b','45162b','803143','b65660','e1ae66'),
        'E092':('100f1b','262535','3b3d52','636d88','babdd4')}[code]
    bone,horn=(skin,low) if hatch else (bright,low)
    plate=kabartma(points,colors,joints,indices)
    metal=(dark,'302834','49424b','736675',bright) if queen else (dark,low,skin,hi,bright)
    light='ff5c14' if statue else 'ffa94c' if code=='E058' else 'ff48aa' if queen else 'b261ff'

if harpy:
    # Kanat ve kuyruk renkleri gövdenin plakalarına taşınmasın.
    telek=(dark,low,skin,hi,bright)
    metal={
        'E058':('17131a','292328','493f40','7e6b5b','c5a379'),
        'E059':('121017','26202a','443d43','877a6a','efc576'),
        'E092':('10111b','242735','363c52','71788e','c5cbe2')}[code]
    dark,low,skin,hi,bright=metal
    horn=low
    boyun=v(0,.174,-.139)
    light='f47fc1' if queen else light

def blade(b,a,d,w,curve,paint,flat=.52,seg=8):
    sweep(b,[a,a+d*.12+curve*.37,a+d*.41+curve,a+d*.75+curve*.8,a+d],
          [0,w*.78,w,w*.52,0],paint,seg,flat)

def claw(b,a,d,w,curve,color=horn):
    sweep(b,[a,a+d*.12,a+d*.36+curve*.72,a+d*.64+curve,a+d*.9+curve*.55,a+d],
          [0,w,w*.79,w*.58,w*.19,0],[dark,color,color,low,horn,bright],8)

def plume(b,p,d,w,side,base=skin):
    blade(b,p,d,w,side,[low,base,hi,base,dark],.27)

# Leğen, karın, göğüs ve öne uzanan omuz kuşağı
if harpy:
    # Çelik korse ve yüksek yaka. Başı geriye alarak alt çeneyi göğüs üzerinden kaldır.
    sweep(0,[v(0,y,z) for y,z in [(.628,-.08),(.73,-.08),(.821,-.062),(.967,-.031),
        (1.071,.012),(1.19,.043),(1.288,.05),(1.34,.047),(1.409,.055),(1.518,.11),(1.578,.15)]],
        [0,.185,.212,.15,.177,.241,.267,.25,.107,.087,0],
        [dark,low,skin,low,skin,skin,hi,skin,low,low,dark],22,.773)
    for y,r in [(1.388,.159),(1.43,.129),(.843,.216)]:
        z=.051 if y>1 else -.063
        sweep(0,[v(0,y+dy,z) for dy in [-.047,-.02,.01,.019,.043]],
              [0,r*.93,r,r*1.017,0],[dark,skin,hi,bright,low],20,.81)
else:
    sweep(0,[v(0,y,z) for y,z in [(.63,-.08),(.73,-.08),(.83,-.06),(.955,-.048),(1.06,0),(1.19,.05),(1.32,.075),(1.4,.1),(1.48,.115)]],
          [0,.191,.223,.184,.26,.338,.35,.237,0],[dark,low,skin,low,skin,skin,hi,skin,low],24,.7)
    sweep(0,[v(0,1.18,-.05),v(0,1.32,.022),v(0,1.43,.15),v(0,1.45,.26),v(0,1.38,.35)],[0,.243,.196,.143,0],skin,18)
    for n in range(6):
        y=1.465-n*.118
        z=.12-n*.069 if n<3 else -.085
        for i in (-1,0,1):
            blade(0,v(i*.081,y,z),v(i*.05,.115,-.197),.077,v(0,.026,0),[low,hi,skin,low,dark])
# Baş, gaga veya kemik maske
if harpy:
    face='ddc1bc' if queen else 'be9482' if not raven else '292938'
    # Yatay yüz kesitleri. Çene, dudak yolu, elmacık kemikleri ve alın aynı ağda.
    rows=[(1.306,.392,0,0),(1.318,.373,.045,.061),(1.341,.359,.073,.082),
          (1.368,.352,.088,.096),(1.397,.348,.104,.102),(1.42,.345,.119,.109),
          (1.439,.341,.123,.111),(1.458,.339,.121,.112),(1.482,.332,.126,.121),
          (1.509,.317,.128,.128),(1.555,.303,.12,.134),(1.596,.29,.105,.103),(1.646,.276,0,0)]
    start=len(points)
    sweep(1,[v(0,y,z) for y,z,w,h in rows],[w for y,z,w,h in rows],face,32,1)
    k=start
    for y,z,w,h in rows:
        if not w:
            k+=1
            continue
        for j in range(32):
            x=points[k][0]
            depth=z+h*sin(j*pi/16)
            if depth>z:
                t=abs(x)
                cheek=np.exp(-((t-.068)/.037)**2-((y-1.414)/.028)**2)
                socket=np.exp(-((t-.053)/.037)**2-((y-1.451)/.016)**2)
                depth+=.012*cheek-.009*socket
                colors[k]=rgb(face)*(.98-.36*socket-.13*cheek)
            points[k]=v(x,y,depth)
            k+=1
    if raven:
        sweep(1,[v(0,1.48,.38),v(0,1.446,.437),v(0,1.403,.513),v(0,1.331,.56),v(0,1.245,.521)],
              [0,.069,.056,.031,0],[dark,hi,skin,low,black],10)
        blade(2,v(0,1.365,.392),v(0,-.053,.137),.042,v(0,0,.003),low)
    else:
        sweep(1,[v(0,y,z) for y,z in [(1.479,.436),(1.45,.445),(1.418,.459),
                (1.4,.471),(1.393,.469),(1.385,.449)]],[0,.012,.014,.019,.016,0],face,14,.93)
        for side in [-1,1]:
            bulb(1,v(side*.014,1.395,.46),.011,.008,.011,face,10)
            bulb(1,v(side*.013,1.391,.466),.005,.003,.006,'563633',8)
        bulb(2,v(0,1.366,.446),.036,.007,.009,'59212a',14)
        bulb(2,v(0,1.357,.444),.029,.006,.009,'a44956',14)
    # Saç kökleri alnı çevreleyip enseye döner. Tepelik doğrudan kafatasına oturur.
    bulb(1,v(0,1.526,.268),.143,.127,.153,dark,18)
    for j in range(-5,6):
        r=abs(j)/5
        a=v(.022*j,1.515+.024*r,.433-.055*r)
        sweep(1,[a,a+v(0,.037,-.002),v(.025*j,1.61-.037*r,.394-.053*r),
                v(.023*j,1.669-.046*r,.274),v(.026*j,1.609-.076*r,.164),v(.035*j,1.461-.062*r,.087)],
              [0,.028,.035,.039,.044,0],[black,dark,low,skin,dark,black],10,.85)
    # Alınlık saç diplerini kapatır. Ön sırada taşın oturduğu ayrı bir yuva vardır.
    rim=bright if queen else hi
    for side in (-1,1):
        sweep(1,[v(side*x,y,z) for x,y,z in [(0,1.489,.435),(.011,1.506,.458),
                (.058,1.534,.441),(.105,1.549,.401),(.134,1.55,.349),(.143,1.542,.293),(.129,1.517,.207)]],
              [0,.026,.032,.037,.042,.036,0],[dark,rim,skin,rim,skin,rim,low],9,.62,guide=Y)
    plate(0,v(0,1.243,.288),Z,Y,.073,.14,.053,metal)
    bulb(0,v(0,1.252,.332),.022,.031,.016,light,8,True)
    if queen or raven:
        for j in range(-2,3):
            a=v(.05*j,1.495+.011*abs(j),.451-.021*abs(j))
            d=v(.038*j,.315-.024*abs(j),-.05)
            blade(1,a,d,.027,v(-.021*j,.005,.015),[low,bright,skin,hi,bright],.6)
        plate(1,v(0,1.552,.462),Z,Y,.046,.062,.021,metal)
        bulb(1,v(0,1.548,.478),.016,.025,.012,light,10,True)
    for j in range(4):
        plate(0,v(0,1.13-.09*j,.182-.035*j),Z,Y,.147-.011*j,.122,.048,metal)
        plate(0,v(0,1.15-.096*j,-.16-.033*j),-Z,Y,.167-.008*j,.119,.045,metal)
else:
    sweep(1,[v(0,1.44,.147),v(0,1.458,.224),v(0,1.437,.326),v(0,1.407,.41),v(0,1.38,.482),v(0,1.363,.512)],
          [0,.16,.156,.128,.073,0],bone if red else skin,20,.91)
    if red:
        bulb(1,v(0,1.334,.414),.104,.085,.09,black)
        sweep(2,[v(0,1.338,.295),v(0,1.292,.374),v(0,1.257,.451),v(0,1.271,.49)],[0,.096,.073,0],bone,12,.47)
        for j in range(-3,4):
            x=j*.022
            claw(1,v(x,1.383,.498-abs(x)*.34),v(0,-.051,.005),.012,v(0,0,.005),bone)
            claw(2,v(x,1.255,.463-abs(x)*.22),v(0,.058,.005),.011,v(0,0,.004),bone)
    else:
        sweep(1,[v(0,1.385,.415),v(0,1.391,.472),v(0,1.367,.523),v(0,1.322,.553),v(0,1.263,.541)],
              [0,.076,.054,.029,0],[hi,gold,'ab7a43','5e5050',black],12,.92)
        blade(2,v(0,1.353,.36),v(0,-.052,.172),.054,v(0,-.018,0),horn)
        for j in range(-3,4):
            plume(1,v(j*.021,1.496,.428),v(j*.038,.178-abs(j)*.016,-.246),.047,v(0,.04,0),hi)

# Kuyruk telekleri veya eklemli plakalar
if sting:
    spine=[v(0,y,z) for y,z in [(.81,-.105),(.887,-.481),(1.083,-.762),
           (1.488,-.853),(1.913,-.803),(2.173,-.594),(2.244,-.218)]]
    for i,b in enumerate(tail):
        a,end=spine[i:i+2]
        d=end-a
        r=.17-.012*i
        outer=unit(v(0,-d[2],d[1]))
        bulb(b,a,r*.78,r*.81,r*.81,low,12)
        for j in range(2):
            mid=a+d*(.5*j)
            sweep(b,[mid+d*u for u in (-.17,-.018,.061,.319,.501,.566,.669)],
                   [0,r*.69,r*.81,r*.92,r,r*.92,0],[dark,low,skin,skin,hi,bright,dark],14)
            for sign in (-1,1):
                plate=mid+d*.26+X*sign*r*.74
                blade(b,plate,outer*r+d*.37+sign*X*.047,r*.285,outer*.017,[dark,hi,bright,hi,low])
                bulb(b,plate+X*sign*r*.145,.013,.016,.013,'bd221c',8,True)
    for sign in ((0,) if hornet else (-1,1)):
        a=spine[-1]+v(sign*.064,0,-.082)
        d=v(sign*.069,-.034,.751 if hornet else .631)
        sweep(tail[-1],[a+d*u for u in (-.084,.032,.102,.189,.231,.337)],
               [0,.087,.102,.085,.106,0],[dark,low,hi,skin,bright,low],12)
        sweep(tail[-1],[a+d*u for u in (.154,.32,.42,.51,.615,.99)],
               [0,.064,.106,.068,.05,0],[dark,'963124','ff7461','cd211e','a41d21','ffe2c4'],6,.81,True)
        claw(tail[-1],a+d*.15,v(.046*sign,.147,-.146),.046,v(0,.004,-.022),hi)
elif red:
    for n in range(2):
        sweep(3+n,[v(0,.8,-.074),v(0,.756,-.189),v(0,.639,-.405),v(.045,.57,-.61),v(.068,.533,-.702)] if n==0 else
              [v(.022,.57,-.545),v(.046,.562,-.628),v(.156,.561,-.797),v(.36,.643,-.932),v(.472,.763,-.954)],
              [0,.138,.099,.075,0] if n==0 else [0,.074,.057,.036,0],skin,12)
        for k in range(4):
            p=v(0,.83-.055*k,-.215-.12*k) if not n else v(.05+.079*k,.596+.017*k,-.64-.078*k)
            claw(3+n,p,v(.016,.103-k*.012,-.123),.043,v(0,.013,0),hi)
else:
    for k in range(-5,6):
        if harpy:
            blade(3+(k>0),v(.017*k,.85,-.131),v(k*.071,-.677+abs(k)*.064,-.561),
                  .087,v(0,.044,-.065),[telek[i] for i in (0,2,1,2,0)],.35)
            continue
        plume(3+(k>0),v(.015*k,.82,-.12),v(k*.066,-.376+abs(k)*.023,-.645),.084,v(0,.024,.015))

for side in range(2):
    s=1-2*side
    def p(x,y,z):return v(s*x,y,z)
    arm=5+side*2
    fore=arm+1
    hand=19+side
    wing=9+side*2
    tip=wing+1
    leg=13+side*3
    shin=leg+1
    foot=leg+2
    if hatch:
        # Alın mahmuzu, geriye taranmış dikenler ve burun çıkıntısı
        for j in range(5):
            a=p(.078+.009*j,1.516-.037*j,.341-.017*j)
            claw(1,a,p(.109,.153-.024*j,-.251),.057,p(.026,-.027,.004),skin)
        for j in range(7):
            a=p(.104,1.303-.079*j,.165-.042*j)
            plate(0,a,p(.62,0,1),Y,.069,.086,.043,(dark,low,skin,hi,bright))
        claw(1,p(.058,1.371,.444),p(.008,.061,.087),.027,p(.005,-.004,.007),hi)
        bulb(1,p(.049,1.355,.505),.057,.04,.069,skin,12)
        bulb(1,p(.041,1.369,.567),.018,.013,.009,dark,10)
        bulb(2,p(.036,1.302,.426),.029,.018,.056,'ff8626',10,True)
        claw(4,p(.345,.657,-.921),p(.248,.311,.093),.061,p(.019,.045,-.016),skin)
    # Göz yuvası ve alın çıkıntısı
    if harpy:
        for lit in (False,True):
            q=.006 if lit else 0
            centre=.449 if raven else .446
            sweep(1,[p(x,y,z+q) for x,y,z in [(.018,1.447,centre),(.034,1.445,centre+.004),
                    (.052,1.446,centre),(.071,1.45,centre-.008),(.092,1.462,centre-.019)]],
                  [0,.007,.01,.008,0] if lit else [0,.013,.016,.014,0],light if lit else black,10,.63,lit,guide=Y)
        blade(1,p(.006,1.456,.461),p(.116,.046,-.072),.016,p(.015,-.004,.018),[low,black,dark,low,dark])
        blade(1,p(.103,1.4,.343),p(.106,.165,-.061),.041,p(.016,0,.006),face)
        if not queen:
            claw(1,p(.104,1.531,.316),p(.087,.281,-.117),.058,p(.061,.014,.006),hi)
        for j in range(3):
            a=p(.091+.022*j,1.515,.287-.033*j)
            blade(1,a,p(.134,-.279-.04*j,-.133),.057,p(.025,0,-.034),[dark,skin,low,skin,dark])
        plate(0,p(.111,1.268,.222),p(.34,.06,1),p(.25,1,0),.141,.145,.091,metal)
        plate(0,p(.13,1.271,-.096),p(.37,.12,-1),p(.33,1,0),.162,.17,.068,metal)
        bulb(arm,p(.322,1.313,.056),.154,.132,.178,low,16)
        plate(arm,p(.345,1.366,.167),p(.4,.22,1),p(-.36,1,0),.173,.147,.069,metal)
        bulb(arm,p(.35,1.355,.225),.036,.037,.016,bright,10)
        plate(0,p(.073,.762,.073),p(.25,0,1),Y,.095,.172,.045,metal)
        for j in range(3):
            plate(arm,p(.32+.059*j,1.405-.056*j,.049),p(.76,.64,.23),p(-.66,1,0),.164-.01*j,.178-.012*j,.07,metal)
            a=p(.341+.053*j,1.405-.042*j,.061)
            blade(arm,a,p(.118,.214-.036*j,-.052),.041,p(.009,.017,0),[low,skin,hi,bright,bright])
            plate(leg,p(.179+.031*j,.785-.064*j,.104+.048*j),p(.75,0,1),Y,.143,.139,.051,metal)
        plate(fore,p(.668,.925,.225),p(.52,.56,1),p(-.361,1,-.5),.101,.149,.042,metal)
        plate(shin,p(.343,.454,.229),p(.091,-.17,1),Y,.112,.14,.062,metal)
        plate(foot,p(.37,.191,.078),p(.13,.21,1),p(0,1,-.39),.083,.122,.054,metal)
        for j in range(4):
            a=p(.103+.033*j,.846,-.087)
            blade(0,a,p(.064+.058*j,-.66+.093*j,-.297),.101,p(.013,0,-.102),[low,skin,low,skin,dark])
    else:
        bulb(1,p(.083,1.435,.43),.056,.044,.026,black)
        bulb(1,p(.085,1.436,.449),.027,.018,.013,light if statue else 'ff1a13' if sting else 'ff8b28',10,True)
        bulb(1,p(.085,1.437,.46),.006,.014,.005,black,8)
        blade(1,p(.012,1.436,.478),p(.172,.075,-.129),.044,p(.006,.015,.017),bone if red else bright)
        if red:
            sweep(1,[p(.068,1.474,.345),p(.104,1.528,.318),p(.164,1.598,.253),p(.181,1.676,.207),p(.138,1.77,.153),p(.128,1.827,.124)],
                  [0,.063,.054,.033,.019,0],[bone,horn,hi if statue else 'ac8364',horn,low,bright],12)
            claw(1,p(.134,1.415,.307),p(.119,.077,-.118),.058,p(.01,0,0),bone)
            claw(1,p(.073,1.374,.464),p(.017,-.092,.019),.023,p(.006,.01,.019),bone)
        else:
            for k in range(5):
                plume(1,p(.072,1.445-k*.021,.38),p(.153,.074-k*.025,-.178),.041,p(.017,.012,0))
        blade(0,p(.019,1.166,.225),p(.295,.16,-.055),.11,p(.005,.025,.051),[low,skin,hi,skin,dark],.9,14)
        for i in range(3):
            blade(0,p(.011,1.129-.093*i,.16-.042*i),p(.158-.009*i,.025,-.029),.06,p(0,0,.023),skin,.69)
        # Üst göğüste kaburga yönünü izleyen tüyler veya kırmızı pullar.
        for k in range(4):
            a=p(.049+k*.047,1.303+.016*k,.285-.009*k)
            d=p(.055,-.153+.016*k,-.018)
            blade(0,a,d,.046,p(.006,.005,.022),[dark,low,hi,skin,low],.45)
            blade(0,p(.017,1.171-.081*k,.206-.031*k),p(.149-.01*k,.029,-.026),.049,
                  p(.014,.007,.026),[dark,skin,hi,skin,low],.87)
        for k in range(3):
            x=.289+.057*k
            a=p(x,1.368-.059*k,.072)
            bulb(arm,a,.133-.011*k,.094,.152-.011*k,skin,12)
            for j in range(5):
                q=a+p(.054,.026,.046*(j-2))
                if red:
                    claw(arm,q,p(.062,.109+.024*(j%2),-.028),.029,p(.007,.01,0),bone)
                else:
                    plume(arm,q,p(.092,-.117,.025),.043,p(.046,.035,.01),hi)
        for k in range(5):
            a=p(.082+.016*k,1.457-.018*k,.361-.014*k)
            blade(1,a,p(.111,.078-.025*k,-.139),.049,p(.017,.012,.012),
                  [horn,bone,bone,horn,horn] if red else [dark,hi,bright,low,dark],.59)
        if red:
            blade(1,p(.015,1.457,.422),p(.046,.121,-.18),.059,p(.01,.03,.018),[horn,bone,bone,bright,horn])
            bulb(1,p(.024,1.397,.496),.014,.024,.012,black,8)
    # Ön kol, pençeler, geriye açılan dirsek
    sweep(arm,[p(.219,1.309,.047),p(.328,1.293,.046),p(.409,1.203,.033),p(.503,1.107,.025),p(.561,1.042,.041),p(.614,.98,.06)],
          [0,.117,.092,.078,.064,0] if harpy else [0,.152,.137,.115,.081,0],[low,hi,skin,hi,low,dark],16)
    sweep(fore,[p(.504,1.103,.023),p(.56,1.038,.04),p(.628,.96,.11),p(.655,.862,.207),p(.641,.802,.246),p(.63,.75,.268)],
          [0,.072,.085,.064,.057,0] if harpy else [0,.086,.118,.088,.068,0],[low,skin,hi,skin,low,dark],16)
    for k in range(4):
        blade(arm,p(.232+.041*k,1.341-.026*k,.052),p(.132,.121-.023*k,-.082),.071,p(0,.025,0),[low,hi,skin,hi,bone] if red else skin)
        blade(fore,p(.656,.846+.045*k,.224-.045*k),p(.106,.114,-.13),.049,p(.016,0,.004),[low,hi,skin,low,bright])
    sweep(hand,[p(.649,.86,.21),p(.64,.789,.249),p(.636,.727,.296),p(.62,.661,.347)],
          [0,.069,.09,0],hi,12,.69)
    if not (queen and side==0):
        for k in range(4):
            x=.57+.039*k
            f=p(x,.721,.278+.024*k)
            d=p(.03+.007*k,-.111-.025*sin(k),.05)
            blade(hand,f,d,.028,p(.017,0,.007),hi,.85)
            claw(hand,f+d*.8,p(-.055,-.07,.016),.021,p(.017,-.019,0))
        claw(hand,p(.602,.76,.28),p(-.109,-.113,.049),.04,p(-.029,.016,0),hi)
    if queen and side==0:
        # Asa başı elin üstünde, sap avuçla aynı eklemi izler.
        h=p(.645,.708,.345)
        axis=unit(p(.146,1,.221))
        across=unit(np.cross(axis,X))
        sideway=unit(np.cross(across,axis))
        bulb(hand,h-.051*across,.066,.089,.074,low,14)
        for k in range(4):
            a=h+axis*(k-1.5)*.033
            r=.042-.0015*abs(k-1.5)
            path=[a+r*(across*sin(t)+sideway*cos(t)) for t in (-1.216,-.722,-.19,.448,1.021,1.637,2.145,2.7,3.047)]
            sweep(hand,path,[0,.017,.018,.018,.017,.017,.016,.014,0],
                  [dark,low,hi,skin,hi,skin,low,bright,dark],9)
        a=h+.057*axis
        sweep(hand,[a+u*across+w*sideway+q*axis for u,w,q in [(-.073,-.018,.013),(-.045,-.051,.021),(.001,-.061,.018),(.044,-.044,-.003),(.055,.004,-.018)]],
              [0,.026,.022,.021,0],[dark,low,hi,skin,bright],10)
        sweep(hand,[h+axis*x for x in (-.551,-.483,-.441,.615,.729,.839,.872)],
              [0,.042,.023,.023,.044,.032,0],[dark,bright,low,skin,bright,low,dark],12)
        c=h+axis*.788
        # Ferforje çatal ve taş yuvası asanın avuç eksenine bağlanır.
        for j in (-1,1):
            for n in range(2):
                ring=[c+axis*(.132+.121*n+.156*cos(t))+sideway*(j*(.085+.073*sin(t))) for t in np.linspace(-pi,pi*.8,14)]
                sweep(hand,ring,[0]+[.016]*12+[0],[low]+[bright if x%5==0 else skin for x in range(12)]+[low],7)
            blade(hand,c+.129*axis,axis*.344+sideway*(j*.162),.033,sideway*(j*.093),[dark,hi,bright,skin,bright])
        for j in (-1,1):
            claw(hand,c+p(.009*j,-.069,0),axis*.316+p(.088*j,0,0),.041,p(.063*j,0,0),bright)
        sweep(hand,[c+axis*x for x in (-.05,.061,.176,.336)],[0,.066,.047,0],light,6,.54,True)
    # Üç parmak ve arka mahmuz
    sweep(leg,[p(.09,.894,-.094),p(.152,.771,-.046),p(.228,.661,.057),p(.298,.545,.147),p(.33,.478,.166),p(.367,.419,.179)],
          [0,.129,.126,.101,.085,0] if harpy else [0,.143,.157,.123,.098,0],[dark,skin,hi,skin,low,dark],18)
    sweep(shin,[p(.327,.547,.183),p(.332,.468,.157),p(.337,.389,.061),p(.355,.296,-.051),p(.362,.229,-.066)],
          [0,.099,.111,.07,0],[low,hi,skin,low,dark],14)
    sweep(foot,[p(.35,.349,-.064),p(.355,.287,-.046),p(.364,.151,.014),p(.388,.081,.131),p(.4,.042,.22)],
          [0,.067,.058,.088,0],[low,skin,hi,horn,dark],12)
    for k in range(-1,2):
        a=p(.373+.035*k,.088,.089)
        d=p(.08*k,-.043,.198-.029*abs(k))
        blade(foot,a,d,.043,p(0,-.008,0),hi,.84)
        claw(foot,a+d*.78,p(.036*k,-.041,.098),.031,p(0,.021,0))
    claw(foot,p(.36,.118,.027),p(.024,-.079,-.103),.035,p(0,.013,-.011))
    if sting:
        if hornet:
            # İki çift saydam görünümlü, ince, damarlı kanat aynı omuzdan farklı fazla çıkar.
            for rear in range(2):
                j=21+side+2*rear
                a=p(.211,1.326-.093*rear,-.081)
                d=p(1.061-.139*rear,.649-.527*rear,-.324)
                for n in range(7):
                    x=n/6
                    mid=a+d*.42+p(0,.188*(x-.53),.019*x)
                    end=a+d*(1-.19*x)+p(0,-.179*x,.061*x)
                    sweep(j,[a,mix(a,mid,.35),mid,mix(mid,end,.652),end],
                         [0,.025,.042,.043,0],[low,'B46E2B','D6A151','EDC071','FFD188'],8,.19,True,guide=Y)
                blade(j,a,d,.016,p(0,.094,0),hi)
                blade(j,a,d*.827+p(0,-.182,.059),.011,p(.018,-.051,0),skin)
            for n in range(2):
                a=p(.221,1.081-.164*n,.132)
                d=p(.21,-.204,.181)
                blade(0,a,d,.051,p(.041,.049,-.048),hi)
                claw(0,a+d*.857,p(-.074,-.148,.084),.029,p(.024,-.007,.029))
            continue
        # Orakların geniş yüzeyi kolun dışına bakar. Çentikler kesici sırtı izler.
        edge=[p(x,y,z) for x,y,z in [(.623,.964,.095),(.689,.889,.211),(.721,.797,.272),
            (.744,.661,.381),(.745,.531,.487),(.722,.435,.596),(.661,.393,.749)]]
        sweep(fore,edge,[0,.047,.058,.045,.034,.022,0],
              [low,skin,bright,hi,skin,hi,bright],10,2.14)
        for k in range(1,5):
            blade(fore,edge[k],p(.022,.039,.151),.023,p(.009,.022,.003),[low,skin,bright,hi,bone],1.43)
        claw(fore,p(.62,.947,.098),p(.172,.208,-.185),.059,p(.018,.002,.02),hi)
        for k in range(3):
            blade(leg,p(.265,.687-.051*k,.082+.054*k),p(.129,-.053,.089),.067,p(.007,.012,.023),
                  [low,skin,hi,bright,dark],.88)
        continue
    if harpy:dark,low,skin,hi,bright=telek
    base=p(.186,1.28,-.073)
    kink=p(.435,1.476,-.244)
    end=p(.544,1.917,-.246)
    sweep(wing,[base,mix(base,kink,.27),kink,mix(kink,end,.51),end,end+p(.007,.043,0)],
        [0,.091,.083,.064,.071,0],[low,horn,bone,horn,bone,hi] if red else [low,skin,hi,skin,hi,skin],12)
    if red:
        if hatch:
            for j in range(5):
                u=(j+.35)/5
                a=mix(kink,end,u)
                claw(wing,a,p(.071,.093,-.114),.031,p(.007,.014,.013),hi)
        claw(tip,end,p(.209,.157,-.025),.055,p(0,.046,0))
        claw(tip,end,p(-.17,.008,.053),.039,p(-.005,.066,0))
        ends=[p(.406,1.345,-.339),p(.696,1.012,-.428),p(.939,.954,-.391),
              p(1.198,.842,-.323),p(1.121,1.726,-.227)]
        # Birbirine bağlanan kavisli zar bölümleri, iki yanda yüzey normalleri dışarıda.
        def ray(j,u):
            # Her zarın sınırı parmak kemiğinin merkez çizgisidir.
            return mix(end,ends[j],u)+p(.021*j,.092 if j else 0,.027)*sin(pi*u)
        for j,outer in enumerate(ends):
            if j:
                # Zar tek kesintisiz çift yüzlü yüzey. Serbest uçlarda içbükey kenar.
                for face in [-1,1]:
                    start=len(points)
                    for row in range(13):
                        u=.014+.982*row/12
                        for col in range(11):
                            f=col/10
                            q=mix(ray(j-1,u),ray(j,u),f)
                            q+=p(-.027*j*u**5*sin(pi*f),.103*u**4*sin(pi*f),
                                 .003*face-.058*sin(pi*f)*sin(u*pi))
                            points.append(q)
                            joints.append([tip,0,0,0])
                            c=mix(rgb(low),rgb(hi),(.16+.81*u)*(.24+.72*sin(pi*f)))
                            colors.append(c*(.89+.11*cos(6*pi*f)))
                            if row and col:
                                k=len(points)-1
                                ring=[k-12,k-11,k,k-1]
                                if face*s>0:ring.reverse()
                                a,b,c,d=ring
                                indices[0].extend([a,b,c,a,c,d])
                claw(tip,outer-p(.006,.016,0),p(.056 if j==4 else -.032,-.199,.016),.039,p(.034,.009,0),hi if statue else '94302d')
            sweep(tip,[ray(j,i/10) for i in range(11)],[0,.042,.034,.029,.024,.022,.021,.021,.025,.029,0],
                  [low,horn,bone,horn,bone,bone,bone,horn,horn,bone,low],9)
            bulb(tip,outer,.034,.041,.039,bone,10)
    elif harpy:
        # Örtü tüyleri bileği örter. Uzun telekler eklemden yelpaze biçiminde açılır.
        bulb(tip,end,.097,.097,.103,skin)
        claw(tip,end,p(-.174,.016,.113),.044,p(-.016,.076,0),bright)
        for j in range(15):
            u=j/14
            a=end+p(.032*u,-.055-.101*(1-u),.013*u)
            d=p(.018+.89*u,-.525-.626*sin(u*pi*.795)-.346*u-.024*(j%3),-.182+.206*u)
            shade=low if j%3==0 else skin
            # Eklem yakınındaki kısa örtü ve daha seyrek, sivri uç tüyleri.
            if j%2==0:
                blade(tip,a+.16*d,d*(.91+.017*(j%4)),.068,p(.155*u,.108,-.03),[low,shade,skin,low,dark],.3)
            curve=p(.178*u,.211*u+.032,-.014)
            sweep(tip,[a,a+d*.112,a+d*.417+curve,a+d*.78+curve*.709,a+d],
                  [0,.073,.105,.065,0],[low,shade,low,skin,dark],10,.253,guide=unit(p(-d[1],d[0]*s,0)))
            plume(tip,a+p(0,.041,.034),d*(.731+.053*cos(2*pi*u)),.091,curve*.63,skin)
            plume(tip,a+p(0,.076,.067),d*.487,.077,curve*.534,hi)
        for j in range(8):
            a=mix(kink,end,j/7)
            plume(wing,a,p(.054,-.219,.032),.074,p(.036,0,.082),skin)
        dark,low,skin,hi,bright=metal
    else:
        for j in range(17):
            u=j/16
            a=mix(kink,end,u)
            d=p(.082+.772*u,-.245-.303*sin(u*pi)-.81*u,-.28+.151*u)
            plume(tip,a,d,.111,p(.066,.025,0),low)
            plume(tip,a+p(0,.023,.022),d*.66,.088,p(.036,.008,.016),skin)
        for j in range(9):
            u=j/8
            plume(wing,mix(kink,end,u),p(.111+.125*u,.061-.096*u,-.013),.068,p(.016,.026,.044),hi)

if harpy:
    for i,(bone_id,*_) in enumerate(joints):
        if bone_id in (1,2):
            points[i]=points[i]+boyun

from ciftayak import hareket

def pose(name,t):
    out=hareket(name,t,red,True,tail,spine,diz=hornet) if sting else hareket(name,t,red,diz=code in ordu)
    if harpy:
        for i in (1,2):
            offset,q=out[i]
            out[i]=offset+rot(out[0][1],boyun)-rot(q,boyun),q
    if hornet:
        from dovuscu import don,uygula,combine,quat
        for j in range(4):
            side=1-2*(j%2)
            a=v(side*.211,1.326-.093*(j//2),-.081)
            beat=sin(2*pi*(4*t+.14*(j//2)))
            q=combine(out[0][1],quat(Z,side*(.283*beat-.117)))
            out.append(don(a,q,uygula(out[0],a)-a))
    return out

yaz(model,code,bones,points,colors,joints,indices,pose,
    doku='tas' if statue else 'kircil' if hatch else 'metal' if harpy or hornet else None,malzemeler=[
    dict(name='Pul' if red else 'Telek',pbrMetallicRoughness=dict(metallicFactor=.38 if sting else .1,roughnessFactor=.42 if sting else .61)),
    dict(name='Koz',emissiveFactor=[.47,.039,.293] if queen or raven else [.462,.212,.062] if harpy else [.52,.025,.005] if sting else [1,.28,.022],pbrMetallicRoughness=dict(metallicFactor=.09,roughnessFactor=.29))])
