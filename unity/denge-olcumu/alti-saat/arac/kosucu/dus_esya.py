exec(open('/tmp/claude-0/s/333146627877/scratchpad/denge6/rapor6.py').read().split("if os.environ.get('GOSTER'):")[0])
EJ=json.load(open('/tmp/claude-0/s/333146627877/scratchpad/denge/don_esya.json')); ad=lambda i:(EJ.get(i) or {}).get('ad',i)+('★' if (EJ.get(i) or {}).get('e') else '')
R=[r for r in rd('dusuk','gnesya_alt')]; print(len(R))
S4={'sur':'Savaşçı','yaran':'Savaşçı','agu':'Suikastçı','nisanci':'Suikastçı','otaci':'Şifacı','bozan':'Şifacı','alaz':'Büyücü','boran':'Büyücü'}
W=collections.defaultdict(list)
for r in R:
    if S4[r['a']]!=S4[r['z']]:
        pass
    for s,o,k in(('a','A',0),('z','B',1)):
        v=sk(r) if k==0 else 1-sk(r); W[(S4[r[s]],r['sv'],'silah',r[o]['wr'])].append((v,S4[r['z' if s=='a' else 'a']]))
for c in SN_D:
    for l in(2,4,6,8):
        q=sorted([(round(100*st.mean(x for x,_ in v)),len(v),ad(k[3])) for k,v in W.items() if k[0]==c and k[1]==l and len(v)>=60],reverse=True); print(c,l,q[:4],'…',q[-3:])
