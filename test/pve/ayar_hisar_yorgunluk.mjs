// pve4 A4: Hisar Kuşatması Yorgunluk penceresi ayarı. Savaş gerçek dispatch'le başlar ve biter (battle.start → setupOf → autoPlay →
// battle.finish); DAMP ortamı verilirse kurulum kaydına (b.opts.damp) yazılır (kaynak dosya değişmez). Yol başına zafer, tur sınırı,
// ortalama skor ve geçilen dalga.
//   node --experimental-default-type=module test/pve/ayar_hisar_yorgunluk.mjs <oyun-son> <çıktı.json>   ortam: DAMP="12,24", N, OFF, LEVELS, GEAR, PATHS
import { writeFileSync } from 'node:fs';
import { yukle, oyuncu, T0, PATHS8, arg, list, wilson } from './ortak.mjs';
const [root, outPath] = process.argv.slice(2);
const M = await yukle(root), N = +arg('N', 24), OFF = +arg('OFF', 7700000), DAMP = process.env.DAMP ? process.env.DAMP.split(',').map(Number) : null;
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const rows = []; let cap = 0, tot = 0;
for (const L of list('LEVELS', '40,50,65').map(Number)) for (const gear of list('GEAR', 'q0.3,q0.8')) {
  const line = [];
  for (const path of list('PATHS', PATHS8.join(','))) {
    let w = 0, c = 0, sc = 0, cl = 0;
    for (let k = 0; k < N; k++) {
      const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, k % 2 ? 'ocak' : 'sancak'); p.clan = 'fixture';
      const seed = hash('siege', L, gear, path, '', k);
      const b = M.apply(p, { type: 'battle.start', mode: 'siege' }, { now: T0, rand: M.rng(seed), dev: false }).battle;
      if (DAMP) b.opts.damp = DAMP;
      const s = M.setupOf(b), r = M.autoPlay(s);
      const res = M.apply(p, { type: 'battle.finish', id: b.id, actions: r.actions }, { now: T0, rand: M.rng(seed + 1), dev: false });
      w += r.summary.winner === 'A'; c += r.summary.turns >= s.turnCap; sc += res.score; cl += r.summary.winner === 'A' ? 4 : r.summary.wave;
    }
    cap += c; tot += N;
    rows.push({ L, gear, path, N, win: +(100 * w / N).toFixed(1), ci: wilson(w, N), cap: c, score: +(sc / N).toFixed(1), cleared: +(cl / N).toFixed(2) });
    line.push(`${path}:${(100 * w / N).toFixed(0)}${c ? `(C${c})` : ''}`);
  }
  console.log(`siege ${L} ${gear} ${line.join(' ')}`);
}
console.log(`DAMP=${DAMP ? DAMP.join(',') : 'yok'} tur sınırı ${cap}/${tot}`);
if (outPath) writeFileSync(outPath, JSON.stringify({ DAMP, N, OFF, rows }));
