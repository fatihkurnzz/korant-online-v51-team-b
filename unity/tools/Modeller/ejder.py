"""Dördüncü bölgenin beş yetişkin ejderi. Alın, çene, iki parçalı kanat ve dikenli kuyruk."""
from math import sin,cos,pi
import numpy as np
from savas_agi import v,unit,rgb,combine,quat,mix,bell,smooth,atolye,yaz
from kabuk import kabartma
from dovuscu import X,Y,Z,uygula,don
from ciftayak import hareket

tur={
    'E008':('AyazEjderi','111a2a 233653 365880 83b3d1 d0e6ef','69d9ff'),
    'E009':('KemikEjder','211c1b 453d35 796b5a af9a77 e0ccaa','42ffff'),
    'E021':('KaraEjder','0b0914 21172e 392b51 614977 947794','cf64ff'),
    'E055':('AltinEjder','291917 50311b 9f682b cb9143 f0cc78','ffba36'),
    'E094':('KizilEjder','230d16 5a1c1a a43622 d66034 e9a663','ff661a')
}
iskelet=['Spine','Head','Jaw','Tail0','Tail1','LeftArm','LeftForeArm','RightArm','RightForeArm',
         'WingL','WingTipL','WingR','WingTipR','ThighL','KneeL','FootL','ThighR','KneeR','FootR','LeftHand','RightHand',
         'NeckBase','NeckUpper','Tail2','Tail3','Tail4','Tail5','Tail6']
boyun=[v(0,1.259,.071),v(0,1.567,.226),v(0,1.833,.29)]
kuyruk=[v(x,y,z) for x,y,z in [(0,.821,-.135),(0,.692,-.382),(-.041,.574,-.635),(-.192,.461,-.847),
         (-.45,.398,-.941),(-.722,.416,-.87),(-.919,.519,-.716),(-1.054,.741,-.557)]]
halka=[3,4,23,24,25,26,27]

def pose(name,t):
    out=hareket(name,t,True,diz=True)+[None]*7
    phase=2*pi*t
    fall=smooth((t if name=='Olum' else 1-t)/.87) if name in ('Olum','Dirilme') else 0.
    hit=bell(t,.55 if name.endswith('2') else .45,.267) if name.startswith('Saldiri') else 0.
    roar=bell(t,.537,.412) if name in ('Buyu','Zafer') else 0.
    def hinge(j,i,p,q):
        out[j]=don(p,combine(out[i][1],q),uygula(out[i],p)-p)
    sway=sin(phase)*(1-fall)
    hinge(21,0,boyun[0],quat(X,-.131*roar+.068*hit+.047*sway-.416*fall))
    hinge(22,21,boyun[1],combine(quat(X,-.053*roar+.084*hit-.104*fall),quat(Y,.106*sway)))
    hinge(1,22,boyun[2],quat(X,.127*roar-.08*hit+.02*sway+.198*fall))
    hinge(2,1,v(0,1.789,.374),quat(X,.137+.48*roar+.285*hit+.066*sway))
    for i,j in enumerate(halka):
        yaw=.068*sin(phase-i*.47)*(1-fall)+.098*hit
        pitch=.034*sway+(.21 if i<2 else -.048)*fall-.063*hit
        hinge(j,halka[i-1] if i else 0,kuyruk[i],combine(quat(Y,yaw),quat(X,pitch)))
    return out

def build(code):
    name,pal,glow=tur[code]
    ink,low,base,hi,rim=pal.split()
    colors=[];points=[];indices=[[],[]];joints=[]
    sweep,bulb=atolye(points,colors,joints,indices)
    plate=kabartma(points,colors,joints,indices)
    paint=pal.split()
    cold=code=='E008'
    gold=code=='E055'
    bone=code=='E009'
    dark=code=='E021'
    hot=code=='E094'
    enamel='dfcbab'
    def spike(j,a,d,w,curve=Y*.013,col=None):
        sweep(j,[a,a+.187*d,a+.419*d+curve,a+.776*d+curve*.73,a+d],
              [0,w,.736*w,.283*w,0],col or paint,9)
    def limb(j,a,b,w):
        rs=[0,1,.614,.387,.434,.826,.921,0] if bone else [0,.83,1,.922,.821,.707,.666,0]
        sweep(j,[mix(a,b,t) for t in (-.262,0,.182,.362,.535,.807,1,1.173)],
              [r*w for r in rs],[ink,base,hi,base,base,low,base,ink],14)
    # Kemik ejderde kapalı göğüs yerine ayrı kaburgalar ve ışıklı omurga.
    if bone:
        limb(0,v(0,.754,-.139),v(0,1.319,.041),.121)
        bulb(0,v(0,1.169,.08),.124,.165,.122,glow,14,True)
        for s in (-1,1):
            for i in range(6):
                y=1.347-.082*i
                r=.29-.022*i
                sweep(0,[v(s*r*sin(t),y-.093*t/pi,.034-(r-.043)*cos(t)) for t in np.linspace(0,pi,14)],
                      [0]+[.027-.001*i]*12+[0],hi,8)
    else:
        sweep(0,[v(0,y,z) for y,z in [(.596,-.124),(.738,-.11),(.847,-.058),(.982,-.021),(1.112,.014),(1.246,.066),(1.33,.093),(1.447,.12)]],
              [0,.239,.262,.247,.317,.37,.323,0],[ink,low,base,low,base,base,hi,base],22,.83)
        belly=[ink,low,'98603f','c98c55',rim] if hot else paint
        for j in range(6):
            plate(0,v(0,1.303-j*.101,.354-.049*j),v(0,-.29,1),Y,.236-.017*j,.161,.065,belly)
    for j in (0,1):
        a,b=boyun[j:j+2]
        limb(21+j,a,b,.071 if bone else .203-.041*j)
        for i in range(3):
            c=mix(a,b,i/3)
            r=.063 if bone else .153-.039*j
            plate(21+j,c+Z*r,Z,Y,r*1.13,.112,.036,paint)
            spike(21+j,c-Z*r*.69,v(0,.149,-.223),.065)
    # Öne çıkan burun, hareketli çene ve iki sıra geri kıvrılan diş.
    # Burun kemeri gözlerin altında daralıp uçtaki gagaya uzanır.
    uc=.765 if not bone else .797
    sweep(1,[v(0,y,z) for y,z in [(1.836,.098),(1.858,.228),(1.873,.35),(1.843,.468),
                                 (1.824,.569),(1.818,uc-.079),(1.82,uc-.034),(1.783,uc)]],
          [0,.19,.186,.151,.115,.099,.064,0],[ink,base,hi,low,base,hi,base,ink],14,.744)
    sweep(2,[v(0,y,z) for y,z in [(1.795,.263),(1.755,.404),(1.713,.536),(1.719,uc-.109),(1.759,uc-.037)]],
          [0,.138,.101,.085,0],[ink,base,hi,base,low],14,.434)
    bulb(2,v(0,1.751,.542),.087,.024,.157,ink,10)
    spike(1,v(0,1.841,uc-.091),v(0,.115,-.078),.038,Y*.004)
    plate(1,v(0,1.936,.457),v(0,.8,.6),v(0,.64,-.85),.087,.159,.066,paint)
    for j,(a,b) in enumerate(zip(kuyruk,kuyruk[1:])):
        k=halka[j]
        r=.214-.026*j
        limb(k,a,b,r*(.65 if bone else 1))
        for i in (0,.46):
            c=mix(a,b,i)
            plate(k,c+Y*r*.799,Y,a-b,r*1.07,.119,.05,paint)
            spike(k,c+Y*r*.77,v(-.009*j,.201-.014*j,-.073),r*.38)
    for side,s in enumerate((1,-1)):
        def p(x,y,z):return v(s*x,y,z)
        # Kaşın altına gömülü, buruna doğru incelen göz yarığı.
        bulb(1,p(.132,1.887,.47),.058,.044,.067,ink,10)
        sweep(1,[p(.092,1.859,.543),p(.13,1.877,.529),p(.161,1.891,.514),p(.185,1.919,.464)],
              [0,.015,.014,0],glow,8,.77,True,guide=Y)
        spike(1,p(.06,1.875,.55),p(.192,.133,-.198),.047,p(.039,-.011,.034))
        plate(1,p(.15,1.836,.44),p(.94,-.23,.46),p(.43,.25,-1),.062,.132,.052,paint)
        spike(1,p(.123,1.819,.416),p(.174,-.111,-.182),.052,p(.04,-.008,.018))
        bulb(1,p(.069,1.867,uc-.074),.019,.012,.032,ink,8)
        spike(2,p(.085,1.725,.498),p(.048,-.113,-.069),.029)
        # Diş köklerini kendi çene kavislerine göm. Alt sıra yarım adım içeride.
        for i in range(7):
            a=p(.109-.008*i,1.807,.461+.039*i)
            spike(1,a,p(.017,-.088-.034*(i==4),.009),.016,Y*.002,[base,hi,enamel,enamel,enamel])
        for i in range(6):
            a=p(.089-.008*i,1.724,.476+.034*i)
            spike(2,a,p(-.008,.047,.008),.011,Y*.002,[base,hi,enamel,enamel,enamel])
        for j in range(4):
            a=p(.119,1.954-.049*j,.314)
            d=p(.157,.153-.044*j,-.31+.019*j)
            spike(1,a,d,.069,p(.058,-.01,.016))
        # Paftalardaki baş siluetleri. Boynuzlar kafadan, boyun
        # yeleleri boyun zincirinden hareket alır.
        for j in range(4 if cold else 3 if gold else 2 if bone or dark else 1):
            a=p(.056+.043*j,1.979-.041*j,.318-.034*j)
            if cold:
                d=p(.098+.075*j,.422-.081*j,-.172-.031*j)
                spike(1,a,d,.071-.01*j,p(.014,-.051,.014),[base,hi,rim,hi,rim])
            elif dark:
                d=p(.161+.163*j,.374-.176*j,-.256)
                spike(1,a,d,.081-.018*j,p(.104,-.023,-.068))
            elif gold:
                spike(1,a,p(.149+.048*j,.348-.128*j,-.182),.07-.009*j,p(.069,-.076,-.03))
            elif bone:
                spike(1,a,p(.128+.121*j,.265-.136*j,-.37),.063-.013*j,p(.023,-.065,.032))
            else:
                spike(1,a,p(.313,.241,-.26),.084,p(.062,-.103,.009))
        if cold or gold:
            for j in range(6):
                i=j//3
                a=mix(boyun[i],boyun[i+1],(j%3+.5)/3)+p(.109,.013,-.049)
                spike(21+i,a,p(.196-.012*j,.117,-.25),.072-.005*j,p(.052,.016,-.006))
        if hot or dark:
            for j in range(3):
                a=p(.048,1.309-.102*j,.401-.05*j)
                sweep(0,[a,a+p(.061,.011,-.012),a+p(.105,.028,-.04),a+p(.167,.055,-.095)],
                      [0,.013,.009,0],glow,6,1,True)
        wing=9+2*side
        tip=wing+1
        root=p(.186,1.28,-.073)
        bend=p(.435,1.476,-.244)
        wrist=p(.544,1.917,-.246)
        limb(wing,root,bend,.083)
        limb(wing,bend,wrist,.065)
        spike(tip,wrist,p(-.195,.126,.019),.059,Y*.078)
        # Katlanma ekseni bilekte. Zar ve uç kemikleri aynı uzayda örülür.
        ends=[p(.494,1.404,-.31),p(.718,1.033,-.486),p(1.093,.856,-.469),
              p(1.435,1.135,-.364),p(1.51,1.546,-.277),p(1.25,1.923,-.251)]
        # Kanadın kökünü ve bilek eksenini değiştirmeden parmak
        # uzunluklarını şekillendir. Altın ejderin yukarı açılan tacı,
        # ayazın dik tepesi ve kızılın uzun alt kancası ayrı okunur.
        if gold:
            ends=[p(.48,1.52,-.33),p(.744,1.059,-.491),p(1.155,1.264,-.46),
                  p(1.452,1.649,-.361),p(1.539,2.034,-.291),p(1.337,2.385,-.231)]
        elif cold:
            ends=[p(.488,1.449,-.31),p(.703,.909,-.471),p(.943,.827,-.442),
                  p(1.182,1.062,-.381),p(1.315,1.473,-.307),p(1.105,2.156,-.262)]
        elif hot:
            ends=[p(.498,1.39,-.314),p(.722,1.025,-.449),p(1.016,.749,-.429),
                  p(1.441,.922,-.381),p(1.616,1.353,-.333),p(1.266,1.946,-.255)]
        elif dark:
            ends=[p(.46,1.396,-.288),p(.711,.857,-.437),p(1.068,.926,-.5),
                  p(1.292,1.217,-.421),p(1.373,1.646,-.351),p(1.081,2.126,-.299)]
        def ray(j,t):
            return mix(wrist,ends[j],t)+p(.028,.155 if j else 0,-.042)*sin(pi*t)
        for j,end in enumerate(ends):
            if j:
                for face in (-1,1):
                    for x in range(15):
                        t=.016+.984*x/14
                        for y in range(11):
                            z=y/10
                            c=mix(ray(j-1,t),ray(j,t),z)
                            c+=p(-.074*t**4,.153*t**4,-.071*sin(t*pi))*sin(z*pi)+Z*.003*face
                            if dark:
                                c+=p(-.019,.086,-.009)*t**5*sin(pi*z)*(1+sin(7*pi*z)**2)
                            if bone:
                                c+=Y*.051*t**3*sin(6*pi*z)
                            points.append(c)
                            joints.append([tip,0,0,0])
                            tone=mix(rgb(low),rgb(hi),(.22+.4*t)*(.27+.73*sin(pi*z)))
                            if hot:
                                tone=mix(tone,rgb('ff6a10'),.71*bell(t,.492,.36)*sin(pi*z))
                            if gold:
                                tone=mix(tone,rgb('e9b245'),.45*sin(pi*z))
                            if bone:
                                tone=mix(tone,rgb('3c9eaa'),.22*bell(t,.47,.31))
                            colors.append(tone*(.89+.108*cos(6*pi*z)))
                            if x and y:
                                k=len(points)-1
                                ix=[k-12,k-11,k,k-1]
                                if face*s>0:ix.reverse()
                                a,b,c,d=ix
                                # Kemik kanadın kopuk zarları iki yüzde aynı yerde kesilir.
                                if not bone or (x<=11 and (x<5 or (y+3*j)%8!=2)) or y in (1,10):
                                    indices[0].extend((a,b,c,a,c,d))
            sweep(tip,[ray(j,t/12) for t in range(13)],[0]+[.043-.0018*i for i in range(11)]+[0],hi if bone else base,10)
            spike(tip,end+p(-.014,.043,0),p(.064,-.2,.007),.037,p(.051,.005,0))
            if bone and j:
                dal=[mix(ray(j-1,t),ray(j,t),b)+Z*.036 for t,b in
                     ((.22,0),(.371,.18),(.346,.32),(.582,.417),(.495,.634),(.676,.814),(.583,1))]
                sweep(tip,dal,[0,.007,.006,.011,.006,.007,0],glow,6,1,True)
            if cold or dark:
                sweep(tip,[ray(j,t/12)+Z*.026 for t in range(10)],[0]+[.007]*8+[0],glow,6,1,True)
        arm,hand,leg=5+side*2,19+side,13+3*side
        a,b,c=p(.301,1.292,.048),p(.557,1.039,.046),p(.641,.791,.237)
        limb(arm,a,b,.129);limb(arm+1,b,c,.101)
        # El sırtı bilekten pençe köküne genişler. Pullar parmaklara yönelir.
        sweep(hand,[c+p(0,h,k) for h,k in [(.063,-.058),(.022,-.023),(-.037,.028),(-.078,.063),(-.106,.092)]],
              [0,.065,.086,.093,0],[low,base,hi,base,ink],12,.661,guide=X)
        for j in range(3):
            plate(hand,c+p(.039*j-.031,-.026,.074),p(.145,.64,1),p(0,.79,-.652),.034,.069,.027,paint)
        plate(arm+1,mix(b,c,.724)+p(.037,.006,.056),p(.553,.154,1),b-c,.089,.123,.043,paint)
        spike(arm+1,b+p(.047,0,-.024),p(.086,.129,-.173),.059)
        for h in range(-1,3):
            q=c+p(.039*h,-.057,.073)
            spike(hand,q,p(.023*h,-.184,.114),.034,p(.014,.017,.036))
        a,b,c=p(.152,.77,-.046),p(.332,.469,.157),p(.355,.287,-.046)
        limb(leg,a,b,.156);limb(leg+1,b,c,.104)
        plate(leg+1,b+p(.019,.012,.044),p(.16,.182,1),Y,.112,.129,.069,paint)
        plate(leg+1,mix(b,c,.631)+p(.07,.014,.006),p(1,.074,.319),b-c,.093,.117,.051,paint)
        limb(leg+2,c,p(.37,.082,.088),.088)
        bulb(leg+2,p(.37,.074,.137),.119,.065,.143,base)
        for h in (-1,0,1):
            spike(leg+2,p(.37+.053*h,.074,.175),p(.059*h,-.068,.201-.013*abs(h)),.048,Y*.013)
        for j in range(3):
            plate(arm,p(.335+.044*j,1.372-.064*j,.067),p(.771,.582,.19),p(-.61,1,0),.155-.014*j,.138,.094,paint)
            if not bone:
                plate(leg,p(.253+.044*j,.743-.093*j,.076+.065*j),p(.493,.074,1),Y,.123,.153,.071,paint)
            spike(arm,p(.341+.036*j,1.335-.069*j,.041),p(.172,.264-.043*j,-.083),.062)
        plate(arm+1,p(.677,.927,.194),p(.75,.34,.88),Y,.122,.156,.063,paint)
        if not bone:
            for j in range(4):
                plate(0,p(.225-.018*j,1.244-.09*j,.191-.034*j),p(.78,.1,1),Y,.119,.142,.075,paint)
    if bone:
        # Eksilen zarda hiçbir üçgenin kullanmadığı köşeler normal hesabına girmesin.
        kalan=sorted({k for liste in indices for k in liste})
        esle={k:i for i,k in enumerate(kalan)}
        points,colors,joints=([d[k] for k in kalan] for d in (points,colors,joints))
        indices=[[esle[k] for k in liste] for liste in indices]
    yaz(name,code,iskelet,points,colors,joints,indices,pose,doku='metal' if gold else 'tas' if bone else 'kircil',malzemeler=[
        dict(name='Ejder',pbrMetallicRoughness=dict(metallicFactor=.56 if gold else .138,roughnessFactor=.476)),
        dict(name='Nefes',pbrMetallicRoughness=dict(metallicFactor=.04,roughnessFactor=.3),emissiveFactor=rgb(glow).tolist())])

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('id',choices=tur)
    build(parser.parse_args().id)
