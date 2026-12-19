"""E116. Dikişli kapüşon, anahtarlar ve kemer. Darbeyi sağ el taşır."""
from math import pi,sin,cos
import numpy as np
from savas_agi import v,unit,mix,atolye,yaz
from dovuscu import Dovuscu
from kabuk import kabartma

ik=Dovuscu()
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
X,Y,Z=np.eye(3)
black,dark,fur,cloth,light='171312','30271f','524032','78654a','b49872'
leather,old,skin,tip='593624','6f5242','b39977','d3bd96'
iron,edge,brass='62584e','c5ac8c','b2884f'
def tuft(b,a,d,w,cv,paint=None,flat=.57):
    sweep(b,[a,a+d*.17+cv*.61,a+d*.469+cv,a+d*.786+cv*.7,a+d],[0,w,w*.846,w*.489,0],
          paint or [black,fur,cloth,light,fur],8,flat)
def band(b,a,d,r,paint=leather):
    sweep(b,[a+d*t for t in [-.677,-.509,-.436,.315,.487,.61]],
          [0,r,r*.973,r*.955,r,0],[dark,light,paint,paint,old,dark],14)
def ring(b,a,r,t):
    for j in range(8):
        p=a+v(cos(j*pi/4)*r,sin(j*pi/4)*r,0)
        tail=a+v(cos((j+1)*pi/4)*r,sin((j+1)*pi/4)*r,0)
        band(b,(p+tail)*.5,tail-p,t,brass)
# Sarkan büzgülü tunik
sweep(0,[v(0,y,z) for y,z in [(.721,-.08),(.836,-.061),(.977,-.037),(1.106,-.023),(1.214,.019),
       (1.33,.041),(1.441,.069),(1.512,.092)]],[0,.193,.156,.171,.206,.26,.212,0],
       [black,fur,cloth,dark,cloth,fur,black,black],18,.795)
bulb(0,v(0,1.417,.088),.204,.133,.169,dark,16)
for k in range(3):
    c=v(0,1.366+.038*k,.139)
    sweep(0,[c+Y*u for u in (-.073,-.023,.018,.046,.082)],[0,.234,.217,.211,0],[black,dark,fur,leather,black],16,.891)
H=v(0,1.598,.124)
# Keskin hatlı alın, çökük yanaklar ve çıkıntılı burun.
bulb(1,H,.143,.173,.136,old,16)
bulb(1,H+v(0,-.077,.089),.094,.061,.082,black,14)
bulb(2,H+v(0,-.129,.055),.092,.062,.102,skin,14)
for j in range(-4,5):
    a=H+v(j*.016,-.043,.169-abs(j)*.011)
    tuft(1,a,v(.001,-.04+.01*(j%2),.007),.012,Z*.004,[old,light,tip,light,skin],.901)
sweep(1,[H+v(0,y,z) for y,z in [(.063,.077),(.035,.12),(.004,.177),(-.022,.219),(-.062,.235),(-.09,.237)]],
      [0,.031,.034,.038,.019,0],[old,skin,tip,light,skin,old],10)
for s in (-1,1):
    def p(x,y,z):return H+v(s*x,y,z)
    bulb(1,p(.058,.019,.126),.054,.034,.031,black,10)
    bulb(1,p(.056,.018,.149),.024,.015,.013,'efce83',10,True)
    tuft(1,p(.008,.026,.137),v(s*.111,.059,-.033),.033,Z*.03,[dark,old,skin,old,fur],.992)
    tuft(1,p(.047,-.043,.129),v(s*.061,.034,-.067),.029,Z*.024,[dark,old,skin,old,dark])
    for j in range(3):
        tuft(1,p(.063,.004-.016*j,.145-.009*j),v(.06*s,-.021,-.072),.007,Z*.012,[dark,old,skin,old,dark])
# Açık kapüşonun kumaşının kalınlığı ile yüzü çevreleyen dikişler
for k in range(17):
    u=-.73*pi+k*1.46*pi/16
    radial=v(sin(u),cos(u),0)
    tangent=v(cos(u),-sin(u),0)
    e=H+radial*.196+v(0,.017,.158-.086*abs(u))
    c=H+radial*.207+v(0,.039,-.067)
    d=H+radial*.103+v(0,.063,-.276)
    sweep(1,[d-Z*.124,d,c,c+Z*.1,e,e+Z*.017],[0,.077,.076,.074,.061,0],
          [black,fur,cloth,fur,cloth,dark],8,.467,guide=tangent)
    tuft(1,e-tangent*.034,tangent*.081,.012,Z*.009,[old,skin,light,old,leather],.77)
    if k%3==1:tuft(1,e-radial*.024,-radial*.06,.021,Z*.005)
bulb(1,H-Z*.131,.179,.178,.174,fur,14)
# Köprücükten kemere uzanan kayış ve torbalar.
for i,s in enumerate((-1,1)):
    def p(x,y,z):return v(s*x,y,z)
    b=10+i*3
    a,e,w=ik.kol[i]
    l=4+i*3
    hip,knee,foot=ik.bacak[i]
    sweep(b,[mix(a,e,u) for u in (-.364,.029,.164,.378,.647,.917,1.184)],
          [0,.108,.124,.114,.081,.06,0],[black,fur,cloth,dark,light,skin,old],12)
    plate(b,a+p(.051,.057,.009),p(.546,1,.142),p(-1,.416,0),.171,.149,.126,(black,dark,fur,cloth,light))
    for j in range(5):
        tuft(b,a+p(.01,0,(j-2)*.047),p(.158,-.179+.021*(j%2),.032*(j-2)),.062,p(.066,.041,0))
    band(b+1,(w+e)*.5,w-e,.068,skin)
    for j in range(4):
        band(b+1,mix(e,w,.28+.176*j),(w-e)*.143,.081-j*.008,leather if j!=2 else fur)
    bulb(b+2,w,.059,.076,.053,skin,12)
    for j in range(4):
        c=w+ik.yon*(.044-.026*j)
        d=p(-.096,-.011,.018) if not i else p(.02+.013*j,-.133,.026)
        tuft(b+2,c+p(.044,0,0),d,.022,Z*.045,[old,skin,light,skin,old],.921)
        if i:tuft(b+2,c+p(.041,0,0)+d*.77,p(-.017,-.041,-.012),.014,Z*.008,[dark,iron,old,iron,dark])
    sweep(l,[mix(hip,knee,t) for t in [-.173,.053,.3,.46,.74,.97,1.16]],[0,.131,.123,.131,.098,.081,0],
          [black,dark,cloth,fur,cloth,fur,black],12)
    band(l+1,mix(knee,foot,.47),foot-knee,.078,dark)
    for j in range(4):
        band(l+1,mix(knee,foot,.174+.207*j),(foot-knee)*.164,.089-.009*j,fur if j%2 else leather)
    bulb(l+2,foot+v(0,-.046,.037),.091,.066,.141,old,12)
    for j in range(4):
        c=foot+p(.035*(j-1.5),-.068,.129)
        tuft(l+2,c,p(.015*(j-2),-.019,.121-.011*j),.034,Y*.018,[old,skin,old,iron,dark],.91)
    a=p(.156,.844,.096)
    bulb(3,a,.098,.121,.083,leather,12)
    band(3,a+Y*.077,Y*.048,.077,dark)
    if i:
        ring(3,a+Z*.091,.036,.009)
        band(3,a-Y*.098+Z*.095,Y*.153,.012,brass)
        band(3,a-Y*.147+Z*.095,X*.047,.011,brass)
band(3,ik.pelvis,Y*.092,.216)
for j in range(14):
    r=v(sin(j*pi/7),0,cos(j*pi/7))
    b=16+(1 if abs(r[0])<.431 else (2 if r[0]>0 else 0))
    tuft(b,ik.pelvis+r*.154,r*.091-Y*(.308+.126*sin(j*5)),.082,r*.054)
sweep(0,[v(*p) for p in [(-.196,1.409,.134),(-.129,1.31,.244),(-.054,1.194,.201),(.054,1.091,.143),
      (.144,.932,.098)]],[0,.046,.044,.041,0],[black,leather,old,leather,black],10,.64)
for j in range(-3,4):
    a=v(.046*j,1.411,-.099)
    tuft(20,a,v(.034*j,-.681-.06*cos(j*4),-.198),.097,-Z*.122,[black,dark,fur,cloth,dark])
# Kıvrık kısa bıçak ve deri sarılı kabza.
a=ik.el[0];d=ik.yon
u=unit(np.cross(d,Z))
band(19,a,d*.237,.029,dark)
band(19,a+d*.104,u*.188,.021,iron)
sweep(19,[a+d*t+u*f for t,f in [(.072,0),(.119,.003),(.196,.033),(.28,.045),(.349,.031),(.474,-.016)]],
      [0,.041,.058,.045,.034,0],[dark,iron,light,edge,iron,edge],6,.239,guide=u)
yaz('Kapkacci','E116',ik.bones,points,colors,joints,indices,ik.pose,doku='metal',malzemeler=[
    dict(name='Kumas',pbrMetallicRoughness=dict(metallicFactor=.053,roughnessFactor=.739)),
    dict(name='Goz',emissiveFactor=[.34,.151,.063],pbrMetallicRoughness=dict(metallicFactor=.08,roughnessFactor=.41))])
