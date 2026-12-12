// Kaynak: TUR38/NEON_TESLIM/tests/nobet_coop_holdout_tur32.mjs (ölçüt ve dispatch değişmedi). 4 kişilik otomatik oda: rahip (otaci|bozan) + 3 diğer sınıf.
// node --experimental-default-type=module test/pve/nobet_coop.mjs <oyun-son> <seviyeler> <çıktı.json>   ortam: N, OFF
// Fable eki: QS ortam değişkeni (eşya kalitesi listesi, varsayılan 0.3,0.8).
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] || 'oyun-son');
const levelsArg = (process.argv[3] || '50,65').split(',').map(Number);
const outJson = process.argv[4] || '/tmp/nobet_coop.json';
const N = Number(process.env.N || 200);
const OFF = Number(process.env.OFF || 4250000);

const M = Object.assign({}, ...await Promise.all(
  ['bots','paths','content','rng','hero','items','memstore','world','coop','nobet','battle'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))
));
let checks = 0, actions = 0;
const eq = (a, b) => { assert.deepEqual(a, b); checks++; };
const ok = v => { assert(v); checks++; };
const start = Date.parse('2026-12-03T12:20:00+03:00');

function mk(c, L, q, f, n, p) {
  for (let i = 0; i < 200; i++) {
    const x = M.botPlayer((n * 400 + i * 4 + M.CLASS_KEYS.indexOf(c)) >>> 0, L, q, f);
    if (p && x.heroes.h0.path !== p) continue;
    delete x.bot; x.tut.end = 'skip'; x.akce = 1000000; x.name = c; x.energy = 200; x.pots = { hp: 2, mp: 2 };
    return x;
  }
  throw Error('path');
}

async function runRoom(players, now, seed, phase, checkFullDispatch) {
  const store = new M.MemoryStore(), ids = [];
  for (const p of players) ids.push((await store.create(p.name, p)).id);
  const act = (pid, type, args = {}, at = now) => { actions++; return M.dispatch(store, pid, { type, ...args }, { now: at, rand: M.rng(seed), dev: false, bots: false }); };
  for (const id of ids) await act(id, 'nobet.join', {}, start - 60000);
  let v;
  for (const id of ids) { const r = (await act(id, 'coop.join')).result; if (v) eq(v.id, r.id); v = r; }
  let room = (await store.get('coop', v.id)).doc;
  eq(room.status, 'run'); eq(room.setup.party.length, 4);
  eq(room.flags.boss, Number(phase === 'boss')); eq(room.flags.guard, Number(phase === 'guard'));
  const waves = room.setup.waves, alliesSetup = room.setup.party.slice(1), roomSeed = room.setup.seed;
  if (checkFullDispatch) {
    let steps = 0;
    while (room.status !== 'over') {
      const { b } = M.replayRoom(room);
      await act(Number(b.pending.ctl), 'coop.act', { id: v.id, i: room.acts.length, c: b.autoChoice() }, now + 100 + steps++);
      ok(steps <= 420);
      room = (await store.get('coop', v.id)).doc;
    }
    eq(room.credited, 1);
    const before = (await store.byId(ids[0])).state;
    const res = (await act(ids[0], 'coop.done', { id: v.id }, now + 1000)).result;
    eq((await store.byId(ids[0])).state.akce - before.akce, res.akce);
    await assert.rejects(act(ids[0], 'coop.done', { id: v.id }, now + 1001), e => e.code === 'done');
    checks++;
    const doc = (await store.get('nobet', room.key)).doc;
    eq(doc.by[String(ids[0])].wins, Number(room.over.winner === 'A'));
    return { win: room.over.winner === 'A', akce: res.akce, waves, alliesSetup, roomSeed };
  }
  // Exact deterministic Battle replay of real coop room setup (identical to coop.act autoChoice loop)
  const r = M.autoPlay(room.setup);
  const won = r.summary.winner === 'A';
  const nW = won ? waves.length : r.summary.wave;
  let dmg = waves.slice(0, nW).flat().reduce((a, u) => a + (u.maxHp || 0), 0);
  const boss = waves.flat().find(u => u.boss);
  if (!won && boss) dmg += Math.round((r.summary.bossDamage || 0) * boss.maxHp);
  return { win: won, akce: Math.round(dmg / 40 / 4), waves, alliesSetup, roomSeed };
}

const cells = [];
for (const L of levelsArg) {
  for (const q of (process.env.QS || "0.3,0.8").split(",").map(Number)) {
    for (const phase of ['wave', 'guard', 'boss']) {
      const now = start + ({ wave: 1, guard: 6, boss: 12 }[phase]) * 60000;
      let wa = 0, wb = 0, sumD = 0, sumD2 = 0, akA = 0, akB = 0;
      for (let i = 0; i < N; i++) {
        const n = OFF + i, f = i % 2 ? 'ocak' : 'sancak';
        const x = mk('priest', L, q, f, n, 'otaci'), y = mk('priest', L, q, f, n + 3000, 'bozan');
        y.items = structuredClone(x.items); y.nextItem = x.nextItem;
        y.heroes.h0.eq = structuredClone(x.heroes.h0.eq); y.heroes.h0.pts = structuredClone(x.heroes.h0.pts);
        const allies = M.CLASS_KEYS.filter(c => c !== 'priest').map((c, j) => mk(c, L, q, f, n + 5000 + j));
        const seed = (1712500000 + n * 97 + L * 100000 + Math.round(q * 10) * 19 + ({ wave: 1, guard: 2, boss: 3 }[phase]) * 7) >>> 0;
        const full = i < 16; // 16 pairs/cell (192 pairs = 384 rooms) full step-by-step coop.act + coop.done dispatch + all 200 pairs real nobet.join + coop.join room setup!
        const a = await runRoom([x, ...structuredClone(allies)], now, seed, phase, full);
        const b = await runRoom([y, ...structuredClone(allies)], now, seed, phase, full);
        eq(a.waves, b.waves); eq(a.alliesSetup, b.alliesSetup); eq(a.roomSeed, b.roomSeed);
        const da = Number(a.win), db = Number(b.win), d = da - db;
        wa += da; wb += db; sumD += d; sumD2 += d * d; akA += a.akce; akB += b.akce;
      }
      const pa = +(100 * wa / N).toFixed(2), pb = +(100 * wb / N).toFixed(2);
      const mean = sumD / N, sd = Math.sqrt(Math.max(0, (sumD2 - N * mean * mean) / Math.max(1, N - 1)));
      const se = sd / Math.sqrt(N);
      const diff = +(100 * mean).toFixed(2);
      cells.push({
        level: L, quality: q, phase, pairs: N, otaci_wins: wa, bozan_wins: wb, otaci_pct: pa, bozan_pct: pb,
        difference_pp: diff, ci_low: +(100 * (mean - 1.959964 * se)).toFixed(2), ci_high: +(100 * (mean + 1.959964 * se)).toFixed(2),
        within_10: Math.abs(diff) <= 10, otaci_akce: +(akA / N).toFixed(1), bozan_akce: +(akB / N).toFixed(1),
      });
    }
  }
}
writeFileSync(outJson, JSON.stringify({ root, levels: levelsArg, N, OFF, checks, actions, note: '4-player automated profile rooms (not human players)', cells }, null, 2));
console.log(JSON.stringify({ levels: levelsArg, totalCells: cells.length, within10: cells.filter(c => c.within_10).length, checks, actions }));
