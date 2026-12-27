import sys,collections
from oz import L,Y,KA,ort,W
def t(ad,g,k): 
    v=[g.get((y,)+k,[]) for y in Y]
    if any(v): print(ad.ljust(22)+' '.join(('  -  ' if not q else f"{100*ort([a[0] for a in q]):4.0f}{'' if len(q)>=20 else '?'}").rjust(6) for q in v),'| hamle',' '.join(f"{ort([a[1] for a in q]):3.0f}" if q else ' - ' for q in v),'| can',' '.join(f"{100*ort([a[2] for a in q if a[0]]):3.0f}" if q else ' - ' for q in v))
def oku(d,et=('_ana','_zor')):
    g=collections.defaultdict(list)
    for e in et:
        for r in L(f'{W}{d}/dnpve{e}_?.jsonl'): g[r['y'],r['b'],r['yer']].append((r['w']=='A',r['h'],r['hp'])); g[r['y'],r['b'],r['yer'],r['sv']].append((r['w']=='A',r['h'],r['hp']))
    return g
if __name__=='__main__':
    print(' '*22+' '.join(KA[y].rjust(6) for y in Y))
    for d in sys.argv[1:]:
        g=oku(d); print('##',d)
        for yer in('+0','+5','+10','cetin','yaman','kule60','kule80','kule100'):
            for b in('zayif','orta','iyi','essiz','ust'): t(f'{yer} {b}',g,(b,yer))
