import json,glob,collections,statistics as st,os
dd=collections.defaultdict
S='/tmp/claude-0/s/333146627877/scratchpad/'
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
AD=dict(sur='Sur Bekçisi',yaran='Zırh Yaran',agu='Ağu Ustası',nisanci='Keskin Nişancı',otaci='Otacı',bozan='Büyübozan',alaz='Alazcı',boran='Boran Bilgesi')
ACK=dict(sur='Sur Bekçisi (tank)',yaran='Zırh Yaran (balta)',agu='Ağu Ustası (hançer)',nisanci='Keskin Nişancı (yay)',otaci='Otacı (güçlendirici)',bozan='Büyübozan (zayıflatıcı)',alaz='Alazcı (ateş)',boran='Boran Bilgesi (yıldırım)')
KS=dict(sur='Sur',yaran='Yaran',agu='Ağu',nisanci='Nişancı',otaci='Otacı',bozan='Bozan',alaz='Alaz',boran='Boran')
SV=[10,16,26,36,46,56,65]; B=['zayif','orta','iyi','essiz','ust']
BA=dict(zayif='Zayıf',orta='Orta',iyi='İyi normal',essiz='Eşsiz +5',ust='Eşsiz +9',o0='Orta + Kırık takı',o1='Orta + Eski takı',o2='Orta + Onarılmış takı',oe='Orta + eşsiz takı')
DL=[('1–10',[10]),('11–20',[12,16,19]),('21–30',[26,29]),('31–40',[36,39]),('41–50',[46,49]),('51–59',[52,56,59]),('60–62',[60,61,62]),('63–65',[63,64,65])]
EV=['1–10','11–20','21–30','31–40','41–50','51–59','60–65']
def ev(l): return 0 if l<=10 else 1 if l<=20 else 2 if l<=30 else 3 if l<=40 else 4 if l<=50 else 5 if l<60 else 6
def oku(n,eski=False):
    # A deneyleri eskide denge/ham2 (.eski dosyaları dahil), B deneyleri denge/ham içindeydi
    if eski=='kural': fs=[g if os.path.exists(g:=f.replace('/ham/','/ham_kuralli/')) else f for f in glob.glob(f'{S}denge2/ham/{n}_[0-9].jsonl')+glob.glob(f'{S}denge2/ham/{n}_ek_[0-9].jsonl')] # Sv 20 altı kuralı varken
    elif eski=='arti10': fs=[g if os.path.exists(g:=f.replace('/ham/','/ham_arti10/')) else f for f in glob.glob(f'{S}denge2/ham/{n}_[0-9].jsonl')+glob.glob(f'{S}denge2/ham/{n}_ek_[0-9].jsonl')] # artı sınırı +10'ken
    elif not eski: fs=glob.glob(f'{S}denge2/ham/{n}_[0-9].jsonl')+glob.glob(f'{S}denge2/ham/{n}_ek_[0-9].jsonl')
    elif n.startswith('dn'): fs=glob.glob(f'{S}denge/ham2/{n}_[0-9]*.jsonl')
    else: fs=glob.glob(f'{S}denge/ham/{n}_[0-9].jsonl')
    R=[]
    for f in sorted(fs):
        for l in open(f):
            try: R.append(json.loads(l))
            except Exception: pass
    return R
def y100(x): return '·' if x is None or x!=x else f'%{int(100*x+.5)}'
def ort(x): x=list(x); return sum(x)/len(x) if x else None
def puan(o,w='A'): return 1 if o['w']==w else .5 if o['w'] not in 'AB' else 0
def tb(bas,sat): return '| '+' | '.join(bas)+' |\n|'+'---|'*len(bas)+'\n'+'\n'.join('| '+' | '.join(map(str,s))+' |' for s in sat)+'\n'
def bin_(x): return f'{round(x):,}'.replace(',','.')
def coz(ns,eski=False):
    W=dd(lambda:[0,0])
    for n in ns:
        for o in oku(n,eski):
            for me,he,w in((o['a'],o['z'],'A'),(o['z'],o['a'],'B')): d=W[o['b'],o['sv'],me,he]; d[0]+=puan(o,w); d[1]+=1
    return W
def pay(W,bs,svs,me,hes=Y):
    # her rakip ve seviye eşit ağırlıkta
    return ort(W[b,s,me,h][0]/W[b,s,me,h][1] for b in bs for s in svs for h in hes if h!=me and (b,s,me,h) in W and W[b,s,me,h][1])
def say(W,b,svs,me): return sum(W[b,s,me,h][1] for s in svs for h in Y if (b,s,me,h) in W)
def hepsi(W,b,y):
    L=[pay(W,[b],v,y) for _,v in DL]
    return None if None in L else (sum(L[:6])+(L[6]+L[7])/2)/7
