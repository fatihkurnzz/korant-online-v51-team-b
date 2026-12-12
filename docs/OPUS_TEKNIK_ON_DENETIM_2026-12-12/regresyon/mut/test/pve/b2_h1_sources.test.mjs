import test from 'node:test';
import assert from 'node:assert/strict';
import { dropRows } from '../../oyun-son/shared/drops.js';
import { NOBET } from '../../oyun-son/shared/nobet.js';
import { oyuncu, HAFTASONU, savas, yukle } from './ortak.mjs';

const M=await yukle('oyun-son');
const ember=loot=>loot.filter(row=>row.t==='ember').reduce((total,row)=>total+row.n,0);
const env=(now,seed)=>({now,rand:M.rng(seed),dev:false,bots:false});

test('aylık 6/6 gerçek işlemi iki Köz verir ve yineleme reddedilir',()=>{
  const p=oyuncu(M,'sur',65,'rare7',1291,'sancak');
  const e=env(HAFTASONU,1539200000);
  M.tick(p,e.now);
  p.monthly.bonusRequired=M.MONTHLY.map(q=>q.id);
  p.monthly.q=Object.fromEntries(M.MONTHLY.map(q=>[q.key,q.need]));
  const before=p.embers;
  for(const q of M.MONTHLY.slice(0,5))
    M.apply(p,{type:'monthly.claim',id:q.id},e);
  assert.throws(()=>M.apply(p,{type:'monthly.bonus'},e));
  M.apply(p,{type:'monthly.claim',id:M.MONTHLY[5].id},e);
  const earned=M.apply(p,{type:'monthly.bonus'},e);
  assert.equal(p.embers-before,2);
  assert.equal(ember(earned.loot),2);
  assert.throws(()=>M.apply(p,{type:'monthly.bonus'},e));
});

test('son Yeraltı Ocağı katı ve gerçek nihaî ödül',()=>{
  const seen=new Set();
  for(const [i,path] of ['sur','agu','otaci','bozan','alaz','boran','nisanci','yaran'].entries()){
    const p=oyuncu(M,path,65,'rare7',191257+i,'sancak');
    M.tick(p,HAFTASONU);
    p.depth=M.CLIMB.floors-1;
    const r=savas(M,p,{mode:'depth'},HAFTASONU,1539300000+i*2,{kontrolReplay:true});
    assert.equal(r.res.floor,M.CLIMB.floors);
    assert.equal(ember(r.res.loot),r.res.win?1:0);
    if(r.res.win){
      assert.equal(p.depth,M.CLIMB.floors);
      seen.add(path);
      assert.throws(()=>M.apply(p,{type:'battle.start',mode:'depth'},env(HAFTASONU,4)),e=>e.code==='depth-done');
    }
  }
  assert(seen.size>0);
  console.log(JSON.stringify({successful_final_floor:[...seen]}));
});

test('botsuz baraj 0/2/7, Kristal ve düşüm kaynakları gerçek tablolarda',()=>{
  const week=M.weekKey(HAFTASONU);
  for(const [share,want] of [[.10,0],[.75,2],[1,7]]){
    const doc=M.newRaid(week,40);
    M.addHit(doc,1,'Katılımcı','sancak',Math.ceil(doc.target*share));
    const payout=M.payout(doc,false);
    assert.equal(ember(payout.mails.find(m=>m.to===1)?.give??[]),want);
  }
  assert.equal(ember(NOBET.chests.green.give),1);
  assert.equal(ember(NOBET.chests.blue.give),3);
  for(const [rank,rate] of [['e',.002],['c',.03],['b',.05]]) {
    const [mob]=Object.entries(M.MOBS).find(([,x])=>rank==='b'?x.boss&&Array.isArray(x.uniques):!x.boss);
    assert.equal(dropRows(mob,rank).find(row=>row[0]==='ember')[1],rate);
  }
});
