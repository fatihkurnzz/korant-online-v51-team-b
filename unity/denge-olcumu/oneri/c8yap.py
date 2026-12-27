import sys,json,math; sys.argv=['x']; sys.path.insert(0,'.')
import ara8 as A
YT={y['kimlik']:y for y in A.YT}; G=[{eval(k):v for k,v in q.items()} for q in json.load(open('gec_v8.json'))][-4:]
x={k:math.exp(sum(math.log(q[k]) for q in G)/len(G)) for k in G[-1]}; print({k:round(v,2) for k,v in x.items()})
UZ={**{k:u for u in A.UY for k in A.UY[u]},**{s.replace('pv/',''):u for u in A.DUZ for s in A.DUZ[u]}}; P=[];T=[]
for s,v in A.degerler(x).items():
    k=s.replace('pv/',''); y=YT[k]; m=A.M[k]; a=.025 if m<.5 or k in('yildirim10','yildirim11') else .05; yeni=max(a,round(m*v/a)*a); P.append(f'{s}:{yeni/m:.4f}')
    T.append(dict(kimlik=k,ad=y['ad'],uz=UZ[k],agac=y.get('agacAdi') or 'temel',puan=y['acilma'].get('deger'),hedef=y['hedef'],kez=[e.get('hits') or 1 for e in y['etkiler'] if e['k']=='dmg'][0],bekleme=y['bekleme'],yalnizOyuncu=s.startswith('pv/'),eski=m,yeni=round(yeni,3),alan=k in('hucum10','hancer10')))
on='ONERI='+','.join(A.SABIT+P); json.dump(T,open('oneri_c8.json','w'),ensure_ascii=False)
for a in('c8','c8a'): open(f'aday/{a}.env','w').write(on+'\n')
for u in A.Y: print(u,' '.join(f"{t['ad']} {t['eski']}→{t['yeni']}" for t in T if t['uz']==u))
import subprocess
r=lambda *a: subprocess.run(['python3','-I','aday_liste.py',*a],capture_output=True,text=True).stdout.strip().split('\n')
J=[j.replace(' tana 24 ',' tana 44 ') for j in r('c8','hepsi','9000','pvp','ara','4')]
J+=[f"q_c8 - {s} 4 dnpve 24 _zor ZOR=1 TO=13000 {on}" for s in range(4)]+[f"q_c8 - {s} 4 dnpve 8 _ana TO=13000 {on}" for s in range(4)]
J+=[f"y_c8 hepsi {s} 4 dnpvp 8 _y60 DB=iyi,essiz DL=61,62,63,65 YET=60 TO=9000 {on}" for s in range(4)]
# alt yetenek kaçağı: Sv 46/56/65'te yalnız bir uzmanlık Sv 20 yeteneklerini kullanır
J+=[f"k_c8/{u} hepsi 0 1 dnpvp 6 _{u} DB=iyi,essiz DL=46,56,65 YET=20 YETU={u} TO=9000 {on}" for u in A.Y]+[f"k_c8/kont hepsi {s} 2 dnpvp 6 _kont DB=iyi,essiz DL=46,56,65 TO=9000 {on}" for s in range(2)]
J+=[f"k_bug/{u} - 0 1 dnpvp 6 _{u} DB=iyi,essiz DL=46,56,65 YET=20 YETU={u} TO=9000" for u in A.Y]+[f"k_bug/kont - {s} 2 dnpvp 6 _kont DB=iyi,essiz DL=46,56,65 TO=9000" for s in range(2)]
open('c8.txt','w').write('\n'.join(J)+'\n'); print(len(J))
