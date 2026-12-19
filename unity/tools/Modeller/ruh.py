"""Dördüncü bölge. Asılı gövde, açık pençe ve rüzgarla yön değiştiren dört kuyruk eklemi."""
import numpy as np
from math import pi,sin,cos
from savas_agi import v,unit,rot,combine,quat,mix,bell,smooth,atolye,yaz,rgb
from dovuscu import X,Y,Z,don,uygula
from kabuk import kabartma

# Gölge, kumaş, kıvrım, aydınlık kenar, büyü ve ışık merkezi.
tur={
'E045':('Hayalet','111920 203738 437071 78b7ac 7ee5d0 e1fff3'),
'E066':('Agit','211e29 4a4859 878192 c4bacc d3b9ff f2eaff'),
'E079':('ManaAvcisi','121120 292339 514961 b5a894 5684f3 95eeff'),
'E080':('ManaRuhu','11152f 1f346b 3d70a8 82a4cc 4acaff c6f9ff'),
'E088':('AkHayalet','1e373f 44696c 80aaa8 bdd6ce 87e1e7 e9fff3'),
'E096':('AlHayalet','1d0d15 421522 80242a c5524c ff422d ffbea1'),
'E103':('Ciglik','090a11 181d2b 343e4d 759599 8eeadc e5fff2'),
'E108':('GolgeRuhu','120d19 251a32 4b315c 89729d a653ed e4c8ff'),
'E117':('MorTayf','150e1e 2b1c39 523764 836196 b970ff f4cdff'),
'E138':('GezginTayf','100f16 242527 4c493a 8b8568 83da96 b8ffc8'),
'E145':('Tayf','0b1119 202a32 485967 7c929e 66ceff c3f3ff')}
bones=['Spine','Head','Jaw','RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand',
       'Etek0','Etek1','Etek2','Etek3','PelerinSag','PelerinSol','Boyunluk','Isik']
neck=v(0,1.482,.086)
head=v(0,1.607,.156)
jaw=head+v(0,-.046,.018)
hem=[v(x,y,z) for x,y,z in [(0,1.012,-.066),(-.106,.794,-.114),(-.157,.551,-.29),(.024,.322,-.41),(.219,.212,-.283)]]
arms=[(v(.213*s,1.365,.065),v(.423*s,1.189,.201),v(.524*s,1.164,.467)) for s in (-1,1)]
def pose(name,t):
    death=smooth((t if name=='Olum' else 1-t)/.93) if name in ('Olum','Dirilme') else 0
    second=name=='Saldiri2'
    clock=.55 if second else .45
    attack=name.startswith('Saldiri')
    pull=bell(t,clock-.248,.197) if attack else 0
    hit=bell(t,clock,.24) if attack else 0
    magic=bell(t,.54,.436) if name in ('Buyu','Zafer') else 0
    guard=bell(t,.52,.48) if name=='Hazirlik' else 0
    hurt=bell(t,.38,.327) if name=='Vurulma' else 0
    run=name=='Giris'
    phase=2*pi*t
    wave=sin(phase)*(1-death)
    side=1 if second else -1
    q=combine(quat(X,.038*wave+.294*hit-.256*magic-.161*hurt+.51*death+.15*run*sin(pi*t)**2),
              quat(Y,.07*wave+side*(.47*hit-.46*pull)+.234*hurt))
    off=v(.029*wave,.047*wave+.139*magic+.098*pull-.058*hit-.052*hurt-.308*death,.316*hit-.129*pull-.101*hurt+.062*guard)
    out=[don(hem[0],q,off)]+[None]*16
    def move(k,parent,p,d):
        r=combine(out[parent][1],d)
        out[k]=(uygula(out[parent],p)-rot(r,p),r)
    move(1,0,neck,combine(quat(X,-.047*wave-.153*hit-.31*magic+.193*death),quat(Y,-side*(.31*hit-.362*pull))))
    move(2,1,jaw,quat(X,.092+.063*wave+.462*hit+.53*magic+.158*hurt))
    for i,s in enumerate((-1,1)):
        a,b,c=arms[i]
        k=3+i*3
        lunge=hit*(1 if s==side else -.496)
        back=pull*(1 if s==side else -.31)
        move(k,0,a,combine(quat(X,.106*wave-.689*magic-.224*guard-.29*back+.449*death),
                          quat(Y,s*(-.988*lunge+.491*back+.27*magic+.14*wave))))
        move(k+1,k,b,combine(quat(X,.105*wave-.137*lunge-.213*magic+.173*death),quat(Y,-s*(.354*lunge+.38*guard-.096*wave))))
        move(k+2,k+1,c,combine(quat(X,.124*wave-.331*magic+.164*hit),quat(Z,-s*(.184*wave+.61*hit+.28*magic))))
        move(13+i,0,a,combine(quat(Y,s*(.364*sin(phase+.311)+.719*hit-.198*pull)),quat(X,.163*wave+.434*magic)))
    for j in range(4):
        move(9+j,0 if j==0 else 8+j,hem[j],combine(quat(X,.081*sin(phase-j*.681)+(.179 if not j else .062)*hit+
             (.699 if j==0 else .273 if j==1 else -.113)*death+.085*run),quat(Y,.212*sin(phase-.7*j)*(.99-.69*death))))
    move(15,0,neck,quat(Y,.061*wave))
    move(16,0,v(0,1.219,.128),quat(Z,.265*wave+.907*magic))
    return out

def build(code):
    name,pal=tur[code]
    ink,dark,base,hi,glow,tip=pal.split()
    mana=code=='E080'
    wing=code=='E079'
    chain=code=='E108'
    scream=code=='E103'
    veil=code=='E066'
    daggers=code=='E145'
    lamp=code=='E138'
    mage=code=='E117'
    skull=code in ('E045','E079','E088','E103','E108','E138')
    metal=['141119','302932','5d5458','9c8e7b','c9ab74']
    paint=[ink,dark,base,hi,tip]
    ivory='c5b991' if wing else 'bdc8c0' if scream else hi
    points=[];colors=[];joints=[];indices=[[],[]]
    sweep,bulb=atolye(points,colors,joints,indices)
    plate=kabartma(points,colors,joints,indices)
    def rod(k,a,b,r,color,n=9):
        sweep(k,[mix(a,b,t) for t in (-.04,.031,.18,.819,.945,1.064)],
              [0,r,r*.812,r*.813,r,0],color,n)
    def wisp(k,a,d,r,curve,lit=False):
        sweep(k,[a+d*t+curve*f for t,f in [(0,0),(.092,.269),(.21,.532),(.316,.611),(.427,.487),(.55,.147),(.688,-.207),(.769,-.295),(.861,-.236),(.947,.029),(1,.198)]],
              [0,r*.769,r,r*.923,r*.787,r*.619,r*.454,r*.321,r*.217,r*.105,0],
              [dark,base,glow,glow,tip,glow,glow,hi,base,hi,dark] if lit else [ink,dark,base,base,dark,dark,base,base,hi,base,dark],7,.571,lit)
    # İnce duman kıvrımları, uçlarda dağılan kefen ve kapüşon etrafındaki ışık.
    # Her tutam rüzgâra katılan en yakın pelerin, baş veya etek eklemini izler.
    mist=code in ('E045','E088','E096')
    def spiral(k,origin,axis,across,r,phase,lit):
        path=[]
        for t in np.linspace(0,1,13):
            f=sin(2*pi*t+phase)*(1.0-.37*t)-sin(phase)*(1-t)
            path.append(origin+t*axis+across*f)
        widths=[0,.52,.84,1,.78,.58,.49,.6,.44,.28,.19,.1,0]
        paint=[base,hi,glow,tip,glow,hi,glow,tip,glow,hi,base,hi,glow] if lit else [
            ink,dark,base,hi,base,dark,base,hi,base,hi,dark,base,hi]
        sweep(k,path,[r*x for x in widths],paint,6,.51,lit)
    if mist or scream or veil:
        for s in (-1,1):
            for j in range(3):
                u=head+v(s*(.061+.044*j),.121-.064*j,-.086)
                drift=(.372+.107*j) if veil or scream else s*(.198+.088*j)
                spiral(1,u,v(drift,.168-.073*j,-.278-.119*j),
                       v(.034*s,.077-.013*j,.017),.048-.006*j,s*(.291+j),mist and j==0)
    if mist or mana or wing or scream or chain or mage:
        for i in range(3):
            for s in (-1,1):
                spread=.279+.078*i
                a=hem[i]+v(.089*s,-.02,.121)
                spiral(9+i,a,v(spread*s,-.103+.107*i,-.283),v(.026*s,.093,.029),
                       .046-.006*i,.82*i+s,(i==2 or mist or mana) and not chain)
    if not wing and not mana:
        # Değişik boylarda çapraz kumaş şeritleri ön ve arka silueti kırar.
        for i in range(7):
            f=i/6
            x=2*f-1
            a=hem[0]+v(.138*x,.056,.067)
            spiral(9,a,v(.48*x-.127,-.596+.171*cos(i*2.24),-.208-.051*x),
                   v(.113,.022,.053*x),.064,i*.457,abs(x)>.98 and mist)
    def claw(k,a,d,r,curve,col):
        sweep(k,[a+d*t+curve*f for t,f in [(0,0),(.163,.641),(.427,1),(.804,.629),(1,0)]],
              [0,r,r*.734,r*.417,0],col,8)
    def link(k,a,u,z,r):
        path=[a+r*(u*cos(t*pi/6)+z*.637*sin(t*pi/6)) for t in range(13)]
        sweep(k,[path[0]-.002*z]+path+[path[-1]+.002*z],[0]+[.23*r]*13+[0],metal[2],6)
    def face(k,c,w,mandible):
        if veil:
            sweep(k,[c+v(0,y,z)*w for y,z in [(-.129,.072),(-.086,.053),(-.047,.031),(.001,.012),(.057,-.006),(.105,-.016),(.137,-.02)]],
                  [0,.06*w,.091*w,.106*w,.113*w,.081*w,0],[dark,hi,ivory,ivory,ivory,hi,dark],18,1.056)
            bulb(mandible,c+v(0,-.102,.081)*w,.042*w,.034*w,.04*w,ivory,12)
            bulb(k,c+v(0,-.078,.117)*w,.022*w,.021*w,.009*w,ink,10)
            sweep(k,[c+v(0,y,z)*w for y,z in [(-.052,.119),(-.044,.133),(-.032,.143),(.013,.122),(.037,.11)]],
                  [0,.019*w,.014*w,.009*w,0],[dark,hi,ivory,ivory,base],8)
            for s in (-1,1):
                bulb(k,c+v(.044*s,.001,.107)*w,.029*w,.011*w,.009*w,dark,10)
                bulb(k,c+v(.042*s,.002,.115)*w,.012*w,.007*w,.006*w,glow,9,True)
                claw(k,c+v(.011*s,.026,.126)*w,v(.077*s,.011,-.048)*w,.008*w,Y*.007,base)
                claw(k,c+v(.057*s,-.014,.098)*w,v(.01*s,-.074,-.013)*w,.006*w,Z*.008,base)
            return
        bulb(k,c,.114*w,.124*w,.113*w,ivory if skull else ink,16)
        bulb(k,c+v(0,-.063,.079)*w,.065*w,.062*w,.054*w,ink,12)
        if not skull and not veil:return
        bulb(mandible,c+v(0,-.109 if not scream else -.138,.071)*w,.066*w,.041*w,.053*w,ivory,12)
        for s in (-1,1):
            def local(x,y,z):return c+v(x*s,y,z)*w
            bulb(k,local(.051,.001,.087),.041*w,.034*w,.033*w,ink,12)
            sweep(k,[local(x,y,z) for x,y,z in [(.015,-.01,.119),(.033,-.004,.122),(.057,.002,.117),(.081,.016,.097)]],
                  [0,.008*w,.009*w,0],[base,glow,tip,dark],7,1,True)
            claw(k,local(.004,.018,.099),v(s*.109,.051,-.053)*w,.022*w,v(.003,.001,.019)*w,ivory)
            bulb(k,local(.009,-.027,.11),.008*w,.015*w,.009*w,ink,8)
            claw(k,local(.036,-.056,.12),v(.068*s,.022,-.087)*w,.024*w,X*s*.016*w,ivory)
            for j in range(4):
                u=local(.007+.014*j,-.044,.129-.003*j)
                rod(k,u,u-Y*.022*w,.006*w,ivory,6)
                rod(mandible,u-Y*(.081 if scream else .055)*w,u-Y*(.06 if scream else .035)*w,.006*w,ivory,6)
    face(1,head,1,2)
    if not skull and not veil:
        bulb(2,head+v(0,-.073,.058),.061,.062,.056,dark,12)
        for s in (-1,1):
            claw(1,head+v(.013*s,-.006,.114),v(.086*s,.037,-.046),.014,v(0,.003,.011),tip)
            bulb(1,head+v(.042*s,.005,.112),.017,.009,.011,glow,8,True)
    if wing or chain:
        for s in (-1,1):
            c=head+v(s*.074,.047,-.006)
            for j in (0,1):
                wisp(1,c+Y*.041*j,v(s*(.218-.102*j),.144+.116*j,-.111),.049-.009*j,X*s*.067)
    elif mana or scream:
        for j in range(17):
            t=pi*j/8.5
            c=head+v(.107*sin(t),.052+.032*cos(3*t),-.078+.064*cos(t))
            wisp(1,c,v(.161*sin(t),.289 if mana else -.153+.141*cos(t),-.356),.049,X*.067,mana and j%5==0)
    else:
        bulb(1,head+v(0,.078,-.077),.156,.119,.172,base,14)
        for j in range(-10,11):
            t=pi*j/15
            n=v(sin(t),0,-cos(t))
            sweep(1,[head+v(0,.181,-.072),head+.115*n+Y*.138,head+.163*n+Y*.065,
                     head+.156*n-Y*.034,head+.174*n-Y*.142,neck+.222*n-Y*.135],
                  [0,.046,.041,.047,.052,0],[dark,base,hi if abs(j)>8 else base,base,dark,ink],8,.618,guide=np.cross(Y,n))
        for s in (-1,1):
            c=head+v(0,.146,.107)
            sweep(1,[c,c+v(.05*s,-.017,.013),c+v(.131*s,-.096,-.022),c+v(.133*s,-.186,-.023),c+v(.175*s,-.31,-.012)],
                  [0,.028,.03,.023,0],[dark,hi,base,hi,dark],9)
    rod(0,v(0,1.285,.041),head,.072,base)
    if not wing:
        sweep(0,[v(0,y,z) for y,z in [(.843,-.114),(.927,-.078),(1.077,-.071),(1.215,-.014),(1.374,.041),(1.427,.055),(1.515,.096)]],
              [0,.155,.146,.21,.252,.181,0],[ink,dark,base,dark,base,dark,ink],18,.772)
        for j in range(3):
            sweep(15,[v(x,1.422-j*.043-.112*(1-abs(x)/.222),.237-.155*(x/.22)**2-.017*j)
                      for x in np.linspace(-.224,.224,15)], [0]+[.031]*13+[0],hi if j==0 else base,8)
    else:
        rod(0,hem[0],neck,.054,ivory)
        rod(0,v(0,1.377,.207),v(0,1.142,.134),.023,ivory)
    if chain or wing or mana or code=='E088':
        for j in range(7):
            for s in (-1,1):
                y=1.398-j*.052
                r=.226-.009*j
                sweep(0,[v(s*r*sin(t),y-.092*t/pi,.033-.019*j-(r-.034)*cos(t)) for t in np.linspace(0,pi,12)],
                      [0]+[.024-.0013*j]*10+[0],ivory if wing else base,8)
    if wing or mana:
        c=v(0,1.214,.134)
        bulb(16,c,.086,.106,.074,glow,12,True)
        for j in range(7):
            t=j*2*pi/7
            n=v(cos(t),sin(t),0)
            wisp(16,c+Z*.056,n*.192,.021,np.cross(Z,n)*.043,True)
    else:
        bulb(16,v(0,1.278,.219),.043,.059,.029,metal[3],10)
        bulb(16,v(0,1.278,.242),.021,.034,.012,glow,8,True)
    if chain or scream or veil:
        for s in (-1,1):
            for j in range(13):
                f=j/12
                link(0,v(s*(.381*f-.193),1.407-.35*f,.242-.106*abs(f-.5)*2),
                     unit(v(.93*s,-.88,0)),Z if j%2 else unit(v(.88*s,.93,0)),.029)
    if not wing and not mana:
        # Yaka ve kemerden aşağı sarkan yarıklı keçe. Zincirden bağımsız
        # kalır, gövdenin altı parçalı kumaşla kuyruk kıvrımına bağlanır.
        for j in range(19):
            a=j*2*pi/19
            n=v(sin(a),0,cos(a))
            d=np.cross(Y,n)
            f=sin(4.61*j)
            u=hem[0]+.151*n
            t=.553+.153*f+(.108 if veil else 0)
            path=[u+Y*.107,u+Y*.024,u-Y*.08+n*.041,
                  u+v(-.097,-.218,-.037)+.091*n,
                  u+v(-.139,-t*.691,-.169)+.164*n+d*.057*f,
                  u+v(-.093,-t*.859,-.237)+.213*n+d*.084*f,
                  u+v(.014,-t,-.294)+.257*n+d*.066*f]
            sweep(9,path,[0,.047,.057,.083,.093,.052,0],
                  [ink,base,dark,base if veil or j%2 else dark,hi if veil else base,base,dark],8,.242,guide=d)
        for j in (-1,1):
            c=v(j*.176,1.394,.178)
            bulb(15,c,.036,.036,.024,metal[3],10)
            bulb(15,c+Z*.013,.022,.022,.019,dark,9)
        if veil:
            for s in (-1,1):
                for i in range(6):
                    a=head+v(s*(.096+i*.007),.051-.026*i,.043-i*.023)
                    wisp(1,a,v(s*(.119+i*.031),-.435+.047*i,-.719),.076,Y*.162)
    for j,(a,b) in enumerate(zip(hem,hem[1:])):
        r=.189-.03*j
        sweep(9+j,[mix(a,b,t) for t in (-.37,.03,.317,.764,1.,1.22)],
            [0,r,.946*r,.86*r,.713*r if j<3 else .324*r,0],[ink,dark,base,dark,hi,ink],16)
        for h in range(11 if not j else 7):
            t=h*2*pi/(11 if not j else 7)
            n=v(cos(t),0,sin(t))
            c=a+n*r*.681
            d=(b-a)*(1.356+.328*cos(h*4.28))+n*r*.519
            wisp(9+j,c,d,r*.286,np.cross(n,Y)*.062,(j*3+h)%5==2 and not (veil or lamp))
        if mana:
            for k in range(6):
                a0=k*pi/3+.568*j
                n=v(sin(a0),0,cos(a0))
                c=mix(a,b,.41)+n*(r+.053)
                plate(9+j,c,n,np.cross(Y,n),.078,.093,.031,metal)
                bulb(9+j,c+n*.032,.013,.016,.012,tip,7,True)
    for i,s in enumerate((-1,1)):
        def p(x,y,z):return v(s*x,y,z)
        k=3+3*i
        a,b,c=arms[i]
        if wing:
            rod(0,neck,a,.041,ivory)
            rod(k,a,b,.036,ivory)
            for j in (-1,1):
                rod(k+1,b+X*.023*j,c+X*.014*j,.023,ivory)
            bulb(k+1,b,.057,.057,.057,ivory,10)
            # Zar iki yüzlü, ayrı kıvrılan bir dış kenara sahip.
            z=13+i
            wrist=a+p(.289,.399,-.27)
            rod(z,a,wrist,.054,base)
            claw(z,wrist,p(-.093,.153,.033),.049,p(.021,.015,0),paint)
            ends=[p(x,y,d) for x,y,d in [(.206,1.229,-.218),(.376,.947,-.275),(.616,.823,-.176),(.854,.901,-.094),(.972,1.142,-.081),(.903,1.384,-.125)]]
            for h,end in enumerate(ends):
                rod(z,wrist,end,.031,base)
                claw(z,end,p(.051,-.096,.012),.026,p(.024,.011,0),paint)
                if h:
                    for m in range(17):
                        f=m/16
                        low=mix(ends[h-1],end,f)+Y*.093*sin(pi*f)
                        sweep(z,[mix(wrist,low,t)+Z*(.056*sin(pi*t)) for t in (-.01,.146,.321,.634,.884,1.)],
                              [0,.006,.009,.014,.017,0],[dark,base,'395684','5b82b4','514984',glow],6,.53)
        else:
            rod(k,a,b,.091,[ink,dark,base,dark,base,ink])
            sweep(k+1,[mix(b,c,t) for t in (-.19,-.009,.216,.536,.812,1,1.09)],
                  [0,.086,.109,.137 if not daggers else .076,.072,.049,0],[ink,dark,base,dark,hi,dark,ink],12)
            # Dirsekte dar, bilekte dökülen kol yenleri. Omuzdan çıkan
            # parçalar birbirine paralel düz dikenler oluşturmamalı.
            sweep(k,[mix(a,b,t) for t in (-.36,-.05,.21,.48,.72,1.12)],
                [0,.127,.142,.117,.108,0],[ink,base,hi,base,dark,ink],12,.89)
            for j in range(5):
                u=j/4
                start=mix(b,c,.44+.07*cos(j))+p(.074*cos(pi*u),-.052,.031)
                arc=p(.069,-.325+.13*cos(j*2.84),-.184+.244*u)
                spiral(k+1,start,arc,p(.058,.019,.016),.051-.018*u,
                       1.41*j,j==2 and (mist or mana or mage))
            for j in range(7):
                u=j/6
                start=a+p(.034+.021*sin(j),.031-.118*u,.06-.156*u)
                end=p(.234+.18*cos(3.46*j),.189-.562*u,-.317-.092*sin(j))
                spiral(13+i,start,end,p(.051,.079-.044*u,.029),.074-.014*u,
                       .9*j,j in (1,5) and (mist or mana or mage or scream))
            if mist or mage or chain:
                # Yaka omuzdan göğse kırılarak kol hareketinden bağımsız kalır.
                for j in range(3):
                    u=neck+p(.076,-.058-.047*j,.087)
                    sweep(15,[u+p(x,y,z) for x,y,z in
                        [(-.011,.029,-.064),(.048,.011,.042),(.14,.031,.032),
                         (.245,.012,-.034),(.3,.031,-.109),(.362,.009+.053*j,-.19)]],
                        [0,.046,.057,.052,.034,0],[ink,base,hi,base,dark,hi],7,.54)
            if chain or daggers:
                plate(k,a+p(.029,.026,.012),p(.356,1,.227),p(-1,.426,0),.161,.144,.101,metal)
                for j in range(2):
                    plate(k,mix(a,b,.276+.229*j)+p(.06,0,.029),p(.91,.276,.421),a-b,.121,.094,.041,metal)
                    if chain:claw(k,a+p(.102,.052,.059*j),p(.116,.138+j*.047,-.072),.041,p(.024,0,0),metal)
                plate(k+1,mix(b,c,.424)+p(.056,.021,.033),p(.79,.35,.561),b-c,.087,.146,.058,metal)
        r=k+2
        hand=ivory if wing or veil or lamp else hi if not daggers else base
        if daggers or (lamp and i):
            bulb(r,c,.059,.062,.048,hand,10)
            rod(r,c-Y*.091,c+Y*.102,.024,metal[1])
            for j in range(4):
                u=c+Y*(.035-.024*j)
                sweep(r,[u+p(.045*cos(t),0,.047*sin(t)) for t in (-1.43,-.68,0,.937,1.869,2.861)],
                      [0,.016,.014,.014,.011,0],hand,7)
            rod(r,c+p(.046,.041,-.021),c+p(-.017,-.006,-.043),.016,hand)
            if daggers:
                rod(r,c+p(0,.104,-.116),c+p(0,.104,.116),.021,metal[3])
                sweep(r,[c+p(.027*t,.083+.42*t,.167*t**3-.042*t) for t in (0,.09,.27,.591,.883,1.)],
                      [0,.056,.041,.052,.026,0],[ink,base,hi,glow,tip,glow],4,.29,guide=Z)
                wisp(r,c+p(.012,.173,.021),p(.014,.247,.123),.018,Z*.052,True)
            if lamp:
                link(r,c-Y*.124,Y,X,.077)
                u=c-Y*.342
                bulb(r,u,.103,.141,.103,tip,12,True)
                for j in range(6):
                    n=v(cos(j*pi/3),0,sin(j*pi/3))
                    rod(r,u+n*.099+Y*.129,u+n*.099-Y*.128,.011,metal[2],6)
                for m in (-1,1):
                    sweep(r,[u+Y*m*t for t in (.096,.121,.147,.171,.204)],[0,.13,.091,.047,0],metal,6)
        else:
            bulb(r,c+Z*.038,.073,.042,.089,hand,12)
            for j in range(5):
                u=c+p(.028*(j-2),.001,.061-.028*(j==0))
                d=p(.033*(j-2),-.106 if not mage else .109,.138-.016*abs(j-2))
                bend=Y*(.063 if not mage else -.041)
                sweep(r,[u+f*d+g*bend for f,g in [(-.243,0),(.021,.029),(.31,.66),(.584,.809),(.849,.516),(1.091,0)]],
                      [0,.017,.015,.012,.008,0],[base,hand,hand,base,hand,ink],7)
            if mage or chain:
                for j in (-1,0,1):
                    wisp(r,c+p(j*.042,.014,.065),p(j*.036,.327-.104*abs(j),.053),.044,X*.051,True)
            if veil and not i:
                for j in range(9):link(r,c-Y*(.03+.049*j),Y,X if j%2 else Z,.034)
                u=c-Y*.532
                sweep(r,[u+Y*t for t in (-.132,-.052,.021,.053,.079)],[0,.098,.149,.142,0],metal,12)
                wisp(r,u+Y*.04,Y*.239,.069,X*.061,True)
        if scream:
            u=a+p(.451,-.149,.187)
            face(13+i,u,.486,13+i)
            wisp(13+i,u,p(-.218,.319,-.276),.051,X*.136,True)
    yaz(name,code,bones,points,colors,joints,indices,pose,doku='kircil',malzemeler=[
        dict(name='Kefen',pbrMetallicRoughness=dict(metallicFactor=.063,roughnessFactor=.679)),
        dict(name='Isik',emissiveFactor=(rgb(glow)*.442).tolist(),pbrMetallicRoughness=dict(metallicFactor=.06,roughnessFactor=.458))])

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('id',choices=tur)
    build(parser.parse_args().id)
