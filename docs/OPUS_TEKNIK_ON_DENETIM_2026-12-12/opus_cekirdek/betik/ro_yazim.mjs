// Salt-okur (READ_ONLY) işlemlerin oyuncu sürümü olmadan yazdığı paylaşılan belgeleri ölçer.
import fs from 'node:fs';
import { MemoryStore } from '../oyun-son/shared/memstore.js';
import { dispatch } from '../oyun-son/shared/world.js';
import { charOp } from '../oyun-son/shared/account.js';
const src = fs.readFileSync(new URL('../oyun-son/shared/world.js', import.meta.url), 'utf8');
const names = new Set();
for (const f of fs.readdirSync(new URL('../oyun-son/shared/', import.meta.url)).filter(f => f.endsWith('.js'))) {
  const s = fs.readFileSync(new URL('../oyun-son/shared/' + f, import.meta.url), 'utf8');
  for (const m of s.matchAll(/READ_ONLY\s*=\s*(?:new Set\()?\[([^\]]*)\]/g)) for (const n of m[1].matchAll(/'([a-z][\w.]*)'/g)) names.add(n[1]);
}
// coop/nobet/baskin READ_ONLY dinamik: kaynak taraması
for (const f of ['coop.js','nobet.js','baskin.js','pvpops.js']) { const s = fs.readFileSync(new URL('../oyun-son/shared/' + f, import.meta.url), 'utf8'); for (const m of s.matchAll(/READ_ONLY[^\n]*\[([^\]]*)\]/g)) for (const n of m[1].matchAll(/'([a-z][\w.]*)'/g)) names.add(n[1]); }
const store = new MemoryStore();
let t = Date.UTC(2026, 11, 12, 12); let x = 1; const rand = () => (x = (x * 48271) % 2147483647) / 2147483647;
const env = (bots) => ({ now: t, rand, dev: false, bots, guard: true, kor: true, nonce: () => Math.floor(rand() * 4e9), rules: 'R', build: 'R' });
const looks = [{ name: 'Denetci', race: 'sancak', cls: 'warrior', g: 'm' }, { name: 'Ikinci', race: 'ocak', cls: 'mage', g: 'f' }];
const ids = [];
for (const [i, L] of looks.entries()) { const r = await charOp(store, 'u:a' + i, 'char.create', L, env(true)).catch(e => ({ err: e.code + ' ' + e.message })); ids.push(r.id); if (r.err) console.log('create', r.err); }
// seviyeyi ve yaşı yükselt (ön koşul)
for (const id of ids) { const r = await store.byId(+id); r.state.lvl = 60; r.state.createdAt = t - 30 * 864e5; await store.commit([{ t: 'player', id: +id, state: r.state, ver: r.ver }]); }
const out = {};
const orig = store.commit.bind(store); let cur = null;
store.commit = async ops => { if (cur && !ops.some(o => o.t === 'player')) (out[cur] ||= []).push(...ops.map(o => `${o.t} ${o.coll} ver=${o.ver === undefined ? 'KOSULSUZ' : o.ver}`)); return orig(ops); };
for (const bots of [true, false]) for (const n of [...names].sort()) {
  cur = (bots ? 'bots:' : 'nobots:') + n;
  try { await dispatch(store, +ids[0], { type: n }, env(bots)); } catch (e) { (out[cur] ||= []).push('ERR ' + e.code); }
  t += 1000;
}
cur = null;
const yaz = Object.fromEntries(Object.entries(out).filter(([, v]) => v.some(s => !s.startsWith('ERR'))));
console.log(JSON.stringify({ toplam_ro: names.size, ro: [...names].sort(), yazanlar: yaz }, null, 1));
