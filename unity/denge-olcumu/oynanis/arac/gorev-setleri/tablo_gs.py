import sys; sys.path.insert(0,'/dev/shm/k/oy_gs')
from sinif import *
AD={'sur':'Sur Bekçisi (tank)','yaran':'Zırh Yaran (balta)','agu':'Ağu Ustası (hançer)','nisanci':'Keskin Nişancı (yay)','otaci':'Otacı (güçlendirici)','bozan':'Büyübozan (zayıflatıcı)','alaz':'Alazcı (ateş)','boran':'Boran Bilgesi (yıldırım)'}
v=lambda x,n=1:(f'{x:.{n}f}' if x==x else '-').replace('.',',')
def T(b,s): return '\n'.join(['| '+' | '.join(b)+' |','|'+'---|'*len(b)]+['| '+' | '.join(map(str,x))+' |' for x in s])
A=oku('setli');C=oku('setsiz'); g=lambda Q,y:[r for r in Q if r['y']==y]
sa=lambda d:(f'{round(d)} dk' if d<100 else f'{v(d/60)} saat')
def ye(Q,lo=0,hi=99): return st.mean([sum(1 for x in r['sefer'] if x[5]=='0' and lo<=int(x[1])<hi) for r in Q])
print('## hız'); print(T(['']+[f'Sv {k}' for k in(15,20,30,40,50,65)]+['65. seviye günü'],[[AD[y]]+[f"{sa(med([ilk(r,k,'dk') for r in g(A,y)]))} / {sa(med([ilk(r,k,'dk') for r in g(C,y)]))}" for k in(15,20,30,40,50,65)]+[f"{v(med([ilk(r,65,'gun') for r in g(A,y)]),0)} / {v(med([ilk(r,65,'gun') for r in g(C,y)]),0)}"] for y in Y]))
print('## yenilgi'); print(T(['','Sv 1–19','Sv 20–29','Sv 30–39','Sv 40+','Toplam'],[[AD[y]]+[f"{v(ye(g(A,y),*k))} / {v(ye(g(C,y),*k))}" for k in((1,20),(20,30),(30,40),(40,99),(0,99))] for y in Y]+[['**Ortalama**']+[f"**{v(ye(A,*k))} / {v(ye(C,*k))}**" for k in((1,20),(20,30),(30,40),(40,99),(0,99))]]))
print('## güç farkı'); G=lambda y,k:yuzde(st.mean([ilk(r,k,'guc') for r in g(A,y)])-st.mean([ilk(r,k,'guc') for r in g(C,y)]))
K=(10,15,20,25,30,35,40,45,50,60,65); print(T(['']+[f'Sv {k}' for k in K],[[AD[y]]+[f'%{round(G(y,k)):+d}' for k in K] for y in Y]))
print('## takılı parça (13 yuvadan), setli'); print(T(['Set']+[f'Sv {k}' for k in(5,10,15,20,25,28,30,35,40,45,50,60,65)],[[f'{s}']+[v(st.mean([ilk(r,k,'set')[i] for r in A])) for k in(5,10,15,20,25,28,30,35,40,45,50,60,65)] for i,s in enumerate((15,25,45))]))
i3=[]
for i,s in enumerate((15,25,45)):
    il=[min(int(x[1]) for x in r['set'] if x[2]=='AL' and x[3]==str(s)) for r in A]; so=[max(int(x[1]) for x in r['set'] if x[2]=='AL' and x[3]==str(s)) for r in A]
    top=[max(q['set'][i] for q in r['sv'].values()) for r in A]; ad=[len([1 for x in r['set'] if x[2]=='AL' and x[3]==str(s)]) for r in A]
    i3.append([s,f'{min(il)}–{max(il)}',f'{med(so):.0f} ({min(so)}–{max(so)})',f'{v(st.mean(top))} (en az {min(top)}, en çok {max(top)})',f'{min(ad)}–{max(ad)}'])
print('## set geliş'); print(T(['Set','İlk parça Sv','Son parça Sv','Aynı anda en çok takılı','Verilen parça'],i3))
print('## silah')
for y in Y:
    for s in(15,25,45):
        al=[(r['t'],int(x[1]),x[5],x[8]) for r in g(A,y) for x in r['set'] if x[2]=='AL' and x[3]==str(s) and sil(x[4])]; w=[(b,a_,e,n) for r in g(A,y) for b,a_,e,n in omur(r,s,sil) if e>a_]
        ku=[a for a in al if a[3][0]!='u']; print(y,s,'kullanabildiği',len(ku),'/',len(al),{a[2] for a in ku},'kazanç',[a[3] for a in ku],'giyen karakter',len({r['t'] for r in g(A,y) if any(e>a_ for b,a_,e,n in omur(r,s,sil))}),'süre',[(a_,e) for _,a_,e,_ in w],'yerine',[n for *_,n in w])
print('## eşsiz silahın kaynağı: Sv 40ta eldeki silah'); 
for ad,Q in(('setli',A),('setsiz',C)): print(ad,collections.Counter((r['y'],)+tuple(ilk(r,40,'esya').get('wr',['-',0])[:2]) for r in Q))
print('## son'); 
def son(Q,y):
    d=[r['gun'][-1] for r in g(Q,y)]; return [collections.Counter('+%d'%x['esya'].get('wr',['',0])[1] for x in d),round(st.mean([st.mean([x['esya'][s][1] for s in('helm','chest','legs','gloves','boots') if s in x['esya']]) for x in d]),1),round(st.mean([x['kay'][0] for x in d]),1),round(st.mean([x['kay'][1] for x in d]),1),round(med([x['akce'] for x in d])/1e6,1),round(st.mean([x['guc'] for x in d]))]
for y in Y: print(y,son(A,y),'|',son(C,y))
t=collections.Counter(o[2] for r in A for o in r['olay']); print('olay türleri',t)
h=[r for r in A+C if any('oldaş' in o[3] for o in r['olay'])]; print('hayvanlı',len(h))
print('60 altı oyuncu basışı',{(q,tuple(map(sum,zip(*[d[q] for r in Q for d in [r['gun'][-1][k]] if q in d] or [(0,0)])))) for Q in(A,C) for k in('ors','orsK') for q in('7','8','9')})
