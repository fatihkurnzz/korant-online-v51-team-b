// olay_muhasebe.mjs — K2 adim 2-4: tek eslesmede olay muhasebesi (Fable). ayristir.mjs'in (Opus) kurulum/savas yolu AYNEN korunur;
// yalniz olay dokumu genisletilir. Olcum tanimini, tabloyu ve motoru DEGISTIRMEZ. Kullanim (cwd test/denge):
//   LEVEL=44 N=200 OFF=700000000 A=otaci:alt B=bozan:alt GEAR=standard4 SUBRND=1 node ../../tools/denge/olay_muhasebe.mjs ../../oyun-son
// R29 olcum savaslarini yeniden uretmek icin OFF = R29 OFF + 50.000.000.
// KITFIX=1 (YALNIZ TESHIS, resmi olcum degil): 'control'/'damage' kit puanlayicisinda sifa agirligi buyuklugune (vurus stati cinsinden, en cok 1) orantilanir.
// Cikti ozet.muh: taraf basina savas ortalamalari (vurus, kalkanin emdigi, periyodik, sifa, kalkan, can artisi, arindirma, sokme,
// kontrol deneme/tutma, etkisiz eylem) + yetenek kullanim paylari + 45 hamle sinirina dayanan savas payi.
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
import { loadPlans, fixtureItems } from '../../test/denge/kabul_altyapi.mjs';
const root = resolve(process.argv[2]), load = n => import(pathToFileURL(resolve(root, 'shared', n + '.js')));
const { botPlayer, soloPvpSkill } = await load('bots'), { PATHS } = await load('paths'), { CLASS_KEYS } = await load('content');
const { heroUnit, statTotals, statPointsFree, unlockedSkills } = await load('hero');
const { subCount, minPlus, upOdds, upFee, UP_STONES, STONES, stoneGrade, refPrice, rqOf } = await load('items');
const { apply } = await load('game'), { autoPlay, replay, Battle } = await load('battle'), { SKILLS } = await load('skills');
const { setupOf } = await load('modes'), { dayKey, weekKey } = await load('content'), { rng } = await load('rng');
if (process.env.DY) { const M = await load('meydan-denge'), row = M.MEYDAN_UZMAN.S[Number(process.env.LEVEL)]; for (const kv of process.env.DY.split(',')) { const [pth, d, tier] = kv.split(':'), i = M.DENGE_PATHS.indexOf(pth); for (const r of tier === 'r' ? [1] : tier === 's' ? [0] : [0, 1]) row[r][i] += Number(d); } }
if (process.env.FREN === '0') { const { setMeydanKurulum } = await load('meydan-denge'); setMeydanKurulum({}); }
const ok = (v, m) => assert(v, m), eq = (a, b) => assert.deepEqual(a, b);
const paths = Object.keys(PATHS), L = Number(process.env.LEVEL), N = Number(process.env.N || 20), off = Number(process.env.OFF || 313000000);
const strata = [{ id: 'standard4', g: 0, plus: 4 }, { id: 'rare7', g: 1, plus: 7 }].filter(s => !process.env.GEAR || s.id === process.env.GEAR);
const cc = new Map(); function cost(b, g, p) { const key = [b, g, p].join(':'); if (cc.has(key)) return cc.get(key); const base = { b, g, p: minPlus(b) }, grade = stoneGrade(base); let a = 0, s = 0, ea = 0, es = 0; for (let i = base.p; i < p; i++) { const it = { ...base, p: i }, o = upOdds(it); ea = (upFee(it) + o.drop * ea) / o.ok; es = (UP_STONES[i] + o.drop * es) / o.ok; a += ea; s += es; } const c = { a: a + refPrice(base) + s * STONES[grade].akce, s, dust: s * STONES[grade].dust }; cc.set(key, c); return c; }
function sum(cs) { const z = { a: 0, s: 0, dust: 0 }; for (const c of cs) for (const k in z) z[k] += c[k]; return z; }
const { planMap } = loadPlans([L], [{ id: 'standard4', g: 0, plus: 4 }, { id: 'rare7', g: 1, plus: 7 }], paths, { cost, sum, stoneGrade, minPlus, ok, eq });
function bot(path, k, fac) { const cls = CLASS_KEYS.indexOf(PATHS[path].cls); for (let j = 0; j < 100; j++) { const p = botPlayer((100000 + k * 400 + 4 * j + cls) >>> 0, L, 1, fac, 'pvpSolo'); if (p.heroes.h0.path === path) { delete p.bot; p.tut.end = 'skip'; return p; } } throw Error('no path'); }
const side = s => { const [path, plan = 'default', stats, kit] = s.split(':'); return { path, plan, stats: stats || (plan === 'alt' ? 'vital' : plan === 'offense' ? 'offense' : 'default'), kit: kit || (plan === 'alt' ? 'control' : plan === 'offense' ? 'damage' : 'default') }; };
function build(S, st, k, fac) {
  const p = bot(S.path, k, fac), h = p.heroes.h0, plan = planMap.get([S.plan, L, st.id, S.path].join(':'));
  h.eq = {}; const arr = plan.items.map(x => ({ slot: x.slot, it: { id: p.nextItem++, b: x.b, g: x.g, p: x.p,  } })); if (process.env.SUBRND === '1') arr.splice(0, arr.length, ...fixtureItems({ nextItem: arr[0]?.it.id ?? 1 }, plan.items, L, k, subCount)); p.items = arr.map(x => x.it);
  const req = {}; for (const { it } of arr) for (const [key, v] of Object.entries(rqOf(it) || {})) req[key] = Math.max(req[key] || 0, v);
  for (const { slot, it } of arr.filter(x => !rqOf(x.it))) apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  if (S.stats !== 'default') h.pts = Object.fromEntries(Object.keys(h.pts).map(k => [k, 0]));
  const T = statTotals(p, 'h0');
  if (S.stats !== 'default') {
    for (const [key, v] of Object.entries(req)) { const need = Math.max(0, v - (T[key] || 0)); if (need) apply(p, { type: 'stat.add', stat: key, n: need }, { now: 0 }); }
    const primary = ({ warrior: 'str', rogue: 'dex', priest: 'int', mage: 'mp' })[h.cls], remaining = statPointsFree(p, 'h0'), vit = Math.round(remaining * (S.stats === 'vital' ? 0.7 : 0.1));
    if (vit) apply(p, { type: 'stat.add', stat: 'vit', n: vit }, { now: 0 }); if (remaining - vit) apply(p, { type: 'stat.add', stat: primary, n: remaining - vit }, { now: 0 }); Object.assign(T, statTotals(p, 'h0'));
  }
  for (const [key, v] of Object.entries(req)) { let need = Math.max(0, v - (T[key] || 0)); for (const donor of Object.keys(h.pts)) { if (donor === key) continue; const move = Math.min(need, h.pts[donor] || 0, Math.max(0, (T[donor] || 0) - (req[donor] || 0))); if (move) { h.pts[donor] -= move; h.pts[key] = (h.pts[key] || 0) + move; T[donor] -= move; T[key] = (T[key] || 0) + move; need -= move; } } ok(need === 0, 'req'); }
  for (const { slot, it } of arr.filter(x => rqOf(x.it))) apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  if (S.kit !== 'default') {
    const ctl = S.kit === 'control', open = unlockedSkills(p, 'h0').map(id => SKILLS[id]).filter(soloPvpSkill);
    const score = s => s.fx.reduce((v, f) => v + (f.k === 'dmg' ? (f.m || 0) * (f.hits || 1) : f.k === 'det' ? 1.1 : f.k === 'heal' ? (ctl ? 1.6 : 0.55) : f.k === 'st' ? (ctl ? 0.9 : 0.25) : f.k === 'strip' || f.k === 'cleanse' || f.k === 'shield' ? (ctl ? 1.2 : 0.15) : 0), 0) / (1 + .12 * (s.cd || 0));
    // KITFIX=1 (yalniz teshis): sifa agirligi, sifanin kahramanin vurus stati cinsinden buyuklugune orantilanir (en cok 1).
    const U0 = heroUnit(p, 'h0'), vs = Math.max(1, U0.atk || 0, U0.mag || 0), big = f => Math.min(1, ((f.flat || 0) + (f.m || 0) * (U0.mag || 0) + (f.pct || 0) * U0.maxHp) / vs);
    const score2 = s => s.fx.reduce((v, f) => v + (f.k === 'dmg' ? (f.m || 0) * (f.hits || 1) : f.k === 'det' ? 1.1 : f.k === 'heal' ? (ctl ? 1.6 : 0.55) * big(f) : f.k === 'st' ? (ctl ? 0.9 : 0.25) : f.k === 'strip' || f.k === 'cleanse' || f.k === 'shield' ? (ctl ? 1.2 : 0.15) : 0), 0) / (1 + .12 * (s.cd || 0));
    const sc0 = process.env.KITFIX === '1' ? score2 : score; const act = open.sort((a, b) => sc0(b) - sc0(a) || a.id.localeCompare(b.id)).slice(0, 5).map(x => x.id); apply(p, { type: 'loadout.set', act, pas: h.pas ?? null, ppas: h.ppas ?? null }, { now: 0 });
  }
  eq(statPointsFree(p, 'h0'), 0); return p;
}
const now = Date.parse('2026-11-27T13:15:00+03:00');
function real(p0, foe, seed) { const p = structuredClone(p0); p.createdAt = now - 10 * 86400000; p.daily.day = dayKey(now); p.weekly.week = weekKey(now); p.daily.arena = 0; p.arena.opp = [{ id: 'bot:123:30:100', name: 'F', rating: 1000, faction: foe.faction, units: [heroUnit(foe, 'h0')] }]; const b = apply(p, { type: 'battle.start', mode: 'arena', opp: 0 }, { now, rand: rng(seed), dev: false }).battle; eq(b.turnCap, 45); const s = setupOf(b); return { s, r: autoPlay(s) }; }
const A = side(process.env.A), B = side(process.env.B), EV = process.env.EV === '1', rows = [];
if (process.env.PROBE === '4') { // kit sayimi: 8 uzmanlik x 3 profil; solo PvP'de islevsiz (hiz/kiskirtma) ve cok kucuk sifa yuvalari
  const inert = f => f.k === 'st' && ['spdUp', 'spdDown', 'taunt', 'provoked'].includes(f.s), out = [];
  for (const st of strata) for (const pth of paths) for (const plan of ['default', 'alt', 'offense']) { const S = side(pth + ':' + plan), u = heroUnit(build(S, st, off + L * 100000, 'sancak'), 'h0'), ids = u.skills.map(x => x.id || x).filter(id => !/_basic$/.test(id));
    const olu = ids.filter(id => SKILLS[id].fx.every(inert)), kucuk = ids.filter(id => SKILLS[id].fx.every(f => f.k === 'heal') && SKILLS[id].fx.reduce((a, f) => a + (f.flat || 0) + (f.m || 0) * u.mag + (f.pct || 0) * u.maxHp, 0) < 0.1 * u.maxHp);
    out.push({ L, st: st.id, path: pth, plan, hp: u.maxHp, mag: u.mag, kit: ids, islevsiz: olu, kucukSifa: kucuk }); }
  console.log(JSON.stringify(out)); process.exit(0); }
if (process.env.PROBE === '3') { for (const st of strata) { const p = build(A, st, off + L * 100000, 'sancak'), q = build(B, st, off + L * 100000 + 1, 'ocak'), { s } = real(p, q, 1); const bt = new Battle(s); for (const u of bt.units) console.log(st.id, u.specPath, JSON.stringify({ gx: +(u.gx ?? NaN).toFixed(3), maxHp: u.maxHp, atk: u.atk, mag: u.mag })); } process.exit(0); }
if (process.env.PROBE === '2') { const H = await load('hero'), I = await load('items'); for (const st of strata) for (const S of [A, B]) { const p = build(S, st, off + L * 100000, 'sancak'), it = H.gearItems ? H.gearItems(p, 'h0') : null; console.log(st.id, S.path + ':' + S.plan, JSON.stringify({ g: H.gearStats(p, 'h0'), pas: H.passiveMods(p, 'h0'), set: it ? I.setMods(it) : null, wr: p.items.find(x => x.id === p.heroes.h0.eq.wr) })); } process.exit(0); }
if (process.env.PROBE === '1') { for (const st of strata) for (const S of [A, B]) { const u = heroUnit(build(S, st, off + L * 100000, 'sancak'), 'h0'); console.log(st.id, S.path + ':' + S.plan, JSON.stringify({ atk: u.atk, mag: u.mag, def: u.def, hp: u.maxHp, mp: u.maxMp, crit: +(+u.crit).toFixed(3), cd: u.critDmg, pen: u.pen, wt: u.wt, wty: u.wty, wfx: u.wfx, res: u.res, mods: u.mods, sk: u.skills })); } process.exit(0); }
for (const st of strata) for (let n = 0; n < N; n++) for (const swap of [false, true]) for (const fs of [false, true]) {
  const ka = off + L * 100000 + 2 * n, kb = ka + 1, p = build(A, st, ka, fs ? 'ocak' : 'sancak'), q = build(B, st, kb, fs ? 'sancak' : 'ocak');
  const x = swap ? q : p, y = swap ? p : q, seed = (0x7654321 + (off + L * 100000 + n) * 9173) >>> 0, { s, r } = real(x, y, seed), z = r.summary;
  const aSide = swap ? 'B' : 'A', row = { st: st.id, n, swap, fs, w: z.winner === 'D' ? 'D' : (z.winner === 'A') !== swap ? 'a' : 'b', turns: z.turns, first: new Battle(s).nextActor().side === aSide ? 'a' : 'b' };
  { const M = () => ({ vur: 0, emilen: 0, tik: 0, sifa: 0, kalkan: 0, canArt: 0, arindir: 0, sok: 0, mpYak: 0, ccDene: 0, ccTut: 0, zayiflat: 0, direnc: 0, eylem: 0, etkisiz: 0, temel: 0 }), m = { a: M(), b: M() }, sk = { a: {}, b: {} }; const bb = new Battle(s); const id2 = id => (bb.units.find(u => u.id === id)?.side === aSide ? 'a' : 'b');
    replay(s, r.actions, (bt, evs) => { for (const e of evs) { if (e.t === 'skill') { const me = id2(e.u), x = m[me]; sk[me][e.skill] = (sk[me][e.skill] || 0) + 1; x.eylem++; if (/_basic$/.test(e.skill)) x.temel++; let etki = 0;
      for (const f of e.fx || []) { const hedef = id2(f.u);
        if (f.k === 'dmg' || f.k === 'det') { x.vur += f.amt - (f.abs || 0); m[hedef].emilen += (f.abs || 0); if (f.amt > 0) etki++; }
        else if (f.k === 'heal') { m[hedef].sifa += f.amt; if (f.amt > 0) etki++; }
        else if (f.k === 'st' && f.s === 'shield') { x.kalkan += f.v || 0; etki++; }
        else if (f.k === 'st' && f.s === 'hpUp') { x.canArt++; etki++; }
        else if (f.k === 'st' || f.k === 'resist') { if (hedef !== me) { if (f.s === 'stun' || f.s === 'freeze') { x.ccDene++; if (f.k === 'st') x.ccTut++; } else if (f.k === 'st') x.zayiflat++; if (f.k === 'resist') x.direnc++; } if (f.k === 'st') etki++; }
        else if (f.k === 'cleanse') { x.arindir++; etki++; } else if (f.k === 'strip') { x.sok += (f.s || []).length; if ((f.s || []).length) etki++; } else if (f.k === 'mpBurn') { x.mpYak += f.n || 0; if (f.n) etki++; } else etki++; }
      if (!etki) x.etkisiz++; }
      if (e.t === 'turn') for (const t of e.ticks || []) { if (t.s === 'regen') m[id2(e.u)].sifa += t.amt; else m[id2(e.u) === 'a' ? 'b' : 'a'].tik += t.amt; } } });
    let ls = null, son = null; const iz = []; replay(s, r.actions, (bt, evs) => { for (const e of evs) { if (process.env.IZ === '1') { if (e.t === 'skill') iz.push(id2(e.u) + ':' + e.skill + ' ' + (e.fx || []).map(f => f.k + (f.amt !== undefined ? '=' + f.amt + (f.crit ? '!' : '') + (f.hp !== undefined ? '>hp' + f.hp : '') : f.s ? '=' + f.s : '')).join(',')); else if (e.t === 'lastStand') iz.push('SONKARSILIK ' + id2(e.u) + ' ok=' + e.overkill); else if (e.t === 'turn' && (e.ticks || []).length) iz.push('tik ' + id2(e.u) + ' ' + e.ticks.map(t => t.s + '=' + t.amt).join(',')); else if (e.t === 'end') iz.push('SON'); } if (e.t === 'lastStand') ls = { kim: id2(e.u), ok: e.overkill }; if (e.t === 'end') { const ua = bt.units.find(u => u.side === aSide), ub = bt.units.find(u => u.side !== aSide); son = { hpA: ua.hp, hpB: ub.hp, actsA: ua.acts || 0, actsB: ub.acts || 0, okA: ub.lsOverkill || 0, okB: ua.lsOverkill || 0 }; } } });
    Object.assign(row, { m, sk, hpFrac: z.hpFrac, ls, son, ...(process.env.IZ === '1' ? { iz } : {}) }); }
  rows.push(row);
}
const sc = rs => rs.length ? Math.round(1000 * rs.reduce((t, r) => t + (r.w === 'a' ? 1 : r.w === 'D' ? 0.5 : 0), 0) / rs.length) / 10 : null;
const ozet = { L, A: process.env.A, B: process.env.B, n: rows.length, skor: sc(rows), beraberlik: Math.round(1000 * rows.filter(r => r.w === 'D').length / rows.length) / 10,
  ilkA: sc(rows.filter(r => r.first === 'a')), ilkB: sc(rows.filter(r => r.first === 'b')), ilkPay: Math.round(1000 * rows.filter(r => r.first === 'a').length / rows.length) / 10,
  halk: { a_sancak: sc(rows.filter(r => !r.fs)), a_ocak: sc(rows.filter(r => r.fs)) }, katman: Object.fromEntries(strata.map(s => [s.id, sc(rows.filter(r => r.st === s.id))])), tur: Math.round(10 * rows.reduce((t, r) => t + r.turns, 0) / rows.length) / 10 };
const ort = (side, k) => Math.round(10 * rows.reduce((t, r) => t + r.m[side][k], 0) / rows.length) / 10, skp = side => { const t = {}; let n = 0; for (const r of rows) for (const [k, v] of Object.entries(r.sk[side])) { t[k] = (t[k] || 0) + v; n += v; } return Object.fromEntries(Object.entries(t).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(1000 * v / n) / 10])); };
ozet.muh = Object.fromEntries(['a', 'b'].map(sd => [sd, { ...Object.fromEntries(Object.keys(rows[0].m.a).map(k => [k, ort(sd, k)])), yetenekPay: skp(sd) }]));
ozet.sinir45 = Math.round(1000 * rows.filter(r => r.turns >= 45).length / rows.length) / 10; ozet.turDagilim = [10, 20, 30, 40, 45].map(t => rows.filter(r => r.turns <= t).length);
ozet.kit = Object.fromEntries([['a', A], ['b', B]].map(([k, S]) => [k, heroUnit(build(S, strata[0], off + L * 100000, 'sancak'), 'h0').skills.map(x => x.id || x)]));
console.log(JSON.stringify(process.env.ROWS === '1' ? { ozet, rows } : { ozet }));
