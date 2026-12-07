import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { dropRows } from '../../oyun-son/shared/drops.js';
import { KOZ_MILLI_UNITS, KOZ_WHOLE_UNITS, kozCredit, kozPay } from '../../oyun-son/shared/katki.js';
import { NOBET } from '../../oyun-son/shared/nobet.js';
import { HAFTASONU, oyuncu, savas, yukle } from './ortak.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const OYUN_SON = path.join(REPO, 'oyun-son');
const M = await yukle(OYUN_SON);

const emberOf = loot => (loot || []).filter(r => r.t === 'ember').reduce((s, r) => s + r.n, 0);
const env = (now, seed) => ({ now, rand: M.rng(seed), dev: false, bots: false });
const cleanEnv = extra => ({
  PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
  TZ: 'UTC',
  LC_ALL: 'C.UTF-8',
  ...extra,
});

test('1) personal kaynağı sabit nokta ve eski/yeni taşma korunumu', () => {
  assert.equal(KOZ_MILLI_UNITS, 1024);
  assert.equal(KOZ_WHOLE_UNITS, 1024000);

  const valid = kozPay({ D: 50000, H: 10000, A: 0, M: 0, C: 0, acts: 20, eff: 20, bHp: 100000 });
  assert.equal(valid.ok, true);
  assert(Number.isSafeInteger(valid.payUnits) && valid.payUnits > 0);

  assert.equal(kozPay({ D: 50000, H: 0, A: 0, M: 0, C: 0, acts: 2, eff: 2, bHp: 100000 }).payUnits, 0);
  assert.equal(kozPay({ D: 50000, H: 0, A: 0, M: 0, C: 0, acts: 10, eff: 1, bHp: 100000 }).payUnits, 0);
  assert.equal(kozPay({ D: 0, H: 25000, A: 0, M: 0, C: 0, acts: 20, eff: 20, bHp: 100000 }).payUnits, 0);

  const carryUp = kozCredit(999, 500, 1024 + 524);
  assert.equal(carryUp.ember, 1);
  assert.equal(carryUp.kozp, 1);
  assert.equal(carryUp.kozr, 0);

  const credit = kozCredit(999, 500, 1024 + 100);
  assert.equal(credit.ember, 1);
  assert.equal(credit.kozp, 0);
  assert.equal(credit.kozr, 600);
});

test('2) raid_mail botsuz baraj 0/2/7 ve katılımsız ret', () => {
  const week = M.weekKey(HAFTASONU);
  for (const [share, want] of [[0, 0], [0.10, 0], [0.75, 2], [1.0, 7]]) {
    const doc = M.newRaid(week, 40);
    if (share > 0) M.addHit(doc, 'focus', 'Odak', 'sancak', Math.ceil(doc.target * share));
    const payout = M.payout(doc, false);
    const mail = payout.mails.find(m => m.to === 'focus');
    assert.equal(emberOf(mail?.give), want);
  }
});

test('3) monthly, depth, nobet, drops yasal Köz kaynakları ve tekrar koruması', () => {
  // monthly 6/6 -> +2
  const pm = oyuncu(M, 'sur', 65, 'rare7', 9001, 'sancak');
  const em = env(HAFTASONU, 804000001);
  M.tick(pm, em.now);
  pm.monthly.bonusRequired = M.MONTHLY.map(q => q.id);
  pm.monthly.q = Object.fromEntries(M.MONTHLY.map(q => [q.key, q.need]));
  const beforeM = pm.embers;
  for (const q of M.MONTHLY) M.apply(pm, { type: 'monthly.claim', id: q.id }, em);
  const bonus = M.apply(pm, { type: 'monthly.bonus' }, em);
  assert.equal(pm.embers - beforeM, 2);
  assert.equal(emberOf(bonus.loot), 2);
  assert.throws(() => M.apply(pm, { type: 'monthly.bonus' }, em));

  // depth son kat -> +1 ve depth-done
  const pd = oyuncu(M, 'sur', 65, 'rare7', 9002, 'sancak');
  M.tick(pd, HAFTASONU);
  pd.depth = M.CLIMB.floors - 1;
  const rd = savas(M, pd, { mode: 'depth' }, HAFTASONU, 804000101, { kontrolReplay: true });
  assert.equal(rd.res.win, true);
  assert.equal(emberOf(rd.res.loot), 1);
  assert.equal(pd.depth, M.CLIMB.floors);
  assert.throws(() => M.apply(pd, { type: 'battle.start', mode: 'depth' }, env(HAFTASONU, 804000103)),
    e => e.code === 'depth-done');

  // nobet ve drops tabloları
  assert.equal(emberOf(NOBET.chests.green.give), 1);
  assert.equal(emberOf(NOBET.chests.blue.give), 3);
  for (const [rank, rate] of [['e', 0.002], ['c', 0.03], ['b', 0.05]]) {
    const [mob] = Object.entries(M.MOBS).find(([, x]) => (rank === 'b' ? x.boss && Array.isArray(x.uniques) : !x.boss));
    assert.equal(dropRows(mob, rank).find(r => r[0] === 'ember')[1], rate);
  }
});

test('4) akin gerçek savaşta <500 ve >=500 Köz sınırı + günlük 3 hak', () => {
  // Düşük seviye ve silahsız/ekipmansız -> skor < 500, Köz 0
  const weak = oyuncu(M, 'sur', 50, 'q0.1', 9003, 'sancak');
  M.tick(weak, HAFTASONU);
  for (const slot of Object.keys({ ...weak.heroes.h0.eq })) {
    M.apply(weak, { type: 'item.unequip', hero: 'h0', slot }, env(HAFTASONU, 1));
  }
  const weakBefore = weak.embers;
  const weakRes = savas(M, weak, { mode: 'akin' }, HAFTASONU, 804100001, { kontrolReplay: true });
  assert(weakRes.res.score < M.RULES.akin.emberAt, `beklenen <500 skor, gelen=${weakRes.res.score}`);
  assert.equal(emberOf(weakRes.res.loot), 0);
  assert.equal(weak.embers, weakBefore);

  // Güçlü Sv65 rare7 -> >=500 skorla +1 Köz, 3 hak sonrası limit
  const strong = oyuncu(M, 'sur', 65, 'rare7', 9004, 'sancak');
  M.tick(strong, HAFTASONU);
  let sawHigh = false;
  for (let k = 0; k < 3; k++) {
    const b0 = strong.embers;
    const r = savas(M, strong, { mode: 'akin' }, HAFTASONU, 804200001 + k * 7, { kontrolReplay: k === 0 });
    if (r.res.score >= M.RULES.akin.emberAt) {
      sawHigh = true;
      assert.equal(emberOf(r.res.loot), 1);
      assert.equal(strong.embers - b0, 1);
    } else {
      assert.equal(emberOf(r.res.loot), 0);
    }
  }
  assert(sawHigh, 'Sv65 rare7 ile en az 1 Akın savaşında >=500 skor bekleniyordu');
  assert.throws(() => M.apply(strong, { type: 'battle.start', mode: 'akin' }, env(HAFTASONU, 804200999)));
});

test('5) örs (anvil.upgrade) Köz kuralları: harcamasız, ×1.2, +5 taban ve +10 tavan', () => {
  const p = oyuncu(M, 'sur', 65, 'rare5', 9005, 'sancak');
  M.tick(p, HAFTASONU);
  const it = p.items.find(x => x.id === p.heroes.h0.eq.wr);
  assert(it && it.p === 5);
  p.akce = 50_000_000;
  p.stones = [999, 999, 999];
  p.embers = 0;

  assert.throws(() => M.apply(p, { type: 'anvil.upgrade', id: it.id, ember: true }, { now: HAFTASONU, rand: () => 0.1 }),
    e => e.code === 'no-ember');

  // ember=false iken 0 Köz harcanır; +5'te başarısızlık +5 altına düşmez
  const rNoEmber = M.apply(p, { type: 'anvil.upgrade', id: it.id, ember: false }, { now: HAFTASONU, rand: () => 0.999999 });
  assert.equal(rNoEmber.out, 'fail');
  assert.equal(rNoEmber.plus, M.SAFE_PLUS);
  assert.equal(p.embers, 0);

  // ember=true iken 1 Köz harcanır ve ok = upOdds(..., {ember:true})
  p.embers = 3;
  const expectedOdds = M.upOdds(it, { ember: true, fog: false });
  const rWithEmber = M.apply(p, { type: 'anvil.upgrade', id: it.id, ember: true }, { now: HAFTASONU, rand: () => 0.0 });
  assert.equal(rWithEmber.out, 'ok');
  assert.equal(rWithEmber.plus, 6);
  assert.equal(p.embers, 2);
  if (!rWithEmber.fog) {
    assert(Math.abs(rWithEmber.odds.ok - expectedOdds.ok) < 1e-12);
    assert(Math.abs(expectedOdds.ok - Math.min(1, M.UP_CHANCE[5] * M.EMBER_MULT)) < 1e-12);
  }

  // +6 üzeri başarısızlıkta charm=false ise en fazla 1 düşer ve SAFE_PLUS altına inmez
  it.p = 7;
  const rDrop = M.apply(p, { type: 'anvil.upgrade', id: it.id, charm: false, ember: false }, { now: HAFTASONU, rand: () => 0.999999 });
  assert.equal(rDrop.out, 'drop');
  assert.equal(rDrop.plus, 6);

  // +0 ve +MAX_PLUS sınırları
  it.p = 0;
  assert.throws(() => M.apply(p, { type: 'anvil.upgrade', id: it.id, ember: true }, { now: HAFTASONU, rand: () => 0.1 }),
    e => e.code === 'ember-useless');
  it.p = M.maxPlusOf(it);
  assert.equal(it.p, M.MAX_PLUS);
  assert.throws(() => M.apply(p, { type: 'anvil.upgrade', id: it.id, ember: false }, { now: HAFTASONU, rand: () => 0.1 }),
    e => e.code === 'max-plus');
});

test('6) kısa canlı EKONOMI_65 XP ve cüzdan korunumu duman testi (DAYS=45, TIERS=3)', () => {
  const res = spawnSync(
    process.execPath,
    ['--experimental-default-type=module', 'test/pve/EKONOMI_65.mjs', 'oyun-son'],
    {
      cwd: REPO,
      encoding: 'utf8',
      env: cleanEnv({
        PATHS: 'sur',
        TIERS: '3',
        DAYS: '45',
        POLICY_CAP: '70',
        SEED_OFFSET: '803100001',
      }),
    },
  );
  assert.equal(res.status, 0, res.stderr);
  const data = JSON.parse(res.stdout);
  assert.equal(data.rows.length, 1);
  assert(data.checks > 0);
  const row = data.rows[0];
  assert(row.first65 !== null && row.first65 <= 45, `first65=${row.first65}`);
  assert.equal(row.days.length, 45);
  for (const d of row.days) {
    for (const k of ['akce', 'yakut', 'ore', 'energy']) {
      assert(d[k] >= 0, `negatif bakiye ${k} gün=${d.day}`);
    }
  }
  for (const k of Object.keys(row.end)) {
    const ledgerDelta = Object.values(row.ledger).reduce((s, l) => s + l[k], 0);
    assert.equal(row.end[k] - row.begin[k], ledgerDelta, `cüzdan farkı ${k}`);
  }
});

test('7) canlı 65 günlük Normal rota defter testi (low, TIERS=0, H1_ROUTE_ONLY=1)', () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'h1-defter-test-'));
  try {
    const ledgerPath = path.join(tmp, 'route.jsonl');
    const humansPath = process.env.TEST_H1_HUMANS || path.join(tmp, 'humans.json');
    if (!process.env.TEST_H1_HUMANS) {
      writeFileSync(humansPath, JSON.stringify({ bots: false, rows: [] }));
    }
    const res = spawnSync(
      process.execPath,
      ['--experimental-default-type=module', 'test/pve/EKONOMI_65.mjs', 'oyun-son'],
      {
        cwd: REPO,
        encoding: 'utf8',
        env: cleanEnv({
          H1_HUMANS: humansPath,
          H1_SERVER: 'low',
          H1_LEDGER: ledgerPath,
          H1_ROUTE_ONLY: '1',
          PATHS: 'sur',
          TIERS: '0',
          DAYS: '65',
          POLICY_CAP: '70',
          SEED_OFFSET: '1431000001',
          SWAP_FACTION: '0',
        }),
      },
    );
    assert.equal(res.status, 0, res.stderr);
    const out = JSON.parse(res.stdout);
    assert.equal(out.rows.length, 1);
    assert.equal(out.rows[0].paid, 0);
    assert.equal(out.rows[0].bronzeDays, 0);

    const rows = readFileSync(ledgerPath, 'utf8').trim().split('\n').map(l => JSON.parse(l));
    assert.equal(rows.length, 65);
    let prevBalance = 0;
    let prevIncome = 0;
    let prevSpent = 0;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      assert.equal(r.day, i + 1);
      const totalIncome = Object.values(r.source).reduce((s, x) => s + x, 0);
      const gain = totalIncome - prevIncome;
      const spent = r.spent.ember - prevSpent;
      assert.equal(prevBalance + gain - spent, r.balance);
      assert(r.balance >= 0);
      assert.equal(r.source.personal, 0);
      assert.equal(r.source.raid_mail, 0);
      assert.equal(r.source.nobet, 0);
      prevBalance = r.balance;
      prevIncome = totalIncome;
      prevSpent = r.spent.ember;
    }
    const last = rows.at(-1);
    assert(last.source.akin >= 1, `65 gün sonunda Akın >= 1 Köz bekleniyordu, gelen=${last.source.akin}`);
    const firstHighAkinIdx = rows.findIndex(r => r.events.some(e => e.source === 'akin_attempt' && e.score >= 500));
    assert(firstHighAkinIdx >= 0);
    const spentBefore = firstHighAkinIdx > 0 ? rows[firstHighAkinIdx - 1].spent.ember : 0;
    assert.equal(spentBefore, 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
