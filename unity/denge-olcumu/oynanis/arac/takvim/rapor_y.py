# rapor_y.py: takvimli son oyunu kilitsiz oyunla karşılaştırır (kilitsiz = /dev/shm/k/eski, son = oy_b/k/son-*)
import json,os,re,statistics as st,collections,sys
U='agu alaz boran bozan nisanci otaci sur yaran'.split(); D='/tmp/claude-0/s/333146627877/scratchpad/devir/'
LV={b['id']:b['lvl'] for b in json.load(open(D+'ham/bolumler.json'))}
def oku(yol,u):
    f=f'{yol}/{u}-1'
    if not os.path.exists(f+'.gun.jsonl') or ('eski' not in yol and not os.path.exists(f+'.bitti')): return None
    r={'u':u,'gun':[json.loads(s) for s in open(f+'.gun.jsonl')]}
    r['sef']=[l.rstrip('\n').split('|') for l in open(f+'.sefer.txt')]; r['set']=[l.rstrip('\n').split('|') for l in open(f+'.set.txt')]
    return r
def olc(r):
    g=r['gun']; o={k:next((x['gun'] for x in g if x['sv']>=k),None) for k in(30,40,50,55,60,65)}; s=o[65] or 999
    seri=en=yeni=0; on='1-0'
    for x in g:
        if x['gun']>s: break
        if x['sinir']!=on: yeni+=1; seri=0
        else: seri+=1; en=max(en,seri)
        on=x['sinir']
    o['yeni']=yeni; o['enUzunBos']=en
    o['saat']=sum(x['dk'] for x in g if x['gun']<s)/60
    son=next((x for x in g if (x['sinir'] or 'bitti').startswith(('bitti','C','Y','ç','y'))),None); o['hikaye']=son and son['gun']; o['hikayeSv']=son and son['sv']
    kay=[x for x in r['sef'] if x[5]=='0' and x[2] in LV]; o['yen']=len(kay); o['fark']=[LV[x[2]]-int(x[1]) for x in kay]; o['kaySv']=[int(x[1]) for x in kay]
    ilk=[x for x in r['sef'] if x[2] in LV and x[5]=='1']; gor=set(); fk=[]
    for x in ilk:
        if x[2] not in gor: gor.add(x[2]); fk.append((x[2],LV[x[2]]-int(x[1])))
    o['ilkFark']=fk
    al=collections.defaultdict(list)
    for x in r['set']:
        if x[2]=='AL': al[x[3]].append((int(x[0]),int(x[1])))
    o['set']={k:max(v) for k,v in al.items()}; o['setN']={k:len(v) for k,v in al.items()}
    us=[x for x in g if x['gun']>s and x.get('ust') is not None]
    if us:
        d=[b['ust']-a['ust'] for a,b in zip([x for x in g if x['gun']==s]+us,us)]; o['ustGun']=st.mean(d); o['ustN']=len(d)
    return o
ORT=lambda l:round(st.mean(l),1) if l else None
if __name__=='__main__':
    H={}
    for ad,yol in [(a+'-'+k,(f'/dev/shm/k/eski/{k}' if a=='kilitsiz' else f'/dev/shm/k/oy_b/k/son-{k}')) for k in('birik','iki','bir') for a in('kilitsiz','son')]:
        A=[olc(r) for r in (oku(yol,u) for u in U) if r]
        if not A: print(ad,'-'); continue
        H[ad]=A; m=lambda k:ORT([a[k] for a in A if a.get(k) is not None])
        tf=[f for a in A for f in a['fark']]
        print(f"{ad:15} n={len(A)} Sv30 {m(30)} 40 {m(40)} 50 {m(50)} 55 {m(55)} 60 {m(60)} 65 {m(65)} | yeni {m('yeni')} en uzun boş {m('enUzunBos')} (en çok {max(a['enUzunBos'] for a in A)}) | hikâye biter gün {m('hikaye')} Sv {m('hikayeSv')} | saat {m('saat')} | yenilgi {m('yen')} toplam {sum(a['yen'] for a in A)}, boss 13+ üstte {sum(f>=13 for f in tf)}, fark ort {ORT(tf)}")
        print(' '*15,'set son parça (gün,Sv):',{k:(ORT([a['set'][k][0] for a in A if k in a['set']]),ORT([a['set'][k][1] for a in A if k in a['set']])) for k in('15','25','45')},'| Ustalık/gün',m('ustGun') and round(m('ustGun')),[round(a['ustGun']) for a in A if 'ustGun' in a],'| 65 günleri',[a[65] for a in A],'| bölgeyi ilk geçiş farkı ort',{z:ORT([f for a in A for b,f in a['ilkFark'] if b[0]==z]) for z in'1234'})
