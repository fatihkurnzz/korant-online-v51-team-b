// B2-01 (Opus) kök neden ayrıştırma aracı — yalnız ölçüm; oyun kaynağını değiştirmez.
// test/denge/r28_actual.mjs kurulum yolunun (eşit bütçe planı + gerçek item.equip/stat.add/loadout.set + gerçek battle.start
// 'arena' dispatch + autoPlay) taraf başına ayrı profil/stat/kit seçebilen kopyasıdır.
// Kullanım (cwd = test/denge, fixtures evidence/ altında):
//   LEVEL=57 N=40 OFF=313000000 A=nisanci:offense B=otaci:alt [GEAR=rare7] [EV=1] node ayristir.mjs ../../oyun-son
// Taraf tanımı: yol:plan[:stats[:kit]]  plan ∈ default|alt|offense (eşya planı),
//   stats ∈ default|vital|offense (yoksa planın profiline göre), kit ∈ default|control|damage (yoksa planın profiline göre).
// SUBRND=1: nadir/eşsiz yan stat zarı dondurulmuş 0c24d83 şemasıyla (kabul_altyapi fixtureItems = affixSeed(L, k, yuva)).
// DY=yol:delta[:s|r],...: MEYDAN_UZMAN y katsayısına (Sv LEVEL) yalnız bu ölçümde delta ekler (uçurum taraması).
// Çıktı: JSON { rows:[{st,n,swap,fs,w,turns,first,dmg:{a,b},heal:{a,b},sk:{a:{},b:{}},cc:{a,b} (tutan sersemletme/dondurma),ccTry:{a,b}}], ozet }
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
import { loadPlans, fixtureItems } from '../../../../test/denge/kabul_altyapi.mjs';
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
    const act = open.sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id)).slice(0, 5).map(x => x.id); apply(p, { type: 'loadout.set', act, pas: h.pas ?? null, ppas: h.ppas ?? null }, { now: 0 });
  }
  eq(statPointsFree(p, 'h0'), 0); return p;
}
const now = Date.parse('2026-11-27T13:15:00+03:00');
function real(p0, foe, seed) { const p = structuredClone(p0); p.createdAt = now - 10 * 86400000; p.daily.day = dayKey(now); p.weekly.week = weekKey(now); p.daily.arena = 0; p.arena.opp = [{ id: 'bot:123:30:100', name: 'F', rating: 1000, faction: foe.faction, units: [heroUnit(foe, 'h0')] }]; const b = apply(p, { type: 'battle.start', mode: 'arena', opp: 0 }, { now, rand: rng(seed), dev: false }).battle; eq(b.turnCap, 45); const s = setupOf(b); return { s, r: autoPlay(s) }; }
const A = side(process.env.A), B = side(process.env.B), EV = process.env.EV === '1', rows = [];
if (process.env.PROBE === '3') { for (const st of strata) { const p = build(A, st, off + L * 100000, 'sancak'), q = build(B, st, off + L * 100000 + 1, 'ocak'), { s } = real(p, q, 1); const bt = new Battle(s); for (const u of bt.units) console.log(st.id, u.specPath, JSON.stringify({ gx: +(u.gx ?? NaN).toFixed(3), maxHp: u.maxHp, atk: u.atk, mag: u.mag })); } process.exit(0); }
if (process.env.PROBE === '2') { const H = await load('hero'), I = await load('items'); for (const st of strata) for (const S of [A, B]) { const p = build(S, st, off + L * 100000, 'sancak'), it = H.gearItems ? H.gearItems(p, 'h0') : null; console.log(st.id, S.path + ':' + S.plan, JSON.stringify({ g: H.gearStats(p, 'h0'), pas: H.passiveMods(p, 'h0'), set: it ? I.setMods(it) : null, wr: p.items.find(x => x.id === p.heroes.h0.eq.wr) })); } process.exit(0); }
if (process.env.PROBE === '1') { for (const st of strata) for (const S of [A, B]) { const u = heroUnit(build(S, st, off + L * 100000, 'sancak'), 'h0'); console.log(st.id, S.path + ':' + S.plan, JSON.stringify({ atk: u.atk, mag: u.mag, def: u.def, hp: u.maxHp, mp: u.maxMp, crit: +(+u.crit).toFixed(3), cd: u.critDmg, pen: u.pen, wt: u.wt, wty: u.wty, wfx: u.wfx, res: u.res, mods: u.mods, sk: u.skills })); } process.exit(0); }
for (const st of strata) for (let n = 0; n < N; n++) for (const swap of [false, true]) for (const fs of [false, true]) {
  const ka = off + L * 100000 + 2 * n, kb = ka + 1, p = build(A, st, ka, fs ? 'ocak' : 'sancak'), q = build(B, st, kb, fs ? 'sancak' : 'ocak');
  const x = swap ? q : p, y = swap ? p : q, seed = (0x7654321 + (off + L * 100000 + n) * 9173) >>> 0, { s, r } = real(x, y, seed), z = r.summary;
  const aSide = swap ? 'B' : 'A', row = { st: st.id, n, swap, fs, w: z.winner === 'D' ? 'D' : (z.winner === 'A') !== swap ? 'a' : 'b', turns: z.turns, first: new Battle(s).nextActor().side === aSide ? 'a' : 'b' };
  if (EV) { const dmg = { a: 0, b: 0 }, heal = { a: 0, b: 0 }, sk = { a: {}, b: {} }, cc = { a: 0, b: 0 }, ccTry = { a: 0, b: 0 }; const bb = new Battle(s); const id2 = id => (bb.units.find(u => u.id === id)?.side === aSide ? 'a' : 'b');
    replay(s, r.actions, (bt, evs) => { for (const e of evs) { if (e.t === 'skill') { const me = id2(e.u); sk[me][e.skill] = (sk[me][e.skill] || 0) + 1; for (const f of e.fx || []) { if (f.k === 'dmg') dmg[me] += f.amt - (f.abs || 0); if (f.k === 'heal') heal[id2(f.u)] += f.amt; if ((f.k === 'st' || f.k === 'resist') && (f.s === 'stun' || f.s === 'freeze') && id2(f.u) !== me) { ccTry[me]++; if (f.k === 'st') cc[me]++; } } } if (e.t === 'turn') for (const t of e.ticks || []) if (t.s !== 'regen') dmg[id2(e.u) === 'a' ? 'b' : 'a'] += t.amt; } });
    Object.assign(row, { dmg, heal, sk, cc, ccTry }); }
  rows.push(row);
}
const sc = rs => rs.length ? Math.round(1000 * rs.reduce((t, r) => t + (r.w === 'a' ? 1 : r.w === 'D' ? 0.5 : 0), 0) / rs.length) / 10 : null;
const ozet = { L, A: process.env.A, B: process.env.B, n: rows.length, skor: sc(rows), beraberlik: Math.round(1000 * rows.filter(r => r.w === 'D').length / rows.length) / 10,
  ilkA: sc(rows.filter(r => r.first === 'a')), ilkB: sc(rows.filter(r => r.first === 'b')), ilkPay: Math.round(1000 * rows.filter(r => r.first === 'a').length / rows.length) / 10,
  halk: { a_sancak: sc(rows.filter(r => !r.fs)), a_ocak: sc(rows.filter(r => r.fs)) }, katman: Object.fromEntries(strata.map(s => [s.id, sc(rows.filter(r => r.st === s.id))])), tur: Math.round(10 * rows.reduce((t, r) => t + r.turns, 0) / rows.length) / 10 };
console.log(JSON.stringify(process.env.ROWS === '1' ? { ozet, rows } : { ozet }));
