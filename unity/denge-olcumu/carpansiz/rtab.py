# Raporun bütün tabloları
import sys; sys.path.insert(0,S:='/tmp/claude-0/s/333146627877/scratchpad/denge2/')
from tablo import *
import os; _cw=os.getcwd(); os.chdir(S); import dort; os.chdir(_cw)
DL=[('1–10',[10]),('11–20',[12,16,19]),('21–30',[26,29]),('31–40',[36,39]),('41–50',[46,49]),('51–59',[52,56,59]),('60–62',[60,61,62]),('63–65',[63,64,65])]
def topla(k): return cift(oku(k,'dnpvp')+oku(k,'dnpvp_ara')+oku(k,'dnpvp_sicrama'))
A,H=topla('acik'),topla('hepsi')
def gen(W,b,y):
    if b in('zayif','orta'): return pay(W,b,SV,y)
    L=[pay(W,b,s,y) for _,s in DL]; return (sum(L[:6])+(L[6]+L[7])/2)/7
kal=lambda s:f'**{s}**'
X={}
X['PVPGENEL']=tb(['']+sum([[f'{BA[b]}, bugün',kal(f'{BA[b]}, çarpansız')] for b in('iyi','essiz','ust')],[]),[[ACK[y]]+sum([[yz(gen(A,b,y)),kal(yz(gen(H,b,y)))] for b in('iyi','essiz','ust')],[]) for y in sorted(Y,key=lambda y:-gen(H,'iyi',y))])
X['PVPZAYIF']=tb(['']+sum([[f'{BA[b]}, bugün',kal(f'{BA[b]}, çarpansız')] for b in('zayif','orta')],[]),[[ACK[y]]+sum([[yz(gen(A,b,y)),kal(yz(gen(H,b,y)))] for b in('zayif','orta')],[]) for y in sorted(Y,key=lambda y:-gen(H,'iyi',y))])
for b in('iyi','essiz'): X['SEV_'+b]=tb([BA[b]+', çarpansız']+[d for d,_ in DL],[[ACK[y]]+[yz(pay(H,b,s,y)) for _,s in DL] for y in sorted(Y,key=lambda y:-gen(H,'iyi',y))])
X['MAT']=tb(['Satırdaki, sütundakini']+[KS[z] for z in Y],[[ACK[y]]+['·' if z==y else yz(pay(H,'iyi',[46,49,52,56,59,60,61,62,63,64,65],y,[z])) for z in Y] for y in Y])
def uzak(W,b): return ort(abs(100*gen(W,b,y)-50) for y in Y)
def ber(k,b,y=None): return ort(r['w'] not in('A','B') for r in oku(k,'dnpvp')+oku(k,'dnpvp_ara') if r['b']==b and (y is None or y in(r['a'],r['z'])))
# tek tek açma denemesi
AY={k:cift(okuk(f'hc2/d/{k}/dnpvp_0.jsonl')) for k in('yok','M','P','d2188','d2260','d2231','d4679','d2210','K','hepsi')}
X['TEKTEK']=tb(['']+[KS[y] for y in Y],[[ad]+[yz(pay(AY[k],'iyi',SV,y)) for y in Y] for k,ad in(('yok','Hepsi kapalı'),('M','Yalnız sınıf eşleşme tablosu açık'),('P','Yalnız yetenek hasarı ayarları açık'),('d2260','Yalnız Şifacı ve Sur’un gizli vuruş gücü açık'),('d2188','Yalnız şifa kısıtı açık'),('hepsi','Hepsi açık (bugünkü oyun)'))])
# yeniden seçilmiş yetenekler
KL=[26,36,46,56,65]
def kitli():
    Q=cift(oku('hepsi','dnpvp_kit')); R=oku('hepsi','dnpvp_kit'); R0=[r for r in oku('hepsi','dnpvp') if r['b'] in('iyi','essiz') and r['sv'] in KL]
    f=lambda R,b,y:ort(1 if (r['w']=='A')==(r['a']==y) and r['w'] in 'AB' else 0 for r in R if r['b']==b and y in(r['a'],r['z'])); d=lambda R,b,y:ort(r['w'] not in('A','B') for r in R if r['b']==b and y in(r['a'],r['z']))
    H0=cift(R0)
    X['KIT']=tb(['Sv 26–65','İyi normal, oyunun seçtiği yetenekler',kal('İyi normal, yeniden seçilmiş'),'Berabere','Eşsiz +5, oyunun seçtiği',kal('Eşsiz +5, yeniden seçilmiş'),'Berabere '],[[ACK[y]]+sum([[yz(pay(H0,b,KL,y)),kal(yz(pay(Q,b,KL,y))),yz(d(R,b,y)).replace('%','yüzde ')] for b in('iyi','essiz')],[]) for y in sorted(Y,key=lambda y:-pay(Q,'iyi',KL,y))])
    return Q,R
# 4'e 4
def dortlu():
    global E
    E={'Bugün':dort.oku(S+'gt/ham/ana'),'Tablo':dort.oku(S+'gt/ham/c0')}
    h={}
    for q in glob.glob(S+'hc/ham2/hepsi/[ab][sf][12]'): h.update(dort.oku(q))
    E['Hepsi']=h; print({k:sum(len(e['v']) for e in v.values()) for k,v in E.items()},file=sys.stderr)
    F=lambda k,kip,y,b=None,sv=None: (dort.fazla(dort.sec(E[k],kip,'serbest',b,sv),y) or (None,))[0]
    sr=sorted(Y,key=lambda y:-(F('Hepsi','anit',y)+F('Hepsi','banner',y)))
    X['DORT']=tb(['']+sum([[f'{ad}, bugün',f'{ad}, yalnız takım tablosu kapalı',kal(f'{ad}, hepsi kapalı')] for ad in('Anıt','Sancak')],[]),[[ACK[y]]+sum([[yz(F('Bugün',kp,y)),yz(F('Tablo',kp,y)),kal(yz(F('Hepsi',kp,y)))] for kp in('anit','banner')],[]) for y in sr])
    X['DORTSV']=tb(['Hepsi kapalı']+[f'Anıt Sv {s}' for s in(26,36,46,56,65)]+[f'Sancak Sv {s}' for s in(46,56,65)],[[ACK[y]]+[yz(F('Hepsi','anit',y,None,s)) for s in(26,36,46,56,65)]+[yz(F('Hepsi','banner',y,None,s)) for s in(46,56,65)] for y in sr])
    X['DORTB']=tb(['Hepsi kapalı','Anıt, iyi normal','Anıt, eşsiz +9','Sancak, iyi normal','Sancak, eşsiz +9'],[[ACK[y]]+[yz(F('Hepsi',kp,y,b)) for kp in('anit','banner') for b in('iyi','ust')] for y in sr])
    IK=(('sur','yaran'),('agu','nisanci'),('otaci','bozan'),('alaz','boran')); g=lambda k,kp,x,z:(dort.ikili(dort.sec(E[k],kp,'sinif'),x,z) or (None,))[0]
    X['DORTIKI']=tb(['']+sum([[f'{ad}, bugün',kal(f'{ad}, hepsi kapalı')] for ad in('Anıt','Sancak')],[]),[[f'{KS[x]} ({KS[z]} yerine)']+sum([[yz(g('Bugün',kp,x,z)),kal(yz(g('Hepsi',kp,x,z)))] for kp in('anit','banner')],[]) for x,z in IK])
    s=lambda k,kp,ku:(dort.sifacili(dort.sec(E[k],kp,'serbest'),ku) or (None,))[0]
    X['DORTSIF']=tb(['Şifacılı takım, şifacısıza karşı']+sum([[f'{ad}, bugün',kal(f'{ad}, hepsi kapalı')] for ad in('Anıt','Sancak')],[]),[[a]+sum([[yz(s('Bugün',kp,ku)),kal(yz(s('Hepsi',kp,ku)))] for kp in('anit','banner')],[]) for a,ku in(('Otacı ile',{'otaci'}),('Büyübozan ile',{'bozan'}),('Hangisi olursa',{'otaci','bozan'}))])
    return F,sr,s
# PvE
ks3=('acik','sinif','hepsi')
def uclu(n,f): return [yz(kaz(oku(k,n),f)) for k in ks3]
def pvet(yer,bs): return tb(['']+sum([[f'{BA[b]}, bugün',f'{BA[b]}, sınıf gücü kapalı',kal(f'{BA[b]}, hepsi kapalı')] for b in bs],[]),[[ACK[y]]+sum([(lambda u:[u[0],u[1],kal(u[2])])(uclu('dnpve',lambda r:r['b']==b and r['yer']==yer and r['y']==y)) for b in bs],[]) for y in Y]+[['Hepsi']+sum([(lambda u:[u[0],u[1],kal(u[2])])(uclu('dnpve',lambda r:r['b']==b and r['yer']==yer)) for b in bs],[])])
X['PVE0']=pvet('+0',('iyi',)); X['PVE0b']=pvet('+0',('zayif','essiz')); X['PVE10']=pvet('+10',('iyi','essiz'))
AT={'acik':'Bugün','sinif':'Sınıf gücü kapalı','hepsi':'Hepsi kapalı'}
X['DONANIM']=tb(['Kendi seviyesi','Zayıf','Orta','İyi normal','Eşsiz +5','Eşsiz +9'],[[AT[k]]+[yz(kaz(oku(k,'dnpve'),lambda r:r['b']==b and r['yer']=='+0')) for b in BA] for k in ks3])
EV=[('1–9',1,9),('10',10,10),('11–20',11,20),('21–30',21,30),('31–40',31,40),('41–50',41,50),('51–59',51,59),('60–65',60,65)]
def seft(n): return tb(['Seviye']+[e for e,_,_ in EV]+['Hepsi'],[[AT[k]]+[yz(kaz(oku(k,'sefer_'+n),lambda r:a<=r['sv']<=b)) for _,a,b in EV]+[yz(kaz(oku(k,'sefer_'+n)))] for k in ks3])
for n in('zayif','orta','iyi'): X['SEF_'+n]=seft(n)
X['SEFTUR']=tb(['']+[f'{a}, {t}' for a in('Orta','Tam') for t in('olağan','kapı','bey')],[[AT[k]]+[yz(kaz(oku(k,'sefer_'+n),lambda r:r['tur']==t)) for n in('orta','iyi') for t in('mob','gate','boss')] for k in ks3])
X['SEFUZ']=tb(['Sv 10–65']+[f'{a}, {t}' for a in('Orta','Tam') for t in('sınıf gücü kapalı','hepsi kapalı')],[[ACK[y]]+[yz(kaz(oku(k,'sefer_'+n),lambda r:r['y']==y)) for n in('orta','iyi') for k in('sinif','hepsi')] for y in Y])
ZK=(('cetin','Çetin'),('yaman','Yaman'),('kule60','Kule 60'),('kule80','Kule 80'),('kule100','Kule 100'))
def zort(b,k): return tb([f'{BA[b]}, {AT[k].lower()}']+[a for _,a in ZK],[[ACK[y]]+[yz(kaz(oku(k,'dnpve_zor'),lambda r:r['b']==b and r['y']==y and r['yer']==q)) for q,_ in ZK] for y in Y])
for b,k in(('iyi','acik'),('iyi','sinif'),('essiz','acik'),('essiz','sinif'),('essiz','hepsi')): X[f'ZOR_{b}_{k}']=zort(b,k)
def zo(b,k,q,y=None): return yz(kaz(oku(k,'dnpve_zor'),lambda r:r['b']==b and r['yer']==q and (y is None or r['y']==y)))
X['ZOROZET']=tb(['Sv 65']+[a for _,a in ZK],[[f'{BA[b]}, {AT[k].lower()}']+[zo(b,k,q) for q,_ in ZK] for b in('orta','iyi','essiz') for k in ks3])
X['OCAK']=tb(['']+[f'{AT[k]}, {a}' for a in('Ocak','Kule') for k in ks3],[[ACK[y]]+[yz(kaz(oku(k,'derin_d'),lambda r:r['k']==q and r['y']==y)) for q in('depth','kule') for k in ks3] for y in Y])
KP=dict(akin='Akın',rift='Gök Yarığı',seal='Mühürlü Oda',av5='Avcı Seferi, 5. taş',av10='Avcı Seferi, Av Kaptanı',nbdalga='Kristal Nöbeti, dalga',nbmuhafiz='Kristal Nöbeti, muhafız',nbbey='Kristal Nöbeti, bey')
KD={k:okuk(K2[k]+'kip/cykip_*.jsonl') for k in K2}
X['KIP']=tb(['Kazanma']+[f'{BA[b]}, {AT[k].lower()}' for b in('iyi','essiz') for k in ks3],[[KP[q]]+[yz(kaz(KD[k],lambda r:r['b']==b and r['kip']==q)) for b in('iyi','essiz') for k in ks3] for q in KP])
X['KIPUZ']=tb(['İyi normal, sınıf gücü kapalı']+[KP[q].replace('Kristal Nöbeti','Nöbet').replace('Avcı Seferi','Avcı') for q in KP if q!='av5'],[[ACK[y]]+[yz(kaz(KD['sinif'],lambda r:r['b']=='iyi' and r['kip']==q and r['y']==y)) for q in KP if q!='av5'] for y in Y])
def has(k,b,q,y): return ort(r['bhas'] for r in KD[k] if r['b']==b and r['kip']==q and r['y']==y)/1000
X['HASAR']=tb(['Vurulan hasar, bin']+[f'{a}, {AT[k].lower()}' for a in('Oba Avı','Dünya Baskını') for k in ks3],[[ACK[y]]+[f"{has(k,'iyi',q,y):.0f}" for q in('clanboss','baskin') for k in ks3] for y in Y])
X['HISAR']=tb(['']+[AT[k] for k in ks3],[[ACK[y]]+[yz(kaz(oku(k,'takim_t'),lambda r:r['k']=='siege' and r['y']==y)) for k in ks3] for y in Y])
KDR=[]; [KDR.append(r['kad']) for r in oku('acik','oda_o') if r['kad'] not in KDR]
def kadad(q):
    p_=q.split('+'); return f'{len(p_)} {KS[p_[0]]}' if len(set(p_))==1 else ' + '.join(KS[z] for z in p_)
od=lambda x:f'{x:.1f}'.replace('.',',')
X['PARTI']=tb(['Kadro, bey savaşı','Bugün',kal('Çarpansız'),'Tur, bugün','Tur, çarpansız','Ölen, bugün','Ölen, çarpansız'],[[kadad(q),yz(kaz(oku('acik','oda_o'),lambda r:r['kad']==q and r['evre']=='boss')),kal(yz(kaz(oku('hepsi','oda_o'),lambda r:r['kad']==q and r['evre']=='boss')))]+[f(ort(r[a] for r in oku(k,'oda_o') if r['kad']==q and r['evre']=='boss')) for a,f in(('t',lambda v:str(round(v))),('olen',od)) for k in('acik','hepsi')] for q in KDR])
# gizli güç
PD={}
for l in open(S+'hc2/pay.txt'):
    if l.startswith('PAY'): _,lv,b,y,*x=l.split(); PD[int(lv),b,y]=[float(q) for q in x]
yt=lambda v:'0' if abs(v-1)<.005 else f"{'+' if v>1 else '−'}%{abs(round(100*(v-1)))}"
vur=lambda y,v:v[2] if y in('alaz','boran','otaci','bozan') else v[1]
X['GUC']=tb(['']+[f'Sv {s}' for s in(16,26,36,46,56,65)],[[ACK[y]]+[f'can {yt(PD[s,"iyi",y][0])}, vuruş {yt(vur(y,PD[s,"iyi",y]))}' for s in(16,26,36,46,56,65)] for y in Y])
# eşya
pu=lambda R:ort(p(r) for r in R)
X['ESYA']=tb(['İyi normal giyen rakibe karşı','Bugün',kal('Çarpansız')],[[a]+[yz(pu(r for r in oku('acik',n) if r['b']==b)),kal(yz(pu(r for r in oku('hepsi',n) if r['b']==b)))] for a,n,b in(('Yalnız takı eşsiz +2','dnfark_parca','etaki'),('Yalnız silah eşsiz +5','dnfark_parca','esilah'),('Yalnız zırh eşsiz','dnfark_parca','ezirh'),('Hepsi eşsiz +5','dnfark','essiz'),('Hepsi normal +9','dnfark','normal10'),('Hepsi orta','dnfark','orta'))])
X['TAKI']=tb(['Normal takı giyen rakibe karşı','Bugün',kal('Çarpansız')],[[a]+[yz(pu(r for r in oku('acik','benzer') if r['b']==b)),kal(yz(pu(r for r in oku('hepsi','benzer') if r['b']==b)))] for a,b in(('Takısız','yok'),('Kırık takı','0'),('Eski takı','1'),('Onarılmış takı','2'),('Normal takı','yerel'),('Eşsiz takı','essiz'))])
X['KACIN']=tb(['','Bugün',kal('Çarpansız')],[[f'{KS[y]}, {a}']+[yz(pu(r for r in oku('acik','dnkac') if r['y']==y and r['sl']==s and r['km']=='kendi')),kal(yz(pu(r for r in oku('hepsi','dnkac') if r['y']==y and r['sl']==s and r['km']=='kendi')))] for y in('agu','nisanci') for a,s in(('Kıymık Hançer','normal'),('tek Çapulcu Dişi','tek'),('çift Çapulcu Dişi','cift'))])
SAYI=lambda:sum(len(oku('hepsi',n,False)) for n in sorted({os.path.basename(f)[:-8] for f in glob.glob(S+'hc/ham_hepsi/*_0.jsonl')}))+sum(len(oku('sinif',n,False)) for n in sorted({os.path.basename(f)[:-8] for f in glob.glob(S+'hc/ham_sinif/*_0.jsonl')}))+sum(len(v) for v in KD.values())
if __name__=='__main__':
    for k in sys.argv[1:] or X: print('##',k); print(X[k])
