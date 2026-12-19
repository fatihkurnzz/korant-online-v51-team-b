"""Sürüngenler ve çürümüşler. E071–73, E029, E098 ve E146."""
import argparse
from math import pi,sin,cos
import numpy as np
from savas_agi import smooth,v,unit,mix,atolye,yaz,combine,quat,bell
from dovuscu import Dovuscu,X,Y,Z,don,uygula,dirsek,cevir
from kabuk import kabartma
katalog={'E035':'EjderSovalye','E036':'EjderKul','E071':'Kertenkele','E072':'KertenkeleBeyi','E073':'KertenkeleEri',
         'E029':'Curumus','E098':'CurukGoz','E146':'Zombi'}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('kod',choices=katalog)
code=parser.parse_args().kod
name=katalog[code]
drake=code in ('E035','E036')
reptile=drake or code in ('E071','E072','E073')
king=code in ('E072','E035')
axe=code=='E073'
spear=code in ('E071','E036')
mage=code=='E098'
rags=code=='E146'
armor=king or axe or drake
ik=Dovuscu(king,cokus=.426,egim=1.) if drake else Dovuscu(king)
bones=ik.bones.copy()
if reptile:bones+=['Tail1','Tail2','Tail3','Tail4']
else:bones[19]='Esir'
tail=[v(0,.873,-.133),v(.021,.692,-.399),v(.105,.53,-.601),v(.247,.449,-.795),v(.512,.583,-.936)]
def pose(name,t):
    out=ik.pose(name,t)
    strike=name.startswith('Saldiri')
    hit=bell(t,.45 if name.endswith('1') else .55,.24) if strike else 0
    phase=2*pi*t
    if reptile:
        for k,z in enumerate(tail[:-1]):
            parent=out[3] if k==0 else out[-1]
            r=combine(parent[1],quat(Y,.137*sin(phase-.78*k)+.094*hit))
            if drake and name in ('Olum','Dirilme'):
                r=combine(r,quat(X,.19*smooth((t if name=='Olum' else 1-t)/.94)))
            out.append(don(z,r,uygula(parent,z)-z))
        return out
    # Sol ve sağ kol dönüşümlü uzanır. Büyücü iki avcuyla odaklanır.
    for i,s in enumerate((-1,1)):
        j=10+3*i
        a,m,b=ik.kol[i]
        r=uygula(out[0],a)
        focus=bell(t,.59,.382) if name=='Buyu' else hit
        reach=focus if mage or i==int(name.endswith('2')) else 0
        d=v(s*.133,-.32,.508) if not mage else v(s*-.012,-.114+.236*i,.365)
        d+=v(.039*s*sin(phase),.068*sin(phase+s),.028*cos(phase))
        d=mix(d,v(-s*.124,.014 if mage else -.118,.651),reach)
        end=r+unit(d)*min(.68,np.linalg.norm(d))
        elbow=dirsek(r,end,.349,.347,v(.63*s,-1,-.405))
        out[j]=cevir(a,m,r,elbow)
        out[j+1]=cevir(m,b,elbow,end)
        out[j+2]=don(b,combine(quat(Y,.38*s),quat(X,.132*sin(phase)+.58*focus)),end-b)
    out[19]=out[0]
    return out
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
ink='211D1A';tooth='DDC696'
hide=('302F23','70704A','A7A06B') if reptile else ('423830','85765D','B7AA83')
low,base,hi=hide
cloth='7A2B21' if king else '6B482C' if reptile else '736247' if rags or mage else '565332'
metal=[ink,'594636','74665C','A79883','E7BE69' if king else 'C9B393']
gem='FFB81E' if reptile else 'ABFF56' if mage else 'FBDDAA'
if drake:
    low,base,hi=('2c1a1e','6b2a30','9c5345') if king else ('2a231e','554839','927761')
    metal=[ink,'41222b','702e37','ae654b','d8ad67'] if king else [ink,'423b38','5f544e','9a877a','d9b384']
    gem='ff3915' if king else 'ffc342'
def bone(j,a,b,r,c=base):
    sweep(j,[mix(a,b,f) for f in (-.141,.011,.317,.791,.993,1.107)],
          [0,r*.786,r,r*.621,r*.792,0],[ink,low,c,c,low,ink],10)
def spike(j,a,d,r,c=tooth):
    sweep(j,[a,a+.176*d,a+.647*d,a+d],[0,r,.528*r,0],[low,base,c,c],7)
# Kafatası, üst burun, diş çizgisi ve ayrı çene.
H=v(0,1.622,.136)
if reptile:
    bulb(1,H,.117,.141,.134,base,16)
else:
    sweep(1,[H+v(0,y,z) for y,z in [(-.093,.048),(-.052,.026),(-.015,.015),(.033,0),(.084,-.022),(.126,-.029),(.149,-.031)]],
          [0,.063,.096,.12,.115,.079,0],[low,hi,base,hi,base,hi,base],18,.931)
    bulb(1,H+v(0,-.081,.093),.069,.066,.042,'30191A')
    for k in (-1,1):
        bulb(1,H+v(.011*k,-.019,.149),.008,.02,.012,ink,8)
        spike(1,H+v(.036*k,-.022,.124),v(.071*k,.006,-.044),.021,hi)
        spike(1,H+v(.086*k,-.017,.089),v(-.018*k,-.091,-.019),.021,hi)
        for h in range(3):
            point=H+v((.031+h*.019)*k,.079+h*.006,.071)
            spike(1,point,v(.01*k,.032,-.029),.012,low)
    for h in range(-4,5):
        q=H+v(.013*h,-.043,.143-.003*abs(h))
        spike(1,q,v(.001,-.049+.002*abs(h),.002),.008)
        spike(2,q-v(0,.073,.006),v(0,.032,.009),.007)

nose=.302 if reptile else .127
sweep(1,[H+v(0,y,z) for y,z in [(-.041,.012),(-.017,.068),(-.024,nose*.76),(-.026,nose*.951),(-.05,nose)]],
      [0,.102,.067,.05,0],[ink,base,hi,base,low],12,.728)
bulb(2,H+v(0,-.078,.011+nose*.523),.074,.045,nose*.485,ink)
sweep(2,[H+v(0,y,z) for y,z in [(-.038,-.049),(-.083,.037),(-.122,nose*.68),(-.093,nose*.993)]],
      [0,.081,.068,0],[low,base,hi,base],10,.458)
for s in (-1,1):
    def p(x,y,z):return v(x*s,y,z)
    if drake:
        for i in range(4):
            a=H+p(.084,.074-.029*i,.021)
            d=p(.098+.019*i,.185-.049*i,-.217)
            sweep(1,[a,a+d*.28,a+d*.581-Y*.014,a+d*.824,a+d],[0,.048,.039,.023,0],metal,8)
        if king:
            plate(1,H+p(.069,.068,.119),p(.519,.179,1),Y,.091,.101,.054,metal)
            plate(1,H+p(.041,-.043,.192),p(.591,-.113,1),Y,.067,.076,.034,metal)
            bulb(1,H+p(.077,.02,.151),.029,.011,.017,gem,10,True)
        for i in range(4):
            a=p(.161+.014*i,1.035-.074*i,.119)
            plate(3,a,p(.805,.071,.626),Y,.108,.117,.053,metal)
        for i in range(3):
            spike(10+3*(s>0),p(.283,1.399,-.061+.068*i),p(.077,.211-.021*i,-.06),.048,metal[4])
    bulb(1,H+p(.076 if reptile else .056,.021,.094),.044,.039,.037,ink)
    bulb(1,H+p(.086 if reptile else .061,.017,.12),.021 if reptile or mage else .009,.011,.014,gem,10,True)
    spike(1,H+p(.023,.021,.134),p(.119,.078,-.101) if reptile else p(.088,.039,-.051),.029,hi)
    bulb(1,H+p(.029,-.017,nose*.943),.012,.009,.014,ink,8)
    for h in range(7 if reptile else 0):
        z=.077+(nose-.084)*h/7
        x=(.081-.0037*h) if reptile else .051-h*.005
        spike(1,H+p(x,-.041,z),p(.002,-.058+.005*(h%3),.012),.009)
        spike(2,H+p(x-.005,-.107,z),p(.003,.032,.009),.008)
    if reptile:
        for k in range(4):
            spike(1,H+p(.076,.064-.043*k,-.036),p(.08+.012*(k%2),.089-.027*k,-.117+.009*k),.044)
        if armor:
            plate(1,H+p(.041,.084,.094),p(.31,.74,.768),Y,.074,.091,.035,metal)
            sweep(1,[H+p(.051,.056,-.037),H+p(.092,.116,-.063),H+p(.168,.188,-.141),H+p(.219,.294,-.215)],
                  [0,.046,.034,0],[ink,low,base,tooth],10)
        if king:
            spike(1,H+p(.063,.094,.053),p(.041,.179,.017),.039,metal[-1])
    if mage:
        bulb(1,H+p(.114,-.007,-.017),.047,.157,.147,cloth,10)
        sweep(1,[H+p(.079,.027,.082),H+p(.14,.045,.135),H+p(.193,.14,.097),H+p(.147,.262,.073)],
              [0,.036,.017,0],gem,8,.6,True)
if mage:bulb(1,H+v(0,.099,-.031),.147,.087,.148,cloth,12)
sweep(0,[v(0,y,z) for y,z in [(.833,-.071),(.971,-.056),(1.098,-.033),(1.215,.032),(1.33,.048),(1.429,.089),(1.477,.116),(1.596,.104)]],
      [0,.151,.141,.196,.213,.136,.071,0],[ink,base,low,base,hi,base,base,low],16,.757)
for i,s in enumerate([-1,1]):
    def p(x,y,z):return v(s*x,y,z)
    for k in range(5):
        y=1.365-k*.051
        sweep(0,[p(.188,y,.067-.016*k),p(.152,y-.031,.151-.013*k),p(.079,y-.067,.209-.018*k),p(.008,y-.031,.211-.019*k)],
              [0,.027,.019,0],[low,base,hi,low],8)
    if armor:
        plate(0,p(.09,1.313,.183),p(.13,-.029,1),Y,.139,.143,.083,metal)
        for k in range(3):plate(0,p(.074,1.174-.083*k,.131-.022*k),Z,Y,.093,.086,.051,metal)
    if not armor:
        sweep(0,[p(x,y,z) for x,y,z in [(.208,1.364,.006),(.149,1.385,.161),(.045,1.248,.213),
              (-.042,1.148,.174),(-.098,.997,.08),(-.112,.936,.032)]],[0,.044,.039,.036,.036,0],[ink,cloth,cloth,cloth,low,ink],9,.342)
    a=ik.kol[i][0]
    # Köprücük ve omuz kası gövdeye sürekli bağlanır. Küre kol ile döner.
    sweep(0,[v(0,1.451,.084),p(.076,1.433,.081),p(.154,1.39,.063),a,p(.266,1.341,.047)],
          [0,.076,.083,.056,0],[low,base,hi,base,low],12,.934,guide=Z)
    bulb(10+3*i,a,.081,.079,.084,base,12)
    if armor:
        plate(0,p(.153,1.426,.103),p(.23,.683,1),Y,.076,.089,.042,metal)
        bulb(0,p(.158,1.419,.172),.026,.028,.017,metal[-1],10)

    leg=4+3*i
    arm=10+3*i
    for idx,limb,r in [(leg,ik.bacak[i],.095),(arm,ik.kol[i],.068)]:
        a,m,b=limb
        bone(idx,a,m,r)
        bone(idx+1,m,b,r*.773)
        bulb(idx+1,m,r*.741,r*.823,r*.79,base,10)
        if armor:
            plate(idx+1,m+Z*.042,Z,m-b,r*1.257,r*1.188,.072,metal)
            plate(idx+1,mix(m,b,.526)+Z*.046,Z,m-b,r*.971,r*1.81,.054,metal)
        if mage or rags:bone(idx,a,mix(a,m,.948),r*1.126,cloth)
    a,m,b=ik.kol[i]
    if not reptile:
        for h in range(3):
            q=mix(m,b,.157+.157*h)
            bone(arm+1,q,q+.056*unit(b-m),.057,cloth if h%2 else low)
        for h in range(3):
            q=p(.097+.012*h,1.034-.025*h,.089)
            spike(0,q,p(.017,-.173+.013*h,.074),.021,cloth)
    if armor:
        plate(arm,a+p(.026,.043,.015),p(.515,.872,0),Z,.147,.143,.116,metal)
        spike(arm,a+p(.066,.062,.026),p(.093,.178,.003),.038,metal[-1])
    bulb(arm+2,b,.047,.061,.047,base,10)
    if reptile:
        d=ik.yon if i==0 or king else Y
        x=unit(np.cross(Z,d))
        y=unit(np.cross(x,d))
        for k in range(4):
            q=b+d*(.036-.024*k)
            sweep(arm+2,[q+.043*(x*cos(t)+y*sin(t)) for t in (-2.4,-1.39,-.51,.428,1.36,2.439)],
                  [0,.014,.013,.014,.012,0],base,7)
    else:
        for k in range(4):
            q=b+p(.03-.021*k,-.011,.013)
            sweep(arm+2,[q,q+p(.007,-.043,.033),q+p(.01,-.097,.068),q+p(.009,-.146,.058),q+p(.01,-.171,.032)],
                  [0,.014,.012,.011,0],[ink,base,hi,base,tooth],7)
        if mage:sap=b+v(0,-.029,.119);bulb(arm+2,sap,.051,.052,.053,gem,10,True)
    spike(arm+2,b+p(-.026,.008,.015),p(-.046,-.079,.044),.019,hi)
    ankle=ik.bacak[i][2]
    bulb(leg+2,ankle+v(0,-.053,.04),.079,.057,.129,base,12)
    for k in (-1,0,1):
        q=ankle+p(k*.041,-.079,.089)
        bulb(leg+2,q,.03,.032,.077,base,10)
        spike(leg+2,q+Z*.036,p(.012*k,-.029,.105),.021)
sweep(3,[ik.pelvis+Y*h for h in (-.092,-.059,-.043,.031,.056,.071)],[0,.16,.173,.174,.16,0],
      [ink,low,cloth,cloth,low,ink],16,.817)
plate(3,ik.pelvis+.137*Z,Z,Y,.054,.057,.023,metal)
for k in range(17):
    n=v(sin(k*2*pi/17),0,cos(k*2*pi/17))
    q=ik.pelvis+n*.14
    if reptile and n[2]<-.39:continue
    d=n*.151-Y*(.247+.094*sin(4*k)+.171*mage)
    sweep(16+(1 if abs(n[0])<.406 else 2 if n[0]>0 else 0),
          [q,q+d*.148+n*.014,q+d*.634,q+d*.89,q+d],[0,.055,.046,.038,0],[low,cloth,cloth,low,base],8,.361,guide=np.cross(n,Y))
if king or mage:
    for k in range(-6,7):
        q=v(k*.032,1.437,-.051)
        d=v(k*.052,-.959+.131*sin(k*1.73),-.517+.076*cos(k))
        if king and abs(k)<2:continue
        sweep(20,[q,q+.141*d,q+.41*d-.047*Z,q+.709*d,q+d],[0,.057,.064,.089,0],[low,cloth,cloth,cloth,ink],8,.271)
else:bone(20,v(-.136,1.334,-.121),v(.136,1.354,-.124),.03,cloth)
if reptile:
    for k,(a,b) in enumerate(zip(tail,tail[1:])):
        r=.108-.023*k
        sweep(k+21,[mix(a,b,t) for t in (-.171,.037,.312,.722,.961,1.116)],
              [0,r,r*.826,r*.777,r*.751 if k<3 else r*.219,0],[low,base,base,hi,base,low],10)
        spike(k+21,mix(a,b,.321)+Y*r*.713,v(0,.11-.019*k,-.042),.031)
    a=ik.el[0]
    d=ik.yon
    x=unit(np.cross(d,Z));y=unit(np.cross(d,x))
    def w(f,k=0):return a+f*d+x*k
    limit=.66 if drake and king else .848 if king else .532 if axe else .726
    start=-.237 if drake else -.171 if axe else -.381 if king else -.786
    sweep(19,[w(f) for f in (start,start+.041,start+.087,limit-.081,limit-.041,limit)],
          [0,.036,.026,.026,.037,0],[ink,metal[4],cloth,cloth,metal[4],ink],10)
    if drake:
        length=.613 if king else .483
        sweep(19,[w(limit+length*t,.087*t**3) for t in (-.31,-.081,.029,.27,.619,.81,1)],
            [0,.063,.04,.109,.076,.047,0],[ink,metal[4],metal[2],metal[3],metal[4],metal[3],metal[4]],8,.274,guide=x)
        for side in (-1,1):
            spike(19,w(limit-.075),x*side*.163+d*.142,.041,metal[-1])
        bead=w(limit+.012)+.022*y
        bulb(19,bead,.029,.032,.029,gem,9,True)
    elif spear:
        sweep(19,[w(limit+f) for f in (-.126,-.031,.041,.31)],[0,.068,.053,0],metal[1:],6,.321,guide=x)
    else:
        for s in ([-1,1] if king else [1]):
            sweep(19,[w(limit+f,s*z) for f,z in [(-.321,.19),(-.188,.162),(-.101,.107),(-.016,.084),(.039,.136),(.13,.164)]],
                  [0,.059,.128,.102,.06,0],[metal[-1],metal[-2],metal[2],metal[2],metal[-2],metal[-1]],7,.28,guide=x)
        spike(19,w(limit-.121),d*.342,.049,metal[-1])
    if not king:
        c=ik.el[1]
        bone(15,c-Y*.071,c+Y*.071,.024,cloth)
        plate(15,c+Z*.079,v(.428,.04,1),Y,.221,.317,.081,metal)
        if drake:
            for h in range(8):
                n=Y*cos(pi*h/4)+X*sin(pi*h/4)
                spike(15,c+Z*.082+n*.155,n*.155+Z*.071,.046,metal[4])
        bulb(15,c+Z*.137,.056,.064,.042,metal[-1],10)
yaz(name,code,bones,points,colors,joints,indices,pose,doku='metal' if armor else 'tas',malzemeler=[
    dict(name='Deri',pbrMetallicRoughness=dict(metallicFactor=.144 if armor else .02,roughnessFactor=.732)),
    dict(name='Goz',emissiveFactor=[.169,.571,.051] if mage else [.419,.151,.019],pbrMetallicRoughness=dict(metallicFactor=.078,roughnessFactor=.391))])
