// O-9 (B3 isteği, B2 uyguladı): dungeonLootPreview + codex.dungeon. Salt okunur, olasılık yok, en çok 4 kayıt, zar çağrılmaz;
// her kayıt ya kipin sabit ödül tablosunda (climbRewards / kuleRewards / RULES.well / RULES.rift) ya da kipin olası yaratık
// havuzunun dropRows satırlarında bulunur. codex.stage ve codex.dungeon oyuncu kaydını yazmaz (READ_ONLY).
//   node test/birim/zindan_onizleme.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), load = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [D, P, K, Z, { MemoryStore }, { dispatch }, { newPlayer, tick }, { rng }] = await Promise.all(['drops', 'pvp', 'kule', 'zones', 'memstore', 'world', 'state', 'rng'].map(load));
let n = 0;
const rnd = Math.random; Math.random = () => { throw new Error('önizleme zar çağırmamalı'); };
const kimlik = d => d.t === 'stone' ? 'stone' + d.g : d.t;
const killIds = units => new Set(units.flatMap(u => D.dropRows(u.mob, u.rank).filter(r => r[1] > 0).map(r => r[0])));
const cult = Object.entries(Z.MOBS).filter(([, m]) => m.cult && !m.boss && !m.event).map(([id]) => id);
const bicim = (a, ad) => {
  assert.ok(a.length <= 4, ad + ': ≤4'); n++;
  for (const x of a) { assert.deepEqual(Object.keys(x).sort(), ['derece', 'id', 'tip'], ad + ': olasılık alanı yok'); assert.ok([0, 1, 2].includes(x.derece)); }
  assert.equal(new Set(a.map(x => x.id)).size, a.length, ad + ': tekrar yok'); n++;
};
for (let f = 1; f <= P.CLIMB.floors; f++) {
  const a = D.dungeonLootPreview('depth', 40, f); bicim(a, 'depth ' + f);
  const kaynak = new Set(P.climbRewards(f).map(kimlik));
  for (const x of a) { assert.ok(kaynak.has(x.id), `depth ${f}: ${x.id} climbRewards'ta`); n++; }
  assert.ok(a.length >= 1);
}
assert.deepEqual(D.dungeonLootPreview('depth', 40, P.CLIMB.floors + 1), [], 'son kattan sonrası boş'); n++;
for (const f of [1, 2, 9, 10, 11, 20, 55, 100]) {
  const a = D.dungeonLootPreview('kule', 65, f); bicim(a, 'kule ' + f);
  const sabit = new Set(K.kuleRewards(f).map(kimlik)), havuz = killIds([...cult.flatMap(mob => [{ mob, rank: 'n' }, { mob, rank: 'e' }]), ...(K.isBossFloor(f) ? [{ mob: 'bozdag', rank: 'b' }] : [])]);
  for (const x of a) { assert.ok(sabit.has(x.id) || havuz.has(x.id), `kule ${f}: ${x.id} kaynakta`); n++; }
}
for (const L of [1, 20, 40, 65]) {
  const w = D.dungeonLootPreview('well', L); bicim(w, 'well'); assert.deepEqual(w.map(x => x.id), ['stone0', 'stone1', 'stone2']); n++;
  const r = D.dungeonLootPreview('rift', L); bicim(r, 'rift'); assert.deepEqual(r.map(x => x.id), ['shard']); n++;
  const s = D.dungeonLootPreview('seal', L); bicim(s, 'seal ' + L);
  const bosslar = Z.allBosses().filter(b => Z.ZONES[Z.MOBS[b].zone - 1].lv[0] <= L), havuz = killIds(bosslar.flatMap(b => [{ mob: b, rank: 'b' }, { mob: Z.ZONES[Z.MOBS[b].zone - 1].blocks[4].mob, rank: 'e' }, { mob: Z.ZONES[Z.MOBS[b].zone - 1].blocks[4].mob, rank: 'b' }, { mob: Z.ZONES[Z.MOBS[b].zone - 1].blocks[4].mob, rank: 'c' }]));
  for (const x of s) { assert.ok(havuz.has(x.id) && x.id !== 'mark', `seal ${L}: ${x.id} havuzda, nişan yok`); n++; }
  assert.deepEqual(D.dungeonLootPreview('seal', L), s, 'belirlenimci'); n++;
}
assert.deepEqual(D.dungeonLootPreview('yok', 30), []); n++;
Math.random = rnd;

// Sunucu işlemleri: codex.dungeon ve codex.stage oyuncu kaydını yazmaz
const store = new MemoryStore(), now = Date.UTC(2026, 11, 7, 12);
const p = newPlayer({ name: 'Onizleme', faction: 'sancak', cls: 'warrior' }, now - 864e6); p.tut.end = 'skip'; p.lvl = 40; p.depth = 4; tick(p, now);
const { id } = await store.create('oz', p);
const act = async (type, a) => (await dispatch(store, id, { type, ...a }, { now, rand: rng(3), dev: false, bots: false })).result;
const v0 = (await store.byId(id)).ver;
const r1 = await act('codex.dungeon', { mode: 'depth' });
assert.equal(r1.floor, 5, 'varsayılan kat = sıradaki kat'); assert.deepEqual(r1.loot, D.dungeonLootPreview('depth', 40, 5)); n += 2;
const r2 = await act('codex.stage', { stage: '1-25' }); assert.deepEqual(r2.loot, D.stageLootPreview('1-25')); n++;
assert.equal((await store.byId(id)).ver, v0, 'salt okunur: kayıt sürümü değişmedi'); n++;
await assert.rejects(act('codex.dungeon', { mode: 'pvp' }), e => e.code === 'bad-mode'); n++;
await assert.rejects(act('codex.dungeon', { mode: 'kule', floor: 0 }), e => e.code === 'bad-floor'); n++;
console.log(`zindan_onizleme: ${n} denetim GECTI`);
