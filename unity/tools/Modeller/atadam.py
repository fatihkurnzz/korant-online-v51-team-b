"""E015–019. At gövdesi, dört ters çözüm zinciri ve ayrı mızrak, yay, tatar yayı."""
import argparse
import numpy as np
from math import sin,cos,pi
from savas_agi import v,unit,combine,quat,rot,mix,bell,smooth,atolye,yaz
from dovuscu import Dovuscu,dirsek,cevir,don,uygula,X,Y,Z
from kabuk import kabartma

katalog={'E015':'AtAdam','E016':'AtOkcusu','E017':'AtKomutani','E018':'AtIzci','E019':'AtNisancisi'}
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('kod',choices=katalog)
code=args.parse_args().kod
name=katalog[code]
archer=code=='E016'
sniper=code=='E019'
chief=code=='E017'
hunt=code=='E018'
ranged=archer or sniper
pair=code=='E015'
ik=Dovuscu(pair,cokus=.267,egim=.813)
bones=ik.bones.copy()
bones[4:10]=['OnSag','BilekOS','TirnakOS','OnSol','BilekOL','TirnakOL']
bones+=['ArkaSag','BilekAS','TirnakAS','ArkaSol','BilekAL','TirnakAL','Yele']
if archer:bones+=['UstYay','AltYay','UstKiris','AltKiris']
steps=[]
pivot=v(0,.853,-.076)
for i in range(4):
    s=-1 if i%2==0 else 1
    front=i<2
    a=v(.137*s,.741,-.085 if front else -.847)
    b=v(.163*s,.109,.016-.051*s if front else -.986+.063*s)
    n=v(.23*s,-.01,.93 if front else -1)
    m=dirsek(a,b,.39,.378,n)
    steps.append((a,m,b,n))
# Kirişin iki yarısı eş uzunlukta. Yay ucunu iki sabit uzunlukla çöz.
L=ik.el[1];R=ik.el[0]
rest=L-Z*.181
ends=[dirsek(L,rest,.576,.537,Y*s) for s in (1,-1)]
def pose(name,t):
    out=ik.pose(name,t)
    act=name.startswith('Saldiri')
    at=.45 if name.endswith('1') else .55
    strike=bell(t,at,.235) if act else 0
    lean=bell(t,at-.18,.178) if act else 0
    rise=bell(t,.49,.437) if name in ('Buyu','Zafer') else 0
    fall=smooth((t if name=='Olum' else 1-t)/.94) if name in ('Olum','Dirilme') else 0
    run=name=='Giris'
    ph=2*pi*t
    if ranged:
        pull=(smooth(t/(at-.062))*(1-smooth((t-at+.052)/.082))) if act else 0
        draw=bell(t,at-.101,.371) if act else .51*rise
        left=mix(v(.245,1.183,.463),v(.109,1.435,.662),draw)
        right=mix(v(-.126,1.131,.403),v(-.169,1.406,.198),draw)
        if sniper:
            right=mix(v(-.211,1.244,.267),v(-.187,1.422,.239),draw)
            left=right+unit(v(.386,.042,.852))*.353
        spot=left-Z*.172
        if archer:
            spot=mix(spot,right,pull)
            right=mix(spot,right,bell(t,at+.073,.147)*smooth((t-at+.012)/.047)) if act else spot
        body=out[0]
        for i,(side,hand,to) in enumerate([(-1,R,right),(1,L,left)]):
            j=10+3*i
            a,e,w=ik.kol[i]
            p=uygula(body,a);goal=uygula(body,to)
            middle=dirsek(p,goal,.349,.347,v(side*.75,-.91,-.34))
            out[j]=cevir(a,e,p,middle)
            out[j+1]=cevir(e,w,middle,goal)
            out[j+2]=don(hand,body[1],goal-hand)
        out[19]=out[15]
        if archer:
            for k,s in enumerate((1,-1)):
                tip=dirsek(left,spot,.576,.537,Y*s)
                arm=cevir(L,ends[k],uygula(body,left),uygula(body,tip))
                string=cevir(rest,ends[k],uygula(body,spot),uygula(body,tip))
                out.extend([arm,string])
            out[22],out[23]=out[23],out[22]
    horse=out[3]
    tail=v(0,.891,-.951)
    legs=[]
    for i,(a,m,b,pole) in enumerate(steps):
        front=i<2
        sway=sin(ph+pi*(i%2)+(.61 if not front else 0))
        hoof=b+Y*(.19*max(0,sway)*run+(.167*lean+.182*rise if i==0 else .0)+fall*.05)
        hoof+=Z*(.159*run*cos(ph+i*pi)+(.204*strike if front else .12*strike)+(.301 if front else -.216)*fall)
        hip=uygula(horse,a)
        knee=dirsek(hip,hoof,.39,.378,pole)
        group=[cevir(a,m,hip,knee),cevir(m,b,knee,hoof),don(b,quat(X,.31*max(0,sway)*run),hoof-b)]
        if front:out[4+i*3:7+i*3]=group
        else:legs+=group
    tailQ=combine(horse[1],combine(quat(Y,.256*sin(ph)+.171*strike),quat(X,.421*fall)))
    return out[:21]+legs+[don(tail,tailQ,uygula(horse,tail)-tail)]+out[21:]
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
dark='211B1A'
hair='332322' if not archer else '957451'
skin='B98062' if not sniper else '765047'
hide='403D3C' if chief or sniper else '795440' if hunt else '674739'
rim='DCB670' if chief else 'B89E7B'
steel=[dark,'403837','646060','979395',rim]
leather=[dark,'442E24','6C4532','936851','D2A981']
paint='A53125' if chief or sniper else '60402B'
def limb(j,a,b,r,c):
    sweep(j,[mix(a,b,f) for f in (-.18,0,.323,.712,.953,1.178)],[0,r*.864,r,r*.671,r*.781,0],[dark,c,c,c,c,dark],12)
def edge(j,a,d,r,q=v(0,0,0),c=None):
    sweep(j,[a,a+d*.203,a+d*.557+q,a+d*.802+.5*q,a+d],[0,r,r*.648,r*.347,0],c or steel,8)
def stud(j,p,r=.014):bulb(j,p,r,r,r,rim,8)
# Atın gövdesi, dört ayrı tırnak ve hareketli kuyruk
sweep(3,[v(0,h,z) for h,z in [(.807,-1.11),(.811,-.948),(.776,-.836),(.698,-.546),(.741,-.247),(.817,-.052),(.71,.157)]],
      [0,.184,.214,.209,.226,.218,0],[dark,hide,hide,hide,hide,hide,dark],20,1.12)
for i,(a,m,b,_) in enumerate(steps):
    j=[4,7,21,24][i];s=1 if i%2 else -1
    limb(j,a,m,.106 if i<2 else .136,hide)
    bulb(j,a,.122,.192,.156 if i<2 else .186,hide,12)
    limb(j+1,m,b,.062,hide)
    bulb(j+1,m,.074,.084,.078,hide)
    sweep(j+2,[b+v(0,y,z) for y,z in [(-.106,.037),(-.102,.033),(-.074,.03),(-.024,.014),(.042,0)]],
            [0,.073,.074,.054,0],[dark,dark,'554338',dark,hide],11,1.249)
    if not hunt:
        plate(j+1,m+v(s*.03,.011,.042),v(s*.36,.03,.877),m-b,.081,.097,.03,steel)
        plate(j+1,mix(m,b,.435)+v(s*.016,0,.042),v(s*.287,.043,.721),m-b,.064,.156,.043,steel if chief else leather)
    if i<2:
        for h in range(5):
            q=v(.193*s,.833,-.147-.165*h)
            plate(3,q+Y*.083,v(s*.841,.584,0),-Z,.156,.109,.056,steel if chief or sniper or pair else leather)
            limb(3,q+v(.032*s,.021,0),q+v(.035*s,-.171,0),.024,paint if chief else leather[2])
            stud(3,q+v(.054*s,.031,0))
for i in range(12):
    u=i*pi/6
    p=v(.056*sin(u),.886+.051*cos(u),-1.001)
    d=v(.061*sin(u),-.607+.082*cos(u),-.318+.094*sin(u))
    sweep(27,[p,p+d*.112,p+d*.303-Z*.091,p+d*.639,p+d*.811,p+d],
          [0,.053,.04,.031,.023,0],[dark,hair,hair,hide,hair,dark],8)
# Kuşak, göğüs kayışı ve insan gövdesi
sweep(0,[v(0,y,z) for y,z in [(.838,-.071),(.974,-.061),(1.091,-.022),(1.227,.021),(1.346,.051),(1.417,.057),(1.463,.093),(1.571,.105)]],
      [0,.159,.166,.211,.233,.186,.073,0],[dark,hide,skin,skin,skin,skin,skin,skin],18,.696)
for i,s in enumerate((-1,1)):
    def p(x,y,z):return v(x*s,y,z)
    a,m,b=ik.kol[i]
    bulb(10+3*i,a,.093,.102,.087,skin,12)
    limb(10+3*i,a,m,.089,skin)
    limb(11+3*i,m,b,.071,hide)
    bulb(11+3*i,m,.06,.066,.063,skin,10)
    plate(11+3*i,mix(m,b,.501)+p(.043,.007,.021),p(.81,0,.731),m-b,.069,.143,.061,steel if not archer else leather)
    if i or chief or sniper:
        plate(10+3*i,a+p(.027,.063,.006),p(.413,.873,.133),Z,.147,.141,.124,steel if not hunt else leather)
        if chief or pair:edge(10+3*i,a+p(.048,.109,.021),p(.072,.131,0),.034)
    if sniper or chief:
        plate(0,p(.098,1.302,.174),p(.261,.037,.81),Y,.144,.142,.074,steel)
        for h in range(3):
            plate(0,p(.079,1.181-.077*h,.132-.018*h),Z,Y,.104,.081,.062,steel)
    else:
        bulb(0,p(.102,1.32,.143),.104,.076,.053,skin,12)
        sweep(0,[p(x,y,z) for x,y,z in [(.163,1.391,-.016),(.157,1.431,.124),(.077,1.304,.209),(-.062,1.183,.166),(-.123,.994,.037)]],
              [0,.044,.041,.038,0],leather,8,.348)
    grip=ik.yon if pair or (i==0 and not ranged) else Y
    x=unit(np.cross(grip,Z));y=unit(np.cross(x,grip))
    bulb(12+3*i,b,.047,.062,.045,hide,10)
    for k in range(4):
        q=b+grip*(.039-.026*k)
        sweep(12+3*i,[q+.045*(x*cos(t)+y*sin(t)) for t in (-2.17,-1.336,-.41,.572,1.618,2.631)],
              [0,.014,.015,.014,.012,0],skin if not chief else steel[2],7)
    if not pair and not ranged and i:
        plate(15,b+Z*.11,v(.467,.07,1),Y,.231,.354 if chief else .236,.113,steel if chief else leather)
        stud(15,b+Z*.206,.041)
    if chief:
        for n in range(5):
            q=p(.062+.029*n,1.347,-.068)
            d=p(.154+.016*n,-.62+.042*n,-.67)
            sweep(20,[q,q+d*.19-Z*.071,q+d*.48-Z*.171,q+d*.814,q+d],
                  [0,.054,.064,.062,0],[dark,paint,paint,'6F241D',dark],8,.27)
for n in range(12):
    u=pi*n/11-pi*.5
    r=v(sin(u),0,cos(u))
    q=ik.pelvis+r*.146
    b=16+(1 if abs(r[0])<.34 else 0 if r[0]<0 else 2)
    plate(b,q+r*.072-.076*Y,r,Y,.051,.146,.036,steel if not archer else leather)
    stud(b,q+.112*r-.04*Y)
if not chief:limb(20,v(-.073,1.069,-.159),v(.19,1.501,-.126),.072,leather[2])
# Göz çukuru, elmacık kemiği, miğfer veya kürklü başlık
H=v(0,1.62,.127)
bulb(1,H,.112,.146,.117,skin,16)
bulb(2,H+v(0,-.081,.043),.082,.062,.079,skin,12)
bulb(1,H+v(0,.039,-.047),.126,.134,.121,hair if not chief else steel[2])
bulb(1,H+v(0,-.012,.106),.023,.041,.031,skin,10)
for s in (-1,1):
    def p(x,y,z):return H+v(x*s,y,z)
    bulb(1,p(.047,.01,.103),.032,.017,.014,dark,10)
    bulb(1,p(.048,.008,.113),.016,.007,.008,'FCBA54',8,True)
    edge(1,p(.003,.016,.116),v(.093*s,.035,-.042),.019,c=leather)
    edge(1,p(.097,.003,.011),v(.071*s,.076,-.046),.026,c=leather)
    if chief or sniper:
        plate(1,p(.072,-.049,.081),v(.419*s,-.03,.9),Y,.057,.082,.031,steel)
        if chief:edge(1,p(.067,.067,.026),v(.158*s,.229,-.035),.061,v(.049*s,.02,-.044))
    else:
        for k in range(4):
            edge(2,p(.019*k,-.067,.101-.013*k),v(.008*s,-.116+.016*k,.029),.024,c=[dark,hair,hide,hair,hide])
            edge(1,p(.092,.087,-.023*k),v(.043*s,-.249,-.042),.037,v(.014*s,0,-.028),[dark,hair,hide,hair,hide])
    if hunt:edge(1,p(.069,.083,0),v(.049*s,.162,-.016),.044,c=leather)
if chief or sniper:
    plate(1,H+v(0,.086,.093),Z,Y,.129,.079,.064,steel)
    plate(1,H+v(0,-.047,.144),Z,Y,.036,.106,.021,steel)
if hunt:
    bulb(1,H+v(0,.098,.083),.127,.06,.152,hide)
    bulb(1,H+v(0,.093,.217),.039,.026,.034,dark)
if archer:
    limb(19,L-.101*Y,L+.101*Y,.027,hide)
    for k,e in enumerate(ends):
        sweep(28+k,[L,L+(e-L)*.132,L+(e-L)*.461+Z*.096,L+(e-L)*.817+Z*.076,e],
              [0,.023,.019,.014,0],[dark,hide,rim,hide,rim],10)
        limb(30+k,rest+.001*Y,e,.003,'D9C49A')
elif sniper:
    d=unit(v(.386,.042,.852));x=unit(np.cross(Y,d))
    limb(19,L-d*.61,L+d*.338,.049,hide)
    limb(19,L-d*.353-Y*.082,L-d*.353+Y*.053,.033,steel[2])
    for s in (-1,1):
        q=L+d*.183+x*.311*s
        limb(19,L+d*.261,q,.029,steel[2])
        limb(19,q,L-d*.178,.004,rim)
    edge(19,L+.226*d,d*.182,.03)
else:
    a=ik.el[0]
    d=ik.yon
    z=unit(np.cross(d,Z))
    if hunt:
        limb(19,a-.121*d,a+.134*d,.029,hide)
        limb(19,a+.113*d-z*.106,a+.113*d+z*.106,.017,rim)
        sweep(19,[a+d*t+z*f for t,f in [(.103,0),(.168,0),(.32,.016),(.54,.067),(.799,.201)]],
              [0,.041,.051,.074,0],steel,5,.241,guide=z)
    else:
        limb(19,a-d*(.404 if pair else .871),a+d*.724,.027,hide)
        sweep(19,[a+d*t for t in (.588,.697,.748,.799,1.103)],[0,.037,.065,.054,0],steel,6,.392,guide=z)
        for s in (-1,1):edge(19,a+d*.643,d*.161+z*.087*s,.029)
yaz(name,code,bones,points,colors,joints,indices,pose,doku='metal',malzemeler=[
    dict(name='Kosum',pbrMetallicRoughness=dict(metallicFactor=.134,roughnessFactor=.661)),
    dict(name='Goz',emissiveFactor=[.241,.105,.028],pbrMetallicRoughness=dict(metallicFactor=.11,roughnessFactor=.38))])
