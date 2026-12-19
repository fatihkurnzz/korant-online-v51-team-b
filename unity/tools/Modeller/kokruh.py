"""E123–126. Gövdeye bağlı kökler, göğüs oyuğu, çatallı taç ve asa."""
import argparse
from math import pi,sin,cos
from savas_agi import v,unit,quat,combine,mix,bell,atolye,yaz
from yumruk import Yumruk,don,uygula,X,Y,Z
from kabuk import kabartma
secenek={'E123':('TitanFilizi','291D15 59412C 916641 B89259 C9BC7D','CCFE5E'),
         'E124':('AgacHayaleti','211E19 524C42 887861 B8AB88 D6CFB4','78FFC2'),
         'E125':('AgacBeyi','201C17 463425 765539 998456 C5A571','50FFAC'),
         'E126':('KulHayaleti','171519 35282A 513D39 806257 B48767','FF5817')}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('kod',choices=secenek)
code=parser.parse_args().kod
name,pal,glow=secenek[code];bark=pal.split()
ink,dark,base,hi,edge=bark
king=code=='E125'
ash=code=='E126'
oak=code=='E123'
rig=Yumruk()
def pose(name,t):
    out=rig.pose(name,t)
    if king:
        f=rig.arm[0][2]
        hit=bell(t,.45,.31) if name=='Saldiri1' else 0
        tilt=1.12*hit+.068*sin(2*pi*t)
        if name=='Olum':tilt+=1.45*t
        if name=='Dirilme':tilt+=1.45*(1-t)
        q=combine(quat(Z,.067),quat(X,tilt))
        to=uygula(out[6],f)
        out[6]=don(f,q,to-f)
    return out
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
def branch(b,p,d,r,w=v(0,0,0),cols=None):
    sweep(b,[p,p+d*.157,p+d*.417+w,p+d*.713+.45*w,p+d*.9+.39*w,p+d],
          [0,r,.762*r,.516*r,.271*r,0],cols or [ink,dark,base,hi,base,edge],8)
def sap(b,p,d,r):
    sweep(b,[p,p+d*.33,p+d*.71,p+d],[0,r,r*.91,0],glow,8,.73,True)
def trunk(b,a,c,r):
    d=c-a
    sweep(b,[a+d*t for t in (-.25,-.05,.32,.63,1.,1.233)],[0,r*.74,r,r*.797,r*.641,0],
          [ink,dark,dark,ink,base,dark],12)
    for k in range(6):
        theta=(k+.379)*pi/3
        u=(cos(theta)*X+sin(theta)*Z)*r
        w=(cos(theta+.816)*X+sin(theta+.816)*Z)*r
        branch(b,a-.145*d+u*.56,d*1.297+w*.82-u*.43,.37*r,w*.27)
    sap(b,a+Z*r*.901,d*.871,r*.16)
trunk(0,v(0,.826,0),v(0,1.505,-.027),.276)
bulb(3,v(0,.817,-.031),.184,.162,.147,dark)
bulb(20,v(0,1.214,.17),.203,.269,.111,glow,14,True)
bulb(19,v(0,1.398,-.19),.256,.203,.138,base)
bulb(1,v(0,1.561,.272),.162,.187,.14,base,16)
bulb(2,v(0,1.462,.331),.094,.096,.061,ink,12)
sap(2,v(0,1.391,.382),Y*.113,.049)
plate(1,v(0,1.681,.368),Z,Y,.124,.117,.09,bark)
for i,s in enumerate([-1,1]):
    def p(x,y,z):return v(s*x,y,z)
    # Oyulmuş göz çukuru ve içinden çıkan ışık.
    bulb(1,p(.068,1.602,.388),.069,.047,.036,ink,10)
    sap(1,p(.019,1.586,.419),p(.103,.038,-.013),.022)
    branch(1,p(.01,1.583,.421),p(.176,.161,-.112),.037,p(.026,-.018,.017))
    branch(1,p(.143,1.578,.32),p(-.063,-.201,.059),.049,p(.001,.001,.041))
    for k in range(3):
        branch(1,p(.019+.026*k,1.571,.403),p(.006,-.096+.012*k,.015),.021)
        branch(2,p(.027*k,1.466,.372),p(.013,-.145-.024*k,.019),.023)
    if not oak:
        q=p(.064,1.643,.246)
        d=p(.396 if king else .222,.474 if king else .397,-.074)
        branch(1,q,d,.074,p(.061,-.073,.009))
        for k in range(3):
            r=q+d*(.244+.192*k)+p(.041,-.055,.008)
            branch(1,r,p(.162,.188-.046*k,-.087),.034,p(.015,-.04,.008))
            branch(1,r,p(-.083,.198,.027),.026,p(.029,.025,-.021))
    for k in range(4):
        h=1.431-.088*k
        branch(0,p(.306-.024*k,h,.116),p(-.28+.026*k,-.116,.177),.039,p(.011,-.033,.082))
    a,m,b=rig.arm[i]
    j=4+3*i
    trunk(j,a,m,.122 if not oak else .171)
    trunk(j+1,m,b,.124 if not oak else .172)
    plate(16+i,a+p(.045,.032,.048),p(.551,.72,.56),p(.078,-.067,.315),
          .211 if oak else .156,.214,.197,bark)
    for k in range(3):
        q=a+p(.056+.049*k,.101,.071-.084*k)
        d=p(.188-.031*k,.199-.028*k,-.067)
        branch(16+i,q,d,.04,p(-.03,.039,0))
        branch(16+i,q+d*.267,p(.116,.06,-.013),.031)
        if oak:bulb(16+i,q+d,.031,.013,.048,'72973D',8)
        elif not ash:sap(16+i,q,d*.721,.029)
    if ash:
        for k in range(2):
            seq=[]
            for step in range(29):
                f=step/28;ang=f*3*pi+k*pi
                seq.append(mix(m,b,.086+.811*f)+.144*(X*cos(ang)+Z*sin(ang)))
            sweep(j+1,seq,[0]+[.019]*27+[0],'827369',6)
    bulb(j+2,b,.109,.113,.102,base,12)
    for k in range(4):
        q=b+p(.061-.041*k,-.008,.053)
        if oak or king and i==0:
            branch(j+2,q,p(.011,-.116,.057),.043,p(0,-.016,.022))
        else:
            sweep(j+2,[q,q+p(.018,-.071,.062),q+p(.023,-.137,.038),q+p(.02,-.195,-.036),q+p(.004,-.195,-.111)],
                  [0,.032,.021,.018,0],[ink,base,hi,base,dark],7)
    if king and i==0:
        # Asa ve sağ avuç aynı eklem uzayında.
        sweep(6,[b+v(0,h,.036) for h in (-.693,-.617,-.284,0,.52,.781,1.102)],
              [0,.03,.027,.039,.036,.081,0],[ink,dark,base,base,dark,hi,edge],11)
        sap(6,b+v(0,.654,.065),v(0,.449,.031),.061)
        for u in (-1,1):
            branch(6,b+v(0,.618,.057),v(.162*u,.569,.032),.061,p(.011,.01,-.04))
    j=10+3*i
    a,m,b=rig.leg[i]
    trunk(j,a,m,.149 if oak else .111)
    trunk(j+1,m,b,.112)
    plate(j+1,m+p(.022,-.023,.106),p(.156,0,1),Y,.094,.129,.058,bark)
    bulb(j+2,b-p(0,.024,0),.103,.088,.103,base,10)
    for k in (-1,0,1,2):
        d=.091*(k-.625)
        sweep(j+2,[b,b+p(.33*d,-.059,.046),b+p(d,-.094,.101),b+p(d*1.12,-.093,.159),b+p(d*1.417,-.138,.234)],
              [0,.054,.04,.033,0],[dark,base,hi,base,dark],8)
yaz(name,code,rig.bones,points,colors,joints,indices,pose,doku='agac',malzemeler=[
    dict(name='Kabuk',pbrMetallicRoughness=dict(metallicFactor=.037,roughnessFactor=.86)),
    dict(name='Ruh',emissiveFactor=[.502,.087,.015] if ash else [.097,.43,.214],pbrMetallicRoughness=dict(metallicFactor=.084,roughnessFactor=.48))])
