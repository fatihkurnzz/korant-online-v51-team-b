exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/tablo8.py').read())
print(t_hiz('psz')); 
for y in Y:
    R=D['psz'][y]; b=[x for r in R for x in r['sefer'] if x[3]=='boss']; g=[x for x in b if x[5]=='1']; md=[sum(q['s'].get('meydan',[0,0])[i] for r in R for q in r['gun']) for i in(0,1)]
    print(AD[y],[round(sum(q['dk'] for q in r['gun'])/60,1) for r in R],'yenilgi',[sum(1 for x in r['sefer'] if x[3]=='boss' and x[5]=='0') for r in R],'boss sira',round(st.mean([float(x[8]) for x in g])),'meydan %',round(100*md[1]/max(1,md[0])),'silah',[r['gun'][-1]['esya']['wr'][1] for r in R],'can',[r['gun'][-1]['hp'] for r in R],'zirh',[round(st.mean([r['gun'][-1]['esya'][q][1] for q in SL if q in r['gun'][-1]['esya']]),1) for r in R],'akce',[kisa(r['gun'][-1]['akce']) for r in R],'kayip',[r['gun'][-1].get('kay',[0,0])[:2] for r in R])
T=duvar('psz'); L=sorted(T,key=lambda a:-st.mean([x[0] for v in T[a].values() for x in v]))[:12]
for a in L: print(a,round(st.mean([x[0] for v in T[a].values() for x in v]),1),{y:v1(st.mean([x[0] for x in v])) for y,v in T[a].items()})
