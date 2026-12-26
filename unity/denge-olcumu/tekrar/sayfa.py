# markdown -> telefonda okunur tek dosya sayfa; %NN hücrelerini 50'ye göre boyar (tablo öncesi <!--orta=85--> ile orta değer, <!--boyama--> ile kapatma)
import re,html,sys
CSS=re.search(r"css='''(.*?)'''",open('../denge/rapor.py').read(),re.S).group(1)+'code{font-size:.9em}h2:first-of-type{margin-top:26px}'
def ic(t):
    t=html.escape(t,quote=False); t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t); return re.sub(r'`(.+?)`',r'<code>\1</code>',t)
def cevir(M,baslik):
    O=[]; L=M.split('\n'); i=0; orta=50; ln=None; nav=[]
    def kapat():
        nonlocal ln
        if ln: O.append(f'</{ln}>'); ln=None
    while i<len(L):
        s=L[i]
        m=re.match(r'<!--(.*?)-->',s)
        if m: orta=None if m[1]=='boyama' else int(m[1].split('=')[1]); i+=1; continue
        if s.startswith('|'):
            kapat(); T=[]
            while i<len(L) and L[i].startswith('|'): T.append([c.strip() for c in L[i].strip().strip('|').split('|')]); i+=1
            metin=max(len(c) for r in T[2:] for c in r[1:])>34; O.append('<div class="tk"><table%s><thead><tr>%s</tr></thead><tbody>'%(' class="mt"' if metin else '',''.join(f'<th>{ic(c)}</th>' for c in T[0])))
            for r in T[2:]:
                h=f'<th scope="row">{ic(r[0])}</th>'
                for c in r[1:]:
                    v=re.match(r'^\**%(\d+)\**( ·.*)?$',c); k=''
                    if v and orta is not None:
                        x=(int(v[1])-orta)/50 if orta==50 else min(0,(int(v[1])-orta)/50)
                        k=' class="kr" style="--r:%.2f"'%-x if x<0 else ' class="mv" style="--b:%.2f"'%x
                    h+=f'<td{k}>{ic(c)}</td>'
                O.append(f'<tr>{h}</tr>')
            O.append('</tbody></table></div>'); orta=50; continue
        m=re.match(r'^(#{1,4}) (.*)',s)
        if m:
            kapat(); n=len(m[1]); a=f'b{len(nav)}'
            if n==2: nav.append((a,m[2])); O.append(f'<h2 id="{a}">{ic(m[2])}</h2>')
            else: O.append(f'<h{n}>{ic(m[2])}</h{n}>'); 
            if n==1: O.append('@NAV@')
        elif re.match(r'^(- |\d+\. )',s):
            t='ul' if s[0]=='-' else 'ol'
            if ln!=t: kapat(); O.append(f'<{t}>'); ln=t
            O.append('<li>'+ic(re.sub(r'^(- |\d+\. )','',s))+'</li>')
        elif s.startswith('> '): kapat(); O.append('<p class="nt">'+ic(s[2:])+'</p>')
        elif s.strip(): kapat(); O.append('<p>'+ic(s)+'</p>')
        i+=1
    kapat(); g='\n'.join(O).replace('@NAV@','<nav>'+''.join(f'<a href="#{a}">{ic(t)}</a>' for a,t in nav)+'</nav>',1).replace('@NAV@','')
    return f'<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{baslik}</title><style>{CSS}</style></head><body><main>{g}</main></body></html>'
if __name__=='__main__': open(sys.argv[2],'w').write(cevir(open(sys.argv[1]).read(),sys.argv[3]))
