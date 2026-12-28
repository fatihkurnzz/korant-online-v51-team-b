# uzmanlık uzmanlık: temel oyun ile kollar, aynı tohumlar
from bak2 import *
AD=dict(sur='Sur Bekçisi',yaran='Zırh Yaran',agu='Ağu Ustası',nisanci='Keskin Nişancı',otaci='Otacı',bozan='Büyübozan',alaz='Alazcı',boran='Boran Bilgesi')
def yen(R,a,b,yer=None): return sum(sum(x[5]=='0' and a<=int(x[1])<b and (yer is None or x[2]==yer) for x in r['sefer']) for r in R)/max(1,len(R))
def ilk1(R,a): q=[next((x for x in r['sefer'] if x[2]==a),None) for r in R]; q=[x for x in q if x]; return f"{sum(x[5]!='0' for x in q)}/{len(q)}"
def s45(R):
    t=al=0; bit=[]; kaz=[]
    for r in R:
        a=[x for x in r['set'] if x[3]=='45' and x[4].startswith('w:') and 'shield' not in x[4]]
        kaz+=[float(x[8]) for x in a if x[2]=='AL' and x[8]!='uzmanlık kullanmaz']; al+=any(x[2]=='AL' and x[8]!='uzmanlık kullanmaz' for x in a)
        T=[x for x in a if x[2]=='TAK']; C=[x for x in a if x[2]=='CIKAR']
        if T: t+=1; bit.append(int(C[-1][1]) if len(C)>=len(T) else max(r['sv']))
    return dict(tak=t,al=al,bit=med(bit) if bit else None,kaz=med(kaz) if kaz else None)
def G(R,C,k):
    L=[ilk(r,k,'guc')-ilk(c,k,'guc') for r in R for c in C if (c['y'],c['t'])==(r['y'],r['t']) and ilk(r,k,'guc') and ilk(c,k,'guc')]; return yuzde(st.mean(L)) if L else None
f=lambda v,b='.1f': '-' if v is None else format(v,b).replace('.',',')
def tablo(A,T,ad):
    print('\n==',ad)
    for y in Y+['hepsi']:
        R=[r for r in A if y in(r['y'],'hepsi')]; C=[r for r in T if y in(r['y'],'hepsi') and any((r['y'],r['t'])==(q['y'],q['t']) for q in R)]
        if not R: continue
        a,b=s45(C),s45(R); w=collections.Counter(tur(ilk(r,65,'esya').get('wr')) for r in R if ilk(r,65,'esya'))
        print(f"{AD.get(y,'HEPSİ'):15s} n{len(R)} | 45 silahı {a['tak']}/{a['al']}→{b['tak']}/{b['al']} çıkardığı Sv {f(b['bit'],'.0f')} kazanç {f(a['kaz'])}→{f(b['kaz'])} | yenilgi 1-19 {f(yen(C,0,20))}→{f(yen(R,0,20))}, 20+ {f(yen(C,20,99))}→{f(yen(R,20,99))} | Kurtadam ilk {ilk1(C,'1-25')}→{ilk1(R,'1-25')} | güç% Sv10 {f(G(R,C,10),'+.0f')} 15 {f(G(R,C,15),'+.0f')} 20 {f(G(R,C,20),'+.0f')} 30 {f(G(R,C,30),'+.0f')} 40 {f(G(R,C,40),'+.0f')} 45 {f(G(R,C,45),'+.0f')} 50 {f(G(R,C,50),'+.0f')} 65 {f(G(R,C,65),'+.0f')} | dk20 {f(med([ilk(r,20,'dk') for r in C]),'.0f')}→{f(med([ilk(r,20,'dk') for r in R]),'.0f')} dk65 {f(med([ilk(r,65,'dk') for r in C]),'.0f')}→{f(med([ilk(r,65,'dk') for r in R]),'.0f')} | Sv65 elde {dict(w)}")
if __name__=='__main__':
    T=oku('setli')
    for k in sys.argv[1:]:
        A=oku2(k)
        if A: tablo(A,T,k)
