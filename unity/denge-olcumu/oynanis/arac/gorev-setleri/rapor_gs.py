import sys,io,contextlib,json,html as H_,re
sys.path.insert(0,'/dev/shm/k/oy_gs')
with contextlib.redirect_stdout(io.StringIO()): from tablo_gs import *
B='/dev/shm/k/oy_gs/'
t_hiz=T(['']+[f'Sv {k}' for k in(15,20,30,40,50,65)],[[AD[y]]+[f"{sa(med([ilk(r,k,'dk') for r in g(A,y)]))} / {sa(med([ilk(r,k,'dk') for r in g(C,y)]))}" for k in(15,20,30,40,50,65)] for y in Y])
ar=((1,20),(20,30),(30,40),(40,99),(0,99))
t_yenilgi=T(['','Sv 1–19','Sv 20–29','Sv 30–39','Sv 40+','Toplam'],[[AD[y]]+[f"{v(ye(g(A,y),*k))} / {v(ye(g(C,y),*k))}" for k in ar] for y in Y]+[['**Ortalama**']+[f"**{v(ye(A,*k))} / {v(ye(C,*k))}**" for k in ar]])
K=(10,15,20,25,30,35,40,45,50,60,65); isr=lambda x:f'%{x}' if x>=0 else f'-%{-x}'
t_guc=T(['']+[f'Sv {k}' for k in K],[[AD[y]]+[isr(round(G(y,k))) for k in K] for y in Y])
SV=(5,10,15,20,25,28,30,35,40,45,50,60,65)
t_takili=T(['Set']+[f'Sv {k}' for k in SV],[[f'{s} seti']+[v(st.mean([ilk(r,k,'set')[i] for r in A])) for k in SV] for i,s in enumerate((15,25,45))])
t_gelis=T(['Set','İlk parça','Son parça (ortanca)','Son parça (en geç)','Aynı anda en çok takılı'],[[f'{x[0]} seti','Sv '+x[1].split('–')[0]+('–'+x[1].split('–')[1] if x[1].split('–')[0]!=x[1].split('–')[1] else ''),'Sv '+x[2].split(' ')[0],'Sv '+x[2].split('–')[1].rstrip(')'),x[3].split(' ')[0]] for x in i3])
# parça türleri
ptur=lambda b:'silah' if sil(b) else 'kalkan' if b.startswith('w:') else 'zırh' if b[0]=='a' else 'takı'
P=collections.defaultdict(list)
for r in A:
    for x in r['set']:
        if x[2]=='AL' and not x[8].startswith('uzm') and x[8]!='NaN': P[(x[3],ptur(x[4]))].append(float(x[8]))
tk=collections.defaultdict(list)
for r in A:
    for o in r['olay']:
        if o[2]=='takim':
            m=re.search(r'\+%([\d.]+)',o[3]); l=int(o[1]); tk['25' if l<=24 else '45' if l<=42 else '-'].append(float(m[1]))
yz=lambda x:f"%{v(x)}" if x>=0 else f"-%{v(-x)}"
t_parca=T(['Set','Bir takı','Bir zırh parçası, tek başına','Zırhlar takım olarak','Silah','Kalkan (Şifacı)'],[[f'{s} seti',yz(med(P[(s,'takı')])),yz(med(P[(s,'zırh')])),(yz(med(tk[s])) if s in tk else '–'),yz(med(P[(s,'silah')])),yz(med(P[(s,'kalkan')]))] for s in('15','25','45')])
# silah tablosu
sat=[];top_={}
for y in Y:
    h=[AD[y]]
    for s in(15,25,45):
        al=[x[8] for r in g(A,y) for x in r['set'] if x[2]=='AL' and x[3]==str(s) and sil(x[4])]; ku=[a for a in al if a[0]!='u']
        if not ku: h.append('denenmedi (kalkanlı)'); continue
        gi={r['t']:[(a_,e) for _,a_,e,_ in omur(r,s,sil) if e>a_] for r in g(A,y)}; gi={k:q for k,q in gi.items() if q}
        z=top_.setdefault(s,[0,0]); z[1]+=4; z[0]+=len(gi)
        h.append(f"{len(gi)}/4"+(f", Sv {min(a for q in gi.values() for a,_ in q)}–{max(e for q in gi.values() for _,e in q)}" if gi else ', elindeki daha iyi'))
    sat.append(h)
t_silah=T(['','15 silahı','25 silahı','45 silahı'],sat)
S_=lambda Q,q,i:st.mean([r['gun'][-1]['df'].get(q,[0,0,0,0])[i] for r in Q]); bn=lambda x:f'{round(x):,}'.replace(',','.')
sat=[(ad,f(A),f(C)) for ad,f in(('Örs harcaması (akçe)',lambda Q:bn(S_(Q,'anvil.upgrade',1))),('Pazar alışverişi (akçe)',lambda Q:bn(S_(Q,'market.buy',1))),('İksir (akçe)',lambda Q:bn(S_(Q,'npc.pot',1))),('Sv 65’te kalan akçe',lambda Q:bn(st.mean([r['gun'][-1]['akce'] for r in Q]))),('Yok olan takılı eşya',lambda Q:v(st.mean([r['gun'][-1]['kay'][0] for r in Q]))),('Yok olan yedek eşya',lambda Q:v(st.mean([r['gun'][-1]['kay'][1] for r in Q]))))]
t_para=T(['','Setli','Setsiz'],sat)
oz=lambda Q,q:[sum(r['gun'][-1]['ors'].get(q,[0,0])[i] for r in Q) for i in(1,0)]
t_ors=T(['Hedef','Şans','Setli, tutan / deneme','Setsiz, tutan / deneme'],[[f'+{q}',f'%{s}']+['%d / %d'%tuple(oz(Q,q)) for Q in(A,C)] for q,s in(('4',80),('5',70),('6',60))])
if __name__=='__main__':
    s=open(B+'rapor_gs.taslak.md').read()
    for k in re.findall(r'\{(t_\w+)\}',s): s=s.replace('{'+k+'}',globals()[k])
    open(B+'1den65e_gorev_setleri.md','w').write(s); print(top_); print(s)
