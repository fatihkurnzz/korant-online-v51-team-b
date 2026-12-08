// P7A-AL: online.tick ve online.claim otoriter zamanlama denetimleri:
// - 5 dk (300 sn) dolmadan early claim 'not-yet' ile reddedilir.
// - Sandiklar sirayla alinir (once 0 alinmadan 1 alinamazz).
// - online.claim(0) sonrasinda o.at = env.now ve o.ms = 0 yazilir; onceki aralik bir sonraki sandiga sizmaz.
// - Ayni sandigin ikinci kez alinmasi 'claimed' ile reddedilir.
//   node test/birim/cevrimici_odul.mjs [oyun-son]
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const kok = resolve(process.argv[2] || 'oyun-son');
const load = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { newPlayer, tick }, { rng }] = await Promise.all(['memstore', 'world', 'state', 'rng'].map(load));

let now = Date.UTC(2026, 11, 8, 12, 0, 0);
const store = new MemoryStore();
const p = newPlayer({ name: 'OdulDeneme', faction: 'sancak', cls: 'warrior' }, now - 3600_000);
p.tut.end = 'skip';
p.lvl = 15;
tick(p, now);
const pid = (await store.create('OdulDeneme', p)).id;
const act = async (type, args = {}) => (await dispatch(store, pid, { type, ...args }, { now, rand: rng(11), dev: false, bots: false })).result;
const st = async () => (await store.byId(pid)).state;

// 1) Ilk tick: baslangic zamani kaydedilir, sure 0 ms
const t0 = await act('online.tick');
assert.equal(t0.ms, 0);
assert.deepEqual(t0.got, []);

// 2) Tek adimda buyuk sicrama ONLINE.gapMs (90 sn) ile sinirlidir; 4 dk 59 sn dolmadan erken alim reddedilmeli (not-yet)
for (const dt of [60_000, 60_000, 60_000, 60_000, 59_000]) {
  now += dt;
  await act('online.tick');
}
now += 0;
const tEarly = await act('online.tick');
assert.equal(tEarly.ms, 299_000);
await assert.rejects(() => act('online.claim', { i: 0 }), e => e.code === 'not-yet');

// 3) 1 sn daha gecti -> tam 300_000 ms, ama index 1 sirasiz oldugu icin reddedilmeli
now += 1_000;
const tReady = await act('online.tick');
assert.equal(tReady.ms, 300_000);
await assert.rejects(() => act('online.claim', { i: 1 }), e => e.code === 'not-yet');

// 4) index 0 hak edildiginde alim: bekleme sonrasi artan sure bir sonraki sandiga TASINMAZ (o.at = claim zamani)
now += 10_000; // tick olmadan 10 sn bekleme
const claimT = now;
const c0 = await act('online.claim', { i: 0 });
assert.equal(c0.i, 0);
assert.ok(Array.isArray(c0.loot) && c0.loot.length > 0);
const sAfter = await st();
assert.deepEqual(sAfter.online.got, [0]);
assert.equal(sAfter.online.ms, 0);
assert.equal(sAfter.online.at, claimT, 'o.at must be set to claim timestamp');

// 5) 1 sn sonra online.tick yalniz 1000 ms ilerler (claim oncesi 10 sn sizmaz)
now += 1_000;
const tNext = await act('online.tick');
assert.equal(tNext.ms, 1_000);
assert.deepEqual(tNext.got, [0]);

// 6) Ayni sandik (0) ikinci kez alinamazz -> claimed
await assert.rejects(() => act('online.claim', { i: 0 }), e => e.code === 'claimed');

console.log('cevrimici_odul: 6 test GECTI');
