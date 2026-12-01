// Grup modu (Sancak / Anıt) uzmanlık rol dengesi. Ölçüt ve kurulum TUR38/NEON_TESLIM/tests/grup_nonpriest_holdout_tur32.mjs
// runCell ile aynıdır (aynı sınıfın iki uzmanlığı, aynı eşya/puan, aynı müttefikler; taraflar yer değiştirerek iki savaş;
// rol skoru = P yolunun takımının kazanma payı, hedef %45–55). Fable: taban karşılaştırması çıkarıldı, hücre listesi
// parametreli, tüm sınıf çiftleri.
//   node --experimental-default-type=module test/pve/grup_rol.mjs <oyun-son> <çıktı.json>
//   ortam: N (çift), OFF, SPECS="banner:65:agu:nisanci:0.3:equal;anit:65:sur:yaran:0.8:equal" (yoksa varsayılan matris)
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] || 'oyun-son');
const outJson = process.argv[3] || '/tmp/grup_rol.json';
const N = Number(process.env.N || 100);
const OFF = Number(process.env.OFF || 7300000);
export const M = Object.assign({}, ...await Promise.all(
  ['bots','paths','content','game','modes','battle','rng','rules','hero','anit','items','grup'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))
));
let checks = 0;
const eq = (a, b) => { assert.deepEqual(a, b); checks++; };
const ok = v => { assert(v); checks++; };
const now = Date.parse('2026-11-27T10:00:00+03:00');

function mk(p, L, q, f, k) {
  for (let j = 0; j < 200; j++) {
    const x = M.botPlayer((k * 400 + j * 4 + M.CLASS_KEYS.indexOf(M.PATHS[p].cls)) >>> 0, L, q, f);
    if (x.heroes.h0.path !== p) continue;
    delete x.bot; x.tut.end = 'skip'; x.akce = 1000000; x.energy = 200; x.pots = { hp: 2, mp: 2 }; x.clan = 'fixture';
    x.daily.day = M.dayKey(now); x.weekly.week = M.weekKey(now);
    return x;
  }
  throw Error('path');
}

export function runCell(mode, L, path, other, q, pol, nPairs, off) {
  let rSum = 0, rSum2 = 0, sSum = 0, sSum2 = 0, draws = 0, capped = 0, turns = 0;
  for (let i = 0; i < nPairs; i++) {
    const n = off + i, seed = (1713000000 + L * 1000000 + n * 97 + Math.round(q * 10) * 13 + (pol === 'actual' ? 50000 : 0)) >>> 0;
    const f = i % 2 ? 'sancak' : 'ocak', g = f === 'ocak' ? 'sancak' : 'ocak';
    const x = mk(path, L, q, f, n), y = mk(other, L, q, g, n + 3000);
    y.items = structuredClone(x.items); y.nextItem = x.nextItem;
    y.heroes.h0.eq = structuredClone(x.heroes.h0.eq); y.heroes.h0.pts = structuredClone(x.heroes.h0.pts);
    const start = p => M.apply(p, { type: 'battle.start', mode }, { now, rand: M.rng(seed), dev: false }).battle;
    const bx = start(x), by = start(y);
    const X = structuredClone(bx.party), Y = [structuredClone(by.party[0]), ...X.slice(1).map(u => ({ ...u, faction: g }))];
    const play = (p, b, A, Bteam) => {
      b.party = A.map(u => ({ ...u, ...(pol === 'equal' ? { ai: true } : {}) }));
      const foe = Bteam.map(u => ({ ...u, ai: true }));
      b.waves = mode === 'banner' ? [0, 1, 2].map(() => structuredClone(foe)) : [foe];
      if (mode === 'anit') b.opts.bdw = { ...b.opts.bdw, mon: M.monUnit(L, [...b.party, ...foe]) };
      const setup = M.setupOf(b), r = M.autoPlay(setup);
      if (i % 50 === 0) { const rr = M.replay(setup, r.actions); eq(rr.ok, true); eq(rr.summary, r.summary); }
      ok(r.summary.turns <= b.turnCap); if (r.summary.turns >= b.turnCap) capped++; turns += r.summary.turns;
      M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, { now, rand: M.rng(seed + 1), dev: false });
      eq(p.battle, null);
      return r.summary.winner;
    };
    const wa = play(x, bx, X, Y), wb = play(y, by, Y, X);
    const rp = ((wa === 'A' ? 1 : wa === 'D' ? 0.5 : 0) + (wb === 'B' ? 1 : wb === 'D' ? 0.5 : 0)) / 2;
    const sp = ((wa === 'A' ? 1 : wa === 'D' ? 0.5 : 0) + (wb === 'A' ? 1 : wb === 'D' ? 0.5 : 0)) / 2;
    if (wa === 'D') draws++; if (wb === 'D') draws++;
    rSum += rp; rSum2 += rp * rp; sSum += sp; sSum2 += sp * sp;
  }
  const stat = (sum, sum2) => {
    const m = sum / nPairs, sd = Math.sqrt(Math.max(0, (sum2 - nPairs * m * m) / Math.max(1, nPairs - 1))), se = sd / Math.sqrt(nPairs);
    return [+(100 * m).toFixed(2), +(100 * Math.max(0, m - 1.959964 * se)).toFixed(2), +(100 * Math.min(1, m + 1.959964 * se)).toFixed(2)];
  };
  const [rolePct, roleLo, roleHi] = stat(rSum, rSum2), [sidePct, sideLo, sideHi] = stat(sSum, sSum2);
  return { mode, level: L, path, opponent: other, q, policy: pol, seed_offset: off, pairs: nPairs, battles: 2 * nPairs,
    role_pct: rolePct, role_ci_lo: roleLo, role_ci_hi: roleHi, side_pct: sidePct, side_ci_lo: sideLo, side_ci_hi: sideHi,
    role_point_pass: rolePct >= 45 && rolePct <= 55, side_point_pass: sidePct >= 45 && sidePct <= 55,
    draw_pct: +(100 * draws / (2 * nPairs)).toFixed(2), capped, avg_turns: +(turns / (2 * nPairs)).toFixed(1) };
}

export const PAIRS = [['sur', 'yaran'], ['agu', 'nisanci'], ['otaci', 'bozan'], ['alaz', 'boran']];
if (import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
const specs = process.env.SPECS ? process.env.SPECS.split(';').map(s => { const [m, L, p, o, q, pol] = s.split(':'); return [m, +L, p, o, +q, pol || 'equal']; })
  : [...[20, 35, 50, 65].flatMap(L => PAIRS.flatMap(([p, o]) => [0.3, 0.8].map(q => ['anit', L, p, o, q, 'equal']))),
     ...[40, 50, 65].flatMap(L => PAIRS.flatMap(([p, o]) => [0.3, 0.8].map(q => ['banner', L, p, o, q, 'equal'])))];
const rows = [];
for (let idx = 0; idx < specs.length; idx++) {
  const [mode, L, p, o, q, pol] = specs[idx];
  const row = runCell(mode, L, p, o, q, pol, N, OFF + idx * 1000);
  rows.push(row);
  console.error(`${mode} L${L} ${p}/${o} q${q} ${pol}: rol=${row.role_pct}% [${row.role_ci_lo}-${row.role_ci_hi}] taraf=${row.side_pct}% ${row.role_point_pass ? 'OK' : 'MISS'}${row.side_point_pass ? '' : ' TARAF-MISS'}`);
}
writeFileSync(outJson, JSON.stringify({ root, N, OFF, checks, rows }, null, 2));
console.log(JSON.stringify({ totalCells: rows.length, rolePass: rows.filter(r => r.role_point_pass).length, sidePass: rows.filter(r => r.side_point_pass).length, checks }));
}
