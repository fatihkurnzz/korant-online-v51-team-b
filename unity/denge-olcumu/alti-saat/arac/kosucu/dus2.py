s_=open('/tmp/claude-0/s/333146627877/scratchpad/denge6/tablo_dusuk.py').read(); exec(s_[:s_.rindex("if __name__")])
SN={'Savaşçı':('sur','yaran'),'Suikastçı':('agu','nisanci'),'Şifacı':('otaci','bozan'),'Büyücü':('alaz','boran')}; IT={y:k for k,v in SN.items() for y in v}
def dk(R):
    d=collections.defaultdict(list)
    for r in R:
        a,z=IT[r['a']],IT[r['z']]
        if a==z: continue
        for lo,hi in LB+[(2,9)]:
            if lo<=r['sv']<=hi: d[(a,lo,hi)].append(sk(r)); d[(z,lo,hi)].append(1-sk(r)); d[(a,z,lo,hi)].append(sk(r)); d[(z,a,lo,hi)].append(1-sk(r))
    return d
for b in('iyi','iyicps','essiz'):
    d=dk(rd('dusuk','dnpvp_'+b)); print(b); 
    for s in SN: print('  ',s,[P(d[(s,)+q]) for q in LB+[(2,9)]],[ (z,P(d[(s,z,2,9)])) for z in SN if z!=s])
R=rd('dusuk','dnpvp_iyi'); print('tur sayısı',st.mean(r['t'] for r in R if IT[r['a']]=='Büyücü' or IT[r['z']]=='Büyücü'), collections.Counter(r['w'] for r in R)); print(R[0])
for lo,hi in LB:
    x=[r for r in PV if r['b']=='iyi' and lo<=r['sv']<=hi and r['yer']=='+10']; print(lo,hi,[(s,P([sk(r) for r in x if IT[r['y']]==s])) for s in SN])
print('--- puan düzeltilmiş')
PB=rd('dusuk','dnpve_pvebst')
for b in('iyi','zayif'):
  for yr in('+0','+5','+10'):
    print(b,yr,[(s,P([sk(r) for r in PV if r['b']==b and r['yer']==yr and IT[r['y']]==s]),P([sk(r) for r in PB if r['b']==b and r['yer']==yr and IT[r['y']]==s])) for s in SN])
for lo,hi in LB: print(lo,hi,[(s,P([sk(r) for r in PB if r['b']=='iyi' and r['yer']=='+10' and lo<=r['sv']<=hi and IT[r['y']]==s])) for s in SN])
print(collections.Counter((r['yer'],r['tur'],IT[r['y']],r['w']) for r in PV if r['b']=='iyi' and r['yer']=='+10' and IT[r['y']]=='Şifacı'))
print('--- süre'); 
for s in SN: 
    w=[r['t'] for r in R if (r['w']=='A' and IT[r['a']]==s!=IT[r['z']]) or (r['w']=='B' and IT[r['z']]==s!=IT[r['a']])]; print(s,len(w),round(st.mean(w),1))
