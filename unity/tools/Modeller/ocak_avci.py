"""Ocak izcisinin kapüşonu, teni, dövme bakır ve yıpranmış deri donanımı."""
import math

def renkler(ad, v):
    if ad=='Body':
        # Bu içe aktarımda Body, iki çizme ile diz kapaklarıdır.
        return [(.27,.135,.075) if y<.38 else (.58,.29,.105) for x,y,z in v]
    if ad=='Head_Hands':
        def renk(x,y,z):
            if abs(x-.015)>.35:
                return (.22,.51,.114)
            if .124<y<.17 and z<.112 and abs(abs(x-.015)-.033)<.019:
                return (.89,.65,.32)
            return (.23,.60,.11)
        return [renk(*p) for p in v]
    if ad!='Lower_Armor':
        raise ValueError(ad)
    def renk(x,y,z):
        kenar=abs(x-.015)
        if y>.686 and kenar<.20:
            return (.88,.30,.205)
        if kenar>.476:
            return (.052,.031,.024)
        if y>.414 and kenar>.15:
            return (.38,.172,.075)
        if y<-.23:
            return (.41,.085,.047)
        if y<.093:
            return (.44,.219,.093)
        return (.217,.103,.056)
    return [renk(*p) for p in v]

def disler(g,yaz,skin):
    """Çene köşelerine ayrı fildişleri. Avuçlarla aynı yüz dokusunu değiştirme."""
    bas=next(i for i,j in enumerate(g['skins'][skin]['joints']) if g['nodes'][j]['name'].split(':')[-1]=='Head')
    v,n,c,t=[],[],[],[]
    for yon in (-1,1):
        kesit=[(.054,.095,.009),(.061,.112,.0078),(.069,.118,.0065),
               (.079,.119,.0045),(.089,.116,.0025),(.096,.114,.0005)]
        for i,(y,z,r) in enumerate(kesit):
            _,a,b=kesit[max(i-1,0)]
            _,d,e=kesit[min(i+1,len(kesit)-1)]
            h=math.atan2(e-b,d-a)
            for k in range(10):
                aci=2*math.pi*k/10
                dx=math.cos(aci)
                dy=-math.sin(h)*math.sin(aci)
                dz=math.cos(h)*math.sin(aci)
                j=len(v)
                v.append((.015+yon*(.027+.001*i)+dx*r,y+dy*r,z+dz*r))
                n.append((dx,dy,dz))
                c.append((.41+.084*i,.25+.106*i,.12+.097*i))
                if i:
                    m=j+1 if k<9 else j-9
                    t.extend([(j-10,j,m),(j-10,m,m-10)])
        a=len(v)-10
        for k in range(1,9):t.append((a,a+k+1,a+k))
    attrs={}
    for ad,dizi in [('POSITION',v),('NORMAL',n),('COLOR_0',c),('JOINTS_0',[(bas,0,0,0)]*len(v)),
                    ('WEIGHTS_0',[(1.,0.,0.,0.)]*len(v))]:
        a=yaz(dizi,'VEC'+str(len(dizi[0])),'H' if ad=='JOINTS_0' else 'f',ad=='POSITION')
        attrs[ad]=a
        g['bufferViews'][g['accessors'][a]['bufferView']]['target']=34962
    idx=yaz([(k,) for uc in t for k in uc],'SCALAR','H')
    g['bufferViews'][g['accessors'][idx]['bufferView']]['target']=34963
    mal=len(g['materials'])
    g['materials'].append(dict(name='Avci_Dis',pbrMetallicRoughness=dict(metallicFactor=.03,roughnessFactor=.58)))
    g['scenes'][0]['nodes'].append(len(g['nodes']))
    g['nodes'].append(dict(name='Avci_Cene',mesh=len(g['meshes']),skin=skin))
    g['meshes'].append(dict(name='Avci_Cene',primitives=[dict(attributes=attrs,indices=idx,material=mal)]))
