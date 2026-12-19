"""İri yaratıklar için asimetrik adım, omuz dönüşü ve iki ayrı yumruk yayı."""
from math import sin,cos,pi
import numpy as np
from savas_agi import v,unit,quat,combine,bell,smooth,rot
from dovuscu import dirsek,cevir,don,uygula
X,Y,Z=np.eye(3)

class Yumruk:
    bones=['Spine','Head','Jaw','Hips','ArmR','ForearmR','FistR','ArmL','ForearmL','FistL',
           'ThighR','ShinR','FootR','ThighL','ShinL','FootL','ShoulderR','ShoulderL','Crown','Back','Core']
    def __init__(self):
        self.arm=[];self.leg=[]
        for s in (-1,1):
            shoulder=v(.378*s,1.412,.036)
            fist=v(.631*s,.736,.331)
            elbow=dirsek(shoulder,fist,.376,.423,v(.79*s,-.288,-.95))
            self.arm.append((shoulder,elbow,fist))
            thigh=v(.164*s,.804,-.051)
            ankle=v(.275*s,.139,-.081*s)
            knee=dirsek(thigh,ankle,.382,.39,v(.408*s,0,.86))
            self.leg.append((thigh,knee,ankle))

    def pose(self,name,t):
        phase=sin(t*2*pi)
        at=.45 if name.endswith('1') else .55
        attack=name.startswith('Saldiri')
        side=-1 if name.endswith('1') else 1
        wind=bell(t,.49*at,.393*at) if attack else 0
        hit=bell(t,at,.245) if attack else 0
        step=bell(t,at,.365) if attack else 0
        brace=bell(t,.43,.394) if name=='Hazirlik' else 0
        shout=bell(t,.464,.415) if name in ('Zafer','Buyu') else 0
        recoil=bell(t,.351,.34) if name=='Vurulma' else 0
        walk=bell(t,.49,.485) if name=='Giris' else 0
        down=smooth((t-.06)/.81) if name=='Olum' else smooth((.94-t)/.81) if name=='Dirilme' else 0
        breathe=phase*(1-down)
        pelvis=v(0,.81,0)
        delta=v(-side*.071*step,.012*breathe-.082*wind-.061*hit-.051*brace-.267*down-.058*walk,
                .191*step-.069*wind-.074*recoil+.125*down)
        yaw=side*(.44*wind-.444*hit)+.023*breathe
        pitch=.028*breathe+.105*hit+.071*brace-.118*recoil-.085*shout+.886*down
        root=don(pelvis,combine(quat(Y,yaw),quat(X,pitch)),delta)
        out=[root]*21
        def child(i,j,p,q):
            out[i]=don(p,combine(out[j][1],q),uygula(out[j],p)-p)
        child(3,0,pelvis,combine(quat(X,-pitch*.81),quat(Y,-yaw*.769)))
        child(1,0,v(0,1.455,.194),combine(quat(Y,-yaw*.607),quat(X,-.055*breathe-.181*shout+.089*hit+.137*down)))
        child(2,1,v(0,1.457,.285),quat(X,.042+.027*breathe+.393*shout+.221*hit))
        child(18,1,v(0,1.685,.285),quat(Y,.12*breathe+.18*hit))
        child(19,0,v(0,1.423,-.223),quat(Y,.077*breathe))
        for i,s in enumerate((-1,1)):
            a,m,b=self.leg[i]
            foot=b+v(0,.053*walk*(i+1),(.112 if side==s else .035)*step)
            hip=uygula(out[3],a)
            knee=dirsek(hip,foot,.382,.39,v(.408*s,0,.86))
            j=10+3*i
            out[j:j+3]=[cevir(a,m,hip,knee),cevir(m,b,knee,foot),don(b,quat(Y,.113*s*step),foot-b)]
            a,m,b=self.arm[i]
            shoulder=uygula(root,a)
            child(16+i,0,a,quat(Z,s*(.053*breathe+.261*shout+.209*hit)))
            main=s==side
            if main:
                fist=b+v(s*(.104*wind-.49*hit),.024*breathe+.665*wind+.391*hit,.903*hit-.322*wind)
            else:
                fist=b+v(s*(.049*wind+.037*hit),.026*breathe+.381*wind+.12*hit,-.394*hit+.151*wind)
            fist+=v(.104*s*shout,.982*shout+.177*brace-.527*down,.074*shout+.15*brace+.437*down)
            if name=='Buyu':fist+=v(-s*.362,.093,.342)*shout
            fist+=v(.058*s,.051,-.222)*recoil
            d=fist-shoulder
            if np.linalg.norm(d)>.791:fist=shoulder+unit(d)*.791
            elbow=dirsek(shoulder,fist,.376,.423,v(.79*s,-.288,-.95))
            j=4+3*i
            out[j]=cevir(a,m,shoulder,elbow)
            out[j+1]=cevir(m,b,elbow,fist)
            out[j+2]=don(b,combine(out[j+1][1],quat(Z,s*(.081*breathe+.453*hit+.163*shout))),fist-b)
        return out
