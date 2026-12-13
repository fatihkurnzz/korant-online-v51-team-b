import re,glob,os,json,sys
os.chdir(sys.argv[1])
rows=[]
for f in sorted(glob.glob('js/ui-*.js'))+['js/ui-core.js']:
    L=open(f,encoding='utf-8').read().split('\n')
    cur=None
    for i,l in enumerate(L,1):
        m=re.search(r'ACT\.([A-Za-z0-9_]+)\s*=',l)
        if m: cur=m.group(1)
        for kind,pat in (('win',r'openWin\('),('modal',r'showModal\('),('onay',r'confirmBox\(')):
            if re.search(pat,l):
                t=None
                if kind=='win':
                    mm=re.search(r"title:\s*([^,]{1,60})",l); t=mm.group(1) if mm else None
                    tabs=re.findall(r"id:\s*'([a-z0-9_]+)'\s*,\s*label:\s*('[^']*'|`[^`]*`|[A-Za-z_.]+)",l)
                elif kind=='modal':
                    mm=re.search(r"<h2[^>]*>([^<]{1,70})",l); t=mm.group(1) if mm else None; tabs=[]
                else:
                    mm=re.search(r"confirmBox\(\s*('[^']*'|`[^`]*`)",l); t=mm.group(1) if mm else None; tabs=[]
                rows.append(dict(f=f,l=i,kind=kind,act=cur,title=t,tabs=tabs))
json.dump(rows,open('/tmp/claude-0/s/123195740413/scratchpad/opuskap/ui_envanter.json','w'),ensure_ascii=False,indent=0)
for r in rows: print(f"{r['f']}:{r['l']}\t{r['kind']}\t{r['act']}\t{r['title']}\t{';'.join(a+'='+b for a,b in r['tabs'])}")
