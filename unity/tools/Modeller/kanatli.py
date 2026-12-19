"""E020 Al Kanat, E042 Doğan, E119 Çifte İğne. +Y yukarı, +Z burun. İki kanat eklemi, çene, pençeler ve kuyruk."""
from math import sin,cos,pi,sqrt
import argparse
import numpy as np
from savas_agi import v,unit,rgb,turn,rot,combine,quat,mix,bell,smooth,atolye,yaz

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('id',choices=['E020','E042','E119'])
code=parser.parse_args().id
sting=code=='E119'
red=code!='E042'
model='CifteIgne' if sting else 'AlKanat' if red else 'Dogan'
bones=['Spine','Head','Jaw','Tail0','Tail1','LeftArm','LeftForeArm','RightArm','RightForeArm',
       'WingL','WingTipL','WingR','WingTipR','ThighL','KneeL','FootL','ThighR','KneeR','FootR','LeftHand','RightHand']
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
dark,low,skin,hi,bright=(('26131c','531f2b','91343c','b4514c','d38064') if red else
                         ('1b1618','382e2d','5c4840','846754','b08c69'))
bone='dec59a' if red else 'a78563'
horn='55322c' if red else '443635'
if sting:
    dark,low,skin,hi,bright='171419','312829','544846','807371','cbb799'
    bone,horn='ab9579','534439'
    tail=[3,4,9,10,11,12]
    for i,b in enumerate(tail):bones[b]='Kuyruk'+str(i)
black='150e14'
gold='e9b550'
X,Y,Z=np.eye(3)

def blade(b,a,d,w,curve,paint,flat=.52,seg=8):
    sweep(b,[a,a+d*.12+curve*.37,a+d*.41+curve,a+d*.75+curve*.8,a+d],
          [0,w*.78,w,w*.52,0],paint,seg,flat)

def claw(b,a,d,w,curve,color=horn):
    sweep(b,[a,a+d*.12,a+d*.36+curve*.72,a+d*.64+curve,a+d*.9+curve*.55,a+d],
          [0,w,w*.79,w*.58,w*.19,0],[dark,color,color,low,horn,bright],8)

def plume(b,p,d,w,side,base=skin):
    blade(b,p,d,w,side,[low,base,hi,base,dark],.27)

# Leğen, karın, göğüs ve öne uzanan omuz kuşağı
sweep(0,[v(0,y,z) for y,z in [(.63,-.08),(.73,-.08),(.83,-.06),(.955,-.048),(1.06,0),(1.19,.05),(1.32,.075),(1.4,.1),(1.48,.115)]],
      [0,.191,.223,.184,.26,.338,.35,.237,0],[dark,low,skin,low,skin,skin,hi,skin,low],24,.7)
sweep(0,[v(0,1.18,-.05),v(0,1.32,.022),v(0,1.43,.15),v(0,1.45,.26),v(0,1.38,.35)],[0,.243,.196,.143,0],skin,18)
for n in range(6):
    y=1.465-n*.118
    z=.12-n*.069 if n<3 else -.085
    for i in (-1,0,1):
        blade(0,v(i*.081,y,z),v(i*.05,.115,-.197),.077,v(0,.026,0),[low,hi,skin,low,dark])
# Baş, gaga veya kemik maske
sweep(1,[v(0,1.44,.147),v(0,1.458,.224),v(0,1.437,.326),v(0,1.407,.41),v(0,1.38,.482),v(0,1.363,.512)],
      [0,.16,.156,.128,.073,0],bone if red else skin,20,.91)
if red:
    bulb(1,v(0,1.334,.414),.104,.085,.09,black)
    sweep(2,[v(0,1.338,.295),v(0,1.292,.374),v(0,1.257,.451),v(0,1.271,.49)],[0,.096,.073,0],bone,12,.47)
    for j in range(-3,4):
        x=j*.022
        claw(1,v(x,1.383,.498-abs(x)*.34),v(0,-.051,.005),.012,v(0,0,.005),bone)
        claw(2,v(x,1.255,.463-abs(x)*.22),v(0,.058,.005),.011,v(0,0,.004),bone)
else:
    sweep(1,[v(0,1.385,.415),v(0,1.391,.472),v(0,1.367,.523),v(0,1.322,.553),v(0,1.263,.541)],
          [0,.076,.054,.029,0],[hi,gold,'ab7a43','5e5050',black],12,.92)
    blade(2,v(0,1.353,.36),v(0,-.052,.172),.054,v(0,-.018,0),horn)
    for j in range(-3,4):
        plume(1,v(j*.021,1.496,.428),v(j*.038,.178-abs(j)*.016,-.246),.047,v(0,.04,0),hi)

# Kuyruk telekleri veya eklemli plakalar
if sting:
    spine=[v(0,y,z) for y,z in [(.81,-.105),(.887,-.481),(1.083,-.762),
           (1.488,-.853),(1.913,-.803),(2.173,-.594),(2.244,-.218)]]
    for i,b in enumerate(tail):
        a,end=spine[i:i+2]
        d=end-a
        r=.17-.012*i
        outer=unit(v(0,-d[2],d[1]))
        bulb(b,a,r*.78,r*.81,r*.81,low,12)
        for j in range(2):
            mid=a+d*(.5*j)
            sweep(b,[mid+d*u for u in (-.17,-.018,.061,.319,.501,.566,.669)],
                   [0,r*.69,r*.81,r*.92,r,r*.92,0],[dark,low,skin,skin,hi,bright,dark],14)
            for sign in (-1,1):
                plate=mid+d*.26+X*sign*r*.74
                blade(b,plate,outer*r+d*.37+sign*X*.047,r*.285,outer*.017,[dark,hi,bright,hi,low])
                bulb(b,plate+X*sign*r*.145,.013,.016,.013,'bd221c',8,True)
    for sign in (-1,1):
        a=spine[-1]+v(sign*.064,0,-.082)
        d=v(sign*.069,-.034,.631)
        sweep(tail[-1],[a+d*u for u in (-.084,.032,.102,.189,.231,.337)],
               [0,.087,.102,.085,.106,0],[dark,low,hi,skin,bright,low],12)
        sweep(tail[-1],[a+d*u for u in (.154,.32,.42,.51,.615,.99)],
               [0,.064,.106,.068,.05,0],[dark,'963124','ff7461','cd211e','a41d21','ffe2c4'],6,.81,True)
        claw(tail[-1],a+d*.15,v(.046*sign,.147,-.146),.046,v(0,.004,-.022),hi)
elif red:
    for n in range(2):
        sweep(3+n,[v(0,.8,-.074),v(0,.756,-.189),v(0,.639,-.405),v(.045,.57,-.61),v(.068,.533,-.702)] if n==0 else
              [v(.022,.57,-.545),v(.046,.562,-.628),v(.156,.561,-.797),v(.36,.643,-.932),v(.472,.763,-.954)],
              [0,.138,.099,.075,0] if n==0 else [0,.074,.057,.036,0],skin,12)
        for k in range(4):
            p=v(0,.83-.055*k,-.215-.12*k) if not n else v(.05+.079*k,.596+.017*k,-.64-.078*k)
            claw(3+n,p,v(.016,.103-k*.012,-.123),.043,v(0,.013,0),hi)
else:
    for k in range(-5,6):
        plume(3+(k>0),v(.015*k,.82,-.12),v(k*.066,-.376+abs(k)*.023,-.645),.084,v(0,.024,.015))

for side in range(2):
    s=1-2*side
    def p(x,y,z):return v(s*x,y,z)
    arm=5+side*2
    fore=arm+1
    hand=19+side
    wing=9+side*2
    tip=wing+1
    leg=13+side*3
    shin=leg+1
    foot=leg+2
    # Göz yuvası ve alın çıkıntısı
    bulb(1,p(.083,1.435,.43),.056,.044,.026,black)
    bulb(1,p(.085,1.436,.449),.027,.018,.013,'ff1a13' if sting else 'ff8b28',10,True)
    bulb(1,p(.085,1.437,.46),.006,.014,.005,black,8)
    blade(1,p(.012,1.436,.478),p(.172,.075,-.129),.044,p(.006,.015,.017),bone if red else bright)
    if red:
        sweep(1,[p(.068,1.474,.345),p(.104,1.528,.318),p(.164,1.598,.253),p(.181,1.676,.207),p(.138,1.77,.153),p(.128,1.827,.124)],
              [0,.063,.054,.033,.019,0],[bone,horn,'ac8364',horn,low,bright],12)
        claw(1,p(.134,1.415,.307),p(.119,.077,-.118),.058,p(.01,0,0),bone)
        claw(1,p(.073,1.374,.464),p(.017,-.092,.019),.023,p(.006,.01,.019),bone)
    else:
        for k in range(5):
            plume(1,p(.072,1.445-k*.021,.38),p(.153,.074-k*.025,-.178),.041,p(.017,.012,0))
    blade(0,p(.019,1.166,.225),p(.295,.16,-.055),.11,p(.005,.025,.051),[low,skin,hi,skin,dark],.9,14)
    for i in range(3):
        blade(0,p(.011,1.129-.093*i,.16-.042*i),p(.158-.009*i,.025,-.029),.06,p(0,0,.023),skin,.69)
    # Üst göğüste kaburga yönünü izleyen tüyler veya kırmızı pullar.
    for k in range(4):
        a=p(.049+k*.047,1.303+.016*k,.285-.009*k)
        d=p(.055,-.153+.016*k,-.018)
        blade(0,a,d,.046,p(.006,.005,.022),[dark,low,hi,skin,low],.45)
        blade(0,p(.017,1.171-.081*k,.206-.031*k),p(.149-.01*k,.029,-.026),.049,
              p(.014,.007,.026),[dark,skin,hi,skin,low],.87)
    for k in range(3):
        x=.289+.057*k
        a=p(x,1.368-.059*k,.072)
        bulb(arm,a,.133-.011*k,.094,.152-.011*k,skin,12)
        for j in range(5):
            q=a+p(.054,.026,.046*(j-2))
            if red:
                claw(arm,q,p(.062,.109+.024*(j%2),-.028),.029,p(.007,.01,0),bone)
            else:
                plume(arm,q,p(.092,-.117,.025),.043,p(.046,.035,.01),hi)
    for k in range(5):
        a=p(.082+.016*k,1.457-.018*k,.361-.014*k)
        blade(1,a,p(.111,.078-.025*k,-.139),.049,p(.017,.012,.012),
              [horn,bone,bone,horn,horn] if red else [dark,hi,bright,low,dark],.59)
    if red:
        blade(1,p(.015,1.457,.422),p(.046,.121,-.18),.059,p(.01,.03,.018),[horn,bone,bone,bright,horn])
        bulb(1,p(.024,1.397,.496),.014,.024,.012,black,8)
    # Ön kol, pençeler, geriye açılan dirsek
    sweep(arm,[p(.219,1.309,.047),p(.328,1.293,.046),p(.409,1.203,.033),p(.503,1.107,.025),p(.561,1.042,.041),p(.614,.98,.06)],
          [0,.152,.137,.115,.081,0],[low,hi,skin,hi,low,dark],16)
    sweep(fore,[p(.504,1.103,.023),p(.56,1.038,.04),p(.628,.96,.11),p(.655,.862,.207),p(.641,.802,.246),p(.63,.75,.268)],
          [0,.086,.118,.088,.068,0],[low,skin,hi,skin,low,dark],16)
    for k in range(4):
        blade(arm,p(.232+.041*k,1.341-.026*k,.052),p(.132,.121-.023*k,-.082),.071,p(0,.025,0),[low,hi,skin,hi,bone] if red else skin)
        blade(fore,p(.656,.846+.045*k,.224-.045*k),p(.106,.114,-.13),.049,p(.016,0,.004),[low,hi,skin,low,bright])
    sweep(hand,[p(.649,.86,.21),p(.64,.789,.249),p(.636,.727,.296),p(.62,.661,.347)],
          [0,.069,.09,0],hi,12,.69)
    for k in range(4):
        x=.57+.039*k
        f=p(x,.721,.278+.024*k)
        d=p(.03+.007*k,-.111-.025*sin(k),.05)
        blade(hand,f,d,.028,p(.017,0,.007),hi,.85)
        claw(hand,f+d*.8,p(-.055,-.07,.016),.021,p(.017,-.019,0))
    claw(hand,p(.602,.76,.28),p(-.109,-.113,.049),.04,p(-.029,.016,0),hi)
    # Üç parmak ve arka mahmuz
    sweep(leg,[p(.09,.894,-.094),p(.152,.771,-.046),p(.228,.661,.057),p(.298,.545,.147),p(.33,.478,.166),p(.367,.419,.179)],
          [0,.143,.157,.123,.098,0],[dark,skin,hi,skin,low,dark],18)
    sweep(shin,[p(.327,.547,.183),p(.332,.468,.157),p(.337,.389,.061),p(.355,.296,-.051),p(.362,.229,-.066)],
          [0,.099,.111,.07,0],[low,hi,skin,low,dark],14)
    sweep(foot,[p(.35,.349,-.064),p(.355,.287,-.046),p(.364,.151,.014),p(.388,.081,.131),p(.4,.042,.22)],
          [0,.067,.058,.088,0],[low,skin,hi,horn,dark],12)
    for k in range(-1,2):
        a=p(.373+.035*k,.088,.089)
        d=p(.08*k,-.043,.198-.029*abs(k))
        blade(foot,a,d,.043,p(0,-.008,0),hi,.84)
        claw(foot,a+d*.78,p(.036*k,-.041,.098),.031,p(0,.021,0))
    claw(foot,p(.36,.118,.027),p(.024,-.079,-.103),.035,p(0,.013,-.011))
    if sting:
        # Orakların geniş yüzeyi kolun dışına bakar. Çentikler kesici sırtı izler.
        edge=[p(x,y,z) for x,y,z in [(.623,.964,.095),(.689,.889,.211),(.721,.797,.272),
            (.744,.661,.381),(.745,.531,.487),(.722,.435,.596),(.661,.393,.749)]]
        sweep(fore,edge,[0,.047,.058,.045,.034,.022,0],
              [low,skin,bright,hi,skin,hi,bright],10,2.14)
        for k in range(1,5):
            blade(fore,edge[k],p(.022,.039,.151),.023,p(.009,.022,.003),[low,skin,bright,hi,bone],1.43)
        claw(fore,p(.62,.947,.098),p(.172,.208,-.185),.059,p(.018,.002,.02),hi)
        for k in range(3):
            blade(leg,p(.265,.687-.051*k,.082+.054*k),p(.129,-.053,.089),.067,p(.007,.012,.023),
                  [low,skin,hi,bright,dark],.88)
        continue
    base=p(.186,1.28,-.073)
    kink=p(.435,1.476,-.244)
    end=p(.544,1.917,-.246)
    sweep(wing,[base,mix(base,kink,.27),kink,mix(kink,end,.51),end,end+p(.007,.043,0)],
        [0,.091,.083,.064,.071,0],[low,horn,bone,horn,bone,hi] if red else [low,skin,hi,skin,hi,skin],12)
    if red:
        claw(tip,end,p(.209,.157,-.025),.055,p(0,.046,0))
        claw(tip,end,p(-.17,.008,.053),.039,p(-.005,.066,0))
        ends=[p(.406,1.345,-.339),p(.696,1.012,-.428),p(.939,.954,-.391),
              p(1.198,.842,-.323),p(1.121,1.726,-.227)]
        # Birbirine bağlanan kavisli zar bölümleri, iki yanda yüzey normalleri dışarıda.
        def ray(j,u):
            # Her zarın sınırı parmak kemiğinin merkez çizgisidir.
            return mix(end,ends[j],u)+p(.021*j,.092 if j else 0,.027)*sin(pi*u)
        for j,outer in enumerate(ends):
            if j:
                # Zar tek kesintisiz çift yüzlü yüzey. Serbest uçlarda içbükey kenar.
                for face in [-1,1]:
                    start=len(points)
                    for row in range(13):
                        u=.014+.982*row/12
                        for col in range(11):
                            f=col/10
                            q=mix(ray(j-1,u),ray(j,u),f)
                            q+=p(-.027*j*u**5*sin(pi*f),.103*u**4*sin(pi*f),
                                 .003*face-.058*sin(pi*f)*sin(u*pi))
                            points.append(q)
                            joints.append([tip,0,0,0])
                            c=mix(rgb(low),rgb(hi),(.16+.81*u)*(.24+.72*sin(pi*f)))
                            colors.append(c*(.89+.11*cos(6*pi*f)))
                            if row and col:
                                k=len(points)-1
                                ring=[k-12,k-11,k,k-1]
                                if face*s>0:ring.reverse()
                                a,b,c,d=ring
                                indices[0].extend([a,b,c,a,c,d])
                claw(tip,outer-p(.006,.016,0),p(.056 if j==4 else -.032,-.199,.016),.039,p(.034,.009,0),'94302d')
            sweep(tip,[ray(j,i/10) for i in range(11)],[0,.042,.034,.029,.024,.022,.021,.021,.025,.029,0],
                  [low,horn,bone,horn,bone,bone,bone,horn,horn,bone,low],9)
            bulb(tip,outer,.034,.041,.039,bone,10)
    else:
        for j in range(17):
            u=j/16
            a=mix(kink,end,u)
            d=p(.082+.772*u,-.245-.303*sin(u*pi)-.81*u,-.28+.151*u)
            plume(tip,a,d,.111,p(.066,.025,0),low)
            plume(tip,a+p(0,.023,.022),d*.66,.088,p(.036,.008,.016),skin)
        for j in range(9):
            u=j/8
            plume(wing,mix(kink,end,u),p(.111+.125*u,.061-.096*u,-.013),.068,p(.016,.026,.044),hi)

def pose(name,t):
    # Katlanan kanatlar, gaga/çene ve pençelerle aynı göğüs dönüşüne bağlanır.
    die=smooth((t if name=='Olum' else 1-t)/.87) if name in ('Olum','Dirilme') else 0.
    run=name=='Giris'
    second=name=='Saldiri2'
    hit=.55 if second else .45
    charge=bell(t,hit-.24,.207) if name.startswith('Saldiri') else 0
    blow=bell(t,hit,.233) if name.startswith('Saldiri') else 0
    cast=bell(t,.48,.47) if name in ('Buyu','Zafer') else 0
    hurt=bell(t,.33,.3) if name=='Vurulma' else 0
    ready=bell(t,.54,.5) if name=='Hazirlik' else 0
    breath=sin(2*pi*t)*(1-die)
    flap=sin(2*pi*t)*(1. if run else .23)
    mid=v(0,.807,-.074)
    shift=v(.038*breath if run else 0,.016*breath-.057*abs(breath)*run-.078*charge-.077*blow-.493*die,
            .17*blow-.052*charge-.078*hurt+.052*ready)
    body=combine(quat(Y,(1 if second else -1)*(.465*blow-.35*charge)),quat(X,.02*breath+.28*blow-.165*cast-.17*hurt+1.21*die))
    root=(mid+shift-rot(body,mid),body)
    out=[root]+[None]*20
    def hinge(i,parent,center,q):
        u,r=out[parent]
        a=combine(r,q)
        out[i]=u+rot(r,center)-rot(a,center),a
    hinge(1,0,v(0,1.417,.209),quat(X,-.22*cast-.142*blow+.034*breath))
    hinge(2,1,v(0,1.337,.31),quat(X,.039+.36*blow+.29*cast+.044*breath))
    if sting:
        # İkinci darbede iğneler başın üstünden öne geçtikten sonra aşağı kıvrılır.
        for i,b in enumerate(tail):
            a=(.37,.21,.12,.04,.017,.24)[i]*blow*second-.081*charge
            a+=.033*sin(2*pi*t-i*.44)-.078*die+.008*cast
            hinge(b,tail[i-1] if i else 0,spine[i],combine(quat(X,a),quat(Y,.044*cos(2*pi*t-i*.21))))
    else:
        hinge(3,0,v(0,.787,-.142),quat(Y,.21*breath+.245*blow))
        hinge(4,3,v(.043,.566,-.615) if red else v(0,.787,-.142),quat(Y,.237*sin(2*pi*t-.46)))
    for side in range(2):
        s=1-2*side
        def p(x,y,z):return v(s*x,y,z)
        active=1 if side==int(second) else .24
        a=5+side*2
        w=9+side*2
        l=13+side*3
        strike=blow*active
        hinge(a,0,p(.301,1.292,.048),combine(quat(Z,s*(.53*charge+.8*cast+.07*breath-.24*die)),
            quat(X,-1.51*strike+.44*active*charge-.61*cast+.143*hurt+s*.39*breath*run)))
        hinge(a+1,a,p(.557,1.039,.046),quat(X,.474*strike-.38*charge-.24*cast-.078*breath))
        hinge(19+side,a+1,p(.641,.791,.237),quat(Y,s*(.51*strike-.091*breath)))
        if not sting:
            hinge(w,0,p(.186,1.28,-.073),combine(quat(Y,s*(.348+.127*flap+.343*blow-.196*cast)),
                 quat(Z,s*(.179*flap+.125*cast-.18*charge-.42*die))))
            hinge(w+1,w,p(.544,1.917,-.246),quat(Y,s*(.184+.28*flap+.259*charge)))
        hip=p(.152,.77,-.046)
        knee=p(.332,.469,.157)
        heel=p(.355,.287,-.046)
        toe=heel+p(0,.115*max(0,s*breath)*run+.082*die,.129*s*cos(2*pi*t)*run+.19*die)
        start=root[0]+rot(root[1],hip)
        d=unit(toe-start)
        A=np.linalg.norm(knee-hip);B=np.linalg.norm(heel-knee)
        L=np.linalg.norm(toe-start)
        assert abs(A-B)<L<A+B,(name,t,L)
        x=(A*A-B*B+L*L)/(2*L)
        pole=unit(knee-hip-d*np.dot(d,knee-hip))
        joint=start+d*x+pole*sqrt(A*A-x*x)
        thigh=turn(knee-hip,joint-start)
        calf=turn(heel-knee,toe-joint)
        out[l]=start-rot(thigh,hip),thigh
        out[l+1]=joint-rot(calf,knee),calf
        foot=quat(X,.21*max(0,s*breath)*run-.412*die)
        out[l+2]=toe-rot(foot,heel),foot
    return out

yaz(model,code,bones,points,colors,joints,indices,pose,malzemeler=[
    dict(name='Pul' if red else 'Telek',pbrMetallicRoughness=dict(metallicFactor=.38 if sting else .1,roughnessFactor=.42 if sting else .61)),
    dict(name='Koz',emissiveFactor=[.52,.025,.005] if sting else [1,.28,.022],pbrMetallicRoughness=dict(metallicFactor=.09,roughnessFactor=.29))])
