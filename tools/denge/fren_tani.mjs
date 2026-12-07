import {readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
const [tab,imza,Ls,yol]=process.argv.slice(2);
const M=await import(pathToFileURL(tab));const R=JSON.parse(readFileSync(imza)).rows;
for(const L of Ls.split(',').map(Number))for(const st of ['standard4','rare7']){
 const g=(p,pr)=>R.find(x=>x.L===L&&x.path===p&&x.pr===pr&&x.st===st&&x.m===0);
 for(const pr of ['alt','offense']){const a=g(yol,pr),a0=g(yol,'default');let s=`${L} ${st.slice(0,4)} ${yol}:${pr} `;
  for(const o of M.DENGE_PATHS){if(o===yol)continue;const b=g(o,'default'),gx=u=>Math.log(Math.max(1,u.hp)*Math.max(1,u.atk,u.mag));
   const m=M.duelMultSpec(yol,o,L,gx(a),gx(b),[a.q,a.w,a.c],[b.q,b.w,b.c]),m0=M.duelMultSpec(yol,o,L,gx(a),gx(b),[a0.q,a0.w,a0.c],[b.q,b.w,b.c]);
   s+=`${o.slice(0,3)}:${(2*Math.log(m/m0)).toFixed(3)} `;}console.log(s);}}
