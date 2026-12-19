"""Akrep ailesi. Ortak bacaklarla birlikte 29 eklem. Sekiz bölümlü kuyruk ucu geri çekilip öne iner."""
from math import pi,cos,sin
from savas_agi import v,unit,mix,rot,quat,combine

def kur(code,sweep,bulb,spike,renk,plaka):
    ink,plum,steel,rim,horn=renk
    poison=code=='E087'
    mace=code=='E089'
    light='8fef4b' if poison else 'ff7421'
    X,Y,Z=v(1,0,0),v(0,1,0),v(0,0,1)
    palet=ink,plum,steel,rim,'d9c49d' if not mace and not poison else 'ab9f93' if mace else '857291'
    head=v(0,.36,.34)
    abd=v(0,.388,-.241)
    bulb(0,v(0,.36,0),.261,.178,.429,ink,20)
    # Karından başa doğru daralıp kalınlaşan kitin plakaları.
    for j in range(7):
        z=-.485+.118*j
        r=.168+.116*sin((j+.4)*pi/7)
        b=2 if j<3 else 0
        sweep(b,[v(0,.369,z+d) for d in (-.114,-.088,-.071,-.025,.038,.088,.12)],
              [0,r*.88,r,r*.94,r*.91,r*.75,0],[ink,ink,rim,steel,plum,ink,ink],20,.683)
        plaka(b,v(0,.367+r*.672,z),Y,Z,r*.65,.122,.111,palet)
        for side in (-1,1):
            plaka(b,v(side*r*.642,.367+r*.477,z),v(side*.69,.81,0),Z,r*.514,.119,.098,palet)
            p=v(side*r*.69,.443,z)
            spike(b,p,p+v(side*.123,.119,-.109),.053,v(0,.014,0))
            if poison:
                spike(b,v(.02*side,.477,z),v(.083*side,.74+.088*sin(j),z-.12),.054,v(.018*side,.019,0),light)
            elif j%2:
                bulb(b,v(side*r*.45,.374+r*.591,z-.047),.022,.02,.02,rim,8)
    bulb(1,head,.222,.155,.203,plum,18)
    sweep(1,[head+v(0,y,z) for y,z in [(0,-.15),(.056,-.096),(.081,-.014),(.075,.087),(.059,.184),(.015,.242)]],
          [0,.178,.197,.172,.11,0],[ink,steel,rim,steel,steel,horn],16,.61)
    plaka(1,head+v(0,.145,.093),v(0,.92,.43),-Z,.141,.177,.085,palet)
    for i,side in enumerate((-1,1)):
        def p(x,y,z):return v(x*side,y,z)
        plaka(1,head+p(.114,.094,.083),p(.5,.84,.218),p(-.24,.13,-1),.088,.142,.069,palet)
        if not poison:
            sweep(1,[head+p(*a) for a in [(.117,.066,.005),(.167,.144,-.018),(.231,.205,-.062),
                  (.243,.269,-.147),(.212,.363,-.129)]],
                  [0,.063,.043,.032,0],[ink,horn,plum,steel,rim],9)
        for j in range(3):
            q=head+p(.058+j*.042,.028+j*.008,.192-.033*j)
            bulb(1,q,.034,.035,.028,ink,8)
            bulb(1,q+p(.002,0,.014),.019,.018,.022,light,8,True)
        spike(1,head+p(.114,.076,.029),head+p(.277,.302,-.118),.066,p(.053,.009,0),horn)
        sweep(1,[head+p(*x) for x in [(.072,.014,.104),(.106,-.036,.168),(.105,-.068,.227),(.069,-.091,.278),(.018,-.063,.303)]],
              [0,.053,.039,.02,0],[ink,plum,steel,horn,rim],10)
        # Açılan kıskaç. Felç eden türde zehir bezinden uzanan ince kancalar.
        b=3+i
        if poison:
            for j in range(3):
                sweep(b,[p(.066,.335,.448),p(.097,.328,.521),p(.091+j*.029,.245,.57),p(.116+j*.039,.198,.686),p(.081+j*.064,.265,.713)],
                      [0,.027,.02,.01,0],[ink,steel,light,steel,light],8)
            continue
        sweep(b,[p(*x) for x in [(.136,.373,.187),(.282,.349,.336),(.395,.305,.457),(.456,.36,.612),(.479,.356,.722),(.446,.308,.808)]],
              [0,.079,.068,.147,.16,0],[ink,steel,plum,steel,rim,ink],12,.79)
        plaka(b,p(.46,.456,.653),p(.07,.92,.28),-Z,.171,.186,.066,palet)
        if mace:
            sweep(b,[p(.463,.479,.526),p(.428,.491,.606),p(.464,.496,.619),p(.413,.496,.671),
                  p(.459,.489,.683),p(.426,.474,.759),p(.431,.458,.785)],
                  [0,.008,.009,.008,.009,.007,0],light,6,1.,True)
        for j in range(3):
            q=p(.451,.402,.586+.061*j)
            spike(b,q,q+p(.15,.121,-.055),.057,p(0,.011,0))
        for j in (-1,1):
            pts=[p(.465+.062*j,.356,.691),p(.459+.091*j,.338,.785),p(.432+.1*j,.28,.891),
                 p(.406+.074*j,.233,.954),p(.346+.038*j,.226,1.006)]
            sweep(b,pts,[0,.089,.056,.031,0],[ink,steel,plum,steel,rim],10,.64)
            edge=[q+p(.018*j,.038,.012) for q in pts]
            sweep(b,edge,[0,.074,.051,.024,0],[ink,rim,steel,rim,rim],6,.442)
            for k in range(2):
                a=mix(pts[1],pts[2],.21+.41*k)
                spike(b,a,a+p(-j*.098,-.008,.061),.023,p(0,-.008,0),horn)
        bulb(b,p(.455,.466,.701),.028,.017,.033,light,8,True)
    chain=[v(0,y,z) for y,z in [(.356,-.432),(.392,-.62),(.494,-.772),(.695,-.844),
            (.9,-.795),(1.06,-.676),(1.155,-.469),(1.16,-.271),(1.085,-.095)]]
    for j,(a,c) in enumerate(zip(chain,chain[1:])):
        b=21+j
        r=(.096+.013*cos(j*pi/4)) if j<7 else .148
        sweep(b,[mix(a,c,t) for t in [-.18,0,.102,.17,.4,.84,1.,1.21]],
              [0,.81*r,.78*r,1.05*r,r,.91*r,.74*r,0],
              [ink,ink,light if poison or mace else plum,rim,steel,plum,ink,ink],12)
        if j<7:
            outer=unit(v(0,a[2]-c[2],c[1]-a[1]))
            plaka(b,mix(a,c,.56)+outer*r*.88,outer,c-a,r*.923,.109,.062,palet)
            for side in (-1,1):
                q=mix(a,c,.52)+v(side*.071,0,0)
                spike(b,q,q+v(side*.077,.082,-.067),.033,v(.017*side,0,0))
    a=chain[-1]
    if mace:
        bulb(28,a,.158,.159,.16,plum)
        for j in range(12):
            t=j*pi/6
            d=unit(v(sin(t),cos(t),.42*(-1)**j))
            spike(28,a+d*.123,a+d*.268,.051,v(0,0,.009),steel)
            bulb(28,a+d*.156,.027,.023,.019,light,8,True)
    elif poison:
        bulb(28,a,.124,.139,.188,light,16,True)
        for j in range(6):
            d=v(sin(pi*j/3),cos(pi*j/3),0)
            sweep(28,[a+v(0,0,-.165),a+d*.133+v(0,0,-.072),a+d*.151+v(0,0,.049),a+v(0,0,.202)],
                  [0,.035,.022,0],steel,8)
    if not poison:
        for side in (-1,1):
            plaka(28,a+v(.109*side,.036,.038),v(side,.28,.37),v(0,-.49,.72),.106,.142,.082,palet)
        if not mace:
            sweep(28,[a+v(0,.083,0),a+v(0,-.012,.069),a+v(0,-.096,.149),a+v(0,-.18,.227),a+v(0,-.197,.331)],
                  [0,.104,.071,.038,0],[ink,steel,horn,plum,rim],8,1.18)
    sweep(28,[a+v(0,.035,0),a+v(0,-.023,.089),a+v(0,-.113,.177),a+v(0,-.169,.226),a+v(0,-.214,.321)],
          [0,.072,.049,.026,0],[ink,horn,light,light,light],10,1,True)
    return head,abd,chain

def kuyruk(chain,out,t,die,wind,jump,cast,heavy):
    u,q=out[2]
    for i,a in enumerate(chain[:-1]):
        yeni=combine(q,quat(v(1,0,0),.015*sin(2*pi*t-i*.41)-wind*.051+.119*jump*(1 if heavy else .48)+.047*cast-.073*die))
        yeni=combine(yeni,quat(v(0,0,1),.015*cos(2*pi*t-i*.23)+.20*die))
        u=u+rot(q,a)-rot(yeni,a)
        q=yeni
        out.append((u,q))
