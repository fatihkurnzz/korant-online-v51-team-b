"""Yaratık zırhları için çıkıntılı plaka geometrisi ve tekrarsız ek yeri olan yüzey deseni."""
import numpy as np
from math import pi,sin,cos
from savas_agi import v,unit,rgb

def kabartma(points,colors,joints,indices):
    # Ön kenar çatallı, arka uç sivri. Kenar, ana yüzey ve kaburga ayrı renklendirilir.
    def plaka(b,c,n,d,w,l,h,renk):
        ink,low,base,hi,rim=renk
        u=unit(n)
        x=unit(np.cross(d,u))
        z=unit(np.cross(u,x))
        assert np.linalg.norm(x)>.999
        shape=[(0,-1.23,.57),(.42,-.75,.45),(.95,-.57,.29),(.87,.014,.08),(.73,.64,-.13),
               (.29,.78,-.12),(0,.93,-.11),(-.29,.78,-.12),(-.73,.64,-.13),(-.87,.014,.08),
               (-.95,-.57,.29),(-.42,-.75,.45)]
        def add(p,col,factor=1.):
            points.append(p);colors.append(rgb(col)*factor);joints.append([b,0,0,0])
        def tri(a,b,c):indices[0].extend((a,b,c))
        start=len(points)
        add(c-h*.66*u,ink)
        N=len(shape)
        for row,(s,depth,col) in enumerate([(.86,-.51,ink),(1,-.17,low),(.94,.008,rim),(.83,.046,hi),(.731,.083,base),(.64,.247,base),(.281,.421,hi)]):
            q=len(points)
            for i,(px,pz,level) in enumerate(shape):
                y=level*(.91 if row<5 else .44)+depth+.093*(1-abs(px))+.045*sin(i*2.375)
                pos=c+x*(w*px*s)+z*(l*pz*s)+u*h*y
                add(pos,col,.69+.29*cos(2*pi*i/N)+.14*(i%2))
            for i in range(N):
                a=q+i;k=q+(i+1)%N
                if row==0:tri(start,k,a)
                else:tri(a-N,k-N,k);tri(a-N,k,a)
        add(c+u*h*.68-z*.061*l,hi)
        for i in range(N):tri(q+i,q+(i+1)%N,q+N)
    return plaka

def doku(tip):
    # Hareket sırasında desen kaymasın diye UV dinlenme pozuna bağlanır.
    # Gri renk haritası, modelin köşe renkleri ve temas gölgesiyle çarpılır.
    import zlib,struct,binascii
    n=256
    y,x=np.mgrid[0:n,0:n]/n
    def dalga(f,g):return np.sin(2*pi*(x*f+y*g))
    tane=dalga(11,4)*.35+dalga(-17,23)*.29+dalga(26,7)*.22+dalga(-8,33)*.14
    hat=dalga(3,-2)+.48*dalga(4,7)+.13*dalga(9,-8)+.27*tane
    tas=np.abs(hat-.091*tane)
    oyuk=np.exp(-tas*tas*83.)
    vurgu=np.exp(-abs(hat-.216)*12)
    bosluk=np.abs(dalga(17,-1)+.65*dalga(22,5)+.12*tane)
    if tip=='kircil':
        # Kısa, kırık tüyler. Taş çatlağı ve uzun akış izleri postta kullanılmaz.
        strand=sum(dalga(39+((i*29)%68),((13*i)%37)-18)*
                   (1+.49*dalga(6+i%11,19+i%18)) for i in range(27))
        taban=205+4.75*strand+6*dalga(4,7)+8*tane+7*dalga(7,-4)
        oyuk=vurgu=0
    elif tip=='post':
        # Eğri kıl demetleri. Açık aralar altında daha koyu dip tüyü görünür.
        akim=.058*dalga(1,2)+.025*dalga(-2,3)+.011*dalga(2,6)
        demet=2*pi*(x+akim)
        tel=np.sin(49*demet+4*dalga(3,5))+.53*np.sin(73*demet+3*dalga(8,-4))
        taban=192+18*dalga(9,4)+16*dalga(4,-6)+13*hat+31*tel+15*np.sin(24*demet)
    elif tip=='agac':
        taban=199+29*np.sin(2*pi*(x*21+hat*.86))+13*tane+18*dalga(8,-2)
    elif tip=='metal':
        taban=219+10*tane+9*dalga(4,5)+8*dalga(3,-5)
    else:
        taban=214+19*tane+9*dalga(8,9)+13*dalga(4,-3)
    data=taban-52*oyuk+28*vurgu-33*np.exp(-bosluk*8.)+8*dalga(37,29)
    pixels=np.clip(np.rint(data),69,255).astype('uint8')
    def u(i):return struct.pack('>I',i)
    def block(tag,src):return u(len(src))+tag+src+u(binascii.crc32(tag+src))
    raw=b''.join(bytes([0])+row.tobytes() for row in pixels)
    return b'\x89PNG\r\n\x1a\n'+block(b'IHDR',u(n)+u(n)+bytes((8,0,0,0,0)))+block(b'IDAT',zlib.compress(raw,8))+block(b'IEND',b'')

def kapla(tip,pos,doc,attr,data,buf,malzemeler):
    uv=(pos@np.array([[1.,.13],[-.11,.94],[.571,-.617]]))*(1.12 if tip=='agac' else 1.67)
    attr['TEXCOORD_0']=data(uv,'VEC2')
    png=doku(tip)
    idx=len(doc['bufferViews'])
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(png)))
    buf.extend(png);buf.extend(bytes(-len(buf)%4))
    doc['images']=[dict(name=tip,bufferView=idx,mimeType='image/png')]
    doc['samplers']=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)]
    doc['textures']=[dict(sampler=0,source=0)]
    for m in malzemeler:m['pbrMetallicRoughness']['baseColorTexture']=dict(index=0)
