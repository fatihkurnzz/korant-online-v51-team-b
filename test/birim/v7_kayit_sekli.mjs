// Güvenlik/sağlamlık (17.12 denetimi): biçimi geçerli ama içeriği bozuk yerel kayıt kurtarma kartına gitmeli, açılışı kilitlememeli.
//   node --experimental-default-type=module test/birim/v7_kayit_sekli.mjs [oyun-son]
// js/api.js tarayıcı modülüdür (window/localStorage); iki SAF işlev (kayitSekli, kayitCoz) kaynak metninden alınıp burada çalıştırılır.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), src = readFileSync(resolve(kok, 'js/api.js'), 'utf8');
const al = ad => { const i = src.indexOf(`export function ${ad}(`); assert.ok(i >= 0, ad + ' bulunamadı'); let d = 0, j = src.indexOf('{', src.indexOf(')', i)); const b = j;
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; } return src.slice(i + 7, j + 1); };
const SAVE_V = +/const SAVE_V\s*=\s*(\d+)/.exec(src)[1];
const { kayitSekli, kayitCoz } = new Function('SAVE_V', 'GOC', `${al('kayitSekli')}\n${al('kayitCoz')}\nreturn { kayitSekli, kayitCoz };`)(SAVE_V, {});
const sh = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { botPlayer }, { rng }] = await Promise.all(['memstore', 'world', 'bots', 'rng'].map(sh));
// Gerçek kayıtlar: zengin oyuncu + birkaç işlem (posta/pazar/haber belgeleri oluşsun) → geçerli sayılmalı
const store = new MemoryStore();
for (const [i, halk] of ['sancak', 'ocak'].entries()) { const p = botPlayer(880000 + i, 50, .9, halk); delete p.bot; if (p.tut) p.tut.end = 'skip'; const { id } = await store.create('ks' + i, p);
  for (const t of ['ping', 'mail.list', 'karaborsa.view', 'online.tick']) await dispatch(store, id, { type: t }, { now: Date.parse('2026-12-17T12:00:00+03:00'), rand: rng(5 + i), dev: false, bots: true }).catch(() => { }); }
const saglam = () => JSON.parse(JSON.stringify(store.dump()));
assert.equal(kayitSekli(saglam()), true, 'gerçek kayıt reddedildi');
assert.equal(kayitCoz(JSON.stringify({ v: SAVE_V, dump: saglam() })).ok, true);
{ const d = saglam(); for (const k of ['items', 'heroes', 'daily', 'weekly', 'monthly', 'market', 'stones', 'lvl', 'akce']) delete d.players[0].state[k]; assert.equal(kayitSekli(d), true, 'eksik alan (eski kayıt) reddedilmemeli'); }
{ const d = saglam(); d.players[0].state.akce = null; d.players[0].state.xp = null; assert.equal(kayitSekli(d), true, 'null sayı (NaN kaydı) reddedilmemeli: kurallar onarır'); }
const BOZ = [
  ['eşya listesi metin', d => { d.players[0].state.items = 'x'; }], ['eşya listesi null', d => { d.players[0].state.items = null; }],
  ['kahramanlar null', d => { d.players[0].state.heroes = null; }], ['günlük null', d => { d.players[1].state.daily = null; }],
  ['seviye metin', d => { d.players[0].state.lvl = '<img src=x>'; }], ['akçe nesne', d => { d.players[0].state.akce = {}; }],
  ['kayıt satırı nesne değil', d => { d.players[0] = 7; }], ['durum yok', d => { delete d.players[0].state; }],
  ['belge satırı çözülemiyor', d => { const c = d.docs.find(x => x[1].length); assert.ok(c, 'belge yok'); c[1][0].json = '{bad'; }],
  ['belge koleksiyonu biçimsiz', d => { d.docs.push('x'); }],
];
for (const [ad, f] of BOZ) { const d = saglam(); f(d); assert.equal(kayitSekli(d), false, ad + ': bozuk kayıt kabul edildi'); assert.deepEqual(kayitCoz(JSON.stringify({ v: SAVE_V, dump: d })).neden, 'bozuk', ad); }
console.log('GECTI v7_kayit_sekli', BOZ.length, 'bozuk biçim reddedildi, gerçek ve eksik alanlı kayıt kabul edildi');
