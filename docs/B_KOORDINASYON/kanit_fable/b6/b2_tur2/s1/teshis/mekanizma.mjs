import { yukle, oyuncu, HAFTASONU } from '/home/user/korant-online-v51-team-b/test/pve/ortak.mjs';
const M = await yukle(process.argv[2]);
const p = oyuncu(M, 'agu', 65, 'rare5', 1, 'sancak');
const b = M.apply(p, { type: 'battle.start', mode: 'baskin' }, { now: HAFTASONU, rand: M.rng(7), dev: false }).battle;
const s = M.setupOf(b), r = M.autoPlay(s);
let rot = 0, mh0 = s.party[0].maxHp, mhSon = null;
M.replay(s, r.actions, (bb, ev) => { for (const e of ev) for (const f of e.fx || []) if (f.k === 'st' && f.s === 'rot') rot++; mhSon = bb.units.find(u => u.side === 'A').maxHp; });
console.log(JSON.stringify({ S1M: process.env.S1M, bossSkills: s.waves[0][0].skills, rotUygulama: rot, azamiCanBas: mh0, azamiCanSon: mhSon }));
