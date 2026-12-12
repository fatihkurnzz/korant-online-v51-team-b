#!/usr/bin/env node
// Adım 4a: Tüm gerçek savaş/etkinliklerin yaşam döngüsü (giriş, hak/enerji tüketimi, yenilgi, çekilme, yeniden giriş, ödül/ilerleme tutarlılığı)
// + eski/yanlış işlem kimliğiyle (stale/wrong ID) tekrar gönderim denetimi + Pazar T7+10 fairValue/tavan kontrolü.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik');
fs.mkdirSync(OUT_DIR, { recursive: true });

const load = n => import(pathToFileURL(path.join(OYUN, 'shared', `${n}.js`)));
const CONTENT = await load('content');
const STATE = await load('state');
const GAME = await load('game');
const WORLD = await load('world');
const BATTLE = await load('battle');
const MODES = await load('modes');
const GUARD = await load('guard');
const NOBET = await load('nobet');
const COOP = await load('coop');
const HISAR = await load('hisar');
const HISAROPS = await load('hisarops');
const BASKIN = await load('baskin');
const CLAN = await load('clan');
const AHIR = await load('ahir');
const HAN = await load('han');
const ZAFER = await load('zafer');
const DESTAN = await load('destan');
const BALIK = await load('balik');
const KESIF = await load('kesif');
const ANAGOREV = await load('anagorev');
const COLL = await load('collection');
const META = await load('meta');
const ITEMS = await load('items');
const { botPlayer } = await load('bots');
const { rng } = await load('rng');
const { MemoryStore } = await load('memstore');

// Cumartesi 12:00 UTC+3 (Baskın + Gök Yarığı açık; Hisar penceresi ayrıca test edilir)
const SAT_NOON = Date.parse('2026-12-12T12:00:00+03:00');
const DAY_MS = 86400000;
const HOUR_MS = 3600000;

function seedP(seed, lvl, faction = 'sancak', q = 0.9) {
  const b = botPlayer(seed, lvl, q, faction);
  delete b.bot;
  b.tut = { s: 0, end: 'skip', f: {}, sv: 2 };
  b.akce = 500000;
  b.yakut = 5000;
  b.san = 5000;
  b.sanTop = 5000;
  b.energy = 120;
  b.seals = 10;
  b.stones = [50, 50, 50];
  b.charms = 10;
  b.embers = 10;
  b.toz = 5000;
  b.createdAt = SAT_NOON - 30 * DAY_MS;
  for (let z = 1; z <= 4; z++) for (let n = 1; n <= 25; n++) b.stages[`${z}-${n}`] = 3;
  return b;
}

async function tryAct(store, pid, action, env) {
  try {
    const res = await WORLD.dispatch(store, pid, action, env);
    return { ok: true, result: res.result, state: res.state };
  } catch (e) {
    return { ok: false, code: e.code || 'err', message: e.message, info: e.info || null, status: e.status || null };
  }
}

async function createHero(store, tok, opts = {}) {
  const p = opts.bot
    ? seedP(opts.seed || 350000001, opts.lvl || 65, opts.faction || 'sancak', opts.q ?? 0.9)
    : STATE.newPlayer({ name: opts.name || 'TestHero', faction: opts.faction || 'sancak', cls: opts.cls || 'warrior' }, opts.now || SAT_NOON);
  if (!opts.bot) {
    p.tut = { s: 0, end: 'skip', f: {}, sv: 2 };
    p.createdAt = (opts.now || SAT_NOON) - 30 * DAY_MS;
    if (opts.lvl) p.lvl = opts.lvl;
    if (opts.akce !== undefined) p.akce = opts.akce;
  }
  const { id } = await store.create(tok, p);
  return id;
}

async function playBlindBattle(store, pid, b, now, randSeed, earlyAbandon = false) {
  const bt = new BATTLE.Battle(MODES.setupOf(b));
  let rr = bt.advance();
  let i = 0;
  let t = now;
  while (!rr.over) {
    if (earlyAbandon && i >= 1) {
      return await tryAct(store, pid, { type: 'battle.abandon', id: b.id }, { now: t, rand: rng(randSeed + 9000 + i), kor: 1, rules: 'v51' });
    }
    const c = bt.autoChoice();
    const actRes = await tryAct(store, pid, { type: 'battle.act', id: b.id, i, c }, { now: t, rand: rng(randSeed + i), kor: 1, rules: 'v51' });
    if (!actRes.ok) return { ...actRes, stage: 'act', step: i };
    rr = bt.advance(c, actRes.result.nz);
    i++;
    t += 3000;
  }
  const sum = bt.summary();
  // minBattleMs eşiğini rahat geçecek kadar bekle
  t += Math.max(5000, sum.turns * 3000);
  const fin = await tryAct(store, pid, { type: 'battle.finish', id: b.id }, { now: t, rand: rng(randSeed + 50000), kor: 1, rules: 'v51' });
  return { ...fin, turns: sum.turns, winner: sum.winner, finishNow: t, b };
}

const report = {
  sha: '838032c7',
  eventLifecycles: {},
  staleAndWrongIdReplay: {},
  marketFairValueVsMarkov: {},
};

// =========================================================================
// 1. KEŞİF ESKİ / YANLIŞ İŞLEM KİMLİĞİ YENİDEN GÖNDERİMİ + İPTAL/KİLİT
// =========================================================================
{
  const store = new MemoryStore();
  const pid = await createHero(store, 'kesif-bug', { bot: true, seed: 350100001, lvl: 65 });
  const env = (t, i) => ({ now: t, rand: rng(350100100 + i) });

  // 1) İlk keşfi başlat, erken iptal dene -> ödül 0
  const s1 = await tryAct(store, pid, { type: 'kesif.start', dur: 'k1' }, env(SAT_NOON, 1));
  const cancel1 = await tryAct(store, pid, { type: 'kesif.cancel' }, env(SAT_NOON + 60000, 2));

  // 2) Keşif #1'i tamamla ve normal al -> p.kesifGot = { id: 1, ... }
  const s2 = await tryAct(store, pid, { type: 'kesif.start', dur: 'k1' }, env(SAT_NOON + 120000, 3));
  const recAfterStart1 = (await store.byId(pid)).state;
  const k1Id = recAfterStart1.kesif.id;
  // Keşif aktifken savaşa giriş reddedilmeli ('in-kesif')
  const blockedBattle = await tryAct(store, pid, { type: 'battle.start', mode: 'stage', stage: '1-1' }, env(SAT_NOON + 180000, 4));
  const c2 = await tryAct(store, pid, { type: 'kesif.claim', id: k1Id }, env(SAT_NOON + 120000 + 3600000, 5));
  // Aynı keşfi post-claim tekrar gönder -> idempotent result (kesifGot) ama çift ödeme yok
  const recAfterClaim1 = (await store.byId(pid)).state;
  const replayGot = await tryAct(store, pid, { type: 'kesif.claim', id: k1Id }, env(SAT_NOON + 120000 + 3601000, 6));
  const replayWrongPost = await tryAct(store, pid, { type: 'kesif.claim', id: 9999 }, env(SAT_NOON + 120000 + 3602000, 7));

  // 3) KUSUR ÜRETİMİ: Keşif #2 (k4 -> id=2) başlat ve bitir, sonra ESKİ id=1 veya YANLIŞ id=999 ile kesif.claim çağır!
  const tStart2 = SAT_NOON + 120000 + 3700000;
  const s3 = await tryAct(store, pid, { type: 'kesif.start', dur: 'k4' }, env(tStart2, 8));
  const recBeforeBug = (await store.byId(pid)).state;
  const k2Id = recBeforeBug.kesif.id;
  const xpBefore = recBeforeBug.xp;
  const akceBefore = recBeforeBug.akce;
  const tDone2 = tStart2 + 4 * 3600000;
  const staleIdClaim = await tryAct(store, pid, { type: 'kesif.claim', id: k1Id }, env(tDone2, 9));
  const recAfterBug = (await store.byId(pid)).state;

  // 4) Yanlış id=9999 ile de aynı açık keşfi tüketiyor mu? (Keşif #3 -> id=3)
  const tStart3 = tDone2 + 60000;
  await tryAct(store, pid, { type: 'kesif.start', dur: 'k15' }, env(tStart3, 10));
  const rec3Before = (await store.byId(pid)).state;
  const k3Id = rec3Before.kesif.id;
  const akce3Before = rec3Before.akce;
  const wrongIdClaim = await tryAct(store, pid, { type: 'kesif.claim', id: 99999 }, env(tStart3 + 16 * 60000, 11));
  const rec3After = (await store.byId(pid)).state;

  // 5) String 'bozuk' ile de alıyor mu? (Keşif #4 -> id=4)
  const tStart4 = tStart3 + 20 * 60000;
  await tryAct(store, pid, { type: 'kesif.start', dur: 'k15' }, env(tStart4, 12));
  const k4Id = (await store.byId(pid)).state.kesif.id;
  const badTypeClaim = await tryAct(store, pid, { type: 'kesif.claim', id: 'yanlis_kimlik' }, env(tStart4 + 20 * 60000, 13));
  const rec4After = (await store.byId(pid)).state;

  report.staleAndWrongIdReplay.kesif = {
    earlyCancelZeroReward: cancel1.ok && cancel1.result.cancelled === true && (await store.byId(pid)).state.kesif === null,
    blockedBattleWhileKesifActive: blockedBattle.code,
    k1Id,
    claim1IdempotentReplayOk: replayGot.ok && replayGot.result.id === k1Id && (await store.byId(pid)).state.akce === recAfterClaim1.akce,
    postClaimWrongIdErr: replayWrongPost.code,
    staleIdBugReproduced: {
      activeKesifId: k2Id,
      sentStaleId: k1Id,
      callOk: staleIdClaim.ok,
      returnedId: staleIdClaim.result?.id,
      activeKesifAfterCall: recAfterBug.kesif,
      akceDeltaOnStaleId: recAfterBug.akce - akceBefore,
      xpDeltaOnStaleId: recAfterBug.xp - xpBefore,
    },
    wrongNumericIdBugReproduced: {
      activeKesifId: k3Id,
      sentWrongId: 99999,
      callOk: wrongIdClaim.ok,
      returnedId: wrongIdClaim.result?.id,
      akceDeltaOnWrongId: rec3After.akce - akce3Before,
    },
    wrongStringIdBugReproduced: {
      activeKesifId: k4Id,
      sentStringId: 'yanlis_kimlik',
      callOk: badTypeClaim.ok,
      returnedId: badTypeClaim.result?.id,
      kesifGotIdAfter: rec4After.kesifGot?.id,
    },
  };
}

// =========================================================================
// 2. TÜM SAVAŞ & ETKİNLİK KİPLERİ YAŞAM DÖNGÜSÜ
// =========================================================================
// 2a. Sancak Savaşı (banner), Anıt Savaşı (anit), Akın (akin), Avcı Seferi (well), Yeraltı Ocağı (depth), Taş Yemini (yemin), Dünya Baskını (baskin)
{
  const store = new MemoryStore();
  const pid = await createHero(store, 'modes-hero', { bot: true, seed: 350200001, lvl: 65 });
  const env = (t, i) => ({ now: t, rand: rng(350200100 + i), kor: 1, rules: 'v51' });

  // Sancak: giriş -> terk (1 hak tüketir mi?) -> yeni giriş -> tamamlama
  const b0Start = await tryAct(store, pid, { type: 'battle.start', mode: 'banner' }, env(SAT_NOON, 1));
  assert.equal(b0Start.ok, true, 'banner start failed: ' + JSON.stringify(b0Start));
  const dAfterB0 = (await store.byId(pid)).state.daily;
  const b0Abandon = await tryAct(store, pid, { type: 'battle.abandon', id: b0Start.result.battle.id }, env(SAT_NOON + 5000, 2));
  const b1Start = await tryAct(store, pid, { type: 'battle.start', mode: 'banner' }, env(SAT_NOON + 10000, 3));
  const b1Play = await playBlindBattle(store, pid, b1Start.result.battle, SAT_NOON + 12000, 350201000);
  // Aynı savaş ID'sini tekrar bitir + yanlış ID'yi bitir
  const b1ReplayFin = await tryAct(store, pid, { type: 'battle.finish', id: b1Start.result.battle.id }, env(b1Play.finishNow + 1000, 4));
  const b1WrongAct = await tryAct(store, pid, { type: 'battle.act', id: b1Start.result.battle.id, i: 0, c: ['p_basic'] }, env(b1Play.finishNow + 2000, 5));
  report.eventLifecycles.banner = {
    startOk: b0Start.ok,
    dailyCountAfterStart: dAfterB0.banner,
    abandonOk: b0Abandon.ok,
    reenterOk: b1Start.ok,
    finishOk: b1Play.ok,
    winner: b1Play.winner,
    turns: b1Play.turns,
    sanDelta: b1Play.ok ? (b1Play.state.san - 5000) : null,
    replayFinishCode: b1ReplayFin.code,
    replayFinishInfoDone: !!b1ReplayFin.info?.done,
    staleActCode: b1WrongAct.code,
  };

  // Anıt Savaşı (anit) - pencere saatini kontrol et (Content.MONUMENT veya doğrudan dene, saati ayarla)
  let tAnit = SAT_NOON + 500000;
  let anitWin = CONTENT.monumentOpen ? null : null;
  let anitStart = await tryAct(store, pid, { type: 'battle.start', mode: 'anit' }, env(tAnit, 10));
  if (!anitStart.ok && anitStart.code === 'closed') {
    // 13:00 veya 21:00+03:00 penceresini tara (MONUMENT saatleri)
    for (let h = 0; h < 24; h++) {
      const tc = Date.parse('2026-12-12T00:05:00+03:00') + h * HOUR_MS;
      const mv = await tryAct(store, pid, { type: 'monument.view' }, env(tc, 11 + h));
      if (mv.ok && mv.result?.open) { tAnit = tc; break; }
    }
    anitStart = await tryAct(store, pid, { type: 'battle.start', mode: 'anit' }, env(tAnit, 40));
  }
  let anitPlay = null;
  if (anitStart.ok) anitPlay = await playBlindBattle(store, pid, anitStart.result.battle, tAnit + 2000, 350202000);
  report.eventLifecycles.anit = {
    openAt: new Date(tAnit).toISOString(),
    startOk: anitStart.ok,
    startCode: anitStart.code || 'ok',
    finishOk: anitPlay?.ok ?? null,
    winner: anitPlay?.winner ?? null,
    turns: anitPlay?.turns ?? null,
  };

  // Akın (akin) - açık saati bul
  let tAkin = tAnit + 400000;
  let akinStart = await tryAct(store, pid, { type: 'battle.start', mode: 'akin' }, env(tAkin, 50));
  if (!akinStart.ok && akinStart.code === 'closed') {
    for (let h = 0; h < 24; h++) {
      const tc = Date.parse('2026-12-12T00:05:00+03:00') + h * HOUR_MS;
      const av = await tryAct(store, pid, { type: 'akin.view' }, env(tc, 60 + h));
      if (av.ok && av.result?.open) { tAkin = tc; break; }
    }
    akinStart = await tryAct(store, pid, { type: 'battle.start', mode: 'akin' }, env(tAkin, 90));
  }
  const akinPlay = akinStart.ok ? await playBlindBattle(store, pid, akinStart.result.battle, tAkin + 2000, 350203000) : null;
  report.eventLifecycles.akin = {
    openAt: new Date(tAkin).toISOString(),
    startOk: akinStart.ok,
    startCode: akinStart.code || 'ok',
    finishOk: akinPlay?.ok ?? null,
    akinResult: akinPlay?.result?.akin || akinPlay?.result?.score || null,
  };

  // Avcı Seferi (well) -> gün içi giriş, terk sonrası 2. giriş, sıfır enerji harcama
  const tWell = tAkin + 500000;
  const eBeforeWell = (await store.byId(pid)).state.energy;
  const wellStart = await tryAct(store, pid, { type: 'battle.start', mode: 'well' }, env(tWell, 100));
  const wellPlay = wellStart.ok ? await playBlindBattle(store, pid, wellStart.result.battle, tWell + 2000, 350204000) : null;
  report.eventLifecycles.well = {
    startOk: wellStart.ok,
    finishOk: wellPlay?.ok ?? null,
    energyCost: wellPlay?.ok ? (eBeforeWell - wellPlay.state.energy) : null,
    wellBestAfter: wellPlay?.ok ? wellPlay.state.wellBest : null,
  };

  // Yeraltı Ocağı (depth) + depth.sweep
  const tDepth = (wellPlay?.finishNow || tWell) + 60000;
  const dStart = await tryAct(store, pid, { type: 'battle.start', mode: 'depth' }, env(tDepth, 110));
  const dPlay = dStart.ok ? await playBlindBattle(store, pid, dStart.result.battle, tDepth + 2000, 350205000) : null;
  const dSweepZero = await tryAct(store, pid, { type: 'depth.sweep' }, env((dPlay?.finishNow || tDepth) + 5000, 111));
  report.eventLifecycles.depth = {
    startOk: dStart.ok,
    finishOk: dPlay?.ok ?? null,
    depthAfter: dPlay?.ok ? dPlay.state.depth : null,
    sweepWithoutPrevClearCode: dSweepZero.code || (dSweepZero.ok ? 'ok' : 'err'),
  };

  // Taş Yemini (yemin) -> giriş, kazanım, aynı hafta tekrar engeli
  const tYemin = (dPlay?.finishNow || tDepth) + 60000;
  const yStart = await tryAct(store, pid, { type: 'battle.start', mode: 'yemin' }, env(tYemin, 120));
  const yPlay = yStart.ok ? await playBlindBattle(store, pid, yStart.result.battle, tYemin + 2000, 350206000) : null;
  const yRetry = await tryAct(store, pid, { type: 'battle.start', mode: 'yemin' }, env((yPlay?.finishNow || tYemin) + 5000, 121));
  report.eventLifecycles.yemin = {
    startOk: yStart.ok,
    startCode: yStart.code || 'ok',
    finishOk: yPlay?.ok ?? null,
    winner: yPlay?.winner ?? null,
    frameTYGranted: yPlay?.ok ? !!yPlay.state.rk?.fr?.includes('ty') : null,
    sameWeekRetryCode: yRetry.code || 'ok',
  };

  // Dünya Baskını (baskin) -> CUMARTESİ, 3 gerçek hak, 0-hamle (AFK) reddi, 4. hak reddi, sonraki hafta settles
  const tBaskin = (yPlay?.finishNow || tYemin) + 60000;
  const afkStart = await tryAct(store, pid, { type: 'battle.start', mode: 'baskin' }, env(tBaskin, 130));
  const afkFin = afkStart.ok ? await tryAct(store, pid, { type: 'battle.finish', id: afkStart.result.battle.id }, env(tBaskin + 60000, 131)) : null;
  if (afkStart.ok && !afkFin.ok) {
    // battle kapanmadıysa terk et (battle-rejected veya no-battle durumunu kontrol)
    const curS = (await store.byId(pid)).state;
    if (curS.battle) await tryAct(store, pid, { type: 'battle.abandon', id: curS.battle.id }, env(tBaskin + 62000, 132));
  }
  const baskinRuns = [];
  let tb = tBaskin + 70000;
  for (let k = 0; k < 4; k++) {
    const bs = await tryAct(store, pid, { type: 'battle.start', mode: 'baskin' }, env(tb, 140 + k));
    if (!bs.ok) { baskinRuns.push({ k, startOk: false, code: bs.code }); break; }
    const bp = await playBlindBattle(store, pid, bs.result.battle, tb + 2000, 350207000 + k * 1000);
    baskinRuns.push({ k, startOk: true, finishOk: bp.ok, payUnits: bp.result?.katki?.payUnits ?? null, kozp: bp.state?.kozp, embers: bp.state?.embers });
    tb = (bp.finishNow || tb) + 5000;
  }
  // Pazartesi sonrasına atlayıp baskin.view ile haftalık ödeme (settlePrev) doğrula
  const nextMon = tBaskin + 3 * DAY_MS;
  const bViewSettle = await tryAct(store, pid, { type: 'baskin.view' }, env(nextMon, 150));
  const mailsAfterBaskin = await tryAct(store, pid, { type: 'mail.list' }, env(nextMon + 1000, 151));
  report.eventLifecycles.baskin = {
    afkZeroMovesCode: afkFin?.code || null,
    baskinRuns,
    nextWeekSettledViewOk: bViewSettle.ok,
    settledPrevPaid: bViewSettle.result?.prev?.paid ?? bViewSettle.result?.paid ?? null,
    baskinMailCount: (mailsAfterBaskin.result?.mail || []).filter(m => /Baskın|Tampon/i.test(m.text)).length,
  };
}

// =========================================================================
// 3. KRİSTAL NÖBETİ (nobet.* + coop.* + yanlış ID / sıra tekrarları)
// =========================================================================
{
  const store = new MemoryStore();
  const T_START = Date.parse('2026-12-12T10:00:00+03:00');
  const pids = [];
  for (let i = 0; i < 5; i++) {
    pids.push(await createHero(store, `nobet-${i}`, { bot: true, seed: 350300001 + i, lvl: 50 }));
  }
  const outsider = await createHero(store, 'nobet-outsider', { bot: true, seed: 350300099, lvl: 50 });
  const env = (t, i) => ({ now: t, rand: rng(350310000 + i), kor: 1, rules: 'v51' });

  // Giriş penceresinden 1 dk önce katıl, akçe bedeli kesilmesini ölç, sonra 0. oyuncu leave + yeniden join test et
  const akBefore = (await store.byId(pids[0])).state.akce;
  const joins = [];
  for (const pid of pids) joins.push(await tryAct(store, pid, { type: 'nobet.join' }, env(T_START - 60000, 1)));
  const akAfterJoin = (await store.byId(pids[0])).state.akce;
  const leave0 = await tryAct(store, pids[0], { type: 'nobet.leave' }, env(T_START - 50000, 2));
  const akAfterLeave = (await store.byId(pids[0])).state.akce;
  const rejoin0 = await tryAct(store, pids[0], { type: 'nobet.join' }, env(T_START - 40000, 3));
  const leaveCoop0 = await tryAct(store, pids[0], { type: 'coop.join' }, env(T_START + 500, 4));

  // Oda kur: kalan 4 aktif oyuncuyla coop.join
  const activePids = pids.slice(1);
  const cjoins = [];
  for (const pid of activePids) cjoins.push(await tryAct(store, pid, { type: 'coop.join' }, env(T_START + 1000, 10)));
  const roomId = cjoins.find(x => x.ok)?.result?.id || null;
  // Başka/yanlış oda kimliği ve yabancı oyuncu testleri
  const outsiderView = await tryAct(store, outsider, { type: 'coop.view', id: roomId, from: 0 }, env(T_START + 1500, 11));
  const badRoomView = await tryAct(store, activePids[0], { type: 'coop.view', id: 'yanlis_oda_id', from: 0 }, env(T_START + 1600, 12));

  // Savaşı oynat, yanlış index ve sıra dışı hamle test et
  let tCoop = T_START + 2000;
  let wrongTurnCode = null, staleIndexCode = null, duplicateActSameNonce = false;
  let stepDone = 0;
  for (let guard = 0; guard < 120 && roomId; guard++) {
    const rec = await store.get('coop', roomId);
    const roomDoc = rec?.doc;
    if (!roomDoc || roomDoc.status !== 'run') break;
    const bt = new BATTLE.Battle(roomDoc.setup);
    let r = bt.advance();
    for (const a of roomDoc.acts) { if (r.over) break; r = bt.advance(a.c, a.nz); }
    if (r.over) break;
    const ctlPid = String(bt.pending.ctl);
    const otherPid = activePids.find(x => String(x) !== ctlPid);
    if (wrongTurnCode === null && otherPid) {
      const wt = await tryAct(store, otherPid, { type: 'coop.act', id: roomId, i: roomDoc.acts.length, c: bt.autoChoice() }, env(tCoop, 200 + guard));
      wrongTurnCode = wt.code;
    }
    const c = bt.autoChoice();
    const aRes = await tryAct(store, ctlPid, { type: 'coop.act', id: roomId, i: roomDoc.acts.length, c }, env(tCoop, 500 + guard));
    if (!duplicateActSameNonce && aRes.ok) {
      const aDup = await tryAct(store, ctlPid, { type: 'coop.act', id: roomId, i: roomDoc.acts.length, c }, env(tCoop + 100, 600 + guard));
      if (aDup.ok && aDup.result?.nz === aRes.result?.nz) duplicateActSameNonce = true;
      const aWrongIdx = await tryAct(store, ctlPid, { type: 'coop.act', id: roomId, i: roomDoc.acts.length + 5, c }, env(tCoop + 200, 700 + guard));
      staleIndexCode = aWrongIdx.code;
    }
    stepDone++;
    tCoop += 2000;
  }
  const doneRes = [];
  for (const pid of activePids) doneRes.push(await tryAct(store, pid, { type: 'coop.done', id: roomId }, env(tCoop + 1000, 900)));
  const doneReplay = await tryAct(store, activePids[0], { type: 'coop.done', id: roomId }, env(tCoop + 2000, 901));
  const doneWrongId = await tryAct(store, activePids[0], { type: 'coop.done', id: 'eski-sahte-oda' }, env(tCoop + 2500, 902));
  const syncRes = await tryAct(store, activePids[0], { type: 'nobet.sync' }, env(tCoop + 3000, 903));

  // Kapanış sonrası nobet.claim & tekrar claim (idempotency / wrong slot)
  const br0 = NOBET.brOf(50);
  const slotClose = NOBET.slotOf(br0, T_START + 1000).end + 2000;
  const nViewClose = await tryAct(store, activePids[0], { type: 'nobet.view' }, env(slotClose, 950));
  const nClaim1 = await tryAct(store, activePids[0], { type: 'nobet.claim' }, env(slotClose + 1000, 951));
  const nClaim2 = await tryAct(store, activePids[0], { type: 'nobet.claim' }, env(slotClose + 2000, 952));

  report.eventLifecycles.nobetAndCoop = {
    joinFeePaid: akBefore - akAfterJoin,
    expectedFee: NOBET.NOBET.fee,
    leaveBeforeStartOk: leave0.ok,
    leaveRefundAkce: akAfterLeave - akAfterJoin,
    rejoinCodeAfterLeave: rejoin0.ok ? 'ok' : rejoin0.code,
    coopAfterLeaveCode: leaveCoop0.ok ? 'ok' : leaveCoop0.code,
    coopRoomId: roomId,
    outsiderViewCode: outsiderView.code,
    badRoomViewCode: badRoomView.code,
    stepsPlayed: stepDone,
    wrongTurnCode,
    staleIndexCode,
    duplicateSameChoiceIdempotentNz: duplicateActSameNonce,
    doneReplayCode: doneReplay.code || (doneReplay.ok ? 'ok' : 'err'),
    doneWrongIdCode: doneWrongId.code,
    syncOk: syncRes.ok,
    closeViewChest: nViewClose.result?.chest || null,
    claim1: nClaim1.ok ? { ok: true, chest: nClaim1.result?.chest, loot: nClaim1.result?.loot } : { ok: false, code: nClaim1.code },
    claim2ReplayCode: nClaim2.code || (nClaim2.ok ? 'ok' : 'err'),
  };
}

// =========================================================================
// 4. HİSAR KUŞATMASI + KLAN + AHIR + HAN + ZAFER + MADEN + DESTAN + BALIK + MEYDAN
// =========================================================================
{
  const store = new MemoryStore();
  const leader = await createHero(store, 'hisar-leader', { bot: true, seed: 350400001, lvl: 65, faction: 'ocak' });
  const allyL = await createHero(store, 'hisar-ally', { bot: true, seed: 350400002, lvl: 65, faction: 'ocak' });
  const enemy = await createHero(store, 'hisar-enemy', { bot: true, seed: 350400003, lvl: 65, faction: 'sancak' });
  const env = (t, i) => ({ now: t, rand: rng(350410000 + i), kor: 1, rules: 'v51', bots: false });

  // Klan kur, üye/ittifak, bağış, Oba Avı (hunt), klan dükkânı, tesis yükselt + ittifak yardımı
  const c1 = await tryAct(store, leader, { type: 'clan.create', name: 'OcakBeyi', tag: 'OCAK' }, env(SAT_NOON, 1));
  const c2 = await tryAct(store, allyL, { type: 'clan.create', name: 'DemirKlan', tag: 'DMR' }, env(SAT_NOON + 1000, 2));
  const cid1 = (await store.byId(leader)).state.clan;
  const cid2 = (await store.byId(allyL)).state.clan;
  const allyInv = await tryAct(store, leader, { type: 'ally.invite', to: cid2 }, env(SAT_NOON + 2000, 3));
  const allyList2 = await tryAct(store, allyL, { type: 'ally.list' }, env(SAT_NOON + 2500, 4));
  const invId = allyList2.result?.in?.[0]?.id || cid1;
  const allyAcc = await tryAct(store, allyL, { type: 'ally.accept', id: invId }, env(SAT_NOON + 3000, 5));
  const don1 = await tryAct(store, leader, { type: 'clan.donate', n: 5000 }, env(SAT_NOON + 4000, 6));

  // Oba Avı (battle mode 'hunt' veya clan.hunt?)
  const clanView = await tryAct(store, leader, { type: 'clan.view' }, env(SAT_NOON + 5000, 7));
  const huntStart = await tryAct(store, leader, { type: 'battle.start', mode: 'hunt' }, env(SAT_NOON + 6000, 8));
  const huntPlay = huntStart.ok ? await playBlindBattle(store, leader, huntStart.result.battle, SAT_NOON + 8000, 350420000) : null;
  const huntRetry = await tryAct(store, leader, { type: 'battle.start', mode: 'hunt' }, env((huntPlay?.finishNow || SAT_NOON) + 5000, 9));

  // Hisar Kuşatması açık pencere zamanı: HISAR.week + day + hour
  const hw = HISAR.hisarWin(CONTENT.weekKey(SAT_NOON));
  const tHisar = hw.start + 60000;
  const hView = await tryAct(store, leader, { type: 'hisar.view' }, env(tHisar, 20));
  const siegeStarts = [];
  let ts = tHisar + 5000;
  for (let k = 0; k < 4; k++) {
    const hs = await tryAct(store, leader, { type: 'battle.start', mode: 'siege' }, env(ts, 30 + k));
    if (!hs.ok) { siegeStarts.push({ k, startOk: false, code: hs.code }); break; }
    const hp = await playBlindBattle(store, leader, hs.result.battle, ts + 2000, 350430000 + k * 1000);
    siegeStarts.push({ k, startOk: true, finishOk: hp.ok, winner: hp.winner });
    ts = (hp.finishNow || ts) + 5000;
  }
  // Çözüm sonrası vergi dağılımı (1/3 sahip + 1/3 ittifak + 1/3 Irklar Arası Havuz vs 0 İttifaksız + 0 Irk Hazinesi)
  const hResolve = await tryAct(store, leader, { type: 'hisar.view' }, env(hw.resolveAt + 5000, 50));
  const sTaxNoAlly = HISAR.splitTax(3000, 0);
  const sTax1Ally = HISAR.splitTax(3000, 1);

  // Zafer Anıtı (zafer.DEFAULT_WAR kontrolü)
  const zView = await tryAct(store, enemy, { type: 'zafer.view' }, env(SAT_NOON + 10000, 60));
  const zClaimSancak = await tryAct(store, enemy, { type: 'zafer.claim' }, env(SAT_NOON + 11000, 61));
  const zClaimSancakDup = await tryAct(store, enemy, { type: 'zafer.claim' }, env(SAT_NOON + 12000, 62));
  const zClaimOcak = await tryAct(store, leader, { type: 'zafer.claim' }, env(SAT_NOON + 13000, 63));

  // Ahır (ahir) & Han (han.drink)
  const ahirBuy = await tryAct(store, leader, { type: 'ahir.buy', id: 'kragmir_kurt' }, env(SAT_NOON + 14000, 64));
  const ahirFeed = await tryAct(store, leader, { type: 'ahir.feed' }, env(SAT_NOON + 15000, 65));
  const hanSaldiri = await tryAct(store, leader, { type: 'han.drink', id: 'saldiri' }, env(SAT_NOON + 16000, 66));
  const hanCorba1 = await tryAct(store, leader, { type: 'han.drink', id: 'corba' }, env(SAT_NOON + 17000, 67));
  const hanCorba2 = await tryAct(store, leader, { type: 'han.drink', id: 'corba' }, env(SAT_NOON + 18000, 68));
  const hanCorba3 = await tryAct(store, leader, { type: 'han.drink', id: 'corba' }, env(SAT_NOON + 19000, 69));

  // Destan (destan.solve) & Balıkçılık (fish.*)
  const dSolve1 = await tryAct(store, enemy, { type: 'destan.solve', id: 1, opt: 0 }, env(SAT_NOON + 20000, 70));
  const dSolveWrongId = await tryAct(store, enemy, { type: 'destan.solve', id: 999, opt: 0 }, env(SAT_NOON + 21000, 71));
  const fCast = await tryAct(store, enemy, { type: 'fish.cast' }, env(SAT_NOON + 22000, 72));
  const fReelWait = fCast.ok ? (fCast.result?.wait || 3000) : 3000;
  const fReelEarly = await tryAct(store, enemy, { type: 'fish.reel' }, env(SAT_NOON + 22050, 73));
  const fReel = await tryAct(store, enemy, { type: 'fish.reel' }, env(SAT_NOON + 22000 + fReelWait + 500, 74));
  const fReelDup = await tryAct(store, enemy, { type: 'fish.reel' }, env(SAT_NOON + 22000 + fReelWait + 1000, 75));

  // Meydan (arena) + Puanlı terk (RATED_ABANDON) + 12.12 Arena list
  const arList = await tryAct(store, enemy, { type: 'arena.list', refresh: true }, env(SAT_NOON + 30000, 80));
  const ratingBefore = (await store.byId(enemy)).state.arena.rating;
  const arStart = await tryAct(store, enemy, { type: 'battle.start', mode: 'arena', opp: 0 }, env(SAT_NOON + 31000, 81));
  const arAbandon = arStart.ok ? await tryAct(store, enemy, { type: 'battle.abandon', id: arStart.result.battle.id }, env(SAT_NOON + 32000, 82)) : null;
  const ratingAfterAbandon = (await store.byId(enemy)).state.arena.rating;

  report.eventLifecycles.hisarClanZaferDestanFishArena = {
    clanCreated: c1.ok && c2.ok,
    allyInvitedAndAccepted: allyInv.ok && allyAcc.ok,
    clanDonateOk: don1.ok,
    huntStartOk: huntStart.ok,
    huntFinishOk: huntPlay?.ok ?? null,
    huntSameDayRetryCode: huntRetry.code || 'ok',
    hisarOpenViewOk: hView.ok,
    siegeRuns: siegeStarts,
    hisarResolvedOwnerAfter: hResolve.result?.owner || hResolve.result?.hisar?.owner || null,
    splitTax3000_0Ally: sTaxNoAlly,
    splitTax3000_1Ally: sTax1Ally,
    zaferDefaultWarWinner: ZAFER.DEFAULT_WAR?.winnerFaction,
    zaferSancakClaim: zClaimSancak.ok ? zClaimSancak.result : zClaimSancak.code,
    zaferSancakDupCode: zClaimSancakDup.code,
    zaferOcakClaim: zClaimOcak.ok ? zClaimOcak.result : zClaimOcak.code,
    ahirBuyOk: ahirBuy.ok,
    ahirBuyCode: ahirBuy.code || 'ok',
    ahirFeedOk: ahirFeed.ok,
    ahirFeedCode: ahirFeed.code || 'ok',
    hanBuffOk: hanSaldiri.ok,
    hanSoup1Ok: hanCorba1.ok,
    hanSoup2Ok: hanCorba2.ok,
    hanSoup3CapCode: hanCorba3.code,
    destan1: dSolve1.ok ? dSolve1.result : dSolve1.code,
    destanWrongIdCode: dSolveWrongId.code,
    fishCastOk: fCast.ok,
    fishReelEarlyCode: fReelEarly.code,
    fishReelOk: fReel.ok,
    fishReelDupCode: fReelDup.code,
    arenaAbandonRatedLoss: {
      ratingBefore,
      abandonOk: arAbandon?.ok,
      lossesAfter: (await store.byId(enemy)).state.arena.losses,
      ratingAfter: ratingAfterAbandon,
    },
  };
}

// =========================================================================
// 5. KAPSAMLI ESKİ / YANLIŞ İŞLEM KİMLİĞİ MATRİSİ (TÜM KALAN İŞLEYİCİLER)
// =========================================================================
{
  const store = new MemoryStore();
  const a = await createHero(store, 'replay-a', { bot: true, seed: 350500001, lvl: 65 });
  const b = await createHero(store, 'replay-b', { bot: true, seed: 350500002, lvl: 65 });
  const env = (t, i) => ({ now: t, rand: rng(350510000 + i), kor: 1, rules: 'v51' });

  const checks = {};

  // Mail: 'welcome' tek kez, başkasının postası, hayali ID, silinmiş/alınmış posta
  const mw1 = await tryAct(store, a, { type: 'mail.claim', id: 'welcome' }, env(SAT_NOON, 1));
  const mw2 = await tryAct(store, a, { type: 'mail.claim', id: 'welcome' }, env(SAT_NOON + 1000, 2));
  const msB = await tryAct(store, a, { type: 'mail.send', to: b, text: 'Selam dost' }, env(SAT_NOON + 2000, 3));
  const listB = await tryAct(store, b, { type: 'mail.list' }, env(SAT_NOON + 3000, 4));
  const bMailId = listB.result?.mail?.[0]?.id || 'none';
  const crossMailClaim = await tryAct(store, a, { type: 'mail.claim', id: bMailId }, env(SAT_NOON + 4000, 5));
  const badMailClaim = await tryAct(store, a, { type: 'mail.claim', id: 'nonexistent-999' }, env(SAT_NOON + 5000, 6));
  const badMailDel = await tryAct(store, a, { type: 'mail.delete', id: bMailId }, env(SAT_NOON + 6000, 7));
  checks.mail = { welcome1: mw1.ok, welcome2Replay: mw2.code, crossPlayerMailClaim: crossMailClaim.code, nonexistentMailClaim: badMailClaim.code, crossPlayerDelete: badMailDel.code };

  // Quest / Weekly / Monthly / MQ / Collection / Online / Cal / Promo
  const qBad = await tryAct(store, a, { type: 'quest.claim', id: 'yanlis_id' }, env(SAT_NOON, 10));
  const qProto = await tryAct(store, a, { type: 'quest.claim', id: '__proto__' }, env(SAT_NOON, 11));
  const wBad = await tryAct(store, a, { type: 'weekly.claim', id: 'yanlis_id' }, env(SAT_NOON, 12));
  const mBad = await tryAct(store, a, { type: 'monthly.claim', id: 'yanlis_id' }, env(SAT_NOON, 13));
  const mqBad = await tryAct(store, a, { type: 'mq.claim', id: 'm999' }, env(SAT_NOON, 14));
  const mqLocked = await tryAct(store, a, { type: 'mq.claim', id: 'm56' }, env(SAT_NOON, 15));
  const colBad = await tryAct(store, a, { type: 'collection.claim', id: 'z999' }, env(SAT_NOON, 16));
  const onWrongIdx = await tryAct(store, a, { type: 'online.claim', i: 3 }, env(SAT_NOON, 17));
  const cal1 = await tryAct(store, a, { type: 'cal.claim', k: 'n7' }, env(SAT_NOON, 18));
  const cal2 = await tryAct(store, a, { type: 'cal.claim', k: 'n7' }, env(SAT_NOON + 1000, 19));
  const calBad = await tryAct(store, a, { type: 'cal.claim', k: 'bad_cal' }, env(SAT_NOON, 20));
  const promoBad = await tryAct(store, a, { type: 'promo.redeem', code: 'SAHTE123' }, env(SAT_NOON, 21));
  checks.questsAndRewards = {
    questBadId: qBad.code, questProto: qProto.code, weeklyBadId: wBad.code, monthlyBadId: mBad.code,
    mqBadId: mqBad.code, mqLocked: mqLocked.code, collectionBadId: colBad.code,
    onlineOutOfOrder: onWrongIdx.code, cal1Ok: cal1.ok, cal2Replay: cal2.code, calBadKey: calBad.code, promoBad: promoBad.code,
  };

  // Kaldırılmış işleyiciler (ofc.claim, idle.collect, mastery.*, ad.claim, rank.claim)
  const rem = {};
  for (const act of ['ofc.claim', 'idle.collect', 'mastery.up', 'mastery.reset', 'ad.claim', 'rank.claim']) {
    const r = await tryAct(store, a, { type: act }, env(SAT_NOON, 30));
    rem[act] = r.code;
  }
  checks.removedHandlers = rem;

  // Pazar eski ilan / çift iptal / kendi ilanını alma / fiyat sınırı
  const recA = await store.byId(a);
  const stA = recA.state;
  let sellIt = stA.items.find(x => !Object.values(stA.heroes.h0.eq).includes(x.id));
  if (!sellIt) {
    const id = stA.nextItem || 1;
    stA.nextItem = id + 1;
    sellIt = { id, b: 'w:sword:3', g: 0, p: 5 };
    stA.items.push(sellIt);
    await store.commit([{ t: 'player', id: a, state: stA, ver: recA.ver }]);
  }
  const mPrice = Math.ceil(GUARD.fairValue(sellIt) * 0.6);
  const mSell = await tryAct(store, a, { type: 'market.sell', id: sellIt.id, price: mPrice }, env(SAT_NOON + 1000, 40));
  const lid = mSell.result?.id;
  const selfBuy = await tryAct(store, a, { type: 'market.buy', id: lid }, env(SAT_NOON + 1100, 41));
  const mBuyB = await tryAct(store, b, { type: 'market.buy', id: lid }, env(SAT_NOON + 1200, 42));
  const mBuyAgain = await tryAct(store, b, { type: 'market.buy', id: lid }, env(SAT_NOON + 1300, 43));
  const mCancelSold = await tryAct(store, a, { type: 'market.cancel', id: lid }, env(SAT_NOON + 1400, 44));
  checks.market = { sellOk: mSell.ok, selfBuyCode: selfBuy.code, buyOk: mBuyB.ok, buyReplayCode: mBuyAgain.code, cancelSoldCode: mCancelSold.code };

  // Güçlü eşya T7+10 fairValue vs GUARD.price.cap kontrolü (ekonomi/pazar bağı)
  const t7u10 = { b: 'u:lugias', g: 2, p: 10, r: 1 };
  const t7r9 = { b: 'w:sword:7', g: 1, p: 9, r: 0 };
  report.marketFairValueVsMarkov = {
    t7_unique_10_r1: { fairValue: GUARD.fairValue(t7u10), priceBounds: GUARD.priceBounds(t7u10), pCap: GUARD.GUARD.price.cap[2] },
    t7_rare_9_r0: { fairValue: GUARD.fairValue(t7r9), priceBounds: GUARD.priceBounds(t7r9), pCap: GUARD.GUARD.price.cap[1] },
  };

  report.staleAndWrongIdReplay = { ...report.staleAndWrongIdReplay, ...checks };
}

const outPath = path.join(OUT_DIR, '04a_etkinlikler_ve_eski_id.json');
fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n');
console.log('04a_etkinlikler_ve_eski_id PASS ->', path.relative(ROOT, outPath));
