from ortak import *
import sys
def tablolar(eski=False):
    X={}; V={}   # X: hazır tablo, V: karşılaştırma için ham değer (ad -> {anahtar: (değer, savaş sayısı)})
    W=coz(['dnpvp','dnpvp_ara','dnpvp_sicrama'],eski); K=coz(['dnpvp'],eski); Z=coz(['dnpvp_duz'],eski)
    h=lambda b,y: pay(W,[b],SV,y) if b in('zayif','orta') else hepsi(W,b,y)
    X['PVPSINIF']=tb(['']+[BA[b] for b in B],[[ACK[y]]+[y100(h(b,y)) for b in B] for y in Y])
    V['pvp']={(b,y):(h(b,y),say(W,b,SV if b in('zayif','orta') else [s for _,v in DL for s in v],y)) for b in B for y in Y}
    for b in('iyi','essiz','ust'):
        X['PVP_'+b]=tb(['']+[d for d,_ in DL]+['Hepsi'],[[ACK[y]]+[y100(pay(W,[b],v,y)) for _,v in DL]+['**'+y100(hepsi(W,b,y))+'**'] for y in Y])
        V['dil_'+b]={(d,y):(pay(W,[b],v,y),say(W,b,v,y)) for d,v in DL for y in Y}
    for b in('iyi','essiz'):
        G=[46,49,52,56,59,60,61,62,63,64,65]; X['MAT_'+b]=tb(['Satırdaki, sütundakini']+[KS[y] for y in Y],[[ACK[y]]+['·' if y==z else y100(pay(W,[b],G,y,[z])) for z in Y] for y in Y])
    S2=coz(['dnpvp_s20'],eski)
    X['SIC20']=tb(['','İyi normal Sv 19','İyi normal Sv 20','Eşsiz +5 Sv 19','Eşsiz +5 Sv 20'],[[ACK[y]]+[y100(pay(S2,[b],[v],y)) for b in('iyi','essiz') for v in(19,20)] for y in Y])
    X['SIC63']=tb(['İyi normal donanım']+[f'Sv {s}' for s in range(60,66)],[[ACK[y]]+[y100(pay(W,['iyi'],[s],y)) for s in range(60,66)] for y in Y])
    V['s20']={(b,v,y):(pay(S2,[b],[v],y),say(S2,b,[v],y)) for b in('iyi','essiz') for v in(19,20) for y in Y}
    D63=coz(['dnpvp_duz63'],eski); V['duz63']={(s,y):(pay(D63,['iyi'],[s],y),42) for s in(62,63) for y in Y}
    X['CARPAN']=tb(['','İyi normal','İyi normal, çarpan kapalı','Eşsiz +5','Eşsiz +5, çarpan kapalı'],[[ACK[y]]+[y100(pay(t,[b],SV,y)) for b in('iyi','essiz') for t in(K,Z)] for y in Y])
    F=dd(lambda:[0,0])
    for n in('dnfark','dnfark_parca','dnfark_n10e','dnfark_benzer'):
        for o in oku(n,eski):
            for k in((n,o['b'],'hep'),(n,o['b'],o['sv']),(n,o['b'],o['a'])): F[k][0]+=puan(o); F[k][1]+=1
    r=lambda *k: F[k][0]/F[k][1] if k in F and F[k][1] else None
    PR=(('Yalnız takı eşsiz +2','dnfark_parca','etaki'),('Yalnız silah eşsiz +5','dnfark_parca','esilah'),('Hepsi eşsiz +5','dnfark','essiz'),('Hepsi normal +10, takı +3','dnfark','normal10'),('Bir basamak geride (Nadir +5, takı +1)','dnfark','orta'))
    X['PARCA']=tb(['Rakipten farkı','Hepsi','Sv 10','Sv 26','Sv 46','Sv 56','Sv 65'],[[a]+[y100(r(n,b,k)) for k in('hep',10,26,46,56,65)] for a,n,b in PR]+[['Yalnız zırh eşsiz +5','·','·','·','·',y100(r('dnfark_parca','ezirh',56)),y100(r('dnfark_parca','ezirh',65))]])
    V['parca']={(a,k):(r(n,b,k),F[n,b,k][1]) for a,n,b in PR for k in('hep',10,16,26,36,46,56,65)}
    V['n10e']={'n10e':(r('dnfark_n10e','normal10','hep'),1792)}; V['essizfark']={y:(r('dnfark','essiz',y),F['dnfark','essiz',y][1]) for y in Y}
    KC=dd(lambda:[0,0]); dg=dd(set); ac=dd(list)
    for n in('dnkac','dnkac_sifir'):
        for o in oku(n,eski):
            k=(o['y'],o['sv'],o['art'],o['sl'],o['km']); KC[k][0]+=puan(o); KC[k][1]+=1; dg[o['sl'],o['art']].add(o['dg'])
    kc=lambda *k: KC[k][0]/KC[k][1] if KC[k][1] else None
    KR=(('Kıymık Hançer (kaçınmasız)','normal','kendi'),('tek Çapulcu Dişi','tek','kendi'),('çift Çapulcu Dişi','cift','kendi'),('çift Çapulcu Dişi, rakipte İskelet Kemer','cift','iskelet'),('çift Çapulcu Dişi, rakipte isabet hiç yokmuş gibi','cift','sifir'))
    X['KACINMA']=tb(['','Sv 56, +5','Sv 56, +10','Sv 65, +5','Sv 65, +10'],[[f'{AD[y]}: {a}']+[y100(kc(y,s,p,sl,km)) for s in(56,65) for p in(5,10)] for y in('agu','nisanci') for a,sl,km in KR])
    V['kac']={(y,a,s,p):(kc(y,s,p,sl,km),KC[y,s,p,sl,km][1]) for y in('agu','nisanci') for a,sl,km in KR for s in(56,65) for p in(5,10)}; V['_dg']={k:sorted(v) for k,v in dg.items()}
    AC=dd(list)
    for o in oku('dnacc',eski): AC[o['b'],'hep'].append(o['tp']); AC[o['b'],o['y']].append(o['tp']); AC[o['b'],o['sv']].append(o['tp'])
    V['_acc']={k:round(sum(v)/len(v),3) for k,v in AC.items()}
    G=dd(lambda:[0,0]); H=dd(lambda:[0,0]); GN=dd(int)
    for n in('dngrup','dngrup_benzer'):
        for o in oku(n,eski):
            GN[o['b']]+=1
            for me,w in((o['A'].split('+'),'A'),(o['B'].split('+'),'B')):
                for y in me:
                    for k in((o['b'],y),)+((('hep',y),) if n=='dngrup' else ()): G[k][0]+=puan(o,w); G[k][1]+=1
                if n=='dngrup': c=min(3,sum(y in('otaci','bozan') for y in me)); H[c][0]+=puan(o,w); H[c][1]+=1
    gr=lambda b,y: G[b,y][0]/G[b,y][1] if G[b,y][1] else None
    X['GRUP']=tb(['','İyi normal','Eşsiz +10','İkisi birlikte'],[[ACK[y]]+[y100(gr(b,y)) for b in('iyi','ust','hep')] for y in sorted(Y,key=lambda y:-(gr('hep',y) or 0))])
    X['SIFACI']=tb(['Takımdaki şifacı sayısı','Kazanma'],[[('Hiç','Bir','İki','Üç ya da dört')[n],y100(H[n][0]/max(1,H[n][1]))] for n in range(4)]); V['grup']={(b,y):(gr(b,y),G[b,y][1]) for b in('iyi','ust','hep') for y in Y}; V['sifaci']={n:(H[n][0]/max(1,H[n][1]),H[n][1]) for n in range(4)}
    P=dd(lambda:[0,0,0,0.])
    for n in('dnpve','dnpve_zor','dnpve_benzer'):
        for o in oku(n,eski):
            for k in((o['b'],0,o['y'],o['yer']),(o['b'],o['sv'],o['y'],o['yer']),(o['b'],o['sv'],'x',o['yer']),(o['b'],0,'x',o['yer'])):
                d=P[k]; d[1]+=1
                if o['w']=='A': d[0]+=1; d[2]+=o['h']; d[3]+=o['hp']
    f=lambda b,yer,y,sv=0: '·' if not P[b,sv,y,yer][1] else y100(P[b,sv,y,yer][0]/P[b,sv,y,yer][1])+(f' · {round(P[b,sv,y,yer][2]/P[b,sv,y,yer][0])} · %{round(100*P[b,sv,y,yer][3]/P[b,sv,y,yer][0])}' if P[b,sv,y,yer][0] else '')
    X['PVE0']=tb(['Kendi seviyesi','Zayıf','Orta','İyi normal','Eşsiz +5'],[[ACK[y]]+[f(b,'+0',y) for b in('zayif','orta','iyi','essiz')] for y in Y]); X['PVE10']=tb(['10 seviye üstü','Zayıf','Orta','İyi normal','Eşsiz +5'],[[ACK[y]]+[f(b,'+10',y) for b in('zayif','orta','iyi','essiz')] for y in Y])
    KP=('cetin','yaman','kule60','kule80','kule100')
    for a,b in(('ZORorta','orta'),('ZORiyi','iyi'),('ZORessiz','essiz')): X[a]=tb(['','Çetin','Yaman','Kule 60','Kule 80','Kule 100'],[[ACK[y]]+[f(b,k,y,65).split(' ·')[0] for k in KP] for y in Y])
    V['pve']={(b,yer,y):(P[b,0,y,yer][0]/P[b,0,y,yer][1],P[b,0,y,yer][1]) for b in B for yer in('+0','+5','+10')+KP for y in Y if P[b,0,y,yer][1]}; V['_pve']=P
    # Zayıf benzerler (yalnız yeni)
    if not eski:
        Q=dd(list)
        for o in oku('benzer'): Q[o['b'],o['sv']].append(puan(o)); Q[o['b'],'hep'].append(puan(o))
        X['BENZER']=tb(['Takılan takılar','Sv 10','Sv 16','Sv 26','Sv 36','Ortalama'],[[a]+[y100(ort(Q[b,s])) for s in(10,16,26,36)]+['**'+y100(ort(Q[b,'hep']))+'**'] for b,a in(('yok','Takısız'),('yerel','O seviyenin normal takısı'),('0','Kırık (%30)'),('1','Eski (%40)'),('2','Onarılmış (%60)'),('essiz','Eşsiz'))])
        X['BENZERENIYI']=tb(['Takılan takılar']+[f'Sv {s}' for s in SV]+['Ortalama'],[[a]+[y100(r('dnfark_benzer',b,s)) for s in SV]+['**'+y100(r('dnfark_benzer',b,'hep'))+'**'] for b,a in(('o0','Kırık (%30)'),('o1','Eski (%40)'),('o2','Onarılmış (%60)'),('oe','Eşsiz'))])
        N=coz(['dnpvp','dnpvp_benzer']); X['BENZERSINIF']=tb(['','Normal takı','Kırık takı','Eski takı','Onarılmış takı','Eşsiz takı'],[[ACK[y]]+[y100(pay(N,[b],SV,y)) for b in('orta','o0','o1','o2','oe')] for y in Y])
        V['benzersinif']={(b,y):(pay(N,[b],SV,y),say(N,b,SV,y)) for b in('orta','o0','o1','o2','oe') for y in Y}
        X['BENZERERKEN']=tb(['Sv 10–36','Normal takı','Kırık takı','Eski takı','Onarılmış takı','Eşsiz takı'],[[ACK[y]]+[y100(pay(N,[b],SV[:4],y)) for b in('orta','o0','o1','o2','oe')] for y in Y])
        X['BENZERPVE']=tb(['10 seviye üstündeki bölümler','Normal takı','Kırık takı','Eski takı','Onarılmış takı'],[[ACK[y]]+[f(b,'+10',y) for b in('orta','o0','o1','o2')] for y in Y])
    V['_n']={n:len(oku(n,eski)) for n in('dnpvp','dnpvp_ara','dnpvp_sicrama','dnpvp_s20','dnpvp_duz','dnpvp_duz63','dnpvp_benzer','dnfark','dnfark_parca','dnfark_n10e','dnfark_benzer','benzer','dngrup','dngrup_benzer','dnpve','dnpve_zor','dnpve_benzer','dnkac','dnkac_sifir','dntur')}
    return X,V
if __name__=='__main__':
    X,V=tablolar('eski' in sys.argv)
    if 'eski' in sys.argv:
        O=json.load(open(S+'denge/x08.json')); print({k:X[{'SICRAMA':'SIC63'}.get(k,k)]==v for k,v in O.items() if {'SICRAMA':'SIC63'}.get(k,k) in X})
        for k,v in O.items():
            k2={'SICRAMA':'SIC63'}.get(k,k)
            if k2 in X and X[k2]!=v:
                a,b=X[k2].split('\n'),v.split('\n'); print(k,[(p,q) for p,q in zip(a,b) if p!=q][:2])
    else:
        for k,v in X.items(): print('##',k); print(v)
        print(V['_n'])
