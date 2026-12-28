from coz_on import *
ON17={"w:dagger:1","w:sword:2","w:pstaff:4","w:axe1:5","w:bow:5","w:xbow:5","w:staff:5","w:bow:6","w:pstaff:6","w:staff:6","w:axe1:7","w:club1:7","w:axe2:7","w:mace2:7","w:mace2:7:1","w:dagger:7","w:xbow:7"}
yil=set(); sev={}
for l in open('/tmp/claude-0/s/555753596084/scratchpad/Korant105/Assets/Scripts/Motor/EsyaTablosu.cs'):
    m=l.strip().split('|')
    if m[0].startswith('w:') and len(m)>3:
        b=m[0].strip(); sev[b]=int(m[2]); 
        if m[3].strip()=='*': yil.add(b)
AD={}
def ogren(ls):
    for l in ls:
        if '|elde|' in l and l.count('~')>=2: x=l.rstrip('\n').split('|')[3].split('~'); AD[x[1].rsplit(' +',1)[0]]=x[0]
for f in glob.glob('/dev/shm/k/oy_gs/kayo/**/*.olay.txt',recursive=True)+glob.glob(B2+'*/*.olay.txt'): ogren(open(f))
S45={'w:axe2:6','w:bow:4','w:dagger:5:1','w:pclub:5','w:staff:7:1','w:sword:5','w:spear1:4'}
def tur(e):
    if not e or not e[0]: return 'boş'
    b=AD.get(e[0].rsplit(' +',1)[0]); 
    if b is None: return '? '+e[0]
    if b in S45 and e[2]==2 and e[1]>=5: return 'set45'
    return '17' if b in ON17 else 'yıldızlı' if b in yil else 'olağan'
def silah45(A):
    al=tak=0; sur=[]
    for r in A:
        a=[x for x in r['set'] if x[3]=='45' and x[4].startswith('w:') and not x[4].startswith('w:shield')]
        al+=any(x[2]=='AL' and x[8]!='uzmanlık kullanmaz' for x in a)
        T=[int(x[1]) for x in a if x[2]=='TAK']; C=[int(x[1]) for x in a if x[2]=='CIKAR']
        if T: tak+=1; son=C[-1] if len(C)>=len(T) else max(r['sv']); sur.append((T[0],son))
    if not al: return "45 silahı yok"
    kaz=[float(x[8]) for r in A for x in r['set'] if x[2]=='AL' and x[3]=='45' and x[4].startswith('w:') and not x[4].startswith('w:shield') and x[8]!='uzmanlık kullanmaz']
    return f'45 silahı: takan {tak}/{al}, süre (Sv) {sorted(sur)}; geldiği an kazancı % ortanca {med(kaz):.1f} aralık {min(kaz):.1f}..{max(kaz):.1f}'
def elde(A):
    s=''
    for k in (25,30,35,40,45,50,55,60,65):
        c=collections.Counter(tur(ilk(r,k,'esya').get('wr')) for r in A if ilk(r,k,'esya')); s+=f'  Sv{k} {dict(c.most_common())}\n'
    return s
def kol(A,T,Z,ad):
    n=len(A); G=lambda k,C:yuzde(st.mean([ilk(r,k,'guc')-next(ilk(c,k,'guc') for c in C if (c['y'],c['t'])==(r['y'],r['t'])) for r in A if ilk(r,k,'guc')]))
    k=collections.Counter(); y=collections.Counter()
    for r in A:
        for x in r['sefer']:
            if x[5]=='0': k[int(x[1])//10*10]+=1; y[r['y']]+=1
    print('==',ad,n); print(silah45(A)); print(elde(A),end='')
    print('temele göre güç %',' '.join(f'Sv{q}:{G(q,T):+.0f}' for q in(20,25,30,35,40,45,50,55,60,65))); print('setsize göre güç %',' '.join(f'Sv{q}:{G(q,Z):+.0f}' for q in(20,30,40,45,50,55,60,65)))
    print('yenilgi/kar',{b:round(k[b]/n,1) for b in sorted(k)},'toplam',round(sum(k.values())/n,1),'uzm',{a:round(v/(n/len({r["y"] for r in A})),1) for a,v in y.items()})
    print('dk',' '.join(f'Sv{q}:{med([ilk(r,q,"dk") for r in A]):.0f}' for q in(20,30,40,50,60,65)),'gün65',med([ilk(r,65,'gun') for r in A]))
if __name__=='__main__':
    T=oku('setli');Z=oku('setsiz'); kol(T,T,Z,'temel'); kol(Z,T,Z,'setsiz')
    for a in sys.argv[1:]:
        A=oku2(a)
        if A: kol(A,T,Z,a); print('17 silahtan gelen/toplam havuz', [ (lambda l:l[-1].split('~')[-1])([x[3] for x in r['olay'] if x[2]=='elde']) for r in A][:8])
