// Sancak Sur/Yaran teşhis: aynı kurulum (grup_rol runCell), kahraman başı hasar/alınan/emilen/şifa ve birim istatistikleri
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2]); const N = +(process.env.N || 40), OFF = +(process.env.OFF || 7700000);
const M = Object.assign({}, ...await Promise.all(['bots','paths','content','game','modes','battle','rng','rules','hero','anit','items','grup','report'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))));
const now = Date.parse('2026-11-27T10:00:00+03:00');
function mk(p, L, q, f, k) { for (let j = 0; j < 200; j++) { const x = M.botPlayer((k * 400 + j * 4 + M.CLASS_KEYS.indexOf(M.PATHS[p].cls)) >>> 0, L, q, f); if (x.heroes.h0.path !== p) continue; delete x.bot; x.tut.end = 'skip'; x.akce = 1e6; x.energy = 200; x.pots = { hp: 2, mp: 2 }; x.clan = 'fixture'; x.daily.day = M.dayKey(now); x.weekly.week = M.weekKey(now); return x; } }
const [mode, L, path, other] = (process.env.CELL || 'banner:50:sur:yaran').split(':'); const Lv = +L;
for (const q of [0.3, 0.8]) {
  const acc = { P: {}, O: {} }; let role = 0;
  const add = (o, k, v) => o[k] = (o[k] || 0) + v;
  for (let i = 0; i < N; i++) {
    const n = OFF + i, seed = (1713000000 + Lv * 1000000 + n * 97 + Math.round(q * 10) * 13) >>> 0;
    const f = i % 2 ? 'sancak' : 'ocak', g = f === 'ocak' ? 'sancak' : 'ocak';
    const x = mk(path, Lv, q, f, n), y = mk(other, Lv, q, g, n + 3000);
    y.items = structuredClone(x.items); y.nextItem = x.nextItem; y.heroes.h0.eq = structuredClone(x.heroes.h0.eq); y.heroes.h0.pts = structuredClone(x.heroes.h0.pts);
    const start = p => M.apply(p, { type: 'battle.start', mode }, { now, rand: M.rng(seed), dev: false }).battle;
    const bx = start(x), by = start(y);
    let X = structuredClone(bx.party);
    if (process.env.ALLYQ) { const aq = process.env.ALLYQ === 'same' ? q : +process.env.ALLYQ; X = [X[0], ...M.CLASS_KEYS.filter(c => c !== M.PATHS[path].cls).map((c, j) => { const bp = M.botPlayer((n * 977 + j * 4 + M.CLASS_KEYS.indexOf(c)) >>> 0, Lv, aq, f); const u = M.heroUnit(bp, 'h0'); return { ...M.grupUnit(u, mode, bp.heroes.h0.path), ai: true, name: u.name + ' (m)', faction: f }; })]; }
    const Y = [structuredClone(by.party[0]), ...X.slice(1).map(u => ({ ...u, faction: g }))];
    if (i === 0) for (const [nm, u] of [['P', X[0]], ['O', Y[0]]]) console.log(q, nm, u.name, 'hp', u.maxHp, 'atk', u.atk, 'mag', u.mag, 'def', u.def, 'pen', u.pen, 'wt', u.wt, 'res', JSON.stringify(u.res), 'mods', JSON.stringify(u.mods), 'skills', u.skills.join(','));
    const play = (b, A, Bt, mine) => {
      b.party = A.map(u => ({ ...u, ai: true })); const foe = Bt.map(u => ({ ...u, ai: true }));
      b.waves = [0, 1, 2].map(() => structuredClone(foe));
      const s = M.setupOf(b), r = M.autoPlay(s), rec = M.recorder(); M.replay(s, r.actions, rec.feed); const rep = rec.done();
      // P kahramanı A tarafında ilk birim, O kahramanı B tarafında her dalgada ilk birim
      const rows = rep.u || rep.units || [];
      return { w: r.summary.winner, rows, A0: A[0].name, B0: Bt[0].name };
    };
    const ra = play(bx, X, Y), rb = play(by, Y, X);
    role += ((ra.w === 'A') + (rb.w === 'B')) / 2;
    for (const rr of [ra, rb]) for (const row of rr.rows) { const who = row.n === X[0].name ? 'P' : row.n === Y[0].name ? 'O' : null; if (!who) continue; for (const k of ['d', 't', 'h', 'a', 'k', 'x']) add(acc[who], k, row[k] || 0); add(acc[who], 'n', 1); }
  }
  for (const w of ['P', 'O']) { const a = acc[w]; console.log(`q${q} ${w} n=${a.n} d=${(a.d / N).toFixed(0)} taken=${(a.t / N).toFixed(0)} abs=${(a.a / N).toFixed(0)} heal=${(a.h / N).toFixed(0)} kills=${(a.k / N).toFixed(2)} deaths=${(a.x / N).toFixed(2)}`); }
  console.log(`q${q} rol=${(100 * role / N).toFixed(1)}`);
}
