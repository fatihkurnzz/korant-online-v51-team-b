import assert from 'node:assert/strict';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
// V7 F06: taban zorunlu (kaynak ağacın kendisi taban olamaz); calistir.sh tabanı f559c7da (A02'nin depoya girdiği tam SHA) ile verir.
if(!process.argv[3]||resolve(process.argv[3])===resolve(process.argv[2])){console.error('ATLANDI: taban kökü verilmedi (kullanım: A02_TEST.mjs <oyun-son> <taban/oyun-son>)');process.exit(1);}
const root=resolve(process.argv[2]),base=resolve(process.argv[3]),load=(n,r=root)=>import(pathToFileURL(resolve(r,'shared',n+'.js')));
const {newPlayer,tick}=await load('state'),{MemoryStore}=await load('memstore'),{dispatch}=await load('world'),{rng}=await load('rng'),{QUESTS,QUEST_ALL,PREMIUM,dayKey}=await load('content'),{WEEKLY,MONTHLY,periodRequired,periodBonusReady,monthKey,nextDayAt,nextMonthAt}=await load('meta'),{DESTAN,chapterOpen}=await load('destan'),{collectionView}=await load('collection');
const {DESTAN:old}=await load('destan',base);let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert(x);checks++};const D=86400000,T=Date.parse('2026-12-07T12:00:00+03:00');const rows=[];
async function fixture(f,configure=()=>{},at=T){const store=new MemoryStore(),p=newPlayer({name:'Test Oyuncu',faction:f,cls:'warrior'},at);p.tut.end='skip';configure(p);const {id}=await store.create('test',p);return {store,id,get:async()=>(await store.byId(id)).state,act:(type,args={},now=at)=>dispatch(store,id,{type,...args},{now,rand:rng(712),dev:false,bots:false})};}
const defs={daily:QUESTS,weekly:WEEKLY,monthly:MONTHLY};const claim={daily:'quest.claim',weekly:'weekly.claim',monthly:'monthly.claim'},bonus={daily:'quest.bonus',weekly:'weekly.bonus',monthly:'monthly.bonus'};
function seed(p,k,qs){p[k].q ||= {};for(const q of qs)p[k].q[q.key]=q.need;}
for(const f of ['sancak','ocak']){
 for(const k of Object.keys(defs)){
  const F=await fixture(f,p=>{seed(p,k,periodRequired(p,k));});let p=await F.get();const req=periodRequired(p,k);ok(!req.some(q=>q.id==='arena'));ok(!req.some(q=>q.id==='boss'));
  await assert.rejects(F.act(bonus[k]),e=>e.code==='not-done');checks++;eq(await F.get(),p);
  for(const q of req)await F.act(claim[k],{id:q.id});p=await F.get();ok(periodBonusReady(p,k));
  const race=await Promise.allSettled([F.act(bonus[k]),F.act(bonus[k]),F.act(bonus[k])]);eq(race.filter(r=>r.status==='fulfilled').length,1);ok(race.filter(r=>r.status==='rejected').every(r=>r.reason.code==='claimed'));
  const after=await F.get();eq(k==='daily'?after.daily.qdone.all:after[k].done.all,true);
  if(k==='daily'){eq(after.ach.c.dailyBonus,1);eq(after.ach.c.dailyAll||0,0);eq(after.yakut-p.yakut,QUEST_ALL.n);}
  if(k==='weekly')eq(after.ach.c.weeklyAll||0,0);
  rows.push({f,k,case:'bonus_and_atomic_duplicate',required:req.map(q=>q.id),success:1});
 }
 // Mid-period unlocking does not expand the snapshot; late individual claims are eligible, full daily counted once.
 const F=await fixture(f,p=>{seed(p,'daily',QUESTS);p.lvl=12;p.stages['1-24']=1;});let p=await F.get();eq(periodRequired(p,'daily').map(q=>q.id),['win','up','break','collect','spin','chest','fish','kesif']);
 for(const q of periodRequired(p,'daily'))await F.act('quest.claim',{id:q.id});await F.act('quest.bonus');p=await F.get();eq(p.ach.c.dailyAll||0,0);await F.act('quest.claim',{id:'boss'});await F.act('quest.claim',{id:'arena'});p=await F.get();eq(p.ach.c.dailyAll,1);eq(p.ach.c.dailyBonus,1);await assert.rejects(F.act('quest.claim',{id:'arena'}),e=>e.code==='claimed');checks++;eq(await F.get(),p);
 await F.act('ping',{},T+D);p=await F.get();eq(periodRequired(p,'daily').map(q=>q.id),QUESTS.map(q=>q.id));eq(p.daily.qdone,{});rows.push({f,case:'midperiod_and_next_day'});
 // Legacy migration preserves counted rewards and old counters, then rolls over at proper time.
 const G=await fixture(f,p=>{delete p.p35PeriodPolicy;delete p.p35MonthClock;for(const k of Object.keys(defs))delete p[k].bonusRequired;p.daily.qdone.all=true;p.weekly.q={dailyAll:4};p.monthly.q={dailyAll:12};p.ach.c={dailyAll:30};});await G.act('ping');p=await G.get();eq(p.weekly.q.dailyBonus,4);eq(p.monthly.q.dailyBonus,12);eq(p.ach.c.dailyBonus,30);eq(p.daily.fullCounted,true);eq(periodRequired(p,'daily').length,QUESTS.length);await assert.rejects(G.act('quest.bonus'),e=>e.code==='claimed');checks++;eq(await G.get(),p);rows.push({f,case:'legacy_migration'});
 // Story puzzle real dispatch: rejects wrong answers, preserves reward once, VII requires battle to finish.
 for(const id of [4,5,7]){const C=DESTAN[id-1];const H=await fixture(f,p=>{p.lvl=65;p.destan={done:Object.fromEntries(Array.from({length:id-1},(_,i)=>[i+1,1])),pz:{}};});p=await H.get();ok(chapterOpen(p,id));await assert.rejects(H.act('destan.solve',{id,picks:C.puzzle.map(q=>(q.a+1)%q.opts.length)}),e=>e.code==='wrong');checks++;eq(await H.get(),p);const r=await H.act('destan.solve',{id,picks:C.puzzle.map(q=>q.a)});eq(r.state.destan.pz[id],1);eq(!!r.state.destan.done[id],id!==7);const r2=await H.act('destan.solve',{id,picks:C.puzzle.map(q=>q.a)});eq(r2.state.akce,r.state.akce);eq(r2.state.yakut,r.state.yakut);eq(r2.state.stones,r.state.stones);rows.push({f,case:'story_puzzle',id});}
}
// Chapter identifiers, levels, kinds, rewards and battle metadata must not change.
for(let i=0;i<8;i++){const {tale,play,puzzle,...a}=DESTAN[i],{tale:ot,play:op,puzzle:oq,...b}=old[i];eq(a,b);if(puzzle)eq(puzzle.map(q=>q.a),oq.map(q=>q.a));for(const f of ['sancak','ocak'])for(const k of ['intro','outro'])ok(tale[f][k].length>0);}
eq(PREMIUM.map(p=>p.xp),[0,.13,.27,.47]);eq(PREMIUM.map(p=>p.akce),[0,.1,.2,.3]);eq(PREMIUM.map(p=>p.mine),[1,1.05,1.1,1.15]);eq(PREMIUM[1].cost,500);
const p=newPlayer({name:'Test Oyuncu',faction:'sancak',cls:'rogue'},T);eq(collectionView(p).total,698);ok(collectionView(p).collected>0);const midnight=Date.parse('2026-12-31T23:59:59+03:00');eq(nextDayAt(midnight)-midnight,1000);eq(nextMonthAt(midnight,p)-midnight,1000);tick(p,midnight);tick(p,midnight+1000);eq(p.monthly.month,monthKey(midnight+1000));eq(p.daily.day,dayKey(midnight+1000));
console.log(JSON.stringify({checks,scenarios:rows.length,rows,scope:'MemoryStore world.dispatch; progress counters seeded as fixtures, no live PostgreSQL or real player activity. Chapter rewards and metadata invariants; boss fight balance unchanged.'},null,2));
