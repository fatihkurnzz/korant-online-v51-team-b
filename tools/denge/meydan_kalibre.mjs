// REV04 R29-meta-v2 araci: katman bazli min-regret secici (tools/denge/r29_secici.mjs)
import { affixEvidence, fixtureItems, loadPlans, reportProgress, seedAudit } from '../../test/denge/kabul_altyapi.mjs';
import { selectMinRegretFromHalfPoints, computeStabilityReport, TIE_REPRESENTATION } from './r29_secici.mjs';
import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),load=n=>import(pathToFileURL(resolve(root,'shared',n+'.js')));
const {botPlayer,soloPvpSkill}=await load('bots'),{PATHS}=await load('paths'),{CLASS_KEYS,ARENA}=await load('content'),{heroUnit,statTotals,statPointsFree,gearItems,unlockedSkills}=await load('hero'),{itemBase,subsOf,subCount,equipSlots,minPlus,maxPlusOf,upOdds,upFee,UP_STONES,STONES,stoneGrade,refPrice,rqOf,meetsRq,itemScore,gradeOf}=await load('items'),{apply}=await load('game'),{autoPlay,replay,ENGINE_V,Battle}=await load('battle'),{rng}=await load('rng'),{SKILLS}=await load('skills');
const paths=Object.keys(PATHS),lvls=process.env.LEVEL?[Number(process.env.LEVEL)]:Array.from({length:54},(_,i)=>i+12),strata=[{id:'standard4',g:0,plus:4},{id:'rare7',g:1,plus:7}],N=Number(process.env.N||8),off=Number(process.env.OFF||33000);let checks=0;const ok=(v,m)=>{assert(v,m);checks++},eq=(a,b)=>{assert.deepEqual(a,b);checks++};eq(ARENA.turnCap,45);
function bot(path,L,k,fac){const cls=CLASS_KEYS.indexOf(PATHS[path].cls);for(let j=0;j<100;j++){const p=botPlayer((100000+k*400+4*j+cls)>>>0,L,1,fac,'pvpSolo');if(p.heroes.h0.path===path){delete p.bot;p.tut.end='skip';return p;}}throw Error('no path');}
// Expected first-passage cost for i -> i+1: (attempt cost + downgrade probability * previous crossing cost) / success probability.
const cc=new Map();function cost(b,g,p){const key=[b,g,p].join(':');if(cc.has(key))return cc.get(key);const base={b,g,p:minPlus(b)},grade=stoneGrade(base);let a=0,s=0,ea=0,es=0;for(let i=base.p;i<p;i++){const it={...base,p:i},o=upOdds(it);ok(o.ok>0&&o.brk===0);ok(Math.abs(o.ok+o.stay+o.drop-1)<1e-9);ea=(upFee(it)+o.drop*ea)/o.ok;es=(UP_STONES[i]+o.drop*es)/o.ok;a+=ea;s+=es;}const acq=refPrice(base),craft=s*STONES[grade].akce;const c={a:a+acq+craft,anvil:a,acq,craft,s,dust:s*STONES[grade].dust};cc.set(key,c);return c;}
function sum(cs){let z={a:0,s:0,anvil:0,acq:0,craft:0,dust:0};for(const c of cs)for(const k in z)z[k]+=c[k];return z;}
function spec(path,L,st){const p=bot(path,L,1,'sancak'),h=p.heroes.h0;return Object.entries(h.eq).map(([slot,id])=>{const it=p.items.find(x=>x.id===id),g=gradeOf(it.b,st.g),v=Math.min(maxPlusOf(it),Math.max(minPlus(it.b),st.plus));eq(g,st.g);return {slot,b:it.b,g,v};});}
function match(list,target,seed){const random=rng(seed),options=list.map(x=>{let vals=[];for(let p=Math.max(minPlus(x.b),x.v-2);p<=Math.min(maxPlusOf(x),x.v+1);p++)vals.push({p,c:cost(x.b,x.g,p)});return vals;});let best=null;
 const tryIt=ps=>{let c=sum(ps.map((p,i)=>options[i][p].c));const da=Math.abs(c.a/target.a-1),ds=Math.abs(c.s/target.s-1),dev=ps.reduce((a,p,i)=>a+Math.abs(options[i][p].p-list[i].v),0),loss=Math.max(da,ds)+.00045*dev;if(!best||loss<best.loss)best={ps:[...ps],c,da,ds,loss,dev};};
 const base=options.map((o,i)=>o.findIndex(x=>x.p===list[i].v));tryIt(base);for(let k=0;k<12000;k++){const ps=[...base];let edits=1+Math.floor(random()*7);for(let j=0;j<edits;j++){let i=Math.floor(random()*ps.length);ps[i]=Math.floor(random()*options[i].length);}tryIt(ps);}
 for(let k=0;k<5;k++){const old=best.loss;for(let i=0;i<list.length;i++)for(let j=i;j<list.length;j++)for(let a=0;a<options[i].length;a++)for(let b=0;b<options[j].length;b++){let ps=[...best.ps];ps[i]=a;ps[j]=b;tryIt(ps);}if(best.loss===old)break;}
 return {...best,items:list.map((x,i)=>({...x,p:options[i][best.ps[i]].p}))};}
const {plans,planMap}=loadPlans(lvls,strata,paths,{cost,sum,stoneGrade,minPlus,ok,eq});
reportProgress(0);
let profile='default';
const cache=new Map(),fixtures=[],affixes=affixEvidence(subsOf);function build(path,L,st,k,fac){const ck=[profile,path,L,st.id,k,fac].join(':');if(cache.has(ck))return structuredClone(cache.get(ck));const pf=profile.split('~')[0];process.env.STATS=process.env.STAT_OVERRIDE||(pf==='alt'?'vital':pf==='offense'?'offense':'default');process.env.KIT=process.env.KIT_OVERRIDE||(pf==='alt'?'control':pf==='offense'?'damage':'default');const p=bot(path,L,k,fac),h=p.heroes.h0,plan=planMap.get([profile,L,st.id,path].join(':'));h.eq={};p.items=[];
 const arr=fixtureItems(p,plan.items,L,k,subCount,pf!==profile&&process.env.DENGE_KABUL!=='1');p.items=arr.map(x=>x.it);const req={};for(const {it} of arr)for(const [key,v] of Object.entries(rqOf(it)||{}))req[key]=Math.max(req[key]||0,v);
 for(const {slot,it} of arr.filter(x=>!rqOf(x.it))){apply(p,{type:'item.equip',slot,id:it.id},{now:0});eq(h.eq[slot],it.id);}
 if(process.env.STATS==='vital'||process.env.STATS==='offense') h.pts=Object.fromEntries(Object.keys(h.pts).map(k=>[k,0]));
 const T=statTotals(p,'h0');
 if(process.env.STATS==='vital'||process.env.STATS==='offense') {
   for(const [key,v] of Object.entries(req)){const need=Math.max(0,v-(T[key]||0));if(need)apply(p,{type:'stat.add',stat:key,n:need},{now:0});}
   const primary=({warrior:'str',rogue:'dex',priest:'int',mage:'mp'})[h.cls];const remaining=statPointsFree(p,'h0');const vit=Math.round(remaining*(process.env.STATS==='vital'?0.7:0.1));
   if(vit)apply(p,{type:'stat.add',stat:'vit',n:vit},{now:0});if(remaining-vit)apply(p,{type:'stat.add',stat:primary,n:remaining-vit},{now:0});Object.assign(T,statTotals(p,'h0'));
 }
 for(const [key,v] of Object.entries(req)){let need=Math.max(0,v-(T[key]||0));for(const donor of Object.keys(h.pts)){if(donor===key)continue;let move=Math.min(need,h.pts[donor]||0,Math.max(0,(T[donor]||0)-(req[donor]||0)));if(move){h.pts[donor]-=move;h.pts[key]=(h.pts[key]||0)+move;T[donor]-=move;T[key]=(T[key]||0)+move;need-=move;}}ok(need===0,`requirements ${path} ${L} ${st.id}`);}
 for(const {slot,it} of arr.filter(x=>rqOf(x.it))){apply(p,{type:'item.equip',slot,id:it.id},{now:0});eq(h.eq[slot],it.id);}
 if(process.env.KIT==='control'||process.env.KIT==='damage'){
  const open=unlockedSkills(p,'h0').map(id=>SKILLS[id]).filter(soloPvpSkill);
  const score=s=>s.fx.reduce((v,f)=>v+(f.k==='dmg'?(f.m||0)*(f.hits||1):f.k==='det'?1.1:f.k==='heal'?(process.env.KIT==='control'?1.6:0.55):f.k==='st'?(process.env.KIT==='control'?0.9:0.25):f.k==='strip'||f.k==='cleanse'||f.k==='shield'?(process.env.KIT==='control'?1.2:0.15):0),0)/(1+.12*(s.cd||0));
  const act=open.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id)).slice(0,5).map(x=>x.id);apply(p,{type:'loadout.set',act,pas:h.pas??null,ppas:h.ppas??null},{now:0});eq(h.act,act);
 }
 eq(gearItems(p,'h0').length,arr.length);eq(statPointsFree(p,'h0'),0);ok(h.act.every(id=>unlockedSkills(p,'h0').includes(id)&&soloPvpSkill(SKILLS[id])));ok(arr.every(({slot,it})=>equipSlots(it,h.cls,L).includes(slot)&&meetsRq(it,statTotals(p,'h0'))&&it.p>=minPlus(it.b)&&it.p<=maxPlusOf(it)));const u=heroUnit(p,'h0');u.ai=true;fixtures.push({path,L,stratum:st.id,k,fac,score:p.items.reduce((a,it)=>a+itemScore(it),0),atk:u.atk,mag:u.mag,def:u.def,hp:u.maxHp,mp:u.maxMp,act:h.act,pts:h.pts});affixes.record(L,k,path,profile,st.id,fac,arr);cache.set(ck,p);return structuredClone(p);}
// B1-03: validate the complete fixture matrix using the same game equip/loadout operations.
if (process.env.DENGE_FIKSTUR === '1') {
  for (const plan of plans) {
    profile = plan.profile;
    const stratum = strata.find(item => item.id === plan.stratum);
    for (const faction of ['sancak', 'ocak']) {
      build(plan.path, plan.L, stratum, off, faction);
    }
  }
  eq(fixtures.length, plans.length * 2);
  console.log(JSON.stringify({ engine: ENGINE_V, off, checks, plans: plans.length, fixtures: fixtures.length, ...affixes.result() }));
  process.exit(0);
}
const {setupOf}=await load('modes'),{dayKey,weekKey,UNLOCK}=await load('content'),{ARENA_PTS}=await load('pvp');
const now=Date.parse('2026-11-27T13:15:00+03:00');const env=seed=>({now,rand:rng(seed),dev:false});
const traces=[];const rows=[];let actual=0,equal=0,smartOld=0,smartFixed=0,settled=0,live=0;let policy='normal';
const origAI=Battle.prototype.ai,origRule=Battle.prototype.legacyRuleAI||Battle.prototype.ruleAI||origAI,origWorth=Battle.prototype.worth;
// Diagnostic adapters only; never mutate the source or the normal-policy setup.
Battle.prototype.worth=function(b,me){
 if(policy!=='fixed'||me.side!=='B'||!b.drawOnCap||b.units.length!==2)return origWorth.call(this,b,me);
 const changed=b.units.filter(x=>x.side==='A').map(x=>[x,x.wave]);
 try {for(const [x] of changed)x.wave=b.wave;return origWorth.call(this,b,me);}finally{for(const [x,w] of changed)x.wave=w;}
};
Battle.prototype.ai=function(u,rand){
 if(policy==='rule'&&this.drawOnCap&&this.units.length===2)return origRule.call(this,u,rand);
 if(policy==='normal'||u.side!=='B'||!this.drawOnCap||this.units.length!==2)return origAI.call(this,u,rand);
 const c=this.smart(u)||origAI.call(this,u,rand);
 const hurts=SKILLS[c[0]].fx.some(f=>f.k==='dmg'||f.k==='det');
 this.calm={...this.calm,[u.id]:hurts?0:((this.calm||{})[u.id]||0)+1};
 return c;
};
let probe=null;
function pairedSmart(setup){
 const b=new Battle(setup),a=b.units.find(x=>x.side==='A'),z=b.units.find(x=>x.side==='B');
 if(!probe){eq(a.wave,-1);eq(z.wave,b.wave);policy='old';let v=b.worth(b,z);a.hp-=Math.floor(a.maxHp/4);let oldDelta=b.worth(b,z)-v;a.hp=a.maxHp;policy='fixed';v=b.worth(b,z);a.hp-=Math.floor(a.maxHp/4);let fixedDelta=b.worth(b,z)-v;a.hp=a.maxHp;if(ENGINE_V>=20){ok(oldDelta>0);eq(oldDelta,fixedDelta);}else{eq(oldDelta,0);ok(fixedDelta>0);}probe={oldDelta,fixedDelta,aWave:a.wave,bWave:z.wave};}
 try{policy='fixed';const fixed=autoPlay(setup);smartFixed++;ok(fixed.summary.turns<=45);return {fixed};}finally{policy='normal';}
}
function real(p0,foe,mode,seed){const p=structuredClone(p0);delete p.bot;p.tut.end='skip';p.createdAt=now-10*86400000;p.daily.day=dayKey(now);p.weekly.week=weekKey(now);p.daily.arena=0;const o={id:'bot:123:30:100',name:'Fixture',rating:1000,faction:foe.faction,units:[heroUnit(foe,'h0')]};if(mode==='arena')p.arena.opp=[o];else p.arena.liveOpp=o;const rating=mode==='arena'?'rating':'live',before=p.arena[rating]??1000;const b=apply(p,{type:'battle.start',mode,opp:0},env(seed)).battle;eq(b.party.length,1);eq(b.waves.length,1);eq(b.waves[0].length,1);eq(b.eng,ENGINE_V);eq(b.turnCap,45);eq(b.opts.drawOnCap,true);eq(p.daily.arena,1);eq(b.party[0].skills,heroUnit(p0,'h0').skills);eq(b.waves[0][0].skills,heroUnit(foe,'h0').skills);const s=setupOf(b);const r=autoPlay(s);ok(r.summary.turns<=45);actual++;
 if(process.env.TRACE==='1'&&mode==='arena'){const events=[];const rr=replay(s,r.actions,(bb,ev)=>events.push(...structuredClone(ev)));eq(rr.summary,r.summary);traces.push({seed,party:s.party,waves:s.waves,events,winner:r.summary.winner});}
 if(process.env.SETTLE==='1'){const rr=replay(s,r.actions);ok(rr.ok);eq(rr.summary,r.summary);const out=apply(p,{type:'battle.finish',id:b.id,actions:r.actions},env(seed+1));eq(p.battle,null);eq(out.win,r.summary.winner==='A');eq(!!out.draw,r.summary.winner==='D');eq(p.arena[rating]??1000,Math.max(0,before+out.rating));if(out.draw){eq(out.rating,0);eq(out.loot,[]);}else if(out.win)eq(out.rating,ARENA_PTS.win);const prev=JSON.stringify(p);assert.throws(()=>apply(p,{type:'battle.finish',id:b.id,actions:r.actions},env(seed+1)),e=>e.code==='no-battle');checks++;eq(JSON.stringify(p),prev);settled++;}
 reportProgress(actual); return {s,r};}

// ===== Meydan eşleşme dengesi kalibrasyonu (Fable) =====
// Kullanım (çalışma dizininde evidence/fixtures_*.json olmalı):
//   LEVEL=50 N=10 ITER=5 OFF=300000000 node tools/denge/meydan_kalibre.mjs oyun-son > L50.json
// Her eşleşme için 2 ekipman katmanı × 3 kurulum profili (default/alt/offense, aynı profil karşılıklı) × N tohum × 4 taraf/halk
// değişimi gerçek Meydan dispatch savaşı; hedef skor R28 uzmanlık merkezlerinden: t_ab = 50 + 7/8·(c_a − c_b).
const R28=JSON.parse(readFileSync(new URL('../../test/denge/R28_HEDEFLERI.json',import.meta.url),'utf8'));
const {setMeydanDenge,PAIRS,DENGE_PATHS}=await load('meydan-denge');eq(DENGE_PATHS,paths);
// FREN=0: kurulum freni (MEYDAN_KURULUM) kapalı ölçüm; kaynak değişmez (karşılaştırma (a)/(c) için)
if(process.env.FREN==='0'){const {setMeydanKurulum}=await load('meydan-denge');setMeydanKurulum({});}
const ITER=Number(process.env.ITER||5),SIG=Number(process.env.SIG||0.15),DAMP=Number(process.env.DAMP||0.85);
const probit=p=>{const a=[-39.6968302866538,220.946098424521,-275.928510446969,138.357751867269,-30.6647980661472,2.50662827745924],b=[-54.4760987982241,161.585836858041,-155.698979859887,66.8013118877197,-13.2806815528857],c=[-0.00778489400243029,-0.322396458041136,-2.40075827716184,-2.54973253934373,4.37466414146497,2.93816398269878],d=[0.00778469570904146,0.32246712907004,2.445134137143,3.75440866190742];const pl=0.02425;let q,r;if(p<pl){q=Math.sqrt(-2*Math.log(p));return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}if(p>1-pl){q=Math.sqrt(-2*Math.log(1-p));return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}q=p-0.5;r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);};
const PROF=(process.env.PROFILES||'default,alt,offense').split(',');
function cell(L,a,b,n0,nN,offK){let w=0,n=0,by={};for(const st of strata)for(const pr of PROF)for(let m=n0;m<nN;m++)for(const swap of [false,true])for(const fs of [false,true]){const ka=offK+2*m,kb=offK+2*m+1;profile=pr;const p=build(a,L,st,ka,fs?'ocak':'sancak'),q=build(b,L,st,kb,fs?'sancak':'ocak'),x=swap?q:p,y=swap?p:q,seed=(0x7654321+(offK+m)*9173+(pr.length*7919))>>>0;const r=real(x,y,'arena',seed).r.summary;const v=r.winner==='D'?0.5:((r.winner==='A')!==swap?1:0);w+=v;n++;const key=st.id+'/'+pr;(by[key]||={w:0,n:0}).w+=v;by[key].n++;}return {s:w/n,n,by};}
// ----- KOK=1: kök neden ayrıştırması (kaynak DEĞİŞMEZ; yalnız savaş başında birim alanları takas edilir) -----
// SUBJ uzmanlığı, BPROF stat/yetenek düzeniyle iki silah kurulumunda (WA, WB: eşya planı aynı, yalnız sağ el; bütçe farkı
// varsa artılar match() ile eşitlenir; '+shield' eki sol ele kalkan koyar) OPPROF profilindeki rakiplere karşı oynar.
// Her tohumda 4 taraf/halk bileşimi; bütün değişkenlerde AYNI savaş tohumları (ortak rastlantı: farklar az gürültülü).
// FAC: etkenler. Her etken f için "B<f" (B kurulumu, f alanı A'nınki) ve "A<f" (A kurulumu, f alanı B'ninki) ölçülür.
// res: rakibin B silah sınıfına direnci A sınıfınakine eşitlenir (A<res: tersi). all: bütün alanlar (B<all ≈ A olmalı).
if(process.env.KOK==='1'){
 if(process.env.FREN==='0'){const {setMeydanKurulum}=await load('meydan-denge');setMeydanKurulum({});}
 const subj=process.env.SUBJ||'sur',bp=process.env.BPROF||'default',WA=process.env.WA||'sword',WB=process.env.WB||'mace2',op=process.env.OPPROF||'default';
 const opps=(process.env.OPPS||paths.filter(x=>x!==subj).join(',')).split(',');
 const FAC=process.env.FAC==='none'?[]:(process.env.FAC||'atk,def,crit,pen,wt,res,all').split(',').filter(Boolean);
 const NUM=['atk','def','crit','pen','maxHp','spd','mag','critDmg'];
 const mk=w=>{const name=bp+'~'+w;for(const L of lvls)for(const st of strata){const ref=planMap.get([bp,L,st.id,subj].join(':'));const [wt0,sh]=w.split('+');
   let items=ref.items.filter(x=>x.slot!=='wl').map(x=>{if(x.slot!=='wr')return x;const t=x.b.split(':')[2];return {...x,b:/^[wu]:/.test(wt0)?wt0:`w:${wt0}:${t}`};}); // WA/WB tam taban kimliği de olabilir (ör. w:mace2:7:1, w:lance:0; k_esya)
   if(sh){const wr=items.find(x=>x.slot==='wr');items.push({slot:'wl',b:`w:shield:${wr.b.split(':')[2]}`,g:wr.g,p:wr.p});}
   if(items.some(x=>!itemBase(x.b)))throw Error('taban yok '+w+' L'+L);
   if(process.env.WSEED)items=items.map(x=>x.slot==='wr'||x.slot==='wl'?{...x,x:Number(process.env.WSEED)+(x.slot==='wl'?1:0)}:x);
   const tc=sum(ref.items.map(x=>cost(x.b,x.g,x.p))),nc=sum(items.map(x=>cost(x.b,x.g,x.p)));
   if(Math.abs(nc.a/tc.a-1)>0.002||Math.abs(nc.s/tc.s-1)>0.002){const m=match(items.map(x=>({...x,v:x.p})),tc,977+L);items=m.items.map(({v,...x})=>x);}
   const fc=sum(items.map(x=>cost(x.b,x.g,x.p)));process.stderr.write(`plan ${name} L${L} ${st.id}: akce ${(100*(fc.a/tc.a-1)).toFixed(2)}% tas ${(100*(fc.s/tc.s-1)).toFixed(2)}% wr+${items.find(x=>x.slot==='wr').p}\n`);
   planMap.set([name,L,st.id,subj].join(':'),{...ref,items,profile:name});}return name;};
 const PA=mk(WA),PB=mk(WB);
 if(process.env.PROBE==='1'){for(const L of lvls)for(const st of strata)for(let m=0;m<N;m++){const ka=off+L*100000+2*m;for(const P of [PA,PB]){profile=P;const pp=build(subj,L,st,ka,'sancak');const u=heroUnit(pp,'h0');const wr=pp.items.find(i=>i.id===pp.heroes.h0.eq.wr);console.log(L,st.id,m,P,JSON.stringify({atk:u.atk,def:u.def,hp:u.maxHp,crit:+u.crit.toFixed(3),cd:u.critDmg,pen:u.pen,mag:u.mag,spd:u.spd,wt:u.wt,wfx:u.wfx,res:u.res,mods:u.mods,act:u.skills}),JSON.stringify(subsOf(wr)));}}process.exit(0);}
 let HOOK=null;const oAdd=Battle.prototype.addUnit;Battle.prototype.addUnit=function(tpl,side,slot){const u=oAdd.call(this,tpl,side,slot);if(HOOK)HOOK(u);return u;};
 const vars=[['A',null],['B',null],...FAC.flatMap(f=>[['B<'+f,f],['A<'+f,f]])];
 const out={subj,bp,WA,WB,op,N,off,lvls:{}};
 for(const L of lvls){const R={},U={A:[],B:[]};
  for(const [vn,f] of vars){let w=0,n=0;const by={};
   for(const o of opps)for(const st of strata)for(let m=0;m<N;m++){const offK=off+L*100000,ka=offK+2*m,kb=offK+2*m+1;
    for(const swap of [false,true])for(const fs of [false,true]){
     profile=PA;const pA=build(subj,L,st,ka,fs?'ocak':'sancak');profile=PB;const pB=build(subj,L,st,ka,fs?'ocak':'sancak');
     profile=op;const q=build(o,L,st,kb,fs?'sancak':'ocak');
     const uA=heroUnit(pA,'h0'),uB=heroUnit(pB,'h0');if(vn==='A'&&!swap&&!fs){U.A.push(uA);U.B.push(uB);}
     const isB=vn[0]==='B',me=isB?pB:pA,src=isB?uA:uB,dst=isB?uB:uA;
     HOOK=!f?null:u=>{if(u.specPath===subj){if(f==='res')return;const keys=f==='all'?[...NUM,'wt','wty','wfx','res','mods']:[f];for(const k of keys){if(k==='mods'){u.mods={...u.mods,...structuredClone(src.mods||{})};continue;}if(src[k]===undefined)delete u[k];else u[k]=structuredClone(src[k]);}
        u.gx=Math.log(Math.max(1,u.maxHp||1)*Math.max(1,u.atk||0,u.mag||0));u.gq=Math.log(Math.max(1,u.atk||0,u.mag||0)/Math.max(1,u.maxHp||1));u.gw=u.wty||u.wt||'';}
       else if(f==='res'){const r={...(u.res||{})};r[dst.wt]=(u.res||{})[src.wt]||0;if(!r[dst.wt])delete r[dst.wt];u.res=r;}};
     const x=swap?q:me,y=swap?me:q,seed=(0x7654321+(offK+m)*9173+opps.indexOf(o)*7919)>>>0;
     const z=real(x,y,'arena',seed).r.summary;HOOK=null;const v=z.winner==='D'?0.5:((z.winner==='A')!==swap?1:0);w+=v;n++;(by[o]||={w:0,n:0}).w+=v;by[o].n++;(by[st.id]||={w:0,n:0}).w+=v;by[st.id].n++;}}
   R[vn]={s:Math.round(1000*w/n)/10,n,by:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,Math.round(1000*v.w/v.n)/10]))};process.stderr.write(`L${L} ${vn}: ${R[vn].s} ${JSON.stringify(R[vn].by)}\n`);}
  const avg=(a,k)=>Math.round(1000*a.reduce((s,u)=>s+(+u[k]||0),0)/a.length)/1000;
  out.lvls[L]={skor:R,birim:Object.fromEntries(['A','B'].map(v=>[v,Object.fromEntries([...NUM,'wt'].map(k=>[k,k==='wt'?U[v][0]?.wt:avg(U[v],k)]))]))};}
 console.log(JSON.stringify(out));process.exit(0);}
// ----- TURNUVA=1: kurulum (uzmanlık × profil) düzeyinde tam skor matrisi; kalibrasyon yapmaz, tabloya dokunmaz -----
// Çıktı: her seviye için M[i][j] = i kurulumunun j kurulumuna karşı skoru (0–1), iki ekipman katmanı ortalaması.
const ROT=process.env.ROT==='1'; // ROT=1: tohum başına tek taraf/halk bileşimi (m ile döner): aynı bütçeyle 4 kat fazla farklı bot kurulumu örneklenir (kurulumlar arası fark zar gürültüsünden büyük)
function duel(L, a, pa, b, pb, st, m, offK, audit, emit) {
  let w = 0, n = 0;
  const ka = offK + 2 * m, kb = ka + 1;
  const seed = (0x7654321 + (offK + m) * 9173 + (pa.length * 31 + pb.length) * 7919) >>> 0;
  audit?.record('turnuva', m, ka, kb);
  for (const swap of ROT ? [!!(m & 1)] : [false, true]) {
    for (const fs of ROT ? [!!(m & 2)] : [false, true]) {
      profile = pa;
      const p = build(a, L, st, ka, fs ? 'ocak' : 'sancak');
      profile = pb;
      const q = build(b, L, st, kb, fs ? 'sancak' : 'ocak');
      const summary = real(swap ? q : p, swap ? p : q, 'arena', seed).r.summary;
      const winner = summary.winner === 'D' ? 'D' : (summary.winner === 'A') !== swap ? 'i' : 'j';
      w += winner === 'D' ? 0.5 : Number(winner === 'i');
      n++;
      emit?.({ stratum: st.id, n: m, swap, fs, seed, winner, turns: summary.turns });
    }
  }
  return [w, n];
}
if(process.env.TURNUVA==='1'){const B=[];for(const a of paths)for(const pr of PROF)B.push([a,pr]);const res={};
  for(const L of lvls){const W=B.map(()=>B.map(()=>0)),C=B.map(()=>B.map(()=>0));
    for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){if(B[i][0]===B[j][0])continue;for(const st of strata)for(let m=0;m<N;m++){const [w,n]=duel(L,B[i][0],B[i][1],B[j][0],B[j][1],st,m,off+L*100000);W[i][j]+=w;C[i][j]+=n;W[j][i]+=n-w;C[j][i]+=n;}}
    res[L]=W.map((r,i)=>r.map((w,j)=>C[i][j]?Math.round(1000*w/C[i][j])/1000:null));process.stderr.write('L'+L+' ');}
  console.log(JSON.stringify({engine:ENGINE_V,N,off,builds:B,battles:actual,matrix:res}));process.exit(0);}
// ----- KUR=1: v91 kurulum freni (MEYDAN_KURULUM) -----
// Her uzmanlığın 'alt' (can/kontrol) ve 'offense' (saldırı) fikstür kurulumu, OLAĞAN rakiplere karşı, olağan kurulumla aynı
// skoru verene dek frenlenir (yalnız aşağı; ≤ 0). İmzalar (q, c, silah) dövüşsüz ölçülür. Tek boyutlu kiriş (secant) adımı.
if(process.env.KUR==='1'){const {setMeydanKurulum,MEYDAN_KURULUM:MKUR}=await load('meydan-denge');const KWW=MKUR.ww; // silah imzası ağırlığı kaynaktaki tablodan (ww=0: silah türü freni yok)
const KIT=Number(process.env.ITER||4),NQ=Number(process.env.NQ||24),PR=['default','alt','offense'],out={},r3=v=>Math.round(v*1000)/1000,cl=v=>Math.min(0.97,Math.max(0.03,v));
 const sigOf=u=>{const sk=(u.skills||[]).map(k=>SKILLS[k]).filter(Boolean);return [Math.log(Math.max(1,u.atk||0,u.mag||0)/Math.max(1,u.maxHp||1)),sk.length?sk.filter(S=>S.fx.some(f=>f.k==='heal'||f.k==='st'||f.k==='strip'||f.k==='cleanse'||f.k==='shield')).length/sk.length:0,u.wty||u.wt||''];};
 for(const L of lvls){const offK=off+L*100000+500;
  const sg=PR.map(()=>[new Array(8).fill(0),new Array(8).fill(0),new Array(8).fill(0),new Array(8).fill(0),new Array(8).fill('')]);
  for(let p=0;p<3;p++)for(let si=0;si<2;si++)for(let i=0;i<8;i++){let q=0,c=0;const wc={};for(let m=0;m<NQ;m++){profile=PR[p];const g=sigOf(heroUnit(build(paths[i],L,strata[si],offK+m,(m&2)?'ocak':'sancak'),'h0'));q+=g[0];c+=g[1];wc[g[2]]=(wc[g[2]]||0)+1;}sg[p][si][i]=r3(q/NQ);sg[p][2+si][i]=r3(c/NQ);if(si===1)sg[p][4][i]=Object.entries(wc).sort((a,b)=>b[1]-a[1])[0][0];}
  const D=[[new Array(8).fill(0),new Array(8).fill(0)],[new Array(8).fill(0),new Array(8).fill(0)]];
  // olağan kurulumdan ayırt edilemeyen profil (imza uzaklığı < 0,3) frenlenmez
  const ayri=[1,2].map(p=>[0,1].map(si=>sg[p][si].map((q,i)=>Math.abs(q-sg[0][si][i])/0.35+Math.abs(sg[p][2+si][i]-sg[0][2+si][i])/0.3+(sg[p][4][i]!==sg[0][4][i]?KWW:0)>=0.3))); // not: motor olağan kurulumun ham değerini çıkarır (sızıntı yok)
  const put=()=>setMeydanKurulum({[L]:{s:sg,d:D}});put();
  const olc=pr=>{const w=strata.map(()=>new Array(8).fill(0)),n=strata.map(()=>new Array(8).fill(0));for(let i=0;i<8;i++)for(let j=0;j<8;j++){if(i===j)continue;for(let si=0;si<2;si++)for(let m=0;m<N;m++){const swap=!!(m&1),fs=!!(m&2),ka=offK+2*m,kb=offK+2*m+1;profile=pr;const p=build(paths[i],L,strata[si],ka,fs?'ocak':'sancak');profile='default';const q=build(paths[j],L,strata[si],kb,fs?'sancak':'ocak');const x=swap?q:p,yy=swap?p:q,seed=(0x7654321+(offK+m)*9173+i*131+j*17)>>>0;const r=real(x,yy,'arena',seed).r.summary;w[si][i]+=r.winner==='D'?0.5:((r.winner==='A')!==swap?1:0);n[si][i]++;}}return w.map((r,si)=>r.map((v,i)=>v/n[si][i]));};
  // EN İYİ DURUM (b_sur): yanıt çok dik olduğundan kiriş adımı salınabilir; her hücrede ölçülmüş en iyi fren (|f − hedef| en küçük,
  // hedefin altına inmek serbest değil: önce f ≤ hedef+0,02 olanlar, sonra en küçük |fren|) saklanır ve sonunda o yazılır.
  const s0=olc('default'),ilk={},son={},prev=[null,null],eniyi=[0,1].map(()=>[0,1].map(()=>new Array(8).fill(null)));
  for(let it=0;it<=KIT;it++)for(let p=1;p<3;p++){const s=olc(PR[p]);if(it===0)ilk[PR[p]]=s.map(r=>r.map(v=>Math.round(1000*v)/10));son[PR[p]]=s.map(r=>r.map(v=>Math.round(1000*v)/10));
    for(let si=0;si<2;si++)for(let i=0;i<8;i++){if(!ayri[p-1][si][i])continue;const hd=probit(cl(s0[si][i])),ff=probit(cl(s[si][i])),dd=D[p-1][si][i],ok=ff<=hd+0.02,e=eniyi[p-1][si][i],err=Math.abs(ff-hd);
      if(!e||(ok&&!e.ok)||(ok===e.ok&&(ok?Math.abs(dd)<Math.abs(e.d)-1e-9||(Math.abs(Math.abs(dd)-Math.abs(e.d))<1e-9&&err<e.err):err<e.err)))eniyi[p-1][si][i]={d:dd,ok,err,s:Math.round(1000*s[si][i])/10};}
    if(it===KIT){for(let si=0;si<2;si++)for(let i=0;i<8;i++){const e=eniyi[p-1][si][i];if(e)D[p-1][si][i]=e.d;}continue;}
    const pv=prev[p-1],nv={d:D[p-1].map(r=>r.slice()),f:s.map(r=>r.map(v=>probit(cl(v))))};
    for(let si=0;si<2;si++)for(let i=0;i<8;i++){if(!ayri[p-1][si][i])continue;const hedef=probit(cl(s0[si][i])),f=nv.f[si][i],d=D[p-1][si][i];if(!(f>hedef+0.02||d<0))continue;let step;
      if(pv&&Math.abs(d-pv.d[si][i])>1e-6&&Math.abs(f-pv.f[si][i])>0.02&&(f-pv.f[si][i])/(d-pv.d[si][i])>0)step=(hedef-f)/((f-pv.f[si][i])/(d-pv.d[si][i]));else step=0.5*(hedef-f);
      D[p-1][si][i]=Math.max(-(MKUR.cap??0.8),Math.min(0,d+Math.max(-0.3,Math.min(0.3,step))));}
    prev[p-1]=nv;put();}
  put();for(let p=1;p<3;p++)son[PR[p]]=son[PR[p]].map((r,si)=>r.map((v,i)=>eniyi[p-1][si][i]?eniyi[p-1][si][i].s:v));
  const s1=olc('default'),pc=a=>a.map(r=>r.map(v=>Math.round(1000*v)/10));
  out[L]={row:{s:sg,d:D.map(x=>x.map(r=>r.map(r3)))},olagan:pc(s0),olaganSon:pc(s1),ilk,son};process.stderr.write(JSON.stringify({L,olagan:pc(s0),ilk,son})+'\n');}
 console.log(JSON.stringify({engine:ENGINE_V,N,off,battles:actual,kurulum:out}));process.exit(0);}
// ----- SPEC=1: v91 uzmanlık düello katsayısı kalibrasyonu (seviye × uzmanlık × ekipman kademesi) -----
// Kurulum: Meydan botunun kendi stat/yetenek düzeni + varsayılan eşya planı (özgün R28 aracının ölçtüğü kurulum; PLANS=default)
// ya da ek olarak profilin kendi eşya planı (PLANS=pick,default). Hedef: her uzmanlığın, HER ekipman kademesinde, 7 rakibe karşı
// ortalama skoru R28 merkezine. Eşleşmeye özel düzeltme yoktur. Çıktı satırı: [yS, yR, gS, gR] (meydan-denge.js).
if(process.env.SPEC==='1'){const PLANS=(process.env.PLANS||'default').split(',');const {setMeydanUzman,MEYDAN_UZMAN}=await load('meydan-denge'),{duelProfile}=await load('bots');const START=process.env.START==='1',S0=START?structuredClone(MEYDAN_UZMAN.S):null; // START=1: kaynaktaki satırdan başla (büyük N ile inceltme; çapalar korunur)
const PM={default:'default',vital:'alt',offense:'offense'},LIM=0.6,out={};
  const ctr=paths.map(a=>R28.roles[a].center/100),SID=strata.map(s=>s.id);
  for(const L of lvls){const y=SID.map(()=>new Array(8).fill(0)),G=SID.map(()=>new Array(8).fill(0)),GN=SID.map(()=>new Array(8).fill(0));const S={};let anchors=null;const hist=[];let last=null;const X=SID.map(()=>new Array(28).fill(0)),PIT=Number(process.env.PITER||4),BAND=[0.33,0.67],XL=0.8;let PW=null,PN=null;
    // Eşleşme skoru HER ekipman kademesinde ayrı tutulur (R28 sert kapısı kademe başınadır); fren de kademe başınadır.
    const olc=()=>{const w=SID.map(()=>new Array(8).fill(0)),n=SID.map(()=>new Array(8).fill(0));PW=SID.map(()=>new Array(28).fill(0));PN=SID.map(()=>new Array(28).fill(0));let pk=-1;
      for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){pk++;const a=paths[i],b=paths[j];for(const plan of PLANS)for(let si=0;si<strata.length;si++){const st=strata[si];for(let m=0;m<N;m++){const pa=plan==='pick'?PM[duelProfile(a,L)]:'default',pb=plan==='pick'?PM[duelProfile(b,L)]:'default',offK=off+L*100000+(plan==='pick'?0:500);
            const swap=!!(m&1),fs=!!(m&2),ka=offK+2*m,kb=offK+2*m+1;profile=pa;const p=build(a,L,st,ka,fs?'ocak':'sancak');profile=pb;const q=build(b,L,st,kb,fs?'sancak':'ocak');const x=swap?q:p,yy=swap?p:q,seed=(0x7654321+(offK+m)*9173+(pa.length*31+pb.length)*7919)>>>0;const ar=real(x,yy,'arena',seed),r=ar.r.summary;const v=r.winner==='D'?0.5:((r.winner==='A')!==swap?1:0);
            w[si][i]+=v;n[si][i]++;w[si][j]+=1-v;n[si][j]++;PW[si][pk]+=v;PN[si][pk]++;
            if(!anchors){const ua=ar.s.party[0],ub=ar.s.waves[0][0],gx=u=>Math.log(Math.max(1,u.maxHp)*Math.max(1,u.atk||0,u.mag||0));const A=swap?ub:ua,B=swap?ua:ub;G[si][i]+=gx(A);GN[si][i]++;G[si][j]+=gx(B);GN[si][j]++;}}}}
      return w.map((r,si)=>r.map((v,i)=>v/n[si][i]));};
    const put=()=>{S[L]=[y[0],y[1],anchors[0],anchors[1],[X[0],X[1]]];setMeydanUzman(S);};
    if(START){const r0=S0[L];for(let i=0;i<8;i++){y[0][i]=r0[0][i];y[1][i]=r0[1][i];}anchors=[r0[2],r0[3]];if(r0[4]&&process.env.XSIFIR!=='1'){const two=typeof r0[4][0]!=='number';for(let k=0;k<28;k++){X[0][k]=two?r0[4][0][k]:r0[4][k];X[1][k]=two?r0[4][1][k]:r0[4][k];}}put();}
    let sc=olc();if(!START)anchors=G.map((r,si)=>r.map((v,i)=>Math.round(1000*v/GN[si][i])/1000));
    const dis=()=>PW.reduce((t,r,si)=>t+r.filter((v,k)=>v/PN[si][k]<0.25||v/PN[si][k]>0.75).length,0);const ilk={rmse:sc.map(r=>Math.round(1000*Math.sqrt(r.reduce((s,v,i)=>s+(v-ctr[i])**2,0)/8))/1000),bantDisi:dis()};
    // Uyarlamalı adım: ölçülen kayıp (uzmanlık rmse + bant dışı eşleşme) kötüleşirse en iyi duruma dönülür ve adım yarılanır; çıktı en iyi durumdur.
    const kayip=()=>sc.reduce((t,r)=>t+Math.sqrt(r.reduce((s,v,i)=>s+(v-ctr[i])**2,0)/8),0)+0.02*dis();const kop=()=>({y:y.map(r=>r.slice()),X:X.map(r=>r.slice()),sc:sc.map(r=>r.slice()),PW:PW.map(r=>r.slice()),PN:PN.map(r=>r.slice())});let gain=process.env.KOR==='1'?0.7:1,best={...kop(),loss:kayip()};
    for(let it=0;it<ITER+PIT;it++){
      if(it>=ITER||START)for(let si=0;si<SID.length;si++)for(let k=0;k<28;k++){const s=PW[si][k]/PN[si][k];const hedef=s<BAND[0]?BAND[0]+0.03:s>BAND[1]?BAND[1]-0.03:null;if(hedef!==null){const step=SIG*(probit(hedef)-probit(Math.min(0.97,Math.max(0.03,s))));X[si][k]=Math.max(-XL,Math.min(XL,X[si][k]+gain*0.6*Math.max(-0.25,Math.min(0.25,step))));}}
      for(let si=0;si<SID.length;si++){for(let i=0;i<8;i++){const step=SIG*(probit(ctr[i])-probit(Math.min(0.97,Math.max(0.03,sc[si][i]))));y[si][i]=Math.max(-LIM,Math.min(LIM,y[si][i]+gain*DAMP*Math.max(-0.25,Math.min(0.25,step))));}const mean=y[si].reduce((a,b)=>a+b,0)/8;for(let i=0;i<8;i++)y[si][i]-=mean;}
      if(process.env.KOR==='1'){put();best={...kop(),loss:0};hist.push({it,rmse:[0,0],bantDisi:0,gain:'kor'});break;}
      put();sc=olc();
      hist.push({it,rmse:sc.map(r=>Math.round(1000*Math.sqrt(r.reduce((s,v,i)=>s+(v-ctr[i])**2,0)/8))/1000),bantDisi:dis(),gain});
      const l=kayip();if(l<best.loss)best={...kop(),loss:l};else{for(let si=0;si<SID.length;si++){for(let i=0;i<8;i++)y[si][i]=best.y[si][i];for(let k=0;k<28;k++)X[si][k]=best.X[si][k];}sc=best.sc.map(r=>r.slice());PW=best.PW.map(r=>r.slice());PN=best.PN.map(r=>r.slice());gain*=0.5;}}
    for(let si=0;si<SID.length;si++){for(let i=0;i<8;i++)y[si][i]=best.y[si][i];for(let k=0;k<28;k++)X[si][k]=best.X[si][k];}last=best.sc;const enIyi=Math.round(1000*best.loss)/1000;
    const r3=v=>Math.round(v*1000)/1000;
    out[L]={katman:SID,row:[y[0].map(r3),y[1].map(r3),anchors[0],anchors[1],[X[0].map(r3),X[1].map(r3)]],skor:(last||sc).map(r=>r.map(v=>Math.round(1000*v)/10)),ilk,enIyi,hist};process.stderr.write(JSON.stringify({L,ilk:[...ilk.rmse,ilk.bantDisi],hist:hist.map(h=>[...h.rmse,h.bantDisi,h.gain]),enIyi})+'\n');}
  console.log(JSON.stringify({engine:ENGINE_V,N,ITER,PITER:Number(process.env.PITER||4),SIG,DAMP,off,plans:PLANS,battles:actual,table:out}));process.exit(0);}
// ----- META=1: denge (en iyi yanıt) kurulumlarında kalibrasyon -----
// Ölçüm (Fable, V82): aynı uzmanlığın yasal eşit bütçeli kurulumları arasında skor farkı uzmanlıklar arası farktan büyük
// (ör. Sv30'da "alt" profil alaz %90, "default" alaz %47). Sabit "default" kurulumlara göre ayar gerçek oyuncu metasını temsil etmez.
// Yöntem: (1) geçerli tabloyla turnuva matrisi, (2) her uzmanlık rakiplerin seçili kurulumlarına karşı en iyi kurulumunu seçer
// (sabit noktaya kadar), (3) seçili kurulumlar arasında eşleşme düzeltmesi yinelenir; ROUND kez tekrarlanır.
function turnuva(L, Nt, offK, audit, capture = false) {
  const B = paths.flatMap(path => PROF.map(profile => [path, profile]));
  const dim = B.length;
  const zeroMat = () => Array.from({ length: dim }, () => new Array(dim).fill(0));
  const H = Object.fromEntries(strata.map(st => [st.id, zeroMat()]));
  const C = Object.fromEntries(strata.map(st => [st.id, zeroMat()]));
  const Wp = zeroMat();
  const Cp = zeroMat();
  const matches = capture ? [] : null;
  for (let i = 0; i < dim; i++) {
    for (let j = i + 1; j < dim; j++) {
      if (B[i][0] === B[j][0]) continue;
      const emit = matches ? row => matches.push({ i, j, ...row }) : undefined;
      for (const st of strata) {
        const Hst = H[st.id], Cst = C[st.id];
        for (let m = 0; m < Nt; m++) {
          const [w, n] = duel(L, ...B[i], ...B[j], st, m, offK, audit, emit);
          const h = Math.round(w * 2);
          Hst[i][j] += h; Cst[i][j] += n; Hst[j][i] += 2 * n - h; Cst[j][i] += n;
          Wp[i][j] += w; Cp[i][j] += n; Wp[j][i] += n - w; Cp[j][i] += n;
        }
      }
    }
  }
  const M = Object.fromEntries(strata.map(st => [
    st.id,
    H[st.id].map((row, i) => row.map((h, j) => (C[st.id][i][j] ? h / (2 * C[st.id][i][j]) : null))),
  ]));
  const M_pooled = Wp.map((row, i) => row.map((w, j) => (Cp[i][j] ? w / Cp[i][j] : null)));
  return matches ? { B, M, H, C, M_pooled, matches } : { B, M, H, C, M_pooled };
}
function enIyiYanit(B,M,bas){let cur={...bas},val={};for(let it=0;it<8;it++){const nw={};let deg=false;for(const a of paths){let best=null;for(let i=0;i<B.length;i++){if(B[i][0]!==a)continue;let s=0,c=0;for(let j=0;j<B.length;j++)if(B[j][0]!==a&&B[j][1]===cur[B[j][0]]){s+=M[i][j];c++;}const sc=s/c;if(!best||sc>best[0]+1e-9)best=[sc,B[i][1]];}nw[a]=best[1];val[a]=best[0];if(best[1]!==cur[a])deg=true;}cur=nw;if(!deg)break;}return {cur,val};}
// ----- OLCUM=1: R29-meta-v2 (REV04) ölçümü (tabloya DOKUNMAZ; kaynaktaki tablo geçerlidir) -----
// 1) turnuva (NT=40 tohum, tohum tabanı OFF) → her ekipman katmanı (standard4, rare7) için bağımsız min-regret kurulum seçimi
// 2) seçili katman kurulumları arasında N tohum (tohum tabanı OFF+50000000)
// Çıktı satırları r28_ozet.py (KS1) ile uyumludur + katman bazlı seçimler, pişmanlık ve kararlılık raporu.
if (process.env.OLCUM === '1') {
  const NT = process.env.NT !== undefined ? Number(process.env.NT) : 40;
  const strataIds = strata.map(st => st.id);
  const rows = [], sec = {}, bask = {}, pismanlik = {}, kararlilik = {}, turnuvalar = {}, tohumDogrulama = {};
  for (const L of lvls) {
    const audit = seedAudit();
    const t = turnuva(L, NT, off + L * 100000, audit, true);
    sec[L] = {};
    bask[L] = {};
    pismanlik[L] = {};
    for (const st of strata) {
      const denomPerPair = 2 * t.C[st.id][0][PROF.length];
      const sel = selectMinRegretFromHalfPoints(t.H[st.id], denomPerPair, paths, PROF);
      sec[L][st.id] = sel.selected;
      bask[L][st.id] = Object.fromEntries(
        paths.map(a => [
          a,
          Object.fromEntries(PROF.map(p => [p, Math.round(sel.unilateralScores[a][p] * 10) / 10])),
        ]),
      );
      pismanlik[L][st.id] = {
        maxRegretInt: sel.maxRegretInt,
        sumRegretInt: sel.sumRegretInt,
        denom: sel.denom,
        denomPerPair: sel.denomPerPair,
        maxRegretPct: sel.maxRegretPct,
        sumRegretPct: sel.sumRegretPct,
        regretByRole: sel.regretByRole,
        isExactNash: sel.isExactNash,
        tiedOptimaCount: sel.tiedOptimaCount,
        comboLexIndex: sel.comboLexIndex,
      };
    }
    kararlilik[L] = computeStabilityReport(t.B, t.matches, NT, L, strataIds);
    if (process.env.DENGE_KABUL === '1') {
      turnuvalar[L] = { B: t.B, M: t.M, H: t.H, matches: t.matches };
    }
    const offM = off + 50000000 + L * 100000;
    for (const st of strata) {
      const picks = sec[L][st.id];
      for (let i = 0; i < paths.length; i++) {
        for (let j = i + 1; j < paths.length; j++) {
          for (let m = 0; m < N; m++) {
            for (const swap of [false, true]) {
              for (const fs of [false, true]) {
                const a = paths[i], b = paths[j], ka = offM + 2 * m, kb = offM + 2 * m + 1;
                audit.record('olcum', m, ka, kb);
                profile = picks[a];
                const p = build(a, L, st, ka, fs ? 'ocak' : 'sancak');
                profile = picks[b];
                const q = build(b, L, st, kb, fs ? 'sancak' : 'ocak');
                const x = swap ? q : p, y = swap ? p : q, seed = (0x7654321 + (offM + m) * 9173) >>> 0;
                const ar = real(x, y, 'arena', seed);
                const z = ar.r.summary;
                rows.push({
                  L,
                  stratum: st.id,
                  a,
                  b,
                  n: m,
                  swap,
                  fs,
                  actual: z.winner === 'D' ? 'D' : (z.winner === 'A') !== swap ? 'a' : 'b',
                  turns: z.turns,
                  first: new Battle(ar.s).nextActor().side,
                });
              }
            }
          }
        }
      }
    }
    tohumDogrulama[L] = audit.result();
    process.stderr.write('L' + L + ' ' + JSON.stringify(sec[L]) + '\n');
  }
  console.log(JSON.stringify({
    revision: 'R29-meta-v2/REV04',
    selectorVersion: 'rev04-exact-min-regret-v1',
    tieRepresentation: TIE_REPRESENTATION,
    engine: ENGINE_V,
    N,
    NT,
    off,
    battles: actual,
    checks,
    ...affixes.result(),
    secimler: sec,
    baskinlik: bask,
    pismanlik,
    kararlilik,
    ...(process.env.DENGE_KABUL === '1' ? { turnuvalar, tohumDogrulama } : {}),
    rows,
  }));
  process.exit(0);
}
if(process.env.META==='1'){const ROUND=Number(process.env.ROUND||3),NT=Number(process.env.NT||3),LIM=Number(process.env.LIM||0.8);const out={};
  const tgt=PAIRS.map(([a,b])=>(50+7/8*(R28.roles[a].center-R28.roles[b].center))/100);
  for(const L of lvls){const x=new Array(PAIRS.length).fill(0),T={};T[L]=x;setMeydanDenge(T);let picks=Object.fromEntries(paths.map(a=>[a,'alt'])),log=[];
    for(let r=0;r<ROUND;r++){const t=turnuva(L,NT,off+L*100000+r*10000),br=enIyiYanit(t.B,t.M_pooled,picks);picks=br.cur;
      let sc=[];for(let it=0;it<ITER;it++){sc=[];for(let k=0;k<PAIRS.length;k++){const [a,b]=PAIRS[k];let w=0,n=0;for(const st of strata)for(let m=0;m<N;m++){const [ww,nn]=duel(L,a,picks[a],b,picks[b],st,m,off+L*100000+r*10000+(it+1)*500);w+=ww;n+=nn;}const s=w/n;sc.push(s);
          const step=SIG*(probit(tgt[k])-probit(Math.min(0.97,Math.max(0.03,s))));x[k]=Math.max(-LIM,Math.min(LIM,x[k]+DAMP*Math.max(-0.3,Math.min(0.3,step))));}}
      log.push({r,picks:{...picks},degerOnce:Object.fromEntries(Object.entries(br.val).map(([k,v])=>[k,Math.round(1000*v)/10])),rmse:Math.round(1000*Math.sqrt(sc.reduce((s,v,k)=>s+(v-tgt[k])**2,0)/sc.length))/1000});}
    out[L]={x:x.map(v=>Math.round(v*1000)/1000),picks,hist:log};process.stderr.write(JSON.stringify({L,log})+'\n');}
  console.log(JSON.stringify({engine:ENGINE_V,N,ITER,ROUND,NT,SIG,DAMP,off,profiles:PROF,battles:actual,table:out}));process.exit(0);}
const out={};
for(const L of lvls){const x=new Array(PAIRS.length).fill(0),hist=[];const T={};T[L]=x;setMeydanDenge(T);
  const tgt=PAIRS.map(([a,b])=>(50+7/8*(R28.roles[a].center-R28.roles[b].center))/100);
  for(let it=0;it<ITER;it++){const sc=[];for(let k=0;k<PAIRS.length;k++){const [a,b]=PAIRS[k];const c=cell(L,a,b,0,N,off+L*100000+it*1000);sc.push(c.s);
      const step=SIG*(probit(tgt[k])-probit(Math.min(0.97,Math.max(0.03,c.s))));x[k]=Math.max(-0.55,Math.min(0.55,x[k]+DAMP*Math.max(-0.3,Math.min(0.3,step))));}
    hist.push({it,rmse:Math.sqrt(sc.reduce((s,v,k)=>s+(v-tgt[k])**2,0)/sc.length),maxAbs:Math.max(...sc.map((v,k)=>Math.abs(v-tgt[k])))});}
  out[L]={x:x.map(v=>Math.round(v*1000)/1000),hist};process.stderr.write(JSON.stringify({L,hist})+'\n');}
console.log(JSON.stringify({engine:ENGINE_V,N,ITER,SIG,DAMP,off,profiles:PROF,battles:actual,checks,table:out}));
