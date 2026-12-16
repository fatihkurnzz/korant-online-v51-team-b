import assert from 'node:assert/strict';
import { match, opening, options } from '../../oyun-son/shared/muhur.js';
import { apply, newPlayer } from '../../oyun-son/shared/game.js';
import { rng } from '../../oyun-son/shared/rng.js';
import { Battle, replay } from '../../oyun-son/shared/battle.js';
import { setupOf } from '../../oyun-son/shared/modes.js';
import { CLASSES } from '../../oyun-son/shared/content.js';

let chains=0, four=0, five=0, wins=0, battles=0;
for(let seed=0;seed<25;seed++) {
  let a=opening(seed);
  assert.equal(match(a,6,7,seed,0),null);
  assert.equal(match(a,0,0,seed,0),null);
  for(let t=0;t<35;t++) {
    const moves=options(a);
    assert.ok(moves.length);
    const [i,j]=moves[(seed+t)%moves.length];
    const r=match(a,i,j,seed,t);
    assert.deepEqual(r, match(a,j,i,seed,t));
    assert.equal(r.grid.length,49);
    assert.ok(r.grid.every(x=>x>=0&&x<=4));
    if(r.frames.length>1) chains++;
    if(r.frames.some(f=>f.longest===4&&f.cells.length>=7)) four++;
    if(r.frames.some(f=>f.longest>=5)) five++;
    a=r.grid;
  }
}
assert.ok(four&&five&&chains);
for(const cls of Object.keys(CLASSES)) for(const faction of ['sancak','ocak']) for(const seed of [1,2,3]) {
  const env={now:1767000000000,rand:rng(seed),kor:true,localRunes:true};
  const p=newPlayer({name:'Runik',cls,faction},env.now);
  const act=(type,args)=>apply(p,{type,...args},env);
  assert.throws(()=>act('battle.start',{mode:'seal'}));
  p.lvl=30; p.seals=2; // isolated engine fixture
  const {battle:b}=act('battle.start',{mode:'seal'});
  assert.equal(p.seals,1);
  // Kuvvetli senaryo yalnızca sonuç/ödül yolunu kapsar, denge ölçümü değildir.
  if(seed===3) for(const u of b.party) {u.atk*=12;u.mag*=12;u.maxHp*=5;}
  const setup=setupOf(b), game=new Battle(setup);
  assert.equal(game.board.length,49);
  const invalid=new Battle(setup);
  invalid.advance();
  if(invalid.pending) assert.throws(()=>invalid.advance(['@rune',301]),/bad-swap/);
  game.advance();
  while(!game.over) {
    const c=game.autoChoice(), i=b.acts.length;
    const {nz}=act('battle.act',{id:b.id,i,c});
    game.advance(c,nz);
  }
  assert.deepEqual(replay(setup,b.acts,null,b.nz).summary,game.summary());
  const result=act('battle.finish',{id:b.id,actions:b.acts});
  assert.equal(result.win,game.over==='A');
  if(result.win) wins++;
  battles++;
  const after=JSON.stringify(p);
  assert.throws(()=>act('battle.finish',{id:b.id,actions:b.acts}));
  assert.equal(JSON.stringify(p),after);
  env.localRunes=false;
  const old=act('battle.start',{mode:'seal'}).battle;
  assert.equal(setupOf(old).runes,undefined);
  act('battle.abandon',{id:old.id});
}
assert.ok(wins>0&&wins<battles);
console.log({chains,four,five,wins,battles});
