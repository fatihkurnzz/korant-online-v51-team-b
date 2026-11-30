// Teşhis: bir modun savaşlarında taraf başına hamle türü, verilen hasar, şifa, kalkan; tur sınırı. (pve2 kök neden incelemesi)
//   node test/pve/teshis.mjs <oyun-son> <mod> <yol,..> <Sv> <eşya> [N]
import { yukle, oyuncu, T0, HAFTASONU } from './ortak.mjs';
const [root, mode, pathsArg, Ls, gear, Nn] = process.argv.slice(2);
const M = await yukle(root), N = +(Nn || 8), OFF = +(process.env.OFF || 7100000);
const now = mode === 'akin' || mode === 'rift' || mode === 'baskin' ? HAFTASONU : T0;
for (const path of pathsArg.split(',')) {
  const agg = { A: {}, B: {} }; let capped = 0, wins = 0, turns = 0; const capFoes = {};
  for (let k = 0; k < N; k++) {
    const p = oyuncu(M, path, +Ls, gear, k + OFF % 1000, k % 2 ? 'ocak' : 'sancak'); p.clan = 'fixture';
    const seed = (OFF + k * 7919 + path.length * 31) >>> 0;
    const b = M.apply(p, { type: 'battle.start', mode }, { now, rand: M.rng(seed), dev: false }).battle;
    const s = M.setupOf(b), r = M.autoPlay(s);
    const side = {};
    const rr = M.replay(s, r.actions, (bt, evs) => { for (const u of bt.units) side[u.id] = u; for (const e of evs) {
      if (e.t === 'skill') { const u = side[e.u]; if (!u) continue; const S = M.SKILLS[e.skill]; const kind = S.fx.some(f => f.k === 'heal') && S.target !== 'enemy' ? 'heal' : S.fx.some(f => f.k === 'dmg' || f.k === 'det') ? 'hit' : 'buff';
        const a = agg[u.side] || (agg[u.side] = {}); a[kind] = (a[kind] || 0) + 1;
        for (const f of e.fx) { if (f.k === 'dmg' || f.k === 'det') a.dmg = (a.dmg || 0) + f.amt; if (f.k === 'heal') a.healAmt = (a.healAmt || 0) + f.amt; if (f.k === 'st' && f.s === 'shield') a.shield = (a.shield || 0) + (f.v || 0); } }
      if (e.t === 'turn') for (const t of e.ticks) { const u = side[e.u]; const a = agg[u.side]; if (t.s === 'regen') a.regen = (a.regen || 0) + t.amt; else a.dotTaken = (a.dotTaken || 0) + t.amt; }
    } });
    turns += r.summary.turns; wins += r.summary.winner === 'A';
    if (r.summary.turns >= s.turnCap) { capped++; const w = s.waves[r.summary.wave]; const key = w.map(u => u.cls ? (u.cls + ':' + (u.specPath || '')) : u.mob).join('+'); capFoes[key] = (capFoes[key] || 0) + 1; }
  }
  const f = a => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, Math.round(v / N)]));
  console.log(path, Ls, gear, 'win', wins + '/' + N, 'tur', (turns / N).toFixed(0), 'cap', capped, JSON.stringify(capFoes), '\n  A', JSON.stringify(f(agg.A)), '\n  B', JSON.stringify(f(agg.B)));
}
