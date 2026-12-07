// Teşhis: rare5 vs rare7 kahraman birimi statları (savaş birimi, baskın kurulumu üzerinden)
import { yukle, oyuncu, PATHS8, HAFTASONU } from '/home/user/korant-online-v51-team-b/test/pve/ortak.mjs';
const root = process.argv[2];
const M = await yukle(root);
const keys = ['maxHp','atk','mag','def','res','spd','crit','eva','acc'];
for (const L of [30,50,65]) for (const path of PATHS8) {
  const row = { L, path };
  for (const gear of ['standard4','rare5','rare7']) {
    const p = oyuncu(M, path, L, gear, 0, 'sancak');
    const b = M.apply(p, { type: 'battle.start', mode: 'baskin' }, { now: HAFTASONU, rand: M.rng(1), dev: false }).battle;
    const s = M.setupOf(b); const h = s.party[0];
    row[gear] = Object.fromEntries(keys.filter(k=>h[k]!==undefined).map(k=>[k,h[k]]));
    if (gear==='rare7') { const boss = s.waves[0][0]; row.boss = Object.fromEntries(keys.filter(k=>boss[k]!==undefined).map(k=>[k,boss[k]])); }

  }
  console.log(JSON.stringify(row));
}
