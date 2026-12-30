import re,html
D='/tmp/claude-0/s/333146627877/scratchpad/devir/depo/unity/denge-olcumu/oynanis/'
css=re.search(r'<style>.*?</style>',open(D+'1den65e_ve_savaslar.html').read(),re.S)[0]
def ic(t): t=html.escape(t,quote=False); t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t); return re.sub(r'`(.+?)`',r'<code>\1</code>',t)
L=open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/premiumsuz/1den65e_premiumsuz.md').read().split('\n'); o=[];nav=[];i=0;t=''
while i<len(L):
    l=L[i]
    if l.startswith('# '): t=l[2:]; o.append(f'<h1>{ic(t)}</h1>\n@NAV@')
    elif l.startswith('### '): o.append(f'<h3>{ic(l[4:])}</h3>')
    elif l.startswith('## '): nav.append(l[3:]); o.append(f'<h2 id="b{len(nav)-1}">{ic(l[3:])}</h2>')
    elif l.startswith('|'):
        R=[]
        while i<len(L) and L[i].startswith('|'): R.append([c.strip() for c in L[i].strip().strip('|').split('|')] if not L[i].startswith('|  |') else ['']+[c.strip() for c in L[i][4:].strip().strip('|').split('|')]); i+=1
        assert len({len(r) for r in R})==1,R[0]
        o.append('<div class="tk"><table><thead><tr>'+''.join(f'<th>{ic(c)}</th>' for c in R[0])+'</tr></thead><tbody>'+''.join('<tr>'+f'<th scope="row">{ic(r[0])}</th>'+''.join(f'<td>{ic(c)}</td>' for c in r[1:])+'</tr>' for r in R[2:])+'</tbody></table></div>'); continue
    elif re.match(r'- |\d+\. ',l):
        tg='ul' if l[0]=='-' else 'ol'; x=[]
        while i<len(L) and re.match(r'- |\d+\. ',L[i]): x.append('<li>'+ic(re.sub(r'^(- |\d+\. )','',L[i]))+'</li>'); i+=1
        o.append(f'<{tg}>'+''.join(x)+f'</{tg}>'); continue
    elif l.startswith('> '): o.append(f'<p class="nt">{ic(l[2:])}</p>')
    elif l.strip(): o.append(f'<p>{ic(l)}</p>')
    i+=1
g='\n'.join(o).replace('@NAV@','<nav>'+''.join(f'<a href="#b{k}">{ic(n)}</a>' for k,n in enumerate(nav))+'</nav>')
open('/tmp/claude-0/s/333146627877/scratchpad/oynanis/premiumsuz/1den65e_premiumsuz.html','w').write(f'<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(t)}</title>{css}<style>@media(max-width:600px){{.tk th[scope=row]{{white-space:normal;min-width:92px;max-width:112px}}.tk td{{white-space:normal;min-width:84px}}.tk th,.tk td{{padding-left:8px;padding-right:8px}}}}</style></head><body><main>{g}</main></body></html>')
