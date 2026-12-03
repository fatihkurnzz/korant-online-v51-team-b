#!/usr/bin/env python3
"""R28 özeti: actual.mjs ham çıktılarından uzmanlık, eşleşme, beraberlik, taraf ve halk dengesi. Hedefler özgün R28_HEDEFLERI.json."""
import json,sys,math,collections,pathlib
R=json.loads(pathlib.Path(sys.argv[1]).read_text()); files=sys.argv[2:]
rows=[]
for f in files:
    try: rows+=json.loads(pathlib.Path(f).read_text())['rows']
    except Exception as e: print('OKUNAMADI',f,e,file=sys.stderr)
def wil(k,n,z=1.96):
    if n==0: return (0,0)
    p=k/n; d=1+z*z/n; c=(p+z*z/(2*n))/d; h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d; return (100*(c-h),100*(c+h))
G=R['gates']; out={'toplam_savas':len(rows),'seviyeler':{}}
levels=sorted({r['L'] for r in rows}); fails=[]
for L in levels:
    rl=[r for r in rows if r['L']==L]; seeds=len({r['n'] for r in rl})
    spec=collections.defaultdict(lambda:[0,0,0]); pair=collections.defaultdict(lambda:[0,0,0]); first=[0,0,0]; fac=[0,0,0]; dr=0
    for r in rl:
        a,b,o=r['a'],r['b'],r['actual']
        if o=='D': dr+=1
        if a!=b:
            for s,w in ((a,'a'),(b,'b')):
                x=spec[s]; x[2]+=1
                if o==w: x[0]+=1
                elif o=='D': x[1]+=1
        k=(a,b,r['stratum']); x=pair[k]; x[2]+=1
        if o=='a': x[0]+=1
        elif o=='D': x[1]+=1
        # ilk hamle eden taraf: A koltuğu swap'a göre a/b
        seatA='b' if r['swap'] else 'a'; fw=seatA if r['first']=='A' else ('a' if seatA=='b' else 'b')
        first[2]+=1; first[0]+= (o==fw); first[1]+=(o=='D')
        # halk: fs False -> a sancak, b ocak
        sw='a' if not r['fs'] else 'b'; fac[2]+=1; fac[0]+=(o==sw); fac[1]+=(o=='D')
    S={}
    for s,t in R['roles'].items():
        w,d,n=spec[s]
        if not n: continue
        sc=100*(w+.5*d)/n; ci=wil(w+.5*d,n); ok=t['score_min']<=sc<=t['score_max'] and 100*w/n>=t['win_min'] and 100*d/n<=t['draw_max']
        S[s]={'skor':round(sc,2),'ga95':[round(ci[0],1),round(ci[1],1)],'zafer':round(100*w/n,2),'beraberlik':round(100*d/n,2),'n':n,'hedef':[t['score_min'],t['score_max']],'gecti':ok}
        if not ok: fails.append((L,'uzmanlik',s,round(sc,2)))
    P=[];hard=pref=mir=0
    for (a,b,st),(w,d,n) in sorted(pair.items()):
        sc=100*(w+.5*d)/n
        if a==b:
            continue
        h=G['hard_pair_score_min_pct']<=sc<=G['hard_pair_score_max_pct']; p=G['preferred_pair_score_min_pct']<=sc<=G['preferred_pair_score_max_pct']
        hard+=not h; pref+=not p
        P.append({'a':a,'b':b,'katman':st,'skor':round(sc,1),'ber':round(100*d/n,1),'n':n,'sert':h,'tercih':p})
        if not h: fails.append((L,'sert_esleme',f'{a}-{b}/{st}',round(sc,1)))
    od=100*dr/len(rl)
    if od>G['overall_draw_max_pct']: fails.append((L,'genel_beraberlik','',round(od,2)))
    fs=100*(first[0]+.5*first[1])/first[2]; fc=100*(fac[0]+.5*fac[1])/fac[2]
    out['seviyeler'][L]={'savas':len(rl),'tohum_cifti':seeds,'genel_beraberlik':round(od,2),'ilk_hamle_skor':round(fs,2),'elentha_skor':round(fc,2),'uzmanlik':S,'esleme_sayisi':len(P),'sert_ihlal':hard,'tercih_ihlal':pref,'eslemeler':P}
out['ihlaller']=fails; out['ihlal_sayisi']=len(fails)
if '--json' in sys.argv: print(json.dumps(out,ensure_ascii=False))
else:
    for L,v in out['seviyeler'].items():
        print(f"L{L}: savaş {v['savas']} tohum {v['tohum_cifti']} ber %{v['genel_beraberlik']} ilk-hamle {v['ilk_hamle_skor']} elentha {v['elentha_skor']} sert-ihlal {v['sert_ihlal']}/{v['esleme_sayisi']} tercih-ihlal {v['tercih_ihlal']}")
        print('   '+'  '.join(f"{s}:{x['skor']:.1f}{'' if x['gecti'] else '!'}(z{x['zafer']:.0f}/b{x['beraberlik']:.0f})" for s,x in v['uzmanlik'].items()))
        bad=[p for p in v['eslemeler'] if not p['sert']]
        if bad: print('   sert dışı: '+' '.join(f"{p['a']}-{p['b']}/{p['katman'][:4]}={p['skor']}" for p in bad[:14]))
    print('ihlal',len(fails))
