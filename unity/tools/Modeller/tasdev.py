"""Korant E025, E030, E043, E047, E048, E120 ve E136. Taş kabuk, zincir, rün ve kor."""
from math import sin,cos,pi
import argparse
from savas_agi import v,unit,mix,atolye,yaz
from yumruk import Yumruk,X,Y,Z
from kabuk import kabartma

katalog={
 'E085':('CamurAdam','221912 4C382A 705437 A5895B BFA578','FFE980'),
 'E100':('KumAdam','462D1A 96582E C28849 DEA960 EDCF8D','FFE393'),
 'E025':('KaraTas','141122 302B44 514D70 8685AA BEB3E6','C881FF'),
 'E030':('ColGolemi','362619 826039 B88A59 D9B678 EFD297','FFBB3D'),
 'E043':('AtesKayasi','241315 56332A 804332 AA6952 CE8564','FF781A'),
 'E047':('DevGolem','251F20 494141 716A65 9E9791 D1B18C','FF7A16'),
 'E048':('DevKaya','352F22 635C45 948C68 B1A98D DCD8C0','FFBE60'),
 'E120':('TasGolem','201F20 444443 686961 999B92 C9C3AB','77DCFF'),
 'E136':('VolkanKayasi','241517 4F2C2E 643A36 945448 C9876C','FF801D')}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('kod',choices=katalog)
code=parser.parse_args().kod
name,palette,light=katalog[code]
rock=palette.split()
ink,low,base,hi,rim=rock
iron='22191A 463432 73594B AC9073 E7BA80'.split()
sand=code=='E100'
mud=code=='E085'
desert=code=='E030' or sand
lava=code in ('E043','E136')
crystal=code=='E025'
chain=code in ('E047','E120')
crown=code=='E047'
claws=crystal or lava or sand or mud
rig=Yumruk()
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
def block(j,p,a,b,c,col=rock):
    k,l,m,h,r=col
    sweep(j,[p+Y*f*b for f in (-1,-.88,-.62,.23,.66,.89,1)],
          [0,a*.62,a*.93,a,a*.9,a*.57,0],[k,l,m,m,h,h,r],8,c/a)
def bar(j,a,b,r,c,glow=False,flat=1):
    sweep(j,[a,mix(a,b,.124),mix(a,b,.829),b],[0,r,r,0],c,8,flat,glow)
def spike(j,a,d,w,shades=rock):
    k,l,m,h,r=shades
    sweep(j,[a,a+d*.19,a+d*.44,a+d*.83,a+d],[0,w,.78*w,.27*w,0],[k,l,m,h,r],6)
def girdle(j,a,b,t,r,w):
    q=mix(a,b,t)
    z=unit(b-a)*w
    sweep(j,[q+z*f for f in (-1,-.93,-.77,.74,.96,1)],
          [0,r*.96,r,r,r*.94,0],[iron[0],iron[1],iron[3],iron[2],iron[4],iron[0]],12)
    for u in (-.76,0,.76):
        bulb(j,q+r*(Z*cos(u)+X*sin(u)),.015,.014,.013,iron[4],7)
def core(j,p,r,h,l):
    bulb(j,p,r,h,l,light,10,True)

# Nervürlerle örtülü ayrı göğüs ve karın.
block(3,v(0,.823,-.038),.238,.197,.185)
block(0,v(0,1.273,-.049),.411,.396,.259)
block(0,v(0,1.076,.001),.271,.298,.194)
block(19,v(0,1.41,-.173),.261,.221,.168)
if crown or lava:
    core(20,v(0,1.026,.143),.186,.154,.093)
    if crown:
        for n in range(-3,4):
            bar(20,v(.048*n,.903,.238-.005*n*n),v(.052*n,1.154,.238-.005*n*n),.014,iron[2])
elif crystal or desert:
    core(20,v(0,1.338,.216),.087,.119,.039)
else:
    for n in (-1,1):
        block(20,v(.084*n,1.048,.132),.101,.144,.087)
# Anıtsal maske, alın, alınaltı, çene
block(1,v(0,1.561,.244),.186,.207,.174)
plate(1,v(0,1.672,.384),Z,Y,.157,.097,.069,iron if crown else rock)
block(2,v(0,1.452,.369),.102,.069,.079)
block(1,v(0,1.546,.404),.036,.073,.045)
if sand:
    for k in range(4):
        path=[]
        for h in range(23):
            a=h*2*pi/22+k*.14
            path.append(v(.208*cos(a),1.522+.064*k+.055*sin(a*2+k),.24+.203*sin(a)))
        sweep(1,path,[0]+[.038]*21+[0],rock[2+k%2],9)
if mud:
    block(1,v(0,1.465,.427),.107,.056,.019,[ink]*5)
    for k in range(-3,4):
        spike(1,v(.026*k,1.532,.443),v(0,-.061+.01*abs(k),.011),.014)
if crystal or crown:spike(1,v(0,1.646,.332),v(0,.257,-.094),.055,iron if crown else rock)
for i,s in enumerate((-1,1)):
    def p(x,y,z):return v(x*s,y,z)
    n=unit(p(.28,0,1))
    plate(1,p(.096,1.508,.384),n,p(.173,.962,0),.061,.092,.059,rock)
    block(1,p(.073,1.593,.393),.076,.044,.028,[ink,ink,low,low,base])
    sweep(1,[p(.019,1.576,.42),p(.053,1.586,.425),p(.089,1.598,.418),p(.126,1.615,.405)],
          [0,.021,.019,0],light,8,.78,True,guide=Y)
    bar(1,p(.009,1.608,.445),p(.163,1.656,.401),.034,iron[3] if crown else base)
    if lava:
        for k in (1,2,3):spike(1,p(k*.021,1.501,.428),p(.012,-.039,.014),.012)
    if code=='E136' or crown:
        sweep(1,[p(.097,1.659,.281),p(.155,1.709,.266),p(.214,1.815,.207),p(.17,1.971,.243)],
              [0,.071,.051,0],[ink,base,hi,rim],7)
    if code=='E043' or crystal:
        for k in range(3):
            spike(18,p(.077*k,1.663,.25),p(.031,.323-.062*k,-.144),.068)
            if lava:bar(18,p(.074*k,1.697,.311),p(.097*k,1.906-.053*k,.201),.018,light,True)
    plate(0,p(.188,1.322,.196),n,p(.319,.93,0),.185,.157,.127,rock)
    for k in (0,1):
        plate(0,p(.183-.018*k,1.177-.113*k,.136),n,Y,.109,.083,.062,rock)
    if chain:
        for h in range(10):
            t=h/9
            q=p(.302*(1-2*t),1.49-.433*t,.279-.063*(1-2*t)**2+.023*s)
            d=p(-.044,-.032,0);u=p(.013,-.018,.002) if h%2 else Z*.023
            for sign in (-1,1):bar(0,q-d,q+sign*u,.012,iron[3]);bar(0,q+sign*u,q+d,.012,iron[3])
    if lava or crystal or desert:
        line=[p(.023,1.329,.247),p(.112,1.307,.275),p(.189,1.357,.278),p(.283,1.349,.245)]
        sweep(0,line,[0,.013,.013,0],light,7,1,True)
    j=4+3*i
    a,b,c=rig.arm[i]
    for k,(u,w,r) in enumerate([(a,b,.169),(b,c,.159)]):
        sweep(j+k,[mix(u,w,t) for t in (-.216,.032,.411,.706,.977,1.224)],
              [0,r*.891,r,r*.912,r*.647,0],[ink,low,base,base,low,ink],10)
        plate(j+k,mix(u,w,.45)+v(.064*s,0,.106),p(.381,.047,.821),u-w,.135,.205,.101,rock if not desert or sand else iron)
        if lava or crystal:
            sweep(j+k,[mix(u,w,t)+Z*.167+X*.046*s for t in (.15,.39,.57,.93)],[0,.015,.018,0],light,6,1,True)
    if not claws:
        girdle(j+1,b,c,.223,.178,.05)
        girdle(j+1,b,c,.789,.144,.043)
    block(j+2,c,.152,.154,.16)
    for k in range(4):
        q=c+p(.077-.055*k,-.043,.098)
        if claws:
            sweep(j+2,[q,q+v(0,-.079,.06),q+v(0,-.162,.056),q+v(0,-.226,-.022)],
                  [0,.042,.032,0],[low,base,hi,rim],7)
        else:
            block(j+2,q,.039,.089,.079)
    block(j+2,c+p(-.127,.024,.068),.058,.098,.071)
    j=16+i
    block(j,a,.227,.225,.23)
    plate(j,a+p(.076,.012,.146),p(.473,.295,.762),Y,.231,.202,.115,iron if chain or (desert and not sand) else rock)
    if mud:
        for k in range(4):
            block(j,a+p(.037+.044*k,.164-.018*k,.089-.072*k),.108,.105,.092,
                  [ink,'46422C','6C633C','979158','AA986A'])
            branch=a+p(.128+.03*k,-.021,.13-.061*k)
            spike(j,branch,p(-.037,-.301+.025*k,.041),.042)
    if not mud and not desert and code!='E120':
        for k in range(3):
            d=p(.31+.327*k,1-.242*k,-.155)
            spike(j,a+d*.117,d*(.295 if crystal else .242),.078,iron if crown else rock)
    if crystal or lava:
        spike(j,a+p(.306,.061,0),p(.226,.244,-.06),.071)
        spike(j,a+p(.316,-.099,.018),p(.169,.127,-.037),.043)
    if sand:
        for k in range(3):
            q=b+p(.124,-.086*k,.019)
            sweep(5+3*i,[q,q+p(.068,.156,0),q+p(.017,.242,.036),q+p(-.019,.391,.176)],
                  [0,.054,.031,0],[low,hi,rim,hi],8)
    if desert and not sand:
        for h in range(3):
            q=a+p(.08+.045*h,.01,.244)
            bar(j,q,q+Y*(.097-.02*h),.013,light,True)
    j=10+3*i
    u,m,w=rig.leg[i]
    if desert:
        for z in range(3):
            q=p(.192+.103*z,.263+.181*z,.126*s)
            spike(j+z,q,p(.086,.117,-.121),.052)
        continue
    for k,(h,l,r) in enumerate([(u,m,.163),(m,w,.132)]):
        sweep(j+k,[mix(h,l,f) for f in (-.28,0,.335,.736,1.,1.202)],[0,r*.829,r,r*.918,r*.73,0],
              [ink,low,base,base,low,ink],9)
        plate(j+k,mix(h,l,.441)+Z*(r-.014),p(.211,0,.919),h-l,r*.923,.211,.084,rock)
    block(j+1,m,.148,.135,.144)
    if claws:
        spike(j+1,m,p(.169,-.038,.152),.068)
    if lava:
        core(j+1,m+v(0,.01,.135),.019,.042,.01)
    block(j+2,w+v(0,-.019,.042),.151,.119,.196)
    for h in (-1,0,1):block(j+2,w+p(.081*h,-.068,.173-.024*abs(h)),.056,.069,.104)
if desert:
    # Fırtınanın yoğun çekirdeği ve birbirinden farklı genişlikte ince kum şeritleri.
    sweep(3,[v(.068*sin(k*1.12),h,0) for k,h in enumerate((.002,.041,.184,.29,.384,.528,.672,.839,.906))],
          [0,.138,.079,.091,.111,.162,.221,.217,0],[low,hi,rim,hi,base,hi,rim,base,low],20)
    for j in range(8):
        path=[];width=[]
        for i in range(35):
            t=i/34
            a=2*pi*(.328*j+t*(.68+.049*j))
            h=.037+.087*j+.237*t+.039*sin(a+j*.32)
            r=.126+.192*h+.043*sin(a*2+j)+.023*(j%3)
            path.append(v(cos(a)*r,h,sin(a)*r))
            width.append((.023+.009*(j%4))*(sin(pi*t)**.643) if 0<i<34 else 0)
        sweep(3,path,width,rock[2+j%3],7,.254,guide=Y)
    for i in range(37):
        a=i*2.399
        h=.084+.021*i
        r=.176+.212*h+.101*sin(i*1.27)
        q=v(cos(a)*r,h,sin(a)*r)
        bar(3,q,q+v(-sin(a),.27,cos(a))*(.027+.012*(i%4)),.006+.002*(i%3),rock[2+i%3])
yaz(name,code,rig.bones,points,colors,joints,indices,rig.pose,doku='tas',malzemeler=[
    dict(name='Kristal' if crystal else 'Kaya',pbrMetallicRoughness=dict(metallicFactor=.419 if crystal else .146,roughnessFactor=.427 if crystal else .745)),
    dict(name='Oz',emissiveFactor=[.517,.149,.019] if lava or crown else [.209,.047,.535] if crystal else [.097,.315,.508] if code=='E120' else [.472,.225,.031],pbrMetallicRoughness=dict(metallicFactor=.067,roughnessFactor=.38))])
