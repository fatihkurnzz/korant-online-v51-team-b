// Monte Carlo dayanıklılık öngörücüsü (savaş koşmaz): T1+T2 ham turnuva matrisleri → yama ile probit kaydırma → hücre gürültüsü
// (binom) altında NT40 seçici yeniden koşulur → KS1 mutlak duvar ihlali olasılığı (seviye başına ve toplam).
import {readFileSync} from 'node:fs';import zlib from 'node:zlib';
const ROOT='/home/user/korant-online-v51-team-b', K_=ROOT+'/docs/B_KOORDINASYON/rev04_r2829/kanit/';
const M=await import(process.env.DENGE||ROOT+'/oyun-son/shared/meydan-denge.js');
const {selectMinRegretFromHalfPoints}=await import(ROOT+'/tools/denge/r29_secici.mjs');
const KS=JSON.parse(readFileSync(ROOT+'/test/denge/KS1_KABUL_TANIMI.json')).specialist.roles;
const SIG=Number(process.env.SIG||0.15), paths=M.DENGE_PATHS, PROF=['default','alt','offense'], ST=['standard4','rare7'];
const sigs=JSON.parse(readFileSync(new URL('./sig_all.json',import.meta.url)));const sg=new Map(sigs.map(s=>[[s.L,s.st,s.a,s.pr].join(':'),s]));
const patch=JSON.parse(readFileSync(process.argv[3]));const NS=Number(process.env.NS||200);
const lvls=process.argv[2]==='all'?Array.from({length:54},(_,i)=>i+12):process.argv[2].split(',').map(Number);
const A3=new Set([17,20,22,28,32,34,36,37,39,43,50,61,63,64,65]); // T1 bu seviyelerde eski tabloyla ölçüldü → yalnız T2
const U0=structuredClone(M.MEYDAN_UZMAN.S),K0=structuredClone(M.MEYDAN_KURULUM.K);let U1=structuredClone(U0),K1=structuredClone(K0);
const PI=Object.fromEntries(paths.map((p,i)=>[p,i])),PK=Object.fromEntries(M.PAIRS.map(([a,b],k)=>[a+'-'+b,k]));
for(const [L,p,dS,dR] of patch.y||[]){U1[L][0][PI[p]]+=dS;U1[L][1][PI[p]]+=dR;}
for(const [L,pr,dS,dR] of patch.x||[]){U1[L][4][0][PK[pr]]+=dS;U1[L][4][1][PK[pr]]+=dR;}
for(const [L,pf,p,o,vS,vR] of patch.z||[]){K1[L].z[pf-1][0][PI[p]*8+PI[o]]=vS;K1[L].z[pf-1][1][PI[p]*8+PI[o]]=vR;}
for(const [L,pf,p,vS,vR] of patch.d||[]){K1[L].d[pf-1][0][PI[p]]=vS;K1[L].d[pf-1][1][PI[p]]=vR;}
const adv=(L,A,B)=>Math.log(M.duelMultSpec(A.a,B.a,L,A.gx,B.gx,[A.gq,A.gw,A.gc],[B.gq,B.gw,B.gc]))-Math.log(M.duelMultSpec(B.a,A.a,L,B.gx,A.gx,[B.gq,B.gw,B.gc],[A.gq,A.gw,A.gc]));
const delta=(L,A,B)=>{M.setMeydanUzman(U0);M.setMeydanKurulum(K0);const o=adv(L,A,B);M.setMeydanUzman(U1);M.setMeydanKurulum(K1);const n=adv(L,A,B);M.setMeydanUzman(U0);M.setMeydanKurulum(K0);return n-o;};
const erf=x=>{const t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y;};
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));const Pinv=p=>{let lo=-8,hi=8;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(Phi(m)<p)lo=m;else hi=m;}return (lo+hi)/2;};
let seed=Number(process.env.SEED||12345);const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};
const NC=160, NP=Number(process.env.NP||400); // turnuva hücresi 160 maç; nihai çift hücresi (yaklaşık) NP maç
const noisy=(p,n)=>Math.min(1,Math.max(0,p+gauss()*Math.sqrt(Math.max(p*(1-p),0.01)/n)));
let EV=0;const rap=[];const JS=[];
for(const L of lvls){
  const src=(A3.has(L)?['T2']:['T1','T2']).map(T=>JSON.parse(zlib.gunzipSync(readFileSync(K_+T+`/ham/r29-L${L}.json.gz`))).turnuvalar[L]);
  const B=src[0].B,n=B.length,nEff=NC*src.length;const P={};
  for(const st of ST){const p=Array.from({length:n},()=>Array(n).fill(null));
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(B[i][0]===B[j][0])continue;let m=0;for(const t of src)m+=t.M[st][i][j];m/=src.length;
      const q=(m*nEff+0.5)/(nEff+1),dd=delta(L,sg.get([L,st,B[i][0],B[i][1]].join(':')),sg.get([L,st,B[j][0],B[j][1]].join(':')));
      p[i][j]=dd?Phi(Pinv(q)+dd/SIG):q;p[j][i]=1-p[i][j];}
    P[st]=p;}
  let viol=0;const neden={};const secs={};const ort={};
  for(let s=0;s<NS;s++){let bad=false;const sp=Object.fromEntries(paths.map(a=>[a,[0,0]]));
    for(const st of ST){const p=P[st];// (a) seçici ölçüm belirsizliği: gerçek p bilinmiyor (nEff maçla kestirildi) + yeni turnuva gürültüsü (160)
      const H=Array.from({length:n},()=>Array(n).fill(0)),tr=Array.from({length:n},()=>Array(n).fill(0));
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(p[i][j]===null)continue;const t=noisy(p[i][j],nEff);tr[i][j]=t;tr[j][i]=1-t;const h=Math.round(2*NC*noisy(t,NC));H[i][j]=h;H[j][i]=2*NC-h;}
      const sel=selectMinRegretFromHalfPoints(H,2*NC,paths,PROF).selected;const key=st[0]+':'+paths.map(a=>sel[a][0]).join('');secs[key]=(secs[key]||0)+1;
      for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){const ia=B.findIndex(x=>x[0]===paths[a]&&x[1]===sel[paths[a]]),ib=B.findIndex(x=>x[0]===paths[b]&&x[1]===sel[paths[b]]);
        const m=noisy(tr[ia][ib],NP);sp[paths[a]][0]+=m;sp[paths[a]][1]++;sp[paths[b]][0]+=1-m;sp[paths[b]][1]++;
        if(m<0.2||m>0.8){bad=true;const k=`${paths[a]}.${sel[paths[a]].slice(0,3)}-${paths[b]}.${sel[paths[b]].slice(0,3)}/${st.slice(0,3)}`;neden[k]=(neden[k]||0)+1;(ort[k]||=[0,0]);ort[k][0]+=tr[ia][ib];ort[k][1]++;}}}
    for(const a of paths){const v=100*sp[a][0]/sp[a][1],R=KS[a].absolute_score_inclusive;if(v<R[0]||v>R[1]){bad=true;neden['uzm '+a]=(neden['uzm '+a]||0)+1;(ort['uzm '+a]||=[0,0]);ort['uzm '+a][0]+=v;ort['uzm '+a][1]++;}}
    if(bad)viol++;}
  const pv=viol/NS;EV+=pv;JS.push({L,p:pv,neden:Object.fromEntries(Object.entries(neden).map(([k,v])=>[k,[v/NS,ort[k][0]/ort[k][1]]]))});if(pv>=Number(process.env.ESIK||0.02))rap.push(`Sv${L} p=${pv.toFixed(2)} `+Object.entries(neden).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>`${k}:${(v/NS).toFixed(2)}`).join(' '));
}
console.log(rap.join('\n'));console.log('E[ihlalli seviye] =',EV.toFixed(2),' P(tam PASS, bağımsız) ≈',lvls.reduce((a,L)=>a,0)||'', Math.exp(-EV).toFixed(3));

if(process.env.DUMP){(await import('node:fs')).writeFileSync(process.env.DUMP,JSON.stringify({EV,JS}));}
