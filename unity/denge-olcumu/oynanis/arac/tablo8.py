# rapor tabloları: yeni/kosu (asıl), yeni/oto, yeni/comert, kosu (eski Örs)
import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/ayrinti8.py').read())
AD=dict(sur='Sur Bekçisi (tank)',yaran='Zırh Yaran (balta)',agu='Ağu Ustası (hançer)',nisanci='Keskin Nişancı (yay)',otaci='Otacı (güçlendirici)',bozan='Büyübozan (zayıflatıcı)',alaz='Alazcı (ateş)',boran='Boran Bilgesi (yıldırım)')
KIP={'psz':'h64'}|({k:v for k,v in {'oto':'h_oto','comert':'h_comert'}.items() if os.path.isdir(B+v)})
D={k:{y:oku(v,y) for y in Y} for k,v in KIP.items() if glob.glob(B+v+'/*.son.json')}
def h(k): return [(y,r) for y in Y for r in D[k][y]]
def bin_(n): return f"{int(round(n)):,}".replace(',','.')
def kisa(n): return f"{n/1e6:.1f} milyon".replace('.',',') if n>=1e6 else f"{round(n/1000)} bin"
def v1(x): return f"{x:.1f}".replace('.',',')
def tab(b,s): return '\n'.join(['| '+' | '.join(b)+' |','|'+'---|'*len(b)]+['| '+' | '.join(map(str,r))+' |' for r in s])
def ilk(r,sv): return next((g for g in r['gun'] if g['sv']>=sv),None)
SL=['wl','chest','legs','helm','gloves','boots']
def gunsv(k,y,sv): return m([ilk(r,sv)['gun'] for r in D[k][y]])
def t_hiz(k='yeni'): return tab(['']+[f'Sv {x}' for x in(20,30,40,50,60,65)]+['Seferi bitirme','Toplam süre'],[[AD[y]]+[f'{gunsv(k,y,x)}. gün' for x in(20,30,40,50,60,65)]+[f"{m([next(g['gun'] for g in r['gun'] if g['sinir']=='bitti') for r in D[k][y]])}. gün",f"{round(m([sum(g['dk'] for g in r['gun']) for r in D[k][y]])/60,1):g} saat".replace('.',',')] for y in Y])
def ors(k,al):
    O=collections.defaultdict(lambda:[0,0])
    for y,r in h(k):
        for q,v in r['gun'][-1].get(al,{}).items(): O[int(q)][0]+=v[0]; O[int(q)][1]+=v[1]
    return O
def topla(k):
    N=h(k); f=lambda i:[r['gun'][-1].get('kay',[0,0,0])[i] for y,r in N]
    return dict(n=len(N),takili=m(f(0),1),yedek=m(f(1),1),deger=m(f(2)),takiliT=sum(f(0)),yedekT=sum(f(1)),koz=m([sum(r['gun'][-1].get('koz',[0,0])) for y,r in N]),kozH=m([r['gun'][-1].get('koz',[0,0])[1] for y,r in N]),kozS=m([r['gun'][-1].get('koz',[0,0])[0] for y,r in N]),gorev=m([r['gun'][-1].get('hurda',[0,0])[0] for y,r in N]),gorevA=m([r['gun'][-1].get('hurda',[0,0])[1] for y,r in N]),
      akce=m([r['gun'][-1]['akce'] for y,r in N]),silah=collections.Counter(r['gun'][-1]['esya']['wr'][1] for y,r in N),zirh=collections.Counter(r['gun'][-1]['esya'][q][1] for y,r in N for q in SL if q in r['gun'][-1]['esya']),orsA=m([r['gun'][-1]['oh'][0] for y,r in N]),pazar=m([r['gun'][-1]['oh'][5] for y,r in N]),
      hp=m([r['gun'][-1]['hp'] for y,r in N]),bossy=round(st.mean([sum(1 for x in r['sefer'] if x[3]=='boss' and x[5]=='0') for y,r in N]),1),gun=m([ilk(r,65)['gun'] for y,r in N]),dk=m([sum(g['dk'] for g in r['gun']) for y,r in N]))
def duvar(k):
    T={}
    for y,r in h(k):
        den=collections.Counter()
        for x in r['sefer']:
            if x[3] not in('boss','gate'): continue
            den[x[2]]+=1
            if x[5]=='1': T.setdefault((x[2],x[6]),{}).setdefault(y,[]).append((den[x[2]],int(x[1]),float(x[7]),float(x[8])))
    return T
def artan(k): return {sv:(m([ilk(r,sv)['esya']['wr'][1] for y,r in h(k) if ilk(r,sv) and 'wr' in ilk(r,sv)['esya']]),round(st.mean([ilk(r,sv)['esya'][q][1] for y,r in h(k) if ilk(r,sv) for q in SL if q in ilk(r,sv)['esya']]),1)) for sv in(20,30,40,50,60,65)}
if __name__=='__main__' or True:
    if os.environ.get('GOSTER'):
        for k in D: print(k,topla(k)); print('  artı',artan(k))
        for k in('yeni','oto','comert'):
            if k in D:
                for al in('ors','orsK','orsG'): print(k,al,{f'+{q}':f'{v[1]}/{v[0]} %{100*v[1]/v[0]:.0f}' for q,v in sorted(ors(k,al).items())})
        print(t_hiz())
        for k in('yeni','eski'):
            T=duvar(k); L=sorted(T,key=lambda a:-st.mean([x[0] for v in T[a].values() for x in v]))[:10]
            for a in L: print(k,a,round(st.mean([x[0] for v in T[a].values() for x in v]),1),{y:v1(st.mean([x[0] for x in v])) for y,v in T[a].items()})
