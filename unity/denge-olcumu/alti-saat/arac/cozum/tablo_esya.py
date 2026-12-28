# eşya etkileri (rapor için) → an2/esya_tablo.json : {mod: {grup: {slot: [[ad, etki, hata, n], ...]}}}
import sys; sys.argv=['x']; exec(open('/dev/shm/k/b6/an2/esya.py').read().split("if __name__=='__main__'")[0])
SF=dict(sur='warrior',yaran='warrior',agu='rogue',nisanci='rogue',otaci='priest',bozan='priest',alaz='mage',boran='mage')
def yk(s,y): return y if s in('wr','wl') else SF[y] if s in('zirh','takim') else ('fiz' if SF[y] in('warrior','rogue') else 'sif' if SF[y]=='priest' else 'buyu')
def yks(s,y): return 'hepsi' if s not in('wr','wl','zirh','takim') else yk(s,y)
OUT={}
for ad,mod in(('gnesya_pvp','pvp'),('gnesya_pve','pve')):
    for bn,sv in(('alt',[16,26,36]),('ust',[46,56,65]),('tum',[16,26,36,46,56,65])):
        for kn,f in((('sinif',yk),('hepsi',yks)) if bn=='tum' else (('sinif',yk),)):
            M=model(sv,f,ad)
            if M.n<500: continue
            gr=collections.defaultdict(list)
            for a in M.ad:
                if a[0]!='M': gr[(a[0],a[1])].append(a)
            for g,L in gr.items():
                e=M.grup(L); OUT[f'{mod}|{bn}|{kn}|{g[0]}|{g[1]}']=sorted([[a[2],ead(a[2]),round(float(v[0]),1),round(float(v[1]),1),v[2]] for a,v in e.items()],key=lambda q:-q[2])
            OUT[f'n|{mod}|{bn}']=M.n
json.dump(OUT,open('/dev/shm/k/b6/an2/esya_tablo.json','w'),ensure_ascii=False)
if __name__=='__main__' and 'SESSIZ' not in globals():
    for k,v in OUT.items():
        if isinstance(v,int): print('##',k,v); continue
        if k.split('|')[1]!='tum': continue
        w=[q for q in v if q[3]<=15]; print(k,' '.join(f"{q[1]}{q[2]:+.0f}±{q[3]:.0f}" for q in (w if len(w)<16 else w[:8]+['']*0+w[-6:])))
