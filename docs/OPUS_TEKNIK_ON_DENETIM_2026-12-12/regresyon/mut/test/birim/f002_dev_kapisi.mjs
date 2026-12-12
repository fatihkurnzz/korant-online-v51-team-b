// F-002 / B14: geliştirici işlemleri yalnız env.dev ile çalışır; mağaza profilinde yerel arka uç env.dev=false verir (js/api.js).
// Yetkili sunucu env.dev=false ile koşar; test paneli ve DENEME rozeti son oyuncuya yalnız açık bayrakla (?dev=1 / dd_dev='1') görünür.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'); const imp = f => import(pathToFileURL(path.join(K, f)));
const { MemoryStore } = await imp('shared/memstore.js'), { dispatch } = await imp('shared/world.js'), { charOp } = await imp('shared/account.js');
const st = new MemoryStore(), env = dev => ({ now: Date.UTC(2026, 10, 29), rand: Math.random, dev, bots: false });
const { id } = await charOp(st, 'k', 'char.create', { name: 'Kapici', race: 'sancak', cls: 'warrior', gender: 'm' }, env(false));
let n = 0;
const oz = async () => { const p = (await st.byId(+id)).state; return JSON.stringify([p.lvl, p.xp, p.akce, p.yakut, p.energy, p.premium, p.inv?.length, p.stones, p.stars, p.tut]); };
const once = await oz();
// bütün dev.* eylemleri: yetkisiz çağrı reddedilir ve kayıt değişmez
for (const a of [{ type: 'dev.level', lvl: 50 }, { type: 'dev.energy' }, { type: 'dev.give' }, { type: 'dev.gear' }, { type: 'dev.kit' }, { type: 'dev.unlock' }, { type: 'dev.premium' },
  { type: 'dev.tut' }, { type: 'dev.hisar', op: 'score' }, { type: 'dev.ruler' }, { type: 'dev.mastery' }, { type: 'dev.yok' }]) {
  await assert.rejects(() => dispatch(st, +id, a, env(false)), e => ['forbidden', 'bad-action', 'removed'].includes(e.code), a.type); n++; }
assert.equal(await oz(), once, 'yetkisiz dev.* çağrıları kaydı değiştirmemeli'); n++;
const r = await dispatch(st, +id, { type: 'dev.level', lvl: 20 }, env(true)); assert.equal(r.state.lvl, 20); n++;
const api = fs.readFileSync(path.join(K, 'js/api.js'), 'utf8');
assert.match(api, /dev: !storeBuild\(\)/); n++;
// devUI kapısı davranışla sınanır: ifadesi kaynaktan alınır, sahte ortamla çalıştırılır
const m = api.match(/export const devUI = \(\) => ([^\n]+);/); assert.ok(m, 'devUI tanımı'); n++;
const kapi = ({ store = false, LOCAL = true, DEV = false, q = null, l = null }) =>
  new Function('storeBuild', 'LOCAL', 'DEV', 'params', 'ls', `return (${m[1]});`)(() => store, LOCAL, DEV, { get: k => (k === 'dev' ? q : null) }, { get: k => (k === 'dd_dev' ? l : null) });
assert.equal(kapi({}), false, 'bayraksız yerel oyuncu: panel gizli'); n++;
assert.equal(kapi({ l: '0' }), false); n++;
assert.equal(kapi({ q: '1' }), true, '?dev=1 açar'); n++;
assert.equal(kapi({ l: '1' }), true, "dd_dev='1' açar"); n++;
assert.equal(kapi({ l: '1', q: '0' }), false, '?dev=0 kapatır'); n++;
assert.equal(kapi({ q: '1', store: true }), false, 'mağaza derlemesinde asla'); n++;
assert.equal(kapi({ q: '1', LOCAL: false, DEV: false }), false, 'sunucu geliştirici kipi kapalıyken bayrak açamaz'); n++;
// yetkili sunucu: her istek ortamı dev=false üretir, dev=true üreten yol yoktur
const sun = fs.readFileSync(path.join(K, '..', 'sunucu', 'sunucu.mjs'), 'utf8');
assert.match(sun, /const envOf = \(req, extra = \{\}\) => \(\{ now: clock\(\), rand, dev: false/); n++;
assert.ok(!/\bdev:\s*(true|!|process|[A-Z_]+\b(?<!false))/.test(sun.replace(/dev: false/g, '')), 'sunucuda dev açan yol olmamalı'); n++;
console.log(JSON.stringify({ status: 'PASS', checks: n }));
