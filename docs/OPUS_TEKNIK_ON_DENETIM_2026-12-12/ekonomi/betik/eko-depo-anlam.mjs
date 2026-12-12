// Depo anlam eşdeğerliği: aynı commit içinde aynı belgeye iki işlem (MemoryStore ↔ PgStore)
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
const { PgStore } = await import('../../sunucu/store-pg.mjs');
const pg = new PgStore(process.env.DATABASE_URL); await pg.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await pg.init();
const mem = new MemoryStore();
const durum = [
  ['iki ver:null put (aynı id)', s => s.commit([{ t: 'put', coll: 'mail', id: 'x1', doc: { a: 1 }, ver: null }, { t: 'put', coll: 'mail', id: 'x1', doc: { a: 2 }, ver: null }])],
  ['ver:null put + ver:1 put (aynı id, yokken)', s => s.commit([{ t: 'put', coll: 'mail', id: 'x2', doc: { a: 1 }, ver: null }, { t: 'put', coll: 'mail', id: 'x2', doc: { a: 2 }, ver: 1 }])],
];
for (const [ad, f] of durum) { const a = await f(mem), b = await f(pg); console.log(`${ad}: MemoryStore=${a} PgStore=${b} ${a === b ? 'AYNI' : 'FARKLI'}`); }
await pg.close();
