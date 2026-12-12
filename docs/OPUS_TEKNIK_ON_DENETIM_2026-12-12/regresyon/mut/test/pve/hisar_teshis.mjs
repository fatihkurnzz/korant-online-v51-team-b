// pve4 A4: Hisar Kuşatması tur sınırı teşhisi. Tur sınırına dayanan savaşlarda: dalga, kahraman canı, dalgada kalan düşman canı,
// düşman rahip sayısı, kahramanın hamle dağılımı (vuran / şifa / güçlendirme), dalga başına süre ve alınan şifa.
//   node --experimental-default-type=module test/pve/hisar_teshis.mjs <oyun-son> [çıktı.json]   ortam: N, OFF, LEVELS, GEAR, PATHS
import { writeFileSync } from 'node:fs';
import { yukle, oyuncu, savas, T0, arg, list } from './ortak.mjs';
const [root, outPath] = process.argv.slice(2);
const M = await yukle(root), N = +arg('N', 48), OFF = +arg('OFF', 7700000);
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const rows = [];
for (const L of list('LEVELS', '50,65').map(Number)) for (const gear of list('GEAR', 'q0.3,q0.8')) for (const path of list('PATHS', 'otaci,bozan,sur,alaz')) {
  let cap = 0, win = 0; const det = [];
  for (let k = 0; k < N; k++) {
    const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, k % 2 ? 'ocak' : 'sancak'); p.clan = 'fixture';
    const r = savas(M, p, { mode: 'siege' }, T0, hash('siege', L, gear, path, '', k));
    win += r.sum.winner === 'A';
    // tekrar: hamle türleri ve dalga süreleri
    const bt = new M.Battle(r.s); let rr = bt.advance(); const kinds = { vur: 0, sifa: 0, guc: 0 }, waveT = []; let wt0 = 0, w = bt.wave;
    while (!rr.over) { const c = bt.autoChoice(); const S = M.SKILLS[c[0]]; if (S) { const k2 = S.fx.some(f => f.k === 'dmg' || f.k === 'det') ? 'vur' : S.fx.some(f => f.k === 'heal') ? 'sifa' : 'guc'; kinds[k2]++; } rr = bt.advance(c); if (bt.wave !== w) { waveT.push(bt.turns - wt0); wt0 = bt.turns; w = bt.wave; } }
    waveT.push(bt.turns - wt0);
    if (r.capped) {
      cap++;
      const foes = bt.units.filter(u => u.side === 'B' && u.wave === bt.wave), hero = bt.units.find(u => u.side === 'A');
      det.push({ k, wave: bt.wave, heroHp: +(hero.hp / hero.maxHp).toFixed(2), foeHp: +(foes.reduce((a, u) => a + Math.max(0, u.alive ? u.hp : 0), 0) / foes.reduce((a, u) => a + u.maxHp, 0)).toFixed(2), foeAlive: foes.filter(u => u.alive).map(u => u.cls).join('+'), kinds, waveT });
    }
  }
  rows.push({ L, gear, path, N, win: +(100 * win / N).toFixed(1), cap, det });
  console.log(`${L} ${gear} ${path.padEnd(6)} zafer ${(100 * win / N).toFixed(0)}% tur sınırı ${cap}/${N} ${det.slice(0, 4).map(d => `[d${d.wave} kahraman ${d.heroHp} düşman ${d.foeHp} ${d.foeAlive} vur/şifa/güç ${d.kinds.vur}/${d.kinds.sifa}/${d.kinds.guc} dalga turları ${d.waveT.join(',')}]`).join(' ')}`);
}
if (outPath) writeFileSync(outPath, JSON.stringify(rows));
