"""Zıplayan dört ayaklı. Sabit uzunlukta üst ve alt bacak, önden iniş."""
from math import sin,pi
import numpy as np
from dovuscu import dirsek,cevir,uygula,don
from savas_agi import v,quat,rot,combine,bell,smooth

X,Y,Z=np.eye(3)
class Sicrama:
    bones=['Spine','Head','Jaw','Hips','Tail','EarL','EarR','Chest','Neck']+[
        end+part for end in ('FrontL','FrontR','RearL','RearR') for part in ('Upper','Lower','Paw')]
    def __init__(self,cokus=.284):
        self.cokus=cokus
        self.legs=[]
        for i in range(4):
            s=1 if i%2==0 else -1
            front=i<2
            a=v(.122*s,.493,.29) if front else v(.138*s,.52,-.299)
            b=v(.161*s,.073,.447) if front else v(.167*s,.073,-.395)
            r,l=(.228,.274) if front else (.289,.25)
            pole=v(.15*s,0,-1 if front else 1)
            self.legs.append((a,dirsek(a,b,r,l,pole),b,r,l,pole))
    def pose(self,name,t):
        step=sin(2*pi*t)
        crouch=jump=fall=reach=turn=pain=rise=0.
        if name.startswith('Saldiri') or name=='Giris':
            at=.45 if name.endswith('1') else .55
            jump=bell(t,at-.04,.23)
            reach=bell(t,at,.293)
            crouch=bell(t,at-.274,.162)+.71*bell(t,at+.207,.139)
            turn=(1 if name.endswith('2') else -1)*.11*reach
            if name=='Giris':jump*=.6;reach*=.5
        elif name in ('Olum','Dirilme'):
            fall=smooth(((1-t if name=='Dirilme' else t)-.07)/.7)
        elif name=='Vurulma':pain=bell(t,.32,.31)
        elif name=='Hazirlik':crouch=.65*bell(t,.46,.45)
        elif name in ('Buyu','Zafer'):rise=bell(t,.47,.415)
        alive=1-fall
        lift=.145*jump
        shift=v(0,lift-.083*crouch-self.cokus*fall+.009*step*alive,.309*reach-.052*pain-.044*crouch)
        r=combine(quat(Y,turn),quat(X,.085*reach+.09*crouch-.09*rise+.1*fall-.05*pain))
        body=don(v(0,.51,0),r,shift)
        out=[body]*21
        def sub(i,parent,p,q):
            u=combine(out[parent][1],q)
            out[i]=uygula(out[parent],p)-rot(u,p),u
        sub(8,0,v(0,.56,.265),quat(X,.048*step*alive-.16*rise+.127*fall))
        sub(1,8,v(0,.639,.417),combine(quat(Y,-turn+.059*step*alive),quat(X,-.174*jump+.16*reach-.211*pain+.24*fall)))
        sub(2,1,v(0,.606,.542),quat(X,.055+.025*step*alive+.47*bell(t,.31,.19)*reach+.245*rise+.13*fall))
        sub(4,3,v(0,.529,-.456),combine(quat(Y,.29*step*alive),quat(X,.32*jump-.19*fall)))
        for j,s in enumerate([1,-1]):
            sub(5+j,1,v(.074*s,.756,.453),combine(quat(Z,s*(.127*step*alive+.31*fall)),quat(X,-.57*reach-.24*crouch+.07*step*alive)))
        for i,(a,m,b,r,l,pole) in enumerate(self.legs):
            front=i<2
            origin=uygula(body,a)
            advance=.102*reach if front else -.054*reach
            foot=b+v(0,lift+(.079 if front else .026)*reach,.309*reach+advance)
            foot[0]+=pole[0]*.49*fall
            foot[2]+=(.165 if front else -.184)*fall
            foot[1]+=.042*rise if front else 0
            knee=dirsek(origin,foot,r,l,pole)
            q=quat(X,-.21*reach if front else .21*reach)
            z=9+3*i
            out[z:z+3]=[cevir(a,m,origin,knee),cevir(m,b,knee,foot),don(b,q,foot-b)]
        return out
