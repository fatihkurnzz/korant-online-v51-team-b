#!/usr/bin/env node
// Adım 4b: Günlük/haftalık/aylık döngüler (UTC+3 vs UTC), 64 düğümlü MQ DAG & yumuşak kilit (softlock) denetimi,
// nüfus/hisar vergi/çanta taşması, ve gerçek formüller vs TR/EN metin & sözlük bozulması denetimi.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/etkinlik');
fs.mkdirSync(OUT_DIR, { recursive: true });

const loadS = n => import(pathToFileURL(path.join(OYUN, 'shared', `${n}.js`)));
const loadJ = p => import(pathToFileURL(path.join(OYUN, p)));

const CONTENT = await loadS('content');
const RULES_MOD = await loadS('rules');
const STATE = await loadS('state');
const GAME = await loadS('game');
const WORLD = await loadS('world');
const BATTLE = await loadS('battle');
const ITEMS = await loadS('items');
const SKILLS_MOD = await loadS('skills');
const PATHS_MOD = await loadS('paths');
const ZONES_MOD = await loadS('zones');
const META = await loadS('meta');
const ANAGOREV = await loadS('anagorev');
const DESTAN = await loadS('destan');
const NUFUS = await loadS('nufus');
const RANKPER = await loadS('rankper');
const CLAN = await loadS('clan');
const AHIR = await loadS('ahir');
const HAN = await loadS('han');
const SINKS = await loadS('sinks');
const EN_UI_MOD = await loadJ('js/i18n/en-ui.js');
const EN_CONTENT_MOD = await loadJ('js/i18n/en-content.js');
const I18N = await loadJ('js/i18n.js');
// adlar-tr.js doğrudan ITEM_TR/SKILL_TR uyguladığı için yükleme sıra sırasını i18n.loadDict('en') üzerinden ölçeriz.
await I18N.setLang('en', { save: false });
await loadJ('js/adlar-tr.js');

const { MemoryStore } = await loadS('memstore');
const { rng } = await loadS('rng');

const out = {
  sha: '838032c7',
  clockAndRollover: {},
  mqDagAudit: {},
  softlockAndGates: {},
  trEnKeyCorruption: {},
  trEnFormulaParity: {},
  liveTrTranslationCoverage: {},
};

// =========================================================================
// 1. DÖNGÜLER VE SAAT DİLİMİ DENETİMİ (UTC+3 vs UTC)
// =========================================================================
{
  // 2026-12-01 01:00:00+03:00 -> UTC: 2026-11-30 22:00:00Z (Kasım ayı UTC, Aralık ayı UTC+3!)
  const tEdge = Date.parse('2026-12-01T01:00:00+03:00');
  const pNew = STATE.newPlayer({ name: 'ClockNew', faction: 'sancak', cls: 'warrior' }, tEdge);
  const pOld = STATE.newPlayer({ name: 'ClockOld', faction: 'sancak', cls: 'warrior' }, tEdge - 2 * 86400000);
  delete pOld.p35MonthClock; // eski kayıt simülasyonu
  pOld.monthly.month = META.legacyMonthKey(tEdge - 2 * 86400000);
  STATE.tick(pOld, tEdge);

  // Pazartesi 00:30 UTC+3 (= Pazar 21:30 UTC)
  const monEdge = Date.parse('2026-12-14T00:30:00+03:00');
  const sunBefore = monEdge - 3600000; // Pazar 23:30 UTC+3 = Pazar 20:30 UTC

  // Rankper UTC vs dayKey/weekKey/monthKey UTC+3 farkı
  const storeAnn = new MemoryStore();
  const pAnn = STATE.newPlayer({ name: 'AnnHero', faction: 'sancak', cls: 'warrior' }, Date.parse('2026-12-12T12:00:00+03:00'));
  pAnn.tut.end = 'skip';
  const { id: pidAnn } = await storeAnn.create('ann-tok', pAnn);
  const t1305 = Date.parse('2026-12-12T13:05:00+03:00');
  const t2055 = Date.parse('2026-12-12T20:55:00+03:00');
  const t2105 = Date.parse('2026-12-12T21:05:00+03:00');
  const t0305Next = Date.parse('2026-12-13T03:05:00+03:00');
  const ann1305 = await WORLD.dispatch(storeAnn, pidAnn, { type: 'ann.feed', since: 0 }, { now: t1305, rand: rng(390100001), bots: false });
  const ann2055 = await WORLD.dispatch(storeAnn, pidAnn, { type: 'ann.feed', since: 0 }, { now: t2055, rand: rng(390100002), bots: false });
  const ann2105 = await WORLD.dispatch(storeAnn, pidAnn, { type: 'ann.feed', since: 0 }, { now: t2105, rand: rng(390100003), bots: false });
  const ann0305Next = await WORLD.dispatch(storeAnn, pidAnn, { type: 'ann.feed', since: 0 }, { now: t0305Next, rand: rng(390100004), bots: false });
  const dec12_2100 = Date.parse('2026-12-12T21:00:00+03:00');

  out.clockAndRollover = {
    edgeDec01_0100_TRT: {
      dayKey: CONTENT.dayKey(tEdge),
      dayKeyBeforeMidnightTRT: CONTENT.dayKey(Date.parse('2026-11-30T23:59:00+03:00')),
      legacyMonthKey_UTC: META.legacyMonthKey(tEdge),
      monthKey_TRT: META.monthKey(tEdge),
      newPlayerMonth: pNew.monthly.month,
      legacyMigratingOldPlayerMonthAtEdge: pOld.monthly.month,
      p35MonthClockOnOldAtEdge: pOld.p35MonthClock ?? null,
      rankperDay_UTC_at0100TRT: RANKPER.perKey('d', tEdge),
      rankperDay_matches_dayKey: RANKPER.perKey('d', tEdge) === CONTENT.dayKey(tEdge),
      rankperMonth_UTC_at0100TRT: RANKPER.perKey('m', tEdge),
      rankperMonth_matches_monthKey: RANKPER.perKey('m', tEdge) === META.monthKey(tEdge),
    },
    monday0030_TRT: {
      weekKey_Sun2330TRT: CONTENT.weekKey(sunBefore),
      weekKey_Mon0030TRT: CONTENT.weekKey(monEdge),
      rankperWeek_Sun2330TRT_UTC: RANKPER.perKey('w', sunBefore),
      rankperWeek_Mon0030TRT_UTC: RANKPER.perKey('w', monEdge),
      rankperWeek_lagging_3h_behind_weekKey: RANKPER.perKey('w', monEdge) !== CONTENT.weekKey(monEdge),
    },
    cal28CycleRollover: {
      dayBeforeRoll: META.monthDay(Date.parse('2026-12-13T23:59:00+03:00')),
      cycleBefore: META.monthCycle(Date.parse('2026-12-13T23:59:00+03:00')),
      dayAfterRoll: META.monthDay(Date.parse('2026-12-14T00:01:00+03:00')),
      cycleAfter: META.monthCycle(Date.parse('2026-12-14T00:01:00+03:00')),
    },
    duyuruLiveArena2100MissingBug: {
      dec12_1305_events: ann1305.result.list.map(x => x.id),
      dec12_2055_hasPreFor2100: ann2055.result.list.some(x => x.id === `ev:${dec12_2100}:pre`),
      dec12_2105_hasOpenFor2100: ann2105.result.list.some(x => x.id === `ev:${dec12_2100}:open`),
      dec13_0305_lateAppearsFor2100: ann0305Next.result.list.some(x => x.id === `ev:${dec12_2100}:open`),
    },
  };
}

// =========================================================================
// 2. 64 DÜĞÜMLÜ ANA GÖREV (MQ) DAG, ERİŞİLEBİLİRLİK VE KİLİT DENETİMİ
// =========================================================================
{
  const nodes = ANAGOREV.MQ;
  const byId = ANAGOREV.MQ_BY;
  const visiting = new Set(), visited = new Set();
  const cycles = [], missingPres = [], preLevelInversions = [];

  function dfs(id, stack) {
    if (visiting.has(id)) { cycles.push([...stack, id]); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    const n = byId[id];
    for (const pid of n.pre) {
      if (!byId[pid]) { missingPres.push({ node: id, missingPre: pid }); continue; }
      if (ANAGOREV.mqMinLevel(byId[pid]) > ANAGOREV.mqMinLevel(n)) {
        preLevelInversions.push({ node: id, nodeMinLvl: ANAGOREV.mqMinLevel(n), pre: pid, preMinLvl: ANAGOREV.mqMinLevel(byId[pid]) });
      }
      dfs(pid, [...stack, id]);
    }
    visiting.delete(id);
    visited.add(id);
  }
  for (const n of nodes) dfs(n.id, []);

  // m15 (klan) zorunlu yol (m56 veya başka bir düğüm) tarafından isteniyor mu?
  const clanDependents = nodes.filter(n => n.pre.includes('m15')).map(n => n.id);
  // max seviye 65'e göre ulaşılamayan eşik var mı?
  const impossible = nodes.filter(n => ANAGOREV.mqMinLevel(n) > CONTENT.GAME.maxLevel).map(n => n.id);

  out.mqDagAudit = {
    totalNodes: nodes.length,
    chapters: ANAGOREV.MQ_CHAPTERS.length,
    cycles,
    missingPres,
    reachableAll: visited.size === nodes.length && missingPres.length === 0,
    clanNodeM15Group: byId.m15.group,
    clanNodeDependents: clanDependents,
    preLevelInversions,
    impossibleMinLevelNodes: impossible,
  };
}

// =========================================================================
// 3. YUMUŞAK KİLİT (SOFTLOCK), ÇANTA TAŞMASI VE NÜFUS KAPISI
// =========================================================================
{
  const NOW = Date.parse('2026-12-12T12:00:00+03:00');
  // 3a) Öğretici softlock çıkışları: iksir 0 iken 'bar' adımı; silah satılınca 'equip' adımı
  const pBar = STATE.newPlayer({ name: 'TutBar', faction: 'sancak', cls: 'warrior' }, NOW);
  pBar.pots = { hp: 0, mp: 0 };
  const barFreeOk = META.TUT_NEED.bar.ok(pBar);

  const pEq = STATE.newPlayer({ name: 'TutEq', faction: 'sancak', cls: 'warrior' }, NOW);
  pEq.tut.f.buy = 1; pEq.tut.f.buyId = 9999; // çantada 9999 id'li silah yok (satılmış/parçalanmış)
  const eqFreeOk = META.TUT_NEED.equip.ok(pEq);

  // 3b) BAG_LIMIT=120 taşması: grant dust fallback vs wheel.spin vs market.cancel
  const pushBagItem = (st, b, g = 0, p = 0) => {
    const id = st.nextItem || 1;
    st.nextItem = id + 1;
    const it = { id, b, g, p };
    st.items.push(it);
    return it;
  };
  const store = new MemoryStore();
  const pFull = STATE.newPlayer({ name: 'BagFull', faction: 'sancak', cls: 'warrior' }, NOW);
  pFull.createdAt = NOW - 5 * 86400000;
  pFull.tut.end = 'skip'; pFull.lvl = 30; pFull.akce = 50000;
  const sellIt = pushBagItem(pFull, 'w:sword:2', 0, 5);
  const { id: pidFull } = await store.create('bag-full-tok', pFull);
  await WORLD.dispatch(store, pidFull, { type: 'market.sell', id: sellIt.id, price: 5000 }, { now: NOW, rand: rng(391000001) });
  // Şimdi çantayı BAG_LIMIT (120)'e doldur
  const recM = await store.byId(pidFull);
  while (recM.state.items.length < CONTENT.BAG_LIMIT) pushBagItem(recM.state, 'w:sword:0', 0, 1);
  await store.commit([{ t: 'player', id: pidFull, state: recM.state, ver: recM.ver }]);
  const listedId = recM.state.market.ids[0];
  let cancelFullErr = null;
  try {
    await WORLD.dispatch(store, pidFull, { type: 'market.cancel', id: listedId }, { now: NOW + 1000, rand: rng(391000002) });
  } catch (e) { cancelFullErr = e.code; }
  const recAfterCancel = (await store.byId(pidFull)).state;

  // 3c) Nüfus kapısı testleri (50+ toplamda 0.95/1.20 engeli vs 50 altı açık)
  const balUnder50 = NUFUS.balanceOf({ ocak: 30, sancak: 10 }); // total 40 < 50
  const balOver50Lock = NUFUS.balanceOf({ ocak: 60, sancak: 40 }); // ratio 1.50 > 1.20
  const balBalanced = NUFUS.balanceOf({ ocak: 52, sancak: 48 }); // ratio 1.083 <= 1.20

  out.softlockAndGates = {
    tutBarEscapesAtZeroPots: barFreeOk,
    tutEquipEscapesWhenSold: eqFreeOk,
    bagLimit: CONTENT.BAG_LIMIT,
    marketCancelAtFullBag: {
      errCode: cancelFullErr,
      itemsLengthAfter: recAfterCancel.items.length,
      marketIdsAfter: recAfterCancel.market.ids.length,
    },
    nufusGateSamples: {
      total40_30v10: balUnder50,
      total100_60v40: balOver50Lock,
      total100_52v48: balBalanced,
    },
  };
}

// =========================================================================
// 4. EN-UI & EN-CONTENT ANAHTAR BOZULMALARI VE KESİLMİŞ ANAHTARLAR
// =========================================================================
{
  const uiDict = EN_UI_MOD.default || EN_UI_MOD.EN_UI || EN_UI_MOD;
  const contentDict = EN_CONTENT_MOD.default || EN_CONTENT_MOD.EN_CONTENT || EN_CONTENT_MOD;

  // Türkçe kaynak anahtar tarafında bozulmuş İngilizce sözcük araması
  const EN_LEAK_RE = /\b(Marks?|waves?|damage(?:ın|ı|i)?|Shaman|source|Throne|Write a|Welcome|Bag|Rankings|Quests|Mail|Gold|Glory|Critical|energy|speed|per day|Hero|Weeks as your faction)\b/i;

  const inspectDict = (dict, name) => {
    const corruptedKeys = [];
    const exactLen200 = [];
    const identicalPairs = [];
    const keys = Object.keys(dict);
    for (const k of keys) {
      const v = dict[k];
      if (typeof v !== 'string') continue;
      if (EN_LEAK_RE.test(k) && !/^[A-Za-z0-9\s:.,!?+%\-{}/()'’]+$/.test(k)) {
        // Karma TR+EN anahtar (tamamen ASCII İngilizce cümleler ayrı sayılır)
        corruptedKeys.push({ key: k, val: v });
      } else if (/^(Marks |Weeks as |Write a |Welcome, kahraman|Throne empty)/.test(k)) {
        corruptedKeys.push({ key: k, val: v });
      }
      if (k.length === 200) exactLen200.push({ key: k, val: v });
      if (k === v && /[çğıöşüÇĞİÖŞÜ]/.test(k) && !['Akçe', 'Yakut', 'Şan', 'Kragmir', 'Elentha', 'Vahran Sınırı', 'Korant Online'].includes(k)) {
        identicalPairs.push(k);
      }
    }
    return {
      dictName: name,
      totalKeys: keys.length,
      corruptedKeyCount: corruptedKeys.length,
      corruptedSamples: corruptedKeys.slice(0, 40),
      exactLen200TruncatedCount: exactLen200.length,
      exactLen200Samples: exactLen200.slice(0, 20),
      identicalTurkishKeyValCount: identicalPairs.length,
      identicalSamples: identicalPairs.slice(0, 20),
    };
  };

  out.trEnKeyCorruption = {
    enUi: inspectDict(uiDict, 'en-ui.js'),
    enContent: inspectDict(contentDict, 'en-content.js'),
  };
}

// =========================================================================
// 5. GERÇEK FORMÜL vs TR/EN AÇIKLAMA KARŞILAŞTIRMASI VE CANLI `tr()` KAPSAMI
// =========================================================================
{
  // Gerçek ui-rehber metinleri ile en-ui.js karşılıkları
  const uiDict = EN_UI_MOD.default || EN_UI_MOD.EN_UI || EN_UI_MOD;
  const contentDict = EN_CONTENT_MOD.default || EN_CONTENT_MOD.EN_CONTENT || EN_CONTENT_MOD;
  const rehberSrc = fs.readFileSync(path.join(OYUN, 'js/ui-rehber.js'), 'utf8');
  const contentSrc = fs.readFileSync(path.join(OYUN, 'shared/content.js'), 'utf8');

  out.trEnFormulaParity = {
    giftYakutActual: RULES_MOD.RULES.gift.yakut,
    giftEnergyActual: RULES_MOD.RULES.gift.energy,
    staleEnUiGiftYakutKey: uiDict['Aşamalara girmek enerji harcar. En çok 120 enerji birikir, yaklaşık 3 dakika 26 saniyede 1 yenilenir, seviye atlamak 120 enerji verir. Her gün bir giriş ödülü alırsın: 20 energy, 5 Yakut and seviyene g'] || null,
    currentUiRehberLine61KeyHit: I18N.hasKey(`Aşamalara girmek enerji harcar. En çok ${CONTENT.ENERGY.max} enerji birikir, yaklaşık 3 dakika 26 saniyede 1 yenilenir, seviye atlamak ${CONTENT.ENERGY.levelUpBonus} enerji verir. Her gün bir giriş ödülü alırsın: ${RULES_MOD.RULES.gift.energy} enerji, ${RULES_MOD.RULES.gift.yakut} Yakut ve seviyene göre akçe.`),
    energyRegenSecExact: CONTENT.ENERGY.regenMs / 1000,
    energyLevelUpBonusUncapped: true,
    levelUpTextSaysCapless: /tavan|aşabilir|üzerine|mevcut/i.test(rehberSrc.match(/levelUpBonus[^\n]+/)?.[0] || ''),
    hanCorbaTextSaysCapped: HAN.DRINKS.corba.desc,
    speedOffActual: BATTLE.SPEED_OFF,
    rehberUsesEnglishSkillNamesInTr: /Sprint, Light Feet, Slow/.test(rehberSrc),
    enContentAgilitySaysSpeed: contentDict['Suikastçı saldırısı, hız ve kritik.'],
    enUiRogueSaysSpeed: uiDict['Hız ve çeviklik; kritik vuruşla tek hedefi çabuk düşürür.'],
    bronzXpActual: CONTENT.PREMIUM[1].xp,
    bronzXpRehberTranslated: I18N.tr(`+%${CONTENT.PREMIUM[1].xp * 100}`),
    questCount: CONTENT.QUESTS.length,
    questBonusNeed: CONTENT.QUEST_BONUS_NEED,
    faz2StringInContentJs: /Faz 2/.test(contentSrc),
    faz2SamplesInContent: contentSrc.match(/[^\n]*Faz 2[^\n]*/g) || [],
    kulceCurrencyStillDefined: !!CONTENT.CURRENCY?.kulce,
    wheelFreePerDay: CONTENT.WHEEL_FREE.perDay,
  };

  // Canlı tr() kapsamı: paylaşılan tablolardan alınan metinlerin İngilizce çevrilme oranı
  const testGroup = (label, arr) => {
    let translated = 0, untouched = [];
    const trChars = /[çğıöşüÇĞİÖŞÜ]/;
    for (const s of arr) {
      if (!s || typeof s !== 'string') continue;
      const res = I18N.tr(s);
      if (res !== s) translated++;
      else if (trChars.test(s) || s.includes(' ')) untouched.push(s);
    }
    return { total: arr.length, translated, untouchedCount: untouched.length, untouchedSamples: untouched.slice(0, 15) };
  };

  out.liveTrTranslationCoverage = {
    skillNames: testGroup('skillNames', Object.values(SKILLS_MOD.SKILLS).map(s => s.name)),
    skillDescs: testGroup('skillDescs', Object.values(SKILLS_MOD.SKILLS).map(s => s.desc)),
    zoneNames: testGroup('zoneNames', ZONES_MOD.ZONES.map(z => z.name)),
    mobNames: testGroup('mobNames', Object.values(ZONES_MOD.MOBS).map(m => m.name)),
    quests: testGroup('quests', CONTENT.QUESTS.map(q => q.name)),
    weekly: testGroup('weekly', META.WEEKLY.map(w => w.name)),
    monthly: testGroup('monthly', META.MONTHLY.map(m => m.name)),
    achievementsNames: testGroup('achNames', META.ACH.map(a => a.name)),
    achievementsDescs: testGroup('achDescs', META.ACH.map(a => a.text(a.tiers[0]))),
    mqTitles: testGroup('mqTitles', ANAGOREV.MQ.map(n => n.ad)),
    mqDescs: testGroup('mqDescs', ANAGOREV.MQ.map(n => n.acik)),
    destanTitles: testGroup('destanTitles', DESTAN.DESTAN.map(c => c.name)),
    hanDrinks: testGroup('hanDrinks', Object.values(HAN.DRINKS).flatMap(d => [d.name, d.desc])),
    shopItems: testGroup('shop', CONTENT.SHOP.map(s => s.name)),
    arenaShop: testGroup('arenaShop', CONTENT.ARENA_SHOP.map(s => s.name)),
    upkeep: testGroup('upkeep', SINKS.UPKEEP.tiers.map(t => t.name)),
  };
}

const outPath = path.join(OUT_DIR, '04b_donguler_kilitler_tr_en.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
console.log('04b_donguler_kilitler_tr_en PASS ->', path.relative(ROOT, outPath));
