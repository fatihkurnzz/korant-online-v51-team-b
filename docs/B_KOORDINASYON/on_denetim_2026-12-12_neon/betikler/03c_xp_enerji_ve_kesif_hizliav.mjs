#!/usr/bin/env node
// Adım 3c: XP kademeleri (40/36/32/28 ±1, Bronz %13), seviye atlamada +120 tavansız enerji,
// Keşif kısa süre avantajı, Hızlı Av & Token, 10 günlük görev vs 7/10 toplu ödül vs 10/10 başarım,
// günlük birikmeyen ücretsiz Çark, Koleksiyon kilometre taşları, Çevrimiçi ödüller ve kaldırılan sistemler.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi');
fs.mkdirSync(OUT_DIR, { recursive: true });

const load = n => import(pathToFileURL(path.join(OYUN, 'shared', `${n}.js`)));
const CONTENT = await load('content');
const MODES = await load('modes');
const STATE = await load('state');
const GAME = await load('game');
const WORLD = await load('world');
const KESIF = await load('kesif');
const KESIFOPS = await load('kesifops');
const META = await load('meta');
const COLL = await load('collection');
const ITEMS = await load('items');
const { rng } = await load('rng');
const { MemoryStore } = await load('memstore');

const NOW = Date.parse('2026-12-12T12:00:00+03:00');
const DAY_MS = 86400000;

// --- 1. XP Egrisi, 4 Premium Kademesi & Bronz %13 ---
const xpTable = [];
let totalXpTo65 = 0;
for (let L = 1; L < CONTENT.GAME.maxLevel; L++) {
  const n = CONTENT.xpNeed(L);
  totalXpTo65 += n;
  if ([1, 10, 20, 30, 40, 50, 60, 64].includes(L)) xpTable.push({ lvl: L, xpNeed: n });
}
const premiumXpTiers = CONTENT.PREMIUM.map((x, idx) => ({
  tier: idx, name: x.name, xpBonusPct: +(x.xp * 100).toFixed(1), akceBonusPct: +(x.akce * 100).toFixed(1),
  dropBonusPct: +(x.drop * 100).toFixed(1), yakutCost: x.cost || 0,
}));
assert.equal(CONTENT.PREMIUM[1].xp, 0.13, 'Bronz XP %13 sabit olmali');

// --- 2. Seviye Atlamada +120 Tavansiz Enerji (KATKI_CATISMASI) ---
const levelUpEnergyTests = [];
for (const [label, startEnergy, levelsToGain] of [
  ['low_energy_1lvl', 20, 1],
  ['at_cap_120_1lvl', CONTENT.ENERGY.max, 1],
  ['over_cap_200_1lvl', 200, 1],
  ['multi_level_2lvl_at_cap', CONTENT.ENERGY.max, 2],
]) {
  const p = STATE.newPlayer({ name: 'EnergyHero', faction: 'sancak', cls: 'warrior' }, NOW);
  p.tut.end = 'skip'; p.lvl = 10; p.xp = 0; p.energy = startEnergy;
  let xpGrant = 0;
  for (let i = 0; i < levelsToGain; i++) xpGrant += CONTENT.xpNeed(10 + i);
  const out = { xp: 0, levels: 0 };
  MODES.addXp(p, xpGrant, out);
  levelUpEnergyTests.push({
    label,
    startEnergy,
    levelsGained: out.levels,
    endEnergy: p.energy,
    deltaEnergy: p.energy - startEnergy,
    expectedDelta: 120 * out.levels,
    exceededCap120: p.energy > CONTENT.ENERGY.max,
  });
  assert.equal(p.energy - startEnergy, 120 * out.levels);
}

// --- 3. Kesif Kisa Sure Avantaji ve Hizli Av Sozlesmesi ---
const pKesif = STATE.newPlayer({ name: 'KesifHero', faction: 'sancak', cls: 'warrior' }, NOW);
pKesif.tut.end = 'skip'; pKesif.lvl = 65; pKesif.stages['4-24'] = 3;
const kesifDurations = Object.entries(KESIF.KESIF.durs).map(([dur, spec]) => {
  const hrs = spec.ms / 3600000;
  const rFree = KESIFOPS.kesifReward(pKesif, dur, 1);
  const rPrem = KESIFOPS.kesifReward(pKesif, dur, KESIF.KESIF.premMult);
  return {
    dur, hours: hrs, weight: spec.w, premOnly: !!spec.prem,
    freeXpTotal: rFree.xp, freeAkceTotal: rFree.akce,
    freeXpPerHour: +(rFree.xp / hrs).toFixed(2), freeAkcePerHour: +(rFree.akce / hrs).toFixed(2),
    premXpPerHour: +(rPrem.xp / hrs).toFixed(2), premAkcePerHour: +(rPrem.akce / hrs).toFixed(2),
  };
});

// Hızlı Av + Token sözleşmesi
const havAudit = (() => {
  const p = STATE.newPlayer({ name: 'HavHero', faction: 'sancak', cls: 'warrior' }, NOW);
  p.tut.end = 'skip'; p.lvl = 65;
  for (let z = 1; z <= 4; z++) for (let n = 1; n <= 25; n++) p.stages[`${z}-${n}`] = 3;
  // Üst düzey eşya ver ki 4-24 güvenilir geçilsin
  const bots = LOAD_OR_FIND();
  function LOAD_OR_FIND() { return null; }
  return null;
})();
// Gercek guclu oyuncu ile quick.info / quick.run / quick.skip testi
const { botPlayer } = await load('bots');
const havChecks = {};
{
  const bp = botPlayer(381000001, 65, 0.9, 'sancak');
  delete bp.bot; bp.tut.end = 'skip';
  for (let z = 1; z <= 4; z++) for (let n = 1; n <= 25; n++) bp.stages[`${z}-${n}`] = 3;
  bp.energy = 500; bp.avTok = 2;
  bp.premium = { tier: 3, until: NOW + 10 * DAY_MS };
  bp.daily.day = CONTENT.dayKey(NOW);
  const info0 = GAME.apply(bp, { type: 'quick.info' }, { now: NOW, rand: rng(381000002) });
  const run1 = GAME.apply(bp, { type: 'quick.run', stage: info0.stage }, { now: NOW, rand: rng(381000003) });
  // Bekleme varken tekrar koşu reddedilmeli
  let secondRunErr = null;
  try { GAME.apply(bp, { type: 'quick.run', stage: info0.stage }, { now: NOW + 1000, rand: rng(381000004) }); } catch (e) { secondRunErr = e.code; }
  // Premium ücretsiz skip hakkı 3/gün
  const sk1 = GAME.apply(bp, { type: 'quick.skip', via: 'prem' }, { now: NOW + 2000, rand: rng(381000005) });
  // Bekleme yokken skip token/hak yakmamalı
  let noCdErr = null;
  try { GAME.apply(bp, { type: 'quick.skip', via: 'tok' }, { now: NOW + 2000, rand: rng(381000006) }); } catch (e) { noCdErr = e.code; }
  // Ertesi gün ücretsiz hak (3/gün) sıfırlanır, birikmez
  GAME.apply(bp, { type: 'quick.info' }, { now: NOW + DAY_MS, rand: rng(381000007) });
  const freeNextDay = CONTENT.dayKey(NOW + DAY_MS) === bp.daily.day ? KESIF.havFreeLeft(bp, 3) : null;
  havChecks.probeCount = KESIF.HAV.probes;
  havChecks.cdSec = KESIF.HAV.cdMs / 1000;
  havChecks.premFreePerDay = KESIF.HAV.premFree;
  havChecks.tokenCap = CONTENT.HIZLI_AV_JETON.tavan;
  havChecks.targetStage = info0.stage;
  havChecks.infoOk = info0.ok;
  havChecks.firstRunWin = run1.win;
  havChecks.cdBlockedErr = secondRunErr;
  havChecks.skipViaPremLeft = sk1.free;
  havChecks.skipNoCdErr = noCdErr;
  havChecks.tokenAfterFailedSkip = bp.avTok;
  havChecks.nextDayPremFreeNonStacking = freeNextDay;
}

// --- 4. 10 Gunluk Gorev, 7/10 Toplu Odul, Ayri 10/10 Basarim & Hızlı Av Token Tavani ---
const dailyQuestAudit = {};
{
  const p = STATE.newPlayer({ name: 'QuestHero', faction: 'sancak', cls: 'warrior' }, NOW);
  p.tut.end = 'skip'; p.lvl = 65; p.daily.day = CONTENT.dayKey(NOW);
  // Bütün günlük sayaçları tam doldur (bump -> p.daily.q[q.key])
  p.daily.q = {};
  for (const q of CONTENT.QUESTS) p.daily.q[q.key] = q.need;
  // İlk 7 görevi al
  for (let i = 0; i < 7; i++) GAME.apply(p, { type: 'quest.claim', id: CONTENT.QUESTS[i].id }, { now: NOW, rand: rng(382000001 + i) });
  const bonus7 = GAME.apply(p, { type: 'quest.bonus' }, { now: NOW, rand: rng(382000010) });
  const achAfter7 = { dailyBonus: p.ach?.c?.dailyBonus || 0, dailyAll: p.ach?.c?.dailyAll || 0, avTok: p.avTok, avTokCap: bonus7.avTokCap };
  // Kalan 3 görevi al (8, 9, 10) -> 10/10 dailyAll tetiklenmeli!
  for (let i = 7; i < 10; i++) GAME.apply(p, { type: 'quest.claim', id: CONTENT.QUESTS[i].id }, { now: NOW, rand: rng(382000011 + i) });
  const achAfter10 = { dailyBonus: p.ach?.c?.dailyBonus || 0, dailyAll: p.ach?.c?.dailyAll || 0 };
  // Token tavanını (tavan=5) test et
  p.avTok = CONTENT.HIZLI_AV_JETON.tavan;
  p.daily.qdone = {};
  for (let i = 0; i < 7; i++) GAME.apply(p, { type: 'quest.claim', id: CONTENT.QUESTS[i].id }, { now: NOW, rand: rng(382000030 + i) });
  const bonusAtCap = GAME.apply(p, { type: 'quest.bonus' }, { now: NOW, rand: rng(382000040) });

  dailyQuestAudit.totalQuests = CONTENT.QUESTS.length;
  dailyQuestAudit.bonusNeed = CONTENT.QUEST_BONUS_NEED;
  dailyQuestAudit.achAfter7QuestsAndBonus = achAfter7;
  dailyQuestAudit.achAfter10Quests = achAfter10;
  dailyQuestAudit.bonusAtAvTokCap = { avTok: bonusAtCap.avTok, avTokCap: bonusAtCap.avTokCap, avTokNow: bonusAtCap.avTokNow };
}

// --- 5. Gunluk Birikmeyen Ucretsiz Cark (WHEEL_FREE) & Reklam Kapali ---
const wheelAudit = {};
{
  const p = STATE.newPlayer({ name: 'WheelHero', faction: 'sancak', cls: 'warrior' }, NOW);
  p.tut.end = 'skip'; p.lvl = 30;
  // Çanta dolu iken hak yanmamalı
  while (p.items.length < CONTENT.BAG_LIMIT) p.items.push({ id: p.nextItem++, b: 'w:sword:0', g: 0, p: 0 });
  let bagFullErr = null;
  try { GAME.apply(p, { type: 'wheel.spin', k: 'free' }, { now: NOW, rand: rng(383000001) }); } catch (e) { bagFullErr = e.code; }
  const leftAfterBagErr = CONTENT.freeSpinLeft(p);
  // Çantayı boşalt ve spin at
  p.items = [];
  const s1 = GAME.apply(p, { type: 'wheel.spin', k: 'free' }, { now: NOW, rand: rng(383000002) });
  let secondSameDayErr = null;
  try { GAME.apply(p, { type: 'wheel.spin', k: 'free' }, { now: NOW + 1000, rand: rng(383000003) }); } catch (e) { secondSameDayErr = e.code; }
  // 5 gün atla -> birikme var mı? (1 olmalı, 5 değil)
  GAME.apply(p, { type: 'ping' }, { now: NOW + 5 * DAY_MS, rand: rng(383000004) });
  const leftAfter5Days = CONTENT.freeSpinLeft(p);
  let adSpinErr = null;
  try { GAME.apply(p, { type: 'wheel.spin', k: 'ad' }, { now: NOW + 5 * DAY_MS, rand: rng(383000005) }); } catch (e) { adSpinErr = e.code; }

  wheelAudit.dailyFreeQuota = CONTENT.WHEEL_FREE.perDay;
  wheelAudit.bagFullErr = bagFullErr;
  wheelAudit.leftAfterBagErr = leftAfterBagErr;
  wheelAudit.firstSpinOk = !!s1.free;
  wheelAudit.secondSameDayErr = secondSameDayErr;
  wheelAudit.leftAfter5SkippedDays = leftAfter5Days;
  wheelAudit.adSpinErr = adSpinErr;
}

// --- 6. Koleksiyon Kilometre Taslari & Erisilebilirlik Kontrolu ---
const collectionAudit = {};
{
  const p = STATE.newPlayer({ name: 'CollHero', faction: 'sancak', cls: 'warrior' }, NOW);
  const allBases = ITEMS.allBases();
  for (const b of allBases) {
    COLL.recordCollection(p, { b, g: ITEMS.gradeOf(b, b.startsWith('u:') ? ITEMS.G_UNIQUE : 0) });
  }
  const maxCounts = COLL.collectionCounts(p);
  const rewardsCheck = COLL.COLLECTION_REWARDS.map(r => ({
    id: r.id, track: r.track, need: r.need, maxPossible: maxCounts[r.track],
    achievable: maxCounts[r.track] >= r.need,
    give: r.give,
  }));
  // Tekrarlı eşya sayılmamalı
  const before = COLL.collectionCounts(p);
  COLL.recordCollection(p, { b: 'w:sword:0', g: 0 });
  const afterDup = COLL.collectionCounts(p);
  // Claim + replay
  const firstClaim = GAME.apply(p, { type: 'collection.claim', id: COLL.COLLECTION_REWARDS[0].id }, { now: NOW, rand: rng(384000001) });
  let replayErr = null;
  try { GAME.apply(p, { type: 'collection.claim', id: COLL.COLLECTION_REWARDS[0].id }, { now: NOW, rand: rng(384000002) }); } catch (e) { replayErr = e.code; }

  collectionAudit.totalAllBases = allBases.length;
  collectionAudit.maxCounts = maxCounts;
  collectionAudit.rewards = rewardsCheck;
  collectionAudit.dupIgnored = before.all === afterDup.all;
  collectionAudit.firstClaimOk = !!firstClaim.id;
  collectionAudit.replayErr = replayErr;
}

// --- 7. Cevrimici Oduller (KATKI_CATISMASI) & Kaldirilan Sistemler ---
const onlineAudit = {};
{
  const p = STATE.newPlayer({ name: 'OnlineHero', faction: 'sancak', cls: 'warrior' }, NOW);
  p.tut.end = 'skip'; p.lvl = 30;
  // Büyük tek atlama Online.gapMs (60s?) ile kırpılmalı
  GAME.apply(p, { type: 'online.tick' }, { now: NOW, rand: rng(385000001) });
  const t2 = GAME.apply(p, { type: 'online.tick' }, { now: NOW + 10 * 60000, rand: rng(385000002) });
  // Sırasız step-1 erken denemesi
  let outOfOrderErr = null;
  try { GAME.apply(p, { type: 'online.claim', i: 1 }, { now: NOW + 10 * 60000, rand: rng(385000003) }); } catch (e) { outOfOrderErr = e.code; }
  // Doğru adım 0'ı 5 tick ile doldur
  let cur = NOW + 10 * 60000;
  for (let k = 0; k < 10; k++) { cur += META.ONLINE.gapMs; GAME.apply(p, { type: 'online.tick' }, { now: cur, rand: rng(385000010 + k) }); }
  const c0 = GAME.apply(p, { type: 'online.claim', i: 0 }, { now: cur, rand: rng(385000030) });
  onlineAudit.stepsCount = META.ONLINE.steps.length;
  onlineAudit.gapMs = META.ONLINE.gapMs;
  onlineAudit.cappedMsAfter10MinJump = t2.ms;
  onlineAudit.outOfOrderErr = outOfOrderErr;
  onlineAudit.step0Claimed = c0.i === 0;
  onlineAudit.dailyChestBumped = p.daily.chest;
}

const removedHandlersCheck = {};
{
  const store = new MemoryStore();
  const p = STATE.newPlayer({ name: 'OldClient', faction: 'sancak', cls: 'warrior' }, NOW);
  p.tut.end = 'skip'; p.lvl = 65; p.ofc = { at: NOW - DAY_MS * 10 }; p.mastery = { a: 5 };
  const { id: pid } = await store.create('tok_old', p);
  for (const type of ['ofc.claim', 'idle.collect', 'mastery.up', 'mastery.reset', 'rank.claim']) {
    try {
      await WORLD.dispatch(store, pid, { type }, { now: NOW, rand: rng(386000001) });
      removedHandlersCheck[type] = 'UNEXPECTED_OK';
    } catch (e) {
      removedHandlersCheck[type] = e.code;
    }
  }
}

const out = {
  meta: { maxLevel: CONTENT.GAME.maxLevel, totalXpTo65, xpCurveId: CONTENT.XP_CURVE_ID },
  xpTable,
  premiumXpTiers,
  levelUpEnergyTests,
  kesifDurations,
  havChecks,
  dailyQuestAudit,
  wheelAudit,
  collectionAudit,
  onlineAudit,
  removedHandlersCheck,
};

const outPath = path.join(OUT_DIR, '03c_xp_enerji_kesif.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
