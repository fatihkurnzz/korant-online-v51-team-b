"""Korant E007, E031, E039, E143, E144. Yerdeki sarmal, hareketli boyun ve çene."""
from math import sin,cos,pi
import argparse
import numpy as np
from kabuk import kabartma
from savas_agi import v,unit,rot,turn,combine,quat,mix,bell,smooth,atolye,yaz

palette={
    'E007':('KanSolucani','18121f','34202d','453541','746071','a18a98','c42334','ff2015'),
    'E031':('DevSolucan','231519','51302b','674539','986e52','cfaa78','f78321','ffac30'),
    'E039':('ToprakSolucani','281e1b','48362b','756453','9f937d','cdc0a4','ed8524','ffb13c'),
    'E143':('OrmanSulugu','231c16','402a1d','654526','95714a','c7a570','74bf49','a2ff53'),
    'E144':('ZirhliSolucan','201c20','44342d','544d4d','796f6b','b89473','bb6727','ff9b28')}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',choices=palette)
code=parser.parse_args().id
name,ink,low,shell,mid,rim,vein,eye=palette[code]
blood=code=='E007'
boss=code=='E031'
wood=code=='E143'
earth=code=='E039'
iron=code=='E144'
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plaka=kabartma(points,colors,joints,indices)
X,Y,Z=np.eye(3)
bones=['Halka'+str(i) for i in range(17)]+['Head','Jaw','LeftHand','RightHand']
bones[12]='Spine'
# Sarım önde zemine basar. Yukarı kalkan sekiz boğumun başlangıcı değişmez.
path=[v(*p) for p in [(-.906,.364,.029),(-.827,.148,-.233),(-.635,.113,-.51),
    (-.327,.119,-.683),(.044,.143,-.727),(.378,.158,-.618),(.624,.173,-.395),
    (.693,.187,-.085),(.593,.204,.231),(.357,.222,.408),(.053,.238,.431),
    (-.069,.445,.382),(-.105,.617,.203),(-.087,.811,.008),(-.051,1.073,-.086),
    (-.021,1.339,-.028),(0,1.493,.166),(0,1.473,.408)]]
rad=[.057,.089,.107,.119,.136,.151,.17,.184,.198,.211,.217,.203,.189,.196,.212,.216,.194]
if boss:rad=[r*(1.09 if i>=10 else 1.) for i,r in enumerate(rad)]

def spur(b,a,d,w,curve,paint=None,flat=1,seg=8):
    sweep(b,[a,a+d*.14+curve*.31,a+d*.39+curve,a+d*.7+curve*.67,a+d],
          [0,w,w*.73,w*.38,0],paint or [ink,low,mid,shell,rim],seg,flat)

def gem(b,a,d,r):
    sweep(b,[a,a+d*.29,a+d*.49,a+d*.85,a+d],[0,r,r*.71,r*.28,0],
          [low,'891623','d63237','ff6540','ffcb94'],5,.8,True)

def twig(b,a,d,normal,r):
    p=[a,a+d*.23,a+d*.57+normal*r*.42,a+d*.73+normal*r,a+d+normal*r*1.5]
    sweep(b,p,[0,r,r*.66,r*.44,0],[low,low,mid,low,rim],8)
    spur(b,p[2],d*.42-normal*r*.2,r*.52,-normal*r*.48)

# Eklem yüzeyleri kabuk altında kalır.
for b,(a,end,r) in enumerate(zip(path,path[1:],rad)):
    d=end-a
    z=unit(d)
    x=unit(np.cross(Y,z)) if b<10 else unit(X-z*z[0])
    y=unit(np.cross(z,x))
    center=(a+end)*.5
    # İç halka ve katlanan zırh kenarları.
    bulb(b,center,r*.963,r*.98,r*.97,low,12)
    sweep(b,[a+d*u for u in (-.34,-.102,.053,.267,.721,.957,1.176,1.32)],
          [0,r*.68,r*.871,r*.95,r*.84,r*.812,r*.65,0],
          [ink,low,low,shell,shell,low,ink,ink],18)
    if earth or blood:
        sweep(b,[a+d*u for u in (.062,.091,.175,.23)],[0,r*.91,r*.939,0],vein,16,1,True)
    for k in range(-2,3):
        theta=k*1.061
        normal=x*sin(theta)+y*cos(theta)
        width=r*(.718 if k==0 else .646)
        c=center+normal*(.714 if k==0 else .746)*r
        # Üst üste gelen plakaların sivri arka ucu, ortada kabartma.
        plaka(b,c+normal*r*.161,normal,d,width*1.116,np.linalg.norm(d)*.724,r*.62,(ink,low,shell,mid,rim))
        if k==0 and (blood or boss):
            spur(b,c,normal*r*1.29-z*r*.74,r*.44,normal*r*.149)
        if abs(k)>1:continue
        if blood:
            gem(b,c+normal*r*.31,normal*r*(.95 if not k else .68)-z*r*.735,r*.275)
        elif wood:
            if (b+abs(k))%2==0:
                twig(b,c+normal*r*.111,-z*r*1.18+normal*r*.659,normal,r*.257)
            if b>1:
                for j in [-1,1]:
                    p=c+normal*r*.49
                    m=np.cross(z,normal)*r*.194*j
                    sweep(b,[p-d*.34,p-d*.17+m*.62,p+m,p+d*.19+m*.47,p+d*.29],
                          [0,r*.045,r*.06,r*.045,0],vein,5,1,True)
        elif iron:
            bulb(b,c+normal*r*.44-d*.246,r*.125,r*.117,r*.117,rim,8)
        elif boss and k and b in (11,13,15,16):
            elbow=c+normal*r*.81+z*r*.075
            spur(b,c,elbow-c,r*.394,normal*r*.12)
            spur(b,elbow-z*r*.17,-Y*r*1.23+Z*r*.45,r*.217,normal*r*.16,[low,shell,rim,mid,rim])
        elif earth:
            spur(b,c,-z*r*.92+normal*r*.59,r*.307,normal*r*.13,[low,shell,mid,rim,shell])
spur(0,path[0]+(path[1]-path[0])*.22,v(.02,.133,.231),.061,-X*.032)
# Baş zırhı ve arkasında görünen ağız boşluğu. Başın yerel eksenleri.
H=path[-1]
size=1.28 if boss else 1.
def head(x,y,z):return H+v(x,y,z)*size
throat='39141a'
fang='f2d3a2'
opening=.143 if boss else .066
bulb(17,head(0,-.044,.122),.182*size,opening*size*1.118,.139*size,throat,18)
sweep(17,[head(0,y,z) for y,z in [(.004,-.225),(.026,-.119),(.038,.014),(.051,.154),(.045,.275),(.027,.335),(.008,.38)]],
      [0,.18*size,.209*size,.199*size,.14*size,.083*size,0],[ink,low,shell,mid,shell,mid,ink],20,.59 if boss else .69)
j=-opening-.052
sweep(18,[head(0,y,z) for y,z in [(-.062,-.083),(-.098,.01),(j,.127),(j,.221),(j+.015,.292),(j+.01,.336)]],
      [0,.116*size,.166*size,.147*size,.095*size,0],[ink,low,shell,mid,shell,rim],16,.377)
sweep(18,[head(0,y,z) for y,z in [(-.07,.008),(-.099,.112),(j+.066,.218),(j+.055,.29)]],
      [0,.118*size,.094*size,0],['250e12',throat,'933c38',throat],14,.31)
for n in range(-6,7):
    a=n*pi/14
    x=.164*sin(a)
    length=(.07+.038*(n%2)+.05*(abs(n)==4))*(1.13 if boss else .68)
    p=head(x,-.013,.199+.149*cos(a))
    spur(17,p,v(-x*.11,-length,.009),.018*size,Z*.017,[low,'ae8056',fang,fang,'fff7c7'])
    p=head(x*.851,j+.026,.181+.123*cos(a))
    spur(18,p,v(-x*.13,length*.75,.006),.016*size,Z*.013,[low,'ae8056',fang,fang,'fff7c7'])
for n,s in enumerate((-1,1)):
    def p(x,y,z):return head(x*s,y,z)
    def d(x,y,z):return v(x*s,y,z)*size
    for i in range(4):
        a=p(.037+.039*i,.131-.011*i,.285-.035*i)
        spur(17,a,d(.037+.021*i,.085,-.319),.069*size,d(.011,.037,0),
             [low,mid,rim if iron else mid,shell,ink],.58)
        if i<3:
            a=p(.161,.062-.031*i,.115-.06*i)
            spur(17,a,d(.115,.073,-.165),.064*size,d(.012,.02,0))
    plaka(17,p(.109,.094,.196),d(.54,1,.27),d(-.06,-.048,.2),.114*size,.172*size,.09*size,(ink,low,shell,mid,rim))
    # Yeşil dal, kızıl taş veya iri kıvrık boynuz.
    a=p(.117,.109,.078)
    if wood:
        twig(17,a,d(.164,.259,-.397),d(.42,.46,0),.054)
        twig(17,p(.073,.139,.149),d(.044,.183,-.272),d(0,.51,0),.03)
    elif blood:
        gem(17,p(.052,.134,.219),d(.033,.227,-.156),.058)
        spur(17,a,d(.102,.309,-.284),.076,d(.063,.022,0))
    elif iron:
        sweep(17,[a+d(x,y,z) for x,y,z in [(0,-.06,.023),(.029,.029,0),(.112,.102,-.095),
            (.157,.213,-.121),(.121,.281,-.119),(.077,.37,-.054)]],[0,.079,.065,.043,.031,0],
            [ink,low,rim,mid,low,rim],12)
        for i in range(3):
            bulb(17,p(.045+.041*i,.124,.253-.039*i),.013,.016,.019,rim,8)
    else:
        spur(17,a,d(.102,.137,-.21),.062*size,d(.02,.043,0))
    for k in range(3 if boss else 1):
        a=p(.139+.032*k,.064+.01*k,.258-.063*k)
        bulb(17,a,.059*size,.051*size,.047*size,ink,10)
        bulb(17,a+d(.015,.003,.015),.04*size,.033*size,.036*size,eye,10,True)
        spur(17,a+d(-.061,.014,.048),d(.129,.083,-.087),.038*size,d(0,.016,.005),[low,shell,rim,mid,ink])
    b=19+n
    a=p(.157,-.038,.043)
    if iron or boss:
        bulb(b,a,.071*size,.071*size,.071*size,low,10)
        sweep(b,[a+d(*k) for k in [(0,0,0),(.053,0,.059),(.112,-.064,.121),(.149,-.084,.236),(.095,-.137,.309),(.032,-.15,.331)]],
              [0,.056*size,.057*size,.044*size,.023*size,0],[ink,rim,shell,mid,rim,fang],10)
        spur(b,a+d(.108,-.061,.122),d(.141,.024,.077),.032*size,d(.022,.009,0))
    else:
        spur(b,a,d(.146,.032,-.153),.062*size,d(.021,0,0),[low,mid,rim,mid,ink])
    if blood:gem(17,p(.001,.146,.074),d(.124,.273,-.256),.051)
    if boss:spur(18,p(.102,j-.008,.237),d(.056,-.052,.103),.029,d(.009,-.021,0))

def pose(name,t):
    die=smooth((t if name=='Olum' else 1-t)/.91) if name in ('Olum','Dirilme') else 0.
    second=name=='Saldiri2'
    hit=.55 if second else .45
    charge=bell(t,hit-.229,.201) if name.startswith('Saldiri') else 0.
    strike=bell(t,hit,.246) if name.startswith('Saldiri') else 0.
    cast=bell(t,.479,.47) if name in ('Buyu','Zafer') else 0.
    hurt=bell(t,.34,.323) if name=='Vurulma' else 0.
    ready=bell(t,.57,.424) if name=='Hazirlik' else 0.
    w=2*pi*t
    run=name=='Giris'
    out=[(v(0,0,0),quat(Y,0)) for _ in bones]
    def pivot(b,parent,p,q):
        u,r=out[parent]
        h=combine(r,q)
        out[b]=u+rot(r,p)-rot(h,p),h
    # Yere oturan son üç halka sürüklenmez. Kuyruk bağımsız bir dalga izler.
    for i in range(6,-1,-1):
        swing=(.069+.109*run)*sin(w-i*.64)+.039*strike+.025*die
        pivot(i,i+1,path[i+1],quat(Y,swing))
    for i in range(10,17):
        k=i-10
        lunge=(.24,.23,.193,.138,.084,-.042,-.111)[k]*strike
        bend=(.133,.078,.086,.055,-.034,-.076,-.135)[k]
        a=lunge+(.019+.032*run)*sin(w-k*.63)*(1-die)
        a+=bend*(-charge-.71*cast-.76*hurt+.45*ready)
        a+=die*(.41,.55,.426,.072,-.28,-.563,-.48)[k]
        side=(.023+.049*run)*cos(w-.53*k)*(1-die)
        side+=(1 if second else -1)*(.05*charge-.037*strike)+.194*die
        pivot(i,i-1,path[i],combine(quat(Z,side),quat(X,a)))
    pivot(17,16,H,combine(quat(X,.036*sin(w)*(1-die)-.326*strike-.096*cast+.18*hurt+.121*die),
                            quat(Y,.085*sin(w-.85)*(1-die)+(.26 if second else -.26)*strike)))
    snap=bell(t,hit-.113,.117) if name.startswith('Saldiri') else 0.
    gape=.069+.057*sin(w)*(1-die)+.419*charge+.595*snap-.136*strike+.529*cast+.18*ready+.192*die
    pivot(18,17,head(0,-.076,-.011),quat(X,gape))
    for i,s in enumerate((-1,1)):
        pivot(19+i,17,head(s*.157,-.038,.043),quat(Y,s*(gape*.628+.043*cos(w)*(1-die)-.156*strike)))
    return out

yaz(name,code,bones,points,colors,joints,indices,pose,doku='agac' if wood else 'metal' if iron else 'tas',malzemeler=[
    dict(name='Kabuk',pbrMetallicRoughness=dict(metallicFactor=.39 if iron else .075,roughnessFactor=.48 if iron else .671)),
    dict(name='Damar',emissiveFactor=[.035,.29,.019] if wood else [.45,.013,.002] if blood else [.72,.135,.004],
         pbrMetallicRoughness=dict(metallicFactor=.13,roughnessFactor=.41))])
