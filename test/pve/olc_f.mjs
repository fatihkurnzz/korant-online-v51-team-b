// pve2 F: ilk turda ölçülmeyen savaşlar — Dev Solucan (öğretici 'worm'), Taş Yemini (yemin), Destan bölüm savaşları.
// Gerçek dispatch (ortak.mjs savas). Sınıf/yol başına zafer oranı; Sv < 10'da yol yok (sınıf).
//   node test/pve/olc_f.mjs <oyun-son> <worm|yemin|destan> <çıktı.json>   ortam: N, OFF
import { writeFileSync } from 'node:fs';
import { yukle, oyuncu, savas, botOf, wilson, pct, mean, PATHS8, T0, arg, list } from './ortak.mjs';
const [root, sys, outPath] = process.argv.slice(2);
const M = await yukle(root), N = +arg('N', 24), OFF = +arg('OFF', 9300000);
const destanM = await import(new URL('file://' + (await import('node:path')).resolve(root, 'shared', 'destan.js')));
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
const CLS4 = { warrior: 'sur', rogue: 'agu', priest: 'otaci', mage: 'alaz' };
const rows = []; let battles = 0; const t0 = Date.now();
function hucre(meta, mk, args, pre, now = T0) {
  let w = 0, turns = [], capped = 0, deaths = 0;
  for (let k = 0; k < N; k++) {
    const p = mk(k); if (pre) pre(p);
    const r = savas(M, p, args, now, hash(sys, meta.L, meta.gear, meta.who, meta.sub ?? '', k), { kontrolReplay: k === 0 });
    battles++; w += r.sum.winner === 'A'; turns.push(r.sum.turns); capped += r.capped; deaths += r.sum.deaths || 0;
  }
  const [lo, hi] = wilson(w, N);
  const row = { sys, ...meta, N, wins: w, win: pct(w, N), lo, hi, turns: +mean(turns).toFixed(1), capped, deaths: +(deaths / N).toFixed(2) };
  rows.push(row); return row;
}
const whoAt = L => (L < 10 ? Object.keys(CLS4).map(c => ['cls', c]) : PATHS8.map(p => ['path', p]));
const mkFor = (kind, who, L, gear) => k => {
  if (kind === 'cls') { const p = botOf(M, CLS4[who], L, +gear.slice(1), k % 2 ? 'ocak' : 'sancak', hash('p', L, who, k) % 100000); p.pots = { hp: 2, mp: 2 }; p.energy = 500; return p; }
  return oyuncu(M, who, L, gear, hash('p', L, who, k) % 100000, k % 2 ? 'ocak' : 'sancak');
};
if (sys === 'worm') {
  // öğretici: 'worm' adımı; seviye 2–5, düşük eşya (yeni oyuncu) ve q0,2
  const step = M.TUT_STEPS.indexOf('worm');
  for (const L of list('LEVELS', '2,3,5').map(Number)) for (const gear of list('GEAR', 'q0,q0.2')) for (const [kind, who] of whoAt(L))
    hucre({ L, gear, who }, mkFor(kind, who, L, gear === 'q0' ? 'q0' : gear), { mode: 'worm' }, p => { p.tut = { ...p.tut, s: step, f: {}, end: null }; });
} else if (sys === 'yemin') {
  for (const L of list('LEVELS', '30,45,60,65').map(Number)) for (const gear of list('GEAR', 'q0.3,q0.55,q0.8')) for (const [kind, who] of whoAt(L))
    hucre({ L, gear, who }, mkFor(kind, who, L, gear), { mode: 'yemin' }, p => { delete p.yemin; });
} else if (sys === 'destan') {
  for (const C of destanM.DESTAN.filter(destanM.needsBattle)) for (const L of [C.lvl, Math.min(65, C.lvl + 8)]) for (const gear of list('GEAR', 'q0.3,q0.55,q0.8')) for (const [kind, who] of whoAt(L))
    hucre({ L, gear, who, sub: C.id }, mkFor(kind, who, L, gear), { mode: 'destan', ch: C.id }, p => { const d = destanM.destanOf(p); for (let i = 1; i < C.id; i++) d.done[i] = 1; if (C.kind === 'runes') d.pz[C.id] = 1; delete d.done[C.id]; });
} else { console.error('bilinmeyen', sys); process.exit(2); }
writeFileSync(outPath, JSON.stringify({ sys, root, N, OFF, battles, sec: Math.round((Date.now() - t0) / 1000), rows }));
const groups = new Map(); for (const r of rows) { const g = [r.L, r.gear, r.sub ?? ''].join(' '); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
for (const [g, rs] of groups) console.log(`${sys} ${g.padEnd(14)} ${rs.map(r => `${r.who}:${r.win}`).join(' ')}  | yayılım ${(Math.max(...rs.map(r => r.win)) - Math.min(...rs.map(r => r.win))).toFixed(0)}${rs.some(r => r.capped) ? ' CAP' : ''}`);
console.error(`${sys}: ${battles} savaş, ${Math.round((Date.now() - t0) / 1000)} sn`);
