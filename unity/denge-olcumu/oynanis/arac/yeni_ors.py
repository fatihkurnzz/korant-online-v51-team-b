# yeni Örs: kaç deneme, kaç kayıp, köz, ulaşılan artı; eski koşuyla yan yana
import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/ayrinti.py').read())
KIP=os.environ.get('KIP','yeni/kosu'); ESKI=os.environ.get('ESKI','kosu')
def hep(kip): return [(y,r) for y in Y for r in oku(kip,y)]
N,E=hep(KIP),hep(ESKI); print('karakter',len(N),'eski',len(E))
SANS={3:(.8,1),4:(.7,1),5:(.6,.7),6:(.3,.4),7:(.05,.15),8:(.02,.05)}
for ad,al in(('Közsüz','ors'),('Közlü','orsK'),('Görev','orsG')):
    O=collections.defaultdict(lambda:[0,0])
    for y,r in N:
        for k,v in r['gun'][-1][al].items(): O[int(k)][0]+=v[0]; O[int(k)][1]+=v[1]
    print(ad,{f'+{k-1}→{k}':f'{v[1]}/{v[0]} %{100*v[1]/v[0]:.1f}' for k,v in sorted(O.items())})
def son(r,ls): 
    e=r['gun'][-1]['esya']; return [(e[k][1] if k in e else None) for k in ls]
SL=['wr','wl','chest','legs','helm','gloves','boots']
for ad,L in(('YENİ',N),('ESKİ',E)):
    print(ad,'son silah artısı',collections.Counter(son(r,['wr'])[0] for y,r in L),'zırh/kalkan',sorted(collections.Counter(x for y,r in L for x in son(r,SL[1:]) if x is not None).items()))
    for lv in(20,30,40,50,60,65):
        a=[(y,next((g for g in r['gun'] if g['sv']>=lv),None)) for y,r in L]; a=[g for y,g in a if g]
        print('  Sv',lv,'gün',m([g['gun'] for g in a]),'silah +',m([g['esya']['wr'][1] for g in a if 'wr' in g['esya']]),'ort zırh +',round(st.mean([g['esya'][k][1] for g in a for k in SL[1:] if k in g['esya']]),2),'güç',m([g['guc'] for g in a]),'can',m([g['hp'] for g in a]),'akçe',m([g['akce'] for g in a]),'taş',[m([g['tas'][i] for g in a]) for i in range(3)])
print('\nkarakter | takılı kayıp, yedek kayıp, kayıp değer | köz stok, harcanan | hurda adet, akçe | düşen eşya, kendi sınıfı, işe yarar silah, zırh | son silah')
for y,r in N:
    g=r['gun'][-1]; print(f"{y}-{r['t']}",g['kay'],g['koz'],g['hurda'],g['dusen'],g['esya'].get('wr'),'sv',g['sv'],'gün',g['gun'])
print('\nkayıp zamanı (takılı, gün: olay)')
for y,r in N:
    print(f"{y}-{r['t']}",[o[0]+'/'+o[1]+' '+o[3][:80] for o in r['olay'] if o[2]=='ors' and 'yok' in o[3].lower()][:6])
print('görev örs',collections.Counter(o[3].split(' ')[0]+(' TAMAM' if 'TAMAM' in o[3] else ' kaldı') for y,r in N for o in r['olay'] if o[2]=='gorevors'))
for q in('m16','m27','m42'):
    v=[(int(o[0]),int(o[3].split('için ')[1].split(' ')[0]),int(o[3].split('basıldı, ')[1].split(' ')[0])) for y,r in N for o in r['olay'] if o[2]=='gorevors' and o[3].startswith(q+' ')]
    if v: print(q,'gün',m([x[0] for x in v]),'eşya ort/en çok',round(st.mean([x[1] for x in v]),1),max(x[1] for x in v),'akçe ort/en çok',round(st.mean([x[2] for x in v])),max(x[2] for x in v))
a=[g['atk'] for y,r in N for g in r['gun'][-1:]]
for ad,L in(('YENİ',N),('ESKİ',E)):
    print(ad,{y:(m([r['gun'][-1]['guc'] for q,r in L if q==y]),m([r['gun'][-1]['hp'] for q,r in L if q==y]),m([max(r['gun'][-1]['atk'],r['gun'][-1]['mag']) for q,r in L if q==y]),m([r['gun'][-1]['def'] for q,r in L if q==y])) for y in Y})
