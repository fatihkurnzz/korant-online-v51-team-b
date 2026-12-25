import json
d=json.load(open('dok.json'))
sira={"warrior":"w_basic w_k1 w_k2 w_k3 w_k4 w_k5 w_k6 hucum:14 siper:8 ofke:6 sur_um:3 yaran_um:3","rogue":"r_basic r_k1 r_k2 r_k3 hancer:13 yay:13 iz:9 agu_um:3 nisanci_um:3","priest":"p_basic p_k1 p_k2 p_k3 p_um1 sifa:8 kutsama1 kutsama2 kutsama3 kutsama4 kutsama7 kutsama9 kutsama11 kutsama12 kutsama13 kutsama14 kutsama15 kutsama16 kutsama17 kutsama18 kutsama19 lanet:8 lanet10 lanet11 lanet13 lanet14 lanet15 lanet16 otaci_um:2 bozan_um:2","mage":"m_basic m_k1 m_k2 m_um1 ates:13 buz:8 yildirim:13 alaz_um:2 boran_um:2"}
ik={}
for c,s in sira.items():
    l=[]
    for p in s.split():
        k,_,n=p.partition(':'); l+=[k] if not n else [k+str(i) for i in range(1,int(n)+1)]
    for i,k in enumerate(l): ik[k]=i
    ik['#'+c]=len(l)
out=[];ref={}
for i,x in enumerate(d['skills']):
    s=x['s']
    if not s.get('cls') or s.get('pm') or s.get('master') or s.get('hidden'): continue
    o={k:s[k] for k in('id','cls','tree','type','req','lvl','target','cd','sc','anim','fx','mods','grp','pve','share','pick','mp') if k in s}
    o['ad']=x['ad']; o['ik']=ik[x['id']]; o['n']=i
    if o['type']=='passive': o.pop('fx',None)
    out.append(o); ref[x['id']]=[x['etki'],x['mp1'],x['mp65']]
v={'beceri':out,'sinif':{k:{'ad':c['name'],'rol':c['role'],'agac':c['trees'],'ortak':d['common'][k],'ikon':ik['#'+k]} for k,c in d['classes'].items()},
 'agac':{k:{'ad':t['name'],'soz':t['desc'],'yol':next((p['name'] for p in d['paths'].values() if p['tree']==k),'')} for k,t in d['trees'].items()},
 'durum':{k:[s['name'],s.get('desc',''),bool(s.get('good'))] for k,s in d['status'].items()},'silah':d['wc'],
 'genel':{'azami':d['max'],'puan':2,'puanSv':10,'yolSv':d['path']['level']}}
open('site/veri.js','w').write('// Korant Online 1.4.0 oyun motorundan alınan yetenekler.\nconst VERI='+json.dumps(v,ensure_ascii=False,indent=0).replace('\n','')
 .replace('{"id":','\n{"id":')+';\n')
json.dump(ref,open('ref.json','w'),ensure_ascii=False); print(len(out))
