from ortak import *
import karakter
A={e['kimlik']:e for e in json.load(open(S+'devir/paket/KORANT_ASTRA_DEVIR/veri/esyalar.json'))}
D=[json.loads(l) for l in open('dog/ham/dokum_dk_0.jsonl')]
C=dict(karakter.kume('a','tur2_yorta',6)); C.update(karakter.kume('b','tur2_yorta_ek',24))
YV=['wr','wl','helm','chest','legs','gloves','boots','neck','belt','ear1','ear2','ring1','ring2']
for y in Y:
    print('==',KS[y])
    for r in sorted([r for r in D if r['y']==y],key=lambda r:-ort(C[y,'a' if r['i']<1200 else 'b',r['i']%600])):
        k=ort(C[y,'a' if r['i']<1200 else 'b',r['i']%600]); e=r['eq']
        print(f"%{100*k:3.0f} atk{r['atk']:5.0f} mag{r['mag']:5.0f} can{r['hp']:6.0f} sav{r['def']:5.0f} | silah {A[e['wr'][0]]['ad']+'('+str(A[e['wr'][0]]['kusanmaSeviyesi'])+')' if 'wr' in e else 'YOK'} / {A[e['wl'][0]]['ad'] if 'wl' in e else 'YOK'} | boş: {' '.join(v for v in YV if v not in e) or '-'}")
