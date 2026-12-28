# Eşya, artı, yetenek, puan, en iyi yapı ve etkinlik tabloları. tablo6.py'nin üstüne kurulur.
import os; os.environ.setdefault('OPENBLAS_NUM_THREADS','1'); SESSIZ=1
exec(open('/tmp/claude-0/s/333146627877/scratchpad/denge6/tablo6.py').read())
ET=json.load(open('/dev/shm/k/b6/an2/esya_tablo.json')); YT=json.load(open('/dev/shm/k/b6/an2/yapi_tablo.json'))
say('eşya 1e1',[0]*ET.get('n|pvp|tum',0)); say('eşya pve',[0]*ET.get('n|pve|tum',0)); say('yapı 1e1',rd('gen','gnyap_pvp')); say('yapı pve',rd('gen','gnyap_pve'))
def eg(k,hp=99): return [q for q in ET.get(k,[]) if q[3]<=hp and q[0]!='ikili']
def ynz(b): return b.replace(' ★','')
def bz(q): return f'{ynz(q[1])} ({isa(q[2])})'
SLA=[('neck','Kolye'),('belt','Kemer'),('ear','Küpe'),('ring','Yüzük')]
def eniyiler(k,n,hp,ters=False,su=lambda q:True): L=[q for q in eg(k,hp) if su(q)]; return ', '.join(bz(q) for q in (L[::-1][:n] if ters else L[:n]))
yz=lambda q:'★' in q[1]; sr=lambda q:'★' not in q[1] and 'zayıf' not in q[1]; zy=lambda q:'zayıf' in q[1]
GR=[('fiz','Savaşçı ve Suikastçı'),('buyu','Büyücü'),('sif','Şifacı')]
t_taki_ust=tab(['',]+[a for _,a in GR],[[ad]+[eniyiler(f'pvp|tum|sinif|{g}|{sl}',4,9,su=yz) for g,_ in GR] for sl,ad in SLA if any(eniyiler(f'pvp|tum|sinif|{g}|{sl}',4,9,su=yz) for g,_ in GR)])
t_taki_sirad=tab(['',]+[a for _,a in GR],[[ad]+[eniyiler(f'pvp|tum|sinif|{g}|{sl}',2,9,su=sr) for g,_ in GR] for sl,ad in SLA])
t_taki_alt=tab(['',]+[a for _,a in GR],[[ad]+[eniyiler(f'pvp|tum|sinif|{g}|{sl}',3,9,True,su=lambda q:yz(q) and q[2]<4) or '–' for g,_ in GR] for sl,ad in SLA if any(eniyiler(f'pvp|tum|sinif|{g}|{sl}',3,9,True,su=lambda q:yz(q) and q[2]<4) for g,_ in GR)])
TUR={l.split('|')[1]:l.split('|')[4] for l in open('/dev/shm/k/b6/an2/stat.txt') if l.startswith('ST|')}
UYG=dict(sur=('sword','axe1','spear1','club1'),yaran=('sword2','axe2','spear','lance','mace2'),agu=('dagger',),nisanci=('bow','xbow'),otaci=('mace','pstaff','pclub'),bozan=('mace','pstaff','pclub'),alaz=('staff',),boran=('staff',))
def silahs(b,mod='pvp'):
    o=[]
    for y in Y:
        L=[q for q in eg(f'{mod}|{b}|sinif|{y}|wr',18) if TUR.get(q[0]) in UYG[y] or q[0] not in TUR]; U=[q for q in L if yz(q)]; S_=[q for q in L if sr(q)]; ust=[q for q in U[:4] if q[2]>0]; alt=[q for q in U[::-1] if q not in ust and q[2]<5][:2]
        o.append([TA[y],', '.join(map(bz,ust)) or '–',', '.join(map(bz,S_[:2])) or '–',', '.join(map(bz,alt)) or '–'])
    return tab(['','En iyi eşsizler','En iyi sıradanlar','Zayıf kalan eşsizler'],o)
t_silah_alt,t_silah_ust=silahs('alt'),silahs('ust')
t_kalkan=tab(['','En iyiler','En zayıflar'],[[TA[y],eniyiler(f'pvp|tum|sinif|{y}|wl',3,14,su=lambda q:q[2]>0),eniyiler(f'pvp|tum|sinif|{y}|wl',3,14,True,su=lambda q:q[2]<0)] for y in('sur','otaci','bozan')])
SI=dict(warrior='Savaşçı',rogue='Suikastçı',priest='Şifacı',mage='Büyücü'); ZA=lambda k:(f"{int(k.split(':')[2])+1}. zırh takımı" if k[0]=='a' else k)
def zr(s,b): return {q[0]:q for q in ET.get(f'pvp|{b}|sinif|{s}|zirh',[])}
t_zirhset=tab(['Kazanmaya etkisi']+['1. (Sv 1+)','2.','3.','4.','5.','6. (en üst)','Eşsiz 7. set','Eşsiz 8. set'],[[SI[s]+', '+ba]+[(lambda q:'–' if q is None or q[3]>20 else isa(q[2]))(zr(s,b).get(k)) for k in[f'a:{s}:{i}' for i in range(6)]+[f'u:set7_{s[0]}',f'u:set8_{s[0]}']] for s in SI for b,ba in(('alt','Sv 16–36'),('ust','Sv 46–65'))])
# artı
exec(open('/dev/shm/k/b6/an2/arti.py').read().split("if __name__=='__main__'")[0].split('exec(open',1)[0]+'\n'+'\n'.join(open('/dev/shm/k/b6/an2/arti.py').read().split("if __name__=='__main__'")[0].split('\n')[2:]))
RA=say('artı 1e1',oku('gnarti_pvp')); say('artı pve',oku('gnarti_pve')); MA=model(RA,lambda r,y:'hepsi'); MY=model(RA,lambda r,y:y); MS=model(RA,lambda r,y:'alt' if r['sv']<=36 else 'ust')
def ak(M,g,k): b,h=M.et((g,k)); return f'{isa(25*b*10)[0]}{abs(25*b):.1f}'.replace('.',',')+f' (±{49*h:.1f})'.replace('.',',')
AL=[('silah','Silah'),('zırh','Zırhın beş parçası birden'),('takı','Takıların hepsi birden'),('kalkan','Kalkan'),('seviye','Bir seviye')]
t_arti=tab(['Bir artı kazandırıyor','Sv 16–36','Sv 46–65','Hepsi'],[[ad]+[ak(MS,g,k) for g in('alt','ust')]+[ak(MA,'hepsi',k)] for k,ad in AL])
E1,E2=egri(RA,'silah'),egri(RA,'zırh')
def eg0(E): b=min(k[1] for k in E); t=[E[k][0] for k in E if k[1]==b][0]; return {k[1]:v[0]-t for k,v in E.items()}
e1,e2=eg0(E1),eg0(E2); KA=sorted(set(e1)&set(e2)); t_egri=tab([f'+{KA[0]}\'e göre']+[f'+{k}' for k in KA],[['Silah']+[isa(e1[k]) for k in KA],['Zırh takımı']+[isa(e2[k]) for k in KA]])
# yetenek
exec(open('/dev/shm/k/b6/an2/tablo_yapi.py').read().split("def oz(mod")[1].join(["def oz(mod",""]).split("if __name__=='__main__'")[0]) if 0 else None
yt=YT['yet']; SN_=YT['ad']
def oz(mod,y,svl=None):
    e={}
    for k,d in yt.items():
        m,q,s=k.split('|')
        if m!=mod or q!=y: continue
        L=[(v[0],v[1]) for sv,v in d.items() if svl is None or int(sv) in svl]
        if L: w=[1/max(.5,h)**2 for _,h in L]; e[s]=(sum(a*b for (a,_),b in zip(L,w))/sum(w),1/sum(w)**.5,len(L))
    return sorted(e.items(),key=lambda q:-q[1][0])
def yta(y,mod,n,ters=False,hp=12):
    s=[q for q in oz(mod,y) if q[1][1]<=hp]; c=collections.Counter(SN_.get(a,a) for a,_ in s); s=[q for q in s if (q[1][0]-q[1][1]>0 if not ters else q[1][0]+q[1][1]<0)]
    return ', '.join(f"{SN_.get(a,a)} ({isa(q[0])})" for a,q in (s[::-1] if ters else s)[:n]) or 'belirgin yok'
t_yet_pvp=tab(['','En çok kazandıranlar','En çok kaybettirenler'],[[TA[y],yta(y,'pvp',4),yta(y,'pvp',4,True)] for y in Y])
t_yet_pve=tab(['','En çok kazandıranlar','En çok kaybettirenler'],[[TA[y],yta(y,'pve',4),yta(y,'pve',3,True)] for y in Y])
KTV={}
for mod in('pvp','pve'):
    for r in rd('gen','gnyap_'+mod):
        for y,A,s in ((r['a'],r['A'],sk(r)),)+(((r['z'],r['B'],1-sk(r)),) if 'B' in r else ()): KTV.setdefault((mod,y,A['kt']),[]).append(s)
t_kit=tab(['','1\'e 1: oyunun seçimi','1\'e 1: ona yakın','1\'e 1: rastgele','Yaratık: oyunun seçimi','Yaratık: ona yakın','Yaratık: rastgele'],[[TA[y]]+[P(KTV.get((m_,y,k),[])) for m_ in('pvp','pve') for k in'vyr'] for y in Y])
STA=dict(str='Güç',vit='Can',dex='Çeviklik',int='Zekâ',mp='Büyü')
def puan(mod,y):
    o=[]
    P_=[v for k,v in YT['puan'].items() if k.split('|')[:2]==[mod,y]]
    for st_ in P_[0]:
        if st_=='ana': continue
        L=[(p[st_][0],p[st_][1]) for p in P_]; w=[1/max(1,h)**2 for _,h in L]; o.append((st_,sum(a*b for (a,_),b in zip(L,w))/sum(w),1/sum(w)**.5))
    return o
ANA_=dict(sur='str',yaran='str',agu='dex',nisanci='dex',otaci='int',bozan='int',alaz='mp',boran='mp')
t_puan=tab(['','Ana özelliği','Puanların yarısını şuraya kaydırınca, 1\'e 1','Ağaç: tamamen kendi uzmanlığına, 1\'e 1'],[[TA[y],STA[ANA_[y]],', '.join(f'{STA[a]} {isa(e/2)}' for a,e,h in puan('pvp',y) if a!='agac'),', '.join(isa(e) for a,e,h in puan('pvp',y) if a=='agac')] for y in Y])
# en iyi yapılarla doğrulama
GD=say('en iyi yapı 1e1',rd('gen','gndog_pvp')); GE=say('en iyi yapı pve',rd('gen','gndog_pve'))
def gd(y,ka,kb,sv=None):
    v=[]
    for r in GD:
        if sv and r['sv'] not in sv: continue
        a,b=r['A']['kol'],r['B']['kol']
        if r['a']==y and (a,b)==(ka,kb): v.append(sk(r))
        if r['z']==y and (b,a)==(ka,kb): v.append(1-sk(r))
    return v
if GD:
    t_yapi=tab(['','İkisi de oyunun kurulumu','Yalnız kendisi en iyi yapı','İkisi de en iyi yapı','Yaratık: oyunun kurulumu','Yaratık: en iyi yapı'],[[TA[y],P(gd(y,0,0)),P(gd(y,1,0)),P(gd(y,1,1))]+[P([sk(r) for r in GE if r['a']==y and r['A']['kol']==k]) for k in(0,1)] for y in Y])
# etkinlik (eşit eşya)
CK=rd('gen','cykip'); KP=[('akin','Akın'),('rift','Yarık'),('seal','Mühür'),('av5','Avcı 5. adım'),('av10','Avcı Kaptanı'),('nbdalga','Nöbet dalgası'),('nbmuhafiz','Nöbet muhafızı'),('nbbey','Nöbet beyi')]
def ck(k,b,y,sv=None): return [float(r['w']=='A') for r in CK if r['kip']==k and r['b']==b and r['y']==y and (sv is None or r['sv']==sv)]
if CK: t_ckiyi,t_ckessiz=(tab(['']+[a for _,a in KP],[[TA[y]]+[P(ck(k,b,y)) for k,_ in KP] for y in Y]) for b in('iyi','essiz'))
if __name__=='__main__':
    import sys
    print(SAY,sum(SAY.values()))
    for k,v in list(globals().items()):
        if k.startswith('t_') and isinstance(v,str) and k not in('t_1e1_iyi','t_1e1_essiz'): print('\n##',k); print(v[:2600])
