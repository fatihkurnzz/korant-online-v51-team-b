# oynanmış karakterlerle etkinlik, PvE, 1'e 1, grup savaşı özeti
import json,glob,sys,collections,statistics as st
D=sys.argv[1] if len(sys.argv)>1 else '/dev/shm/k/et/'
AD=dict(sur='Sur Bekçisi',yaran='Zırh Yaran',agu='Ağu Ustası',nisanci='Keskin Nişancı',otaci='Otacı',bozan='Büyübozan',alaz='Alazcı',boran='Boran Bilgesi'); Y=list(AD)
def oku(p): return [json.loads(l) for f in sorted(glob.glob(D+p)) for l in open(f)]
def pc(a,b): return '-' if not b else f'%{100*a/b:.0f}'
def tab(b,s): print(' | '.join(map(str,b))); [print(' | '.join(map(str,r))) for r in s]; print()
o=oku('olay_*.jsonl')
if o:
    print('## etkinlik: kazanma (deneme)'); lvs=sorted({r['lv'] for r in o}); K=[]
    for r in o:
        if r['kip'] not in K: K.append(r['kip'])
    s=[]
    for k in K:
        z=[k]
        for lv in lvs:
            R=[r for r in o if r['kip']==k and r['lv']==lv]; W=[r for r in R if 'w' in r]; H=collections.Counter(r['hata'] for r in R if 'hata' in r)
            z.append(f"{pc(sum(r['w'] for r in W),len(W))} ({len(W)})"+(''.join(f' [{a}:{b}]' for a,b in H.items())))
        s.append(z)
    tab(['kip']+lvs,s)
    print('köz artışı toplam',sum(r.get('koz',0) for r in o),'| ganimette köz',sum(1 for r in o for l in (r.get('loot') or []) if l.get('t') in('ember','koz')))
    print('## etkinlik: sınıfa göre kazanma (65)'); s=[]
    for k in K:
        z=[k]
        for y in Y:
            W=[r for r in o if r['kip']==k and r['lv']==65 and r['y']==y and 'w' in r]; z.append(pc(sum(r['w'] for r in W),len(W))+(f" p{st.mean([r['puan'] for r in W if r.get('puan') is not None]):.0f}" if W and any(r.get('puan') is not None for r in W) else ''))
        s.append(z)
    tab(['kip']+Y,s)
    for lv in lvs:
        print(f'## {lv}: kip başına ortalama akçe/san/yakut/sıra'); tab(['kip','akçe','san','yakut','xp','sıra','can'],[[k]+[f"{st.mean([r.get(a) or 0 for r in o if r['kip']==k and r['lv']==lv and 'w' in r]):.4g}" for a in('akce','san','yakut','xp','t','can')] for k in K if any(r['kip']==k and r['lv']==lv and 'w' in r for r in o)])
p=oku('pve_*.jsonl')
if p:
    print('## PvE kazanma / ortalama sıra')
    for lv in sorted({r['lv'] for r in p}):
        kp=[]; [kp.append(r['kip']) for r in p if r['lv']==lv and r['kip'] not in kp]; s=[]
        for y in Y+['hepsi']:
            z=[y]
            for k in kp:
                R=[r for r in p if r['lv']==lv and r['kip']==k and (y=='hepsi' or r['y']==y)]; z.append(f"{pc(sum(r['w']=='A' for r in R),len(R))} {st.mean([r['t'] for r in R]):.0f}s" if R else '-')
            s.append(z)
        tab([lv]+kp,s)
for d in('','D'):
    m=oku(f'meydan{d}_[0-9]*.jsonl')
    if not m: continue
    print('## 1e1 '+('düello dizilişi' if d else 'olduğu gibi'),len(m),'hata',collections.Counter(r['hata'] for r in m if 'hata' in r))
    G=collections.defaultdict(lambda:[0,0]); H=collections.defaultdict(lambda:[0,0]); C=collections.defaultdict(lambda:[0,0]); S=[0,0]
    for r in m:
        if 'w' not in r: continue
        a=1 if r['w']=='A' else 0; ot='ocak' if r['hl']=='sancak' else 'sancak'; S[0]+=a; S[1]+=1
        for y,k,z,hl in((r['y'],a,r['z'],r['hl']),(r['z'],1-a,r['y'],ot)):
            G[r['lv'],y][0]+=k; G[r['lv'],y][1]+=1; C[r['lv'],y,z][0]+=k; C[r['lv'],y,z][1]+=1; H[r['lv'],hl][0]+=k; H[r['lv'],hl][1]+=1
    lvs=sorted({k[0] for k in G}); print('saldıran kazanma',pc(*S)); print('halk',{k:pc(*v) for k,v in H.items()})
    tab(['']+lvs,[[AD[y]]+[pc(*G[lv,y]) for lv in lvs] for y in Y])
    for lv in (40,65):
        if lv in lvs: tab([f'{lv} satır→']+Y,[[y]+[pc(*C[lv,y,z]) for z in Y] for y in Y])
t=oku('takim_*.jsonl')
if t:
    print('## 4e4 oynanmış takımlar',len(t))
    for k in('anit','banner'):
        s=[]; lvs=sorted({r['lv'] for r in t}); G=collections.defaultdict(lambda:[0,0]); H=collections.defaultdict(lambda:[0,0]); A=collections.defaultdict(lambda:[0,0]); U=collections.defaultdict(list)
        for r in t:
            if r['kip']!=k: continue
            a=1 if r['w']=='A' else 0; A[r['lv']][0]+=a; A[r['lv']][1]+=1; U[r['lv']].append(r['t']); ot='ocak' if r['ilk']=='sancak' else 'sancak'
            for T,w,hl in((r['A'],a,r['ilk']),(r['B'],1-a,ot)):
                H[r['lv'],hl][0]+=w; H[r['lv'],hl][1]+=1
                for y in T.split('+'): G[r['lv'],y][0]+=w; G[r['lv'],y][1]+=1
        print(k,'ilk taraf',{lv:pc(*A[lv]) for lv in lvs},'sıra',{lv:round(st.mean(U[lv])) for lv in lvs}); print('halk',{f'{a}{b}':pc(*v) for (a,b),v in sorted(H.items())}); tab(['']+lvs,[[AD[y]]+[pc(*G[lv,y]) for lv in lvs] for y in Y])
n=oku('nobet_*.jsonl')
if n:
    print('## ortak Nöbet',len(n)); 
    for lv in sorted({r['lv'] for r in n}):
        R=[r for r in n if r['lv']==lv and 'savas' in r]; print(lv,'kayıt',len(R),'hata',collections.Counter(r['hata'] for r in n if r['lv']==lv and 'hata' in r),'savaş',sum(r['savas'] for r in R),'kazanma',pc(sum(r['kaz'] for r in R),sum(r['savas'] for r in R)),'nöbet kazanma',pc(sum(r['kazandi'] for r in R),len(R)),'köz',sum(r['koz'] for r in R),'son',collections.Counter(r['son'] for r in R),'kişi',collections.Counter(r['n'] for r in R))
        print('  kazanan parti kotası dolmayan:',collections.Counter((sum(1 for q in r['partiler'] if not q['dustu'] and not q['ben'] and q['yapilan']<q['kota']-1e-6),sum(1 for q in r['partiler'] if q['ben'] and q['yapilan']<q['kota']-1e-6)) for r in R if not r['kazandi']))
