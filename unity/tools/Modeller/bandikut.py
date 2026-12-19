"""E013, E074, E075, E101, E139. Bandikutlar ve kurtadamlar. Ortak bacak çözümü ve türe özgü pençeler."""
from math import cos,sin,pi
import argparse
import numpy as np
from savas_agi import v,unit,mix,atolye,yaz
from ciftayak import hareket

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',choices=('E013','E074','E075','E101','E139'))
code=parser.parse_args().id
mage=code=='E074'
lycan=code=='E075'
wolf=mage or lycan or code=='E139'
big=code!='E101'
name='BozkurtSaman' if mage else 'Likan' if lycan else 'Kurtadam' if wolf else 'YamyamBandikut' if big else 'LescilBandikut'
bones=['Spine','Head','Jaw','Tail0','Tail1','LeftArm','LeftForeArm','RightArm','RightForeArm',
       'Tail2','Tail3','Tail4','Tail5','ThighL','KneeL','FootL','ThighR','KneeR','FootR','LeftHand','RightHand']
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
ink,low,fur,light,tip=('21191b','503939','82615a','b78975','d7ad91') if big else ('191517','362d2b','54443c','886f60','c8ac91')
bone,leather,belt,iron,pink,hoof='e1c895','543422','2d201b','99816a','b97964','413035'
if wolf:
    ink,low,fur,light,tip='171317','27232a','483f41','847775','bdaca0'
    hoof='382f30'
    from kabuk import kabartma
    plate=kabartma(points,colors,joints,indices)
if mage:
    low,fur,light,tip='292331','625968','9F9190','CBC3B7'
    belt,leather='281B33','573E65'
if lycan:low,fur,light,tip='181721','352F38','706673','A49781'
X,Y,Z=np.eye(3)
strength=1.24 if wolf else 1.17 if big else .91
def tuft(b,a,d,r,cv,col=None,flat=.5):
    sweep(b,[a,a+d*.18+cv*.58,a+d*.51+cv,a+d*.81+cv*.69,a+d],[0,r,r*.78,r*.343,0],
          col or [ink,low,fur,light,tip],7,flat)

def hook(b,a,d,r,curve):
    sweep(b,[a,a+d*.12,a+d*.398+curve*.834,a+d*.69+curve,a+d],[0,r,r*.815,r*.48,0],
          [ink,hoof,'685044','8b7261','c5b093'],7)

def wrap(b,a,d,r,col=leather):
    sweep(b,[a+d*t for t in (-.66,-.5,-.397,.369,.46,.57)],[0,r,r*.955,r*.96,r,0],
          [ink,iron,col,col,belt,ink],12)

# Öne uzanan göğüs, dar bel ve leğen kemiği.
sweep(0,[v(0,y,z) for y,z in [(.566,-.077),(.676,-.071),(.774,-.061),(.91,-.06),
      (1.05,-.036),(1.167,.011),(1.268,.051),(1.349,.068),(1.44,.096),(1.507,.085)]],
      [0,.149,.207,.156,.185,.289*strength,.31*strength,.292*strength,.173,0],
      [ink,low,fur,low,fur,fur,light,fur,low,low],20,.738)
sweep(0,[v(0,1.151,.01),v(0,1.319,.028),v(0,1.387,.143),v(0,1.388,.244),v(0,1.345,.33)],
      [0,.223,.181,.145,0],[low,fur,low,light,ink],18)
for j in range(8):
    a=v(0,1.422-.048*j,.112-.055*j)
    for k in range(-2,3):
        tuft(0,a+X*.044*k,v(.04*k,.171-.02*abs(k)-.012*j,-.198),.047,v(.008*k,.03,-.016),
             [low,fur,low,ink,low],.84)
# Kulaklar, burun, göz kapakları ve dişler.
sweep(1,[v(0,y,z) for y,z in [(1.397,.089),(1.427,.181),(1.423,.273),(1.411,.36),(1.375,.455),
      (1.37,.523),(1.366,.601),(1.359,.616)]],[0,.139,.177,.162,.107,.078,.047,0],
      [ink,low,fur,light,tip,light,pink,ink],18,.942)
bulb(1,v(0,1.381,.589),.071,.044,.046,ink if wolf else '633c37',14)
bulb(1,v(0,1.299,.385),.115,.077,.111,'2e1215')
sweep(2,[v(0,1.311,.23),v(0,1.261,.304),v(0,1.232,.39),v(0,1.238,.472),v(0,1.254,.541)],
      [0,.104,.083,.056,0],[ink,fur,light,tip,ink],12,.57)
sweep(2,[v(0,1.31,.292),v(0,1.269,.359),v(0,1.266,.449),v(0,1.268,.507)],
      [0,.071,.05,0],[ink,'71343d','ad5e5b','743034'],12,.32)
for s in (1,-1):
    def p(x,y,z):return v(s*x,y,z)
    ear=p(.111,1.486,.243)
    d=p(.142,.299,-.162) if wolf else p(.174,.265,-.103)
    sweep(1,[ear+d*u for u in (-.31,.094,.263,.572,.818,1)],
        [0,.068,.089,.061,.039,0],[ink,fur,light,low,fur,ink],12,.51)
    tuft(1,ear+p(.002,.002,.043),d*.893,.061,p(.002,.008,.026),[ink,low,pink,'79473b',ink],.369)
    bulb(1,p(.116,1.437,.419),.058,.039,.04,ink,10)
    bulb(1,p(.127,1.436,.439),.026,.018,.024,'C47BFF' if mage else 'FF3518' if lycan else 'fda124' if wolf else 'fa411c' if big else 'ffba3b',10,True)
    bulb(1,p(.127,1.436,.462),.008,.017,.004,ink,8)
    bulb(1,p(.034,1.383,.627),.017,.009,.009,ink,8)
    tuft(1,p(.026,1.421,.476),p(.165,.081,-.142),.044,p(.016,.011,.016),[low,fur,light,low,ink],.82)
    bulb(1,p(.056,1.337,.514),.052,.038,.061,tip,10)
    for i in range(5):
        a=p(.132,1.451-.036*i,.334+.008*i)
        tuft(1,a,p(.082,.029-.021*i,-.184),.052,p(.029,.004,0))
    for k in range(4):
        tuft(1,p(.079,1.345,.51-.013*k),p(.174,.007-.017*k,-.036-.021*k),.003,p(.013,.013,0),tip,1.)
    for k in range(5):
        a=p(.044+.017*k,1.336,.539-.034*k)
        tuft(1,a,p(.006,-(.093 if k<2 else .049),.014),.02 if k<2 else .014,p(.006,-.003,.013),bone,.93)
        tuft(2,p(.041+.012*k,1.252,.495-.031*k),p(.005,.069 if k==1 else .043,.013),.014,p(.006,.003,.011),bone,.94)
    if wolf:
        for j in range(13):
            a=p(.079+.019*(j%3),1.511-.025*j,.29-.01*(j%4))
            tuft(1,a,p(.137+.017*sin(j),.063-j*.02,-.233),.057,p(.037,.023,.008),
                 [ink,fur,light if j%3==0 else low,fur,tip],.811)
        for j in range(4):
            tuft(1,p(.024*j,1.546-j*.011,.307),p(.044,.114,-.245),.054,p(0,.049,.001))
        tuft(1,p(.075,1.331,.478),p(.014,-.137,.018),.028,Z*.017,bone,.774)
    # Kaş kökü ve burun sırtı uzun çizgisi, çenede kırık renk.
    tuft(1,p(.017,1.369,.51),p(.015,.146,-.25),.041,p(0,.036,.031),[fur,light,tip,fur,low])
    tuft(1,p(.069,1.32,.506),p(.091,.056,-.146),.034,p(.012,.006,.014),[low,tip,light,fur,low])
    tuft(2,p(.036,1.224,.432),p(.03,-.097,-.091),.023,p(.009,0,0))
    # Omuzdan tırnağa kesintisiz kas yönü. Dört parmak ve içe dönen başparmak.
    side=int(s<0)
    arm=5+side*2
    fore=arm+1
    hand=19+side
    leg=13+side*3
    shin=leg+1
    foot=leg+2
    sweep(arm,[p(.158,1.311,.043),p(.266,1.318,.057),p(.336,1.269,.062),p(.403,1.218,.052),
          p(.476,1.146,.059),p(.538,1.054,.041),p(.599,.976,.027)],
          np.array([0,.117,.14,.118,.114,.079,0])*strength,[low,fur,light,fur,light,low,ink],16,.951)
    sweep(fore,[p(.492,1.115,.026),p(.562,1.044,.042),p(.627,.961,.091),p(.649,.904,.172),p(.642,.797,.236),p(.637,.73,.279)],
          np.array([0,.083,.104,.084,.052,0])*strength,[ink,low,fur,light,hoof,ink],14,.962)
    for k in range(4):
        a=p(.29+.043*k,1.332-.037*k,.046)
        if big:tuft(arm,a,p(.113,-.145,.031),.045,p(.016,.016,.086),[low,fur,light,fur,low],.79)
        else:tuft(arm,a,p(.116,.117-.021*k,-.112),.046,p(.019,.017,.004))
        tuft(fore,p(.606,.983-.029*k,.083+.022*k),p(.137,.028,-.085),.032,p(.008,.007,0))
    if not big:
        wrap(arm,p(.456,1.156,.045),p(.049,-.051,-.016),.119)
        for k in range(3):
            wrap(fore,p(.644,.929-.051*k,.137+.046*k),p(.004,-.036,.036),.098-.014*k)
            if k!=1:
                tuft(fore,p(.69,.942-.051*k,.122+.046*k),p(.106,.085,-.018),.022,p(0,.009,0),bone,.88)
    sweep(hand,[p(.642,.853,.198),p(.641,.783,.236),p(.63,.703,.271),p(.617,.63,.284)],
          np.array([0,.052,.094,0])*strength,[low,hoof,fur,low],11,.742)
    if mage and side==1:
        c=p(.656,.714,.323)
        sweep(hand,[c+Y*t for t in (-.642,-.511,.097,.311,.664,.811)],
              [0,.026,.034,.032,.051,0],[low,belt,hoof,leather,bone,low],11)
        for k in range(4):
            h=c+Y*(.061-.035*k)
            sweep(hand,[h+.059*(X*cos(t)+Z*sin(t)) for t in (-.385,.162,.889,1.64,2.413,3.72)],
                  [0,.021,.017,.019,.016,0],fur,7)
        for k in (-1,1):
            tuft(hand,c+Y*.538,v(k*.149,.428,.041),.039,v(.048*k,0,0),[ink,belt,fur,hoof,light,tip],.938)
        sweep(hand,[c+v(x,y,0) for x,y in [(0,.62),(0,.759),(.041,.88),(-.013,.977),(.088,1.161)]],
             [0,.077,.112,.061,0],['5B295B','A65ACF','F4BDFF','CF89EA','B163F1'],12,.748,True)
    else:
        for i in range(4):
            a=p(.581+.036*i,.709,.288-.017*i)
            d=p(-.033+.026*i,-.153+.027*abs(i-1),.103)
            sweep(hand,[a,a+d*.205,a+d*.56+p(.016,0,.009),a+d*.875+p(.012,0,0),a+d],
                  np.array([0,.026,.023,.017,0])*strength,[low,fur,light,hoof,low],8)
            hook(hand,a+d*.821,p(-.035,-.057,.011),.017*strength,p(.011,-.004,.008))
        tuft(hand,p(.622,.733,.259),p(-.132,-.076,.061),.033*strength,p(-.017,.013,0),[hoof,light,fur,low,hoof],.947)
        hook(hand,p(.518,.676,.316),p(-.006,-.058,.038),.017,p(-.009,0,0))
    # Isırma hareketinde taban yere oturur, arka ayak bileği yukarıda kalır.
    sweep(leg,[p(.069,.893,-.105),p(.157,.769,-.057),p(.225,.677,.059),p(.274,.592,.125),p(.33,.475,.158),p(.364,.397,.174)],
          np.array([0,.145,.157,.133,.086,0])*strength,[low,fur,light,fur,hoof,low],16,.864)
    sweep(shin,[p(.307,.559,.195),p(.33,.471,.153),p(.338,.399,.057),p(.355,.307,-.042),p(.365,.267,-.107)],
          np.array([0,.083,.084,.062,0])*strength,[low,fur,light,hoof,low],14)
    sweep(foot,[p(.345,.335,-.086),p(.355,.281,-.045),p(.37,.156,.021),p(.382,.076,.123),p(.401,.048,.204)],
          np.array([0,.06,.052,.079,0])*strength,[ink,hoof,fur,hoof,ink],12)
    for i in range(4):
        a=p(.323+.039*i,.069,.119)
        d=p(-.037+.049*i,-.039,.164-.027*abs(i-1))
        tuft(foot,a,d,.036,p(0,.014,0),[low,fur,light,hoof,ink],.831)
        hook(foot,a+d*.737,p(.018*i,-.03,.084),.019,p(0,.016,0))
        tuft(leg,p(.244+.018*i,.677-.042*i,.068+.023*i),
             p(.116,-.118,-.076),.047,p(.033,.012,0))
    # Pektoral kasların ve karın kaslarının üstünde deri askı veya yara izleri.
    tuft(0,p(.011,1.163,.183),p(.298,.13,-.079),.116*strength,p(.006,.008,.078),[low,fur,light,fur,low],.78)
    for k in range(3):
        tuft(0,p(.007,1.124-.071*k,.139-.03*k),p(.145,.006,-.058),.055,p(.006,.009,.048),[low,fur,light,fur,ink],.76)
    if not big:
        sweep(0,[p(*a) for a in [(.201,1.409,-.104),(.229,1.42,.037),(.223,1.37,.165),(.193,1.26,.261),
              (.137,1.173,.223),(.077,1.106,.167),(.014,1.036,.137)]],
              [0,.047,.036,.034,.039,.029,0],[low,belt,leather,belt,leather,belt,low],8,.46)
        tuft(0,p(.076,1.179,.239),p(.075,-.158,.004),.022,p(.017,.004,.011),bone,.93)
        bulb(0,p(.13,1.053,.243),.029,.023,.021,bone,8)
    else:
        for k in range(3):
            tuft(arm,p(.31+.023*k,1.396,.103-.011*k),p(.029,-.188,.083),.006,p(.039,.014,.033),'8e3731',.63)
    # Kolun ve göğsün dış tarafından okunabilen askı. Kemer tokası ve kemik.
    sweep(0,[p(*coord) for coord in [(.191,1.391,-.099),(.201,1.46,.084),(.19,1.38,.233),(.165,1.27,.337 if big else .308),
          (.126,1.181,.263),(.076,1.119,.202),(.066,1.026,.13)]],
          [0,.047,.039,.033,.036,.027,0],[ink,belt,leather,belt,leather,leather,belt],10,.525)
    wrap(0,p(.171,1.305,.315 if big else .298),p(-.014,-.038,-.001),.041,iron)
    if wolf:
        metal=(ink,'423332','765146','a0785f','c3ae86')
        if side==0:
            plate(arm,p(.313,1.428,.069),p(.48,1,.211),p(-1,.599,0),.218,.193,.172,metal)
            for j in range(3):
                plate(arm,p(.391+j*.043,1.379-j*.059,.081),p(.713,.538,.219),
                      p(-.5,1,0),.182-.014*j,.152,.107,metal)
                hook(arm,p(.36,1.449,.064+.101*(j-1)),p(.144,.201-.056*abs(j-1),-.041),.052,Y*.014)
        for j in range(3):
            wrap(fore,p(.638,.928-.054*j,.148+.052*j),p(.001,-.04,.043),.129-.015*j)
        for j in range(8):
            a=p(.033+.027*j,1.135+.035*j,.247+.046*sin(.57*j)-.037*j/7)
            wrap(0,a,p(.024,.031,0),.026,iron)
    # Farklı bedenlerdeki omuz, yüz ve bacak tüylerinin uçları akış yönünde daralır.
    rng=np.random.default_rng(19+side)
    def kil(b,a,normal,akim,k):
        n=unit(normal)
        u=unit(akim)+rng.uniform(-.23,.23,3)
        q=a-n*.018
        h=k*rng.uniform(.71,1.29)
        renk=[low,fur,light,tip] if rng.random()>.57 else [ink,low,fur,light]
        sweep(b,[q,q+u*h*.22+n*.028,q+u*h*.61+n*.041,q+u*h+n*.044],
              [0,.017,.011,0],renk,4,.513)
    for i in range(34):
        a=rng.uniform(-.73,1.27)
        y=rng.uniform(-.075,.103)
        n=p(cos(a),y*3,sin(a))
        kil(1,p(.014,1.422+y,.268)+n*(.153-abs(y)*.29),n,p(.051,-.087+y*.64,-.141),.127)
    for i in range(54):
        a=rng.uniform(-1.3,1.1)
        u=rng.uniform(.008,.85)
        n=p(.784*cos(a),.51*cos(a),sin(a))
        q=mix(p(.261,1.324,.038),p(.507,1.109,.052),u)
        kil(arm,q+n*strength*(.14-u*.026),n,p(.13,-.15,-.069),.099 if not big else .064)
    for i in range(48):
        a=rng.uniform(-1.32,.971);u=rng.uniform(.072,.81)
        n=p(.829*cos(a),.426*cos(a),sin(a))
        q=mix(p(.17,.746,-.028),p(.326,.485,.145),u)
        kil(leg,q+n*strength*(.151-u*.04),n,p(.08,-.164,-.025),.104 if not big else .068)
    for i in range(36):
        a=rng.uniform(-1.43,.436);u=rng.uniform(.132,.823)
        n=p(cos(a),.13,sin(a))
        q=mix(p(.551,1.046,.038),p(.649,.801,.237),u)
        kil(fore,q+n*strength*(.109-u*.031),n,p(.079,-.131,-.092),.076)
# Boyun halkası, kemer ve yırtık kumaşlar
wrap(0,v(0,1.35,.166),v(0,.028,.119),.266 if big else .209,belt)
wrap(0,v(0,.821,-.054),v(0,.108,.005),.218)
for k in range(12):
    t=k*pi/6
    r=v(sin(t),0,cos(t))
    a=v(0,.816,-.051)+r*.17
    l=.294+.13*cos(3*t+.17)
    tuft(0,a,r*.107-Y*l,.082,r*.049,[ink,belt,leather,low,ink])
    if k%3==0:bulb(0,a+r*.044,.021,.024,.021,iron,8)
    if big and not wolf:
        direction=v(sin(t),cos(t),0)
        b=v(0,1.35,.168)+direction*.245
        tuft(0,b,direction*.144,.034,Z*.017,[ink,hoof,iron,tip,iron],.91)
# Kuyruk eklemleri 360 derece bakışta korunur.
tail=[3,4,9,10,11,12]
spine=[v(*p) for p in [(0,.75,-.105),(.011,.655,-.318),(.017,.514,-.492),(.034,.344,-.654),
        (.113,.251,-.851),(.316,.217,-.948),(.587,.315,-.997)]]
for i,b in enumerate(tail):
    c=spine[i];d=spine[i+1]-c;r=.067-i*.008
    sweep(b,[c+d*u for u in [-.181,-.04,.292,.79,.986,1.115]],
          [0,r,r*.894,r*.797,r*.691 if i<5 else .004,0],[ink,hoof,fur,pink,hoof,low],10)
    if wolf:
        for j in range(9):
            a=Y*cos(j*pi*2/9)+unit(np.cross(Y,d))*sin(j*pi*2/9)
            tuft(b,c+a*.024,d*.926+a*(.094+.019*sin(i))+.014*Y,.053,d*.133,[low,fur,light,fur,tip],.747)
    elif i<5:wrap(b,c+d*.54,d*.112,r*.894,hoof)

if mage:
    from dovuscu import don,uygula,quat,combine,bell
    for n in range(23):
        ang=n*2*pi/23
        r=v(sin(ang),0,cos(ang))
        if r[2]<-.719:continue
        q=v(0,.924,-.06)+r*.16
        d=r*.229-Y*(.534+.083*cos(ang*7))
        sweep(0,[q,q+d*.112,q+d*.393,q+d*.811,q+d],[0,.071,.071,.057,0],
              [low,belt,leather,'44324F',ink],7,.311,guide=np.cross(r,Y))
    for k in [-1,1]:
        q=v(.137*k,.781,.213)
        bulb(0,q,.059,.064,.051,bone,10)
        for s in [-1,1]:bulb(0,q+v(s*.024,.005,.043),.017,.021,.011,ink,8)
if lycan:
    for j in range(5):
        k=j-2
        hook(0,v(.066*k,1.451-.016*abs(k),-.048),v(.029*k,.169-.03*abs(k),-.116),.035,Y*.027)
    for j in (6,8):
        s=1 if j==6 else -1
        for k in (-1,0,1):
            q=v(.726*s,.983,.126+.049*k)
            sweep(j,[q,q-Y*.043,q-Y*.119+Z*.083,q-Y*.204+Z*.146],[0,.026,.021,0],bone,7)

def pose(name,t):
    out=hareket(name,t,True,tail=tail,spine=spine,fare=True)
    if mage:
        p=v(-.641,.791,.237)
        d=uygula(out[8],p)-p
        hit=bell(t,.55,.281) if name=='Saldiri2' else 0.
        death=t if name=='Olum' else 1-t if name=='Dirilme' else 0
        q=combine(quat(Z,.179+.081*sin(2*pi*t)+death*1.163),quat(X,.219+.642*hit))
        out[20]=don(p,q,d)
    return out

yaz(name,code,bones,points,colors,joints,indices,pose,doku='kircil' if mage or lycan else 'post',malzemeler=[
    dict(name='Post',pbrMetallicRoughness=dict(metallicFactor=.035,roughnessFactor=.806)),
    dict(name='Goz',emissiveFactor=[.319,.091,.643] if mage else [.58,.073,.002],pbrMetallicRoughness=dict(metallicFactor=.13,roughnessFactor=.27))])
