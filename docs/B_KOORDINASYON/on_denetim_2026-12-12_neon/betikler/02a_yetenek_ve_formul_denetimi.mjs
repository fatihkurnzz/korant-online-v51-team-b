#!/usr/bin/env node
// Adım 2a: Tüm sınıflar, uzmanlıklar, yetenekler, pasifler, hız/eleman/direnc formülleri,
// yoldaş (Ahır) savaş etkisi, soloPvp çarpanları ve TR/EN açıklama-formül tutarlılığı denetimi.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/savas');
fs.mkdirSync(OUT_DIR, { recursive: true });

const loadShared = name => import(pathToFileURL(path.join(OYUN, 'shared', `${name}.js`)));
const loadJs = rel => import(pathToFileURL(path.join(OYUN, 'js', rel)));

const { CLASSES, CLASS_KEYS, TREES, STATUS, STAT_KEYS, ENERGY, UNLOCK, TURN_CAP, ARENA } = await loadShared('content');
const { SKILLS, BASIC, classSkills, pathSkills, treeSkills, baseActives, mpBase, describe, CD_CUT } = await loadShared('skills');
const { PATH, PATHS, pathOf, COMMON_TREE, specTrees, specPoints } = await loadShared('paths');
const { unlockedSkills, PATH_KIT, bestLoadout, fixLoadout, passiveMods, statTotals, heroStats, heroUnit, power, LOADOUT_ACTIVES } = await loadShared('hero');
const { Battle, autoPlay, ENGINE_V, SPEED_OFF } = await loadShared('battle');
const { newPlayer } = await loadShared('state');
const { apply } = await loadShared('game');
const { soloPvpSkill } = await loadShared('bots');
const { COMPANIONS, statsAt, petOf } = await loadShared('ahir');
const { mpCost, maxMpOf, mpRegenOf } = await loadShared('mana');
await loadJs('adlar-tr.js');
const { setLang, tr, misses, clearMisses } = await loadJs('i18n.js');
await setLang('en', { save: false });
const { EN_CONTENT } = await loadJs('i18n/en-content.js');
const { EN_UI } = await loadJs('i18n/en-ui.js');

const NOW = Date.parse('2026-12-12T12:00:00+03:00');
const shaCmd = fs.readFileSync(path.join(ROOT, '.git/HEAD'), 'utf8').trim();

// --- 1. Yetenek envanteri ve erişilebilirlik analizi ---
const skillInventory = [];
const unreachableSkills = [];
const speedRefs = [];
const missingEnSkills = [];

// Tüm seviyelerde (1..65) hangi becerilerin bir kez olsun açılabildiğini ölç
const reachableIds = new Set();
const maxReachBySpec = {};

for (const cls of CLASS_KEYS) {
  for (const pKey of Object.keys(PATHS).filter(k => PATHS[k].cls === cls)) {
    const reached = new Set();
    for (const lvl of [1, 3, 6, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65]) {
      const p = newPlayer({ name: 'AuditHero', faction: 'sancak', cls }, NOW);
      p.tut.end = 'skip';
      p.lvl = lvl;
      const h = p.heroes.h0;
      if (lvl >= PATH.level) h.path = pKey;
      // Mevcut bütün ağaçlara tam puan dağıtabilme durumlarını ayrı ayrı dene
      for (const treeId of CLASSES[cls].trees) {
        h.tree = { [treeId]: 60 };
        for (const sid of unlockedSkills(p, 'h0')) { reached.add(sid); reachableIds.add(sid); }
      }
      // Ortak + uzmanlık ağacı kombinasyonu
      const spTrees = specTrees(cls, lvl >= PATH.level ? pKey : null);
      h.tree = {};
      for (const t of spTrees) h.tree[t] = 60;
      for (const sid of unlockedSkills(p, 'h0')) { reached.add(sid); reachableIds.add(sid); }
    }
    maxReachBySpec[pKey] = [...reached];
  }
}

// Ayrıca "yolu varsa kit" (PATH_KIT) kontrolü (hero.js: PATH_KIT kit ve pas dizilerini path_ prefixiyle kullanır)
const pathKitAudit = {};
for (const [pKey, kit] of Object.entries(PATH_KIT)) {
  const actIds = (kit.kit || []).map(k => `${pKey}_${k}`);
  const pasIds = (kit.pas || []).map(k => `${pKey}_${k}`);
  const actMissing = actIds.filter(id => !SKILLS[id] || !maxReachBySpec[pKey]?.includes(id));
  const pasMissing = pasIds.filter(id => !SKILLS[id] || !maxReachBySpec[pKey]?.includes(id));
  pathKitAudit[pKey] = {
    actIds,
    pasIds,
    actExistsInSkills: actIds.map(id => [id, !!SKILLS[id]]),
    pasExistsInSkills: pasIds.map(id => [id, !!SKILLS[id]]),
    actReachableAt65: actIds.map(id => [id, !!maxReachBySpec[pKey]?.includes(id)]),
    pasReachableAt65: pasIds.map(id => [id, !!maxReachBySpec[pKey]?.includes(id)]),
    actMissing,
    pasMissing,
  };
}

const treeSkillsCount = {};
for (const t of Object.keys(TREES)) treeSkillsCount[t] = treeSkills(t).map(s => ({ id: s.id, name: s.name, pts: s.pts, type: s.type, pm: !!s.pm, master: !!s.master, path: s.path || null }));

for (const [id, s] of Object.entries(SKILLS)) {
  const isMob = s.mob || id.startsWith('x_');
  const descTr = isMob ? '' : describe(s);
  clearMisses();
  const descEn = isMob ? '' : tr(descTr);
  const nameEn = tr(s.name);
  const trMisses = isMob ? [] : misses();
  const hasDescEn = isMob ? true : (!!descEn && trMisses.length === 0 && (descTr === '' || descEn !== descTr));
  const hasNameEn = isMob ? true : (EN_CONTENT[s.name] || EN_UI[s.name] || nameEn !== s.name);
  if (!isMob && (!hasDescEn || trMisses.length > 0)) {
    missingEnSkills.push({ id, name: s.name, nameEn, descTr, descEn, trMisses, exactKeyPresent: !!EN_CONTENT[descTr], hasNameEn: !!hasNameEn, hasDescEn });
  }
  const hasSpd = s.fx?.some(f => f.s === 'spdUp' || f.s === 'spdDown' || f.k === 'spd') || s.stat?.spd;
  if (hasSpd) speedRefs.push({ id, name: s.name, cls: s.cls, tree: s.tree, type: s.type, reachable: reachableIds.has(id), fx: s.fx, stat: s.stat, descTr });

  if (!isMob && !s.basic && !reachableIds.has(id)) {
    let reason = 'unknown';
    if (s.pm || s.master) reason = 'master_or_pm_disabled_in_hero_js_line30';
    else if (s.path) reason = `requires_path_${s.path}_plv_${s.plv}`;
    else if (s.lvl > 65) reason = `lvl_${s.lvl}_exceeds_maxLevel_65`;
    else if (s.pts > 60) reason = `pts_${s.pts}_exceeds_TREE_MAX_60`;
    unreachableSkills.push({
      id, name: s.name, cls: s.cls || null, tree: s.tree || null, path: s.path || null,
      lvl: s.lvl || null, pts: s.pts || null, plv: s.plv || null, pm: !!s.pm, master: !!s.master,
      type: s.type, reason, descTr,
    });
  }
  skillInventory.push({
    id, name: s.name, cls: s.cls || null, tree: s.tree || null, path: s.path || null,
    type: s.type, isMob: !!isMob, basic: !!s.basic, pm: !!s.pm, master: !!s.master,
    lvl: s.lvl || null, pts: s.pts || null, plv: s.plv || null,
    reachable: isMob ? false : (s.basic ? true : reachableIds.has(id)),
    soloPvpAllowed: isMob ? false : soloPvpSkill(s),
    cd: s.cd || 0, mp: mpBase(s), target: s.target || 'enemy', pveOnly: !!s.pve,
    fx: s.fx || null, mod: s.mod || null, stat: s.stat || null, descTr,
  });
}

// --- 2. hero.js unlockedSkills ve pasif / stat incelemesi (Sv12..65, 8 uzmanlık) ---
const heroAudit = [];
for (const pKey of Object.keys(PATHS)) {
  const cls = PATHS[pKey].cls;
  for (const lvl of [1, 12, 30, 50, 65]) {
    const p = newPlayer({ name: 'AuditHero', faction: 'sancak', cls }, NOW);
    p.tut.end = 'skip';
    p.lvl = lvl;
    const h = p.heroes.h0;
    if (lvl >= PATH.level) apply(p, { type: 'path.choose', path: pKey }, { now: NOW });
    // Puanları COMMON_TREE + uzmanlık ağacına eşit dağıt (TREE_MAX=60)
    const trees = specTrees(cls, pathOf(h));
    const spTotal = Math.max(0, (lvl - 9) * 2);
    let rem = spTotal;
    for (const t of trees) {
      const add = Math.min(60, Math.floor(rem / trees.length));
      if (add > 0) h.tree[t] = (h.tree[t] || 0) + add;
    }
    rem = spTotal - Object.values(h.tree).reduce((a, b) => a + b, 0);
    for (const t of trees) {
      const add = Math.min(60 - (h.tree[t] || 0), rem);
      if (add > 0) { h.tree[t] = (h.tree[t] || 0) + add; rem -= add; }
    }
    fixLoadout(p, 'h0');
    const open = unlockedSkills(p, 'h0');
    const u = heroUnit(p, 'h0');
    const st = heroStats(p, 'h0');
    // Hız statının power() üzerindeki yapay etkisi:
    const uZeroSpd = { ...u, spd: 0 };
    heroAudit.push({
      path: pKey, cls, lvl, trees: h.tree, spTotal, spUsed: Object.values(h.tree).reduce((a, b) => a + b, 0),
      unlockedCount: open.length, actLoadout: h.act, pasLoadout: h.pas, ppasLoadout: h.ppas,
      baseSpd: u.spd, powerWithSpd: power(u), powerZeroSpd: power(uZeroSpd), spdPowerInflation: power(u) - power(uZeroSpd),
      pvpSkillsInBestAct: h.act.filter(id => soloPvpSkill(SKILLS[id])).length,
      pveOnlyInBestAct: h.act.filter(id => SKILLS[id]?.pve),
      maxMp: u.maxMp, mpRegen: mpRegenOf(cls, u.maxMp), mods: st.mods,
    });
  }
}

// --- 3. SPEED_OFF=true davranış testi (gerçek Battle üzerinde) ---
function testSpeedOff() {
  const mk = (spd, key, name) => ({
    key, name, cls: 'rogue', specPath: 'agu', lvl: 65, side: 'A', pos: 0,
    hp: 5000, maxHp: 5000, mp: 500, maxMp: 500, atk: 300, mag: 0, def: 100,
    spd, crit: 0, critDmg: 1.5, res: {}, pen: 0, wt: 'dagger', wty: '', mpr: 5, mpc: {},
    skills: [BASIC.rogue], mods: {}, ai: true,
  });
  const a = { ...mk(500, 'h_500', 'H500'), ai: false };
  const b = { ...mk(50, 'foe_50', 'H50'), side: 'B', ai: true };
  const bt1 = new Battle({ party: [a], waves: [[b]], seed: 301000001, turnCap: 20, v: ENGINE_V, lead: false });
  let s1 = bt1.advance();
  const evs1 = [...(s1.events || [])];
  while (!s1.over && evs1.filter(e => e.t === 'skill').length < 6) {
    s1 = bt1.advance(bt1.autoChoice());
    evs1.push(...(s1.events || []));
  }
  const order = evs1.filter(e => e.t === 'skill').slice(0, 6).map(e => e.u === 1 ? 'H500' : 'H50');
  // spdUp / spdDown gerçek savaş testi
  const sprintSkill = Object.values(SKILLS).find(s => s.fx?.some(f => f.s === 'spdUp'))?.id;
  const u1 = { ...mk(100, 'h_100a', 'H100_A'), ai: false };
  if (sprintSkill) u1.skills = [BASIC.rogue, sprintSkill];
  const u2 = { ...mk(100, 'foe_100b', 'H100_B'), side: 'B', ai: true };
  const bt2 = new Battle({ party: [u1], waves: [[u2]], seed: 301000002, turnCap: 20, v: ENGINE_V, lead: true });
  let s2 = bt2.advance();
  while (!s2.over && bt2.get(s2.pending)?.name !== 'H100_A') {
    const act = bt2.get(s2.pending);
    s2 = bt2.advance([BASIC.rogue, bt2.targetsFor(act, BASIC.rogue)[0]]);
  }
  const s2First = bt2.get(s2.pending);
  const resSprint = (sprintSkill && s2First) ? bt2.advance([sprintSkill, bt2.targetsFor(s2First, sprintSkill)[0]]) : s2;
  const order2 = [...(resSprint.events || []).filter(e => e.t === 'skill').map(e => ({ actor: e.u === 1 ? 'H100_A' : 'H100_B', skill: e.skill, spdSt: bt2.get(e.u)?.st?.find(x => x.s === 'spdUp') || null }))];
  s2 = resSprint;
  for (let i = 0; i < 4 && !s2.over; i++) {
    const u = bt2.get(s2.pending);
    if (!u) break;
    const tgts = bt2.targetsFor(u, BASIC.rogue);
    s2 = bt2.advance([BASIC.rogue, tgts[0]]);
    for (const e of (s2.events || []).filter(ev => ev.t === 'skill')) {
      order2.push({ actor: e.u === 1 ? 'H100_A' : 'H100_B', skill: e.skill, spdSt: bt2.get(e.u)?.st?.find(x => x.s === 'spdUp') || null });
    }
  }
  return { SPEED_OFF, sprintSkill, hero500Vs50Order: order, sprintEvents: resSprint.events, postSprintOrder: order2.slice(0, 8) };
}

// --- 4. Her oynanabilir aktif yetenek için gerçek Battle yürütme + soloPvp vs tooltip denetimi ---
function makeHeroUnit(cls, pKey, skillId, lvl = 65, extra = {}) {
  const p = newPlayer({ name: 'TestHero', faction: 'sancak', cls }, NOW);
  p.tut.end = 'skip';
  p.lvl = lvl;
  if (lvl >= PATH.level && pKey) p.heroes.h0.path = pKey;
  const skList = [...new Set([BASIC[cls], skillId])];
  const base = heroUnit(p, 'h0');
  const reqWt = SKILLS[skillId]?.fx?.find(f => f.wt)?.wt?.k;
  const mpc = {};
  for (const k of skList) {
    const c = SKILLS[k] ? mpCost(mpBase(SKILLS[k]), lvl) : 0;
    if (c) mpc[k] = c;
  }
  return {
    ...base,
    key: `test_${cls}`, name: `TestHero`, cls, specPath: pKey || base.specPath, lvl, side: 'A', pos: 0,
    hp: 6000, maxHp: 6000, mp: 1000, maxMp: 1000,
    atk: cls === 'mage' ? 120 : 500, mag: (cls === 'mage' || cls === 'priest') ? 500 : 0,
    def: 200, spd: 100, crit: 0, critDmg: 1.5, pen: 0, res: {},
    wt: reqWt || base.wt, wty: '',
    skills: skList, mpc,
    mods: {}, ...extra,
  };
}

function makeDummyFoe(extra = {}) {
  return {
    key: 'dummy_b', name: 'Dummy', cls: 'warrior', specPath: 'sur', lvl: 65, side: 'B', pos: 0,
    hp: 10000, maxHp: 10000, mp: 1000, maxMp: 1000,
    atk: 50, mag: 0, def: 400, spd: 100, crit: 0, critDmg: 1.5,
    res: {}, pen: 0, wt: 'sword', wty: '', mpr: 5, mpc: {},
    skills: [BASIC.warrior], mods: {}, ...extra,
  };
}

const skillExecutionTests = [];
for (const inv of skillInventory) {
  if (!inv.reachable || inv.type !== 'active') continue;
  const s = SKILLS[inv.id];
  const cls = inv.cls || (PATHS[inv.path]?.cls) || 'warrior';
  const pKey = inv.path || Object.keys(PATHS).find(k => PATHS[k].cls === cls);
  const runCase = (isPvp, setupExtra = {}, foeExtra = {}) => {
    const a = makeHeroUnit(cls, pKey, inv.id, 65, setupExtra);
    const ally = (!isPvp && (s.target === 'ally' || s.target === 'allies' || s.target === 'dead'))
      ? { ...makeHeroUnit(cls, pKey, BASIC[cls], 65), key: 'ally2', name: 'Ally2', pos: 1, maxHp: 6000 }
      : null;
    const party = ally ? [a, ally] : [a];
    const baseFoeExtra = isPvp ? { cls: 'warrior', ...foeExtra } : { cls: null, specPath: null, ...foeExtra };
    const foe = makeDummyFoe(baseFoeExtra);
    const foe2 = (!isPvp && s.target === 'all') ? { ...makeDummyFoe(baseFoeExtra), key: 'dummy_b2', name: 'Dummy2', pos: 1 } : null;
    const waves = [foe2 ? [foe, foe2] : [foe]];
    const bt = new Battle({
      party, waves, seed: 302000001, turnCap: isPvp ? ARENA.turnCap : 400,
      lead: !isPvp, v: ENGINE_V, drawOnCap: isPvp,
    });
    if (setupExtra.hp) bt.units.find(u => u.name === a.name).hp = setupExtra.hp;
    if (ally) {
      const au = bt.units.find(u => u.name === 'Ally2');
      if (s.target === 'dead') { au.hp = 0; au.alive = false; }
      else au.hp = 2000;
    }
    let st = bt.advance();
    let actor = bt.get(st.pending);
    while (!st.over && actor && actor.name !== a.name) {
      const bSk = actor.skills[0].id;
      const t = bt.targetsFor(actor, bSk)[0];
      st = bt.advance([bSk, t]);
      actor = st.over ? null : bt.get(st.pending);
    }
    if (!actor || st.over) return { ok: false, dmgSum: 0, healSum: 0, stApplied: [], rawFx: [] };
    if (setupExtra.hp) actor.hp = Math.min(actor.hp, setupExtra.hp);
    const mpBefore = actor.mp;
    const tgts = bt.targetsFor(actor, inv.id);
    if (!bt.usable(actor, inv.id).includes(inv.id) || tgts.length === 0) {
      return { ok: false, reason: 'not-usable-or-no-target', dmgSum: 0, healSum: 0, stApplied: [], rawFx: [] };
    }
    const castRes = bt.advance([inv.id, tgts[0]]);
    const skEv = (castRes.events || []).find(e => e.t === 'skill') || {};
    const dmgSum = (skEv.fx || []).filter(f => f.k === 'dmg' || f.k === 'det').reduce((acc, f) => acc + (f.amt || 0), 0);
    const healSum = (skEv.fx || []).filter(f => f.k === 'heal').reduce((acc, f) => acc + (f.amt || 0), 0);
    const stApplied = (skEv.fx || []).filter(f => f.k === 'st').map(f => ({ u: f.u, s: f.s, t: f.t, n: f.n, sh: f.sh, v: f.v }));
    return {
      ok: !!skEv.skill,
      soloPvpActive: bt.soloPvp(),
      mpCostActual: mpBefore - (skEv.mp ?? actor.mp),
      mpCostExpected: mpCost(mpBase(s), 65),
      dmgSum,
      healSum,
      stApplied,
      rawFx: skEv.fx || [],
    };
  };

  // Temel PvE ve solo PvP Arena farkını ölç (self/ally şifa testinde canı yarılı başlat)
  const needsLowHp = s.target === 'self' || s.fx?.some(f => f.k === 'heal');
  const pve = runCase(false, needsLowHp ? { hp: 3000 } : {});
  const pvp = inv.soloPvpAllowed ? runCase(true, needsLowHp ? { hp: 3000 } : {}) : null;
  const pveInPvpBlock = s.pve ? runCase(true, needsLowHp ? { hp: 3000 } : {}) : null;

  // Özel etki uyuşmazlığı kontrolü: açıklanan vs gerçekleşen
  const notes = [];
  const pvpRatio = (pve.dmgSum > 0 && pvp && pvp.dmgSum > 0) ? +(pvp.dmgSum / pve.dmgSum).toFixed(4) : null;
  const pvpHealRatio = (pve.healSum > 0 && pvp && pvp.healSum > 0) ? +(pvp.healSum / pve.healSum).toFixed(4) : null;
  if (s.fx?.some(f => f.s === 'spdUp' || f.s === 'spdDown')) notes.push('NO_OP_SPEED_EFFECT');
  if (pvpRatio !== null && Math.abs(pvpRatio - 1) > 0.02) notes.push(`SOLO_PVP_DMG_MULT_${pvpRatio}`);
  if (pvpHealRatio !== null && Math.abs(pvpHealRatio - 1) > 0.02) notes.push(`SOLO_PVP_HEAL_MULT_${pvpHealRatio}`);
  if (s.fx?.some(f => f.k === 'dmg') && !inv.descTr.includes('%') && !inv.descTr.includes('×')) notes.push('TOOLTIP_MISSING_MULT');
  if (pve.ok && pve.mpCostActual !== pve.mpCostExpected) notes.push(`MP_MISMATCH_${pve.mpCostActual}_VS_${pve.mpCostExpected}`);

  skillExecutionTests.push({
    id: inv.id, name: inv.name, nameEn: tr(inv.name), cls, path: inv.path, tree: inv.tree,
    elem: s.elem || null, cd: s.cd || 0, mpBase: mpBase(s),
    descTr: inv.descTr, descEn: tr(inv.descTr),
    pve: { ok: pve.ok, dmg: pve.dmgSum, heal: pve.healSum, st: pve.stApplied, mpCost: pve.mpCostActual },
    pvp: pvp ? { ok: pvp.ok, soloPvp: pvp.soloPvpActive, dmg: pvp.dmgSum, heal: pvp.healSum, st: pvp.stApplied } : null,
    pveInPvpBlocked: pveInPvpBlock ? !pveInPvpBlock.ok : null,
    pvpRatio, pvpHealRatio, notes,
  });
}

// --- 5. MAGE_AC_IGNORE = 0.8 + Element/Direnç + Yoldaş (Ahır) gerçek savaş testleri ---
function testCombatMechanics() {
  const stepOne = (uExtra, fExtra, skId) => {
    const bt = new Battle({ party: [uExtra], waves: [[fExtra]], seed: 303000001, turnCap: 10, lead: true, v: ENGINE_V });
    const s0 = bt.advance();
    const u = bt.get(s0.pending);
    const tgt = bt.targetsFor(u, skId)[0];
    return bt.advance([skId, tgt]).events.find(e => e.t === 'skill').fx.find(f => f.k === 'dmg');
  };
  const defSweep = [0, 200, 500, 1000, 2000].map(defVal => {
    const ew = stepOne(makeHeroUnit('warrior', 'yaran', BASIC.warrior, 65, { atk: 500, mag: 0, crit: 0 }), makeDummyFoe({ def: defVal }), BASIC.warrior);
    const em = stepOne(makeHeroUnit('mage', 'alaz', BASIC.mage, 65, { atk: 0, mag: 500, crit: 0 }), makeDummyFoe({ def: defVal }), BASIC.mage);
    return { defVal, warriorBasicDmg: ew.amt, mageBasicDmg: em.amt, mageToWarriorRatio: +(em.amt / ew.amt).toFixed(4) };
  });

  // Ahır yoldaşlarının (Faction asymmetry & Lv.65 Savaşçı vs Büyücü) savaşta petMove etkisi
  const petTests = {};
  for (const [petId, C] of Object.entries(COMPANIONS)) {
    const pStats10 = statsAt(petId, 10);
    const runClass = cls => {
      const atk = cls === 'mage' ? 120 : 600, mag = cls === 'mage' ? 600 : cls === 'priest' ? 500 : 0;
      const uSpec = makeHeroUnit(cls, Object.keys(PATHS).find(k => PATHS[k].cls === cls), BASIC[cls], 65, {
        atk, mag, hp: 5000, maxHp: 5000,
        pet: { id: petId, name: C.name, lv: 10, ...C.skill },
      });
      const foeSpec = makeDummyFoe({ hp: 30000, maxHp: 30000, def: 300 });
      const bt = new Battle({ party: [uSpec], waves: [[foeSpec]], seed: 304000001, turnCap: 20, lead: true, v: ENGINE_V });
      const petEvents = [];
      let st = bt.advance();
      for (let t = 0; t < 16 && !st.over; t++) {
        const actor = bt.get(st.pending);
        const sk = actor.skills[0].id;
        const tgt = bt.targetsFor(actor, sk)[0];
        st = bt.advance([sk, tgt]);
        for (const e of st.events || []) if (e.t === 'pet') petEvents.push({ turn: bt.turn, fx: e.fx });
      }
      return petEvents;
    };
    petTests[petId] = {
      faction: C.faction, lvReq: C.lvReq, cost: C.cost, skill: C.skill, lv10PassiveStats: pStats10,
      warriorPetFx: runClass('warrior'),
      magePetFx: runClass('mage'),
    };
  }
  return { defSweep, petTests };
}

// --- 6. Otacı / Büyübozan PvP Arena calm + yarış disiplini + gerçek Arena setupOf pve:true sızıntı kontrolü ---
const { setupOf } = await loadShared('modes');
const { rng } = await loadShared('rng');
function testHealerArenaBehavior() {
  const mkSpecPlayer = (pKey, cls, filterPvp = true) => {
    const p = newPlayer({ name: 'Test' + pKey, faction: 'sancak', cls }, NOW);
    p.tut.end = 'skip'; p.lvl = 65;
    apply(p, { type: 'path.choose', path: pKey }, { now: NOW });
    const h = p.heroes.h0;
    for (const t of specTrees(cls, pKey)) h.tree[t] = 60;
    h.pts[cls === 'priest' ? 'int' : 'str'] = 150; h.pts.vit = 42;
    fixLoadout(p, 'h0');
    if (filterPvp) h.act = h.act.filter(id => soloPvpSkill(SKILLS[id]));
    const u = heroUnit(p, 'h0'); u.ai = true;
    return { p, u };
  };
  const otaci = mkSpecPlayer('otaci', 'priest', true).u;
  const sur = { ...mkSpecPlayer('sur', 'warrior', true).u, side: 'B', key: 'foe_sur' };
  const res = autoPlay({ party: [otaci], waves: [[sur]], seed: 305000001, turnCap: ARENA.turnCap, drawOnCap: true, lead: false, v: ENGINE_V });

  // Gerçek apply('battle.start', { mode: 'arena' }) ile pve:true yetenekler Meydan setup'ına sızıyor mu?
  const realArenaLeak = {};
  for (const pKey of ['otaci', 'bozan']) {
    const { p } = mkSpecPlayer(pKey, 'priest', false);
    const env = { now: NOW, rand: rng(305000100), dev: false };
    p.arena.opp = [{ id: -1, name: 'FoeSur', rating: 1000, faction: 'ocak', units: [{ ...sur, id: 1 }] }];
    apply(p, { type: 'battle.start', mode: 'arena', opp: 0 }, env);
    const st = setupOf(p.battle);
    const unitSkills = st.party[0].skills;
    const pveSkillsInArenaSetup = unitSkills.filter(id => SKILLS[id]?.pve);
    const bt = new Battle(st);
    bt.advance();
    const u0 = bt.units.find(x => x.side === 'A');
    const mpcMatches = Object.entries(u0.mpc || {}).map(([k, v]) => [k, v, mpCost(mpBase(SKILLS[k]), 65), v === mpCost(mpBase(SKILLS[k]), 65)]);
    realArenaLeak[pKey] = {
      hAct: p.heroes.h0.act,
      arenaSetupSkills: unitSkills,
      pveSkillsInArenaSetup,
      usableOnTurn1: bt.usable(u0),
      mpcMatches,
    };
  }
  return { winner: res.summary.winner, turns: res.summary.turns, otaciHpFrac: res.summary.hpFrac, otaciSkillsUsed: otaci.skills, realArenaLeak };
}

const out = {
  meta: {
    gitHead: shaCmd,
    engineV: ENGINE_V,
    SPEED_OFF,
    ARENA_TURN_CAP: ARENA.turnCap,
    LOADOUT_ACTIVES,
    totalSkills: Object.keys(SKILLS).length,
    playableActiveTested: skillExecutionTests.length,
    unreachablePlayerSkillsCount: unreachableSkills.length,
    missingEnSkillsCount: missingEnSkills.length,
    speedRefsCount: speedRefs.length,
  },
  unreachableSkills,
  pathKitAudit,
  speedRefs,
  missingEnSkills,
  speedOffTest: testSpeedOff(),
  combatMechanics: testCombatMechanics(),
  healerArenaSample: testHealerArenaBehavior(),
  skillExecutionTests,
  heroProgressionAudit: heroAudit,
};

const outPath = path.join(OUT_DIR, '02a_yetenek_ve_formul.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

console.log(JSON.stringify({
  outPath,
  meta: out.meta,
  unreachableIds: unreachableSkills.map(x => `${x.id}(${x.reason})`),
  speedOffOrder: out.speedOffTest.hero500Vs50Order,
  defSweep: out.combatMechanics.defSweep,
  pvpDividers: skillExecutionTests.filter(x => x.pvpRatio !== null && Math.abs(x.pvpRatio - 1) > 0.02).map(x => [x.id, x.pve.dmg, x.pvp.dmg, x.pvpRatio]),
  pvpHealDividers: skillExecutionTests.filter(x => x.pvpHealRatio !== null && Math.abs(x.pvpHealRatio - 1) > 0.02).map(x => [x.id, x.pve.heal, x.pvp.heal, x.pvpHealRatio]),
  petCompareLv10: Object.entries(out.combatMechanics.petTests).map(([k, v]) => [k, v.faction, v.lv10PassiveStats, 'w:', v.warriorPetFx[0]?.fx, 'm:', v.magePetFx[0]?.fx]),
}, null, 2));
