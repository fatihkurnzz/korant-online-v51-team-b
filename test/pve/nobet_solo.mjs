// Kaynak: TUR38/NEON_TESLIM/tests/nobet_solo_holdout_tur32.mjs (ölçüt ve dispatch değişmedi). Fable: çıktı yolu zorunlu argüman.
// node --experimental-default-type=module test/pve/nobet_solo.mjs <oyun-son> <seviyeler> <çıktı.json>   ortam: N, OFF
// Fable eki: QS ortam değişkeni (eşya kalitesi listesi, varsayılan 0.3,0.8).
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] || 'oyun-son');
const levelsArg = (process.argv[3] || '46,50,59,60,65').split(',').map(Number);
const outJson = process.argv[4] || '/tmp/nobet_solo.json';
const N = Number(process.env.N || 200);
const OFF = Number(process.env.OFF || 4200000);

const M = Object.assign({}, ...await Promise.all(
  ['bots','paths','content','game','modes','battle','rng','rules','hero','nobet','items','memstore','world'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))
));
// Fable eki (yalnız ayar için): NOBET_SCALE='{"alaz":{"all":[[46,1.1]],"guard":[[46,1.2]]}}' → bellekte NOBET_ROLE.solo ve
// NOBET_PHASE.solo düğümleri çarpılır (kaynak dosya değişmez). PAIRS="alaz:boran,sur:yaran" ölçülen çiftleri süzer.
if (process.env.NOBET_SCALE) {
  const lerp = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (x - a) / (b - a); } return pts.at(-1)[1]; };
  for (const [path, sc] of Object.entries(JSON.parse(process.env.NOBET_SCALE))) {
    if (sc.all) M.NOBET_ROLE.solo[path] = M.NOBET_ROLE.solo[path].map(([l, v]) => [l, v * lerp(sc.all, l)]);
    for (const ph of ['wave', 'guard', 'boss']) if (sc[ph]) { const t = M.NOBET_PHASE.solo[ph][path] || [[46, 1], [50, 1], [59, 1], [60, 1], [65, 1]]; M.NOBET_PHASE.solo[ph][path] = t.map(([l, v]) => [l, v * lerp(sc[ph], l)]); }
  }
}
let checks = 0;
const eq = (a, b) => { assert.deepEqual(a, b); checks++; };
const ok = v => { assert(v); checks++; };
const start = Date.parse('2026-12-03T12:20:00+03:00');

function mk(p, L, q, f, k) {
  for (let j = 0; j < 200; j++) {
    const x = M.botPlayer((k * 400 + j * 4 + M.CLASS_KEYS.indexOf(M.PATHS[p].cls)) >>> 0, L, q, f);
    if (x.heroes.h0.path !== p) continue;
    delete x.bot; x.tut.end = 'skip'; x.energy = 200; x.akce = 1000000; x.pots = { hp: 2, mp: 2 };
    return x;
  }
  throw Error('path');
}
function legal(p, L) {
  const h = p.heroes.h0;
  eq(M.statPointsFree(p, 'h0'), 0);
  ok(h.act.every(id => M.unlockedSkills(p, 'h0').includes(id)));
  for (const [slot, id] of Object.entries(h.eq)) {
    const it = p.items.find(x => x.id === id);
    ok(it && M.equipSlots(it, h.cls, L).includes(slot) && M.meetsRq(it, M.statTotals(p, 'h0')) && it.p >= M.minPlus(it.b) && it.p <= M.maxPlusOf(it));
  }
}

async function runOne(p, now, seed, phase, checkReplay) {
  const store = new M.MemoryStore(), { id } = await store.create('fixture', p);
  const act = (type, args = {}, at = now, s = seed) => M.dispatch(store, id, { type, ...args }, { now: at, rand: M.rng(s), dev: false, bots: false });
  const join = await act('nobet.join', {}, start - 60000);
  eq(join.state.akce, p.akce - M.NOBET.fee);
  const b = (await act('battle.start', { mode: 'nobet' })).result.battle;
  eq(!!b.opts.guard, phase === 'guard');
  const s = M.setupOf(b), r = M.autoPlay(s);
  if (checkReplay) { const rr = M.replay(s, r.actions); eq(rr.ok, true); eq(rr.summary, r.summary); }
  const prev = (await store.byId(id)).state;
  const result = await act('battle.finish', { id: b.id, actions: r.actions }, now, seed + 1), o = result.result;
  eq(result.state.battle, null);
  eq(result.state.akce - prev.akce, o.akce);
  eq(o.win, r.summary.winner === 'A');
  const doc = (await store.get('nobet', join.state.nobet.key)).doc;
  eq(doc.by[String(id)].wins, Number(o.win));
  if (checkReplay) {
    const snap = await store.byId(id);
    await assert.rejects(act('battle.finish', { id: b.id, actions: r.actions }, now, seed + 2));
    checks++; eq((await store.byId(id)).state, snap.state);
  }
  return { win: o.win, w: o.nobet.w, akce: o.akce, waves: b.waves };
}

const PAIRS = [['otaci','bozan'],['agu','nisanci'],['alaz','boran'],['sur','yaran']].filter(([a, b]) => !process.env.PAIRS || process.env.PAIRS.split(',').includes(a + ':' + b));
const cells = [];
for (const L of levelsArg) {
  for (const [path, other] of PAIRS) {
    for (const q of (process.env.QS || "0.3,0.8").split(",").map(Number)) {
      for (const phase of ['wave', 'guard', 'boss']) {
        const now = start + ({ wave: 1, guard: 6, boss: 12 }[phase]) * 60000;
        let wa = 0, wb = 0, sumD = 0, sumD2 = 0, aW = 0, bW = 0, aAk = 0, bAk = 0;
        for (let i = 0; i < N; i++) {
          const n = OFF + i;
          const seed = (1712000000 + L * 1000000 + n * 101 + Math.round(q * 10) * 17 + ({ wave: 1, guard: 2, boss: 3 }[phase]) * 10000) >>> 0;
          const f = i % 2 ? 'sancak' : 'ocak';
          const x = mk(path, L, q, f, n), y = mk(other, L, q, f, n + 3000);
          y.items = structuredClone(x.items); y.nextItem = x.nextItem;
          y.heroes.h0.eq = structuredClone(x.heroes.h0.eq); y.heroes.h0.pts = structuredClone(x.heroes.h0.pts);
          if (i < 2) { legal(x, L); legal(y, L); eq(x.items, y.items); eq(x.heroes.h0.eq, y.heroes.h0.eq); }
          const a = await runOne(x, now, seed, phase, i % 50 === 0);
          const b = await runOne(y, now, seed, phase, i % 50 === 0);
          eq(a.waves, b.waves);
          const da = Number(a.win), db = Number(b.win), d = da - db;
          wa += da; wb += db; sumD += d; sumD2 += d * d;
          aW += a.w; bW += b.w; aAk += a.akce; bAk += b.akce;
        }
        const pa = +(100 * wa / N).toFixed(2), pb = +(100 * wb / N).toFixed(2);
        const mean = sumD / N, sd = Math.sqrt(Math.max(0, (sumD2 - N * mean * mean) / Math.max(1, N - 1)));
        const se = sd / Math.sqrt(N);
        const diff = +(100 * mean).toFixed(2);
        const ciLo = +(100 * (mean - 1.959964 * se)).toFixed(2);
        const ciHi = +(100 * (mean + 1.959964 * se)).toFixed(2);
        cells.push({ L, path, other, q, phase, pairs: N, a: pa, b: pb, diff, ci_low: ciLo, ci_high: ciHi, within_10: Math.abs(diff) <= 10, a_w: +(aW/N).toFixed(3), b_w: +(bW/N).toFixed(3), a_akce: +(aAk/N).toFixed(2), b_akce: +(bAk/N).toFixed(2) });
      }
    }
  }
}
writeFileSync(outJson, JSON.stringify({ root, levels: levelsArg, N, OFF, checks, cells }, null, 2));
const gt10 = cells.filter(c => !c.within_10).length;
const sat0 = cells.filter(c => c.a === 0 && c.b === 0).length;
const sat100 = cells.filter(c => c.a === 100 && c.b === 100).length;
console.log(JSON.stringify({ levels: levelsArg, totalCells: cells.length, within10: cells.length - gt10, gt10, sat0, sat100, checks }));
