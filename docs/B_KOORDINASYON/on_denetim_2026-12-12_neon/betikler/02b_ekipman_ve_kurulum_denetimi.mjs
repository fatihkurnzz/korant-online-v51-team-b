#!/usr/bin/env node
// Adım 2b: Ekipman, taban envanteri, varyantlar, nadirlik, SP_REFORGE (r=0 vs r=1), GRIP/OFF_ATK/BOW_ATK/KO_EXEMPT,
// ölü/etkisiz özellikler (Hız, rSpear, çakışan adlar, düşmeyen eşyalar) ve eşit bütçeli kurulum stres denetimi.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas');
fs.mkdirSync(OUT_DIR, { recursive: true });

const load = n => import(pathToFileURL(path.join(OYUN, 'shared', `${n}.js`)));
const ITEMS = await load('items');
const HERO = await load('hero');
const { newPlayer } = await load('state');
const { apply } = await load('game');
const { Battle, autoPlay, ENGINE_V, SPEED_OFF } = await load('battle');
const { SKILLS, BASIC } = await load('skills');
const { PATHS, specTrees, PATH } = await load('paths');
const { CLASSES, CLASS_KEYS, ARENA } = await load('content');
const { itemSources, wheelUniqueRate } = await load('drops');
const { soloPvpSkill } = await load('bots');

const NOW = Date.parse('2026-12-12T12:00:00+03:00');
const {
  allBases, itemBase, itemStats, mainStats, subsOf, minPlus, maxPlusOf, equipPlusCap,
  gradeOf, equipSlots, meetsRq, rqOf, itemScore, setBonus, SET_FX, SUBS, SUB_KEYS,
  UNIQUES, SPECIAL, KO_ARMOR_IDS, PAPER_IDS, KO_JEWEL_IDS, KO_EXEMPT, REFORGE,
  WEAPONS, TIERS, RES_KEYS, resKey, STARTER_WEAPONS, BOW_TYPES, BOW_ATK,
} = ITEMS;

// --- 1. Bütün eşya tabanları envanteri, ad çakışmaları, erişilebilirlik ve ölü özellikler ---
const bases = allBases();
const nameOwners = new Map();
const rSpearSources = [];
const spdBases = [];
const unreachableOrWheelOnly = [];
const statPresence = {};

for (const b of bases) {
  const B = itemBase(b);
  if (!B) continue;
  const arr = nameOwners.get(B.name) || [];
  arr.push({ b, req: B.req, tier: B.tier, kind: B.kind, unique: !!B.unique, special: !!SPECIAL[b] });
  nameOwners.set(B.name, arr);

  const gTest = B.unique ? 2 : 1;
  const st = mainStats({ b, g: gTest, p: Math.min(maxPlusOf({ b }), 7), r: 0 });
  for (const k of Object.keys(st)) statPresence[k] = (statPresence[k] || 0) + 1;
  if (st.rSpear) rSpearSources.push({ b, name: B.name, rSpear: st.rSpear });
  if (st.spd) spdBases.push({ b, name: B.name, kind: B.kind, spd: st.spd });

  if (B.unique && !b.startsWith('s:')) {
    const src = itemSources(b, 2);
    const w65 = wheelUniqueRate(b, 65);
    const nonPveSrc = src.filter(s => ['mob', 'boss', 'pity', 'tieru', 'sealmob', 'npc'].includes(s.t));
    if (nonPveSrc.length === 0) {
      unreachableOrWheelOnly.push({ b, name: B.name, req: B.req, wheelRate65: w65, allSources: src });
    }
  }
}

const nameCollisions = [];
for (const [name, list] of nameOwners.entries()) {
  if (list.length > 1) nameCollisions.push({ name, count: list.length, entries: list });
}

// Armor SET_FX içinde ölü hız bonusu alan sınıf/kademeler
const setBonusAudit = [];
for (const cls of CLASS_KEYS) {
  for (let t = 0; t < TIERS.length; t++) {
    const sb = setBonus(cls, t);
    const b4 = sb[4][0];
    setBonusAudit.push({ cls, tier: t, req: TIERS[t].req, setFxKey: b4.k, setFxName: b4.name, val: b4.v, deadUnderSpeedOff: b4.k === 'spd' });
  }
}

// --- 2. Su verme (REFORGE r=1) vs +7 (r=0) analizleri ---
const specialReforgeAudit = [];
for (const b of Object.keys(SPECIAL)) {
  const B = itemBase(b);
  if (!B) continue;
  const minP = minPlus(b);
  const maxP = maxPlusOf({ b });
  if (maxP < REFORGE.minPlus) continue; // +7'ye çıkamayanlar su verilemez (örn. KO takıları maxP=2/5)
  const it7 = { id: 901, b, g: gradeOf(b, 1), p: 7, r: 0 };
  const it1r = { id: 901, b, g: gradeOf(b, 1), p: minP, r: 1 };
  const it7r = { id: 901, b, g: gradeOf(b, 1), p: 7, r: 1 };
  const s7 = mainStats(it7);
  const s1r = mainStats(it1r);
  const s7r = mainStats(it7r);
  const droppedAtRebirth = [];
  const stagnatedAt7r = [];
  for (const k of new Set([...Object.keys(s7), ...Object.keys(s7r)])) {
    if ((s1r[k] || 0) < (s7[k] || 0)) droppedAtRebirth.push({ k, plus7: s7[k] || 0, r1MinP: s1r[k] || 0 });
    if ((s7r[k] || 0) <= (s7[k] || 0)) stagnatedAt7r.push({ k, plus7: s7[k] || 0, plus7r: s7r[k] || 0 });
  }
  specialReforgeAudit.push({
    b, name: B.name, kind: B.kind, maxP, s7, s1r, s7r,
    droppedAtRebirth, stagnatedAt7r,
    losesStatEvenAt7r: Object.keys(s7r).filter(k => (s7r[k] || 0) <= (s7[k] || 0) && !k.startsWith('r') && k !== 'pdmg' && k !== 'mpRec'),
  });
}

// --- 3. Savaşçı GRIP vs OFF_ATK vs 2H ve Suikastçı Dual-Wield vs Bow vs Xbow denetimi ---
function makeLegalSetup(pKey, lvl, { wr, wl = null, armorSet = 'common', rare = 1, plus = 7, reforge = 0, jewels = 'common', statMode = 'offense' }) {
  const cls = PATHS[pKey].cls;
  const p = newPlayer({ name: 'BuildAudit', faction: 'sancak', cls }, NOW);
  p.tut.end = 'skip';
  p.lvl = lvl;
  apply(p, { type: 'path.choose', path: pKey }, { now: NOW });
  const h = p.heroes.h0;
  const [t2, t1] = specTrees(cls, pKey);
  let sp = HERO.skillPointsTotal(lvl);
  if (t1) { const n = Math.min(60, sp); h.tree[t1] = n; sp -= n; }
  if (t2 && sp > 0) h.tree[t2] = Math.min(60, sp);

  const tier = Math.max(0, TIERS.findLastIndex(t => t.req <= lvl));
  const mkItem = (slot, baseId, forcePlus = plus, forceReforge = reforge) => {
    const base = itemBase(baseId);
    if (!base) return null;
    const cap = Math.min(equipPlusCap({ b: baseId }), forcePlus);
    const pVal = Math.max(minPlus(baseId), cap);
    const it = { id: p.nextItem++, b: baseId, g: gradeOf(baseId, rare), p: pVal, r: (pVal >= 7 || forceReforge) ? forceReforge : 0, x: 1234567 + p.nextItem };
    p.items.push(it);
    return { slot, it };
  };

  const planned = [];
  for (const s of ['helm', 'chest', 'legs', 'gloves', 'boots']) {
    let bId = `a:${cls}:${tier}:${s}`;
    if (armorSet === 'ko_chitin') {
      const k = { warrior: 'chitin_w', rogue: 'chitin_r', priest: 'chitin_p', mage: 'crimson_m' }[cls];
      bId = `u:${k}_${s}`;
    } else if (armorSet === 'paper_linen_hp') bId = `u:linen_hp_${s}`;
    else if (armorSet === 'paper_linen_mp') bId = `u:linen_mp_${s}`;
    planned.push(mkItem(s, bId));
  }
  const ml = cls === 'mage' ? (pKey === 'alaz' ? 'kor' : 'simsek') : null;
  for (const [slot, j] of [['ear1', 'ear'], ['ear2', 'ear'], ['neck', 'neck'], ['ring1', 'ring'], ['ring2', 'ring'], ['belt', 'belt']]) {
    let jBase = ml && j !== 'belt' ? `j:${ml}_${j}:${tier}` : `j:${j}:${tier}`;
    if (jewels === 'ko_bis') {
      jBase = {
        ear1: cls === 'warrior' ? 'u:warear' : cls === 'rogue' ? 'u:rogear' : cls === 'priest' ? 'u:clericear' : 'u:mageear',
        ear2: cls === 'rogue' ? 'u:silvear' : 'u:lillime',
        neck: 'u:ironneck',
        ring1: cls === 'rogue' ? 'u:rol' : cls === 'warrior' ? 'u:roc' : 'u:rom',
        ring2: cls === 'mage' ? (pKey === 'alaz' ? 'u:flamering' : 'u:imirring') : 'u:foverin',
        belt: cls === 'warrior' ? 'u:sos' : 'u:ironbelt',
      }[slot];
    }
    planned.push(mkItem(slot, jBase));
  }
  if (wr) planned.push(mkItem('wr', wr));
  if (wl) planned.push(mkItem('wl', wl));

  const validPlanned = planned.filter(Boolean);
  // Nitelik puanlarını şartları karşılayıp kalanını ana stat + vit'e dağıt
  for (const x of validPlanned.filter(z => !rqOf(z.it))) h.eq[x.slot] = x.it.id;
  const req = {};
  for (const { it } of validPlanned) for (const [k, v] of Object.entries(rqOf(it) || {})) req[k] = Math.max(req[k] || 0, v);
  const T0 = HERO.statTotals(p, 'h0');
  for (const [k, v] of Object.entries(req)) {
    const need = Math.max(0, v - (T0[k] || 0));
    if (need > 0 && HERO.statPointsFree(p, 'h0') >= need) apply(p, { type: 'stat.add', stat: k, n: need }, { now: NOW });
  }
  const free = HERO.statPointsFree(p, 'h0');
  const primary = { warrior: 'str', rogue: 'dex', priest: 'int', mage: 'mp' }[cls];
  if (free > 0) {
    const vitN = statMode === 'balanced' ? Math.round(free * 0.35) : Math.round(free * 0.15);
    if (vitN > 0) apply(p, { type: 'stat.add', stat: 'vit', n: vitN }, { now: NOW });
    if (free - vitN > 0) apply(p, { type: 'stat.add', stat: primary, n: free - vitN }, { now: NOW });
  }
  const legal = validPlanned.every(({ slot, it }) => equipSlots(it, cls, lvl).includes(slot) && meetsRq(it, HERO.statTotals(p, 'h0')));
  if (legal) for (const { slot, it } of validPlanned) h.eq[slot] = it.id;
  HERO.fixLoadout(p, 'h0');
  h.act = h.act.filter(id => soloPvpSkill(SKILLS[id]));
  const u = HERO.heroUnit(p, 'h0');
  u.ai = true;
  const totalGearScore = Object.values(h.eq).map(id => p.items.find(x => x.id === id)).filter(Boolean).reduce((a, it) => a + itemScore(it), 0);
  return { legal, p, u, grip: HERO.gripOf(p, 'h0'), totalGearScore, req, statTotals: HERO.statTotals(p, 'h0') };
}

function evalBuildDuel(bA, bB, nSeeds = 16) {
  let wins = 0, draws = 0, losses = 0, sumTurns = 0;
  for (let i = 0; i < nSeeds; i++) {
    for (const swap of [false, true]) {
      const uA = { ...bA.u, side: swap ? 'B' : 'A', key: 'uA' };
      const uB = { ...bB.u, side: swap ? 'A' : 'B', key: 'uB' };
      const res = autoPlay({
        party: [swap ? uB : uA],
        waves: [[swap ? uA : uB]],
        seed: 306000000 + i * 2 + (swap ? 1 : 0),
        turnCap: ARENA.turnCap,
        drawOnCap: true,
        lead: false,
        v: ENGINE_V,
      });
      sumTurns += res.summary.turns;
      if (res.summary.winner === 'D') draws++;
      else if ((res.summary.winner === 'A') !== swap) wins++;
      else losses++;
    }
  }
  const n = nSeeds * 2;
  return { n, wins, draws, losses, winRate: +((wins + 0.5 * draws) / n).toFixed(4), avgTurns: +(sumTurns / n).toFixed(2) };
}

// Karşılaştırma A: Savaşçı (Sv65) silah seçenekleri + GRIP vs Shield vs Dual vs 2H
const wBuilds = {
  grip_sword: makeLegalSetup('yaran', 65, { wr: 'w:sword:7' }),
  shield_sword: makeLegalSetup('yaran', 65, { wr: 'w:sword:7', wl: 'w:shield:7' }),
  dual_sword: makeLegalSetup('yaran', 65, { wr: 'w:sword:7', wl: 'w:sword:7' }),
  sword2: makeLegalSetup('yaran', 65, { wr: 'w:sword2:7' }),
  axe2: makeLegalSetup('yaran', 65, { wr: 'w:axe2:7' }),
  lance_raptor_t6: makeLegalSetup('yaran', 65, { wr: 'w:lance:7' }),
  mace2: makeLegalSetup('yaran', 65, { wr: 'w:mace2:7' }),
  spear: makeLegalSetup('yaran', 65, { wr: 'w:spear:7' }),
  ko_lugias_hanguk: makeLegalSetup('yaran', 65, { wr: 'u:lugias', wl: 'u:hanguk', jewels: 'ko_bis', armorSet: 'ko_chitin' }),
  ko_raptor: makeLegalSetup('yaran', 65, { wr: 'w:lance:0', jewels: 'ko_bis', armorSet: 'ko_chitin' }),
};

// Karşılaştırma B: Suikastçı (Sv65) Dual Dagger (100%+100%) vs Shard (KO_EXEMPT) vs Bow (0.9x) vs Xbow (0.9x)
const rBuilds = {
  dual_dagger_common: makeLegalSetup('agu', 65, { wr: 'w:dagger:7', wl: 'w:dagger:7' }), // dikkat: w:dagger:7 KO_EXEMPT (Shard)!
  dual_dagger_t6: makeLegalSetup('agu', 65, { wr: 'w:dagger:6', wl: 'w:dagger:6' }), // Mirage Dagger (SPECIAL)
  dual_jamadar_t7: makeLegalSetup('agu', 65, { wr: 'w:jamadar:7', wl: 'w:jamadar:7' }),
  grip_dagger_t7: makeLegalSetup('agu', 65, { wr: 'w:dagger:7' }),
  bow_iron_t7: makeLegalSetup('nisanci', 65, { wr: 'w:bow:7' }),
  xbow_iron_t7: makeLegalSetup('nisanci', 65, { wr: 'w:xbow:7' }),
  xbow_helenid: makeLegalSetup('nisanci', 65, { wr: 'u:helenid', armorSet: 'ko_chitin', jewels: 'ko_bis' }),
  dual_shard_plus_dv: makeLegalSetup('agu', 65, { wr: 'w:dagger:7', wl: 'u:karakanat', armorSet: 'ko_chitin', jewels: 'ko_bis' }),
};

// Karşılaştırma C: Büyücü Crimson vs Paper Linen HP/MP & Priest Mace+Shield vs Holy Animor vs Iron Impact
const mBuilds = {
  alaz_common_staff: makeLegalSetup('alaz', 65, { wr: 'w:staff:7' }),
  alaz_crimson_garp: makeLegalSetup('boran', 65, { wr: 'u:garp', armorSet: 'ko_chitin', jewels: 'ko_bis' }),
  alaz_paper_mp: makeLegalSetup('alaz', 65, { wr: 'w:staff:7', armorSet: 'paper_linen_mp', plus: 8 }),
  alaz_paper_hp: makeLegalSetup('alaz', 65, { wr: 'w:staff:7', armorSet: 'paper_linen_hp', plus: 8 }),
  otaci_mace_shield: makeLegalSetup('otaci', 65, { wr: 'w:mace:7', wl: 'w:shield:7' }),
  otaci_holy_animor: makeLegalSetup('otaci', 65, { wr: 'u:kutsalasa', wl: 'u:ayazsiperi', armorSet: 'ko_chitin', jewels: 'ko_bis' }),
  bozan_mace_shield: makeLegalSetup('bozan', 65, { wr: 'w:mace:7', wl: 'w:shield:7' }),
  bozan_iron_impact: makeLegalSetup('bozan', 65, { wr: 'w:mace2:7', armorSet: 'ko_chitin', jewels: 'ko_bis' }),
};

const summarizeBuild = b => ({
  legal: b.legal, grip: b.grip, gearScore: b.totalGearScore,
  maxHp: b.u.maxHp, atk: b.u.atk, mag: b.u.mag, def: b.u.def, spd: b.u.spd,
  crit: +b.u.crit.toFixed(4), pen: b.u.pen, wfx: b.u.wfx || null, pdmg: b.u.pdmg || 0,
  fire: b.u.fire, bolt: b.u.bolt, mpRec: b.u.mpRec || 0, power: HERO.power(b.u),
});

const pairwiseMatches = [
  ['rogue_dual_shard_vs_bow', rBuilds.dual_dagger_common, rBuilds.bow_iron_t7],
  ['rogue_dual_jamadar_vs_xbow', rBuilds.dual_jamadar_t7, rBuilds.xbow_iron_t7],
  ['rogue_bow_vs_xbow_same_nisanci', makeLegalSetup('nisanci', 65, { wr: 'w:bow:7' }), makeLegalSetup('nisanci', 65, { wr: 'w:xbow:7' })],
  ['war_dual_sword_vs_grip_sword', wBuilds.dual_sword, wBuilds.grip_sword],
  ['war_axe2_vs_sword2', wBuilds.axe2, wBuilds.sword2],
  ['war_axe2_vs_mace2', wBuilds.axe2, wBuilds.mace2],
  ['war_dual_vs_shield', wBuilds.dual_sword, wBuilds.shield_sword],
  ['ko_bis_agu_vs_yaran', rBuilds.dual_shard_plus_dv, wBuilds.ko_lugias_hanguk],
  ['ko_bis_boran_vs_yaran', mBuilds.alaz_crimson_garp, wBuilds.ko_lugias_hanguk],
  ['ko_bis_otaci_vs_bozan', mBuilds.otaci_holy_animor, mBuilds.bozan_iron_impact],
  ['ko_bis_nisanci_vs_boran', rBuilds.xbow_helenid, mBuilds.alaz_crimson_garp],
].map(([label, A, B]) => ({ label, ...evalBuildDuel(A, B, 16) }));

// --- 4. Yaygın Rare+7 r=0 vs r=1 güç artışı kıyası ---
const commonReforgeDelta = [];
for (const [cls, wr] of [['warrior', 'w:axe2:7'], ['rogue', 'w:jamadar:7'], ['priest', 'w:mace:7'], ['mage', 'w:staff:7']]) {
  const pKey = Object.keys(PATHS).find(k => PATHS[k].cls === cls);
  const b0 = makeLegalSetup(pKey, 65, { wr, rare: 1, plus: 7, reforge: 0 });
  const b1r = makeLegalSetup(pKey, 65, { wr, rare: 1, plus: 1, reforge: 1 });
  const b7r = makeLegalSetup(pKey, 65, { wr, rare: 1, plus: 7, reforge: 1 });
  commonReforgeDelta.push({
    cls, wr,
    plus7_r0: summarizeBuild(b0),
    plus1_r1: summarizeBuild(b1r),
    plus7_r1: summarizeBuild(b7r),
    r7VsR0Duel: evalBuildDuel(b7r, b0, 16),
  });
}

const out = {
  meta: {
    SPEED_OFF, totalBases: bases.length,
    uniqueBasesCount: bases.filter(b => b.startsWith('u:')).length,
    specialCount: Object.keys(SPECIAL).length,
    koArmorPiecesCount: KO_ARMOR_IDS.length,
    paperArmorPiecesCount: PAPER_IDS.length,
    koJewelsCount: KO_JEWEL_IDS.length,
    BOW_ATK,
    OFF_ATK: HERO.OFF_ATK,
    GRIP: HERO.GRIP,
    KO_EXEMPT: [...KO_EXEMPT],
  },
  statPresence,
  nameCollisions,
  rSpearSources,
  spdBasesCount: spdBases.length,
  spdBasesSample: spdBases.slice(0, 20),
  subStatSpdShareExact: +(1 / SUB_KEYS.length).toFixed(4),
  setBonusDeadSpdCount: setBonusAudit.filter(x => x.deadUnderSpeedOff).length,
  setBonusDeadSpd: setBonusAudit.filter(x => x.deadUnderSpeedOff),
  unreachableOrWheelOnly,
  specialReforgeAudit,
  buildSummaries: {
    warrior: Object.fromEntries(Object.entries(wBuilds).map(([k, v]) => [k, summarizeBuild(v)])),
    rogue: Object.fromEntries(Object.entries(rBuilds).map(([k, v]) => [k, summarizeBuild(v)])),
    caster: Object.fromEntries(Object.entries(mBuilds).map(([k, v]) => [k, summarizeBuild(v)])),
  },
  pairwiseMatches,
  commonReforgeDelta,
};

const outPath = path.join(OUT_DIR, '02b_ekipman_ve_kurulum.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  outPath,
  meta: out.meta,
  nameCollisions,
  rSpearSources,
  setBonusDeadSpd: out.setBonusDeadSpd.map(x => `${x.cls}:t${x.tier}(req${x.req})`),
  unreachableOrWheelOnly: unreachableOrWheelOnly.map(x => ({ b: x.b, name: x.name, req: x.req, wheelRate65: x.wheelRate65 })),
  specialReforgeDropCount: specialReforgeAudit.filter(x => x.losesStatEvenAt7r.length > 0).map(x => ({ b: x.b, name: x.name, stagnated: x.losesStatEvenAt7r, droppedAtRebirth: x.droppedAtRebirth.length })),
  pairwiseMatches,
}, null, 2));
