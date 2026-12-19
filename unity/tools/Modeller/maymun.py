"""E002 ve E134. Boynuzlu, iki kolu ve başları ayrı hareket eden maymunlar."""
import argparse
from math import cos,sin,pi
from savas_agi import v,unit,mix,quat,combine,atolye,yaz
from yumruk import Yumruk,don,uygula,Y,Z,X
from kabuk import kabartma
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('code',choices=['E002','E134'])
code=p.parse_args().code
twin=code=='E134'
name='IkizMaymun' if twin else 'Maymun'
rig=Yumruk()
bones=rig.bones+(['Head2','Jaw2'] if twin else [])
def pose(name,t):
    out=rig.pose(name,t)
    if twin:
        pivot=v(.166,1.477,.164)
        axis=combine(out[1][1],quat(Y,.149*sin(2*pi*t+.57)))
        out.append(don(pivot,axis,uygula(out[0],pivot)-pivot))
        chin=v(.176,1.48,.338)
        q=combine(axis,quat(X,.115+.081*sin(2*pi*t+1.14)))
        out.append(don(chin,q,uygula(out[21],chin)-chin))
    return out
points=[];colors=[];joints=[];indices=[[],[]]
sweep,bulb=atolye(points,colors,joints,indices)
armor=kabartma(points,colors,joints,indices)
ink,low,fur,hi,pale='181519','30262A','473A3C','6E4945','B88363'
teeth=[ink,low,'99765B','BEA076','E8D7AD']
metal=[ink,'423333','64514B','A5876A','D7B989']
def spike(b,p,d,r,col=teeth,h=v(0,0,0)):
    sweep(b,[p,p+d*.173,p+d*.42+h,p+d*.742+h*.67,p+d],[0,r,.747*r,.352*r,0],col,9)
def tuft(b,p,d,r):
    spike(b,p,d,r,[ink,low,fur,low,hi],Y*.025)
def meat(b,a,c,r):
    sweep(b,[mix(a,c,t) for t in (-.272,-.008,.236,.569,.841,1.,1.166)],
          [0,r*.761,r,r*.883,r*.757,r*.661,0],[low,fur,hi,fur,fur,low,ink],15)
# Gövde ve omuzlar
sweep(0,[v(0,h,z) for h,z in [(.719,-.053),(.807,-.022),(.946,-.032),(1.131,.026),(1.267,.031),(1.386,.028),(1.467,.013),(1.584,-.057)]],
      [0,.206,.221,.294,.369,.423,.376,0],[ink,low,fur,fur,hi,fur,low,ink],20,.734)
bulb(3,v(0,.789,-.036),.209,.179,.152,fur)
bulb(19,v(0,1.382,-.136),.319,.237,.191,low)
bulb(20,v(0,.938,.122),.097,.131,.057,ink)
for i,s in enumerate([-1,1]):
    def q(x,y,z):return v(x*s,y,z)
    bulb(0,q(.158,1.288,.179),.187,.118,.126,fur)
    for j in range(4):
        bulb(0,q(.077,1.211-.074*j,.168-.017*j),.106,.06,.072,fur)
    for j in range(3):
        a=q(.043+.037*j,1.34,.284)
        spike(0,a,q(.128,-.12,-.004),.008,[ink,low,'875043','8F5345',low],Z*.027)
    a,m,b=rig.arm[i]
    arm=4+3*i
    meat(arm,a,m,.158)
    meat(arm+1,m,b,.143)
    bulb(16+i,a,.231,.216,.227,fur)
    for n in range(5):
        r=a+q(.059+.022*n,.161-.021*n,.102-.065*n)
        spike(16+i,r,q(.126+.022*n,.213-.028*n,-.105),.053)
        tuft(16+i,r,q(.172,-.171,-.084),.06)
    for k in (.27,.71):
        u=mix(m,b,k);d=unit(b-m)
        sweep(arm+1,[u+d*f for f in (-.049,-.032,.024,.051)],[0,.148,.148,0],[ink,metal[3],metal[2],ink],13)
        for h in (-1,0,1):
            bulb(arm+1,u+q(h*.091,0,.149-.034*abs(h)),.016,.014,.013,metal[4],8)
    bulb(arm+2,b,.124,.123,.117,hi)
    for h in range(4):
        r=b+q(.069-.041*h,-.03,.036)
        d=q(.022,-.147,.084)
        sweep(arm+2,[r,r+d*.249,r+d*.589+q(.02,0,.043),r+d,r+d-.084*Z],
              [0,.031,.033,.024,0],[ink,hi,fur,low,ink],9)
        spike(arm+2,r+d,q(-.004,-.027,-.102),.018)
    spike(arm+2,b+q(-.061,.044,.029),q(-.109,-.137,.092),.048,[low,hi,fur,low,ink])
    a,m,b=rig.leg[i]
    leg=10+3*i
    meat(leg,a,m,.145)
    meat(leg+1,m,b,.111)
    bulb(leg+1,m,.112,.131,.131,fur)
    armor(leg+1,m+Z*.094,Z,Y,.084,.11,.051,metal)
    bulb(leg+2,b+q(0,-.037,.046),.109,.091,.178,hi)
    for k in range(4):
        r=b+q(.077-.048*k,-.079,.188-.023*abs(k-1))
        bulb(leg+2,r,.032,.046,.082,hi,10)
        spike(leg+2,r+Z*.049,q(.006,-.03,.092),.024)
for k in range(2 if twin else 1):
    j=21 if k else 1
    h=v((-.187 if k==0 else .187) if twin else 0,1.539,.267)
    bulb(j,h,.168,.188,.163,fur,18)
    bulb(j,h+v(0,-.056,.127),.113,.127,.091,'2E1213')
    bulb(j+1,h+v(0,-.154,.114),.116,.053,.113,hi)
    bulb(j,h+v(0,.009,.172),.097,.052,.062,hi)
    bulb(j,h+v(0,.024,.208),.062,.028,.039,ink)
    for s in (-1,1):
        def p(x,y,z):return h+v(s*x,y,z)
        bulb(j,p(.069,.054,.129),.058,.041,.027,ink)
        bulb(j,p(.071,.054,.156),.021,.012,.012,'FE7426',8,True)
        spike(j,p(.006,.054,.156),v(.147*s,.065,-.074),.047,[low,fur,hi,fur,low])
        sweep(j,[p(x,y,z) for x,y,z in [(.073,.107,-.008),(.121,.148,.026),(.177,.206,-.018),(.193,.268,-.095),(.167,.339,-.147)]],
              [0,.049,.036,.021,0],teeth,9)
        for t in range(6):
            tuft(j,p(.112,.106-.044*t,.03),v(.092*s,-.099,-.063),.047)
        for n in range(4):
            spike(j,p(.015+n*.019,-.014,.211-.012*n),v(.012*s,-.049-.043*(n==3),.013),.013)
            spike(j+1,p(.016+n*.019,-.136,.194-.01*n),Y*.045,.013)
for j in range(4):
    tuft(18,v(.089*(j-1.5),1.526,-.082),v(.055*(j-1.5),.143,-.162),.083)
yaz(name,code,bones,points,colors,joints,indices,pose,doku='kircil',malzemeler=[
    dict(name='Post',pbrMetallicRoughness=dict(metallicFactor=.049,roughnessFactor=.769)),
    dict(name='Goz',emissiveFactor=[.524,.114,.026],pbrMetallicRoughness=dict(metallicFactor=.153,roughnessFactor=.43))])
