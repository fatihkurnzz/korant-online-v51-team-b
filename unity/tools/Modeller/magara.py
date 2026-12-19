"""E014 Mağara Sülüğü. Altı eklemli bacak, dört kuyruk halkası ve kristal sırt."""
from math import sin,cos,pi
from savas_agi import v,unit,quat,combine,rot,mix

def kur(sweep,bulb,spike,renk):
    ink,low,shell,rim,light=renk
    def kristal(b,a,d,r):
        sweep(b,[a+d*u for u in (0,.11,.23,.61,.74,1)],[0,r*.8,r,r*.84,r*.62,0],
              [ink,'491b71','782aac','bb6eee','dda5ff','fbdeff'],5,.72,True)
        sweep(b,[a+d*u for u in (-.13,.059,.115,.21,.26)],[0,r*1.27,r*1.28,r*1.13,0],
              [ink,low,rim,shell,ink],7)
    head=v(0,.369,.436)
    abd=v(0,.409,-.218)
    bulb(0,v(0,.41,.048),.285,.218,.489,low,18)
    for i in range(6):
        b=2 if i<3 else 0
        a=v(0,.387+.055*sin(i*.71),-.386+i*.142)
        r=.197+.121*sin((i+.38)*.498)
        sweep(b,[a+v(0,y,z) for y,z in [(.053,-.172),(.022,-.118),(.011,-.081),(.0,-.021),(-.008,.09),(-.04,.195)]],
              [0,r*.71,r,r*.973,r*.8,0],[ink,low,rim,shell,low,ink],12,.82)
        kristal(b,a+v(0,r*.62,0),v(0,.128+.319*sin(i*.624),-.069),r*.376)
        for s in (-1,1):
            p=a+v(s*r*.52,r*.458,0)
            spike(b,p,p+v(.096*s,.098,-.214),.081,v(.006*s,.028,0))
            kristal(b,p,v(s*.105,.145+.078*sin(i*.6),-.103),r*.256)
            spike(b,a+v(r*s*.63,.014,0),a+v(r*s*1.184,.076,-.192),.095,v(0,.011,0))
    sweep(1,[head+v(0,y,z) for y,z in [(.052,-.239),(.038,-.111),(0,0),(-.034,.105),(-.067,.213),(-.093,.269)]],
          [0,.227,.227,.183,.091,0],[ink,shell,low,shell,rim,ink],14,.769)
    for j,s in enumerate((-1,1)):
        def p(x,y,z):return head+v(x*s,y,z)
        bulb(1,p(.116,.002,.143),.076,.048,.059,ink,10)
        bulb(1,p(.125,.004,.163),.049,.031,.047,light,10,True)
        spike(1,p(.019,-.023,.22),p(.227,.13,.021),.066,v(.004*s,.013,.012))
        kristal(1,p(.063,.077,.012),v(.061*s,.154,-.108),.063)
        for k in range(4):
            a=p(.029+k*.017,-.08,.224-k*.009)
            spike(1,a,a+v(.016*s,-.081,.02),.018,v(0,-.003,.008),'d4bc9f')
        sweep(3+j,[p(*pt) for pt in [(.084,-.019,.024),(.16,-.045,.082),(.226,-.075,.173),(.236,-.13,.269),(.173,-.165,.341),(.073,-.168,.393)]],
              [0,.067,.062,.042,.021,0],[low,rim,shell,low,shell,rim],8)
        spike(3+j,p(.22,-.133,.277),p(.163,-.116,.313),.019,v(0,-.008,0))
    chain=[v(0,y,z) for y,z in [(.402,-.321),(.327,-.556),(.305,-.794),(.434,-1.006),(.67,-1.067)]]
    for i in range(4):
        a,c=chain[i:i+2]
        r=.193-i*.024
        sweep(17+i,[mix(a,c,u) for u in (-.41,-.116,.212,.56,.678,.92,1.143)],
              [0,r*.63,r*.864,r,r*.897,r*.714,0],[ink,low,shell,rim,low,ink,ink],12)
        for side in (-1,1):
            p=a+v(.092*side,0,0)
            spike(17+i,p,c+v(side*.159,.012,-.035),r*.251,v(.024*side,0,0))
        if i<2:kristal(17+i,a+v(0,.096,0),v(0,.164-i*.023,-.091),.041)
    spike(20,chain[-2],chain[-1]+v(0,.101,.257),.114,v(0,.105,-.06))
    return head,abd,chain

def hareket(out,chain,t,wind,jump,cast,die):
    u,q=out[2]
    for j,a in enumerate(chain[:-1]):
        f=.076*sin(t*2*pi-j*.61)*(1-die)
        h=combine(q,quat(v(0,1,0),f+.114*die))
        h=combine(h,quat(v(1,0,0),.078*jump-.059*wind+.117*cast+.018*cos(t*2*pi-j*.5)))
        u=u+rot(q,a)-rot(h,a)
        out.append((u,h))
        q=h
