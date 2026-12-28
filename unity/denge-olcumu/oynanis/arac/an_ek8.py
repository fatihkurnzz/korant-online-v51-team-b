exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/tablo8.py').read())
N=h('psz'); ORT=lambda l:round(st.mean(l),1)
b=lambda r,k:[x for x in r['sefer'] if x[3]==k]
print('toplam yenilgi boss/gate', sum(1 for y,r in N for x in b(r,'boss') if x[5]=='0'), sum(1 for y,r in N for x in b(r,'gate') if x[5]=='0'))
c=collections.Counter()
for y,r in N:
    for x in r['sefer']:
        if x[3] in('boss','gate') and x[5]=='0': c[min(6,int(float(x[1]))//10)]+=1
print('yenilgi seviye onluğu',dict(sorted(c.items())))
print('ornek sefer satiri',N[0][1]['sefer'][0])
print('1-7 yenilen',[(y,r['t'],sum(1 for x in r['sefer'] if x[2]=='1-7' and x[5]=='0')) for y,r in N])
for y in Y:
    R=D['psz'][y]; g=[x for r in R for x in b(r,'gate')]; bo=[x for r in R for x in b(r,'boss')]; w=[x for x in bo if x[5]=='1']; l=[x for x in bo if x[5]=='0']
    print(y,'kapı yenilgi',[sum(1 for x in b(r,'gate') if x[5]=='0') for r in R],'boss kalan can',round(100*st.mean([float(x[7]) for x in w])),'süre dolarak',sum(1 for x in l if float(x[7])>0),'/',len(l),'eşsiz takılı',[sum(1 for v in r['gun'][-1]['esya'].values() if v[2]==2) for r in R],'eşsiz düşen',[r['gun'][-1]['dusen'][3] for r in R],'silah',[r['gun'][-1]['esya']['wr'][:2] for r in R])
K=collections.defaultdict(lambda:[0,0,0])
for y,r in N:
    for g in r['gun']:
        for k,v in g['s'].items(): K[k][0]+=v[0]; K[k][1]+=v[1]
print({k:f'{v[1]}/{v[0]} %{100*v[1]/v[0]:.0f}' for k,v in K.items()})
print('kay toplam',sum(r['gun'][-1]['kay'][0]+r['gun'][-1]['kay'][1] for y,r in N),'df',{k:round(sum(r['gun'][-1]['df'].get(k,[0,0,0,0])[2] for y,r in N)/sum(v[2] for y,r in N for v in r['gun'][-1]['df'].values())*100,1) for k in ('serit','seri','sefer') })
tx=collections.Counter(); 
for y,r in N:
    for k,v in r['gun'][-1]['df'].items(): tx[k]+=v[2]
T=sum(tx.values()); print([(k,round(100*v/T)) for k,v in tx.most_common(7)])
print('ilk gun dk',m([r['gun'][0]['dk'] for y,r in N]),'sv',sorted(r['gun'][0]['sv'] for y,r in N),'gun5+ dk',m([g['dk'] for y,r in N for g in r['gun'][4:]]))
gs=[(y,r['t'],[(k,v) for k,v in sorted(r['gun'][-1].get('orsG',{}).items())]) for y,r in N]; print(gs[:3])
print('mq',[len(r['mq']) for y,r in N]); print('son sv gun',[ilk(r,65)['gun'] for y,r in N])
for a,ad in [(('1-25','20'),''),(('2-15','32'),''),(('2-20','36'),''),(('2-25','40'),''),(('3-5','43'),''),(('3-15','52'),'')]: pass
