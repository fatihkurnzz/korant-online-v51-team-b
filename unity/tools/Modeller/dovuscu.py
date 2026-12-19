"""Kılıç, balta ve asa için kararlı iki kemikli çözüm. +Z ileri, +Y yukarı."""
import numpy as np
from math import sin,cos,pi,sqrt
from savas_agi import v,unit,turn,rot,quat,combine,mix,bell,smooth
X,Y,Z=np.eye(3)
I=v(0,0,0,1)

def dirsek(a,b,r,s,pole):
    D=b-a
    z=unit(D)
    n=unit(pole-z*np.dot(z,pole))
    dist=np.linalg.norm(D)
    assert abs(r-s)+1e-4<dist<r+s-1e-4,('uzanım',dist,r+s)
    offset=(r*r-s*s+dist*dist)/(2*dist)
    return a+z*offset+n*sqrt(max(0.,r*r-offset*offset))

def cevir(a,b,c,d):
    q=turn(b-a,d-c)
    return c-rot(q,a),q

def don(p,q,d):
    return p+d-rot(q,p),q

def uygula(pose,p):
    return pose[0]+rot(pose[1],p)

class Dovuscu:
    bones=['Spine','Head','Jaw','Hips','RightUpLeg','RightLeg','RightFoot','LeftUpLeg','LeftLeg','LeftFoot',
           'RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand','EtekSag','EtekOn','EtekSol','Silah','Sirt']
    pelvis=v(0,.905,-.063)
    neck=v(0,1.49,.097)
    jaw=v(0,1.566,.128)
    def __init__(self,uzun=False,asa=False,cokus=.665,egim=1.31):
        self.cokus=cokus
        self.egim=egim
        self.uzun=uzun
        self.asa=asa
        self.el=[v(-.208,1.044,.369) if uzun else v(-.421,1.041,.393),v(.372,1.09,.366)]
        self.yon=unit(v(.773,.479,.42) if uzun else v(-.104,.976,.134) if asa else v(-.272,.862,.429))
        if uzun:self.el[1]=self.el[0]+self.yon*.344
        self.kol=[];self.bacak=[]
        for i,s in enumerate([-1,1]):
            omuz=v(.231*s,1.356,.046)
            kalca=v(.123*s,.893,-.063)
            ayak=v(.24*s,.115,.037*s)
            diz=dirsek(kalca,ayak,.453,.424,v(.271*s,0,1))
            eklem=dirsek(omuz,self.el[i],.349,.347,v(s*.67,-1,-.41))
            self.kol.append((omuz,eklem,self.el[i]))
            self.bacak.append((kalca,diz,ayak))

    def pose(self,name,t):
        dead=smooth((t if name=='Olum' else 1-t)/.94) if name in ('Olum','Dirilme') else 0.
        run=name=='Giris'
        alt=name=='Saldiri2'
        at=.55 if alt else .45
        wind=bell(t,at-.227,.205) if name.startswith('Saldiri') else 0.
        impact=bell(t,at,.236) if name.startswith('Saldiri') else 0.
        after=bell(t,at+.176,.207) if name.startswith('Saldiri') else 0.
        cast=bell(t,.512,.461) if name in ('Buyu','Zafer') else 0.
        hurt=bell(t,.31,.301) if name=='Vurulma' else 0.
        ready=bell(t,.518,.471) if name=='Hazirlik' else 0.
        phase=2*pi*t
        breath=sin(phase)*(1-dead)
        jog=breath*run
        off=v(.053*jog+.042*wind,.011*breath-.061*abs(jog)-.082*wind-.082*impact-self.cokus*dead,
              .123*impact-.043*wind-.06*hurt+.057*ready)
        spin=.32*wind-.183*impact-.128*after+.032*breath+.115*jog
        rx=.035*breath+.257*impact-.192*cast-.146*hurt+self.egim*dead
        q=combine(quat(Y,spin),quat(X,rx))
        body=don(self.pelvis,q,off)
        out=[None]*21
        out[0]=body
        def joint(b,parent,p,r):
            a,u=out[parent]
            h=combine(u,r)
            out[b]=a+rot(u,p)-rot(h,p),h
        joint(1,0,self.neck,combine(quat(X,-.14*impact-.18*cast+.092*hurt),quat(Y,-spin*.69)))
        joint(2,1,self.jaw,quat(X,.038+.033*breath+.29*wind+.34*cast+.163*impact+.17*dead))
        hips=quat(Y,spin*.51)
        out[3]=don(self.pelvis,hips,off)
        for i,s in enumerate([-1,1]):
            l=4+i*3
            a,b,c=self.bacak[i]
            ankle=c+v(0,.117*max(0,s*jog)+.062*dead,.164*s*cos(phase)*run-.374*dead)
            hip=uygula(out[3],a)
            knee=dirsek(hip,ankle,.453,.424,v(s*(.271+.96*dead),.832*dead,1.))
            out[l]=cevir(a,b,hip,knee)
            out[l+1]=cevir(b,c,knee,ankle)
            out[l+2]=don(c,quat(X,.28*max(0,s*jog)-.417*dead),ankle-c)
        # Önden ve üstten farklı yükleme. İki el aynı rijit sapın noktalarını izler.
        anchor=self.el[0]
        lift=v(-.16,1.459,.333) if self.uzun else v(-.434,1.552,.262)
        hit=v(-.121,1.137,.557) if self.uzun else v(-.102,1.129,.591)
        if alt:hit+=v(-.03,.127,-.018)
        carry=anchor+v(-.044*ready,.031*breath+.154*run,.03*ready+.069*jog)
        h=mix(mix(mix(mix(carry,lift,wind),hit,impact),v(-.084,.974,.417),after),
              v(-.135,1.427,.335) if self.uzun else v(-.333,1.627,.332),cast)
        axis=unit(mix(self.yon,unit(v(.475,.702,-.31) if self.uzun else v(-.41,.69,-.45)),wind))
        strike=unit(v(.336 if self.uzun else .185,.135 if alt else .048,.941))
        axis=unit(mix(mix(mix(axis,strike,impact),v(.459,-.202,.879),after),v(.21,.948,.143),cast))
        if dead:
            h=mix(h,v(-.539,1.115,.011),dead)
            axis=unit(mix(axis,v(-.813,.51,-.086),dead))
        if self.uzun:
            # İki omuzun erişim kürelerini önce aynı sap koordinatına taşı.
            # Kol uzatmak yerine iki elin de ulaşabildiği kavrama konumunu kullan.
            for i in (1,0):
                merkez=self.kol[i][0]-axis*(.344*i)
                if np.linalg.norm(h-merkez)>.682:
                    h=merkez+unit(h-merkez)*.682
        grip=uygula(body,h)
        rotation=combine(q,turn(self.yon,axis))
        out[19]=grip-rot(rotation,anchor),rotation
        for i,s in enumerate([-1,1]):
            b=10+i*3
            a,e,w=self.kol[i]
            shoulder=uygula(body,a)
            if i==0 or self.uzun:
                point=uygula(out[19],w)
                wr=rotation
            else:
                point=uygula(body,w+v(.086*wind+.167*dead,.198*cast-.194*dead,.055*ready-.119*impact-.139*jog-.427*dead))
                wr=combine(q,quat(Y,.31*wind+.151*breath+.48*impact))
            elbow=dirsek(shoulder,point,.349,.347,v(.67*s,-1.,-.41))
            out[b]=cevir(a,e,shoulder,elbow)
            out[b+1]=cevir(e,w,elbow,point)
            out[b+2]=point-rot(wr,w),wr
            if self.uzun:assert np.linalg.norm(uygula(out[19],w)-uygula(out[b+2],w))<.00001
        for i in range(3):
            joint(16+i,3,self.pelvis,quat(X,.084*sin(phase-.5*i)+.163*wind+.367*jog*(i-1)-1.33*dead))
        joint(20,0,v(0,1.418,-.044),quat(X,.099*sin(phase-.71)+.48*run+.258*impact-.144*wind+.31*dead))
        return out
