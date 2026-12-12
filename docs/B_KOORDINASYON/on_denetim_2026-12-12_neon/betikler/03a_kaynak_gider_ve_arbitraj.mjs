#!/usr/bin/env node
// Adım 3a: Bütün para birimleri (Akçe, Yakut, Tav Közü, Örs Tozu, Cevher, Taşlar, Muska, Mühür, Oba Nişanı),
// 698 eşya tabanı al/sat/toz/pazar arbitraj taraması, NPC/Halvor/Karaborsa/DD_BOTS/Maden/Pazar, Premium F2P rekabeti.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const OYUN = path.join(ROOT, 'oyun-son');
const OUT_DIR = path.join(ROOT, 'docs/B_KOORDINASYON/on_denetim_2026-12-12_neon/kanit/ekonomi');
fs.mkdirSync(OUT_DIR, { recursive: true });

const load = n => import(pathToFileURL(path.join(OYUN, 'shared', `${n}.js`)));
const ITEMS = await load('items');
const CONTENT = await load('content');
const NPC = await load('npc');
const KB = await load('karaborsa');
const PAY = await load('pay');
const SINKS = await load('sinks');
const BOTS = await load('bots');
const CALC = await load('calc');
const STATE = await load('state');
const GAME = await load('game');
const { rng } = await load('rng');
const AHIR = await load('ahir');
const HAN = await load('han');

const NOW = Date.parse('2026-12-12T12:00:00+03:00');

// --- 1. 698 tabanda NPC alış vs satış vs Örs tozu vs refPrice arbitraj taraması ---
const { allBases, itemBase, gradeOf, minPlus, maxPlusOf, sellPrice, dustYield, refPrice, STONES } = ITEMS;
const bases = allBases();
const npcAllProfits = [];
const paperShopArbitrage = [];

// NPC mağaza fiyatlarıyla (Yemin Pazarı rafları) geri satış, Örs Tozu ve Pazar kıyası
for (let lvl = 1; lvl <= 65; lvl += 5) {
  const p = STATE.newPlayer({ name: 'ArbHero', faction: 'sancak', cls: 'warrior' }, NOW);
  p.tut.end = 'skip'; p.lvl = lvl; p.akce = 1e8; p.yakut = 1e6;
  const sh = NPC.merchantShelves(p, NOW);
  const itemsOnShelves = [...sh.weapons, ...sh.armors];
  for (const x of itemsOnShelves) {
    const it = { b: x.b, g: ITEMS.gradeOf(x.b, 0), p: minPlus(x.b) };
    const sell = sellPrice(it);
    const dust = dustYield(it);
    const ref = refPrice(it);
    const fee = Math.round(ref * CALC.marketTax('sancak'));
    const netMkt = ref - fee;
    if (sell >= x.price) npcAllProfits.push({ lvl, id: x.id, b: x.b, buy: x.price, sell });
    if (x.b.includes('linen_') || x.b.includes('wool_')) {
      paperShopArbitrage.push({ lvl, id: x.id, b: x.b, buy: x.price, sell, dust, refPrice: ref, netMktAfterTax: netMkt, netMktMargin: netMkt - x.price });
    }
  }
}

// 698 tabanda Common(g=0)/Rare(g=1) sat / refPrice kontrolu
const basePriceAudit = [];
for (const b of bases) {
  for (const g of [0, 1]) {
    if (ITEMS.gradeOf(b, g) !== g) continue;
    const it = { b, g, p: minPlus(b) };
    const sp = sellPrice(it), rp = refPrice(it), du = dustYield(it);
    if (sp > rp) basePriceAudit.push({ b, g, sell: sp, ref: rp, dust: du });
  }
}

// Karaborsa fiyat kıyaslaması: Yakut -> eşya / taş / toz
const kbPriceScan = [];
{
  const p = STATE.newPlayer({ name: 'KbHero', faction: 'sancak', cls: 'mage' }, NOW);
  p.tut.end = 'skip'; p.lvl = 65;
  const offers = GAME.apply(p, { type: 'karaborsa.view' }, { now: NOW, rand: rng(380000001) }).offers;
  for (const o of offers) {
    let impliedAkce = 0;
    if (o.give.t === 'item') impliedAkce = refPrice({ b: o.give.b, g: ITEMS.gradeOf(o.give.b, o.give.g), p: minPlus(o.give.b) });
    else if (o.give.t === 'stone') impliedAkce = STONES[o.give.g].akce * o.give.n;
    else if (o.give.t === 'dust') impliedAkce = (o.give.n / 10) * STONES[0].akce;
    kbPriceScan.push({ slot: o.i, give: o.give, yakutBase: o.base, disc: o.disc, yakutPrice: o.price, impliedAkceVal: impliedAkce, akcePerYakut: +(impliedAkce / o.price).toFixed(1) });
  }
}

// Bileği taşı üretimi (Örs Tozu -> Taş -> Akçe döngüsü)
const stoneCraftEconomics = STONES.map((s, g) => ({
  grade: g, name: s.name, dustCost: s.dust, akceCost: s.akce,
  dustFromCommonT7Base: dustYield({ b: 'w:sword:7', g: gradeOf('w:sword:7', 0), p: 1 }),
  dustFromRareT7Base: dustYield({ b: 'w:sword:7', g: gradeOf('w:sword:7', 1), p: 1 }),
  commonBreaksNeededForOneStone: +(s.dust / dustYield({ b: 'w:sword:7', g: 0, p: 1 })).toFixed(2),
}));

// Premium 4 kademe + Yakut Kartı + TL/Yakut değer yoğunluğu
const premiumCompare = Object.entries(CONTENT.PREMIUM).map(([tier, spec]) => {
  const prod = PAY.PRODUCTS.find(x => x.sku === `prem${tier}`);
  return {
    tier: Number(tier),
    name: spec.name,
    cost: spec.cost ? `${spec.cost} Yakut` : (prod ? (prod.price / 100 || prod.try || prod.price) : 'Free'),
    xpBonus: spec.xp,
    akceBonus: spec.akce,
    dropBonus: spec.drop,
    dailyEnergyCapBase: CONTENT.ENERGY.dailyBattleCap,
    yakutBuyable: !!spec.yakut,
  };
});

// Maden gelirleri (1..max seviye x F2P vs Platin x Sancak vs Kragmir)
const mineTable = [];
for (let lvl = 1; lvl <= CONTENT.MINE.max; lvl++) {
  const mk = (fac, tier) => {
    const p = STATE.newPlayer({ name: 'MineAudit', faction: fac, cls: 'warrior' }, NOW);
    p.mine.lvl = lvl;
    if (tier > 0) p.premium = { tier, until: NOW + 30 * 86400000 };
    const rate = CALC.mineRate(p, NOW, lvl);
    const upCost = lvl < CONTENT.MINE.max ? CONTENT.MINE.upCost(lvl) : null;
    p.ore = 100;
    const beforeAkce = p.akce;
    GAME.apply(p, { type: 'mine.trade', k: 'akce', n: 100 }, { now: NOW, rand: rng(380000001), dev: false });
    const tradeRate100 = (p.akce - beforeAkce) / 100;
    return { ratePerHour: +rate.toFixed(2), dailyOre24h: +(rate * 24).toFixed(1), upCost, oreToAkceRate: tradeRate100, dailyAkce24h: +(rate * 24 * tradeRate100).toFixed(0) };
  };
  mineTable.push({ lvl, kragmir_f2p: mk('ocak', 0), sancak_f2p: mk('sancak', 0), kragmir_plat: mk('ocak', 3) });
}

// Bakım (UPKEEP), NPC sarf/parşömenler, Şop ve Han & Ahır uzun vadeli Akçe/Yakut çıkışları
const dailyNpcSinks = [];
{
  const p = STATE.newPlayer({ name: 'SinkAudit', faction: 'sancak', cls: 'warrior' }, NOW);
  p.lvl = 65; p.akce = 1e9; p.yakut = 1e6;
  const sh65 = NPC.merchantShelves(p, NOW);
  for (const x of sh65.mats) dailyNpcSinks.push({ kind: 'mat', id: x.id, name: x.name, cur: 'akce', price: x.price, max: x.max });
  for (const x of sh65.pots) dailyNpcSinks.push({ kind: 'pot', id: x.k, name: x.name, cur: 'akce', price: x.price });
  for (const x of NPC.npcScrolls(p, NOW)) dailyNpcSinks.push({ kind: 'scroll', id: x.id, name: x.name, cur: 'akce', price: x.price, max: x.max, give: x.give });
}

const out = {
  meta: { basesCount: bases.length, bagLimit: CONTENT.BAG_LIMIT },
  npcBuySellInfiniteLoopProfits: npcAllProfits,
  baseSellGtRefCount: basePriceAudit.length,
  paperShopToMarketSample: paperShopArbitrage.slice(0, 12),
  karaborsaLv65Sample: kbPriceScan,
  stoneCraftEconomics,
  premiumCompare,
  mineTrade: CONTENT.MINE.trade,
  mineTable,
  dailyNpcSinks,
  upkeepConfig: SINKS.UPKEEP,
  yakutShop: CONTENT.SHOP,
  arenaShop: CONTENT.ARENA_SHOP,
  hallConfig: CONTENT.HALL,
  ahirMaxCompanionCosts: Object.fromEntries(Object.entries(AHIR.COMPANIONS).map(([k, v]) => [k, { faction: v.faction, lvReq: v.lvReq, cost: v.cost }])),
  hanDrinks: HAN.DRINKS,
};

const outPath = path.join(OUT_DIR, '03a_kaynak_gider_arbitraj.json');
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  outPath,
  npcBuySellInfiniteLoopProfitsCount: npcAllProfits.length,
  paperMktSample: paperShopArbitrage.slice(0, 4),
  kbPriceScan: kbPriceScan.slice(0, 5),
  stoneCraftEconomics,
  mineMax: mineTable[mineTable.length - 1],
  dailyNpcSinks,
}, null, 2));
