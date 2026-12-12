#!/usr/bin/env node
// Adım 2d: PvE (100x3 sefer aşaması x 8 uzmanlık), 24+ boss ve gerçek evre tetiklemeleri (t.phases),
// Kül Kulesi (kat 1..120), Avcı Seferi (standart vs derin rota), Dünya Baskını (Kül Öfkesi ve katkı) ve 3v3/5v5 grup kenar durumları.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas');
fs.mkdirSync(OUT_DIR, { recursive: true });

const load = n => import(pathToFileURL(path.join(OYUN, 'shared', `${n}.js`)));
const { ZONES, STAGES_PER_ZONE, stageId, stageDef, MOBS, mobUnit, allBosses } = await load('zones');
const { PATHS, pathOf, specTrees } = await load('paths');
const { CLASS_KEYS, dayKey, weekKey, UNLOCK } = await load('content');
const { botPlayer } = await load('bots');
const { heroUnit, fixLoadout } = await load('hero');
const { apply } = await load('game');
const { Battle, autoPlay, ENGINE_V } = await load('battle');
const { setupOf, MODES } = await load('modes');
const { rng } = await load('rng');
const { STAGE_TIERS } = await load('pvp');
const { kuleWaves, kuleScale, kuleCcRes, isBossFloor, adsizName } = await load('kule');
const { avciPlan, avciFinalCaptain, avciRouteMeta } = await load('avci');
const { BASKIN, baskinOfke } = await load('baskin');
const { grupFactor, GRUP } = await load('grup');

const NOW = Date.parse('2026-12-12T15:00:00+03:00');
const ROLES = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran'];

function mkHero(pKey, lvl, q = 0.55, seedBase = 350000000) {
  const cls = PATHS[pKey].cls;
  const effLvl = Math.max(1, lvl);
  for (let j = 0; j < 500; j++) {
    const p = botPlayer((seedBase + j) >>> 0, effLvl, q, 'sancak');
    if (p.heroes.h0.cls === cls && (effLvl < 10 || p.heroes.h0.path === pKey)) {
      delete p.bot; p.tut.end = 'skip';
      p.akce = 1e6; p.energy = 500; p.pots = { hp: 2, mp: 2 };
      p.daily.day = dayKey(NOW); p.weekly.week = weekKey(NOW);
      fixLoadout(p, 'h0');
      return p;
    }
  }
  throw new Error(`mkHero fail ${pKey} L${lvl}`);
}

// --- 1. 100 x 3 Sefer Aşamaları x 8 Uzmanlık (Tier 0 tümü + Tier 1/2 kapı ve son aşamalar) ---
const ALL_STAGES = {};
for (let z = 1; z <= ZONES.length; z++) for (let n = 1; n <= STAGES_PER_ZONE; n++) ALL_STAGES[`${z}-${n}`] = 3;
function prepPvEPlayer(p) {
  p.stages = { ...ALL_STAGES };
  p.tstages = { 1: { ...ALL_STAGES }, 2: { ...ALL_STAGES } };
  p.daily.boss = {};
  p.energy = 9999;
  return p;
}
function runRealPvE(p, startArgs, seed) {
  prepPvEPlayer(p);
  const b = apply(p, { type: 'battle.start', ...startArgs }, { now: NOW, rand: rng(seed), dev: false }).battle;
  const setup = setupOf(b);
  return autoPlay(setup);
}

const stageT0Results = [];
const deadEndOrHardStages = [];

for (let z = 1; z <= ZONES.length; z++) {
  for (let n = 1; n <= STAGES_PER_ZONE; n++) {
    const sid = stageId(z, n);
    const st = stageDef(sid, 0);
    const effLvl = Math.max(1, st.lvl);
    const byRole = {};
    let totW = 0, totN = 0, sumTurns = 0, minRoleW = 1, maxRoleW = 0;
    for (let rIdx = 0; rIdx < ROLES.length; rIdx++) {
      const pKey = ROLES[rIdx];
      let w = 0;
      const seedsN = st.kind === 'boss' ? 4 : 2;
      for (let k = 0; k < seedsN; k++) {
        const p = mkHero(pKey, effLvl, st.kind === 'boss' ? 0.65 : 0.5, 350100000 + z * 10000 + n * 200 + rIdx * 10 + k);
        const res = runRealPvE(p, { mode: 'stage', stage: sid, tier: 0 }, (350200000 + z * 10000 + n * 200 + rIdx * 10 + k) >>> 0);
        sumTurns += res.summary.turns;
        if (res.summary.winner === 'A') w++;
      }
      const wr = w / seedsN;
      byRole[pKey] = +wr.toFixed(2);
      totW += w; totN += seedsN;
      if (wr < minRoleW) minRoleW = wr;
      if (wr > maxRoleW) maxRoleW = wr;
    }
    const avgWr = +(totW / totN).toFixed(3);
    const row = { id: sid, zone: z, n, kind: st.kind, lvl: st.lvl, avgWinRate: avgWr, minRoleWr: minRoleW, maxRoleWr: maxRoleW, spread: +(maxRoleW - minRoleW).toFixed(2), avgTurns: +(sumTurns / totN).toFixed(1), byRole };
    stageT0Results.push(row);
    if (avgWr < 0.5 || minRoleW === 0) deadEndOrHardStages.push(row);
  }
}

// Tier 1 (Çetin) ve Tier 2 (Yaman) kilit/ölçek kontrolü (gerçek soloWaves + yarış disiplini ile)
const tierSampleIds = ['1-5', '1-25', '2-5', '2-25', '3-5', '3-25', '4-5', '4-25'];
const stageHighTierResults = [];
for (const tier of [1, 2]) {
  const T = STAGE_TIERS[tier];
  for (const sid of tierSampleIds) {
    const byRole = {};
    let totW = 0, totN = 0;
    for (let rIdx = 0; rIdx < ROLES.length; rIdx++) {
      const pKey = ROLES[rIdx];
      let w = 0;
      for (let k = 0; k < 2; k++) {
        const p = mkHero(pKey, T.lvl, tier === 2 ? 0.85 : 0.7, 351000000 + tier * 50000 + sid.length * 100 + rIdx * 20 + k);
        const res = runRealPvE(p, { mode: 'stage', stage: sid, tier }, (351100000 + tier * 50000 + sid.length * 100 + rIdx * 10 + k) >>> 0);
        if (res.summary.winner === 'A') w++;
      }
      byRole[pKey] = w / 2;
      totW += w; totN += 2;
    }
    stageHighTierResults.push({ tier, tierName: T.name, reqLvl: T.lvl, stage: sid, avgWinRate: +(totW / totN).toFixed(3), byRole });
  }
}

// --- 2. Bütün Bosslar (MOBS boss:true) + Gerçek Evre Tetiklemeleri (t.phases) ---
const bossEntries = Object.entries(MOBS).filter(([, m]) => m.boss);
const bossPhaseVerifications = [];
for (let bi = 0; bi < bossEntries.length; bi++) {
  const [mId, M] = bossEntries[bi];
  const lvl = M.zone === 1 ? 15 : M.zone === 2 ? 35 : M.zone === 3 ? 55 : 65;
  const bossUnit = mobUnit(mId, lvl);
  let phaseTriggeredCount = 0;
  const phaseEventsSample = [];
  if (M.phases && M.phases.length > 0 && !M.event) {
    const p = mkHero('yaran', lvl, 0.85, 352000000 + bi * 10);
    const { soloMob } = await load('solo');
    const sBoss = soloMob(structuredClone(bossUnit));
    const u = { ...heroUnit(p, 'h0'), ai: true };
    const bt = new Battle({ party: [u], waves: [[sBoss]], seed: 352100000 + bi, turnCap: 150, lead: true, v: ENGINE_V });
    let st = bt.advance();
    while (!st.over) {
      for (const e of (st.events || [])) {
        for (const f of (e.fx || [])) if (f.k === 'phase') { phaseTriggeredCount++; phaseEventsSample.push(f.text); }
      }
      st = bt.advance(bt.autoChoice());
    }
    for (const e of (st.events || [])) for (const f of (e.fx || [])) if (f.k === 'phase') { phaseTriggeredCount++; phaseEventsSample.push(f.text); }
  }
  bossPhaseVerifications.push({
    id: mId, name: M.name, zone: M.zone, event: !!M.event, tut: !!M.tut,
    weak: M.weak || null, phasesDefined: M.phases || [],
    sampleMobMaxHp: bossUnit.maxHp, sampleMobAtk: bossUnit.atk, sampleMobDef: bossUnit.def,
    ccRes: bossUnit.ccRes, res: bossUnit.res,
    phaseTriggeredCount, phaseEventsSample,
  });
}

// --- 3. Kül Kulesi (kat 1..120 x 8 uzmanlık — gerçek apply('battle.start', {mode:'kule'}) + soloWaves) ---
const kuleAudit = [];
for (const floor of [1, 10, 20, 30, 50, 70, 80, 90, 100, 110, 120]) {
  const byRole = {};
  for (let rIdx = 0; rIdx < ROLES.length; rIdx++) {
    const pKey = ROLES[rIdx];
    let w = 0;
    for (let k = 0; k < 4; k++) {
      const p = mkHero(pKey, 65, 0.85, 353000000 + floor * 100 + rIdx * 10 + k);
      p.kule = floor - 1;
      const res = runRealPvE(p, { mode: 'kule' }, (353200000 + floor * 100 + rIdx * 10 + k) >>> 0);
      if (res.summary.winner === 'A') w++;
    }
    byRole[pKey] = +(w / 4).toFixed(2);
  }
  kuleAudit.push({
    floor, isBoss: isBossFloor(floor), bossName: isBossFloor(floor) ? adsizName(floor) : null,
    ccRes: kuleCcRes(floor), scale: kuleScale(floor), byRole,
  });
}

// --- 4. Avcı Seferi (Standart [0,0,0] vs Derin [0,0,1] — gerçek apply('battle.start', {mode:'well'}) + soloWaves) ---
const avciAudit = [];
for (const lvl of [UNLOCK.well, 40, 55, 65]) {
  for (const route of [[0, 0, 0], [0, 0, 1]]) {
    const byRole = {};
    let avgCleared = 0, wins = 0, total = 0;
    for (let rIdx = 0; rIdx < ROLES.length; rIdx++) {
      const pKey = ROLES[rIdx];
      let rw = 0;
      for (let k = 0; k < 2; k++) {
        const p = mkHero(pKey, lvl, 0.65, 354000000 + lvl * 100 + rIdx * 10 + k);
        const res = runRealPvE(p, { mode: 'well', route }, (354200000 + lvl * 100 + rIdx * 10 + k) >>> 0);
        const cleared = res.summary.winner === 'A' ? 10 : Math.max(0, (res.summary.wave || 1) - 1);
        avgCleared += cleared;
        if (res.summary.winner === 'A') { wins++; rw++; }
        total++;
      }
      byRole[pKey] = rw / 2;
    }
    avciAudit.push({
      lvl, route, isDeep: route[2] === 1, meta: avciRouteMeta(2, route[2]),
      winRate: +(wins / total).toFixed(3), avgWavesCleared: +(avgCleared / total).toFixed(2), byRole,
    });
  }
}

// --- 5. Dünya Baskını Kül Öfkesi (baskinOfke) + Tek Vuruş %30 MaxHp Sınırı ---
const baskinAudit = {};
for (const lvl of [50, 55, 65]) {
  const ofke = baskinOfke(lvl);
  const dmgSamples = [];
  const p = mkHero('yaran', lvl, 0.7, 355000000 + lvl);
  const env = { now: NOW, rand: rng(355100000 + lvl), dev: false };
  // Baskın penceresi (Cumartesi 12:00 UTC+3)
  const sat = Date.parse('2026-12-12T12:00:00+03:00');
  apply(p, { type: 'battle.start', mode: 'baskin' }, { now: sat, rand: rng(355200000 + lvl), dev: false });
  const setup = setupOf(p.battle);
  const bt = new Battle(setup);
  const heroU = bt.units.find(x => x.side === 'A');
  const maxAllowedHit = Math.ceil((BASKIN.ofke.hit || 0.3) * heroU.maxHp);
  let maxObservedBossHit = 0, enrageEvents = 0;
  const actions = [];
  let s = bt.advance();
  while (!s.over) {
    for (const e of (s.events || [])) {
      if (e.t === 'enrage') enrageEvents++;
      for (const f of (e.fx || [])) {
        if (f.k === 'dmg' && f.u === heroU.id && f.amt > maxObservedBossHit) maxObservedBossHit = f.amt;
      }
    }
    const c = bt.autoChoice();
    actions.push(c);
    s = bt.advance(c);
  }
  const bossU = bt.units.find(x => x.side === 'B');
  const fin = apply(p, { type: 'battle.finish', id: p.battle.id, actions }, { now: sat + 1000, rand: rng(355300000), dev: false });
  baskinAudit[`L${lvl}`] = {
    ofkeConfig: ofke,
    heroMaxHp: heroU.maxHp,
    bossMaxHp: bossU.maxHp,
    bossDmgTaken: bossU.maxHp - Math.max(0, bossU.hp),
    theoreticalEnrageHitCap: ofke ? maxAllowedHit : null,
    maxObservedBossHit,
    enrageEventsObserved: enrageEvents,
    hitCapRespected: !ofke || maxObservedBossHit <= maxAllowedHit + 2, // +2 yuvarlama toleransı
    katkiReturned: fin.katki || null,
  };
}

// --- 6. Grup (5v5 / Hisar) Birim Ölçekleme Tabloları ---
const grupTables = {
  siegeLv65: Object.fromEntries(ROLES.map(r => [r, grupFactor('siege', r, 65)])),
  bannerLv65: Object.fromEntries(ROLES.map(r => [r, grupFactor('banner', r, 65)])),
  anitLv65: Object.fromEntries(ROLES.map(r => [r, grupFactor('anit', r, 65)])),
  priestHasExplicitMultiplierInBanner: !!(GRUP.banner.otaci || GRUP.banner.bozan),
  priestHasExplicitMultiplierInAnit: !!(GRUP.anit.otaci || GRUP.anit.bozan),
};

const out = {
  meta: { engineV: ENGINE_V, seedRange: '[350000000, 356000000]', stagesTested: stageT0Results.length, bossesInventoried: bossPhaseVerifications.length },
  stageT0Summary: {
    totalStages: stageT0Results.length,
    zoneMeans: [1, 2, 3, 4].map(z => {
      const zs = stageT0Results.filter(x => x.zone === z);
      return { zone: z, name: ZONES[z - 1].name, avgWinRate: +(zs.reduce((a, b) => a + b.avgWinRate, 0) / zs.length).toFixed(3), minStage: zs.reduce((a, b) => b.avgWinRate < a.avgWinRate ? b : a) };
    }),
    hardOrZeroWinStages: deadEndOrHardStages,
  },
  stageT0Results,
  stageHighTierResults,
  bossPhaseVerifications,
  kuleAudit,
  avciAudit,
  baskinAudit,
  grupTables,
};

const outPath = path.join(OUT_DIR, '02d_pve_boss_grup.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  outPath,
  zoneMeans: out.stageT0Summary.zoneMeans,
  hardStagesCount: deadEndOrHardStages.length,
  stageHighTierSummary: stageHighTierResults.map(x => [x.tierName, x.stage, x.avgWinRate]),
  bossWithPhases: bossPhaseVerifications.filter(x => x.phasesDefined.length > 0).map(x => [x.id, x.phasesDefined.length, x.phaseTriggeredCount]),
  kuleSummary: kuleAudit.map(x => [x.floor, x.ccRes, x.byRole]),
  avciSummary: avciAudit.map(x => [x.lvl, x.isDeep ? 'deep' : 'std', x.winRate, x.avgWavesCleared]),
  baskinAudit,
  grupTables,
}, null, 2));
