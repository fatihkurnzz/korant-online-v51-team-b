import json,glob,os,sys,collections,statistics as st,math
B=os.environ.get('KOK','/dev/shm/k/oy_gs/'); Y=['sur','yaran','agu','nisanci','otaci','bozan','alaz','boran']
YUVA=['wr','wl','helm','chest','legs','gloves','boots','neck','belt','ear1','ear2','ring1','ring2']
def oku(kol):
    R=[]
    for y in Y:
        for f in sorted(glob.glob(f'{B}{kol}/{y}-*.son.json')):
            b=f[:-9]; o=lambda e,n=-1:[l.rstrip('\n').split('|',n) if n>0 else l.rstrip('\n').split('|') for l in open(b+e)]
            sv={}
            for x in o('.sv.txt',11): sv[int(x[0])]=dict(gun=int(x[1]),dk=float(x[2]),guc=float(x[3])/1000,hp=float(x[4]),atk=float(x[5]),mag=float(x[6]),df=float(x[7]),akce=float(x[8]),set=[int(q) for q in x[9].split('/')],sinir=x[10],esya=json.loads(x[11]))
            R.append(dict(y=y,t=int(b.rsplit('-',1)[1]),sv=sv,gun=[json.loads(l) for l in open(b+'.gun.jsonl')],sefer=o('.sefer.txt'),set=o('.set.txt'),olay=o('.olay.txt',3),mq={l.split()[0]:(int(l.split()[1]),int(l.split()[2])) for l in open(b+'.mq.txt')},asama=[l.split() for l in open(b+'.asama.txt')],ret=open(b+'.ret.txt').read()))
    return R
def ilk(r,k,a):
    for s in range(k,66):
        if s in r['sv']: return r['sv'][s][a]
    return None
med=lambda l:st.median([x for x in l if x is not None]) if any(x is not None for x in l) else float('nan')
yuzde=lambda g:(math.exp(g/2)-1)*100
if __name__=='__main__':
    A=oku('setli');C=oku('setsiz'); ort={(r['y'],r['t']) for r in A}&{(r['y'],r['t']) for r in C}; print('setli',len(A),'setsiz',len(C),'çift',len(ort))
    A2=[r for r in A if (r['y'],r['t']) in ort];C2=[r for r in C if (r['y'],r['t']) in ort]
    print('dk ',*[f'Sv{k}: {med([ilk(r,k,"dk") for r in A2]):.0f}/{med([ilk(r,k,"dk") for r in C2]):.0f}' for k in(10,15,20,25,30,40,45,50,60,65)])
    print('gün',*[f'Sv{k}: {med([ilk(r,k,"gun") for r in A2]):.0f}/{med([ilk(r,k,"gun") for r in C2]):.0f}' for k in(10,15,20,25,30,40,45,50,60,65)])
    print('güç farkı % (setli-setsiz, aynı seviyede)',*[f'Sv{k}: {yuzde(st.mean([ilk(r,k,"guc") for r in A2])-st.mean([ilk(r,k,"guc") for r in C2])):+.0f}' for k in(5,10,12,15,18,20,25,28,30,35,40,45,50,55,60,65)])
    for ad,Q in(('setli',A2),('setsiz',C2)):
        k=collections.Counter();n=collections.Counter();s=collections.Counter()
        for r in Q:
            for x in r['sefer']:
                b=int(x[1])//10*10; n[b]+=1
                if x[5]=='0': k[b]+=1; s[x[2]]+=1
        print(ad,'yenilgi/karakter',{b:round(k[b]/len(Q),1) for b in sorted(n)},'toplam',round(sum(k.values())/len(Q),1),'en sert',[(a,round(v/len(Q),1)) for a,v in s.most_common(10)])
        L=[r['gun'][-1] for r in Q]; O=collections.Counter();T=collections.Counter()
        for d in L:
            for h in('ors','orsK'):
                for q,v in d[h].items(): O[q]+=v[0];T[q]+=v[1]
        print('   örs',{q:f'{T[q]}/{O[q]}' for q in sorted(O)},'yok olan takılı',round(sum(d['kay'][0] for d in L)/len(L),1),'yedek',round(sum(d['kay'][1] for d in L)/len(L),1),'silah artı',sorted(collections.Counter(d['esya'].get('wr',['',0])[1] for d in L).items()),'akçe med',med([d['akce'] for d in L]),'güç',round(st.mean([d['guc'] for d in L])),'saat',round(med([sum(g['dk'] for g in r['gun'])/60 for r in Q]),1))
    al=collections.Counter()
    for r in A:
        for x in r['set']:
            if x[2]=='AL' and x[7]!='takılır': al[x[4]]+=1
    print('alındığında takılamayan',dict(al),'| kuşanma reddi',sum(r['ret'].count('item.equip') for r in A))
    for gs in(15,25,45):
        i=(15,25,45).index(gs)
        tam=[];son=[];top=[]
        for r in A:
            a=[int(x[1]) for x in r['set'] if x[2]=='AL' and x[3]==str(gs)]; tam.append(max(a)); tk=[s for s in r['sv'] if r['sv'][s]['set'][i]>0]; top.append(max((r['sv'][s]['set'][i] for s in r['sv']),default=0)); son.append(max(tk,default=0))
        print(f'set {gs}: tamamlandığı Sv ortanca {med(tam)} (en geç {max(tam)}) · en çok takılı {med(top)} · son parça Sv {med(son)}','| seviyede takılı ort.',{k:round(st.mean([ilk(r,k,'set')[i] for r in A]),1) for k in(10,12,15,18,20,22,25,28,30,33,36,40,42,45,48,50,55,60,65)})
