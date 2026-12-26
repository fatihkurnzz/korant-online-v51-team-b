# Artı sınırı +10'dan +9'a indikten sonra yalnız +10 geçen ölçümler yeniden koştu (zz/ham); öbür satırlar olduğu gibi kalır.
# ham_arti10/ = artı sınırı +10'ken ölçülen hâl (dokunulmaz), ham/ = bugünkü hâl. Aynı karakterler ve tohumlar.
import json,glob,os,shutil,collections,re
os.makedirs('ham_arti10',exist_ok=True); ozet={}
def al(n):
    e=f'ham_arti10/{n}'
    if not os.path.exists(e): shutil.copy2(f'ham/{n}',e)
    return [l for l in open(e) if l.strip()]
def yaz(n,L): open(f'ham/{n}','w').writelines(L)
KIM=('b','sv','a','z','y','yer','tur','A','B')
kim=lambda r:tuple(r.get(k) for k in KIM)
# 1) donanım adına göre: eski ust / normal10 satırları çıkar, yenileri girer; iş listesi birebir aynı olmalı
for n,B in(('dnpvp',('ust',)),('dnpvp_ara',('ust',)),('dnfark',('ust','normal10')),('dnfark_ek',('normal10',)),('dnfark_n10e',('normal10',)),('dnfark_n10e_ek',('normal10',)),('dngrup',('ust',)),('dnpve',('ust',)),('dnpve_zor',('ust',))):
    e=collections.Counter(); y=collections.Counter()
    for s in range(4):
        f=f'{n}_{s}.jsonl'; E=al(f); N=[l for l in open(f'zz/ham/{f}') if l.strip()]
        kal=[]
        for l in E:
            r=json.loads(l)
            if r['b'] in B: e[kim(r)]+=1
            else: kal.append(l)
        for l in N: r=json.loads(l); assert r['b'] in B,(n,r['b']); y[kim(r)]+=1
        yaz(f,kal+N)
    assert e==y,(n,sum(e.values()),sum(y.values()),list((e-y).items())[:3],list((y-e).items())[:3]); ozet[n]=sum(y.values())
# 2) aynı iş listesiyle tümü yeniden: +10 olmayan satırlar birebir aynı çıkmalı
for n,on in(('dnkac',lambda r:r['art']==10),('dnkac_sifir',lambda r:r['art']==10),('esya_e',lambda r:r['d'] in('arti10','zirharti10','silaharti10')),('dnacc',lambda r:r['b']=='ust'),('dnbirim',lambda r:r['b']=='ust')):
    t=ayni=fark=0
    for f in sorted(os.path.basename(x) for x in glob.glob(f'zz/ham/{n}_[0-9].jsonl')):
        E=al(f); N=[l for l in open(f'zz/ham/{f}') if l.strip()]; assert len(E)==len(N),(f,len(E),len(N))
        for a,b in zip(E,N):
            r=json.loads(b); t+=1
            if on(r): fark+=a!=b
            else: assert a==b,(f,a[:200],b[:200]); ayni+=1
        yaz(f,N)
    assert t; ozet[n]=(t,'aynı kalan',ayni,'+10 satırlarında değişen',fark)
# 3) kontrol: artısı +9'u geçmeyen deneyler birebir aynı
for n in('dnpvp_s20','dnfark_parca'):
    t=0
    for s in range(4):
        a=open(f'ham/{n}_{s}.jsonl').read(); assert a==open(f'zz/ham/{n}_{s}.jsonl').read(),(n,s); t+=a.count('\n')
    ozet[n]=(t,'kontrol, hepsi aynı')
for k,v in ozet.items(): print(k,v)
