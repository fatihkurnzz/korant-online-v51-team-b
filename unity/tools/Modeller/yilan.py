"""Lamia ve Yılan Kraliçe. Yerde kalan sarmal, iki boğumlu bel, asa veya iki pala."""
from math import pi,sin,cos
import numpy as np
from savas_agi import v,unit,rot,combine,quat,mix,atolye,yaz,rgb
from dovuscu import Dovuscu,X,Y,Z,dirsek,cevir,uygula,don,I
from kabuk import kabartma

tur={'E067':'Lamia','E115':'YilanKralice'}
bones=['Spine','Head','Jaw','Hips','RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand',
       'Silah','Sirt','Halka','BelAlt','BelUst','Kuyruk','KuyrukUcu']
base=v(0,.235,.409)
waist=Dovuscu.pelvis
pivot=dirsek(base,waist,.463,.471,v(-.39,0,1))
coil=[base]+[v(x,y,z) for x,y,z in [(.321,.223,.371),(.643,.206,.246),(.771,.186,-.035),(.687,.166,-.371),
      (.394,.162,-.557),(.038,.156,-.589),(-.347,.147,-.523),(-.571,.135,-.363),(-.783,.124,-.207)]]
tip1=coil[-1];tip2=tip1+v(-.161,.285,.228)

def build(code):
    queen=code=='E115'
    ik=Dovuscu(False,not queen,cokus=.258,egim=1.049)
    def pose(name,t):
        out=ik.pose(name,t)
        top=uygula(out[3],waist)
        bend=dirsek(base,top,.463,.471,v(-.39,0,1))
        u=cevir(base,pivot,base,bend)
        r=cevir(pivot,waist,bend,top)
        phase=t*pi*2
        a=don(tip1,quat(Y,.171*sin(phase)),v(0,0,0))
        q=combine(a[1],quat(Z,.273*sin(phase-.47)))
        return [*out[:4],*out[10:16],*out[19:21],(v(0,0,0),I),u,r,a,(uygula(a,tip2)-rot(q,tip2),q)]
    ink,low,mid,hi,edge=('14171b','1c302a','325340','70824d','b5ae63') if queen else ('100f18','282432','433b45','706372','a09591')
    metal=['171314','423528','685235','b69248','efcf78'] if queen else ['10101a','272533','3e3c46','726b6a','b8a79b']
    gold=metal[4]
    skin='c9c19b' if queen else 'cebabe'
    eye='ffd657' if queen else 'ff424f'
    points=[];colors=[];joints=[];indices=[[],[]]
    sweep,bulb=atolye(points,colors,joints,indices)
    plate=kabartma(points,colors,joints,indices)
    def spike(b,a,d,r,n,col=metal):
        sweep(b,[a+d*f+n*g for f,g in [(0,0),(.164,.376),(.453,1),(.789,.456),(1,0)]],
              [0,r,.673*r,.39*r,0],col,9)
    def rod(b,a,c,r,col):
        sweep(b,[mix(a,c,t) for t in (-.046,.018,.13,.72,.966,1.06)],
              [0,r,r*.856,r*.873,r,0],col,10)
    def scale(b,c,d,n,r):
        sweep(b,[c+d*r*t+n*f*r for t,f in [(-.57,0),(-.25,.031),(-.04,.141),(.204,.128),(.554,.183)]],
              [0,.248*r,.322*r,.24*r,0],[low,mid,hi,mid,edge],6,.271,guide=np.cross(d,n))
    # Sabit sarmalın karın tarafı hafif basıktır. Yere bakan yüzde diken yoktur.
    def yay(a,b,u,w,t):
        return (1-t)**2*(1+2*t)*a+t*t*(3-2*t)*b+t*(1-t)*((1-t)*u-t*w)
    # Aynı eğri, hem gövde halkasını hem pulların konumunu belirler.
    def konum(j,t):
        a,b=coil[j],coil[j+1]
        u=(b-coil[j-1])*.5 if j else b-a
        w=(coil[j+2]-a)*.5 if j+2<len(coil) else b-a
        return yay(a,b,u,w,t)
    iz=[konum(j,k/5) for j in range(len(coil)-1) for k in range(5)]+[tip1]
    sweep(12,[base-X*.16]+iz+[tip1-X*.128],[0]+[p[1]*.984 for p in iz]+[0],
          [low]+[mid if i%5 else low for i in range(len(iz))]+[low],24,1,guide=Y)
    for j,(a,b) in enumerate(zip(coil,coil[1:])):
        for k in range(3):
            t=(k+.426)/3
            c=konum(j,t)
            d=unit(konum(j,t+.01)-konum(j,t-.01))
            for h in range(-2,3):
                angle=h*.646
                n=unit(Y*cos(angle)+np.cross(d,Y)*sin(angle))
                scale(12,c+n*c[1]*.917,d,n,c[1])
            if queen and not k:spike(12,c+Y*c[1]*.631,-d*.142+Y*.231,.057,-d*.017)
    for k,a,b,r in [(13,base,pivot,.211),(14,pivot,waist,.186)]:
        d=unit(b-a)
        sweep(k,[mix(a,b,t) for t in (-.346,-.033,.165,.531,.897,1.057,1.326)],
              [0,r*.94,r,r*.949,r*.914,r*.719,0],[low,mid,hi,mid,low,mid,ink],16)
        for j in range(4):
            c=mix(a,b,j/4+.153)
            n=unit(Z-d*d[2])
            plate(k,c+n*r*.87,n,d,r*.638,.097,.041,metal)
            for s in (1,-1):
                for h in (1,2):
                    axis=unit(n*cos(h*.73)+np.cross(n,d)*s*sin(h*.73))
                    scale(k,c+axis*r*.87,d,axis,r)
    alt=[yay(tip1,tip2,v(-.372,-.003,.183),v(.204,.254,-.019),i/12) for i in range(13)]
    sweep(15,[tip1+X*.117]+alt+[tip2+Y*.066],[0]+[.122-.0036*i for i in range(13)]+[0],[low]+[mid]*13+[hi],16)
    ust=[yay(tip2,tip2+v(.121,.365,-.128),v(.238,.29,-.015),v(-.332,.061,-.149),i/13) for i in range(14)]
    sweep(16,[tip2-v(.079,.107,0)]+ust,[0]+[.081*(1-(i/13)**1.49) for i in range(14)],[low]+[mid]*10+[hi]*3+[edge],14)
    for k,iz in ((15,alt),(16,ust)):
        for j in (1,4,7,10):
            d=unit(iz[j+1]-iz[j-1])
            n=unit(np.cross(X,d))
            r=.116-.0033*j if k==15 else .081*(1-(j/13)**1.49)
            for m in (-1,1):scale(k,iz[j]+m*n*r*.902,d,n*m,r)
    # 3B alın, burun sırtı, elmacık kemikleri ve hareketli çene.
    h=v(0,1.606,.119)
    rod(0,v(0,1.33,.052),h,.077,low)
    sweep(1,[h+v(0,y,z) for y,z in [(-.126,.061),(-.081,.047),(-.036,.027),(.012,.009),(.063,-.003),(.109,-.009),(.147,-.013)]],
          [0,.067,.096,.107,.114,.081,0],[low,skin,skin,skin,skin,skin,low],20,1.081)
    bulb(2,h+v(0,-.094,.069),.049,.034,.046,skin,12)
    sweep(1,[h+v(0,y,z) for y,z in [(-.063,.127),(-.041,.143),(-.023,.141),(.009,.131),(.056,.114)]],
          [0,.021,.014,.011,0],[low,skin,skin,skin,low],8)
    rod(2,h+v(-.033,-.076,.111),h+v(.033,-.076,.111),.008,'482028')
    for s in (-1,1):
        def p(x,y,z):return v(s*x,y,z)
        bulb(1,h+p(.044,.008,.108),.034,.018,.014,ink,12)
        sweep(1,[h+p(x,y,z) for x,y,z in [(.014,.004,.126),(.033,.002,.126),(.051,.008,.123),(.076,.017,.104)]],
                  [0,.006,.007,0],eye,8,1,True)
        bulb(1,h+p(.043,.009,.125),.004,.008,.003,ink,7)
        spike(1,h+p(.006,.013,.123),p(.087,.043,-.057),.014,Y*.006)
        spike(1,h+p(.021,-.072,.117),p(.005,-.037,.005),.007,Z*.005,[low,skin,skin,'eeeece',skin])
        plate(1,h+p(.101,.011,-.009),p(1,.012,.244),Y,.096,.154,.044,metal)
        for j in range(4):
            c=h+p(.087,.069,-.033*j)
            spike(1,c,p(.068+.023*j,-.442,-.241),.067,p(.034,.017,-.059),[ink,low,mid,low,ink])
    rod(1,h+Y*.063,h+Y*.102,.136,[ink,gold,mid,metal[3],gold,ink])
    for j in range(-4,5):
        n=v(sin(j*pi*2/9),0,cos(j*pi*2/9))
        c=h+n*.107+Y*.073
        spike(1,c,Y*(.276 if not j else .19-.067*(j%2))+.082*n,.043,-n*.036)
    plate(1,h+v(0,.088,.098),Z,Y,.049,.076,.028,metal)
    bulb(1,h+v(0,.107,.134),.014,.023,.012,eye,9,True)
    sweep(0,[v(0,y,z) for y,z in [(.773,-.061),(.911,-.058),(1.064,-.019),(1.204,.031),(1.332,.05),(1.417,.061),(1.466,.081)]],
          [0,.189,.137,.158,.206,.16,0],[ink,mid,low,mid,metal[2],metal[1],ink],18,.837)
    for j in range(4):
        plate(0,v(0,1.264-j*.084,.163-j*.026),Z,Y,.167-.009*j,.113,.049,metal)
    plate(3,waist+Z*.162,Z,Y,.125,.148,.051,metal)
    for i,s in enumerate((-1,1)):
        def p(x,y,z):return v(s*x,y,z)
        b=4+i*3
        a,e,w=ik.kol[i]
        plate(0,p(.089,1.316,.189),p(.264,.08,1),Y,.122,.107,.079,metal)
        plate(3,waist+p(.149,-.016,.054),p(1,-.042,.36),Y,.148,.141,.051,metal)
        rod(b,a,e,.077,[ink,low,mid,hi,low,ink])
        rod(b+1,e,w,.062,[ink,metal[1],metal[3],metal[2],gold,ink])
        plate(b,a+p(.031,.026,0),p(.343,1,.193),p(-1,.41,0),.157,.14,.099,metal)
        plate(b,mix(a,e,.21)+p(.054,.017,.024),p(1,.23,.28),a-e,.103,.104,.047,metal)
        for j in range(3):
            spike(b,a+p(.074,.083,(j-1)*.083),p(.104,.202-.056*j,-.044),.034,p(.015,.006,-.005))
        plate(b+1,mix(e,w,.531)+p(.043,.016,.047),p(.76,.19,.63),e-w,.076,.127,.063,metal)
        r=b+2
        axis=ik.yon if i==0 else Y
        side=unit(np.cross(axis,X))
        normal=unit(np.cross(side,axis))
        bulb(r,w,.046,.054,.039,skin,10)
        if queen or i==0:
            for j in range(4):
                c=w+axis*(.036-.024*j)
                sweep(r,[c+normal*(.041*cos(t))+side*(.042*sin(t)) for t in (-1.78,-.936,-.21,.766,1.661,2.561)],
                      [0,.014,.013,.012,.011,0],skin,7)
            rod(r,w+normal*.033+axis*.036,w-normal*.021-side*.042,.014,skin)
        else:
            for j in range(5):
                spike(r,w+p(.015*(j-2),0,.019),p(.024*(j-2),-.098,.067),.013,Y*.047,[low,skin,skin,skin,low])
            continue
        k=10 if i==0 else r
        def weapon(u,x=0):return w+u*axis+normal*x*s
        if queen:
            rod(k,weapon(-.116),weapon(.109),.026,metal[1])
            rod(k,weapon(.11,-.136),weapon(.11,.136),.026,metal[3])
            sweep(k,[weapon(t,.037*t+.216*t**3) for t in (.072,.131,.203,.309,.426,.553,.644,.713,.785,.85,.887)],
                  [0,.06,.061,.052,.048,.052,.057,.051,.034,.019,0],
                  [ink,metal[3],metal[1],metal[2],'959395','b5b3ac','adaaa3','cdc5ac','d8d0c1','efe3cb',gold],6,.207,guide=normal)
        else:
            rod(k,weapon(-.746),weapon(.672),.028,[ink,metal[3],low,low,gold,ink])
            for sign in (-1,1):
                spike(k,weapon(.546),axis*.413+normal*.103*sign,.041,normal*.071*sign)
            sweep(k,[weapon(t) for t in (.617,.718,.787,.831,.96)],[0,.043,.079,.056,0],
                  [low,eye,'ffb2ab',eye,low],6,1,True)
    for j in range(-3,4):
        c=v(.047*j,1.39,-.071)
        spike(11,c,v(.041*j,-.678+.046*(j%2),-.303),.066,-Z*.071,[ink,low,mid,low,ink])
    yaz(tur[code],code,bones,points,colors,joints,indices,pose,doku='metal',malzemeler=[
        dict(name='Pul',pbrMetallicRoughness=dict(metallicFactor=.232,roughnessFactor=.508)),
        dict(name='Tas',emissiveFactor=(rgb(eye)*.56).tolist(),pbrMetallicRoughness=dict(metallicFactor=.063,roughnessFactor=.473))])

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('id',choices=tur)
    build(parser.parse_args().id)
