# eşya, yetenek, artı tabloları (rapor için) → an2/yapi_tablo.json
import sys; sys.argv=['x']; exec(open('/dev/shm/k/b6/an2/yapi.py').read().split("if __name__=='__main__'")[0]); OUT={}
SVS=[16,26,36,46,56,65]
def yildiz(b): return b
yt={}  # (mod,y,yetenek) -> seviyelere göre (etki,hata,n)
for ad,mod in(('gnyap_pvp','pvp'),('gnyap_pve','pve')):
    for sv in SVS:
        R=oku(ad,[sv]); 
        if len(R)<500: continue
        M=model(sv,ad,R); v=collections.defaultdict(list)
        for r in M.R:
            for y,A,s in ((r['a'],r['A'],sonuc(r)),)+(((r['z'],r['B'],1-sonuc(r)),) if 'B' in r else ()): v[(y,A['kt'])].append(s)
        for y in Y:
            g=M.grup([a for a in M.ad if a[:2]==('yet',y)])
            for a,q in g.items(): yt.setdefault(f'{mod}|{y}|{a[2]}',{})[sv]=[round(float(x),2) for x in q[:2]]+[q[2]]
            b=eniyi(M,y); OUT.setdefault('eniyi',{})[f'{mod}|{y}|{sv}']=dict(st=[TAM[k] for k in b[1]],f=b[2],kit=b[3])
            OUT.setdefault('puan',{})[f'{mod}|{y}|{sv}']={TAM[k]:[round(25*float(M.et(('st',y,k))[0]),1),round(49*float(M.et(('st',y,k))[1]),1)] for k in ST[y][1:]}|{'agac':[round(25*float(M.et(('ag',y,1))[0]),1),round(49*float(M.et(('ag',y,1))[1]),1)],'ana':M.AN[y]}
            OUT.setdefault('kt',{})[f'{mod}|{y}|{sv}']={k:round(100*float(np.mean(v[(y,k)])),1) for k in 'vyr' if v[(y,k)]}
OUT['yet']=yt; OUT['ad']=SN; json.dump(OUT,open('/dev/shm/k/b6/an2/yapi_tablo.json','w'),ensure_ascii=False)
with open('/dev/shm/k/b6/an2/yapi.txt','w') as f:
    for k,b in OUT['eniyi'].items(): m,y,sv=k.split('|'); f.write(f"YAPI|{y}|{sv}|{m}|{','.join(b['st'])}|{b['f']}|{','.join(b['kit'])}\n")
def oz(mod,y,svl=None):
    e={}
    for k,d in yt.items():
        m,q,s=k.split('|')
        if m!=mod or q!=y: continue
        L=[(v[0],v[1]) for sv,v in d.items() if svl is None or sv in svl]
        if L: w=[1/max(.5,h)**2 for _,h in L]; e[s]=(sum(a*b for (a,_),b in zip(L,w))/sum(w),1/sum(w)**.5,len(L))
    return sorted(e.items(),key=lambda q:-q[1][0])
if __name__=='__main__' and 'SESSIZ' not in globals():
    for mod in('pvp','pve'):
        for y in Y:
            s=oz(mod,y); print(mod,AD[y],' '.join(f"{SN.get(a,a)}{q[0]:+.0f}±{q[1]:.0f}/{q[2]}" for a,q in s))
