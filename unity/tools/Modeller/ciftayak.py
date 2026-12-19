"""İki ayaklı hasımlarda gövde, kol darbesi ve sabit uzunluklu bacaklar."""
from math import sin,cos,pi,sqrt
import numpy as np
from savas_agi import v,unit,turn,rot,combine,quat,bell,smooth
X,Y,Z=np.eye(3)

def hareket(name,t,red,sting=False,tail=None,spine=None,fare=False,diz=False):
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
    shift=v(.038*breath if run else 0,.016*breath-.057*abs(breath)*run-.078*charge-.077*blow-(.291 if diz and sting else .373 if diz else .493)*die,
            .17*blow-.052*charge-.078*hurt+.052*ready)
    body=combine(quat(Y,(1 if second else -1)*(.465*blow-.35*charge)),quat(X,.02*breath+.28*blow-.165*cast-.17*hurt+(1.12 if diz else 1.21)*die))
    root=(mid+shift-rot(body,mid),body)
    out=[root]+[None]*20
    def hinge(i,parent,center,q):
        u,r=out[parent]
        a=combine(r,q)
        out[i]=u+rot(r,center)-rot(a,center),a
    if fare:
        hinge(1,0,v(0,1.383,.181),combine(quat(Y,.117*breath+.21*charge),quat(X,-.22*cast-.06*blow+.038*breath)))
        hinge(2,1,v(0,1.321,.283),quat(X,.067+.39*charge+.31*cast+.14*hurt+.051*breath))
        # İnce kuyruk kökten başlayıp sola kıvrılır. Uç darbenin tersine salınır.
        for i,b in enumerate(tail):
            a=.105*sin(2*pi*t-i*.61)*(1-die)+(.12 if second else -.12)*blow
            hinge(b,tail[i-1] if i else 0,spine[i],combine(quat(Y,a),quat(X,.026*breath+.048*cast-.092*die)))
    else:
        hinge(1,0,v(0,1.417,.209),quat(X,-.22*cast-.142*blow+.034*breath))
        hinge(2,1,v(0,1.337,.31),quat(X,.039+.36*blow+.29*cast+.044*breath))
    if sting:
        # İkinci darbede iğneler başın üstünden öne geçtikten sonra aşağı kıvrılır.
        for i,b in enumerate(tail):
            a=(.37,.21,.12,.04,.017,.24)[i]*blow*second-.081*charge
            a+=.033*sin(2*pi*t-i*.44)-.078*die+.008*cast
            hinge(b,tail[i-1] if i else 0,spine[i],combine(quat(X,a),quat(Y,.044*cos(2*pi*t-i*.21))))
    elif not fare:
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
        hinge(a,0,p(.301,1.292,.048),combine(quat(Z,s*(.53*charge+.8*cast+.07*breath+(.89 if diz else -.24)*die)),
            quat(X,-1.51*strike+.44*active*charge-.61*cast+.143*hurt+s*.39*breath*run+(.403*die if diz else 0))))
        hinge(a+1,a,p(.557,1.039,.046),quat(X,.474*strike-.38*charge-.24*cast-.078*breath))
        hand=quat(Y,s*(.51*strike-.091*breath))
        if diz:hand=combine(hand,quat(X,-.19*die))
        hinge(19+side,a+1,p(.641,.791,.237),hand)
        if not sting and not fare:
            hinge(w,0,p(.186,1.28,-.073),combine(quat(Y,s*(.348+.127*flap+.343*blow-.196*cast)),
                 quat(Z,s*(.179*flap+.125*cast-.18*charge-.42*die))))
            hinge(w+1,w,p(.544,1.917,-.246),quat(Y,s*(.184+.28*flap+.259*charge)))
        hip=p(.152,.77,-.046)
        knee=p(.332,.469,.157)
        heel=p(.355,.287,-.046)
        toe=heel+p(0,.115*max(0,s*breath)*run+.082*die,.129*s*cos(2*pi*t)*run+(.018 if diz else .19)*die)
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
