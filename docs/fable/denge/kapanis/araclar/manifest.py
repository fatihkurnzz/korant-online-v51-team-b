import hashlib,json,pathlib,sys
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
K=pathlib.Path(sys.argv[1]); out={}
# TUR46
t=K/'TUR46'; m=json.loads((t/'SHA256_TESLIM.json').read_text())
rows=m if isinstance(m,list) else m.get('dosyalar',m.get('files',m))
if isinstance(rows,dict): rows=[{'yol':k,'sha256':(v if isinstance(v,str) else v.get('sha256'))} for k,v in rows.items()]
key=lambda r: r.get('yol') or r.get('path') or r.get('dosya')
ok=bad=miss=0
for r in rows:
    p=t/key(r)
    if not p.is_file(): miss+=1
    elif sha(p)==r['sha256']: ok+=1
    else: bad+=1
allf={str(p.relative_to(t)) for p in t.rglob('*') if p.is_file()}
out['TUR46']={'manifest':len(rows),'ok':ok,'bozuk':bad,'yok':miss,'manifest_disi':sorted(allf-{key(r) for r in rows})}
# A113
a=K/'A113'; ok=bad=miss=0; listed=set()
for line in (a/'SHA256_A113.txt').read_text().splitlines():
    if not line.strip(): continue
    h,n=line.split(None,1); n=n.strip().lstrip('*').removeprefix('./'); listed.add(n); p=a/n
    if not p.is_file(): miss+=1
    elif sha(p)==h: ok+=1
    else: bad+=1
allf={str(p.relative_to(a)) for p in a.rglob('*') if p.is_file()}
out['A113']={'manifest':len(listed),'ok':ok,'bozuk':bad,'yok':miss,'manifest_disi':sorted(allf-listed)}
# shared farkı
s1=t/'TUR38/ADAY/shared'; s2=a/'ANA_KAYNAK/V82/shared'
f1={str(p.relative_to(s1)):sha(p) for p in s1.rglob('*') if p.is_file()}
f2={str(p.relative_to(s2)):sha(p) for p in s2.rglob('*') if p.is_file()}
c=set(f1)&set(f2)
out['shared']={'TUR38':len(f1),'V82':len(f2),'ortak':len(c),'farkli':sorted(k for k in c if f1[k]!=f2[k]),'yalniz_TUR38':sorted(set(f1)-c),'yalniz_V82':sorted(set(f2)-c)}
pathlib.Path(sys.argv[2]).write_text(json.dumps(out,ensure_ascii=False,indent=1)); print(json.dumps(out,ensure_ascii=False,indent=1))
