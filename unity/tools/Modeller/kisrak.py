"""Dört nal, boyun, çene, kulak, üç parçalı kuyruk ve yele. E023, E027, E038, E086, E105."""
import numpy as np
from math import pi,sin,cos
from savas_agi import rgb,v,unit,combine,quat,mix,bell,smooth,atolye,yaz
from dovuscu import X,Y,Z,dirsek,cevir,uygula,don
from kabuk import kabartma
tur={
    'E023':('GeceKisragi','100e18 232031 403654 736188 bab1c4','7d60ff'),
    'E027':('OlumKisragi','1f1c17 473428 87715a b6986d ebcfa7','81ff42'),
    'E038':('DehsetKisragi','161216 291d1a 51413b 877461 c39c7f','ff6716'),
    'E086':('Kabus','180f13 361817 502723 a53a15 e67b31','ff8d13'),
    'E105':('Golgekisrak','222e3c 3e626f 77949e a1cacc d4e9eb','69eaff')
}
bones=['Spine','Neck','Head','Jaw','EarL','EarR','Mane','Tail','Tail2','Tail3']+[
    k+p for k in ('FrontL','FrontR','BackL','BackR') for p in ('Upper','Shin','Hoof')]
legs=[]
for i in range(4):
    f=i<2;s=1-2*(i%2)
    a=v(.162*s,.771,.396 if f else -.468)
    b=v(.18*s,.117,.509+.058*s if f else -.553-.042*s)
    pole=v(.126*s,0,1 if f else -1)
    m=dirsek(a,b,.383,.362,pole)
    legs.append((a,m,b,pole))
neck=v(0,.969,.329)
head=v(0,1.402,.649)
jaw=v(0,1.321,.701)
tail=[v(0,y,z) for y,z in [(.966,-.659),(.926,-.894),(.721,-1.045),(.337,-1.239)]]

def pose(name,t):
    ph=t*2*pi
    attack=name.startswith('Saldiri')
    charge=bell(t,.294,.265) if attack else 0
    strike=bell(t,.55 if name.endswith('2') else .45,.227) if attack else 0
    lift=bell(t,.484,.451) if name in ('Buyu','Zafer') else 0
    death=smooth(((t if name=='Olum' else 1-t)-.054)/.791) if name in ('Olum','Dirilme') else 0
    hurt=bell(t,.37,.337) if name=='Vurulma' else 0
    ready=bell(t,.56,.418) if name=='Hazirlik' else 0
    run=name=='Giris'
    breath=sin(ph)*(1-death)
    rise=.421*charge+.577*lift+.119*hurt
    q=combine(quat(Y,.071*strike),quat(X,-rise+.041*strike+.09*death))
    shift=v(0,.019*breath-.359*death-.032*ready-.039*run*abs(breath),.157*strike-.067*charge-.082*hurt)
    body=don(v(0,.805,-.387),q,shift)
    out=[body]*len(bones)
    def join(j,i,p,r):
        out[j]=don(p,combine(out[i][1],r),uygula(out[i],p)-p)
    join(1,0,neck,quat(X,.206*charge+.18*strike-.114*ready+.337*death+.058*breath))
    join(2,1,head,combine(quat(Y,.066*breath+.11*strike),quat(X,-.166*lift+.155*strike-.137*death)))
    join(3,2,jaw,quat(X,.048+.035*breath+.46*strike+.234*lift))
    for i,s in enumerate((1,-1)):
        join(4+i,2,head+v(s*.097,.079,-.048),quat(X,-.518*strike+.121*s*breath))
    join(6,1,v(0,1.309,.501),quat(X,.11*breath+.214*lift+.164*strike))
    for i in range(3):
        join(7+i,6+i if i else 0,tail[i],combine(quat(Y,.197*sin(ph-.61*i)),quat(X,.086*breath+.22*strike+.162*death+(1.063 if not i else .31)*rise)))
    for i,(a,m,b,pole) in enumerate(legs):
        f=i<2
        wave=sin(ph+(i%2)*pi+(1.861 if not f else 0))
        air=max(0,wave)*run
        kick=strike if i==int(name.endswith('2')) else .41*strike
        distal=b+v(.094*pole[0]*death,.211*air,.219*wave*run)
        if f:
            distal+=v(0,1.119*rise+.111*kick,.302*rise+.317*kick+.25*death)
        else:
            distal+=v(0,.011*lift,-.193*death)
        hip=uygula(body,a)
        knee=dirsek(hip,distal,.383,.362,pole)
        j=10+i*3
        angle=(.97*rise-.163*kick if f else 0)+.197*air
        out[j:j+3]=[cevir(a,m,hip,knee),cevir(m,b,knee,distal),don(b,quat(X,angle),distal-b)]
    return out

def build(code):
    name,pal,glow=tur[code]
    ink,low,base,hi,tip=pal.split()
    bone=code=='E027'
    armor=code in ('E023','E038')
    fire=code in ('E038','E086')
    pale=code=='E105'
    mane='ff4d0c' if fire else tip if pale else low
    platecolor=[ink,'342f32','564c4d','9f8869','c2aa96'] if armor else pal.split()
    points=[];colors=[];joints=[];indices=[[],[]]
    sweep,bulb=atolye(points,colors,joints,indices)
    plate=kabartma(points,colors,joints,indices)
    def horn(j,a,d,r,bend=Y*.016):
        sweep(j,[a,a+d*.147,a+d*.418+bend,a+d*.811+bend,a+d],[0,r,r*.696,r*.285,0],platecolor,10)
    def ribbon(j,a,d,r,sgn):
        sweep(j,[a,a+d*.186,a+d*.417+X*sgn*.048,a+d*.657+Y*.035,a+d*.82-X*sgn*.019,a+d],
              [0,r,r*.81,r*.574,r*.418,0],[low,mane,glow if fire or bone else hi,mane,glow if fire else tip,ink],8,.687,fire or bone)
    if bone:
        bulb(0,v(0,.847,.021),.112,.137,.355,glow,16,True)
        sweep(0,[v(0,.986,z) for z in (-.683,-.453,.19,.429,.538)],[0,.071,.063,.089,0],hi,12)
        for i in range(9):
            z=.37-.094*i
            r=.255-.051*abs(i-3)/6
            for s in (-1,1):
                sweep(0,[v(s*r*sin(t),.791+.247*cos(t),z-.074*t) for t in np.linspace(0,pi,13)],
                      [0]+[.023]*11+[0],hi,8)
        for z in (-.519,.406):
            bulb(0,v(0,.821,z),.226,.174,.193,base)
    else:
        sweep(0,[v(0,y,z) for y,z in [(.814,-.757),(.859,-.629),(.842,-.446),(.792,-.286),(.763,-.094),(.785,.177),(.832,.333),(.814,.503),(.818,.667)]],
              [0,.176,.268,.228,.251,.283,.29,.218,0],[ink,low,base,low,low,base,base,base,low],24,1.133)
    sweep(1,[v(0,y,z) for y,z in [(.765,.273),(.929,.364),(1.059,.408),(1.201,.496),(1.342,.575),(1.42,.631),(1.493,.713)]],
          [0,.176,.166,.151,.129,.108,0] if not bone else [0,.069,.057,.059,.045,.061,0],base,20,1.245)
    if bone:
        # Yele altındaki omurlar enseden kürek kemiğine kadar kesintisiz.
        for j in range(8):
            t=j/8
            mid=mix(neck,head,t)+v(0,0,.052-.051*t)
            axis=unit(head-neck)
            sweep(1,[mid+axis*h for h in (-.067,-.033,0,.036,.06)],
                [0,.083-.02*t,.077-.02*t,.086-.02*t,0],[low,hi,base,tip,low],12,1.08)
            horn(1,mid,v(0,.095,-.155),.049)
    sweep(2,[v(0,y,z) for y,z in [(1.384,.503),(1.408,.642),(1.363,.763),(1.254,.861),(1.157,.937),(1.113,.998),(1.066,1.034)]],
          [0,.143,.152,.119,.094,.103,0],[ink,base,base,hi,base,low,ink],18)
    sweep(3,[jaw+v(0,y,z) for y,z in [(.072,-.117),(-.048,.017),(-.142,.101),(-.263,.205),(-.286,.257)]],
          [0,.113,.069,.084,0],base,12,.679)
    for s in (1,-1):
        def p(x,y,z):return v(x*s,y,z)
        horn(4+(s<0),head+p(.088,.046,-.052),p(.041,.228,-.022),.041)
        bulb(2,p(.121,1.372,.785),.054,.031,.044,ink)
        bulb(2,p(.144,1.374,.811),.023,.018,.021,glow,10,True)
        bulb(2,p(.076,1.139,.996),.023,.027,.024,ink,10)
        if bone:
            sweep(2,[head+p(x,y,z) for x,y,z in [(.089,.023,-.016),(.136,.123,-.063),(.243,.174,-.128),(.358,.133,-.202),(.43,.028,-.196),(.523,-.021,-.143),(.592,.032,-.095)]],
                  [0,.062,.074,.051,.046,.026,0],pal.split()+[hi,tip],12)
            for i in range(6):
                horn(2,p(.083,1.215-.027*i,.807+.027*i),p(0,-.067,-.008),.016)
        if armor or pale:
            sweep(2,[p(x,y,z) for x,y,z in [(.041,1.498,.634),(.119,1.443,.691),(.153,1.338,.725),(.124,1.182,.861),(.069,1.127,.922)]],
                  [0,.021,.024,.021,0],low,10)
            bulb(2,p(.154,1.311,.766),.018,.028,.03,tip,10)
        if armor:
            for i in range(4):
                q=mix(neck,head,(i+.418)/4)
                plate(1,q+p(.132,.005,.003),p(1,.026,.269),v(0,1,.586),.141,.132,.049,platecolor)
            for i in range(3):
                z=-.286-.153*i
                plate(0,p(.243,.891,z),p(.804,.512,0),Y,.129,.219,.071,platecolor)
                horn(0,p(.217,1.036,z),p(.052,.163,-.087),.051)
            plate(0,p(.149,.823,.543),p(.713,.116,.913),Y,.177,.23,.071,platecolor)
            plate(2,p(.068,1.357,.868),p(.53,.691,1),v(0,1,-.691),.108,.208,.064,platecolor)
            horn(2,head+p(.044,.023,.081),p(.083,.286,.087),.053)
        for j in range(8):
            a=mix(neck,head,.192+.11*j)+p(.022,.012,-.012)
            if bone:
                # Yalnız uç dalgalanır, kök boyun kemiğine tutunur.
                ribbon(1,a,p(.031,.103,-.248),.048,s)
            ribbon(6,a,p(.048+.054*sin(j),.131+.071*cos(j),-.434+.016*j),.062,s)
    for j,(a,b) in enumerate(zip(tail,tail[1:])):
        for h in range(7):
            n=X*sin(h*.898)+Y*cos(h*.898)
            ribbon(7+j,a+n*.021,(b-a)*(1.129 if j==2 else 1.397)+n*.052,.051-j*.009,cos(h))
    for i,(a,m,b,pole) in enumerate(legs):
        j=10+3*i;s=1-2*(i%2)
        for k,(c,d,r) in enumerate([(a,m,.117 if i<2 else .14),(m,b,.062)]):
            rr=[0,.632,.479,.331,.278,.553,0] if bone else [0,.89,1,.79,.59,.471,0]
            sweep(j+k,[mix(c,d,t) for t in (-.283,.019,.301,.518,.744,1,1.173)],[z*r for z in rr],
                  [ink,base,base,low,base,base,ink],14)
            bulb(j+k,c,r*.646,r*.736,r*.654,base)
        if armor:plate(j+1,mix(m,b,.314)+v(.044*s,0,.047),v(.71*s,0,.82),Y,.076,.146,.041,platecolor)
        sweep(j+2,[b+v(0,y,z) for y,z in [(.078,0),(.015,.007),(-.048,.033),(-.089,.051),(-.104,.052)]],
              [0,.061,.085,.088,0],[base,low,hi,ink,ink],14,1.139)
        if fire or bone:
            for z in range(5):
                n=X*cos(z*1.257)+Z*sin(z*1.257)
                ribbon(j+2,b+n*.061,n*.046+Y*.191-Z*.063,.026,s)
    yaz(name,code,bones,points,colors,joints,indices,pose,doku='metal' if armor else 'kircil',malzemeler=[
        dict(name='Kosum',pbrMetallicRoughness=dict(metallicFactor=.216,roughnessFactor=.568)),
        dict(name='Yele',pbrMetallicRoughness=dict(metallicFactor=.071,roughnessFactor=.349),emissiveFactor=(rgb(glow)*.572).tolist())])

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('id',choices=tur)
    build(parser.parse_args().id)
