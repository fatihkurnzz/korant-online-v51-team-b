// Replay kayıtları için ortak yardımcılar: kanonik serileştirme ve olay akışı özeti (kayit_uret.mjs ve replay_kayit.mjs).
import { createHash } from 'node:crypto';
// Kanonik JSON: anahtarlar sıralı; undefined, NaN, ±Infinity ve -0 ayrı işaretlenir (assert.deepStrictEqual ile aynı ayrımlar;
// anahtar sırası ise önemsizdir — motorun olay nesnelerinde alan sırasını değiştirmesi anlamsal fark sayılmaz).
export function kanon(v) {
  if (v === undefined) return '{"$u":1}';
  if (typeof v === 'number') { if (Number.isNaN(v)) return '{"$n":"NaN"}'; if (!Number.isFinite(v)) return `{"$n":"${v > 0 ? 'Inf' : '-Inf'}"}`; if (Object.is(v, -0)) return '{"$n":"-0"}'; return JSON.stringify(v); }
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return JSON.stringify(v);
  if (typeof v === 'bigint') return `{"$b":"${v}"}`;
  if (Array.isArray(v)) return '[' + v.map(kanon).join(',') + ']';
  if (v instanceof Map) return '{"$map":' + kanon([...v.entries()]) + '}';
  if (v instanceof Set) return '{"$set":' + kanon([...v.values()]) + '}';
  if (typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + kanon(v[k])).join(',') + '}';
  return JSON.stringify(String(v));
}
export const sha = s => createHash('sha256').update(s).digest('hex');
// replay(): her sink çağrısında o anki olaylar kanonikleştirilip özete eklenir (nesneler sonra değişse bile o anki hâl sayılır).
export function olayOzeti(battleMod, setup, actions) {
  const h = createHash('sha256'); let olay = 0;
  const r = battleMod.replay(structuredClone(setup), actions, (bb, ev) => { h.update(kanon(ev)); h.update('\n'); olay += ev.length; });
  return { r, hash: h.digest('hex'), olay, ozetHash: r.ok ? sha(kanon(r.summary)) : null };
}
