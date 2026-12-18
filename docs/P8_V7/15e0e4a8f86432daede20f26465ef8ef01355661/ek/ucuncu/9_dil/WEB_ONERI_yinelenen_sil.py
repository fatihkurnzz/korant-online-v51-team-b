import re,sys
src,dst=sys.argv[1],sys.argv[2]
L=open(src,encoding='utf8').read().split('\n')
STR=r"(?:'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")"
PAIR=re.compile(r"("+STR+r")\s*:\s*("+STR+r")\s*,?[ \t]*")
def unq(s): return re.sub(r'\\(.)',r'\1',s[1:-1])
obj=None; seen={}; occ=[]  # (lineidx, key, span)
for i,s in enumerate(L):
    m=re.match(r'^export const (\w+) = \{',s)
    if m: obj=m.group(1); seen={}; continue
    if re.match(r'^\};?\s*$',s): obj=None; continue
    if not obj or not s.startswith('  ') or s.lstrip().startswith('//'): continue
    for p in PAIR.finditer(s):
        k=unq(p.group(1))
        seen.setdefault(k,[]).append((i,p.span()))
        occ.append((obj,k))
    # keep per-object dict
    L_seen=seen

rem={}; setv={}
def kapat(seen):
    for k,v in seen.items():
        if len(v)>1:
            (li0,sp0,val0)=v[0]; (lil,spl,vall)=v[-1]
            if val0!=vall: setv[(li0,sp0)]=vall
            for (li,sp,_) in v[1:]: rem.setdefault(li,[]).append(sp)
obj=None; seen={}
for i,s2 in enumerate(L):
    m=re.match(r'^export const (\w+) = \{',s2)
    if m: kapat(seen); obj=m.group(1); seen={}; continue
    if not obj or not s2.startswith('  ') or s2.lstrip().startswith('//'): continue
    for p in PAIR.finditer(s2): seen.setdefault(unq(p.group(1)),[]).append((i,p.span(2),p.group(2)))
kapat(seen)
n=0
for (li,sp),val in sorted(setv.items(),reverse=True):
    s2=L[li]; L[li]=s2[:sp[0]]+val+s2[sp[1]:]
for li in sorted(rem,reverse=True):
    s2=L[li]
    for a,b in sorted(rem[li],reverse=True):
        # span is of value group; remove whole pair: find pair match containing it
        for p in PAIR.finditer(s2):
            if p.span(2)==(a,b): s2=s2[:p.start()]+s2[p.end():]; n+=1; break
    L[li]=None if s2.strip()=='' else s2.rstrip()
open(dst,'w',encoding='utf8').write('\n'.join(x for x in L if x is not None))
print('silinen sonraki kopya:',n,'deger tasinan:',len(setv))
