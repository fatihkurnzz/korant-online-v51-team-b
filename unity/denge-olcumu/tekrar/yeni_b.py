from ortak import *
import sys
def duel(n,eski):
    R=oku(n,eski); W=dd(lambda:[0,0])
    for r in R:
        a,b=r['a'],r['b']
        if a==b: continue
        g=.5 if r['w'] not in 'AB' else float(r['w']=='A')
        for e in (ev(r['sv']),7):
            for k,x in(((e,a,b),g),((e,a,'*'),g),((e,b,a),1-g),((e,b,'*'),1-g)): W[k][0]+=x; W[k][1]+=1
    return R,W
def yz(v): return None if v is None else v
def tablolar(eski=False):
    X={}; V={}
    q=lambda W,k: W[k][0]/W[k][1] if W[k][1] else None
    D={n:duel('duello_'+n,eski) for n in('iyi','duz','eski','on1','on2','orta','kes')}
    X['DUZENLEME']=tb(['Tüm seviyeler','Düzenlemeden önce','Bugün','Bugün, gizli çarpan kapalı'],[[ACK[y]]+[y100(q(D[n][1],(7,y,'*'))) for n in('eski','iyi','duz')] for y in Y])
    V['duzen']={(n,y):(q(D[n][1],(7,y,'*')),D[n][1][7,y,'*'][1]) for n in('eski','iyi','duz','orta','on2') for y in Y}
    X['TAMDUELLO']=tb(['']+['Sv 10']+EV[1:]+['Hepsi'],[[ACK[y]]+[y100(q(D['iyi'][1],(e,y,'*'))) for e in range(7)]+['**'+y100(q(D['iyi'][1],(7,y,'*')))+'**'] for y in Y])
    X['ONERI']=tb(['Denenen set']+EV+['Hepsi','Bugünkü hepsi'],[[ACK[y]]+[y100(q(D['on1'][1],(e,y,'*'))) for e in range(7)]+[y100(q(D['on1'][1],(7,y,'*'))),y100(q(D['iyi'][1],(7,y,'*')))] for y in Y])
    sp=lambda n,e: ort(abs(q(D[n][1],(e,y,'*'))-.5) for y in Y) if D[n][0] else None
    X['SAPMA']=tb(['%50’den ortalama sapma']+EV,[[a]+[('·' if sp(n,e) is None else str(int(100*sp(n,e)+.5))) for e in range(7)] for a,n in(('Bugün','iyi'),('Denenen set','on1'))]); V['_n1']={n:len(D[n][0]) for n in D}
    OD=oku('oda_o',eski); X['PARTI']=''; ks=[]
    for r in OD:
        if r['kad'] not in ks: ks.append(r['kad'])
    SIRA="sur+agu+otaci+alaz,sur+nisanci+otaci+boran,yaran+agu+otaci+boran,yaran+nisanci+bozan+alaz,sur+agu+bozan+boran,sur+yaran+agu+alaz,yaran+nisanci+alaz+boran,agu+nisanci+otaci+alaz,sur+yaran+otaci+bozan,sur+sur+sur+sur,yaran+yaran+yaran+yaran,agu+agu+agu+agu,nisanci+nisanci+nisanci+nisanci,otaci+otaci+otaci+otaci,bozan+bozan+bozan+bozan,alaz+alaz+alaz+alaz,boran+boran+boran+boran,sur+otaci,yaran+otaci,alaz+otaci,nisanci+bozan,sur+alaz,agu+boran".split(','); ks=[k for k in SIRA if k in ks]
    ad=lambda k:'4 '+KS[k.split('+')[0]] if len(k.split('+'))==4 and len(set(k.split('+')))==1 else ' + '.join(KS[i] for i in k.split('+'))
    z=[]; V['parti']={}
    for k in ks:
        x=[r for r in OD if r['kad']==k and r['evre']=='boss']; v=ort(r['w']=='A' for r in x); V['parti'][ad(k)]=(v,len(x)); z.append([ad(k),y100(v),round(ort(r['t'] for r in x)),y100(ort(r['ha'] for r in x)),('%.1f'%ort(r['olen'] for r in x)).replace('.',',')])
    X['PARTI']=tb(['Kadro (bey savaşı)','Kazanma','Tur','Kalan can','Ölen kişi'],z); X['PARTIDALGA']=tb(['Kadro (dalga savaşı)','Kazanma','Kalan can'],[[ad(k),y100(ort(r['w']=='A' for r in OD if r['kad']==k and r['evre']=='wave')),y100(ort(r['ha'] for r in OD if r['kad']==k and r['evre']=='wave'))] for k in ks])
    TK=oku('takim_t',eski); f=lambda k,y:ort(r['w']=='A' for r in TK if r['k']==k and r['y']==y)
    X['SANCAK']=tb(['Oyuncunun uzmanlığı','Sancak','Hisar (art arda 4 rakip, hep bire bir)'],[[ACK[y],y100(f('banner',y)),y100(f('siege',y))] for y in Y]); V['sancak']={(k,y):(f(k,y),sum(r['k']==k and r['y']==y for r in TK)) for k in('anit','banner','siege') for y in Y}
    KK=oku('kukla_iyi',eski); g={(r['y'],r['sv']):r for r in KK}; LV=[12,20,30,40,50,59,65]
    X['HASAR']=tb(['']+[f'Sv {l}' for l in LV],[[ACK[y]]+[bin_(g[y,l]['surekli']) for l in LV] for y in Y])
    X['GUC65']=tb(['','Can','Savunma','İlk 3 hamlede','Uzun savaşta'],[[ACK[y]]+[bin_(g[y,65][k]) for k in('hp','def','ilk3','surekli')] for y in Y]); V['_hasar']={k:r['surekli'] for k,r in g.items()}; V['_g']=g
    V['_hasareski']={(r['y'],r['sv']):r['surekli'] for r in oku('kukla_eski',eski)}; V['_ksa']={(r['y'],r['sv']):r['surekli'] for r in oku('kukla_ksa',eski)}; V['_ksb']={(r['y'],r['sv']):r['surekli'] for r in oku('kukla_ksb',eski)}
    EE=oku('esya_e',eski); z=[]; V['esya']={}
    for d,a in(('arti3','Hepsi +3'),('arti8','Hepsi +8'),('arti10','Hepsi +10'),('silaharti10','Yalnız silah +10'),('zirharti10','Yalnız zırh +10'),('standart','Nadir yerine Standart'),('takiarti0','Takılar +2 yerine +0'),('takisiz','Takı hiç yok'),('zirhsiz','Zırh hiç yok'),('kemer50','İskelet Kemer takınca'),('sv5ust','5 seviye üstün')):
        s=[a]
        for e in range(7):
            x=[puan(r) for r in EE if r['d']==d and ev(r['sv'])==e]; s.append(y100(ort(x))); 
            if x: V['esya'][a,EV[e]]=(ort(x),len(x))
        z.append(s)
    X['ESYAFARK']=tb(['Kendi eşine karşı kazanma']+EV,z)
    SF={n:oku('sefer_'+n,eski) for n in('zayif','orta','ortageri','iyi')}
    kz=lambda R,y,e:[r for r in R if ev(r['sv'])==e and r['y']==y]
    def sf(n,fn): 
        z=[]
        for y in ['warrior','rogue','priest','mage']+Y:
            s=[{'warrior':'Savaşçı','rogue':'Suikastçı','priest':'Şifacı','mage':'Büyücü'}.get(y) or ACK[y]]
            for e in range(7): x=kz(SF[n],y,e); s.append(fn(x) if len(x)>=10 else '·')
            z.append(s)
        return tb(['']+EV,z)
    X['SEFERZAYIF']=sf('zayif',lambda x:y100(ort(r['w']=='A' for r in x))); X['SEFERORTA']=sf('orta',lambda x:'%s · %d'%(y100(ort(r['w']=='A' for r in x)),round(ort(r['h'] for r in x))))
    X['SEFERTUR']=tb(['Zayıf donanım']+EV,[[a]+[y100(ort(r['w']=='A' for r in SF['zayif'] if r['tur']==k and ev(r['sv'])==e)) for e in range(7)] for k,a in(('mob','Olağan bölüm'),('gate','Kapı bölümü'),('boss','Bey bölümü'))])
    V['sefer']={(n,EV[e]):(ort(r['w']=='A' for r in SF[n] if ev(r['sv'])==e),sum(ev(r['sv'])==e for r in SF[n])) for n in SF for e in range(7)}
    V['seferuz']={(n,EV[e],y):(ort(r['w']=='A' for r in kz(SF[n],y,e)),len(kz(SF[n],y,e))) for n in SF for e in range(7) for y in Y if len(kz(SF[n],y,e))>=10}
    C=oku('tur1_corta',eski); YA=oku('tur2_yorta',eski); DR=oku('derin_d',eski); KU=[r for r in DR if r['k']=='kule']; oc=[r for r in DR if r['k']=='depth']; z=[]
    for y in Y: z.append([ACK[y]]+[y100(ort(r['w']=='A' for r in R if r['y']==y)) for R in(C,YA,[r for r in KU if r['kat']<=50],[r for r in KU if 60<=r['kat']<=80],[r for r in KU if r['kat']>=90],[r for r in oc if r['kat']<=30],[r for r in oc if r['kat']>30])])
    X['ZORESKI']=tb(['','Çetin','Yaman','Kule 1–50','Kule 60–80','Kule 90–100','Ocak 5–30','Ocak 35–60'],z)
    V['yemin']={'yemin':(ort(r['w']=='A' for r in DR if r['k']=='yemin'),sum(r['k']=='yemin' for r in DR))}; V['turtam']={n:(ort(r['w']=='A' for r in oku(n,eski)),len(oku(n,eski))) for n in('tur1_c','tur2_y')}
    V['zoreski']={(a,y):(ort(r['w']=='A' for r in R if r['y']==y),sum(r['y']==y for r in R)) for a,R in(('cetin',C),('yaman',YA),('kule90',[r for r in KU if r['kat']>=90])) for y in Y}
    KE=dd(lambda:[0,0,0]); N=lambda t: 0. if t=='NaN' else float(t)
    for fl in glob.glob(S+('denge' if eski else 'denge2')+'/ham/kes_kes_*.txt'):
        for l in open(fl):
            a,y,n,c,t=l.strip().split('|'); e=int(''.join(ch for ch in a if ch.isdigit()))
            for k in((e,y),('t',y)): KE[k][0]+=float(n);KE[k][1]+=N(c);KE[k][2]+=N(t)
    X['TAVAN']=tb(['Tavana takılan vuruş']+['Sv 10']+EV[1:],[[ACK[y]]+[y100(KE[e,y][2]/KE[e,y][0] if KE[e,y][0] else None) for e in range(7)] for y in Y]); V['tavan']={(EV[e],y):(KE[e,y][2]/KE[e,y][0],KE[e,y][0]) for e in range(7) for y in Y if KE[e,y][0]}
    ST=oku('stat_st',eski); nm=dict(bot='Yapay oyuncunun dağıtımı',str='Hepsi Güç',vit='Hepsi Dayanıklılık',dex='Hepsi Çeviklik',int='Hepsi Zekâ',mp='Hepsi Büyü Gücü')
    for sv in(30,60): X[f'STAT{sv}']=tb([f'Sv {sv}, kazanma · hamle başına hasar']+[KS[y] for y in Y],[[nm[d]]+[(lambda x: '·' if not x else '%s · %s'%(y100(sum(r['g'] for r in x)/sum(r['tp'] for r in x)),bin_(ort(r['su'] for r in x))))([r for r in ST if r['sv']==sv and r['y']==y and r['d']==d]) for y in Y] for d in nm])
    AG=oku('agac_ag',eski); A2=dd(list)
    for r in AG: A2[r['sv'],r['y'],r['d']].append(r)
    V['_agac']={(sv,y):sorted([(sum(r['g'] for r in v)/sum(r['tp'] for r in v),d) for (s,yy,d),v in A2.items() if s==sv and yy==y],reverse=True) for sv in sorted({r['sv'] for r in AG}) for y in Y}
    TKK=oku('tek_tk',eski); V['_tek']={(r['y'],r['s']):(r['ilk'],r['su']) for r in TKK}
    V['_nb']={n:len(oku(n,eski)) for n in('sefer_iyi','sefer_zayif','sefer_orta','sefer_ortageri','duello_iyi','duello_duz','duello_eski','duello_orta','duello_on1','duello_on2','duello_kes','esya_e','takim_t','oda_o','derin_d','tur1_c','tur2_y','tur1_corta','tur2_yorta')}
    return X,V
if __name__=='__main__':
    X,V=tablolar('eski' in sys.argv)
    if 'eski' in sys.argv:
        M=open(S+'devir/belge/08_DENGE.md').read()
        for k,v in X.items():
            L=[l for l in v.split('\n')[2:] if l]; e=[l for l in L if l not in M]; print(k,len(L),'satır, belgede olmayan',len(e),e[:1])
        print({k:v[:2] for k,v in V['_agac'].items() if k[1]=='boran'},V['yemin'],V['turtam'],V['_nb'])
    else:
        for k,v in X.items(): print('##',k); print(v)
