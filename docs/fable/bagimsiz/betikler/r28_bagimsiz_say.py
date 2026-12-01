#!/usr/bin/env python3
"""Bağımsız R28 ihlal sayımı (özgün r28_ozet.py KULLANILMAZ). Ölçütler R28_HEDEFLERI.json'dan okunur.
kullanım: python3 -I r28_bagimsiz_say.py R28_HEDEFLERI.json cikti.json dosyalar...
Kapılar: (1) uzmanlık skoru aralığı, (2) uzmanlık asgari zafer %, (3) uzmanlık azami beraberlik %, (4) sert eşleşme 25-75 (28 çift x 2 katman),
(5) genel beraberlik <=15, (6) tohum çifti >= 200 (eşleşme/katman başına), (7) tur<=45. Bilgi: tercih 35-65, ilk hamle ve halk 45-55 (R28 grup ölçütü/R29 ilk_hamle ile aynı bant).
"""
import json,sys,collections
R=json.load(open(sys.argv[1])); out_path=sys.argv[2]; files=sys.argv[3:]
rows=[]
for f in files: rows+=json.load(open(f))['rows']
G=R['gates']; roles=R['roles']
bylev=collections.defaultdict(list)
for r in rows: bylev[r['L']].append(r)
ih=[]; bilgi=[]; per={}
for L,rl in sorted(bylev.items()):
    # uzmanlık: eşleşmede yer alan her savaş
    st={k:{'w':0,'d':0,'n':0} for k in roles}
    pair=collections.defaultdict(lambda:{'a':0,'b':0,'D':0,'n':0,'seeds':set()})
    d_all=0; fm=[0,0,0]; fc=[0,0,0]; maxturn=0
    for r in rl:
        o=r['actual']; maxturn=max(maxturn,r['turns'])
        if o=='D': d_all+=1
        for who,role in (('a',r['a']),('b',r['b'])):
            s=st[role]; s['n']+=1
            if o==who: s['w']+=1
            elif o=='D': s['d']+=1
        p=pair[(r['a'],r['b'],r['stratum'])]; p['n']+=1; p[o]+=1; p['seeds'].add(r['n'])
        idA='b' if r['swap'] else 'a'; idB='a' if r['swap'] else 'b'
        first=idA if r['first']=='A' else idB
        fm[2]+=1; fm[0]+= (o==first); fm[1]+=(o=='D')
        sancak='a' if not r['fs'] else 'b'
        fc[2]+=1; fc[0]+=(o==sancak); fc[1]+=(o=='D')
    lv={'savas':len(rl),'maxTur':maxturn}
    if maxturn>45: ih.append((L,'tur>45',maxturn))
    lv['uzmanlik']={}
    for k,t in roles.items():
        s=st[k]; n=s['n']; sc=100*(s['w']+.5*s['d'])/n; zf=100*s['w']/n; be=100*s['d']/n
        bad=[]
        if not (t['score_min']<=sc<=t['score_max']): bad.append(('skor',round(sc,2),[t['score_min'],t['score_max']]))
        if zf<t['win_min']: bad.append(('zafer',round(zf,2),t['win_min']))
        if be>t['draw_max']: bad.append(('beraberlik',round(be,2),t['draw_max']))
        lv['uzmanlik'][k]={'skor':round(sc,2),'zafer':round(zf,2),'ber':round(be,2),'n':n,'ihlal':bad}
        for b in bad: ih.append((L,'uzmanlik:'+k,)+b)
    hard=0;pref=0;minseed=10**9;plist=[]
    for (a,b,s),p in pair.items():
        sc=100*(p['a']+.5*p['D'])/p['n']; minseed=min(minseed,len(p['seeds']))
        if not (G['hard_pair_score_min_pct']<=sc<=G['hard_pair_score_max_pct']): hard+=1; ih.append((L,'sert_esleme',f'{a}-{b}/{s}',round(sc,1)))
        if not (G['preferred_pair_score_min_pct']<=sc<=G['preferred_pair_score_max_pct']): pref+=1
        plist.append((a,b,s,round(sc,1)))
    if minseed<G['min_independent_seed_pairs_per_matchup_per_level_per_gear_stratum']: ih.append((L,'tohum_cifti<200',minseed))
    dr=100*d_all/len(rl)
    if dr>G['overall_draw_max_pct']: ih.append((L,'genel_beraberlik',round(dr,2)))
    f1=100*(fm[0]+.5*fm[1])/fm[2]; f2=100*(fc[0]+.5*fc[1])/fc[2]
    if not 45<=f1<=55: bilgi.append((L,'ilk_hamle_skor',round(f1,2)))
    if not 45<=f2<=55: bilgi.append((L,'sancak_halk_skor',round(f2,2)))
    lv.update({'esleme':len(pair),'sert_ihlal':hard,'tercih_ihlal_bilgi':pref,'minTohumCifti':minseed,'genel_ber':round(dr,2),'ilk_hamle':round(f1,2),'sancak_skor':round(f2,2)})
    per[L]=lv
hucre=sorted({(x[0],x[1].split(':')[0] if x[1].startswith('uzmanlik') else x[1],x[1] if x[1].startswith('uzmanlik') else x[2]) for x in ih})
res={'seviye_sayisi':len(per),'toplam_savas':len(rows),'ihlal_alt_kapi_sayisi':len(ih),'ihlal_hucre_sayisi':len(hucre),'ihlal_hucreler':hucre,'ihlaller':ih,'bilgi_ilk_hamle_halk_bandi_disi':bilgi,'seviyeler':per}
json.dump(res,open(out_path,'w'),ensure_ascii=False,indent=1)
print(f"seviye {len(per)} savaş {len(rows)} İHLAL-HÜCRE {len(hucre)} (alt kapı olarak {len(ih)}; özgün betik hücre başına 1 sayar) | bilgi (ilk hamle/halk 45-55 dışı) {len(bilgi)}")
for x in ih: print('  ',x)
