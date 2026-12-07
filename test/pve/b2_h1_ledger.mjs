import assert from 'node:assert/strict';
import { appendFileSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { yukle } from './ortak.mjs';
import { grantAll } from '../../oyun-son/shared/util.js';
import { merchantStock, npcLeft } from '../../oyun-son/shared/npc.js';
import { KOZ_MILLI_UNITS } from '../../oyun-son/shared/katki.js';

const sources = ['personal','raid_mail','monthly','akin','depth','nobet','drops'];
const scenarios = {
  low:{ population:40, attendees:0 }, middle:{ population:60, attendees:6 },
  high:{ population:80, attendees:64 },
};
const scenario = process.env.H1_SERVER;
const model = scenarios[scenario];
const routeOnly = process.env.H1_ROUTE_ONLY === '1';
assert(model);
assert(!routeOnly || scenario==='low');
const oneMinute = 60000;
const background = model.attendees
  ? JSON.parse(readFileSync(process.env.H1_HUMANS, 'utf8')).rows
  : [];
assert(!model.attendees || background.length>=64);

export function createLedger({root,p,path,tier,seedOffset,race}) {
  // All static helpers above belong to this source tree. Never mix them with a different candidate.
  const candidateRoot = realpathSync(root);
  const helperRoot = realpathSync(fileURLToPath(new URL('../../oyun-son/', import.meta.url)));
  assert.equal(candidateRoot, helperRoot, 'H1 defter kaynak kökü uyuşmuyor; koşucuyu adayın kendi test ağacından çalıştır');
  const ready = yukle(candidateRoot);
  const input = process.env.H1_LEDGER;
  const ids=new Map();
  const paid=new Set();
  const values=Object.fromEntries(sources.map(k=>[k,0]));
  const otherFeatures={nobet_attempted:0, nobet_won:0, akin_attempted:0, depth_attempted:0, arena_attempted:0};
  const costs={ember:0,stones:0,akce:0,charms:0,level_loss:0,attempts:0};
  const reached={};
  let first=null, fraction=0, events=[];
  const mark=()=>({embers:p.embers??0,kozp:p.kozp??0,kozr:p.kozr??0,charms:p.charms??0});
  const write = row => appendFileSync(input,JSON.stringify(row)+'\n');

  function add(source,count,at,extra={}) {
    assert(Object.hasOwn(values,source) && Number.isSafeInteger(count) && count>=0);
    values[source]+=count;
    if (count>0) events.push({source,count,at,...extra});
    if (first===null && count>0) first={at,source,...extra};
  }

  function trace(action,result,before,now,mode) {
    const difference=(p.embers??0)-before.embers;
    if (action.type==='anvil.upgrade') {
      costs.attempts++;
      costs.ember-=difference;
      costs.stones+=result.stones;
      costs.akce+=result.fee;
      costs.charms+=before.charms-(p.charms??0);
      costs.level_loss+=result.out==='drop'?1:0;
      if (result.plus>=7) reached[result.plus]??=now;
      events.push({source:'anvil',at:now,result:result.out,from:result.from,to:result.plus,
        spent:{ember:-difference,stones:result.stones,akce:result.fee,charm:before.charms-(p.charms??0)}});
      return;
    }
    if (mode==='baskin' && result.katki) {
      const expected=difference*1024000+(p.kozp-before.kozp)*KOZ_MILLI_UNITS+p.kozr-before.kozr;
      assert.equal(expected,result.katki.payUnits);
      fraction+=expected;
    }
    if (!difference) return;
    const source=action.type==='monthly.bonus'?'monthly':
      action.type==='battle.finish'?({baskin:'personal',akin:'akin',depth:'depth',stage:'drops'}[mode]):null;
    assert(source && difference>0,`Etiketlenmemiş Köz: ${action.type}/${mode}`);
    add(source,difference,now,{stage:result.stage,level:p.lvl});
  }

  function reconcile(next) {
    // EKONOMI_65 references the original hero objects while following its gear policy.
    const heroes=Object.fromEntries(Object.entries(next.heroes).map(([id,h])=>[id,Object.assign(p.heroes[id]??{},h)]));
    Object.assign(p,{...next,heroes});
  }

  async function monthlyArena(M,at,day,fight,external) {
    if ((p.monthly?.q?.arena??0)>=50 && (p.monthly?.q?.dailyBonus??0)>=20) return;
    const store=new M.MemoryStore(), {id}=await store.create('focus',p);
    const act=(pid,action)=>M.dispatch(store,pid,action,{now:at,rand:M.rng(seedOffset+1000000+day),bots:false,dev:false});
    for(let i=0;i<3;i++) {
      const peer=structuredClone(p);
      peer.faction=p.faction==='sancak'?'ocak':'sancak';
      peer.name=`Meydan katılımcısı ${i+1}`;
      const created=await store.create(`peer-${i}`,peer);
      await act(created.id,{type:'arena.list'});
    }
    const listed=await act(id,{type:'arena.list',refresh:true});
    external('h1_arena_list',()=>reconcile(listed.state));
    for(let i=0;i<2 && p.arena.opp.length;i++) {
      otherFeatures.arena_attempted++;
      fight('arena',{opp:0},1040000+day*13+i,true);
    }
  }

  function monthlyWorkshop(M,run){
    const monthly=(id,n)=>((p.monthly?.q?.[id])??0)<n;
    const daily=(id,n)=>monthly('dailyBonus',20)&&((p.daily?.q?.[id])??0)<n;
    const shop=merchantStock(p);
    const needUp=()=>monthly('up',80)||daily('up',3);
    const needBreak=()=>monthly('break',120)||daily('break',5);
    for (let i=0;i<5 && (needUp()||needBreak());i++) {
      const stock=shop[i%shop.length];
      if (p.akce<stock.price+2000 || npcLeft(p,stock.id)<1) break;
      const purchase=run('h1_workshop_buy',{type:'npc.buy',id:stock.id});
      const item=p.items.find(it=>it.id===purchase.item);
      const g=M.stoneGrade(item);
      if (needUp() && p.stones[g]>=M.UP_STONES[item.p] && p.akce>=M.upFee(item,p)+1000)
        run('h1_workshop_upgrade',{type:'anvil.upgrade',id:item.id});
      run('h1_workshop_sell',{type:'item.sell',ids:[item.id]});
    }
  }

  // Nöbet tekli rotası gerçek kayıt, zaman ve sonuç koşullarını kullanır.
  // Ayakta kalamayan ya da kotayı doldurmayan katılımcı için gelir sıfırdır.
  async function nobet(M,at,day,external) {
    const bracket=M.brOf(p.lvl);
    if (!bracket || p.akce<M.NOBET.fee) return;
    const reg=M.slotOf(bracket,at+30*oneMinute);
    const enter=reg.start-oneMinute;
    if (M.dayKey(enter)!==M.dayKey(at)) return;
    const store=new M.MemoryStore(), {id}=await store.create('fixture-h1',p);
    const people=[id];
    for (let i=0;i<2;i++) {
      const partner=structuredClone(p);
      partner.name=`Katılımcı ${i+1}`;
      people.push((await store.create(`human-${i}`,partner)).id);
    }
    const act=(pid,action,now,index)=>M.dispatch(store,pid,action,{now,rand:M.rng((seedOffset+1800000+day*301+index)>>>0),bots:false,dev:false});
    otherFeatures.nobet_attempted++;
    for (const pid of people) await act(pid,{type:'nobet.join'},enter,0);
    for (let i=0,minutes=1;minutes<15;i++,minutes+=1) {
      const now=reg.start+minutes*oneMinute;
      const view=(await act(id,{type:'nobet.view'},now,i*8+1)).result;
      if (view.over) break;
      for (const [j,pid] of people.entries()) {
        try {
          const b=(await act(pid,{type:'battle.start',mode:'nobet'},now+j*300,i*8+j*2+1)).result.battle;
          const result=M.autoPlay(M.setupOf(b));
          await act(pid,{type:'battle.finish',id:b.id,actions:result.actions},now+(j+1)*300,i*8+j*2+2);
        } catch (error) {
          if (!['closed','not-joined'].includes(error.code)) throw error;
        }
      }
    }
    const close=reg.end+1000;
    const view=(await act(id,{type:'nobet.view'},close,190)).result;
    if (view.chest?.chest) {
      const before=(await store.byId(id)).state.embers;
      const claimed=await act(id,{type:'nobet.claim'},close,191);
      add('nobet',claimed.state.embers-before,close,{chest:claimed.result.chest});
      otherFeatures.nobet_won++;
    }
    const next=(await store.byId(id)).state;
    external('h1_nobet',()=>reconcile(next));
    return close;
  }

  async function day({day,at,run,sync,fight,claim,external}) {
    const M=await ready;
    const startAt=at;
    sync(at);
    const week=M.weekKey(at);
    const previous=ids.get(week-1);
    if (previous && !paid.has(week-1)) {
      paid.add(week-1);
      const reward=M.payout(previous,false);
      const mail=reward.mails.find(row=>row.to==='focus');
      if (mail) {
        const before=p.embers??0;
        external('h1_raid_mail',()=>grantAll(p,mail.give));
        add('raid_mail',p.embers-before,at,{raid_week:week-1,barrier:reward.tier});
      }
      events.push({source:'raid_week',at,week:week-1,barrier:reward.tier,target:previous.target,
        human_damage:M.total(previous)});
    }
    if (!routeOnly && M.raidOpen(at) && p.lvl>=M.BASKIN.lvl) {
      let doc=ids.get(week);
      if (!doc) {
        doc=M.newRaid(week,model.population);
        ids.set(week,doc);
      }
      for (let k=0;k<M.BASKIN.tries;k++) {
        const result=fight('baskin',{},400000+day*200+k,true);
        M.addHit(doc,'focus',p.name,race,result.raid.d);
        // Use measured, legal battle outcomes from the no-bot population pool.
        const select=M.rng((seedOffset+1130000+day*701+k)>>>0);
        for (let j=0;j<model.attendees;j++) {
          const row=background[Math.floor(select()*background.length)];
          M.addHit(doc,`player-${j}`,`Participant ${j}`,j%2?'sancak':'ocak',row.damage);
        }
      }
    }
    if (p.lvl>=M.UNLOCK.arena && p.lvl>=50 && day%3===0) {
      otherFeatures.akin_attempted++;
      const result=fight('akin',{},600000+day*200,true);
      events.push({source:'akin_attempt',at,level:p.lvl,score:result.score});
    }
    if (p.lvl>=M.UNLOCK.depth && p.lvl>=55 && (scenario!=='low' || day%2===0)) {
      for (let i=0;i<4 && p.depth<M.CLIMB.floors && p.energy>=M.CLIMB.energy && M.farmRuns(p)<70;i++) {
        otherFeatures.depth_attempted++;
        if (!fight('depth',{},800000+day*200+i)) break;
      }
    }
    const item=p.items.find(it=>it.id===p.heroes.h0.eq.wr);
    if (p.lvl===65 && item && item.p<M.maxPlusOf(item) && p.akce>=M.upFee(item,p)+1000
        && p.stones[M.stoneGrade(item)]>=M.UP_STONES[item.p]) {
      run('h1_anvil',{type:'anvil.upgrade',id:item.id,charm:item.p>=6&&p.charms>0,ember:item.p>=6&&p.embers>0});
    }
    if (scenario!=='low' && p.lvl===65) {
      await monthlyArena(M,startAt,day,fight,external);
      monthlyWorkshop(M,run);
      const boss='1-25';
      if ((p.monthly?.q?.dailyBonus??0)<20 && !(p.daily?.q?.boss)
          && p.stages[boss] && p.energy>=M.stageDef(boss).energy && M.farmRuns(p)<70)
        fight('stage',{stage:boss},1050000+day);
    }
    if (scenario!=='low' && p.lvl>=60 && day%14===0) {
      const close=await nobet(M,startAt,day,external);
      if (close) sync(close);
    }
    claim();
    const income=Object.values(values).reduce((sum,x)=>sum+x,0);
    assert.equal(p.embers??0,income-costs.ember);
    assert.equal(fraction,values.personal*1024000+(p.kozp??0)*KOZ_MILLI_UNITS+(p.kozr??0));
    write({day,at:startAt,path,tier,race,level:p.lvl,scenario,seed:seedOffset,rules:model,
      source:{...values},spent:{...costs},balance:p.embers??0,
      personalUnits:fraction,fracUnits:fraction%1024000,first,reached:{...reached},
      supply:{akce:p.akce,stones:p.stones,charms:p.charms},monthlyProgress:{...(p.monthly?.q??{})},depth:p.depth,features:{...otherFeatures},events});
    events=[];
  }
  return {mark,trace,day};
}
