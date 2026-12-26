from don1 import *
from collections import defaultdict as dd
DL=[('1–10',[10]),('11–20',[12,16,19]),('21–30',[26,29]),('31–40',[36,39]),('41–50',[46,49]),('51–59',[52,56,59]),('60–62',[60,61,62]),('63–65',[63,64,65])]
def coz(n,W):
    for o in oku(n):
        for me,he,w in((o['a'],o['z'],'A'),(o['z'],o['a'],'B')):
            s=1 if o['w']==w else .5 if o['w']=='D' else 0
            d=W[o['b'],o['sv'],me,he]; d[0]+=s; d[1]+=1
def ort(W,bs,svs,me,hes):
    L=[W[b,s,me,h][0]/W[b,s,me,h][1] for b in bs for s in svs for h in hes if h!=me and W[b,s,me,h][1]]
    return sum(L)/len(L) if L else None
def nn(W,bs,svs,me): return sum(W[b,s,me,h][1] for b in bs for s in svs for h in Y if h!=me)
Q=lambda x:'·' if x is None else f'%{round(100*x)}'
if __name__=='__main__':
    W=dd(lambda:[0,0]); coz('dnpvp',W); coz('dnpvp_ara',W); coz('dnpvp_sicrama',W)
    TUM=[s for _,v in DL for s in v]
    for b in('iyi','essiz','ust'):
        print(b,[d for d,_ in DL],'hepsi')
        for y in Y: print(f'  {AD[y]:16}',*[f'{Q(ort(W,[b],v,y,Y)):>5}' for _,v in DL],f"{Q(sum(ort(W,[b],v,y,Y) for _,v in DL)/8):>6}",[nn(W,[b],v,y) for _,v in DL][:3])
        import statistics as st
        print('  sapma',*[round(100*st.mean(abs(ort(W,[b],v,y,Y)-.5) for y in Y)) for _,v in DL])
    for b in('iyi','essiz','ust'):
        for ad,sv in(('tüm',TUM),('41-65',[46,49,52,56,59,60,62,65])):
            print('matris',b,ad)
            for y in Y: print(f'  {AD[y]:16}',*[f'{Q(ort(W,[b],sv,y,[z])) if z!=y else "·":>5}' for z in Y])
    D=dd(lambda:[0,0]); coz('dnpvp_duz',D); K=dd(lambda:[0,0]); coz('dnpvp',K)
    print('çarpan açık/kapalı'); 
    for b in('iyi','essiz'):
        for y in Y: print(f'  {b} {AD[y]:16}',Q(ort(K,[b],SV,y,Y)),Q(ort(D,[b],SV,y,Y)),'|',*[f'{Q(ort(K,[b],[s],y,Y))}>{Q(ort(D,[b],[s],y,Y))}' for s in SV],nn(D,[b],SV,y))
        print('  sapma',*[f"{round(100*st.mean(abs(ort(K,[b],[s],y,Y)-.5) for y in Y))}>{round(100*st.mean(abs(ort(D,[b],[s],y,Y)-.5) for y in Y))}" for s in SV])
    F=dd(lambda:[0,0])
    for n in('dnfark_parca','dnfark'):
        for o in oku(n):
            s=1 if o['w']=='A' else .5 if o['w']=='D' else 0
            for k in((n,o['b'],o['a']),(n,o['b'],'hep'),(n,o['b'],o['sv'])): F[k][0]+=s; F[k][1]+=1
    print('parça: silah takı zırh | hepsi eşsiz')
    for y in Y+['hep']+SV: print(f'  {AD.get(y,y)!s:16}',*[P(*F['dnfark_parca',b,y]) for b in('esilah','etaki','ezirh')],'|',P(*F['dnfark','essiz',y]),F['dnfark_parca','esilah',y][1])
