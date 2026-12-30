# 1den65e_kesif8.md: sayılar ham dosyadan, yorum cümleleri yorum_k8.py içinde elle
import sys; sys.path.insert(0,'/tmp/claude-0/s/333146627877/scratchpad/oynanis/kesif8')
from ortak_k8 import *
A,H,F=[okuk(k,YENI) for k in('birik','hic','serbest')]; EA,EH,EF=[okuk(k,ESKI) for k in('birik','hic','serbest')]
assert [len(x) for x in(A,H,F,EA,EH,EF)]==[32,16,16]*2; kural(A,H,F)
UST,EKS,RET,BOS=kesgun(A+H+F); assert UST==480 and RET==0,(UST,RET)
A2=[r for r in A if r['t'] in '12']; w=lambda Z,k,a:med([sv(r,k)[a] for r in Z])
o_=lambda Z,k,a:mn([sv(r,k)[a] for r in Z])
def ozett():
    s=[]
    for y in Y+['hepsi']:
        R=g(A,y); s.append([AD.get(y,'Hepsi'),ar(b100(R)[0])+'. gün, Sv '+ar(b100(R)[1]),f"{w(R,50,'gun'):.0f}. gün",ar([sv(r,65)['gun'] for r in R])+'. gün',f(w(R,65,'dk')/60),f(mn([yen(r,1,50) for r in R])),f(mn([yen(r,50,66) for r in R]),'.0f'),f(w(R,49,'akce')/1e6),f(w(R,65,'akce')/1e6)])
    return tb(['Uzmanlık','100 bölümün bittiği an','Sv 50','Sv 65','Sv 65’e oynanan saat','Yenilgi, Sv 1–49','Yenilgi, Sv 50–65','Para Sv 49 (milyon)','Para Sv 65 (milyon)'],s)
def farkt():
    s=[]
    for y in Y+['hepsi']:
        R,Q=g(A,y),g(EA,y); a,b=kes(Q),kes(R)
        s.append([AD.get(y,'Hepsi'),ok(a['para']/1000,b['para']/1000,'.0f'),ok(o_(Q,49,'akce')/1e6,o_(R,49,'akce')/1e6),ok(o_(Q,65,'akce')/1e6,o_(R,65,'akce')/1e6),ok(mn([sv(r,50)['gun'] for r in Q]),mn([sv(r,50)['gun'] for r in R])),ok(mn([sv(r,65)['gun'] for r in Q]),mn([sv(r,65)['gun'] for r in R])),ok(o_(Q,65,'dk')/60,o_(R,65,'dk')/60),im(yz(gm(R,65),gm(Q,65)))])
    return tb(['Uzmanlık','Keşif parası (bin)','Para Sv 49 (milyon)','Para Sv 65 (milyon)','Sv 50 günü','Sv 65 günü','Oynanan saat','Sv 65’te güç farkı'],s)
def karst():
    s=[]
    for y in Y+['hepsi']:
        R,Q,Z=g(A2,y),g(H,y),g(F,y); a,b=yb(R),yb(Q)
        s.append([AD.get(y,'Hepsi'),im(yz(gm(R,65),gm(Q,65))),im(yz(gm(Z,65),gm(Q,65))),f"{b[1]:.0f} → {a[1]:.0f}",f"%{b[0]:.0f} → %{a[0]:.0f}",f"%{md(Q)} → %{md(R)}",ok(mn([sv(r,65)['gun'] for r in Q]),mn([sv(r,65)['gun'] for r in R]))])
    return tb(['Uzmanlık','Güç: 50’den sonra yükselten','Güç: baştan yükselten','Yaman bossu, tur','Yaman bossunda kalan can','Meydan kazanma, Sv 50–64','Sv 65 günü'],s)
def orst():
    s=[]
    for y in Y+['hepsi']:
        R=g(A,y); D=[son65(r) for r in R]; o=lambda h:mn([orsay(d).get(h,[0,0])[0] for d in D]); v=lambda h:mn([orsay(d).get(h,[0,0])[1] for d in D])
        s.append([AD.get(y,'Hepsi'),f(mn([top(orsay(d)) for d in D]),'.0f'),*(f"{f(o(h))} / {f(v(h))}" if o(h) else '-' for h in(5,6,7)),f(mn([d['kay'][0] for d in D])),f(mn([d['kay'][1] for d in D])),f(mn([d['oh'][0] for d in D])/1000,'.0f')])
    return tb(['Uzmanlık','Toplam basış','+4 → +5 (deneme / tutan)','+5 → +6','+6 → +7','Yanan takılı eşya','Yanan yedek','Harç (bin akçe)'],s)
def kart_(y):
    R,Q=g(A,y),g(EA,y); D=[son65(r) for r in R]; L=yer(R); si=lambda k:esya(R,k,'wr')+(' · sol el: '+esya(R,k,'wl') if esya(R,k,'wl')!='boş' else '')
    s=[['Sv 65’e varış',ar([sv(r,65)['gun'] for r in R])+f". gün, {f(w(R,65,'dk')/60)} saat oyun"],['100 bölümü bitirdiği an',ar(b100(R)[0])+'. gün, Sv '+ar(b100(R)[1])],
       ['Yenilgi, Sv 1–49 (karakter başına)',f"{f(mn([yen(r,1,50) for r in R]))} (eski kuralda {f(mn([yen(r,1,50) for r in Q]))})"],['En çok yenildiği boss (4 karakterde toplam)',', '.join(f'{a}: {n}' for a,n in L) or 'yok'],
       ['Silah, Sv 49',si(49)],['Silah, Sv 65',si(65)],['Zırhın ortalama artısı, Sv 49 → Sv 65',f"+{f(arti(R,49,'z'))} → +{f(arti(R,65,'z'))}"],['Güç artışı, Sv 49 → Sv 65',im(yz(gm(R,65),gm(R,49)))],
       ['Yükseltme: basış, yanan eşya',f"{f(mn([top(orsay(d)) for d in D]),'.0f')} basış, {f(mn([d['kay'][0]+d['kay'][1] for d in D]))} eşya yandı ({f(mn([d['kay'][0] for d in D]))} takılı)"],
       ['Para, Sv 49 → Sv 65',f"{f(w(R,49,'akce')/1e6)} → {f(w(R,65,'akce')/1e6)} milyon"],['Keşiften gelen para',f"{kes(R)['para']/1000:.0f} bin (eski kuralda {kes(Q)['para']/1000:.0f} bin)"],
       ['Çetin ve Yaman',f"{kad(R,'C').split(',')[0]} ve {kad(R,'Y').split(',')[0]} karakter bitirdi"+(', yenilgisiz' if not any(x[5]=='0' and x[2][0] in 'CY' for r in R for x in r['sefer']) else f", {sum(x[5]=='0' and x[2][0] in 'CY' for r in R for x in r['sefer'])} yenilgi")]]
    return tb(['Konu','Sonuç'],s)
AN=[('Seri savaş (geçilmiş bölümleri tekrar)',['seri','tekrar']),('Boss savaşları',['gunluk-boss','sinir-boss']),('Bölümleri ilk kez geçmek',['sinir-mob','sinir-gate']),('Mühür',['muhur']),('Keşif',['kesif.claim']),('Maden (taş satışı)',['mine.trade']),('Eşya satışı',['item.sell']),('Avcı Seferi',['avci','avci.pick']),('Posta',['mail.claim']),('Ocak zindanı',['ocak'])]
G_,HH=gelir(A); GE,HE=gelir(EA); gt,ge=sum(G_.values()),sum(GE.values()); T=lambda G,k:sum(G[x] for x in k)
hep=[k for _,K_ in AN for k in K_]
gelirt=tb(['Kaynak','Eski kural (bin akçe)','8 saat kuralı (bin akçe)','Yeni pay'],[[a,f(T(GE,k)/1000,'.0f'),f(T(G_,k)/1000,'.0f'),f"%{100*T(G_,k)/gt:.0f}"] for a,k in AN]+[['Kalanlar',f((ge-T(GE,hep))/1000,'.0f'),f((gt-T(G_,hep))/1000,'.0f'),f"%{100*(gt-T(G_,hep))/gt:.0f}"],['**Toplam**',f(ge/1000,'.0f'),f(gt/1000,'.0f'),'']])
cift_=[(r,e) for r in A for e in EA if (r['y'],r['t'])==(e['y'],e['t'])]; assert len(cift_)==32
tum=[int(x[1]) for r in A for x in r['sefer'] if x[5]=='0']; tumE=[int(x[1]) for r in EA for x in r['sefer'] if x[5]=='0']; assert max(tum)<=38
sri=sum(d['s'].get('seri',[0,0])[0]-d['s'].get('seri',[0,0])[1] for r in A for d in r['gun']); assert all(d['sefer']==100 for r in A for d in r['gun'][:-1])
G65=lambda Z:collections.Counter(sv(r,65)['gun'] for r in Z); hd=[son65(r) for r in A]; harc=mn([d['oh'][0] for d in hd])/1000; kzo=mn([d['ohKoz'] for d in hd])/1000; pz=lambda R:mn([son65(r)['oh'][1] for r in R])/1000
y7=[r for r in H if any(v[1]>=6 for v in r['gun'][-1]['esya'].values())]; hyen=sum(yen(r,50,66) for r in H); hbit=sum(r['gun'][-1]['sinir']=='bitti' for r in H)
EN50=min(d['akce'] for r in A for d in r['gun'] if d['sv']>=50); NG=sum(len(r['gun'][-1]['kesGun']) for r in A); EK=[v for r in A for v in r['gun'][-1]['kesGun'].values() if v<480]; assert set(EK)<={420}
def ks(q,h): return tuple(sum(r['gun'][-1][q].get(str(h),[0,0])[i] for r in A+F) for i in(1,0))
k6,k7=ks('ors',6),ks('ors',7)
assert hbit==16 and hyen==0 and all(max(v[1] for v in r['gun'][-1]['esya'].values())==7 for r in y7)
if __name__=='__main__':
    from yorum_k8 import YR; K8='/tmp/claude-0/s/333146627877/scratchpad/oynanis/kesif8/'; m=open(K8+'taslak_k8.md').read()
    m=m.replace('@KARTLAR@','\n\n'.join(f"## {SIN[y]}: {AD[y]}\n\n{YR[y]}\n\n{kart_(y)}" for y in Y)); m=re.sub(r'\{\{(.+?)\}\}',lambda x:str(eval(x[1],globals())),m)
    assert not bul,bul; open(K8+'1den65e_kesif8.md','w').write(m); print(m[:16000])
