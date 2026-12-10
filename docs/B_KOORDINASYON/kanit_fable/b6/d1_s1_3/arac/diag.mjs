// taban teşhisi (aday yok): Sv65 boss tur sayısı, kahraman can seyri
import { yukle, oyuncu, PATHS8, HAFTASONU } from '/home/user/korant-online-v51-team-b/test/pve/ortak.mjs';
const M = await yukle('oyun-son');
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ 566000001) >>> 0;
for (const L of [50, 65]) for (const gear of ['rare5', 'rare7']) for (const path of PATHS8) {
  let bt = 0, bt30 = 0, minr = 1, n = 0, maxhit = 0, dmg30 = 0, dmgA = 0, hp0 = 0, deaths = 0;
  for (let k = 0; k < 8; k++) {
    const seed = hash('baskin', L, gear, path, '', k);
    const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, k % 2 ? 'ocak' : 'sancak');
    const b = M.apply(p, { type: 'battle.start', mode: 'baskin' }, { now: HAFTASONU, rand: M.rng(seed >>> 0), dev: false }).battle;
    const s = M.setupOf(b), r = M.autoPlay(s);
    deaths += r.summary.deaths; hp0 = s.party[0].maxHp;
    M.replay(s, r.actions, (bb, events) => {
      for (const ev of events) {
        const u = bb.units.find(x => x.id === ev.u);
        if (ev.t === 'turn' && u && u.boss) { bt++; if (bb.turns > 30) bt30++; }
        if (ev.t === 'skill' && u && u.boss) for (const f of ev.fx || []) if (f.k === 'dmg') { const t = bb.units.find(x => x.id === f.u); if (t && t.side === 'A') { maxhit = Math.max(maxhit, f.amt / t.maxHp); dmgA += f.amt / t.maxHp; if (bb.turns > 30) dmg30 += f.amt / t.maxHp; } }
      }
      const h = bb.units.find(x => x.side === 'A'); if (h) minr = Math.min(minr, h.hp / h.maxHp);
    });
    n++;
  }
  console.log(L, gear, path, 'hp', hp0, 'bossTur', (bt / n).toFixed(1), 'tur>30', (bt30 / n).toFixed(1), 'minCan', minr.toFixed(2), 'maxVurus', maxhit.toFixed(3), 'topHasar/can', (dmgA / n).toFixed(2), '>30', (dmg30 / n).toFixed(2), 'olum', deaths);
}
