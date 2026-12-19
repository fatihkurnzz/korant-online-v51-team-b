"""Dördüncü bölge. Ölü büyücüler, ölüm meleği ve zırhlı ruhlar."""
import argparse
from math import pi,sin,cos
import numpy as np
from dovuscu import Dovuscu
from savas_agi import v,unit,mix,atolye,yaz,rot,combine,quat,smooth
from kabuk import kabartma

# İsim, pelerin, bordür, kenar metali, mühür, iç ışık
tipler={
'E010':('Bozdag','312641','624671','b69465','c174ff','edd7ff'),
'E028':('OlumBuyucusu','34322a','615846','a39c71','9add64','e3ffac'),
'E041':('KaraBuyucu','281e21','832f29','ad774a','ff660d','ffc550'),
'E046':('HayaletMuhafiz','1b3135','29585a','aca28b','3edccb','c6fff4'),
'E070':('Lic','30273d','79562b','e5bb66','49e8bd','d7ffe8'),
'E077':('GezginBuyucu','21383a','505954','b6915e','9de7ed','ddffff'),
'E093':('Ecel','212022','48423b','92876a','bdd8a6','f4fadd'),
'E097':('IntikamSovalyesi','442237','8d3546','c5936b','fa3d32','ffbf84'),
'E104':('GolgeSovalyesi','211f28','47404a','b19567','968991','dad5c9'),
'E137':('GezginSovalye','203239','365659','b29774','35dfdf','affbff')}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',choices=tipler)
code=parser.parse_args().id
name,cloak,rim,gold,light,heart=tipler[code]
staff=code in ('E010','E028','E041','E070','E077')
crown=code=='E070'
reaper=code=='E093'
twin=code=='E104'
both=reaper or code=='E137'
armour=not (staff or reaper)
skull=code in ('E028','E070','E077')
shield=code=='E046'
haze=code in ('E070','E077')
ik=Dovuscu(both,staff,cokus=.449,egim=1.14)
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
X,Y,Z=np.eye(3)
black,iron,steel,edge='100f15','393740','787578','beb9af'
metal=black,'24232a',iron,steel,gold
bone='c5af82'
cloth=black,cloak,cloak,rim,gold
skin=steel if armour else bone if skull or reaper else '8e7197' if code=='E010' else 'be7356'
def rod(b,a,c,w,col,sides=10,flat=1.):
    sweep(b,[mix(a,c,t) for t in (-.019,.003,.082,.913,.988,1.02)],[0,w,.915*w,.929*w,w,0],col,sides,flat)
def thorn(b,a,d,r,n,col=metal):
    sweep(b,[a+d*t+n*f for t,f in [(0,0),(.153,.531),(.433,1),(.816,.468),(1,0)]],
          [0,r,r*.721,r*.319,0],col,9)
def flame(b,c,d,r,side=X):
    sweep(b,[c+d*t+side*(r*f) for t,f in [(0,0),(.19,-.3),(.375,.21),(.579,.3),(.789,-.16),(1,.24)]],
          [0,r,r*.861,r*.604,r*.32,0],[rim,light,heart,light,light,rim],8,.81,True)
def ring(b,c,u,d,r,col=gold):
    a=[c+r*(cos(t*pi/10)*u+sin(t*pi/10)*d) for t in range(21)]
    sweep(b,[a[0]-.004*d]+a+[a[-1]+.004*d],[0]+[r*.116]*21+[0],col,6)
def seal(b,c,r):
    bulb(b,c,r,r,r*.59,gold,10)
    bulb(b,c+Z*(r*.31),.77*r,.77*r,.49*r,iron,10)
    bulb(b,c+Z*(r*.65),.38*r,.43*r,.31*r,light,8,True)

H=v(0,1.621,.117)
def skull_at(b,c,r,jaw):
    bulb(b,c,.107*r,.118*r,.101*r,bone,14)
    bulb(b,c+v(0,-.055,.059)*r,.072*r,.046*r,.059*r,black,10)
    bulb(jaw,c+v(0,-.094,.052)*r,.068*r,.036*r,.062*r,bone,10)
    for s in (-1,1):
        bulb(b,c+v(.045*s,.007,.083)*r,.041*r,.039*r,.029*r,black,10)
        bulb(b,c+v(.047*s,.003,.105)*r,.012*r,.009*r,.009*r,light,8,True)
        bulb(b,c+v(.008*s,-.025,.099)*r,.009*r,.018*r,.01*r,black,8)
        thorn(b,c+v(.009*s,.021,.104)*r,v(.09*s,.038,-.053)*r,.018*r,v(0,.003,.013)*r,
              [iron,bone,edge,bone,iron])
        for j in range(4):
            p=c+v((j+.5)*.013*s,-.044,.118-.004*j)*r
            rod(b,p,p-Y*.022*r,.006*r,bone,6)
            rod(jaw,p-Y*.043*r,p-Y*.023*r,.005*r,bone,6)
if skull:skull_at(1,H,1,2)
else:
    bulb(1,H,.117,.134,.114,black,14)
    bulb(2,H+v(0,-.077,.026),.081,.061,.081,iron if armour else black,10)
    for s in (-1,1):
        p=H+v(.051*s,.006,.109)
        sweep(1,[p+v(s*x,y,z) for x,y,z in [(-.043,-.012,-.001),(-.016,-.005,.004),(.021,.009,-.011),(.052,.022,-.041)]],
              [0,.009,.008,0],light,7,1.,True)
if armour:
    sweep(1,[H+Y*t for t in [0,.018,.033,.091,.143,.178]],
          [0,.142,.137,.119,.067,0],[black,gold,iron,steel,iron,black],16,1.042)
    plate(1,H+v(0,.074,.084),v(0,.43,1),Y,.106,.1,.047,metal)
    for s in (-1,1):
        plate(1,H+v(.105*s,-.027,.004),v(s,0,.173),Y,.101,.123,.042,metal)
        plate(2,H+v(.049*s,-.066,.092),v(.39*s,0,1),v(.21*s,1,0),.066,.083,.032,metal)
        for j in range(3):
            p=H+v(s*(.019+.022*j),-.035+.005*j,.133-.004*j)
            rod(2,p,p+v(-s*.007,-.067,-.004),.005,black,6)
        if shield:thorn(1,H+v(s*.116,.041,-.04),v(.045*s,.125,-.036),.042,X*s*.018)
if crown:
    rod(1,H+Y*.053,H+Y*.103,.131,[black,gold,iron,steel,gold,black],16)
    for j in range(9):
        n=v(sin(j*pi*2/9),0,cos(j*pi*2/9))
        thorn(1,H+n*.105+Y*.062,n*.059+Y*(.225 if j==0 else .155+.036*(j%2)),.036,-n*.012)
    seal(1,H+v(0,.085,.137),.031)
elif not armour or twin:
    # Açık ön yüz. Ense ve alın aynı kumaş kıvrımının iki ucuna bağlanır.
    for j in range(19):
        a=(j-9)*pi/13.5
        n=v(sin(a),0,-cos(a))
        c=H+.149*n
        sweep(1,[H+v(0,.134,-.14),H+.104*n+v(0,.123,-.072),
                 c+v(0,.078,.011),c+v(0,-.008,.022),c+v(0,-.137,.009),H+.205*n-Y*.219],
              [0,.058,.052,.045,.061,0],[black,cloak,rim if j in (0,18) else cloak,cloak,rim,black],
              8,.44,guide=np.cross(n,Y))
    bulb(1,H+v(0,.082,-.078),.149,.101,.165,cloak,14)
    for s in (-1,1):
        a=H+v(0,.136,.134)
        sweep(1,[a,a+v(.045*s,-.021,.003),a+v(.123*s,-.078,-.024),a+v(.143*s,-.219,-.049),a+v(.178*s,-.313,-.008)],
            [0,.029,.031,.019,0],[black,rim,cloak,rim,gold],9)
# Omuzlar, belin iki yanına oturan çapraz kuşak ve ayrı sırt kumaşı.
rod(0,v(0,1.324,.052),H,.096,cloak)
sweep(0,[v(0,y,z) for y,z in [(.765,-.065),(.89,-.055),(1.057,-.03),(1.23,.021),(1.354,.052),(1.418,.063),(1.49,.084)]],
      [0,.183,.174,.237,.251,.194,0],[black,cloak,rim,cloak,iron if armour else cloak,rim,black],18,.752)
if armour:
    plate(0,v(0,1.286,.166),v(0,-.08,1),Y,.231,.168,.093,metal)
    for k in range(3):
        plate(0,v(0,1.161-.068*k,.123-.018*k),Z,Y,.177-.009*k,.081,.066,metal)
if skull and code!='E077':
    for j in range(5):
        for s in (-1,1):
            p=v(0,1.347-j*.045,.218-j*.019)
            sweep(0,[p+v(s*x,y,z) for x,y,z in [(0,0,0),(.057,-.027,0),(.119,-.013,-.017),(.166,.005,-.069),(.18,.031,-.121)]],
                  [0,.013,.016,.016,0],[iron,bone,edge,bone,iron],8)
    if crown:flame(0,v(0,1.092,.176),v(.015,.247,.083),.054)
for j in range(-5,6):
    c=v(.039*j,1.407,-.049)
    f=.047*sin(j*3.74)
    d=v(.048*j,-(.787 if twin else 1.123)+.11*abs(sin(j*11)),f-.44)
    sweep(20,[c,c+d*.12,c+d*.326-Z*.08,c+d*.627+Z*f,c+d*.894,c+d],
          [0,.047,.076,.088,.062,0],[black,cloak,rim if abs(j)==5 else cloak,cloak,rim,black],7,.218)
for i,s in enumerate((-1,1)):
    def p(x,y,z):return v(s*x,y,z)
    b=10+i*3
    a,e,h=ik.kol[i]
    collar=p(.162,1.386,.196)
    seal(0,collar,.039)
    if not armour:
        sweep(0,[collar+v(0,.012,0),collar,p(.138,1.267,.193),p(.102,1.09,.093),p(.123,.974,.084)],
              [0,.036,.029,.033,0],[gold,rim,gold,rim,black],8,.254,guide=X)
    rod(b,a,e,.088,[black,cloak,rim,cloak,iron,black])
    sweep(b+1,[mix(e,h,t) for t in (-.216,-.052,.193,.614,.826,.887,1.)],
            [0,.084,.079,.087 if armour else .116,.083 if armour else .138,.059,0],
            [black,cloak,iron if armour else cloak,steel if armour else rim,gold,black,black],12)
    if not reaper:
        plate(b,a+p(.026,.023,0),p(.343,1,.144),p(-1,.346,0),.163,.156,.111,metal if armour or crown else cloth)
        for k in range(2 if armour or crown else 1):
            plate(b,mix(a,e,.198+.191*k)+p(.064,0,.006),p(1,.22,.2),a-e,.117-.011*k,.1,.051,metal)
        if crown or shield:
            thorn(b,a+p(.089,.086,.022),p(.068,.165,-.033),.042,p(.025,0,0))
        if shield:flame(b,a+p(.069,.097,.016),p(.082,.224,-.049),.048)
    if armour:
        plate(b+1,mix(e,h,.464)+p(.047,.025,.037),p(.769,.036,.727),e-h,.081,.146,.058,metal)
    else:
        for k in (-1,0,1):
            c=mix(e,h,.749)+p(.064*k,-.053,-.032)
            thorn(b+1,c,p(.055*k,-.259+.05*k,-.131),.051,-Z*.046,cloth)
    # Başparmak diğer parmakların karşısında. Asa tutmayan el büyüye açılır.
    r=b+2
    axis=ik.yon if i==0 or both else Y
    normal=unit(p(1,0,0)-axis*np.dot(axis,p(1,0,0)))
    side=unit(np.cross(axis,normal))
    if i and (staff or code=='E097'):
        bulb(r,h,.064,.039,.069,skin,10)
        for k in range(5):
            x=(k-2)*.023
            c=h+X*x
            d=p(x*1.041,.069-.008*abs(k-2),.094-.009*abs(k-2))
            sweep(r,[c-Z*.041,c,c+d*.451,c+d*.816,c+d], [0,.015,.013,.011,0],skin,8)
        if code=='E077':
            for sidebook in [-1,1]:
                c=h+v(sidebook*.066,.13,0)
                rod(r,c-Z*.089,c+Z*.087,.093,'693623',8,.322)
                rod(r,c+Y*.019-Z*.085,c+Y*.019+Z*.084,.084,'dac797',8,.328)
        else:flame(r,h+Y*.014,p(.037,.238,.071),.061)
    else:
        bulb(r,h+normal*.029,.036,.051,.043,skin,10)
        for k in range(4):
            c=h+axis*(.0375-.025*k)
            sweep(r,[c+normal*(.042*cos(t))+side*(.043*sin(t)) for t in (-1.35,-.99,-.16,.63,1.64,2.68)],
                  [0,.014,.013,.013,.011,0],skin,7)
        rod(r,h+normal*.032+axis*.042,h-normal*.027-side*.037,.016,skin,8)
    l=4+i*3
    hip,knee,foot=ik.bacak[i]
    if not haze:
        rod(l,hip,knee,.052 if reaper else .101,bone if reaper else cloak)
        rod(l+1,knee,foot,.032 if reaper else .079,bone if reaper else iron)
        if armour:
            plate(l,mix(hip,knee,.47)+Z*.077,p(.201,0,1),hip-knee,.103,.185,.057,metal)
            plate(l+1,knee+Z*.07,Z,Y,.106,.14,.061,metal)
            plate(l+1,mix(knee,foot,.541)+Z*.059,Z,knee-foot,.088,.205,.061,metal)
        if reaper:
            bulb(l+1,knee,.061,.056,.064,bone,10)
            bulb(l+2,foot-Y*.056,.056,.054,.069,bone,10)
            for k in range(5):
                c=foot+p(.009*(k-2),-.064,0)
                rod(l+2,c,c+p(.021*(k-2),-.025,.213-.018*k),.014,bone,8)
        else:
            bulb(l+2,foot+v(0,-.054,.067),.091,.061,.166,iron if armour else '3d2923',12)
            if armour:
                for k in range(3):
                    plate(l+2,foot+v(0,.003-.022*k,.019+.071*k),Y,Z,.093,.077,.043,metal)
    if shield or code=='E137':
        flame(l+1,mix(knee,foot,.759)+X*.061*s,p(.091,.269,-.17),.039)
rod(3,v(0,.848,-.062),v(0,.971,-.061),.202,[black,iron,'553729','483126',gold,black],16,.841)
seal(3,v(0,.928,.109),.051)
for j in range(20):
    a=j*pi/10
    n=v(sin(a),0,cos(a))
    c=ik.pelvis+n*.157
    length=.348 if armour else .683
    if reaper and n[2]>.34:length*=.522
    d=n*(.145 if armour else .214)-Y*(length+.092*sin(j*5.113))-Z*(.137 if haze else 0)
    k=(21 if n[2]<0 else 17) if abs(n[0])<.67 else (18 if n[0]>0 else 16)
    sweep(k,[c,c+.097*d,c+.308*d+.042*n,c+.676*d+.042*n,c+.92*d,c+d],
          [0,.063,.081,.097,.063,0],[black,cloak,rim if j in (1,19) else cloak,cloak,rim,black],8,.243,guide=np.cross(n,Y))
    if haze and j%2==1:flame(k,c+.957*d,-.287*d+n*.038,.035)
# Tüm saplar kavrama noktası etrafında döner. İkinci kısa kılıç sol ele bağlıdır.
a=ik.el[0]
d=ik.yon
x=unit(np.cross(d,Z))
y=unit(np.cross(d,x))
def w(u,k=0,t=0):return a+u*d+x*k+y*t
if staff:
    rod(19,w(-.763),w(.791),.031,[black,gold,'50372a','412a21',gold,iron])
    for t in (-.684,-.127,.11,.516,.584,.711):
        rod(19,w(t-.014),w(t+.014),.041,[black,iron,gold,gold,iron,black])
    for s in (-1,1):
        thorn(19,w(.486),d*.452+x*.125*s,.042,x*s*.066)
    if skull and code!='E077':skull_at(19,w(.786),.693,19)
    if crown:
        ring(19,w(.782),d,x,.119)
        for j in range(-3,4):
            n=d*cos(j*.69)+x*sin(j*.69)
            thorn(19,w(.78)+n*.093,n*.153,.023,d*.028)
    elif code=='E010':
        bulb(19,w(.787),.081,.081,.081,light,12,True)
        ring(19,w(.787),d,x,.104)
    else:flame(19,w(.783 if skull else .646),d*.323,.09,x)
elif reaper:
    rod(19,w(-.414),w(.829),.032,[black,gold,'603d21','42291f',iron,black])
    rod(19,w(.649),w(.866),.061,[black,steel,iron,iron,gold,black])
    # Tek ağızlı tırpan, içbükey kesici kenarı iç ele bakar.
    sweep(19,[w(u,k) for u,k in [(.611,-.251),(.764,-.145),(.75,.006),(.706,.136),(.641,.264),(.543,.414),(.414,.513),(.246,.595),(.101,.66)]],
          [0,.052,.097,.088,.081,.062,.047,.031,0],[edge,iron,steel,iron,steel,steel,edge,edge,edge],6,.229,guide=d)
    seal(19,w(.765,.018,-.031),.047)
else:
    for j in range(2 if twin else 1):
        b=15 if j else 19
        origin=ik.el[j]
        axis=Y if j else d
        cross=X if j else x
        guard=.438 if both else .101
        def sword(t,k=0):return origin+axis*t+cross*k
        rod(b,sword(-.152),sword(guard),.033,[black,gold,iron,iron,gold,black])
        rod(b,sword(guard,-.149),sword(guard,.149),.029,steel)
        for s in (-1,1):
            thorn(b,sword(guard,.091*s),cross*.097*s+axis*.088,.029,cross*s*.019)
        length=.531 if twin else .782
        line=[sword(guard+u*length,(1-2*j)*(.13*u**3-.052*u) if twin else 0) for u in (-.03,.019,.133,.283,.582,.879,1.)]
        sweep(b,line,[0,.073,.068,.046,.059,.031,0],[black,iron,steel,edge,steel,edge,heart],4,.284,guide=cross)
        if not twin:
            sweep(b,line[1:],[0,.017,.012,.014,.006,0],light,7,1.32,True,guide=cross)
            for s in (-1,1):flame(b,line[3]+cross*s*.047,axis*.297+s*cross*.056,.023,cross)
if shield:
    c=ik.el[1]+Z*.081
    rod(15,ik.el[1]-Y*.071,ik.el[1]+Y*.071,.026,iron)
    sweep(15,[c+Z*t for t in [-.114,-.059,-.013,.017,.043,.091]],
          [0,.21,.234,.251,.22,0],[black,iron,iron,steel,iron,black],8,1.31)
    plate(15,c+Z*.074,Z,Y,.108,.25,.04,metal)
    seal(15,c+Z*.096,.061)
glow=[.42,.067,.029] if code in ('E097','E041') else [.145,.07,.34] if code=='E010' else [.115,.272,.215]
# Ön ve arka yırtmaçlar yere çöküşte zıt yönlere açılır. Her dilim
# kendi bel dikişinde döner. Dikişin kalçaya uzaklığı sabit kalır.
def hareket(clip,t):
    out=ik.pose(clip,t)+[None]
    u,q=out[3]
    dead=smooth((t if clip=='Olum' else 1-t)/.94) if clip in ('Olum','Dirilme') else 0
    for k,n in zip((16,17,18,21),(-X,Z,X,-Z)):
        pivot=ik.pelvis+.157*n
        axis=np.cross(n,Y)
        angle=.083+.051*sin(t*2*pi+.7*k)+dead*(.696 if armour else .986)
        r=combine(q,quat(axis,angle))
        out[k]=u+rot(q,pivot)-rot(r,pivot),r
    return out
yaz(name,code,ik.bones+['EtekArka'],points,colors,joints,indices,hareket,doku='metal' if armour else 'kircil',malzemeler=[
    dict(name='Golge',pbrMetallicRoughness=dict(metallicFactor=.16 if armour else .041,roughnessFactor=.641)),
    dict(name='Ruh',emissiveFactor=glow,pbrMetallicRoughness=dict(metallicFactor=.093,roughnessFactor=.41))])
