from don1 import *
def pve():
    D=collections.defaultdict(lambda:[0,0,0,0.0])
    for o in list(oku('dnpve'))+list(oku('dnpve_zor')):
        s=o['w']=='A'
        for k in ((o['b'],o['sv'],o['y'],o['yer']),(o['b'],0,o['y'],o['yer']),(o['b'],0,'x',o['yer']),(o['b'],o['sv'],'x',o['yer']),('hep',o['sv'],o['y'],o['yer'])):
            d=D[k]; d[0]+=s; d[1]+=1
            if s: d[2]+=o['h']; d[3]+=o['hp']
    return D
h=lambda d: '·' if not d[1] else f'%{round(100*d[0]/d[1])}/{round(d[2]/d[0]) if d[0] else "-"}/{round(100*d[3]/d[0]) if d[0] else "-"}'
if __name__=='__main__':
    D=pve()
    for yer in ('+0','+5','+10'):
        print(yer,B,'kazanma/hamle/kalan can')
        for y in Y+['x']: print(f'  {AD.get(y,"ort"):16}',*[f'{h(D[b,0,y,yer]):>12}' for b in B],D['iyi',0,y,yer][1])
    for yer in ('cetin','yaman','kule60','kule80','kule100'):
        print(yer,B)
        for y in Y: print(f'  {AD[y]:16}',*[f'{h(D[b,65,y,yer]):>12}' for b in B],D['iyi',65,y,yer][1])
    for b,yer in (('zayif','+0'),('orta','+5'),('iyi','+10'),('essiz','+10')):
        print(b,yer,SV)
        for y in Y: print(f'  {AD[y]:16}',*[f'{h(D[b,s,y,yer]):>12}' for s in SV])
