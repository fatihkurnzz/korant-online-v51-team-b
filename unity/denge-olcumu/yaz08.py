from don4 import *
from don2 import pve
import re
W=dd(lambda:[0,0]); coz('dnpvp',W); coz('dnpvp_ara',W); coz('dnpvp_sicrama',W)
D7=[d for d in DL[:6]]; AG=[(d,v) for d,v in DL]
def y100(x): return '·' if x is None else f'%{round(100*x)}'
def dil(b,y): return [ort(W,[b],v,y,Y) for _,v in DL]
def hep(b,y): L=dil(b,y); return (sum(L[:6])+(L[6]+L[7])/2)/7
def tb(bas,sat): return '| '+' | '.join(bas)+' |\n|'+'---|'*len(bas)+'\n'+'\n'.join('| '+' | '.join(map(str,s)) +' |' for s in sat)+'\n'
ACK=dict(sur='Sur Bekçisi (tank)',yaran='Zırh Yaran (balta)',agu='Ağu Ustası (hançer)',nisanci='Keskin Nişancı (yay)',otaci='Otacı (güçlendirici)',bozan='Büyübozan (zayıflatıcı)',alaz='Alazcı (ateş)',boran='Boran Bilgesi (yıldırım)')
SN=dict(sur='Savaşçı',yaran='Savaşçı',agu='Suikastçı',nisanci='Suikastçı',otaci='Şifacı',bozan='Şifacı',alaz='Büyücü',boran='Büyücü')
BA=dict(zayif='Zayıf',orta='Orta',iyi='İyi normal',essiz='Eşsiz +5',ust='Eşsiz +10')
def pvpt(b): return tb(['']+[d for d,_ in DL]+['Hepsi'],[[ACK[y]]+[y100(x) for x in dil(b,y)]+['**'+y100(hep(b,y))+'**'] for y in Y])
KS=['Sur','Yaran','Ağu','Nişancı','Otacı','Bozan','Alaz','Boran']; GEC=[46,49,52,56,59,60,61,62,63,64,65]
def mat(b,sv): return tb(['Satırdaki, sütundakini']+KS,[[ACK[y]]+['·' if y==z else y100(ort(W,[b],sv,y,[z])) for z in Y] for y in Y])
F=dd(lambda:[0,0])
for n in('dnfark_parca','dnfark','dnfark_n10e'):
    for o in oku(n):
        s=1 if o['w']=='A' else .5 if o['w']=='D' else 0
        for k in((n,o['b'],o['a']),(n,o['b'],'hep'),(n,o['b'],o['sv'])): F[k][0]+=s; F[k][1]+=1
R=lambda *k: P(*F[k])
Dz=dd(lambda:[0,0]); coz('dnpvp_duz',Dz); K=dd(lambda:[0,0]); coz('dnpvp',K)
PV=pve(); q=lambda d:'·' if not d[1] else f'%{round(100*d[0]/d[1])}'
G=dd(lambda:[0,0]); H=dd(lambda:[0,0])
for o in oku('dngrup'):
    a,b=o['A'].split('+'),o['B'].split('+')
    for me,w in((a,'A'),(b,'B')):
        s=1 if o['w']==w else .5 if o['w']=='D' else 0
        for y in me: 
            for k in((o['b'],y),('hep',y)): G[k][0]+=s; G[k][1]+=1
        n=min(3,sum(y in('otaci','bozan') for y in me)); H[n][0]+=s; H[n][1]+=1
KC=dd(lambda:[0,0])
for n in('dnkac','dnkac_sifir'):
    for o in oku(n):
        s=1 if o['w']=='A' else .5 if o['w']=='D' else 0
        KC[o['y'],o['sv'],o['art'],o['sl'],o['km']][0]+=s; KC[o['y'],o['sv'],o['art'],o['sl'],o['km']][1]+=1
kc=lambda *k: P(*KC[k])
if __name__=='__main__':
    X={}
    X['PVPSINIF']=tb(['']+[BA[b] for b in B],[[ACK[y]]+[y100(ort(W,[b],SV,y,Y)) if b in('zayif','orta') else y100(hep(b,y)) for b in B] for y in Y])
    for b in('iyi','essiz','ust'): X['PVP_'+b]=pvpt(b)
    X['MAT_iyi']=mat('iyi',GEC); X['MAT_essiz']=mat('essiz',GEC)
    X['SICRAMA']=tb(['İyi normal donanım','Sv 60','Sv 61','Sv 62','Sv 63','Sv 64','Sv 65'],[[ACK[y]]+[y100(ort(W,['iyi'],[s],y,Y)) for s in(60,61,62,63,64,65)] for y in Y])
    S2=dd(lambda:[0,0]); coz('dnpvp_s20',S2); X['SIC20']=tb(['','İyi normal Sv 19','İyi normal Sv 20','Eşsiz +5 Sv 19','Eşsiz +5 Sv 20'],[[ACK[y]]+[y100(ort(S2,[b],[v],y,Y)) for b in('iyi','essiz') for v in(19,20)] for y in Y])
    X['CARPAN']=tb(['','İyi normal','İyi normal, çarpan kapalı','Eşsiz +5','Eşsiz +5, çarpan kapalı'],[[ACK[y]]+[y100(ort(t,[b],SV,y,Y)) for b in('iyi','essiz') for t in(K,Dz)] for y in Y])
    X['PARCA']=tb(['Rakipten farkı','Hepsi','Sv 10','Sv 26','Sv 46','Sv 56','Sv 65'],[[ad]+[R(n,b,k) for k in('hep',10,26,46,56,65)] for ad,n,b in(('Yalnız takı eşsiz +2','dnfark_parca','etaki'),('Yalnız silah eşsiz +5','dnfark_parca','esilah'),('Hepsi eşsiz +5','dnfark','essiz'),('Hepsi normal +10, takı +3','dnfark','normal10'),('Bir basamak geride (Nadir +5, takı +1)','dnfark','orta'))]+[['Yalnız zırh eşsiz +5','· ','·','·','·',R('dnfark_parca','ezirh',56),R('dnfark_parca','ezirh',65)]])
    X['N10E']=R('dnfark_n10e','normal10','hep')
    X['KACINMA']=tb(['','Sv 56, +5','Sv 56, +10','Sv 65, +5','Sv 65, +10'],[[f'{AD[y]}: {ad}']+[kc(y,s,a,sl,km) for s in(56,65) for a in(5,10)] for y in('agu','nisanci') for ad,sl,km in(('Kıymık Hançer (kaçınmasız)','normal','kendi'),('tek Çapulcu Dişi','tek','kendi'),('çift Çapulcu Dişi','cift','kendi'),('çift Çapulcu Dişi, rakipte İskelet Kemer','cift','iskelet'),('çift Çapulcu Dişi, rakipte isabet hiç yokmuş gibi','cift','sifir'))])
    X['GRUP']=tb(['','İyi normal','Eşsiz +10','İkisi birlikte'],[[ACK[y]]+[P(*G[b,y]) for b in('iyi','ust','hep')] for y in sorted(Y,key=lambda y:-G['hep',y][0]/G['hep',y][1])])
    X['SIFACI']=tb(['Takımdaki şifacı sayısı','Kazanma'],[[('Hiç','Bir','İki','Üç ya da dört')[n],P(*H[n])] for n in range(4)])
    f=lambda b,yer,y: (lambda d: q(d)+(f' · {round(d[2]/d[0])} · %{round(100*d[3]/d[0])}' if d[0] else ''))(PV[b,0,y,yer])
    X['PVE0']=tb(['Kendi seviyesi','Zayıf','Orta','İyi normal','Eşsiz +5'],[[ACK[y]]+[f(b,'+0',y) for b in('zayif','orta','iyi','essiz')] for y in Y])
    X['PVE10']=tb(['10 seviye üstü','Zayıf','Orta','İyi normal','Eşsiz +5'],[[ACK[y]]+[f(b,'+10',y) for b in('zayif','orta','iyi','essiz')] for y in Y])
    g=lambda b,yer,y: q(PV[b,65,y,yer])
    for ad,b in(('ZORorta','orta'),('ZORiyi','iyi'),('ZORessiz','essiz')): X[ad]=tb(['','Çetin','Yaman','Kule 60','Kule 80','Kule 100'],[[ACK[y]]+[g(b,k,y) for k in('cetin','yaman','kule60','kule80','kule100')] for y in Y])
    json.dump(X,open('x08.json','w'),ensure_ascii=False)
    for k,v in X.items(): print('##',k); print(v)
