import yeni,yeni_b,tur,re,sys
from ortak import *
X,V=yeni.tablolar(); _,Ve=yeni.tablolar(True); _,Vk=yeni.tablolar('kural'); # Vk: Sv 20 altı kuralı varken
YALNIZA='A' in sys.argv; XB,VB=({},{'_nb':{}}) if YALNIZA else yeni_b.tablolar(); X.update(XB); XE,VBe=yeni_b.tablolar(True)
X['TUR'],TD=tur.tur()
def h(b,y): return y100((V['pvp'] if b in B else V['benzersinif'])[b,y][0])
def rng(L): a,b=int(100*min(L)+.5),int(100*max(L)+.5); return f'%{a}' if a==b else f'%{a}–{b}'
def ar(y): return rng([V['pvp'][b,y][0] for b in B])
def d(b,dl,y): return y100(V['dil_'+b][dl,y][0])
def ar2(y,ds): return rng([V['dil_'+b][q,y][0] for b in('iyi','essiz','ust') for q in ds])
def ar3(ys,ds): return rng([V['dil_'+b][q,y][0] for b in('iyi','essiz','ust') for q in ds for y in ys])
def kayma(): return max(abs(int(100*Vk['pvp'][k][0]+.5)-int(100*Ve['pvp'][k][0]+.5)) for k in Vk['pvp'])
def g(y): return y100(V['grup']['hep',y][0])
_,Vz=yeni.tablolar('arti10') # artı sınırı +10'ken; aynı karakterler ve tohumlar
def zs(y,dl=None): return (lambda f:f"{y100(f(Vz))} → {y100(f(V))}")(lambda v:(v['dil_ust'][dl,y] if dl else v['pvp']['ust',y])[0])
X['ARTI9']=tb(['Eşsiz donanım, en yüksek artı','1–10','11–20','21–30','31–40','41–50','51–59','60–62','63–65','Hepsi'],[[ACK[y]]+[zs(y,q) for q in('1–10','11–20','21–30','31–40','41–50','51–59','60–62','63–65')]+[zs(y)] for y in Y])
def zfark(): return max(abs(int(100*Vz['pvp']['ust',y][0]+.5)-int(100*V['pvp']['ust',y][0]+.5)) for y in Y)
def zpr(k): return f"{y100(Vz['parca']['Hepsi normal +9, takı +3',k][0])} → {y100(V['parca']['Hepsi normal +9, takı +3',k][0])}"
_ez,_en=oku('esya_e','arti10'),oku('esya_e')
def esz(d_,a=1,b=65): f=lambda R:y100(ort([puan(r) for r in R if r['d']==d_ and a<=r['sv']<=b])); return f'{f(_ez)} → {f(_en)}'
def tursay(b,e): q=[o['t'] for o in oku('dnpvp',e)+oku('dnpvp_ara',e) if o['b']==b and o['sv']>=56]; return f"{sum(q)/len(q):.0f}"
ZIRHSAY=sum(1 for f in glob.glob('zz/ham/*.jsonl') for l in open(f) if l.strip())
def gar(): return rng([V['grup']['hep',y][0] for y in Y if y not in('otaci','bozan')])
W2=coz(['dnpvp_s20']); W3=coz(['dnpvp','dnpvp_ara','dnpvp_sicrama']); WK=coz(['dnpvp_duz63']); WZ=coz(['dnpvp_duz'])
def s20(b,s,y): return y100(pay(W2,[b],[s],y))
def s63(s,y): return y100(pay(W3,['iyi'],[s],y))
def z63(s,y): return y100(pay(WK,['iyi'],[s],y))
def z(b,y): return y100(pay(WZ,[b],SV,y))
def pr(a,k): return y100(V['parca'][a,k][0])
def nf(): return bin_(min(V['parca'][a,'hep'][1] for a,k in V['parca'] if k=='hep' and V['parca'][a,'hep'][1]))
def kc2(y,a,s): return rng([V['kac'][y,a,s,p][0] for p in(5,10)])
def kcs(): return rng([V['kac'][y,'çift Çapulcu Dişi, rakipte isabet hiç yokmuş gibi',s,p][0] for y in('agu','nisanci') for s in(56,65) for p in(5,10)])
def ac(b): return y100(V['_acc'][b,'hep'])
BZ=dd(list); [BZ[o['b']].append(puan(o)) for o in oku('benzer')]
def bz(b): return y100(ort(BZ[b]))
def nb(): return bin_(len(BZ['0']))
P=V['_pve']
def bp(b): return y100(P[b,0,'x','+0'][0]/P[b,0,'x','+0'][1])
def bp10(b): return y100(P[b,0,'x','+10'][0]/P[b,0,'x','+10'][1])
def enk(b,yer): return y100(min(P[b,0,y,yer][0]/P[b,0,y,yer][1] for y in Y))
def enk2(): return y100(min(P['essiz',65,y,'kule100'][0]/P['essiz',65,y,'kule100'][1] for y in Y if y!='otaci'))
def zr(b,k,y): return y100(P[b,65,y,k][0]/P[b,65,y,k][1])
def t(y,tr,sv,e='1'):
    k=[q for q in TD if q[0]==y and q[1]==sv and q[2][:-2].rstrip('_')==tr and q[2][-1]==e][0]; return y100(TD[k][0]/TD[k][1])
def tf(): f=lambda e:int(t('alaz','asa',65,e)[1:]); return f('1')-f('0')
X['ONCESI']=tb(['']+['Eşsiz +10' if b=='ust' else BA[b] for b in B],[[ACK[y]]+[f"%{int(100*Ve['pvp'][b,y][0]+.5)} → %{int(100*Vk['pvp'][b,y][0]+.5)}" for b in B] for y in Y])
# Sv 20 altı kuralının kaldırılması: aynı karakter ve tohum, önce -> sonra (kk/ham)
import sys as _s; _s.path.insert(0,'kk'); import tablo2
def k1(t,y): q=tablo2.o(t)[y]; assert len(q)==84,(t,y,len(q)); return y100(sum(q)/84)
def kr(l,y,p=''): return f'{k1(f"{p}once_{l}",y)} → {k1(f"{p}sonra_{l}",y)}'
for p_,n_ in(('','KURALIYI'),('e','KURALESSIZ')):
    assert all(tablo2.o(p_+'once_20')[y]==tablo2.o(p_+'sonra_20')[y] for y in Y)
    X[n_]=tb(['']+[f'Sv {l}' for l in range(12,20)]+['Sv 20 (değişmez)'],[[ACK[y]]+[kr(l,y,p_) for l in range(12,20)]+[k1(p_+'sonra_20',y)] for y in Y])
def arl(on,y,L):
    q=[round(100*sum(tablo2.o(f'{on}_{l}')[y])/84) for l in L]; return f'%{min(q)}–{max(q)}'
def sapma(p_):
    f_=lambda t: sum(abs(100*sum(tablo2.o(f'{p_}{t}_{l}')[y])/84-50) for l in range(12,20) for y in Y)/64
    return f"{f_('once'):.0f} → {f_('sonra'):.0f}"
def a63(l): 
    import json as J; q=[puan(o_,'A' if o_['a']=='agu' else 'B') for o_ in map(J.loads,open(f'kk2/ham/dnpvp_kapali_{l}_0.jsonl')) if 'agu' in(o_['a'],o_['z'])]; assert len(q)==84; return y100(sum(q)/84)
YENIDEN=sum(1 for f in glob.glob('kk/tum/*.jsonl') for l in open(f) if l.strip())
GB=dd(lambda:[0,0])
for n in('dngrup_benzer',):
    for o in oku(n):
        for me,w in((o['A'].split('+'),'A'),(o['B'].split('+'),'B')):
            for y in me: GB[o['b'],y][0]+=puan(o,w); GB[o['b'],y][1]+=1
X['GRUPBENZER']=tb(['','İyi normal','Kırık takı','Eski takı','Onarılmış takı'],[[ACK[y],y100(V['grup']['iyi',y][0])]+[y100(GB[b,y][0]/GB[b,y][1]) for b in('o0','o1','o2')] for y in Y])
# toplam savaş sayısı
import dort_rapor as D, duello_duz as DZ
X.update(DZ.tablolar())
def say_(): 
    n=sum(V['_n'].values())+sum(VB['_nb'].values()); n+=int(sum(r['tp'] for r in oku('agac_ag'))+sum(r['tp'] for r in oku('stat_st'))); n+=D.SAY+D.SAYC+DZ.SAYD-V['_n'].get('dngrup',0)-V['_n'].get('dngrup_benzer',0); return n
TOPLAM=bin_(round(say_(),-3))
def yd(n,y): return y100(VB['duzen'][n,y][0]) if (n,y) in VB['duzen'] else y100(yeni_b.duel('duello_'+n,False)[1][7,y,'*'][0]/yeni_b.duel('duello_'+n,False)[1][7,y,'*'][1])
def ye(n,y): return y100(VBe['duzen'][n,y][0])
def dusus(ys):
    L=[1-VB['_hasar'][y,65]/VBe['_hasar'][y,65] for y in ys]; return rng(L)
def sh(k,y): return y100(VB['sancak'][k,y][0])
def she(k,y): return y100(VBe['sancak'][k,y][0])
def pt(a): return y100(VB['parti'][a][0])
def pte(a): return y100(VBe['parti'][a][0])
def sf(n,e): return y100(VB['sefer'][n,e][0])
def sfh(n): R=oku('sefer_'+n); return ('%'+f"{100*ort(r['w']=='A' for r in R):.1f}".replace('.',','))
def sfu(n,e,y): return y100(VB['seferuz'][n,e,y][0])
def zor(k,y): return y100(VB['zoreski'][k,y][0])
def kayip():
    n=sum(r['w']!='A' for k in('sefer_iyi','tur1_c','tur2_y') for r in oku(k)); return 'tek kayıp yok' if n==0 else f'{n} kayıp var'
def ptc(sif):
    L=[]
    for l in X['PARTI'].split('\n')[2:]:
        c=[x.strip() for x in l.strip('| ').split('|')]; p=c[0].split(' + ')
        if len(p)==4 and (('Otacı' in p or 'Bozan' in p)==sif): L.append(int(c[3][1:])/100)
    return rng(L)
def tv(y): return rng([VB['tavan'][e,y][0] for e in('51–59','60–65')])
def tv3(): return rng([VB['tavan'][e,y][0] for e in('51–59','60–65') for y in('yaran','agu','nisanci')])
def boranen():
    L=[a for k in VB['_agac'] if k[1]=='boran' for a,_ in VB['_agac'][k]]+[sum(r['g'] for r in q)/sum(r['tp'] for r in q) for q in [[r for r in oku('stat_st') if r['y']=='boran' and r['sv']==sv and r['d']==d_] for sv in(30,60) for d_ in('bot','str','vit','dex','int','mp')] if q]; return y100(max(L))
CR={(o['sv'],o['a'],o['b']):o['c'] for o in map(json.loads,open('ham/carpan_k_0.jsonl'))}
def cr(sv,a,b): return f'{CR[sv,a,b]:.2f}'.replace('.',',')
def pay_(y): return rng([abs(VB['_hasar'][y,l]/VB['_hasareski'][y,l]-1) for l in(40,50,59,65)])
def engerek(): return rng([VB['_ksa']['nisanci',l]/VB['_ksb']['nisanci',l]-1 for l in(40,50,59,65)])
def boranhisar(): return sum(r['w']=='A' for r in oku('takim_t') if r['k']=='siege' and r['y']=='boran')
def oran(k,a,b): G=VB['_g']; return y100(abs(G[a,65][k]/G[b,65][k]-1))
def stt(sv,d_,y): return bin_(ort(r['su'] for r in oku('stat_st') if r['sv']==sv and r['d']==d_ and r['y']==y))
def ef(a): return rng([v[0] for k,v in VB['esya'].items() if k[0]==a])
def efa(a,es): return rng([VB['esya'][a,e][0] for e in es])
import ayir_v, karakter
X.update(D.X)
AY=ayir_v.veri()
def ok_(p): return f"{y100(p[0])} → {y100(p[1])}"
def kd(y): return ok_(AY['duello',y])
def kt(n,y): return ok_(AY[n,y])
def ko(k): return ok_(AY['oda',k])
def kk(a,y): return ok_(AY['takim',a,y])
def hp_(n): return round(max(v[1] for v in karakter.pay2(n).values())*100)
def uc(n,y): v=karakter.pay2(n)[y]; return y100(v[3]),y100(v[4])
def dalga(): return y100(min(ort(r['w']=='A' for r in oku('oda_o') if r['evre']=='wave' and r['kad']==kd_) for kd_ in {r['kad'] for r in oku('oda_o')}))
def sto(sv,d_,y): q=[r for r in oku('stat_st') if r['sv']==sv and r['d']==d_ and r['y']==y]; return y100(sum(r['g'] for r in q)/sum(r['tp'] for r in q))
import bos
X['BOSYUVA']=bos.tablo('tur2_yorta')[0]
def bosk(g): h,z=X['BOSYUVA'].split('\n')[0],[l for l in X['BOSYUVA'].split('\n') if l.startswith('| Hepsi')][0]; return z.split('|')[[c.strip() for c in h.split('|')].index(g)].strip()
# metindeki kesin sözlerin denetimi
def denet():
    s=[]
    for b in('orta','iyi','essiz'):
        for y in Y:
            v=P[b,0,y,'+0']; 
            if v[0]!=v[1]: s.append(('kendi seviyesi kayıp',b,y,v[:2]))
    for y in Y:
        v=P['essiz',0,y,'+10']
        if v[0]!=v[1]: s.append(('essiz +10 kayıp',y,v[:2]))
        if y!='boran' and V['essizfark'][y][0]<.985: s.append(('eşsizfark',y,V['essizfark'][y]))
    return s
def doldur(M):
    M=re.sub(r'\{\{(\w+)\}\}',lambda m:X[m[1]].rstrip(),M)
    return re.sub(r'<<(.+?)>>',lambda m:str(eval(m[1])),M)
if __name__=='__main__':
    print('DENETİM',denet()); 
    ES=open('eski08.md').read(); du=ES[ES.index('### Eşsiz +5 ile normal +7'):ES.index('### Eşyada boşluklar')].rstrip()
    e1='- Sonucu: Boynuz Yay (Sv 15) Sv 20’den 65’e kadar en iyi ya da en iyiye eşit yay. Yalman Balta (Sv 27) Sv 40’tan 65’e kadar Zırh Yaran’ın en iyi silahı. Ocak Yaran Gürz (Sv 30) Sv 65’te Sur’un en iyisi.'
    assert du.count(e1)==1; du=du.replace(e1,'- Sonucu: Boynuz Yay (Sv 15) Sv 20’den 65’e kadar en iyi yay ya da onun en çok %8 gerisinde. Yalman Balta (Sv 27) Sv 40’tan 65’e kadar Zırh Yaran’ın en iyi silahı. Ocak Yaran Gürz (Sv 30) Sv 65’te bile Sur’un en iyi silahının yalnız %5 gerisinde.')
    e2='Şanslar birebir aynı. +6’ya kadar'; assert du.count(e2)==1; du=du.replace(e2,'Silah, kalkan ve zırh +9’da, takı +3’te durur. Şanslar birebir aynı. +6’ya kadar')
    for q,r in((' | +9 | +10 |\n',' | +9 |\n'),('| %35 | %25 | %15 |','| %35 | %25 |'),('|---|---|---|---|---|---|---|---|---|---|\n| Normal','|---|---|---|---|---|---|---|---|---|\n| Normal')): assert q in du,q; du=du.replace(q,r)
    M=doldur(open('a.md').read()+('' if YALNIZA else open('b.md').read().replace('@@DURAGAN@@',du))); open('08_yeni.md','w').write(M); print(len(M)); print(re.sub(r'(?m)^\|.*\n','',M[M.index('# B. '):]) if '# B. ' in M else '')
