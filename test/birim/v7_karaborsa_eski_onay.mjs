// V7 GPT2-006: Karaborsa'da eski dönemin/fiyatın onayı yeni rafı satın almaz (ücret yok, kayıt aynı).
//   node --experimental-default-type=module test/birim/v7_karaborsa_eski_onay.mjs [oyun-son]
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { botPlayer }, { rng }, KB] = await Promise.all(['memstore', 'world', 'bots', 'rng', 'karaborsa'].map(al));
const now = Date.parse('2026-12-16T10:00:00+03:00');
const store = new MemoryStore(), p = botPlayer(881001, 40, .9, 'sancak'); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.yakut = 5000; p.createdAt = now - 30 * 864e5;
const { id } = await store.create('kb', p); let s = 0;
const act = (a, t) => dispatch(store, id, a, { now: t, rand: rng(70 + s++), dev: false, bots: true });
const ham = async () => JSON.stringify((await store.byId(id)).state);
const raf = (await act({ type: 'karaborsa.view' }, now)).result, o = raf.offers[0];
const sonra = raf.ends + 60000, yeni = (await act({ type: 'karaborsa.view' }, sonra)).result;
assert.notEqual(yeni.ends, raf.ends);
const once = await ham();
await assert.rejects(() => act({ type: 'karaborsa.buy', i: 0, ends: raf.ends, price: o.price }, sonra), e => e.code === 'stale-offer');
assert.equal(await ham(), once, 'eski dönem onayı kaydı değiştirdi');
await assert.rejects(() => act({ type: 'karaborsa.buy', i: 0, ends: yeni.ends, price: yeni.offers[0].price + 1 }, sonra), e => e.code === 'stale-offer');
assert.equal(await ham(), once, 'yanlış fiyatlı onay kaydı değiştirdi');
const y0 = JSON.parse(once).yakut;
const r = (await act({ type: 'karaborsa.buy', i: 0, ends: yeni.ends, price: yeni.offers[0].price }, sonra)).result;
assert.equal(r.price, yeni.offers[0].price); assert.equal(JSON.parse(await ham()).yakut, y0 - r.price);
await assert.rejects(() => act({ type: 'karaborsa.buy', i: 0, ends: yeni.ends, price: yeni.offers[0].price }, sonra), e => e.code === 'sold');
const r2 = (await act({ type: 'karaborsa.buy', i: 1 }, sonra)).result; assert.ok(r2.price > 0); // alan göndermeyen eski çağrı çalışır
void KB; console.log('GECTI v7_karaborsa_eski_onay');
