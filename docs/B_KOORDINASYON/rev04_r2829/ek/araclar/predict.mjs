// Öngörücü: aday tablo yaması → T1 ham turnuva/ölçüm hücrelerinden probit kaydırmayla R28/R29 KS1-lite tahmini (savaş koşmaz)
import {readFileSync} from 'node:fs';import zlib from 'node:zlib';
const ROOT='/home/user/korant-online-v51-team-b', HAM=process.env.HAM||ROOT+'/docs/B_KOORDINASYON/rev04_r2829/kanit/T1/ham/';
const M=await import(process.env.DENGE||ROOT+'/oyun-son/shared/meydan-denge.js');
const {selectMinRegretFromHalfPoints}=await import(ROOT+'/tools/denge/r29_secici.mjs');
const KS=JSON.parse(readFileSync(ROOT+'/test/denge/KS1_KABUL_TANIMI.json')).specialist.roles;
const SIG=Number(process.env.SIG||0.15), paths=M.DENGE_PATHS, PROF=['default','alt','offense'], ST=['standard4','rare7'];
const sigs=JSON.parse(readFileSync('/tmp/claude-0/s/091537853980/scratchpad/a/sig_all.json'));
const sg=new Map(sigs.map(s=>[[s.L,s.st,s.a,s.pr].join(':'),s]));
const patch=process.argv[3]?JSON.parse(readFileSync(process.argv[3])):{};
const lvls=process.argv[2]==='all'?Array.from({length:54},(_,i)=>i+12):process.argv[2].split(',').map(Number);
const U0=structuredClone(M.MEYDAN_UZMAN.S), K0=structuredClone(M.MEYDAN_KURULUM.K);
let U1=structuredClone(U0), K1=structuredClone(K0); if(process.env.ADAY){const A=await import(process.env.ADAY+'?a');U1=structuredClone(A.MEYDAN_UZMAN.S);K1=structuredClone(A.MEYDAN_KURULUM.K);} const PI=Object.fromEntries(paths.map((p,i)=>[p,i]));
const PK=Object.fromEntries(M.PAIRS.map(([a,b],k)=>[a+'-'+b,k]));
for(const [L,p,dS,dR] of patch.y||[]){U1[L][0][PI[p]]+=dS;U1[L][1][PI[p]]+=dR;}
for(const [L,pr,dS,dR] of patch.x||[]){const k=PK[pr];if(k===undefined)throw Error(pr);U1[L][4][0][k]+=dS;U1[L][4][1][k]+=dR;}
for(const [L,pf,p,vS,vR] of patch.d||[]){K1[L].d[pf-1][0][PI[p]]=vS;K1[L].d[pf-1][1][PI[p]]=vR;}
const adv=(L,A,B)=>Math.log(M.duelMultSpec(A.a,B.a,L,A.gx,B.gx,[A.gq,A.gw,A.gc],[B.gq,B.gw,B.gc]))-Math.log(M.duelMultSpec(B.a,A.a,L,B.gx,A.gx,[B.gq,B.gw,B.gc],[A.gq,A.gw,A.gc]));
function delta(L,st,A,B){M.setMeydanUzman(U0);M.setMeydanKurulum(K0);const o=adv(L,A,B);M.setMeydanUzman(U1);M.setMeydanKurulum(K1);const n=adv(L,A,B);M.setMeydanUzman(U0);M.setMeydanKurulum(K0);return n-o;}
const erf=x=>{const t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y;};
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
const Pinv=p=>{let lo=-8,hi=8;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(Phi(m)<p)lo=m;else hi=m;}return (lo+hi)/2;};
const shift=(p,n,d)=>{if(!d)return p;const q=(p*n+0.5)/(n+1);return Phi(Pinv(q)+d/SIG);};
const out={r28:{pair:[],sp:[]},r29:{pair:[],sp:[],sec:[]}}; const ozet=[];
for(const L of lvls){
  // R28
  const d28=JSON.parse(zlib.gunzipSync(readFileSync(HAM+`r28-L${L}.json.gz`)));
  const c28={};for(const r of d28.rows){const k=[r.stratum,r.a,r.b].join(':');(c28[k]||={w:0,n:0});c28[k].w+=r.actual==='a'?1:r.actual==='D'?0.5:0;c28[k].n++;}
  const sp28=Object.fromEntries(paths.map(p=>[p,[0,0]])), rep=[];
  for(const [k,v] of Object.entries(c28)){const [st,a,b]=k.split(':');const A=sg.get([L,st,a,'default'].join(':')),B=sg.get([L,st,b,'default'].join(':'));const dd=delta(L,st,A,B);const p=shift(v.w/v.n,v.n,dd);
    sp28[a][0]+=p;sp28[a][1]++;sp28[b][0]+=1-p;sp28[b][1]++;out.r28.pair.push({L,st,a,b,p0:100*v.w/v.n,p:100*p,dd});}
  for(const p of paths)out.r28.sp.push({L,a:p,s:100*sp28[p][0]/sp28[p][1]});
  // R29
  const d=JSON.parse(zlib.gunzipSync(readFileSync(HAM+`r29-L${L}.json.gz`)));const t=d.turnuvalar[L];const B=t.B;
  const sp=Object.fromEntries(paths.map(p=>[p,[0,0]]));
  for(const st of ST){const H=t.H[st],n=2*t.M[st].length;const C=t.matches?null:null;
    const den=(i,j)=>{return null};
    // C: H[i][j]/(2C) = M → C = H/(2M) unreliable; use NT*4 per cell
    const NC=d.NT*4; const Hn=H.map((r,i)=>r.map((h,j)=>{if(B[i][0]===B[j][0])return h;const A=sg.get([L,st,B[i][0],B[i][1]].join(':')),Bb=sg.get([L,st,B[j][0],B[j][1]].join(':'));const dd=delta(L,st,A,Bb);return Math.round(2*NC*shift(h/(2*NC),NC,dd));}));
    for(let i=0;i<Hn.length;i++)for(let j=0;j<Hn.length;j++)if(i!==j&&B[i][0]!==B[j][0])Hn[j][i]=2*NC-Hn[i][j]; // simetri (i<j üst üçgenden)
    // üst üçgeni esas al
    for(let i=0;i<Hn.length;i++)for(let j=0;j<i;j++)if(B[i][0]!==B[j][0])Hn[i][j]=2*NC-Hn[j][i];
    const sel=selectMinRegretFromHalfPoints(Hn,2*NC,paths,PROF).selected, s0=d.secimler[L][st];
    out.r29.sec.push({L,st,degisti:paths.filter(p=>sel[p]!==s0[p]).map(p=>`${p}:${s0[p]}→${sel[p]}`)});
    const cm={};for(const r of d.rows){if(r.stratum!==st)continue;const k=r.a+':'+r.b;(cm[k]||={w:0,n:0});cm[k].w+=r.actual==='a'?1:r.actual==='D'?0.5:0;cm[k].n++;}
    for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=paths[i],b=paths[j];const ia=B.findIndex(x=>x[0]===a&&x[1]===sel[a]),ib=B.findIndex(x=>x[0]===b&&x[1]===sel[b]);
      const A=sg.get([L,st,a,sel[a]].join(':')),Bb=sg.get([L,st,b,sel[b]].join(':'));let p;
      if(sel[a]===s0[a]&&sel[b]===s0[b]){const v=cm[a+':'+b];p=shift(v.w/v.n,v.n,delta(L,st,A,Bb));}else p=Hn[ia][ib]/(2*NC);
      sp[a][0]+=p;sp[a][1]++;sp[b][0]+=1-p;sp[b][1]++;out.r29.pair.push({L,st,a,b,p:100*p,deg:!(sel[a]===s0[a]&&sel[b]===s0[b])});}}
  for(const p of paths)out.r29.sp.push({L,a:p,s:100*sp[p][0]/sp[p][1]});
}
// KS1-lite
const rap=pr=>{const o=out[pr];const pa=o.pair.filter(x=>x.p<20||x.p>80).map(x=>`${x.L} ${x.a}-${x.b}/${x.st.slice(0,3)} ${x.p.toFixed(1)}`);
  const pp=o.pair.filter(x=>x.p<23||x.p>77).length; const sa=[],spp=[];
  for(const x of o.sp){const R=KS[x.a];if(x.s<R.absolute_score_inclusive[0]||x.s>R.absolute_score_inclusive[1])sa.push(`${x.L} ${x.a} ${x.s.toFixed(1)}`);if(x.s<R.primary_score_inclusive[0]||x.s>R.primary_score_inclusive[1])spp.push(`${x.L} ${x.a} ${x.s.toFixed(1)}`);}
  const yak=o.pair.filter(x=>(x.p<23||x.p>77)).map(x=>`${x.L} ${x.a}-${x.b}/${x.st.slice(0,3)} ${x.p.toFixed(1)}`);
  const ysp=o.sp.filter(x=>{const R=KS[x.a].absolute_score_inclusive;return x.s<R[0]+1.5||x.s>R[1]-1.5}).map(x=>`${x.L} ${x.a} ${x.s.toFixed(1)}`);
  console.log(`[${pr}] çift mutlak dışı ${pa.length}: ${pa.join(' | ')}\n   çift birincil dışı ${pp}: ${yak.join(' | ')}\n   uzm mutlak dışı ${sa.length}: ${sa.join(' | ')}\n   uzm birincil dışı ${spp.length}: ${spp.join(' | ')}\n   uzm duvara <1,5: ${ysp.join(' | ')}`);};
rap('r28');rap('r29');
console.log('seçim değişimi:',out.r29.sec.filter(x=>x.degisti.length).map(x=>`${x.L}/${x.st.slice(0,3)} ${x.degisti.join(',')}`).join(' | '));
if(process.env.DUMP){(await import('node:fs')).writeFileSync(process.env.DUMP,JSON.stringify(out));}
