import assert from 'node:assert/strict';
import { ENERGY, PREMIUM } from '../../oyun-son/shared/content.js';
import { newPlayer, perks } from '../../oyun-son/shared/state.js';
import { apply, tick } from '../../oyun-son/shared/game.js';
import { applyPurchase, productOf } from '../../oyun-son/shared/pay.js';
import { rng } from '../../oyun-son/shared/rng.js';

const DAY = 86_400_000;
const now = Date.parse('2026-12-01T00:00:00+03:00');
const buy = { type: 'premium.buy', tier: 1 };
const stage = { type: 'battle.start', mode: 'stage', stage: '1-1' };
const expected = [
  [0, 0, 1, 0], [0.10, 0.10, 1.05, 0.05],
  [0.27, 0.20, 1.10, 0.10], [0.47, 0.30, 1.15, 0.20],
];
const modifiers = ({ xp, akce, mine, drop }) => [xp, akce, mine, drop];
const outcomes = [];
assert.deepEqual(PREMIUM.map(modifiers), expected);
assert.equal(PREMIUM[1].cost, 500);
assert.equal(ENERGY.dailyBattleCap, 100);

for (const faction of ['sancak', 'ocak']) {
  const env = { now, dev: false, rand: rng(974700101) };
  const make = () => newPlayer({ name: 'Kalibrasyon', faction, cls: 'warrior' }, now);
  const bronze = make();
  bronze.yakut = 499;
  const initial = structuredClone(bronze.premium);
  assert.throws(() => apply(bronze, buy, env), { code: 'no-yakut' });
  assert.deepEqual(bronze.premium, initial);
  assert.equal(bronze.yakut, 499);

  bronze.yakut = 1000;
  apply(bronze, buy, env);
  assert.equal(bronze.yakut, 500);
  assert.equal(bronze.premium.until, now + 30 * DAY);
  apply(bronze, buy, { ...env, now: now + DAY });
  assert.equal(bronze.yakut, 0);
  assert.equal(bronze.premium.until, now + 60 * DAY);
  assert.deepEqual(modifiers(perks(bronze, now + 60 * DAY - 1)), expected[1]);
  assert.deepEqual(modifiers(perks(bronze, now + 60 * DAY)), expected[0]);

  for (const tier of [2, 3]) {
    const player = make();
    assert.throws(() => apply(player, { ...buy, tier }, env), { code: 'real-money-only' });
    const sku = productOf(tier === 2 ? 'prem2' : 'prem3');
    assert.equal(applyPurchase(player, sku, now).pdays, 30);
    applyPurchase(player, sku, now + DAY);
    assert.equal(player.premium.until, now + 60 * DAY);
    assert.deepEqual(modifiers(perks(player, now + 60 * DAY - 1)), expected[tier]);
    assert.deepEqual(modifiers(perks(player, now + 60 * DAY)), expected[0]);
  }

  const farmlimit = make();
  farmlimit.lvl = 20;
  farmlimit.tut.end = 'skip';
  farmlimit.stages['1-1'] = 3;
  farmlimit.daily.farmRuns = 99;
  const capped = structuredClone(farmlimit);
  capped.daily.farmRuns = 100;
  assert(apply(farmlimit, stage, env).battle);
  assert.equal(farmlimit.daily.farmRuns, 100);
  const before = capped.energy;
  assert.throws(() => apply(capped, stage, env), { code: 'farm-daily-cap' });
  assert.equal(capped.energy, before);
  assert.equal(capped.battle, null);
  tick(capped, now + DAY);
  assert.equal(capped.daily.farmRuns || 0, 0);
  assert(apply(capped, stage, { ...env, now: now + DAY }).battle);
  outcomes.push({ faction, bronzeCost: 500, extensionDays: 60, accepted99: true, rejected100: true });
}

console.log(JSON.stringify({ status: 'PASS', outcomes }, null, 2));
