import path from 'node:path'; import { pathToFileURL } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'), imp = f => import(pathToFileURL(path.join(K, 'shared', f + '.js')));
const S = await imp('state'), { MemoryStore } = await imp('memstore'), { dispatch } = await imp('world');
const now = Date.parse('2026-12-12T12:00:00Z');
const st = new MemoryStore(); const p = S.newPlayer({ name: 'Yigin', faction: 'sancak', cls: 'rogue' }, now);
// başlangıç hançeri kuşanılı: tabanını bilinmeyen kimliğe çevir (ör. içerikten kaldırılmış eşya)
const wr = p.heroes.h0.eq.wr; p.items.find(i => i.id === wr).b = 'w:kaldirildi:0';
const { id } = await st.create('t', JSON.parse(JSON.stringify(p)));
for (const a of [{ type: 'ping' }, { type: 'item.unequip', slot: 'wr' }, { type: 'npc.sell', id: wr }]) try { await dispatch(st, id, a, { now, rand: Math.random, guard: true, kor: true }); console.log(a.type, 'ok'); } catch (e) { console.log(a.type, 'HATA', e.code, e.stack.split('\n').slice(0, 4).join(' | ')); }
