"""V51. İskelet, Er Başı, Şövalye, Bey, Savaşçı ve Yanan İskelet."""
import argparse
from math import pi,sin,cos
import numpy as np
from dovuscu import Dovuscu
from savas_agi import v,unit,mix,atolye,yaz,rgb
from kabuk import kabartma

katalog={'E003':'KulSovalyesi','E135':'Olumsuz','E012':'YananIskelet','E109':'Iskelet','E110':'IskeletErBasi',
         'E111':'IskeletSovalye','E112':'IskeletBey','E113':'IskeletSavasci'}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',choices=katalog)
code=parser.parse_args().id
name=katalog[code]
fire=code=='E012'
lord=code=='E112'
ash=code=='E003'
revenant=code=='E135'
knight=code in ('E111','E112') or ash or revenant
axe=code=='E110'
pair=axe or code=='E113' or ash or revenant
armored=knight or pair
ik=Dovuscu(pair,fire)
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
X,Y,Z=np.eye(3)
black,dark,iron,hi,edge='141318','302728','4b4443','89786a','baa995'
low,bone,bright=('392426','674435','9e7047') if fire else ('77543c','c49d72','e6cca1')
gold='d69e48' if lord else 'b38c62'
metal=black,dark,iron,hi,gold if lord else edge
leather='5e3720'
cloth='792522' if knight else '573b30' if pair else '6d543f'
red='b14b37' if knight else '8c6b50'
if ash or revenant:
    cloth,red=('262428','393634') if ash else ('413429','6B4C35')
    iron,hi,edge=('383839','746F68','ABA49C') if ash else ('67605C','8A7E67','BFA485')
    gold='966443' if ash else 'AB844F'
    metal=black,dark,iron,hi,edge
def rod(b,a,c,w,col,sides=10,flat=1.):
    sweep(b,[mix(a,c,t) for t in (-.036,.003,.08,.903,.981,1.04)],[0,w,.906*w,.913*w,w,0],col,sides,flat)
def spur(b,a,d,w,cv,col=None):
    sweep(b,[a+d*u+cv*f for u,f in [(0,0),(.141,.51),(.368,1),(.69,.69),(.861,.29),(1,0)]],
        [0,w,w*.736,w*.461,w*.283,0],col or [black,dark,iron,hi,iron,edge],8)
def os(b,a,c,w):
    sweep(b,[mix(a,c,t) for t in (-.074,.017,.105,.289,.651,.889,.971,1.037)],
          [0,w*1.417,w*1.214,w*.88,w*.814,w*1.08,w*1.323,0],
          [low,bone,bright,bone,bone,bright,bone,low],10)
def firegem(b,a,d,w):
    sweep(b,[a,a+d*.121,a+d*.363+v(.013,0,0),a+d*.521+v(-.015,0,0),a+d*.814,a+d],
          [0,w,w*.81,w*.69,w*.281,0],[dark,'ba290c','ff5310','ffc54a','f53b0b','912308'],6,.76,True)
# Göz yuvaları kaşın altında. Alt dişler çene hareketini izler.
H=v(0,1.621,.117)
sweep(1,[H+v(0,y,z) for y,z in [(-.123,.053),(-.075,.032),(-.04,.016),(-.006,0),
       (.036,-.013),(.079,-.019),(.119,-.021),(.141,-.02)]],[0,.069,.103,.118,.12,.104,.063,0],
       [low,bone,bright,bone,bright,bone,bright,bone],18,1.049)
bulb(1,H+v(0,-.074,.084),.064,.059,.046,black,14)
sweep(2,[H+v(0,y,z) for y,z in [(-.034,-.059),(-.084,-.023),(-.126,.049),(-.131,.108),(-.102,.143)]],
      [0,.082,.075,.049,0],[low,bone,bone,bright,low],10,.443)
for i in range(-4,5):
    a=H+v(i*.012,-.061,.13-abs(i)*.003)
    rod(1,a,a-Y*.029,.007,bright,6)
    rod(2,a-Y*.056,a-Y*.031,.006,bone,6)
for s in (-1,1):
    def p(x,y,z):return H+v(s*x,y,z)
    bulb(1,p(.052,.002,.091),.043,.044,.031,black,12)
    bulb(1,p(.054,-.002,.118),.015 if fire else .009,.013 if fire else .006,.01,'ff8d1a',8,True)
    bulb(1,p(.009,-.034,.119),.012,.021,.012,black,8)
    spur(1,p(.007,.009,.113),v(s*.109,.05,-.038),.026,Y*.013,[low,bone,bright,bone,bone,low])
    spur(1,p(.038,-.058,.118),v(s*.075,.024,-.075),.022,v(s*.022,.008,.017),[low,bone,bright,bone,bone,low])
    rod(1,p(.043,-.078,.096),p(.085,-.044,.063),.013,bone,8)
    if armored:
        point=H+v(s*.046,.072,.124)
        bulb(1,point,.015,.016,.012,gold,8)
        plate(1,p(.098,.019,-.009),X*s,Y,.097,.102,.041,metal)
        plate(1,p(.103,-.054,-.008),v(s,.025,.32),Y,.069,.096,.029,metal)
        if lord or code=='E113':
            c=p(.088,.071,.011)
            spur(1,c,v(s*.121,.214,-.052),.043,v(.064*s,-.026,-.028),
                 [black,gold,iron,hi,low,bone])
        if lord:spur(1,p(.066,.078,.068),v(s*.031,.175,-.013),.022,Y*.011,[dark,iron,gold,hi,gold,edge])
    if fire:
        for j in range(3):firegem(1,p(.04*j,.072,.016),v(.048*s,.246-.037*j,-.076),.038)
if armored:
    sweep(1,[H+Y*y for y in [.018,.033,.051,.09,.128,.146,.157]],
          [0,.142,.14,.131,.094,.057,0],[dark,gold,iron,hi,iron,hi,edge],18)
    plate(1,H+v(0,.094,.083),v(0,.469,1),Y,.048,.077,.059,metal)
    spur(1,H+v(0,.14,0),Y*(.183 if lord else .057),.039,Z*.018)
if ash:
    plate(1,H+v(0,-.051,.143),Z,Y,.119,.116,.039,metal)
    for sign in (-1,1):
        rod(1,H+v(0,.003,.186),H+v(.12*sign,.022,.116),.014,black)
        sweep(1,[H+v(x*sign,y,z) for x,y,z in [(0,.002,.193),(.048,.01,.171),(.086,.014,.151),(.111,.022,.137)]],
              [0,.007,.005,0],'FF7222',7,1,True)
        for k in range(3):
            c=H+v((.022+.023*k)*sign,-.022,.179-.009*k)
            rod(1,c,c-Y*.061,.006,black,6)
# Omurga, göğüs kemiği ve kaburgalar.
for i in range(12):
    c=mix(v(0,.911,-.062),v(0,1.53,.104),i/11)
    rod(0,c-Y*.028,c+Y*.034,.047 if i<8 else .039,[low,low,bone,bright,bone,low],8)
for i in range(7):
    f=i/6
    y=1.363-f*.278
    z=.038-.083*f
    r=.168+.035*sin(f*pi)-.062*f
    for s in (-1,1):
        sweep(0,[v(s*x*r,y+h,z+k*r) for x,h,k in [(0,.014,-.149),(.36,.017,-.406),(.81,.008,-.374),
          (1,-.013,.011),(.882,-.036,.419),(.57,-.063,.713),(.17,-.088,.849),(0,-.063,.881)]],
          [0,.021,.022,.023,.019,.016,.015,0],[low,bone,bone,bright,bone,bright,bone,low],8,.738)
        if fire:
            a=v(.118*s,y-.027,z+.061)
            firegem(0,a,v(s*.122,.074,-.039),.036)
os(0,v(0,1.348,.186),v(0,1.115,.093),.03)
if knight or axe:
    sweep(0,[v(0,y,z) for y,z in [(.888,-.051),(.976,-.029),(1.103,-.026),(1.161,.01),
          (1.27,.038),(1.353,.042),(1.424,.083),(1.455,.089)]],
          [0,.151,.177,.201,.242,.237,.124,0],[black,iron,dark,hi,iron,dark,iron,black],18,.738)
    plate(0,v(0,1.276,.171),v(0,-.12,1),Y,.238,.156,.107,metal)
    for j in range(3):
        plate(0,v(0,1.155-j*.074,.135-.023*j),Z,Y,.179-.009*j,.086,.069,metal)
    if lord:spur(0,v(0,1.321,.242),-Y*.192,.033,Y*.014,[black,gold,edge,gold,hi,iron])
if ash:
    for s in (-1,1):
        sweep(0,[v(s*x,y,z) for x,y,z in [(0,1.21,.249),(.064,1.267,.236),(.142,1.299,.226),(.176,1.386,.224)]],
              [0,.007,.005,0],'EE6F19',5,.7,True)
# Omuz, ön kol, avuç ve ayak kemikleri.
for i,s in enumerate((-1,1)):
    def p(x,y,z):return v(s*x,y,z)
    b=10+3*i
    l=4+3*i
    a,e,w=ik.kol[i]
    os(0,p(.027,1.343,.154),a,.026)
    os(0,p(.015,1.365,.041),a,.022)
    os(b,a,e,.032)
    bulb(b,a,.051,.056,.055,bone,10)
    bulb(b+1,e,.044,.043,.04,bone,10)
    for sign in (-1,1):
        os(b+1,e+X*.019*sign,w+X*.016*sign,.017)
    if armored or fire:
        plate(b,a+p(.044,.047,0),p(.39,1,.126),p(-1,.346,0),.177,.164,.144,metal)
        for j in range(2 if knight else 1):
            loc=mix(a,e,.164+.206*j)
            plate(b,loc+p(.071,.009,.007),p(1,.25,.267),Y,.14-j*.009,.114,.076,metal)
        for j in [-1,0,1]:
            spur(b,a+p(.089,.07,j*.087),p(.082,.122+.041*(j==0),j*.018),.039,p(.019,.013,0))
        bulb(b,a+p(.068,.021,.133),.046,.047,.026,gold,10)
        bulb(b,a+p(.068,.021,.143),.032,.032,.02,iron,10)
        rod(b+1,mix(e,w,.103),mix(e,w,.804),.066,metal[:4]+(gold,dark))
        plate(b+1,mix(e,w,.461)+p(.033,.014,.021),p(.73,.012,.698),e-w,.084,.131,.062,metal)
    r=b+2
    # Sapı dört parmak çevreler. Başparmak karşı yönde kapanır.
    axis=ik.yon if i==0 or pair else Y
    normal=unit(p(1,0,0)-axis*np.dot(axis,p(1,0,0)))
    side=unit(np.cross(axis,normal))
    bulb(r,w,.039,.047,.038,low,10)
    for k in range(4):
        c=w+axis*(.0375-.025*k)
        arc=[c+normal*(.046*cos(t))+side*(.045*sin(t)) for t in (-1.37,-.99,-.16,.63,1.64,2.53)]
        sweep(r,arc,[0,.014,.013,.013,.011,0],[low,bone,bright,bone,bone,low],6)
    os(r,w+normal*.03+axis*.04,w-normal*.023-side*.036,.015)
    hip,knee,ankle=ik.bacak[i]
    bulb(3,hip,.078,.087,.081,bone,12)
    os(3,p(.014,.912,-.057),hip,.04)
    os(l,hip,knee,.039)
    bulb(l+1,knee,.05,.056,.054,bone,10)
    os(l+1,knee,ankle,.028)
    os(l+1,knee+p(.039,0,-.029),ankle+p(.037,.001,-.009),.018)
    if ash or revenant:
        rod(l,mix(hip,knee,-.04),mix(hip,knee,.975),.093,[low,dark,iron,dark,iron,black])
        rod(b,a,e,.071,[black,dark,iron,dark,hi,black])
        plate(l,mix(hip,knee,.515)+Z*.08,v(.229*s,0,1),hip-knee,.11,.183,.052,metal)
    if armored and (i==1 or knight or axe):
        plate(l+1,knee+Z*.073,v(0,.02,1),Y,.106,.142,.064,metal)
        rod(l+1,mix(knee,ankle,.057),mix(knee,ankle,.881),.087,[black,dark,iron,hi,iron,dark])
        plate(l+1,mix(knee,ankle,.581)+Z*.061,Z,knee-ankle,.086,.186,.08,metal)
        for j in range(3):
            plate(l+2,ankle+v(0,-.006-.019*j,.012+.079*j),Y,Z,.092,.088,.059,metal)
        bulb(l+2,ankle+v(0,-.065,.059),.089,.049,.163,iron,12)
    else:
        bulb(l+2,ankle-Y*.043,.059,.055,.068,bone,10)
        for j in range(5):
            c=ankle+v((j-2)*.008,-.059,.012)
            d=p((j-2)*.021,-.028,.14-.012*j)
            os(l+2,c,c+d,.013)
            os(l+2,c+d,c+d+v(.004,-.012,.069-.007*j),.01)
    if not fire and not pair and i==1:
        # İç tarafta ele ve ön kola geçen kalkan kayışı.
        rod(15,w+Y*.074,w-Y*.071,.023,leather)
    if fire:
        firegem(b+1,e,v(s*.068,.149,-.026),.041)
        firegem(l+1,knee,v(s*.021,.142,.057),.047)

# Kemer, sarkık kumaş ve ayrı sırt hareketi
rod(3,v(0,.844,-.062),v(0,.974,-.06),.19,[black,low,leather,leather,gold,black],16,.82)
plate(3,v(0,.909,.092),Z,Y,.054,.055,.018,metal)
for j in range(16):
    a=j*pi/8
    n=v(sin(a),0,cos(a))
    c=ik.pelvis+n*.142
    b=16+(1 if abs(n[0])<.396 else (2 if n[0]>0 else 0))
    d=n*.103-Y*(.274+.097*sin(j*4.72))
    sweep(b,[c,c+d*.113+n*.019,c+d*.58+n*.033,c+d*.88,c+d],
          [0,.061,.053,.029,0],[black,low,cloth,red,leather],7,.254,guide=np.cross(n,Y))
if knight or fire:
    for j in range(-5,6):
        c=v(.04*j,1.334,-.06)
        d=v(.048*j,-1.098+.109*abs(j%3),-.411+.029*cos(j))
        f=.036*cos(j*5)
        sweep(20,[c,c+d*.12,c+d*.38-Z*.089,c+d*.645+Z*f,c+d*.867,c+d],
              [0,.052,.077,.092,.086,0],[dark,cloth,red if not fire else dark,cloth,dark,low],8,.23)
else:
    rod(20,v(-.136,1.373,-.092),v(.136,1.396,-.091),.039,leather)

# Silah merkez çizgisi ile parmak halkaları aynı iki merkezi kullanır.
a=ik.el[0];d=ik.yon
x=unit(np.cross(d,Z))
y=unit(np.cross(d,x))
def w(u,f=0,k=0):return a+u*d+x*f+y*k
if fire:
    rod(19,w(-.863),w(.735),.029,[low,black,leather,low,bone,leather])
    for s in (-1,1):
        spur(19,w(.484),d*.371+x*.152*s,.045,x*.078*s,[low,leather,iron,low,leather,bright])
    firegem(19,w(.593),d*.384,.131)
    for j in (-1,1):
        firegem(19,w(.621,.068*j),d*.239+x*.08*j,.077)
elif axe:
    rod(19,w(-.297),w(.878),.036,[dark,iron,leather,leather,gold,iron])
    for s in (-1,1):
        # Kapalı bir hilal. Keskin ağız, iç düzlem ve sap bağlantısı ortak köşelere sahip.
        yon=x*s
        normal=y*s
        hat=[(.649,0),(.861,0),(.886,.082),(.923,.142),(.991,.193),(.942,.227),
             (.859,.266),(.749,.286),(.628,.291),(.485,.285),(.579,.233),(.639,.179),
             (.681,.117),(.664,.066)]
        N=len(hat)
        def ekle(u,k,h,renk):
            points.append(w(u)+yon*k+normal*h)
            colors.append(rgb(renk))
            joints.append([19,0,0,0])
        for kat,(t,derinlik,renk) in enumerate([(0,-.052,iron),(.526,-.044,iron),(.83,-.031,hi),
                    (1,0,edge),(.83,.031,hi),(.526,.044,iron),(0,.052,iron)]):
            adet=1 if t==0 else N
            bas=len(points)
            for u,k in hat[:adet]:ekle(.761+(u-.761)*t,.134+(k-.134)*t,derinlik,renk)
            if kat:
                for k in range(N):
                    i0=once+k%kac
                    b=once+(k+1)%kac
                    c=bas+k%adet
                    e=bas+(k+1)%adet
                    if b!=i0:indices[0].extend((i0,b,c))
                    if c!=e:indices[0].extend((b,e,c))
            once,kac=bas,adet
        for q in [-1,1]:
            bulb(19,w(.748,.137*s,.047*q),.019,.024,.019,gold,8)
    bulb(19,w(.766),.086,.079,.08,iron,12)
else:
    guard=.446 if pair else .096
    rod(19,w(-.161),w(guard),.031,leather,12)
    bulb(19,w(-.151),.044,.044,.044,gold,10)
    rod(19,w(guard,-.166),w(guard,.166),.029,gold,8)
    for s in (-1,1):
        spur(19,w(guard,.091*s),x*.109*s+d*.079,.036,x*.016*s)
    length=.943 if ash else .68 if revenant else .829 if pair else .734
    sweep(19,[w(guard+u*length) for u in (-.04,.019,.142,.231,.733,.864,1.)],
          [0,.077,.081,.063,.047,.039,0] if pair else [0,.056,.061,.045,.039,.029,0],
          [dark,iron,hi,edge,hi,edge,bright],4,.242,guide=x)
    rod(19,w(guard+.017,0,.014),w(guard+length*.692,0,.009),.006,iron,6)
if not fire and not pair:
    c=ik.el[1]+Z*.064
    sweep(15,[c+Z*t for t in [-.092,-.057,-.021,.011,.032,.077]],
          [0,.211,.244,.252,.218,0],[black,leather,iron,edge,iron if knight else leather,low],8 if knight else 18,1.35 if knight else 1.)
    bulb(15,c+Z*.069,.083,.083,.054,gold,12)
    bulb(15,c+Z*.081,.069,.069,.058,iron,12)
    for j in range(12):
        t=pi*j/6
        bulb(15,c+v(.202*sin(t),(.269 if knight else .202)*cos(t),.031),.012,.012,.013,gold,6)
    if knight:
        plate(15,c+Z*.084,Z,Y,.118,.262,.047,metal)
        spur(15,c-Y*.193,-Y*.253,.108,-Z*.018)
yaz(name,code,ik.bones,points,colors,joints,indices,ik.pose,doku='metal',malzemeler=[
    dict(name='Demir',pbrMetallicRoughness=dict(metallicFactor=.19 if armored else .039,roughnessFactor=.59)),
    dict(name='Kor',emissiveFactor=[.481,.071,.012],pbrMetallicRoughness=dict(metallicFactor=.16,roughnessFactor=.44))])
