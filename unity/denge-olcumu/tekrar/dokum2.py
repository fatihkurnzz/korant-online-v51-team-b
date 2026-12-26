from ortak import *
ZR=['helm','chest','legs','gloves','boots']; TK=['neck','belt','ear1','ear2','ring1','ring2']; G={0:'Std',1:'Nadir',2:'Eşsiz'}
def oz(R,yv):
    n=len(R)*len(yv); I=[r['eq'][v] for r in R for v in yv if v in r['eq']]
    c=collections.Counter(G[int(i[1])] for i in I); p=collections.Counter(int(i[2]) for i in I)
    return f"dolu %{100*len(I)/n:.0f} "+' '.join(f'{k} %{100*v/len(I):.0f}' for k,v in c.most_common())+' +'+'/'.join(str(k) for k,_ in p.most_common(2)) if I else '-'
for q in('0.3','0.5','0.6','0.7','1'):
    print('=== q',q)
    for l in(5,15,25,35,45,50,55,60,65):
        R=[json.loads(x) for x in open(f'dog/ham/dokum_dk{q}_{l}_0.jsonl')]
        print(f'Sv{l:3} | silah {oz(R,["wr"])} | sol el {oz(R,["wl"])} | zırh {oz(R,ZR)} | takı {oz(R,TK)}')
