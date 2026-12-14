import assert from 'node:assert/strict';
import { MemoryStore } from '../restored/kaynak/oyun-son/shared/memstore.js';
import { PgStore } from '../restored/kaynak/sunucu/store-pg.mjs';
import { dispatch } from '../restored/kaynak/oyun-son/shared/world.js';
import { newPlayer } from '../restored/kaynak/oyun-son/shared/state.js';
import { weekKey } from '../restored/kaynak/oyun-son/shared/content.js';
import { newRaid, addHit } from '../restored/kaynak/oyun-son/shared/baskin.js';
import { afterBattle } from '../restored/kaynak/oyun-son/shared/reportops.js';
import { DEF_KEEP } from '../restored/kaynak/oyun-son/shared/report.js';
import { ARENA_PTS } from '../restored/kaynak/oyun-son/shared/pvp.js';
import { rng } from '../restored/kaynak/oyun-son/shared/rng.js';
const DAY=86400000, NOW=Date.parse('2026-12-15T12:00:00+03:00');
const URL='postgres://korant@127.0.0.1:55432/korant_test_b';
let seq=0, rows=[];
const rec=(store,scenario,expected,actual,pass)=>{let x={store,scenario,expected,actual,pass};rows.push(x);console.log(JSON.stringify(x));};
async function reset(st){if(st instanceof PgStore){await st.pool.query('TRUNCATE dd_docs,dd_players RESTART IDENTITY');}else {st.players.clear();st.tokens.clear();st.names.clear();st.docs.clear();st.nextId=1;}}
async function mk(st,f='sancak'){const id=++seq,p=newPlayer({name:`Local Fixture ${id}`,faction:f,cls:'warrior'},NOW-60*DAY);p.tut.end='skip';p.lvl=65;p.arena.defAt=NOW-10000;return (await st.create('local-fixture-'+id,p)).id;}
const act=(st,id,type,args={},now=NOW)=>dispatch(st,id,{type,...args},{now,rand:rng(401+seq++),dev:false,guard:false,bots:false});
async function raid(st,w,id){let d=newRaid(w,40);addHit(d,id,'Fixture','sancak',d.target);assert(await st.commit([{t:'put',coll:'baskin',id:String(w),doc:d,ver:null,n1:w}]));}
const raidMails=async(st,id)=>(await st.query('mail',{k1:String(id),limit:200})).filter(r=>r.doc.text?.includes('Dünya Baskını'));
async function report(st,id,attacker,at,{win=false,draw=false}={}){const ctx={store:st,pid:attacker,now:at,rand:rng(900+seq++),ops:[]}; // fixture for already verified battle result; no client bypass, no simulated battle claim
await afterBattle(ctx,{name:'Local attacker',faction:'ocak',arena:{rating:1000}},{type:'battle.finish',id:seq},{report:{fixture:true},mode:'arena',title:'Local verified-result fixture',win,draw,turns:4,vs:String(id)});assert(await st.commit(ctx.ops));}
async function run(st,name){
await reset(st);let id=await mk(st);let w=weekKey(NOW);await raid(st,w-1,id);await act(st,id,'ping');let m=await raidMails(st,id);let paid=!!(await st.get('baskin',String(w-1))).doc.paid;rec(name,'RAID-CTRL', {paid:true,mails:1},{paid,mails:m.length},paid&&m.length===1);await act(st,id,'baskin.view');m=await raidMails(st,id);rec(name,'RAID-REPEAT',1,m.length,m.length===1);
await reset(st);id=await mk(st);await raid(st,w-2,id);await act(st,id,'ping');await act(st,id,'baskin.view');m=await raidMails(st,id);paid=!!(await st.get('baskin',String(w-2))).doc.paid;rec(name,'RAID-MISSED-WEEK',{paid:true,mails:1},{paid,mails:m.length},paid&&m.length===1);
await reset(st);id=await mk(st);await raid(st,w-2,id);await raid(st,w-1,id);await act(st,id,'ping');const oldPaid=!!(await st.get('baskin',String(w-2))).doc.paid,newPaid=!!(await st.get('baskin',String(w-1))).doc.paid;m=await raidMails(st,id);rec(name,'RAID-TWO-PENDING',{oldPaid:true,newPaid:true,mails:2},{oldPaid,newPaid,mails:m.length},oldPaid&&newPaid&&m.length===2);
await reset(st);id=await mk(st);let attacker=await mk(st,'ocak');await report(st,id,attacker,NOW-9000);let a=await act(st,id,'arena.list');rec(name,'DEF-CTRL',ARENA_PTS.def,a.result.defGain,a.result.defGain===ARENA_PTS.def);a=await act(st,id,'arena.list');rec(name,'DEF-REPEAT',0,a.result.defGain,a.result.defGain===0);
await reset(st);id=await mk(st);for(let i=0;i<DEF_KEEP+1;i++){attacker=await mk(st,'ocak');await report(st,id,attacker,NOW-9000+i);}const retained=(await st.query('brep',{k1:'d:'+id,limit:200})).length;a=await act(st,id,'arena.list');rec(name,'DEF-RETENTION',{gained:(DEF_KEEP+1)*ARENA_PTS.def},{gained:a.result.defGain,retained,fixtureDefences:DEF_KEEP+1,distinctAttackers:DEF_KEEP+1},a.result.defGain===(DEF_KEEP+1)*ARENA_PTS.def);
await reset(st);id=await mk(st);attacker=await mk(st,'ocak');const at=NOW-9000;await report(st,id,attacker,at);a=await act(st,id,'arena.list');assert.equal(a.result.defGain,ARENA_PTS.def);attacker=await mk(st,'ocak');await report(st,id,attacker,at);a=await act(st,id,'arena.list');rec(name,'DEF-SAME-TIMESTAMP',ARENA_PTS.def,a.result.defGain,a.result.defGain===ARENA_PTS.def);
await reset(st);id=await mk(st);attacker=await mk(st,'ocak');await report(st,id,attacker,NOW-9000,{win:true});await report(st,id,attacker,NOW-8999,{draw:true});a=await act(st,id,'arena.list');rec(name,'DEF-NONWIN-CTRL',0,a.result.defGain,a.result.defGain===0);
}
await run(new MemoryStore(),'MemoryStore');const pg=await new PgStore(URL).init();try{await run(pg,'PostgreSQL');}finally{await pg.close();}console.log(JSON.stringify({summary:{total:rows.length,pass:rows.filter(r=>r.pass).length,fail:rows.filter(r=>!r.pass).length}}));
