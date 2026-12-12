// Bütün dispatch işlemleri × düşmanca argümanlar: GameError dışı istisna (sunucuda 500) ve başarılı işlem sonrası durum bozulması.
import { MemoryStore } from '../oyun-son/shared/memstore.js';
import { dispatch, WORLD_ACTIONS } from '../oyun-son/shared/world.js';
import { ACTIONS } from '../oyun-son/shared/game.js';
import { charOp } from '../oyun-son/shared/account.js';
import { GameError } from '../oyun-son/shared/util.js';
const SEED = +(process.argv[2] || 1);
let x = SEED; const rand = () => (x = (x * 48271) % 2147483647) / 2147483647;
let t = Date.UTC(2026, 11, 12, 12);
const env = () => ({ now: t, rand, dev: false, bots: true, guard: true, kor: true, nonce: () => Math.floor(rand() * 4e9), rules: 'R', build: 'R' });
const store = new MemoryStore();
const A = await charOp(store, 'u:a', 'char.create', { name: 'Fuzzer', race: 'sancak', cls: 'warrior', g: 'm' }, env());
const B = await charOp(store, 'u:b', 'char.create', { name: 'Hedef', race: 'ocak', cls: 'priest', g: 'f' }, env());
const pid = +A.id, pid2 = +B.id;
async function prep(id) { const r = await store.byId(id); Object.assign(r.state, { lvl: 60, akce: 5e6, yakut: 5000, toz: 5000, ore: 500, seals: 50, embers: 50, charms: 20, createdAt: t - 40 * 864e5 }); await store.commit([{ t: 'player', id, state: r.state, ver: r.ver }]); }
await prep(pid); await prep(pid2);
const types = [...new Set([...WORLD_ACTIONS, ...ACTIONS])].filter(a => !a.startsWith('dev.'));
const itemIds = async () => { const r = await store.byId(pid); return (r.state.bag || r.state.items || []).slice(0, 3).map(i => i.id ?? i); };
const evil = [undefined, null, -1, 0, 1.5, 1e15, -1e15, NaN, '1', '', 'x'.repeat(5000), '__proto__', 'constructor', {}, [], [1, 2], { __proto__: { a: 1 } }, true, String(pid2), pid2, 9999999];
const keys = ['id', 'ids', 'n', 'to', 'item', 'slot', 'price', 'qty', 'k', 'stage', 'mode', 'tab', 'text', 'name', 'skill', 'hero', 't', 'kind', 'b', 'tier', 'code', 'target', 'room', 'amount', 'gold'];
const crash = {}, corrupt = {}, okCount = {};
function scan(o, path = 's', out = []) {
  if (out.length > 5) return out;
  if (typeof o === 'number' && !Number.isFinite(o)) out.push(path + '=' + o);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) scan(v, path + '.' + k, out);
  return out;
}
const money = s => ['akce','toz','yakut','charms','energy','ore','san','seals','embers','kozp','kozr','avTok','nisan','berat','xp','lvl'].filter(k => typeof s[k] === 'number' && s[k] < 0).map(k => k + '=' + s[k]);
const kos = {}; let curType = null; const oc = store.commit.bind(store);
store.commit = async ops => { const ok = await oc(ops); if (ok && curType) for (const o of ops) if (o.t !== 'player' && o.ver === undefined) { const k = curType + ' → ' + o.t + ' ' + o.coll; kos[k] = (kos[k] || 0) + 1; } return ok; };
let n = 0;
for (const type of types) { curType = type;
  const ids = await itemIds();
  const argsets = [{}, ...keys.flatMap(k => evil.map(v => ({ [k]: v }))), { ids }, { id: ids[0] }, { id: ids[0], price: 1 }, { id: ids[0], n: -3 }, { ids: [ids[0], ids[0], ids[0]] }];
  for (const a of argsets) {
    n++; t += 1500;
    const before = (await store.byId(pid)).state;
    try {
      const r = await dispatch(store, pid, { ...a, type }, env());
      okCount[type] = (okCount[type] || 0) + 1;
      const s = (await store.byId(pid)).state, bad = [...scan(s), ...money(s)];
      const s2 = (await store.byId(pid2)).state, bad2 = [...scan(s2).map(z => 'B:' + z), ...money(s2).map(z => 'B:' + z)];
      if (bad.length || bad2.length) { (corrupt[type] ||= []).push({ a: JSON.stringify(a).slice(0, 120), bad: [...bad, ...bad2] }); if (bad.length) { const r0 = await store.byId(pid); await store.commit([{ t: 'player', id: pid, state: before, ver: r0.ver }]); } }
    } catch (e) {
      if (!(e instanceof GameError)) (crash[type] ||= []).push({ a: JSON.stringify(a, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? String(v) : v).slice(0, 120), e: String(e?.stack || e).split('\n').slice(0, 3).join(' | ') });
    }
  }
}
const ozet = { seed: SEED, istek: n, basarili: Object.values(okCount).reduce((a,b)=>a+b,0), basarili_tur: Object.keys(okCount).length, tur: types.length, crash_tur: Object.keys(crash).length, corrupt_tur: Object.keys(corrupt).length };
curType = null; console.log(JSON.stringify({ kosulsuz: kos, ozet, crash: Object.fromEntries(Object.entries(crash).map(([k, v]) => [k, { n: v.length, ornek: v.slice(0, 3) }])), corrupt: Object.fromEntries(Object.entries(corrupt).map(([k, v]) => [k, { n: v.length, ornek: v.slice(0, 3) }])) }, null, 1));
