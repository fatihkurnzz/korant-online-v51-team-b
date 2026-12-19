"""E090. Dallı boynuz, dikenli sırt, çene ve dört ayrı pati."""
from math import sin,cos
from sicrama import Sicrama
from savas_agi import v,unit,mix,atolye,yaz

rig=Sicrama()
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
dark,fur,light,pale='25241E','605C4D','9A876C','DBC9A6'
wood,tip,black='57432B','A38A5C','231C1C'

def spike(j,p,d,r,c0=wood,c1=tip,curve=v(0,0,0),flat=1):
    sweep(j,[p,p+d*.15,p+d*.49+curve,p+d*.78+curve*.67,p+d],
          [0,r,.68*r,.31*r,0],[dark,c0,c0,c1,c1],8,flat)

sweep(0,[v(0,h,z) for z,h in [(-.568,.494),(-.47,.518),(-.321,.524),(-.159,.513),(.053,.495),(.238,.523),(.332,.55),(.446,.545)]],
      [0,.158,.229,.215,.184,.205,.179,0],[dark,fur,light,fur,dark,fur,light,pale],22,1.07)
sweep(4,[v(0,.475,-.439),v(0,.522,-.54),v(0,.621,-.619),v(0,.741,-.656)],[0,.089,.077,0],[fur,pale,light,pale],12)
bulb(8,v(0,.589,.341),.186,.214,.2,fur,16)
bulb(1,v(0,.693,.491),.163,.158,.183,light,18)
bulb(1,v(0,.651,.589),.129,.098,.126,fur)
bulb(1,v(0,.63,.706),.048,.029,.025,'4B3026')
bulb(2,v(0,.552,.585),.103,.052,.091,light)
bulb(2,v(0,.579,.612),.087,.038,.075,'521D1A')
for side,s in enumerate([1,-1]):
    def p(x,y,z):return v(x*s,y,z)
    # Yeledeki kısa ve geriye yatan tutamlar sırtın dış çizgisini kırar.
    for h in range(3):
        for k in range(9):
            phase=h*3.81+k*1.939
            z=.332-.081*k-.025*h+.019*cos(phase)
            point=p(.107+.026*h,.676-.036*h+.018*sin(phase),z)
            spike(0,point,p(.051+.021*cos(phase),.071-.03*h+.034*sin(phase),-.067-.022*cos(phase)),
                  .031,fur,light if (k+h)%4 else dark,flat=.681)
    # Göz çukuru ve kaş kemeri.
    bulb(1,p(.115,.703,.599),.045,.043,.047,dark)
    bulb(1,p(.126,.704,.62),.03,.025,.032,'BDDA4D',12,True)
    bulb(1,p(.145,.704,.641),.008,.018,.008,black,8)
    sweep(1,[p(.037,.714,.672),p(.085,.724,.65),p(.138,.745,.597),p(.187,.776,.512)],
          [0,.025,.031,0],[fur,light,fur,dark])
    bulb(1,p(.05,.619,.645),.062,.049,.06,pale)
    for n in range(3):
        spike(1,p(.021+.022*n,.612,.68-.009*n),p(.005,-.059+.008*n,.002),.016,pale,'FFF0CB')
        spike(2,p(.037+.021*n,.543,.663-.011*n),p(.008,.041,.021),.011,pale,'FFF0CB')
    # İki yüzü farklı deri ve iç kulak.
    for inside in (False,True):
        path=[(.061,.744,.457),(.093,.837,.419),(.121,.939,.368),(.163,1.082,.289),(.191,1.19,.228),(.192,1.241,.208)]
        if inside:path=path[1:]
        sweep(5+side,[p(x,y,z+(.024 if inside else 0)) for x,y,z in path],
              [0,.034,.053,.031,0] if inside else [0,.047,.075,.089,.045,0],
              [dark,'965948','CE9070','AD7258',dark] if inside else [dark,fur,light,light,fur,dark],
              14,.165 if inside else .357)
    # Ana boynuz ve üç çatal.
    sweep(1,[p(x,y,z) for x,y,z in [(.057,.753,.565),(.087,.828,.567),(.158,.877,.586),(.22,.954,.578),(.24,1.069,.548),(.216,1.16,.559)]],
          [0,.042,.034,.026,.017,0],[dark,wood,wood,wood,tip,pale])
    spike(1,p(.132,.859,.584),p(.183,.096,.014),.022,wood,tip,p(.011,-.023,.014))
    spike(1,p(.107,.844,.579),p(.013,.166,.056),.019,wood,tip,p(-.021,.025,.006))
    spike(1,p(.219,.954,.573),p(.092,.121,-.02),.018)
    for n in range(6):
        z=.312-.128*n
        spike(0,p(.081,.642,z),p(.131,.183,-.157),.039,wood,tip,p(-.018,.022,0))
        spike(0,p(.135,.591,z),p(.095,.062,-.165),.057,fur,light,flat=.62)
        spike(8,p(.079,.61,.29+.018*n),p(.095,.04-.045*n,-.128),.048,light,fur)
        spike(1,p(.097,.708-.022*n,.54),p(.113,-.044-.009*n,-.102),.046,light,pale,flat=.78)
for i,(a,m,b,*_) in enumerate(rig.legs):
    j=9+i*3
    front=i<2
    sweep(j,[a+.39*(a-m),a,mix(a,m,.51),m,m+.2*(m-a)],
          [0,.106 if front else .145,.091 if front else .131,.06,0],[dark,fur,light,fur,dark],14)
    sweep(j+1,[m+.23*(m-b),m,mix(m,b,.38),b,b+.21*(b-m)],[0,.071,.063,.041,0],[dark,fur,light,fur,dark],12)
    bulb(j+2,b+v(0,-.019,.037),.069,.052,.096,fur,12)
    for n in (-1,0,1):
        e=b+v(.039*n,-.033,.114-abs(n)*.018)
        bulb(j+2,e,.027,.036,.064,light,10)
        spike(j+2,e+v(0,.009,.031),v(.009*n,-.039,.059),.018,dark,tip,v(0,.01,0))
yaz('Tavsan','E090',rig.bones,points,colors,joints,indices,rig.pose,doku='kircil',malzemeler=[
    dict(name='Post',pbrMetallicRoughness=dict(metallicFactor=.027,roughnessFactor=.86)),
    dict(name='Goz',emissiveFactor=[.293,.385,.047],pbrMetallicRoughness=dict(metallicFactor=.09,roughnessFactor=.29))])
