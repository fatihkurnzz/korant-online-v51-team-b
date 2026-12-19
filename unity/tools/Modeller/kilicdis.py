"""E076, E083, E099, E114, E141. Ayrı çene ve köpekdişleri, eklemli kuyruk."""
from math import pi,sin,cos
import argparse
from savas_agi import v,unit,mix,atolye,yaz,combine,quat,bell
from sicrama import Sicrama
from dovuscu import don,uygula,X,Y,Z
from kabuk import kabartma
katalog={'E081':('Mantikor','261a1a 543635 8e5035 b47e4f edbd78','ff4312'),
         'E076':('BuzDis','1D2532 333E4F 59677B 98C3D9 D7E6EF','5BCBFF'),
         'E083':('KocDis','231D1A 523E35 725344 B0825F EBC493','FF3012'),
         'E099':('KilicDis','191821 34323A 575464 837C83 C9C3BB','FFF59A'),
         'E114':('KemikDis','291D16 644A37 A1856B DDC28A EEDCBD','FFAA28'),
         'E141':('YabanDis','231918 3C302D 6C5750 A38767 DBC095','FF5119')}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('kod',choices=katalog)
code=parser.parse_args().kod
name,pal,glow=katalog[code]
ice=code=='E076'
mantis=code=='E081'
ram=code=='E083' or mantis
wild=code=='E141'
bone=code=='E114'
thin=code=='E099'
rig=Sicrama(.185) if mantis else Sicrama()
bones=rig.bones+['Tail2','Tail3','Tail4','Tail5']
tail=[v(0,.55,-.424),v(0,.488,-.617),v(.05,.437,-.731),v(.122,.448,-.849),v(.159,.542,-.914),v(.133,.643,-.99)]
if mantis:
    bones+=['Tail6','Tail7','WingL','WingTipL','WingR','WingTipR']
    tail=[v(0,y,z) for y,z in [(.529,-.456),(.59,-.703),(.792,-.855),(1.078,-.781),
          (1.269,-.563),(1.331,-.236),(1.297,.014),(1.216,.216)]]
def pose(name,t):
    q=rig.pose(name,t)
    hit=bell(t,.55 if name.endswith('2') else .45,.221) if name.startswith('Saldiri') else 0
    for i,p in enumerate([] if mantis else tail[1:-1]):
        parent=q[4] if i==0 else q[-1]
        r=combine(parent[1],quat(Y,.204*sin(2*pi*t-.633*i)+.106*hit))
        q.append(don(p,r,uygula(parent,p)-p))
    if mantis:
        # Halka kemiklerini sırayla taşı. İkinci saldırıda yeleye değmeden ileri saplanır.
        q=q[:21]
        r=combine(q[0][1],quat(Y,.046*sin(2*pi*t)))
        q[4]=don(tail[0],r,uygula(q[0],tail[0])-tail[0])
        for i,p in enumerate(tail[1:-1]):
            parent=q[4] if i==0 else q[-1]
            r=combine(parent[1],combine(quat(Y,.046*sin(2*pi*t-.633*i)),quat(X,(-.16 if i<2 else .096)*hit)))
            q.append(don(p,r,uygula(parent,p)-p))
        for s in (1,-1):
            a=v(.113*s,.657,.183)
            b=v(.412*s,1.184,.017)
            r=combine(q[0][1],combine(quat(Y,s*(.13+.23*hit)),quat(Z,s*(.088*sin(2*pi*t)-.19*hit))))
            q.append(don(a,r,uygula(q[0],a)-a))
            r=combine(r,quat(Y,s*(.161+.172*sin(2*pi*t))))
            q.append(don(b,r,uygula(q[-1],b)-b))
    return q
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
plate=kabartma(points,colors,joints,indices)
shell=pal.split()
ink,low,base,hi,tip=shell
fur='352925' if wild else '39323A' if ram else '3D4352' if ice else '31303A'
ivory='CAEEFD' if ice else 'EAD3B0'
def point(j,a,d,r,curve=v(0,0,0),shade=None):
    sweep(j,[a,a+.19*d,a+.447*d+curve,a+.841*d+.53*curve,a+d],
          [0,r,.752*r,.307*r,0],shade or shell,8)
def stripe(j,a,d,r):
    sweep(j,[a,a+.21*d,a+.653*d,a+d],[0,r,.741*r,0],glow,7,1,True)
def limb(j,a,b,r):
    sweep(j,[mix(a,b,t) for t in [-.341,0,.356,.781,1.,1.199]],[0,r,r*.981,r*.639,r*.561,0],
          [ink,fur,base if ice else fur,fur,low,ink],12)
sweep(0,[v(0,h,z) for h,z in [(.513,-.563),(.531,-.43),(.514,-.308),(.492,-.196),(.521,-.03),(.556,.142),(.551,.239),(.54,.423)]],
      [0,.152,.19,.159,.183,.225,.237,0],[ink,fur,fur,low,fur,fur,base,ink],18,1.019 if thin else 1.144)
bulb(8,v(0,.603,.352),.201,.238,.235,fur,16)
head=v(0,.646,.518)
bulb(1,head,.182,.159,.191,base,18)
bulb(1,head+v(0,-.031,.111),.15,.101,.133,ink)
bulb(2,v(0,.467,.587),.129,.057,.133,base)
bulb(2,v(0,.493,.61),.106,.037,.091,'551E1E')
bulb(1,head+v(0,.011,.214),.045,.032,.042,ink,12)
for s in [-1,1]:
    def p(x,y,z):return v(x*s,y,z)
    plate(1,head+p(.058,.107,.096),p(.271,.612,.842),Y,.088,.116,.056,shell)
    point(5+(s<0),head+p(.109,.044,-.077),p(.091,.092,-.106),.063)
    bulb(1,head+p(.117,.055,.123),.048,.039,.048,ink)
    bulb(1,head+p(.135,.055,.148),.027,.016,.026,glow,10,True)
    point(1,head+p(.047,.057,.197),p(.146,.071,-.144),.036,p(.029,-.008,0))
    bulb(1,head+p(.07,-.004,.171),.074,.052,.081,base)
    # Diş tabanı üst çenede, alt çene inerken kesici uçlar sabit kalır.
    sweep(1,[head+p(x,y,z) for x,y,z in [(.101,.003,.173),(.117,-.016,.194),(.136,-.084,.216),
        (.143,-.151,.218),(.139,-.225,.19),(.12,-.259,.144)]],[0,.038,.033,.022,.012,0],
        [low,hi,ivory,ivory,hi,tip],11)
    for j in range(4):
        point(1,head+p(.011+.021*j,-.033,.209),p(.007,-.052,.013),.012,shade=[low,hi,ivory,ivory,tip])
        point(2,p(.014+.021*j,.468,.697-.011*j),p(.006,.058,.017),.011)
    if ram:
        sweep(1,[head+p(x,y,z) for x,y,z in [(.073,.057,.019),(.164,.138,-.026),(.264,.117,-.052),(.303,.048,.011),(.321,-.053,.059),(.274,-.091,.12),(.231,-.014,.163)]],
              [0,.069,.067,.053,.042,.029,0],[ink,low,hi,base,low,base,tip],12)
    if wild:point(1,head+p(.062,.054,.052),p(.149,.23,-.276),.056,p(.026,-.036,-.019))
    for n in range(6):
        point(8,p(.113,.746-.043*n,.382),p(.102,-.021-.009*n,-.139),.051)
    for k in range(4):
        z=.074-.083*k
        sweep(0,[p(.032,.689,z),p(.161,.647,z-.022),p(.212-.017*k,.541,z-.029),p(.156-.011*k,.378,z+.027)],
              [0,.029,.026,0],shell[:4],9)
        if ice:stripe(0,p(.196,.565,z),p(.012,-.087,-.036),.009)
    if not thin:
        plate(7,p(.162,.629,.261),p(.513,.797,.134),Z,.126,.187,.079,shell)
        point(7,p(.143,.67,.231),p(.122,.177,-.108),.049)
for k in range(7):
    point(0,v(0,.701-.013*k,.364-.092*k),v(0,.241-.02*k,-.149),.077-.004*k)
for i,(a,m,b,*_) in enumerate(rig.legs):
    j=9+3*i
    s=1 if i%2==0 else -1
    limb(j,a,m,(.091 if i<2 else .126)*(.83 if thin else 1.))
    limb(j+1,m,b,.073)
    bulb(j+2,b+v(0,-.022,.037),.088,.05,.104,fur,12)
    if not thin:plate(j+1,mix(m,b,.461)+v(.039*s,.022,.018),v(.733*s,.129,.363),m-b,.072,.129,.054,shell)
    if ice:stripe(j+1,m+v(s*.067,.035,.009),b-m,.014)
    for h in range(4):
        q=b+v(.043*(h-1.5),-.038,.119-.012*abs(h-1.5))
        bulb(j+2,q,.026,.034,.059,fur,10)
        point(j+2,q+Z*.021,v(.006*(h-1.5),-.034,.078),.02,Y*.012,[ink,low,hi,tip,tip])
for i,(a,b) in enumerate(zip(tail,tail[1:])):
    idx=4 if i==0 else 20+i
    if mantis:
        limb(idx,a,b,.086-.005*i)
        n=unit(v(0,-(b-a)[2],(b-a)[1]))
        plate(idx,mix(a,b,.51)+n*.048,n,b-a,.089,.159,.064,shell)
        point(idx,mix(a,b,.5)+n*.045,n*.125,.041)
        for s in (-1,1):stripe(idx,a+X*(.069-.004*i)*s,(b-a)*.811,.014)
    else:limb(idx,a,b,.041-.004*i)
    if ram or wild:point(idx,a,v(.039,.081,-.037),.021)
if mantis:
    c=tail[-1]
    bulb(26,c,.093,.091,.136,low)
    sweep(26,[c+v(0,y,z) for y,z in [(.052,-.036),(.013,.086),(-.084,.184),(-.199,.329),(-.259,.422)]],
          [0,.076,.063,.031,0],[ink,base,glow,'da281a',tip],10,.83,True)
    for j,s in enumerate((1,-1)):
        def p(x,y,z):return v(s*x,y,z)
        for i in range(9):
            a=p(.129,.573+i*.031,.359+.034*sin(i))
            point(8,a,p(.165,-.191+.036*i,-.05),.054)
        a=p(.113,.657,.183)
        b=p(.412,1.184,.017)
        w=27+2*j
        sweep(w,[a,mix(a,b,.182),p(.316,.831,.052),mix(a,b,.783),b,b+Y*.064],
              [0,.071,.057,.046,.041,0],[low,base,low,base,hi,low],12)
        point(w+1,b,p(-.128,.118,0),.036,Y*.044)
        ends=[p(.316,.839,-.023),p(.511,.617,-.179),p(.744,.566,-.247),p(.96,.624,-.24),p(1.049,.922,-.223)]
        for i,end in enumerate(ends):
            point(w+1,b,(end-b)*1.131,.031,Y*.027)
            if not i:continue
            # Direkler arasındaki kavisli kapalı zar.
            for h in range(13):
                t=h/12
                e=mix(ends[i-1],end,t)+Y*.067*sin(pi*t)
                line=[mix(b,e,x)+Y*.027*sin(pi*x)-Z*.017*sin(pi*x)*sin(pi*t) for x in (0,.09,.38,.77,.976,1.)]
                sweep(w+1,line,[0,.009,.016,.02,.018,0],[ink,low,base,'a76451',low,ink],6,.3,guide=unit(ends[i-1]-end))
yaz(name,code,bones,points,colors,joints,indices,pose,doku='kircil',malzemeler=[
    dict(name='Yele',pbrMetallicRoughness=dict(metallicFactor=.087,roughnessFactor=.678)),
    dict(name='Ruh',emissiveFactor=[.071,.353,.562] if ice else [.489,.084,.014],pbrMetallicRoughness=dict(metallicFactor=.093,roughnessFactor=.38))])
