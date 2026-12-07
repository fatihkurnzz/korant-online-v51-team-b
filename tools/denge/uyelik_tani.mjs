import {readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const [tab,imza,L,yol]=process.argv.slice(2);const M=await import(pathToFileURL(tab));const R=JSON.parse(readFileSync(imza)).rows;
const K=M.MEYDAN_KURULUM,Rk=K.K[L],k=M.DENGE_PATHS.indexOf(yol);
for(const [si,st] of [[0,'standard4'],[1,'rare7']]){const t=si; // yaklaşık: t=0 standart, 1 nadir
 const anc=[0,1,2].map(p=>{const S=Rk.s[p];return {q:S[0][k]+t*(S[1][k]-S[0][k]),c:S[2][k]+t*(S[3][k]-S[2][k]),w:S[4][k]}});
 const sig=pr=>R.find(x=>x.L==L&&x.path===yol&&x.pr===pr&&x.st===st&&x.m===0);
 const uye=(q,c)=>{const w=anc.map(A=>{const d=Math.abs(q-A.q)/K.wq+Math.abs(c-A.c)/K.wc;return Math.exp(-3*d*d)});const s=w.reduce((a,b)=>a+b);return w.map(x=>(x/s).toFixed(3))};
 console.log(st,'capalar',JSON.stringify(anc.map(a=>[a.q.toFixed(3),a.c.toFixed(2)])));
 for(const pr of ['default','alt','offense']){const x=sig(pr);console.log(' ',pr,'q',x.q.toFixed(3),'c',x.c.toFixed(2),'uyelik',uye(x.q,x.c));}
 console.log('  d(alt,off)',JSON.stringify(Rk.d.map(D=>D[si][k])),'z alt vs boz', Rk.z?Rk.z[0][si][k*8+5]:'-');}
