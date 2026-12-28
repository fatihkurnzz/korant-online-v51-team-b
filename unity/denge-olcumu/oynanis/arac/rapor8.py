# 1'den 65'e közsüz oynanış (koz/an) + oynanmış karakterlerle savaşlar (savas/*.jsonl) raporu
import os; os.environ.pop('GOSTER',None); exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/tablo8.py').read())
KS=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişancı',otaci='Otacı',bozan='Bozan',alaz='Alazcı',boran='Boran'); LV=(20,30,40,50,60,65)
def J(ad): return [json.loads(l) for f in sorted(glob.glob(os.environ.get('SAV','/dev/shm/k/b6/et/')+f'{ad}_[0-9]*.jsonl')) for l in open(f)]
P=lambda l:f'%{round(100*st.mean(l))}' if l else '–'
O_=J('olay'); M_=J('meydan'); MD=J('meydanD'); TK=J('takim'); PV=J('pve'); NB=J('nobet')
T_=t_hiz('psz'); a_=topla('psz')
ON=ors('psz','ors'); t_ors=tab(['Hedef','Şans','Tutan / deneme'],[[f'+{q}',f'%{s}',f'{ON[q][1]}/{ON[q][0]}' if q in ON else 'denenmedi'] for q,s in((4,80),(5,70),(6,60),(7,30),(8,5),(9,2))])
def dag(l): return ', '.join(f'{n} × +{k}' for k,n in sorted(collections.Counter(l).items(),reverse=True))
def snf(y):
    R=D['psz'][y]; b=[x for r in R for x in r['sefer'] if x[3]=='boss']; g=[x for x in b if x[5]=='1']; md=[sum(q['s'].get('meydan',[0,0])[i] for r in R for q in r['gun']) for i in(0,1)]
    return [v1(round(st.median([sum(q["dk"] for q in r["gun"]) for r in R])/60,1)),v1((len(b)-len(g))/len(R)),bin_(st.mean([float(x[8]) for x in g])),f'%{round(100*md[1]/md[0])}',dag([r['gun'][-1]['esya']['wr'][1] for r in R]),v1(st.mean([r['gun'][-1]['esya'][q][1] for r in R for q in SL if q in r['gun'][-1]['esya']])),bin_(st.mean([r['gun'][-1]['hp'] for r in R]))]
t_sinif=tab(['','Toplam oyun (saat)','Boss yenilgisi','Boss savaşı (sıra)','Meydan galibiyeti','Son silahlar','Zırh artısı','Son can'],[[AD[y]]+snf(y) for y in Y])
EA=[('akin','Akın'),('baskin','Dünya Baskını'),('anit','Anıt Savaşı'),('sancak','Sancak Savaşı'),('hisar','Hisar'),('kusatma','Klan kuşatması'),('canli','Canlı Meydan'),('meydan-yapay','Meydan (yapay rakip)'),('nobet','Kristal Nöbeti, tek başına'),('yarik','Yarık'),('muhur','Mühür'),('yemin','Taş Yemini'),('ocak','Ocak'),('avci','Avcı Seferi'),('obaavi','Oba avı (klan)'),('kule','Kule')]
def ol(k,lv=None,y=None): return [r['w'] for r in O_ if r['kip']==k and r.get('w') is not None and (lv is None or r['lv']==lv) and (y is None or r['y']==y)]
t_etk=tab(['Etkinlik']+[f'Sv {l}' for l in LV],[[ad]+[(P(ol(k,l)) if ol(k,l) else 'kapalı') for l in LV] for k,ad in EA])
t_etks=tab(['Etkinlik']+[KS[y] for y in Y],[[ad]+[P(ol(k,None,y)) for y in Y] for k,ad in EA if k in('anit','sancak','hisar','kusatma','canli','meydan-yapay')])
def pv(lv,k,y): q=[r for r in PV if r['lv']==lv and str(r.get('yer',r.get('kip')))==k and r['y']==y]; return q
def kaz(r): return 1. if r['w'] in('A',1,True) else 0.
def bire(R,lv,y):
    v=[]
    for r in R:
        if lv and r['lv']!=lv: continue
        if r.get('hata'): raise Exception(r)
        s=.5 if r['w']=='D' else float(r['w']=='A')
        if r['y']==y: v.append(s)
        if r['z']==y: v.append(1-s)
    return v
t_1e1=tab(['']+[f'Sv {l}' for l in LV]+['Ortalama'],[[AD[y]]+[P(bire(M_,l,y)) for l in LV]+[P(bire(M_,None,y))] for y in Y])
def cift(R,lv,a,b):
    v=[]
    for r in R:
        if r['lv']!=lv: continue
        s=.5 if r['w']=='D' else float(r['w']=='A')
        if r['y']==a and r['z']==b: v.append(s)
        if r['y']==b and r['z']==a: v.append(1-s)
    return v
t_cift=tab(['Sv 65, satırdaki kazanıyor']+[KS[y] for y in Y],[[KS[a]]+[('–' if a==b else P(cift(M_,65,a,b))) for b in Y] for a in Y])
CF=[('sur','yaran'),('agu','nisanci'),('otaci','bozan'),('alaz','boran')]
def tak(kp,lv,a,b):
    v=[]
    for r in TK:
        if r['kip']!=kp or (lv and r['lv']!=lv): continue
        A,Z=r['A'].split('+'),r['B'].split('+'); s=.5 if r['w']=='D' else float(r['w']=='A')
        if a in A and b in Z: v.append(s)
        if b in A and a in Z: v.append(1-s)
    return v
t_4e4=tab(['Aynı yerde kim oynarsa takım kazanıyor','Savaş']+[f'Sv {l}' for l in LV]+['Ortalama'],[[f'{KS[a]} – {KS[b]}',ad]+[f"{round(100*st.mean(tak(k,l,a,b)))} – {100-round(100*st.mean(tak(k,l,a,b)))}" for l in LV]+[f"{round(100*st.mean(tak(k,None,a,b)))} – {100-round(100*st.mean(tak(k,None,a,b)))}"] for a,b in CF for k,ad in(('anit','Anıt'),('banner','Sancak'))])
SK=[('hiçbiri','et'),('Zafer ve koleksiyon','et_bonus'),('Silah','et_silah'),('Takılar','et_taki'),('Üçü birden','et_hepsi')]
def sok(k,y,kp): v=[r['w']=='A' for f in glob.glob(f'/dev/shm/k/b6/{k}/pve_65_*.jsonl') for r in map(json.loads,open(f)) if r['kip']==kp and r['y']==y]; return P(v)
t_sok=tab(['Kule 100. kat, sökülen']+[a for a,_ in SK],[[AD[y]]+[sok(k,y,'kule100') for _,k in SK] for y in Y])
if os.environ.get('GOSTER3'):
    print(PV[0]); print(t_etk,t_etks,t_1e1,t_cift,t_4e4,t_sinif,sep='\n\n'); print({(k,l):len(ol(k,l)) for k in('nobet','mühür') for l in LV}); print(len(tak('anit',65,'sur','yaran')))
else:
    s=open(B+'rapor8.taslak.md').read()
    for k,v in list(globals().items()):
        if isinstance(v,str) and '{'+k+'}' in s: s=s.replace('{'+k+'}',v)
    assert '{t_' not in s and '{T_' not in s; print(s)
