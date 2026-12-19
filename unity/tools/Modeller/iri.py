"""E122 Tepegöz, E063 Karadun, E084 Minotor ve E069 Barbar önderi."""
from math import cos,sin,pi
import argparse
import numpy as np
from savas_agi import v,unit,mix,atolye,yaz,rgb
from dovuscu import Dovuscu
from kabuk import kabartma

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',choices=['E122','E063','E084','E069','E065','E068'])
code=parser.parse_args().id
ice=code=='E065'
lava=code=='E068'
ash=code=='E063' or ice or lava
bull=code=='E084'
leader=code=='E069'
name='LavYurek' if lava else 'KristalBekci' if ice else 'Minotor' if bull else 'BarbarOnderi' if leader else 'Karadun' if ash else 'Tepegoz'
ik=Dovuscu(uzun=True,cokus=.525) if bull or leader or ice or lava else Dovuscu(uzun=True)
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
armor=kabartma(points,colors,joints,indices)
X,Y,Z=np.eye(3)
black,iron,steel,rim,edge='141417','312932','514445','897363','bea888'
metal=black,iron,steel,rim,edge
leather,belt='653d27','33201a'
low,skin,light=('28171b','342d34','875743') if ash else ('673729','a86649','e0a87b')
if bull:low,skin,light='302122','714F3C','A28670'
if leader:low,skin,light='593228','B07A5A','DBA07D'
fire='889EFF' if ice else 'ff7a13'
if ice:
    iron,steel,rim,edge='29263A','545279','817DC2','BBC8EC'
    metal=black,iron,steel,rim,edge
    crystal=[iron,'5836A2','656CF3','68CEFF','D6EAFF']
    def shard(j,a,d,r):
        sweep(j,[a,a+.137*d,a+.497*d,a+.788*d,a+d],[0,r,.874*r,.518*r,0],crystal,5,.83,True)
def point(b,a,d,r,bend,c=metal):
    sweep(b,[a,a+d*.22+bend*.69,a+d*.452+bend,a+d*.794+bend*.72,a+d],
          [0,r,.716*r,.367*r,0],c,9)
def band(b,a,d,r,color=metal):
    sweep(b,[a+d*f for f in (-.613,-.489,-.391,.291,.436,.611)],[0,r,r*.921,r*.966,r,0],
          [black,color[-1],color[1],color[2],color[-2],black],12)
def ember(b,a,d,w):
    if ice:return shard(b,a,d,w)
    sweep(b,[a,a+d*.432,a+d*.792,a+d],[0,w,w*.58,0],[iron,'bd2305',fire,'ffd665'],6,.621,True)
def link(b,a,axis,u,w,h):
    prev=len(points)
    n=unit(np.cross(axis,u))
    for j in range(10):
        t=pi*j/5
        outer=axis*cos(t)*h+u*sin(t)*w
        rad=unit(outer)
        for k in range(5):
            angle=pi*k*.4
            points.append(a+outer+(rad*cos(angle)+n*sin(angle))*.009)
            colors.append(rgb([edge,rim,steel,iron,steel][k]));joints.append([b,0,0,0])
    for i in range(10):
        for j in range(5):
            a=prev+i*5+j;c=prev+i*5+(j+1)%5
            d=prev+(i+1)%10*5+j;e=prev+(i+1)%10*5+(j+1)%5
            indices[0].extend([a,d,c,c,d,e])

# Göğüs, köprücük kemiği ve karın kütlesi
sweep(0,[v(0,y,z) for y,z in [(.78,-.071),(.902,-.051),(1.014,-.026),(1.141,-.017),
      (1.266,.017),(1.359,.039),(1.42,.031),(1.498,.04),(1.531,.054)]],
      [0,.196,.207,.236,.301,.309,.276,.165,0],[low,skin,skin,low,skin,light,skin,low,low],20,.772)
bulb(0,v(0,1.474,.064),.151,.146,.149,skin,16)
for s in (-1,1):
    def p(x,y,z):return v(x*s,y,z)
    bulb(0,p(.116,1.276,.171),.157,.097,.102,skin,16)
    for j in range(3):
        bulb(0,p(.058,1.154-.071*j,.132-.024*j),.084,.055,.055,skin,10)
    if ash or leader or bull:
        armor(0,p(.126,1.297,.239),p(.387,.138,1),Y,.153,.142,.128,metal)
        for j in range(3):
            armor(0,p(.07,1.178-j*.078,.178-j*.024),p(.172,0,1),Y,.126,.091,.093,metal)
            if ash:ember(0,p(.037,1.329-.051*j,.316),p(.117,.018-.012*j,-.016),.009)
    else:
        for j in range(6):
            t=j/5
            chain=p(.04+.19*t,1.187+.184*t,.261+.025*sin(pi*t)-.041*t)
            link(0,chain,unit(p(1,1,0)),unit(p(-1,1,0)) if j%2 else Z,.02,.035)
        for k in range(3):
            point(0,p(.104+.022*k,1.349,.217),p(.03,-.121,.01),.006,Z*.037,[low,low,'733226',low,skin])
if not (ash or bull or leader):link(0,v(0,1.187,.264),X,Y,.049,.05)

# Yüzün doğal çıkıntıları veya köz yarıkları olan kapalı miğfer
h=v(0,1.614,.158)
sweep(1,[h+v(0,y,z) for y,z in [(-.134,.032),(-.109,.029),(-.027,.002),(.07,-.012),
      (.119,-.006),(.159,-.013),(.188,-.013)]],[0,.105,.149,.153,.138,.086,0],
      [black,low,skin,light,skin,skin,low],18,.876)
if bull or leader:
    if bull:
        sweep(1,[h+v(0,y,z) for y,z in [(0,.057),(.006,.127),(-.035,.169),(-.059,.224),(-.057,.243)]],
              [0,.082,.071,.094,0],[low,skin,light,low,black],14,.768)
        link(1,h+v(0,-.089,.245),X,Y,.032,.042)
    else:
        armor(1,h+v(0,.111,.077),v(0,.32,1),Y,.169,.106,.103,metal)
        band(1,h+Y*.077,Y*.033,.157)
        bulb(1,h+v(0,-.012,.139),.027,.051,.034,skin)
    bulb(2,h+v(0,-.126,.123 if bull else .063),.086,.046,.083,skin)
    for s in (-1,1):
        def face(x,y,z):return h+v(x*s,y,z)
        bulb(1,face(.061,.022,.119),.042,.025,.027,black,10)
        bulb(1,face(.066,.017,.138),.018,.009,.011,'FFB341',9,True)
        point(1,face(.006,.027,.148),v(.125*s,.057,-.066),.037,.006*Y,[low,skin,light,skin,low])
        sweep(1,[face(x,y,z) for x,y,z in [(.099,.077,0),(.159,.094,.023),(.241,.108,.019),
              (.293,.168,.013),(.283,.223,.019),(.244,.309,.047)]],[0,.059,.044,.032,.021,0],
              [black,low,skin,light,rim,edge] if bull else [black,steel,rim,steel,iron,edge],12)
        if bull:
            bulb(1,face(.047,-.048,.226),.017,.012,.01,black,8)
            point(1,face(.117,.026,0),v(.129*s,-.032,-.042),.036,Y*.022,[low,skin,light,skin,low])
        else:armor(1,face(.114,-.007,.061),v(.72*s,0,.42),Y,.057,.112,.031,metal)
        for j in range(6):
            point(2,face(.016*j,-.089,.146-.011*j),v(.022*s,-.186+.023*j,.034),
                  .028,Z*.01,[black,iron,belt,iron,black])
            point(0,v(s*(.171+.026*j),1.434,.053),v(.09*s,.111-.021*j,.038-.021*j),.041,Z*.013,
                  [black,iron,low,rim,light])
elif ash:
    for s in (-1,1):
        a=h+v(s*.094,.076,.008)
        point(1,a,v(.108*s,.268,-.079),.057,v(s*.062,-.029,0))
        armor(1,h+v(.077*s,-.007,.109),v(.516*s,0,1),Y,.093,.168,.061,metal)
        armor(1,h+v(.076*s,.094,.092),v(.31*s,.34,1),Y,.109,.116,.081,metal)
        ember(1,h+v(.011*s,.015,.184),v(.098*s,.034,-.037),.015)
        ember(2,h+v(.046*s,-.127,.141),Y*.127,.005)
    point(1,h+v(0,.137,.141),-Y*.244,.032,Z*.041)
else:
    bulb(1,h+v(0,.015,.103),.093,.059,.044,'38161a',16)
    bulb(1,h+v(0,.017,.128),.058,.042,.044,'ff3c06',16,True)
    bulb(1,h+v(0,.018,.165),.023,.031,.014,'ffd343',12,True)
    bulb(1,h+v(0,.018,.179),.008,.023,.006,black,8)
    point(1,h+v(0,.117,.069),v(.022,.162,.037),.046,Z*.013,[low,skin,light,'d6b082','e1c395'])
    bulb(1,h+v(0,-.081,.115),.08,.066,.071,'301018',14)
    bulb(2,h+v(0,-.131,.067),.098,.061,.112,skin,16)
    bulb(1,h+v(0,-.032,.142),.051,.029,.043,skin,12)
    for s in (-1,1):
        point(1,h+v(0,.049,.135),v(.112*s,.036,-.04),.04,Y*.009,[low,skin,light,skin,low])
        point(1,h+v(.108*s,.012,.008),v(.103*s,.074,-.042),.043,Y*.008,[low,skin,light,skin,low])
        bulb(1,h+v(.022*s,-.045,.176),.011,.007,.009,low,8)
        for k in range(4):
            x=.009+k*.016
            point(1,h+v(s*x,-.048,.179-.34*x),v(.004*s,-.029-.042*(k==3),.013),.01,Z*.004,[low,'bb9963','e7c893',edge,light])
            point(2,h+v(s*x,-.124,.174-.24*x),Y*.028,.009,Z*.003,[low,edge,'ecddac',edge,light])

# Hareketli kol ve bacaklar, kalkan taşımayan iki el
for i,s in enumerate((-1,1)):
    def p(x,y,z):return v(s*x,y,z)
    b=10+3*i;l=4+3*i
    a,e,w=ik.kol[i]
    sweep(b,[mix(a,e,t) for t in (-.301,-.033,.116,.29,.561,.83,1.184)],
          [0,.106,.132,.116,.109,.076,0],[low,skin,light,skin,skin,low,low],14)
    bulb(b,a,.154,.134,.163,steel,14)
    armor(b,a+p(.034,.098,.003),p(.614,1,.018),p(-1,.35,.04),.19,.19,.109,metal)
    for j in range(3):
        c=mix(a,e,.163+.11*j)+p(.089,.026,.003)
        armor(b,c,p(1,.24,.179),Y,.166-.014*j,.115,.061,metal)
    for k in range(-1,2):
        point(b,a+p(.109,.063,.091*k),p(.094,.198-.036*abs(k),.044*k),.048,Y*.007)
    link(b,a+p(.031,.003,.168),X,Y,.033,.03)
    sweep(b+1,[mix(e,w,u) for u in (-.212,.032,.195,.48,.848,1.121)],
          [0,.073,.101,.084,.067,0],[low,skin,skin,light,skin,low],12)
    band(b+1,mix(e,w,.463),(w-e)*.568,.113)
    armor(b+1,mix(e,w,.452)+p(.069,.014,.039),p(.91,0,.48),e-w,.096,.127,.076,metal)
    if ash:
        ember(b+1,mix(e,w,.464)+p(.077,.011,.081),p(-.06,.02,.106),.021)
    normal=unit(np.cross(ik.yon,Z))
    side=unit(np.cross(ik.yon,normal))
    bulb(b+2,w,.084,.079,.088,steel if ash else skin,12)
    for k in range(4):
        center=w+ik.yon*(.061-.041*k)
        arc=[center+(.066*cos(t))*normal+(.073*sin(t))*side for t in (1.35,.89,.39,-.576,-1.356,-2.115)]
        sweep(b+2,arc,[0,.024,.025,.021,.019,0],[low,skin,light,skin,skin,low],8)
    point(b+2,w+normal*.044,ik.yon*.097,.029,side*.051,[low,skin,light,skin,low])
    hip,knee,ankle=ik.bacak[i]
    sweep(l,[mix(hip,knee,u) for u in (-.211,.048,.306,.679,.988,1.21)],
          [0,.138,.139,.099,.071,0],[low,skin,light,skin,skin,low],14)
    sweep(l+1,[mix(knee,ankle,u) for u in (-.158,.03,.311,.718,.94,1.18)],
          [0,.085,.112,.083,.058,0],[black,iron,steel,iron,iron,black],14)
    armor(l+1,knee+Z*.071,Z,Y,.126,.153,.083,metal)
    armor(l+1,mix(knee,ankle,.567)+Z*.09,Z,knee-ankle,.092,.153,.064,metal)
    band(l+1,mix(knee,ankle,.789),(knee-ankle)*.17,.1)
    bulb(l+2,ankle+v(0,-.051,.073),.097,.061,.171,iron if ash else skin,14)
    if ash or leader:
        armor(l+2,ankle+Z*.094,Y,Z,.111,.146,.042,metal)
        ember(l+1,knee+Z*.104,v(.048,-.111,-.03),.013)
    else:
        for k in range(5):
            c=ankle+p(.037*(k-2),-.078,.177-.014*k)
            bulb(l+2,c,.026,.026,.073,skin,8)
            bulb(l+2,c+v(0,.015,.041),.017,.013,.022,light,8)
band(3,ik.pelvis,Y*.14,.232)
for k in range(14):
    t=k*pi/7
    n=v(sin(t),0,cos(t))
    a=ik.pelvis+n*.187
    b=16+(1 if abs(n[0])<.391 else (2 if n[0]>0 else 0))
    armor(b,a-Y*.118+n*.013,n,Y,.081,.151,.036,metal if ash else (black,belt,leather,low,rim))
    point(b,a,n*.082-Y*(.317+.09*cos(3*t)),.062,n*.027,[black,belt,leather,belt,low])
for k in range(-4,5):
    a=v(.049*k,1.389,-.126)
    if ash:
        d=v(k*.052,-1.117+.129*cos(4*k),-.437)
        sweep(20,[a,a+d*.134,a+d*.376-Z*.143,a+d*.697,a+d*.893,a+d],[0,.067,.079,.089,.081,0],
              [black,iron,black,iron,low,black],8,.264)
        ember(20,a+d*.83,d*.184,.019)
    else:
        band(20,a,Y*.046,.034)

# İki elden geçen gerçek sapın ucuna metal halkalar ve çiviler
a=ik.el[0];d=ik.yon
u=unit(np.cross(d,Z));normal=unit(np.cross(u,d))
if lava:
    bulb(0,v(0,1.214,.331),.079,.094,.058,'ff9d17',12,True)
    for idx,s in enumerate((-1,1)):
        for j in range(4):
            n=v(.617*s,.041,1)
            c=v((.178-j*.022)*s,1.339-j*.091,.257-.031*j)
            armor(0,c,n,v(.519*s,1,0),.131,.113,.067,metal)
            ember(0,c+Z*.029,v(.09*s,.073,-.028),.013)
        for k in (4+idx*3,10+idx*3):
            chain=ik.bacak[idx] if k<10 else ik.kol[idx]
            for j in range(2):
                root,end=chain[j:j+2]
                n=v(.657*s,.037,.763)
                c=mix(root,end,.382 if k<10 and j else .476)+n*.105
                armor(k+j,c,n,root-end,.113,.138 if k<10 and j else .191,.092,metal)
                ember(k+j,c+n*.049,end-c+n*.118,.014)
    sweep(19,[a+d*t for t in (-.29,-.24,-.159,.699,.849,.96)],[0,.057,.033,.036,.057,0],
          [black,rim,iron,iron,rim,black],12)
    c=a+d*.917
    for j in (-1,0,1):
        center=c+u*(.137*j)
        sweep(19,[center+u*t for t in (-.106,-.068,0,.078,.108)],[0,.178,.227,.183,0],
              [black,steel,rim,iron,black],7,.811,guide=d)
        for h in range(7):
            v1=d*cos(2*pi*h/7)+normal*sin(2*pi*h/7)
            ember(19,center+v1*.196-u*.068,u*.139+v1*.014,.021)
elif ice:
    shard(1,h+v(0,.086,.083),v(0,.258,-.062),.086)
    for idx,s in enumerate((-1,1)):
        for z in range(3):
            shard(10+3*idx,v(.294*s,1.416,-.152+.111*z),v(.173*s,.303-.053*z,-.107),.087)
        a0,m0,b0=ik.kol[idx]
        shard(11+3*idx,mix(m0,b0,.663)+X*.073*s,(m0-b0)*.764+v(.134*s,.047,.073),.067)
        shard(5+idx*3,ik.bacak[idx][1]+Z*.086,v(.093*s,.197,.043),.061)
        shard(0,v(.019*s,1.261,.328),v(.135*s,.11,-.042),.051)
    shard(0,v(0,1.198,.328),Y*.182,.073)
    sweep(19,[a+d*t for t in (-.481,-.399,-.12,.58,.754,.938)],
          [0,.038,.039,.036,.041,0],[black,steel,iron,leather,steel,rim],11)
    for sign in (-1,1):
        sweep(19,[a+d*f+u*k*sign for f,k in [(.536,.177),(.627,.116),(.731,.098),(.804,.112),(.871,.197)]],
              [0,.071,.113,.074,0],metal,8,.299,guide=u)
        shard(19,a+d*.66+u*.051*sign,d*.269+u*.199*sign,.091)
    shard(19,a+d*.837,d*.389,.083)
    shard(19,a-d*.379,-d*.287,.056)
elif leader or bull:
    length=.902 if bull else .462
    sweep(19,[a+d*t for t in (-.333,-.291,-.198,length-.086,length-.029,length)],
          [0,.059,.037,.042,.049,0],[black,rim,leather,belt,rim,steel],12)
    band(19,a-d*.231,d*.071,.046)
    if leader:
        c=a+d*.447
        sweep(19,[c+u*t for t in (-.211,-.169,-.038,.037,.179,.211)],[0,.031,.046,.046,.031,0],
              [rim,iron,rim,rim,steel,rim],9)
        sweep(19,[c+d*t for t in (-.015,.021,.139,.263,.851,1.021)],
              [0,.077,.089,.059,.051,0],[black,iron,rim,steel,edge,rim],6,.309,guide=u)
    else:
        for s in (-1,1):
            sweep(19,[a+d*f+s*u*k for f,k in [(.468,.255),(.568,.211),(.693,.142),(.774,.137),(.856,.169),(.947,.221),(1.023,.26)]],
                  [0,.071,.143,.179,.148,.084,0],[edge,rim,iron,steel,steel,rim,edge],8,.253,guide=u)
            band(19,a+d*(.613 if s>0 else .878),d*.073,.081)
        point(19,a+d*.841,d*.229,.072,Z*.012)
else:
    sweep(19,[a+d*t for t in (-.371,-.306,-.28,.473,.63,.911,1.006)],
          [0,.057,.04,.044,.053,.059,0],[black,rim,belt,leather,belt,iron,rim],12)
    band(19,a-d*.261,d*.118,.071)
    for k in range(10):
        t=k*pi/5
        m=u*cos(t)+normal*sin(t)
        c=a+d*.496+m*.052
        point(19,c,d*.506,.084,m*.053,[black,iron,steel,iron,rim] if ash else [belt,low,leather,low,belt])
        if ash:
            ember(19,c+m*.041,d*.408,.036)
            point(19,a+d*.708+m*.114,m*.142+d*.34,.069,m*.044)
            ember(19,a+d*.744+m*.142,m*.113+d*.225,.04)
    for k,r in enumerate((.119,.149,.184)):
        c=a+d*(.571+k*.184)
        band(19,c,d*.121,r)
        for j in range(6):
            t=(j+.313*k)*pi/3
            m=u*cos(t)+normal*sin(t)
            point(19,c+m*r*.87,m*(.131 if k==2 else .061),.037,m*.011)
    if ash:ember(19,a+d*.896,d*.377,.116)
yaz(name,code,ik.bones,points,colors,joints,indices,ik.pose,doku='metal',malzemeler=[
    dict(name='Zirh',pbrMetallicRoughness=dict(metallicFactor=.162,roughnessFactor=.568)),
    dict(name='Kor',emissiveFactor=[.125,.132,.448] if ice else [.692,.083,.009],pbrMetallicRoughness=dict(metallicFactor=.113,roughnessFactor=.416))])
