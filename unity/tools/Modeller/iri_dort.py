"""Ağır dört ayaklılar. Ön ayak hamlesinde arka çift sabit kalır."""
from math import pi,sin,cos
from dovuscu import dirsek,cevir,don,uygula,X,Y,Z
from savas_agi import v,bell,smooth,combine,quat,unit,mix,atolye,yaz
from kabuk import kabartma
from sicrama import Sicrama

tur={'E050':('Gurzkuyruk','1c191d 372f2c 5c4942 907764 b69c87','ff5816'),
     'E082':('Mastodon','191a21 39343a 535764 8a9db2 b8d8eb','3ebdff'),
     'E118':('Stegodon','211a18 3f3027 6f5643 b2946a e5c78f','ff7325')}

class AgirAdim:
    def __init__(self,fil):
        self.fil=fil
        self.bones=Sicrama.bones+[('Trunk' if fil else 'Club')+str(i) for i in range(5)]
        self.legs=[]
        for i in range(4):
            s=1-2*(i%2)
            a=v(.207*s,.557,.303 if i<2 else -.315)
            b=v(.241*s,.073,.381 if i<2 else -.391)
            r,l=.274,.271
            pole=v(.18*s,0,-1 if i<2 else 1)
            self.legs.append((a,dirsek(a,b,r,l,pole),b,r,l,pole))
        self.line=[v(0,y,z) for y,z in ([(.645,.75),(.52,.809),(.384,.852),(.265,.892),(.193,.977),(.229,1.083)]
                                         if fil else [(.545,-.464),(.506,-.71),(.543,-.898),(.638,-1.027),(.787,-1.087),(.948,-1.069)])]
    def pose(self,name,t):
        second=name.endswith('2')
        point=.55 if second else .45
        strike=name.startswith('Saldiri')
        hit=bell(t,point,.242) if strike else 0
        wind=bell(t,point-.229,.202) if strike else 0
        up=bell(t,.42,.41) if name in ('Zafer','Buyu') else 0
        hurt=bell(t,.3,.28) if name=='Vurulma' else 0
        fall=smooth(((1-t if name=='Dirilme' else t)-.065)/.74) if name in ('Dirilme','Olum') else 0
        breathe=sin(2*pi*t)*(1-fall)
        ready=bell(t,.54,.45) if name=='Hazirlik' else 0
        rush=name=='Giris'
        r=combine(quat(Y,(.19 if second else -.19)*(hit-wind*.8)),quat(X,.109*hit-.095*wind-.091*up+.102*fall))
        shift=v(0,.01*breathe-.072*hit-.035*wind-.112*fall-.039*ready-.029*abs(breathe)*rush,.149*hit-.064*wind-.067*hurt)
        root=don(v(0,.56,0),r,shift)
        out=[root]*len(self.bones)
        def hinge(i,parent,p,q):
            out[i]=don(p,combine(out[parent][1],q),uygula(out[parent],p)-p)
        hinge(8,0,v(0,.633,.269),quat(X,.021*breathe+.088*wind-.155*hit-.1*up))
        hinge(1,8,v(0,.669,.445),combine(quat(Y,.034*breathe+.095*hit),quat(X,.093*wind-.202*hit-.18*up-.09*hurt)))
        hinge(2,1,v(0,.591,.578),quat(X,.033+.026*breathe+.22*hit+.139*up))
        for i in range(2):
            hinge(5+i,1,v((1-2*i)*.137,.743,.522),quat(Y,(1-2*i)*(.082*breathe-.292*hit+.167*wind)))
        hinge(4,0,self.line[0] if not self.fil else v(0,.579,-.469),quat(Y,.126*breathe-.167*hit))
        for i,p in enumerate(self.line[:-1]):
            phase=sin(2*pi*t-.51*i)*(1-fall)
            yaw=(.055*phase+(.12 if second else -.12)*wind) if self.fil else .117*phase-.17*wind+.224*hit
            pitch=(.138*wind-.164*hit-.137*up-.227*fall) if self.fil else .042*phase+.153*hit-.056*wind
            hinge(21+i,20+i if i else 1 if self.fil else 4,p,combine(quat(Y,yaw),quat(X,pitch)))
        for i,(a,m,b,r,l,pole) in enumerate(self.legs):
            front=i<2
            lead=front and (i==int(second))
            phase=sin(2*pi*t+pi*(i in (1,2))) if rush else 0.
            pos=uygula(root,a)
            foot=b+v(.017*pole[0]*fall,.071*max(0,phase)+(.109*wind+.047*hit if lead else 0),
                     .109*phase+(.149*hit if front else 0)+(.142 if front else -.154)*fall)
            knee=dirsek(pos,foot,r,l,pole)
            j=9+i*3
            out[j:j+3]=[cevir(a,m,pos,knee),cevir(m,b,knee,foot),don(b,quat(X,-.171*wind*lead),foot-b)]
        return out

def build(code):
    name,pal,light=tur[code]
    fil=code!='E050'
    ice=code=='E082'
    rig=AgirAdim(fil)
    paint=pal.split()
    ink,low,base,hi,rim=paint
    fur='363239' if ice else '493934'
    points=[];colors=[];joints=[];indices=[[],[]]
    sweep,bulb=atolye(points,colors,joints,indices)
    plate=kabartma(points,colors,joints,indices)
    def spike(j,a,d,r,h=Y*.009):
        sweep(j,[a,a+.16*d,a+.33*d+h,a+.73*d+h,a+d],[0,r,.77*r,.37*r,0],paint,9)
    bulb(0,v(0,.534,0),.334,.296,.596,fur,22)
    bulb(8,v(0,.606,.312),.296,.284,.286,low,18)
    bulb(1,v(0,.68,.543),.246,.235,.253,base,20)
    bulb(2,v(0,.518,.643),.136,.068,.143,low,14)
    # Huni biçiminde kemik alın ve göz yuvaları.
    plate(1,v(0,.786,.752),v(0,.53,.86),Y,.164,.174,.072,paint)
    spike(1,v(0,.831,.769),v(0,.168,.157),.063)
    if not fil:
        bulb(1,v(0,.548,.741),.124,.065,.072,ink)
        for j in range(-3,4):
            a=v(.029*j,.604,.785-.006*abs(j))
            spike(1,a,v(0,-.069,.007),.016)
            spike(2,a-Y*.12,v(0,.069,.012),.014)
    for s in (-1,1):
        def p(x,y,z):return v(s*x,y,z)
        bulb(1,p(.147,.725,.726),.058,.042,.032,ink)
        bulb(1,p(.151,.721,.751),.034,.021,.017,light,10,True)
        plate(1,p(.175,.781,.696),p(.636,.31,.783),p(.882,.466,0),.065,.105,.043,paint)
        plate(1,p(.177,.645,.697),p(.868,-.148,.618),Y,.093,.108,.047,paint)
        if fil:
            bulb(5+(s<0),p(.246,.67,.501),.104,.164,.073,fur)
            plate(5+(s<0),p(.269,.737,.554),p(.485,0,1),Y,.103,.137,.041,paint)
            path=[p(x,y,z) for x,y,z in [(.116,.622,.577),(.13,.536,.674),(.197,.444,.844),(.261,.466,.991),(.294,.532,1.082),(.31,.649,1.105),(.296,.767,1.08)]]
            sweep(1,path,[0,.076,.059,.051,.037,.022,0],[low,'bc9a76','ead5b0',rim,hi,rim,rim],14)
            for j in range(3):
                a=mix(path[2],path[3],j/3)
                bulb(1,a+p(.047,.012,0),.013,.013,.018,light,8,True)
        else:
            spike(5+(s<0),p(.142,.727,.529),p(.264,.219,.137),.065,p(.062,-.043,0))
    # Zırhın radyal diziliminde her sıra arkaya doğru daralır.
    for k in range(6):
        z=.317-.147*k
        f=1-.173*((k-2.25)/2.75)**2
        for a in range(-3,4):
            theta=a*.489
            n=v(sin(theta),cos(theta),0)
            c=v(0,.587,z)+n*f*(.337 if fil else .404)
            plate(0,c,n,Z,.121,.143,.065,paint)
            if (k+a)%2==0 and abs(a)<3:
                h=(.124 if ice else .257 if fil else .14)*(1-.15*abs(a))
                spike(0,c,n*h-Z*.078,.058)
    for i,(a,m,b,*_) in enumerate(rig.legs):
        s=1-2*(i%2)
        j=9+i*3
        for k,(c,d,r) in enumerate([(a,m,.138),(m,b,.103)]):
            sweep(j+k,[mix(c,d,x) for x in (-.41,0,.297,.62,.98,1.316)],[0,r,r*1.065,r*.918,r*.791,0],[ink,fur,base,fur,low,ink],16)
            n=unit(v(.889*s,0,.62))
            plate(j+k,mix(c,d,.457)+n*r*.843,n,c-d,r*1.086,r*1.219,.069,paint)
            spike(j+k,mix(c,d,.467)+n*r,n*.106+Y*.064,.047)
        bulb(j+2,b+v(0,-.008,.035),.116,.064,.125,low,16)
        for h in (-1,0,1):
            bulb(j+2,b+v(.065*h,-.033,.129-.013*abs(h)),.035,.04,.048,hi,12)
    if fil:
        sweep(4,[v(0,y,z) for y,z in [(.61,-.411),(.568,-.533),(.356,-.619),(.178,-.688),(.115,-.713)]],
              [0,.043,.025,.047,0],fur,10)
    for i,(a,b) in enumerate(zip(rig.line,rig.line[1:])):
        r=.096-.009*i if fil else .104-.008*i
        sweep(21+i,[mix(a,b,t) for t in (-.33,.001,.361,.537,.914,1.358)],[0,r,r*.923,r,r*.887,0],
              [ink,low,base,hi,low,ink],14)
        n=unit(v(0,-(b-a)[2],(b-a)[1]))*(-1 if fil else 1)
        plate(21+i,mix(a,b,.482)+n*r*.741,n,a-b,r,.096,.043,paint)
    if not fil:
        c=rig.line[-1]
        bulb(25,c,.137,.151,.137,base)
        for n in [X,-X,Y,Z,-Z,unit(X+Y),unit(Y-X)]:
            spike(25,c+n*.091,n*.161,.044)
    yaz(name,code,rig.bones,points,colors,joints,indices,rig.pose,doku='metal',malzemeler=[
        dict(name='Dovme',pbrMetallicRoughness=dict(metallicFactor=.38,roughnessFactor=.561)),
        dict(name='Isik',pbrMetallicRoughness=dict(metallicFactor=.03,roughnessFactor=.39),emissiveFactor=[.185,.451,.754] if ice else [.74,.124,.011])])

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kod',choices=tur)
    build(parser.parse_args().kod)
