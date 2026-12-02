// Tek bir PvP dispatch'in (battle.start + autoPlay + replay + battle.finish) CPU maliyeti. Kullanim: node --experimental-default-type=module pvp_tek_olcum.mjs <oyun-son> [tekrar]
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),R=+process.argv[3]||200,load=n=>import(pathToFileURL(resolve(root,'shared',n+'.js')));
const {botPlayer}=await load('bots'),{heroUnit}=await load('hero'),{apply}=await load('game'),{autoPlay,replay}=await load('battle'),{rng}=await load('rng'),{setupOf}=await load('modes'),{dayKey,weekKey}=await load('content');
const now=Date.parse('2026-11-27T13:15:00+03:00'),env=s=>({now,rand:rng(s),dev:false});
const cpu=()=>{const u=process.cpuUsage();return (u.user+u.system)/1000};
const out={};
for(const L of [12,30,50,65]){const T={start:[],auto:[],replay:[],finish:[],turns:[]};
 for(let k=0;k<R;k++){const p=botPlayer((100000+k*7)>>>0,L,1,'sancak','pvpSolo'),f=botPlayer((200000+k*11)>>>0,L,1,'ocak','pvpSolo');delete p.bot;p.tut.end='skip';p.createdAt=now-10*86400000;p.daily.day=dayKey(now);p.weekly.week=weekKey(now);p.daily.arena=0;
  p.arena.opp=[{id:'bot:1:30:100',name:'F',rating:1000,faction:f.faction,units:[heroUnit(f,'h0')]}];
  let t=cpu();const b=apply(p,{type:'battle.start',mode:'arena',opp:0},env(k+1)).battle;T.start.push(cpu()-t);
  const s=setupOf(b);t=cpu();const r=autoPlay(s);T.auto.push(cpu()-t);T.turns.push(r.summary.turns);
  t=cpu();replay(s,r.actions);T.replay.push(cpu()-t);
  t=cpu();apply(p,{type:'battle.finish',id:b.id,actions:r.actions},env(k+2));T.finish.push(cpu()-t);}
 const st=a=>{a=[...a].sort((x,y)=>x-y);return {ort:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2),p50:+a[a.length>>1].toFixed(2),p95:+a[Math.floor(a.length*.95)].toFixed(2),maks:+a.at(-1).toFixed(2)}};
 out['L'+L]={n:R,start_ms:st(T.start),autoPlay_ms:st(T.auto),replay_ms:st(T.replay),finish_ms:st(T.finish),tur:st(T.turns)};}
console.log(JSON.stringify(out,null,1));
