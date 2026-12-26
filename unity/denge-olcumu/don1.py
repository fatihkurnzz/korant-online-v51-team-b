import json,glob,collections,sys
Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
AD=dict(sur='Sur Bekçisi',yaran='Zırh Yaran',agu='Ağu Ustası',nisanci='Keskin Nişancı',otaci='Otacı',bozan='Büyübozan',alaz='Alazcı',boran='Boran Bilgesi')
SV=[10,16,26,36,46,56,65]; B=['zayif','orta','iyi','essiz','ust']
def oku(n):
    for f in sorted(glob.glob(f'ham2/{n}_[0-9]*.jsonl')):
        for l in open(f):
            try: yield json.loads(l)
            except Exception: pass
P=lambda k,n: '·' if not n else f'%{round(100*k/n)}'
def pvp():
    W=collections.defaultdict(lambda:[0,0])
    M=collections.defaultdict(lambda:[0,0])
    for o in oku('dnpvp'):
        for me,he,w in((o['a'],o['z'],'A'),(o['z'],o['a'],'B')):
            s=1 if o['w']==w else .5 if o['w']=='D' else 0
            for k in((o['b'],o['sv'],me),(o['b'],0,me),('hep',o['sv'],me),('hep',0,me)): W[k][0]+=s; W[k][1]+=1
            for k in ((o['b'],me,he),('hep',me,he)): M[k][0]+=s; M[k][1]+=1
    return W,M
if __name__=='__main__':
    W,M=pvp()
    print('PvP donanıma göre'); 
    for y in Y: print(f'{AD[y]:16}',*[f'{P(*W[b,0,y]):>5}' for b in B+["hep"]],'| n',W['iyi',0,y][1])
    for b in B:
        print(b,SV)
        for y in Y: print(f'  {AD[y]:16}',*[f'{P(*W[b,s,y]):>5}' for s in SV])
    print('hepsi',SV); 
    for y in Y: print(f'  {AD[y]:16}',*[f'{P(*W["hep",s,y]):>5}' for s in SV])
    for b in ('iyi','essiz','ust'):
        print('matris',b); 
        for y in Y: print(f'  {AD[y]:16}',*[f'{P(*M[b,y,z]):>5}' if z!=y else '    ·' for z in Y])
