# nitelik puanı deneyi: yetenekler ve ağaç oyunun hazır kurulumuyla aynı, yalnız puanlar değişik (can2: 2/3 Can, ana2: 2/3 ana özellik + 1/3 Can, can3: hepsi Can)
DN=[('can2','2/3 Can'),('ana2','2/3 ana, 1/3 Can'),('can3','hepsi Can')]
DG={z:(rd('gen','gndog_pvp_'+z),rd('gen','gndog_pve_'+z)) for z,_ in DN}
def pzor(z,kol,y,yer): return [float(r['w']=='A') for r in DG[z][1] if r['a']==y and r['A']['kol']==kol and r['sv']==65 and any(r['yer'].startswith(q) for q in yer)]
def baz(y,yer): return pzor('can2',0,y,yer)
def dgp(z,y,sv=None):
    v=[]
    for r in DG[z][0]:
        a,b=r['A']['kol'],r['B']['kol']
        if sv and r['sv'] not in sv: continue
        if r['a']==y and (a,b)==(1,0): v.append(sk(r))
        if r['z']==y and (b,a)==(1,0): v.append(1-sk(r))
    return v
def dgb(y):
    v=[]
    for r in DG['can2'][0]:
        if r['A']['kol']==0==r['B']['kol']:
            if r['a']==y: v.append(sk(r))
            if r['z']==y: v.append(1-sk(r))
    return v
KU=('kule80','kule90','kule100')
if any(DG[z][1] for z,_ in DN):
    say('puan 1e1',[r for z,_ in DN for r in DG[z][0] if z=='can2' or r['A']['kol'] or r['B']['kol']]); say('puan pve',[r for z,_ in DN for r in DG[z][1] if z=='can2' or r['A']['kol']])
    t_puanpve=tab(['Sv 65, Yaman bölümleri','Hazır kurulum']+[a for _,a in DN],[[TA[y],P(baz(y,('yaman',)))]+[P(pzor(z,1,y,('yaman',))) for z,_ in DN] for y in Y])
    t_puanpvp=tab(['1\'e 1, rakip hazır kurulumla','Hazır']+[a for _,a in DN],[[TA[y],P(dgb(y))]+[P(dgp(z,y)) for z,_ in DN] for y in Y])
