# 4'e 4 bölümünün tabloları ve metinde kullanılan sayılar
import glob,json
import numpy as np
import dort,dort_sinif as ds
from dort import K,PR
from ortak import tb,ACK,AD,bin_
G='/tmp/claude-0/s/333146627877/scratchpad/denge2/gt/ham/'
E=dort.oku(G+'c0'); C=dort.oku(G+'ana') # E: gizli çarpan kapalı (asıl ölçüm), C: aynı takımlar ve tohumlar, çarpan açık (oyunun bugünkü hâli)
Y_=lambda q:'·' if q is None else f'%{int(100*q[0]+.5)}'
YP=lambda q:'·' if q is None else f'%{int(100*q[0]+.5)} ±{int(196*0+100*q[1]+.5)}'
KIP={'anit':(26,36,46,56,65),'banner':(46,56,65)}
f=lambda kip,y,b=None,sv=None,Q=E: dort.fazla(dort.sec(Q,kip,'serbest',b,sv),y)
sira=sorted(K,key=lambda y:-(f('anit',y)[0]+f('banner',y)[0]))
X={}
X['DORTGENEL']=tb(['Takımında ondan fazla olan taraf','Anıt, iyi normal','Anıt, eşsiz +9','**Anıt**','Sancak, iyi normal','Sancak, eşsiz +9','**Sancak**'],[[ACK[y]]+[Y_(f(k,y,b)) if b else '**'+Y_(f(k,y))+'**' for k in KIP for b in('iyi','ust',None)] for y in sira])
X['DORTSEVIYE']=tb(['']+[f'Anıt Sv {s}' for s in KIP['anit']]+[f'Sancak Sv {s}' for s in KIP['banner']],[[ACK[y]]+[Y_(f(k,y,None,s)) for k in KIP for s in KIP[k]] for y in sira])
def sif(kip,kume,b=None,sv=None): return dort.sifacili(dort.sec(E,kip,'serbest',b,sv),kume)
X['DORTSIFACI']=tb(['Şifacılı takım, şifacısıza karşı','Anıt, iyi normal','Anıt, eşsiz +9','Sancak, iyi normal','Sancak, eşsiz +9'],[[a]+[YP(sif(k,s,b)) for k in KIP for b in('iyi','ust')] for a,s in(('Otacı ile',{'otaci'}),('Büyübozan ile',{'bozan'}),('İkisinden biri',PR))])
IK=(('sur','yaran'),('agu','nisanci'),('otaci','bozan'),('alaz','boran'))
def iki(kip,x,y,b=None,sv=None,Q=E): return dort.ikili(dort.sec(Q,kip,'sinif',b,sv),x,y)
X['DORTIKILI']=tb(['İkisinden hangisi?']+[f'Anıt Sv {s}' for s in KIP['anit']]+['**Anıt**']+[f'Sancak Sv {s}' for s in KIP['banner']]+['**Sancak**'],[[f'{AD[x]} ({AD[y]} yerine)']+sum(([Y_(iki(k,x,y,None,s)) for s in KIP[k]]+['**'+Y_(iki(k,x,y))+'**'] for k in KIP),[]) for x,y in IK])
def tk(kip): return dort.takimlar(dort.sec(E,kip,'sinif'))
def tad(t): return ', '.join(AD[y] for y in t.split('+'))
X['DORTTAKIM']=tb(['','Anıt','','Sancak',''],[[f'En iyi {i+1}' if i>=0 else f'En kötü {-i}',tad(tk('anit')[i][0]),Y_(tk('anit')[i][1:]),tad(tk('banner')[i][0]),Y_(tk('banner')[i][1:])] for i in(0,1,2,-3,-2,-1)])
I={k:ds.ist(G+'c0',o) for k,o in(('anit','a'),('banner','s'))}; KU={k:ds.kul(G+'c0',k) for k in KIP}
yz=lambda v:f'%{int(100*v+.5)}'; od=lambda v:f'{v:.1f}'.replace('.',',')
def dok(kip): return tb(['Karakter başına, savaş ortalaması','Takımın rakibe hasarındaki payı']+(['Takımın anıta hasarındaki payı'] if kip=='anit' else [])+['İyileştirme (takımın toplam canına oranla)','Öldürme','Ölme'],[[ACK[y],yz(I[kip][y]['hasar'])]+([yz(I[kip][y]['anit'])] if kip=='anit' else [])+[yz(I[kip][y]['sifa']),od(I[kip][y]['oldurme']),od(I[kip][y]['olum'])] for y in sira])
X['DORTDOKANIT']=dok('anit'); X['DORTDOKSANCAK']=dok('banner')
if C:
    X['DORTCARPAN']=tb(['','Anıt, çarpan açık','**Anıt, kapalı**','Sancak, çarpan açık','**Sancak, kapalı**'],[[ACK[y]]+[Y_(f(k,y,None,None,q)) if q is C else '**'+Y_(f(k,y))+'**' for k in KIP for q in(C,E)] for y in sira])
    X['DORTCARPIKI']=tb(['','Anıt, çarpan açık','**Anıt, kapalı**','Sancak, çarpan açık','**Sancak, kapalı**'],[[f'{AD[x]} ({AD[y]} yerine)']+[Y_(iki(k,x,y,None,None,q)) if q is C else '**'+Y_(iki(k,x,y))+'**' for k in KIP for q in(C,E)] for x,y in IK])
def kitler():
    ad=lambda s:ds.YJ.get(s,s); s=[]
    for kip,bas in(('anit','Anıt'),('banner','Sancak')):
        for l in sorted(open(G+f'../aday/secim_{kip}.txt'),key=lambda l:(K.index(l.split('|')[3]),l.split('|')[2])):
            _,ag,sv,y,k=l.strip().split('|'); s.append([f'{bas}, {AD[y]}, Sv {sv}','ikinci ağaç' if ag=='2' else 'uzmanlık ağacı',', '.join(map(ad,k.split(',')))])
    return tb(['Seçim','Puanın çoğu','Yetenekler'],s)
X['DORTKIT']=kitler()
SAY=sum(len(e['v']) for e in E.values()); SAYC=sum(len(e['v']) for e in C.values())
def cok(kip,y,n=3,sv=None): return ', '.join(ds.YJ.get(s,s) for s,_ in KU[kip][0][y if sv is None else (y,sv)].most_common(n) )
def anitpay(y): return yz(KU['anit'][1][y])
def esl(kip,y,i): q=ds.es(E,y,kip=kip,diz='serbest')[i]; return f'{AD[q[0]]} (%{int(100*q[1]+.5)})'
def rkp(kip,y,i): q=ds.rakip(E,y,kip=kip,diz='serbest')[i]; return f'{AD[q[0]]} (%{int(100*q[1]+.5)})'
def g(kip,y,b=None,sv=None): return Y_(f(kip,y,b,sv))
def c(kip,y,sv=None): return Y_(f(kip,y,None,sv,C)) # çarpan açıkken
def ik(kip,x,y,b=None,sv=None): return Y_(iki(kip,x,y,b,sv))
def ikc(kip,x,y,sv=None): return Y_(iki(kip,x,y,None,sv,C))
def sfa(kip,b=None,kume=PR,sv=None): return Y_(sif(kip,kume,b,sv))
D_={n:dort.oku(G+'d0/'+n) for n in('m6','m25','otokit','zayif')}
def duy(n,y): return Y_(dort.fazla(dort.sec(D_[n],'anit','serbest'),y))
def duyana(y): return Y_(dort.fazla(dort.sec(E,'anit','serbest','iyi',(46,65)),y))
def duysif(n): return Y_(dort.sifacili(dort.sec(E,'anit','serbest','iyi',(46,65)) if n=='ana' else dort.sec(D_[n],'anit','serbest'),PR))
def dirilt(sv): return od(I['banner']['bozan',sv]['diriltme'])
def aralik(y): v=[int(x[1:]) for x in [duyana(y)]+[duy(n,y) for n in('m6','m25','otokit')]]; return f'%{min(v)}–{max(v)}'
def arasi(acik=False): v=[int(100*f(k,y,None,None,C if acik else E)[0]+.5) for k in KIP for y in K if y not in('alaz','agu')]; return f'%{min(v)}–{max(v)}'
def uzak(kip,acik=False): return od(np.mean([abs(100*f(kip,y,None,None,C if acik else E)[0]-50) for y in K]))
def raunt(n): return f"{np.mean([r['r'] for e in (dort.sec(E,'anit','serbest','iyi',(46,65)) if n=='ana' else D_[n].values()) for r in e['v']]):.0f}"
def ist(kip,y,k): v=I[kip][y][k]; return od(v) if k in('oldurme','olum','diriltme','tur') else yz(v)
X['DORTTARZ']=tb(['Anıt, Sv 46 ve 65, iyi normal','Asıl ölçüm','Öldürmeye oynar','Anıta koşar','Otomatik yetenek seçimi'],[[ACK[y],duyana(y)]+[duy(n,y) for n in('m6','m25','otokit')] for y in sira]+[['Şifacılı takım, şifacısıza karşı']+[duysif(n) for n in('ana','m6','m25','otokit')]])
X['DORTZAYIF']=tb(['Anıt, Sv 26 ve 36','İyi normal','Kırık takı','Eski takı','Onarılmış takı'],[[ACK[y],Y_(f('anit',y,'iyi',(26,36)))]+[Y_(dort.fazla(dort.sec(D_['zayif'],'anit','serbest',b),y)) for b in('o0','o1','o2')] for y in sira])
if __name__=='__main__':
    print(SAY,'savaş'); [print(k+'\n'+v) for k,v in X.items()]
    for kip in KIP: print(kip,'A payı %.3f'%dort.ataraf(dort.sec(E,kip)),'raunt/tur',np.mean([r.get('r',r['t']) for e in dort.sec(E,kip) for r in e['v']]))
