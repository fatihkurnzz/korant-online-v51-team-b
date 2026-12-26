# Sv 20 altı düello kuralı kaldırıldıktan sonra yalnız Sv<20 düelloları yeniden koştu (kk/tum); Sv 20+ satırları birebir aynı kalır.
# ham_kuralli/ = kural varken ölçülen hâl (dokunulmaz), ham/ = birleşik bugünkü hâl.
import json,glob,os,shutil,collections
T=sorted(glob.glob('kk/tum/*.jsonl')); os.makedirs('ham_kuralli',exist_ok=True); top=deg=0; fark=collections.Counter()
AN=('sv','lv','a','z','b','y','d','s','i','dr')
for f in T:
    n=os.path.basename(f); e=f'ham_kuralli/{n}'
    if not os.path.exists(e): shutil.copy2(f'ham/{n}',e)
    E=[l for l in open(e) if l.strip()]; N=[l for l in open(f) if l.strip()]; it=iter(N); o=[]; k=0
    for l in E:
        r=json.loads(l); assert 'sv' in r,(n,r)
        if r['sv']>=20: o.append(l); continue
        y=next(it,None); assert y is not None,(n,'eksik'); q=json.loads(y); assert all(q.get(x)==r.get(x) for x in AN),(n,r,q); o.append(y); k+=1; fark[n.rsplit('_',1)[0]]+=q!=r
    assert next(it,None) is None,(n,'fazla'); assert k==len(N) and len(o)==len(E); top+=k; open(f'ham/{n}','w').writelines(o)
for f in sorted(glob.glob('kk/tum/kes_kes_*.txt')):
    n=os.path.basename(f); e=f'ham_kuralli/{n}'
    if not os.path.exists(e): shutil.copy2(f'ham/{n}',e)
    sv=lambda l:int(''.join(c for c in l.split('|')[0] if c.isdigit())); print('kes',n,[l.strip() for l in open(e)][:2],[l.strip() for l in open(f)][:2])
print('dosya',len(T),'yenilenen düello',top); print(dict(fark))
