from rapor_son import *
P=[ts(y) for y in Y]; C=[r for a,_ in P for r in a]; Q=[r for _,b in P for r in b]
print('güç ort',{k:round(G(Q,C,k),1) for k in(10,15,20,30,40,45,50,65)})
for y in('sur','otaci','alaz'):
    c,q=ts(y)
    for ad,a,b in(('20-29',20,30),('30-36',30,37),('37-45',37,46),('46-65',46,99)): print(y,ad,[round(yen([r],a,b)) for r in c],[round(yen([r],a,b)) for r in q])
nb=[r for r in C if r['y']!='sur'],[r for r in Q if r['y']!='sur']; print('öteki 7',[yen(x,20,99) for x in nb],[yen(x,0,20) for x in nb])
print('son sv',sorted({max(int(x[0]) if x[0].isdigit() else 0 for x in r['sv']) for r in Q}) if 'sv' in Q[0] else list(Q[0])[:12])
