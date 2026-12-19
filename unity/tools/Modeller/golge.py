"""E106. İki ayaklı Gölge, pençeler ve gövdeye bağlı alev izleri."""
from math import sin,cos,pi
import numpy as np
from savas_agi import v,unit,mix,atolye,yaz
from ciftayak import hareket

bones=['Spine','Head','Jaw','Bel','BelUcu','LeftArm','LeftForeArm','RightArm','RightForeArm',
       'IzSol','IzSolUc','IzSag','IzSagUc','ThighL','KneeL','FootL','ThighR','KneeR','FootR','LeftHand','RightHand']
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
ink,dark,skin,hi,rim='06060b','15121f','262433','444257','685c88'
X,Y,Z=np.eye(3)
def muscle(j,a,b,w):
    sweep(j,[mix(a,b,t) for t in (-.214,-.021,.112,.247,.476,.751,.942,1.173)],
          [0,w*.696,w*.893,w,w*.956,w*.673,w*.58,0],
          [ink,dark,skin,hi,skin,dark,skin,ink],14,.91)
def smoke(j,a,d,n,w):
    sweep(j,[a+d*t+n*f for t,f in [(0,0),(.143,.16),(.316,.931),(.456,.818),(.754,-.046),(.92,.341),(1,.886)]],
          [0,w,w*.946,w*.712,w*.382,w*.227,0],[ink,dark,skin,dark,hi,skin,rim],9,.741)
def spike(j,a,d,n,w):
    sweep(j,[a+d*t+n*f for t,f in [(0,0),(.156,.383),(.524,1),(.827,.614),(1,0)]],
          [0,w,w*.869,w*.324,0],[dark,skin,hi,dark,rim],9)
sweep(0,[v(0,y,z) for y,z in [(.587,-.114),(.724,-.093),(.813,-.071),(.975,-.032),
      (1.091,.026),(1.239,.066),(1.316,.103),(1.413,.18),(1.502,.221)]],
      [0,.217,.231,.167,.231,.337,.326,.176,0],[ink,skin,dark,ink,dark,skin,hi,skin,ink],20,.768)
H=v(0,1.427,.276)
sweep(1,[H+v(0,y,z) for y,z in [(-.149,.094),(-.094,.066),(-.036,.035),(.029,.012),(.089,-.029),(.147,-.048),(.179,-.066)]],
      [0,.071,.123,.151,.144,.097,0],[ink,ink,dark,ink,dark,skin,ink],16,1.025)
bulb(2,H+v(0,-.093,.084),.078,.064,.071,ink,12)
for h in range(8):
    c=H+v(.102*cos(pi*h/4),.069+.059*sin(pi*h/4),-.059)
    smoke(1,c,v(.083*cos(h),.206+.068*cos(h*5),-.353),X*.053,.046)
for side,s in enumerate((1,-1)):
    def p(x,y,z):return v(s*x,y,z)
    sweep(1,[H+p(x,y,z) for x,y,z in [(.011,-.034,.174),(.044,-.023,.174),(.079,-.008,.15),(.126,.023,.092)]],
          [0,.012,.014,0],['635eb2','dcdcff','957dfd','342158'],9,1,True)
    spike(1,H+p(.012,-.007,.163),p(.141,.079,-.113),Y*.019,.027)
    for j in range(5):
        c=p(.011,1.26-.061*j,.301-.051*j)
        spike(0,c,p(.286-.024*j,.118,-.19),p(.023,-.006,.036),.054-.005*j)
    for j in range(6):
        a=p(.186,1.28,-.073)
        b=a+p(.174+.033*j,.066+.017*j,-.367)
        smoke(9+2*side,a,b-a,p(.013,.071,.004),.064)
        smoke(10+2*side,b+Z*.051,p(.105,.231-.062*j,-.279),X*.071,.038)
    a,b,c=p(.301,1.292,.048),p(.557,1.039,.046),p(.641,.791,.237)
    arm=5+2*side
    muscle(arm,a,b,.132)
    muscle(arm+1,b,c,.101)
    for j in range(4):
        smoke(arm,a+p(.049*j,-.037*j,-.041),p(.123,.163-.038*j,-.27),Y*.046,.046)
        smoke(arm+1,mix(b,c,.11+.148*j),p(.106,.194,-.154),X*.053,.039)
    hand=19+side
    muscle(hand,c,c+p(.018,-.128,.093),.09)
    for j in range(5):
        u=c+p((j-2)*.031,-.079,.058)
        d=p((j-2)*.033,-.174+.021*abs(j-2),.156-.016*j)
        spike(hand,u,d,p(.018,-.009,.054),.027)
        spike(hand,u+d*.795+Z*.028,p(-.029,-.063,-.036),Z*.019,.014)
    leg=13+3*side
    a,b,c=p(.152,.77,-.046),p(.332,.469,.157),p(.355,.287,-.046)
    muscle(leg,a,b,.141)
    muscle(leg+1,b,c,.097)
    spike(leg+1,b-Y*.067,p(.051,.158,.076),Z*.041,.069)
    muscle(leg+2,c,p(.371,.091,.095),.082)
    bulb(leg+2,p(.371,.078,.11),.115,.074,.151,skin,12)
    for h in range(-2,3):
        spike(leg+2,p(.371+.041*h,.078,.153),p(.024*h,-.072,.173-.026*abs(h)),Y*.023,.034)
    for j in range(3):
        smoke(3,p(.121,.791,-.113),p(.064*j,-.139,-.42),X*.061,.073)
        smoke(4,p(.122+.06*j,.668,-.496),p(.016,-.209,-.202),X*.082,.051)
yaz('Golge','E106',bones,points,colors,joints,indices,lambda n,t:hareket(n,t,True,diz=True),doku='kircil',malzemeler=[
    dict(name='Karanlik',pbrMetallicRoughness=dict(metallicFactor=.139,roughnessFactor=.493)),
    dict(name='Bakis',emissiveFactor=[.271,.16,.495],pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.413))])
