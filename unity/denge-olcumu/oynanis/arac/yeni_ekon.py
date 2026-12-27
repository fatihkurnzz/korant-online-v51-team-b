import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/ayrinti.py').read())
import os; KIP=os.environ.get('KIP','yeni/kosu')
K=[(y,r) for y in Y for r in oku(KIP,y)]
print('AKÇE seviyeye varınca (gün sonu) ortanca / enerji / günlük dk')
for lv in (20,30,40,50,60,65):
    a=[next(g for g in r['gun'] if g['sv']>=lv) for y,r in K]; print(lv,'gün',m([g['gun'] for g in a]),'akçe',m([g['akce'] for g in a]),'enerji',m([g['enerji'] for g in a]),'yakut',m([g['yakut'] for g in a]),'taş',[m([g['tas'][i] for g in a]) for i in range(3)])
print('gün gün dk',[m([r['gun'][d]['dk'] for y,r in K if len(r['gun'])>d]) for d in range(20)])
print('gün gün Sv',[m([r['gun'][d]['sv'] for y,r in K if len(r['gun'])>d]) for d in range(20)])
O=collections.defaultdict(lambda:[0,0])
for y,r in K:
    for k,v in r['gun'][-1]['ors'].items(): O[int(k)][0]+=v[0]; O[int(k)][1]+=v[1]
print('Örs',{k:(v[0],v[1],round(100*v[1]/v[0])) for k,v in sorted(O.items())})
print('harcama ortanca: örs,pazar,tüccar,iksir,satış geliri, pazar alım, pazar satış',[m([r['gun'][-1]['oh'][i] for y,r in K]) for i in range(7)],'düşüş',[r['gun'][-1]['dusus'] for y,r in K],'yat/sıfır/düzen',[r['gun'][-1]['yat'][:3] for y,r in K])
# gelir kaynakları
D=collections.defaultdict(lambda:[0,0,0,0])
for y,r in K:
    for k,v in r['gun'][-1]['df'].items():
        for i in range(4): D[k][i]+=v[i]/len(K)
print('kaynak: akçe+, xp, yakut'); tx=sum(v[2] for v in D.values()); ta=sum(v[0] for v in D.values())
for k,v in sorted(D.items(),key=lambda x:-x[1][0])[:14]: print('  ',k,round(v[0]),f"%{100*v[0]/ta:.0f}",'xp',round(v[2]),f"%{100*v[2]/tx:.0f}",'yakut',round(v[3]),'gider',round(v[1]))
for k,v in sorted(D.items(),key=lambda x:-x[1][1])[:8]: print('   GİDER',k,round(v[1]))
# kipler
for y in Y:
    s=collections.defaultdict(lambda:[0,0,0,0,0]); ok=[];av=[]
    for r in oku(KIP,y):
        ok.append(max(g['ocak'] for g in r['gun'])); av+= [a for g in r['gun'] for a in g['avci']]
        for g in r['gun']:
            for k,v in g['s'].items():
                for i in range(5): s[k][i]+=v[i]
    print(y,{k:f"{v[0]} savaş %{100*v[1]/v[0]:.0f} hamle {v[2]/v[0]:.0f}" for k,v in s.items() if k not in('ogretici','ogretici-solucan','tekrar')},'ocak',ok,'avcı ort',round(st.mean(av),1),min(av))
print('ana görev sayısı',[len(r['mq']) for y,r in K]); print('eşsiz kaynak',collections.Counter(o[3].split('(')[1].split(')')[0].split(' ')[0] for y,r in K for o in r['olay'] if o[2]=='esya' and 'EŞSİZ düştü' in o[3])); print('ilk eşsiz gün/Sv',[ next((o[0]+'/'+o[1]) for o in r['olay'] if 'EŞSİZ düştü' in o[3]) for y,r in K])
print('kuşanılan eşsiz sayısı', [sum(1 for v in r['gun'][-1]['esya'].values() if v[2]==2) for y,r in K])
print('silah son', [ (y,r['gun'][-1]['esya'].get('wr')) for y,r in K])
print('zırh kademe/artı', [ (y,[ (r['gun'][-1]['esya'][k][3],r['gun'][-1]['esya'][k][1]) for k in ('chest','legs','helm','gloves','boots') if k in r['gun'][-1]['esya']]) for y,r in K if r['t']==1])
print(K[0][1]['ret'],[r['ret'] for y,r in K if r['ret']][:6])
