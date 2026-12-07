import {readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const [tab,imza]=process.argv.slice(2);const M=await import(pathToFileURL(tab));const R=JSON.parse(readFileSync(imza)).rows;
const lines=readFileSync(0,'utf8').trim().split('\n');
const gx=u=>Math.log(Math.max(1,u.hp)*Math.max(1,u.atk,u.mag));
for(const ln of lines){const m=ln.match(/^(\d+) (\w+) \('(\w+)', '(\w+)'\) \('(\w+)', '(\w+)'\) (\d+) (\w+)/);if(!m){continue;}
 const [,L,st,sa,pa,wa,pw,sc,cls]=m;const g=(p,pr)=>R.find(x=>x.L==L&&x.path===p&&x.pr===pr&&x.st===st&&x.m===0);
 const W=g(wa,pw),W0=g(wa,'default'),S=g(sa,pa);
 const f=2*Math.log(M.duelMultSpec(wa,sa,+L,gx(W),gx(S),[W.q,W.w,W.c],[S.q,S.w,S.c])/M.duelMultSpec(wa,sa,+L,gx(W),gx(S),[W0.q,W0.w,W0.c],[S.q,S.w,S.c]));
 const fs=2*Math.log(M.duelMultSpec(sa,wa,+L,gx(S),gx(W),[S.q,S.w,S.c],[W.q,W.w,W.c])/M.duelMultSpec(sa,wa,+L,gx(S),gx(W),[g(sa,'default').q,g(sa,'default').w,g(sa,'default').c],[W.q,W.w,W.c]));
 console.log(ln.padEnd(70),'zayif_fren',f.toFixed(3),'guclu_fren',fs.toFixed(3), cls==='GUCLU_OLAGAN'&&f>-0.01?'KURAL_DISI(yapisal)':cls==='GUCLU_OLAGAN'?'geri_alinabilir':'z2');}
