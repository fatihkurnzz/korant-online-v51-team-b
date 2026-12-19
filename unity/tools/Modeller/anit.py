"""Tarafsız Sınır Anıtı. combat.js içindeki march-icon'un dört yüzlü saha karşılığı."""
from math import sin,cos,pi
from savas_agi import v,rot,quat,bell,smooth,atolye,yaz

def uret():
    points=[];colors=[];joints=[];indices=[[],[]]
    sweep,_=atolye(points,colors,joints,indices)
    bones=['Temel','Dikilitas','Tac','Lacivert','Al']
    x,y,z=v(1,0,0),v(0,1,0),v(0,0,1)
    dark,slate,ash,ivory='222031','464052','867584','c2a793'
    patina,gold,rim='653826','d99344','ffe3a0'
    def column(b,rows,n=8,p=v(0,0,0),light=False):
        sweep(b,[p+h*y for h,_,_ in rows],[r for _,r,_ in rows],
              [c for _,_,c in rows],n,glow=light,guide=v(cos(pi/n),0,sin(pi/n)))
    def belt(b,h,r,d):
        column(b,[(h-d*.51,0,patina),(h-d*.50,r-.025,patina),(h-d*.28,r,gold),
                  (h+d*.28,r,gold),(h+d*.50,r-.02,rim),(h+d*.51,0,patina)])
    # Azalan kaide, pahları ayrı ışık alan sekizgen taşlar.
    for i,(h,r,d) in enumerate([(0,.78,.14),(.14,.66,.13),(.27,.55,.17)]):
        column(0,[(h,0,dark),(h+.002,r-.04,dark),(h+.03,r,slate),(h+d-.045,r,ash),
                  (h+d-.006,r-.05,ivory),(h+d,0,slate)])
        belt(0,h+.046,r+.003,.038)
    column(1,[(.30,0,dark),(.37,.458,dark),(.60,.457,slate),(.78,.392,ash),
              (1.71,.30,slate),(1.85,.366,ivory),(1.96,.342,ash),(2.24,0,slate)])
    for h,r,d in [(.49,.483,.085),(.615,.465,.044),(1.71,.332,.048),(1.85,.38,.105),(1.965,.36,.036)]:
        belt(1,h,r,d)
    # Dört tarafa aynı merkezin göründüğü kakma ve kristal yuvası.
    for i in range(4):
        q=quat(y,i*pi/2);a=rot(q,x);f=rot(q,z)
        for sign in (-1,1):
            side=f*.882+sign*a*.367
            sweep(1,[side*r+h*y for h,r in ((.51,.422),(.65,.45),(.83,.405),(1.65,.327),(1.87,.345))],
                  [0,.035,.027,.024,0],[patina,gold,rim,gold,patina],6)
        for j,(c,w,h,d) in enumerate([(patina,.183,.37,.327),(rim,.154,.314,.36),
                                        (dark,.131,.273,.382),('83ddff',.105,.226,.403)]):
            p=f*d+y*1.22
            sweep(1,[p-h*y,p-.026*y,p+.026*y,p+h*y],[0,w,w,0],
                  [c,c,c,'efffff' if j==3 else c],4,.54,j==3,guide=a)
        for s in (-1,1):
            p=y*(1.22+s*.345)+f*(.333-s*.03)
            sweep(1,[p-.10*y,p,p+.1*y],[0,.037,0],[gold,rim,gold],4,1,False,a)
        # Oyma mahmuzlar havadaki taşı çevreler.
        sweep(1,[f*.22+1.87*y,f*.257+2*y,f*.26+2.12*y,f*.175+2.32*y],
              [0,.069,.045,0],[patina,gold,rim,rim],6)
    column(2,[(2.304,0,'ff9032'),(2.564,.201,'ffb946'),(2.60,.201,'ffe491'),
              (2.87,0,'fff8bf')],5,light=True)
    for b,s,c,hi in [(3,-1,'234295','68cafb'),(4,1,'8f1e28','ff7056')]:
        p=x*.552*s
        column(0,[(.13,0,dark),(.18,.166,slate),(.445,.147,ash),(.48,0,dark)],6,p)
        sweep(b,[p+y*h+s*x*r for h,r in ((.365,0),(.57,.035),(.81,.073),(1.16,.143))],
               [0,.098,.104,0],[dark,c,hi,hi],5,glow=True)
        for k in (-1,1):
            sweep(0,[p+.23*y,p+.394*y+k*.114*z,p+.57*y+k*.12*z,p+.78*y+k*.091*z+.056*s*x],
                  [0,.053,.032,0],[patina,gold,gold,rim],6)

    def pose(name,t):
        # Temel sabit. Darbe sırasında kristal karşı salınım yapar. Çöküş
        # hareketleri yalnız gösterimdir, oyun durumu olay kaydından gelir.
        fall=smooth(t) if name=='Olum' else smooth(1-t) if name=='Dirilme' else 0
        hit=bell(t,.22,.22)-.38*bell(t,.53,.25) if name=='Vurulma' else 0
        wave=sin(2*pi*t) if name=='Bekleme' else 0
        start=1-smooth(t) if name=='Giris' else 0
        out=[(v(0,0,0),quat(y,0))]
        for b,o,axis,angle,shift in (
                (1,.4*y,z,.021*hit+.093*fall,-.218*fall*y),
                (2,2.565*y,y,.42*wave if name=="Bekleme" else 1.9*fall+.72*hit,
                 (.051*wave-.095*hit-.307*fall+.21*start)*y-.109*fall*x),
                (3,-.552*x+.395*y,z,.052*hit+1.05*fall,v(0,0,0)),
                (4,.552*x+.395*y,z,.052*hit-1.05*fall,v(0,0,0))):
            q=quat(axis,angle)
            out.append((o-rot(q,o)+shift,q))
        return out
    yaz('SinirAniti','anit',bones,points,colors,joints,indices,pose,doku='tas',
        malzemeler=[dict(name='BazaltVeTunc',pbrMetallicRoughness=dict(metallicFactor=.29,roughnessFactor=.56)),
                    dict(name='SınırKristalleri',emissiveFactor=[.067,.039,.018],
                         pbrMetallicRoughness=dict(metallicFactor=.08,roughnessFactor=.21))])

if __name__=='__main__':uret()
