#!/usr/bin/env node
// Adım 2c (Mevcut SHA 838032c7 R28/R29 açık parite, seçim-ölçüm ayrımı, r=1 SP_REFORGE stresi ve gerçek hesap bonus asimetrisi).
// Açık geliştirici tohumları yalnızca [300M, 840M] içindedir:
//   Seçim tohumu : 310000000..310999999 (R29 turnuva seçicisi)
//   Ölçüm tohumu : 320000000..320999999 (ayrık R28/R29 ölçümü)
//   r=1 stres    : 330000000..330999999 (eşit bütçede +7 -> r=1 SP_REFORGE/yaygın su verme)
//   Hesap bonusu : 340000000..340999999 (Ahır Sancak vs Kragmir, Şan Divanı, Başarım)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas');
fs.mkdirSync(OUT_DIR, { recursive: true });

const load = n => import(pathToFileURL(path.join(OYUN, 'shared', `${n}.js`)));
const { botPlayer, soloPvpSkill } = await load('bots');
const { PATHS, pathOf } = await load('paths');
const { CLASS_KEYS, ARENA, dayKey, weekKey } = await load('content');
const { heroUnit, statTotals, statPointsFree, unlockedSkills, fixLoadout } = await load('hero');
const {
  itemBase, subsOf, subCount, equipSlots, minPlus, maxPlusOf, upOdds, upFee,
  UP_STONES, STONES, stoneGrade, refPrice, rqOf, meetsRq, gradeOf, REFORGE,
} = await load('items');
const { apply } = await load('game');
const { autoPlay, ENGINE_V, Battle } = await load('battle');
const { setupOf } = await load('modes');
const { rng } = await load('rng');
const { SKILLS } = await load('skills');
const { COMPANIONS, statsAt } = await load('ahir');
const { loadPlans, fixtureItems } = await import(pathToFileURL(path.join(ROOT, 'test/denge/kabul_altyapi.mjs')));
const { selectMinRegretFromHalfPoints, buildStratumHalfPoints, REV04_ROLES, REV04_PROFILES } = await import(pathToFileURL(path.join(ROOT, 'tools/denge/r29_secici.mjs')));

const LEVELS = [12, 30, 36, 50, 64, 65];
const STRATA = [{ id: 'standard4', g: 0, plus: 4 }, { id: 'rare7', g: 1, plus: 7 }];
const NOW = Date.parse('2026-11-27T13:15:00+03:00');
const ROLES = REV04_ROLES;
const PROFILES = REV04_PROFILES;

// Maliyet & Plan yükleyici (r28_actual ile özdeş)
const cc = new Map();
function cost(b, g, p) {
  const key = [b, g, p].join(':');
  if (cc.has(key)) return cc.get(key);
  const base = { b, g, p: minPlus(b) }, grade = stoneGrade(base);
  let a = 0, s = 0, ea = 0, es = 0;
  for (let i = base.p; i < p; i++) {
    const it = { ...base, p: i }, o = upOdds(it);
    ea = (upFee(it) + o.drop * ea) / o.ok;
    es = (UP_STONES[i] + o.drop * es) / o.ok;
    a += ea; s += es;
  }
  const acq = refPrice(base), craft = s * STONES[grade].akce;
  const res = { a: a + acq + craft, anvil: a, acq, craft, s, dust: s * STONES[grade].dust };
  cc.set(key, res);
  return res;
}
function sumCost(cs) {
  const z = { a: 0, s: 0, anvil: 0, acq: 0, craft: 0, dust: 0 };
  for (const c of cs) for (const k in z) z[k] += c[k];
  return z;
}
const ok = (v, m) => assert(v, m);
const eq = (a, b) => assert.deepEqual(a, b);
const prevCwd = process.cwd();
process.chdir(path.join(ROOT, 'test/denge'));
const { planMap } = loadPlans(LEVELS, STRATA, ROLES, { cost, sum: sumCost, stoneGrade, minPlus, ok, eq });
process.chdir(prevCwd);

function botSpec(pathKey, L, k, fac) {
  const cls = CLASS_KEYS.indexOf(PATHS[pathKey].cls);
  for (let j = 0; j < 100; j++) {
    const p = botPlayer((100000 + k * 400 + 4 * j + cls) >>> 0, L, 1, fac, 'pvpSolo');
    if (p.heroes.h0.path === pathKey) { delete p.bot; p.tut.end = 'skip'; return p; }
  }
  throw new Error('no path ' + pathKey);
}

const buildCache = new Map();
function buildFighter(pathKey, L, stratumId, k, fac, profile = 'default', reforgeItems = false) {
  const ck = `${profile}:${pathKey}:${L}:${stratumId}:${k}:${fac}:${reforgeItems ? 1 : 0}`;
  if (buildCache.has(ck)) return structuredClone(buildCache.get(ck));
  const statsMode = profile === 'alt' ? 'vital' : profile === 'offense' ? 'offense' : 'default';
  const kitMode = profile === 'alt' ? 'control' : profile === 'offense' ? 'damage' : 'default';
  const p = botSpec(pathKey, L, k, fac), h = p.heroes.h0;
  const plan = planMap.get(`${profile}:${L}:${stratumId}:${pathKey}`);
  h.eq = {}; p.items = [];
  const rawArr = fixtureItems(p, plan.items, L, k, subCount);
  const arr = rawArr.map(({ slot, it }) => {
    if (!reforgeItems || it.p < REFORGE.minPlus) return { slot, it };
    // Eşit bütçe/seviye stres testi: +7 olan parçalara r=1 su verip tekrar eski artısına (veya +5/+7) taşıma senaryosu
    return { slot, it: { ...it, r: 1 } };
  });
  p.items = arr.map(x => x.it);
  const req = {};
  for (const { it } of arr) for (const [key, v] of Object.entries(rqOf(it) || {})) req[key] = Math.max(req[key] || 0, v);
  for (const { slot, it } of arr.filter(x => !rqOf(x.it))) apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  if (statsMode === 'vital' || statsMode === 'offense') h.pts = Object.fromEntries(Object.keys(h.pts).map(key => [key, 0]));
  const T = statTotals(p, 'h0');
  if (statsMode === 'vital' || statsMode === 'offense') {
    for (const [key, v] of Object.entries(req)) { const need = Math.max(0, v - (T[key] || 0)); if (need) apply(p, { type: 'stat.add', stat: key, n: need }, { now: 0 }); }
    const primary = ({ warrior: 'str', rogue: 'dex', priest: 'int', mage: 'mp' })[h.cls];
    const rem = statPointsFree(p, 'h0'), vit = Math.round(rem * (statsMode === 'vital' ? 0.7 : 0.1));
    if (vit) apply(p, { type: 'stat.add', stat: 'vit', n: vit }, { now: 0 });
    if (rem - vit) apply(p, { type: 'stat.add', stat: primary, n: rem - vit }, { now: 0 });
    Object.assign(T, statTotals(p, 'h0'));
  }
  for (const [key, v] of Object.entries(req)) {
    let need = Math.max(0, v - (T[key] || 0));
    for (const donor of Object.keys(h.pts)) {
      if (donor === key) continue;
      const move = Math.min(need, h.pts[donor] || 0, Math.max(0, (T[donor] || 0) - (req[donor] || 0)));
      if (move) { h.pts[donor] -= move; h.pts[key] = (h.pts[key] || 0) + move; T[donor] -= move; T[key] = (T[key] || 0) + move; need -= move; }
    }
    assert(need === 0, `reqs failed ${pathKey} L${L}`);
  }
  for (const { slot, it } of arr.filter(x => rqOf(x.it))) apply(p, { type: 'item.equip', slot, id: it.id }, { now: 0 });
  if (kitMode === 'control' || kitMode === 'damage') {
    const open = unlockedSkills(p, 'h0').map(id => SKILLS[id]).filter(soloPvpSkill);
    const scFn = s => s.fx.reduce((v, f) => v + (f.k === 'dmg' ? (f.m || 0) * (f.hits || 1) : f.k === 'det' ? 1.1 : f.k === 'heal' ? (kitMode === 'control' ? 1.6 : 0.55) : f.k === 'st' ? (kitMode === 'control' ? 0.9 : 0.25) : (f.k === 'strip' || f.k === 'cleanse' || f.k === 'shield') ? (kitMode === 'control' ? 1.2 : 0.15) : 0), 0) / (1 + 0.12 * (s.cd || 0));
    const act = open.sort((a, b) => scFn(b) - scFn(a) || a.id.localeCompare(b.id)).slice(0, 5).map(x => x.id);
    apply(p, { type: 'loadout.set', act, pas: h.pas ?? null, ppas: h.ppas ?? null }, { now: 0 });
  }
  buildCache.set(ck, p);
  return structuredClone(p);
}

function fightArena(p0, foe, seed) {
  const p = structuredClone(p0);
  p.createdAt = NOW - 10 * 86400000;
  p.daily.day = dayKey(NOW); p.weekly.week = weekKey(NOW); p.daily.arena = 0;
  p.arena.opp = [{ id: 'bot:999:65:100', name: 'FixtureFoe', rating: 1000, faction: foe.faction, units: [heroUnit(foe, 'h0')] }];
  const b = apply(p, { type: 'battle.start', mode: 'arena', opp: 0 }, { now: NOW, rand: rng(seed), dev: false }).battle;
  const s = setupOf(b);
  const r = autoPlay(s);
  const first = new Battle(s).nextActor().side;
  return { winner: r.summary.winner, turns: r.summary.turns, first, duelMult: r.summary };
}

// --- A. Ayrık R29 Seçim (310M) ve Ölçüm (320M) Çalıştırması (838032c7 üzerinde) ---
const t0 = Date.now();
const selOff = 310000000, measOff = 320000000;
const NT_DEV = 2, N_MEAS = 4; // 6 seviye x 4032 secim + 6 seviye x 896 olcum = 29,568 gerçek Arena savaşı
const B = [];
for (const r of ROLES) for (const pr of PROFILES) B.push([r, pr]);

const usedSelSeeds = new Set();
const usedMeasSeeds = new Set();
const devParity = {};

for (const L of LEVELS) {
  const matches = [];
  for (const st of STRATA) {
    for (let i = 0; i < B.length; i++) {
      for (let j = i + 1; j < B.length; j++) {
        if (B[i][0] === B[j][0]) continue;
        for (let n = 0; n < NT_DEV; n++) {
          const ka = selOff + L * 1000 + n * 2;
          const kb = ka + 1;
          for (const swap of [false, true]) {
            for (const fs of [false, true]) {
              const pA = buildFighter(B[i][0], L, st.id, ka, fs ? 'ocak' : 'sancak', B[i][1]);
              const pB = buildFighter(B[j][0], L, st.id, kb, fs ? 'sancak' : 'ocak', B[j][1]);
              const seed = (selOff + L * 10000 + matches.length) >>> 0;
              usedSelSeeds.add(seed);
              const ar = fightArena(swap ? pB : pA, swap ? pA : pB, seed);
              const w = ar.winner === 'D' ? 'D' : (ar.winner === 'A') !== swap ? 'i' : 'j';
              matches.push({ i, j, stratum: st.id, n, swap, fs, winner: w, turns: ar.turns });
            }
          }
        }
      }
    }
  }
  const { H } = buildStratumHalfPoints(B, matches);
  const denomPerPair = 2 * 4 * NT_DEV;
  const selStd = selectMinRegretFromHalfPoints(H.standard4, denomPerPair, ROLES, PROFILES);
  const selRare = selectMinRegretFromHalfPoints(H.rare7, denomPerPair, ROLES, PROFILES);

  // Şimdi AYRIK ölçüm tohumlarıyla (320M) seçilen stratejileri ölç
  const specTot = Object.fromEntries(ROLES.map(r => [r, [0, 0, 0]])); // W, D, N
  let firstW = 0, firstN = 0, draws = 0, total = 0;
  for (const st of STRATA) {
    const sel = st.id === 'standard4' ? selStd.selected : selRare.selected;
    for (let i = 0; i < ROLES.length; i++) {
      for (let j = i + 1; j < ROLES.length; j++) {
        const ra = ROLES[i], rb = ROLES[j];
        for (let n = 0; n < N_MEAS; n++) {
          const ka = measOff + L * 1000 + n * 2;
          const kb = ka + 1;
          for (const swap of [false, true]) {
            for (const fs of [false, true]) {
              const pA = buildFighter(ra, L, st.id, ka, fs ? 'ocak' : 'sancak', sel[ra]);
              const pB = buildFighter(rb, L, st.id, kb, fs ? 'sancak' : 'ocak', sel[rb]);
              const seed = (measOff + L * 10000 + total) >>> 0;
              usedMeasSeeds.add(seed);
              const ar = fightArena(swap ? pB : pA, swap ? pA : pB, seed);
              const aWin = ar.winner === 'D' ? 0.5 : (ar.winner === 'A') !== swap ? 1 : 0;
              specTot[ra][2]++; specTot[rb][2]++;
              if (ar.winner === 'D') { specTot[ra][1]++; specTot[rb][1]++; draws++; }
              else if (aWin === 1) specTot[ra][0]++; else specTot[rb][0]++;
              firstN++;
              if (ar.winner !== 'D' && ((ar.first === 'A' && ar.winner === 'A') || (ar.first === 'B' && ar.winner === 'B'))) firstW++;
              else if (ar.winner === 'D') firstW += 0.5;
              total++;
            }
          }
        }
      }
    }
  }
  const scores = Object.fromEntries(Object.entries(specTot).map(([r, [w, d, n]]) => [r, +(100 * (w + 0.5 * d) / n).toFixed(2)]));
  devParity[L] = {
    selBattles: matches.length,
    measBattles: total,
    selectedStd: selStd.selected,
    selectedRare: selRare.selected,
    maxRegretPctStd: +(100 * selStd.maxRegretInt / selStd.denom).toFixed(3),
    maxRegretPctRare: +(100 * selRare.maxRegretInt / selRare.denom).toFixed(3),
    measFirstMovePct: +(100 * firstW / firstN).toFixed(3),
    measDrawPct: +(100 * draws / total).toFixed(3),
    measRoleScores: scores,
  };
}

// --- B. r=1 SP_REFORGE Stresi: rare7 (r=0) vs rare7+su (r=1, +7) Sv30, Sv50, Sv65 ---
const r1Stress = {};
for (const L of [30, 50, 65]) {
  const roleTot = Object.fromEntries(ROLES.map(r => [r, [0, 0]]));
  let battles = 0;
  for (let i = 0; i < ROLES.length; i++) {
    for (let j = i + 1; j < ROLES.length; j++) {
      for (let n = 0; n < 4; n++) {
        for (const swap of [false, true]) {
          const pA = buildFighter(ROLES[i], L, 'rare7', 330000000 + L * 100 + n * 2, 'sancak', 'default', true);
          const pB = buildFighter(ROLES[j], L, 'rare7', 330000000 + L * 100 + n * 2 + 1, 'ocak', 'default', true);
          const ar = fightArena(swap ? pB : pA, swap ? pA : pB, (330100000 + L * 1000 + battles) >>> 0);
          battles++;
          roleTot[ROLES[i]][1]++; roleTot[ROLES[j]][1]++;
          if (ar.winner === 'D') { roleTot[ROLES[i]][0] += 0.5; roleTot[ROLES[j]][0] += 0.5; }
          else if ((ar.winner === 'A') !== swap) roleTot[ROLES[i]][0] += 1;
          else roleTot[ROLES[j]][0] += 1;
        }
      }
    }
  }
  r1Stress[`L${L}`] = {
    battles,
    scores_r1: Object.fromEntries(Object.entries(roleTot).map(([r, [pts, n]]) => [r, +(100 * pts / n).toFixed(2)])),
  };
}

// --- C. Gerçek Hesap Bonusları (Ahır, Şan Divanı, Başarım) PvP Arena Kayması (Sv65) ---
function applyAccountBonuses(p0, { faction, petId = null, petLv = 10, hallLvl = 0, ach = false }) {
  const p = structuredClone(p0);
  p.faction = faction;
  if (petId) {
    p.pets = { [petId]: { lv: petLv, xp: 0 } };
    p.pet = petId;
  }
  if (hallLvl > 0) p.hall = { hp: hallLvl, atk: hallLvl, def: hallLvl };
  if (ach) p.ach = { battle: 5, level: 5, quest: 5, pvp: 5 };
  return p;
}

const companionAsymmetry = {};
for (const rolePair of [['sur', 'sur'], ['yaran', 'yaran'], ['agu', 'agu'], ['alaz', 'alaz'], ['boran', 'boran'], ['otaci', 'otaci']]) {
  const [rA, rB] = rolePair;
  let wins = 0, draws = 0, n = 0;
  for (let i = 0; i < 16; i++) {
    const baseA = applyAccountBonuses(buildFighter(rA, 65, 'rare7', 340000000 + i * 2, 'sancak', 'default'), { faction: 'sancak', petId: 'elentha_aslan', petLv: 10 });
    const baseB = applyAccountBonuses(buildFighter(rB, 65, 'rare7', 340000000 + i * 2 + 1, 'ocak', 'default'), { faction: 'ocak', petId: 'kragmir_ejder', petLv: 10 });
    for (const swap of [false, true]) {
      const ar = fightArena(swap ? baseB : baseA, swap ? baseA : baseB, (340100000 + n) >>> 0);
      n++;
      if (ar.winner === 'D') draws++;
      else if ((ar.winner === 'A') !== swap) wins++;
    }
  }
  companionAsymmetry[`${rA}_sancak_aslan_vs_${rB}_ocak_ejder`] = {
    n, winsSancak: wins, draws, winsOcak: n - wins - draws,
    sancakWinRate: +((wins + 0.5 * draws) / n).toFixed(4),
  };
}

// Ayrıca botPlayer (pet yok, hall yok) vs tam bonuslu gerçek Sv65 oyuncu (pet Lv10 + hall Lv10)
const realVsBotGap = {};
for (const role of ['yaran', 'agu', 'otaci', 'boran']) {
  let wins = 0, draws = 0, n = 0;
  for (let i = 0; i < 16; i++) {
    const bot = buildFighter(role, 65, 'rare7', 340500000 + i * 2, 'ocak', 'default');
    const fullHero = applyAccountBonuses(buildFighter(role, 65, 'rare7', 340500000 + i * 2 + 1, 'sancak', 'default'), { faction: 'sancak', petId: 'elentha_aslan', petLv: 10, hallLvl: 10 });
    for (const swap of [false, true]) {
      const ar = fightArena(swap ? bot : fullHero, swap ? fullHero : bot, (340600000 + n) >>> 0);
      n++;
      if (ar.winner === 'D') draws++;
      else if ((ar.winner === 'A') !== swap) wins++;
    }
  }
  realVsBotGap[role] = { n, heroWithPetAndHallWinRate: +((wins + 0.5 * draws) / n).toFixed(4), draws };
}

const seedOverlap = [...usedSelSeeds].filter(x => usedMeasSeeds.has(x)).length;
const out = {
  meta: {
    engineV: ENGINE_V,
    elapsedMs: Date.now() - t0,
    levelsTested: LEVELS,
    selectionSeedBase: selOff,
    measurementSeedBase: measOff,
    selectionVsMeasurementSeedOverlap: seedOverlap,
    note: 'Acik gelistirici parite/stres olcumu ([300M, 840M]); tam P8 kabul yerine gecmez.',
  },
  devParity,
  r1Stress,
  companionAsymmetry,
  realVsBotGap,
};

const outPath = path.join(OUT_DIR, '02c_r28_r29_parite_ve_stres.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  outPath,
  elapsedMs: out.meta.elapsedMs,
  seedOverlap,
  devParitySummary: Object.fromEntries(Object.entries(devParity).map(([L, v]) => [L, { firstMove: v.measFirstMovePct, draws: v.measDrawPct, scores: v.measRoleScores }])),
  r1Stress,
  companionAsymmetry,
  realVsBotGap,
}, null, 2));
