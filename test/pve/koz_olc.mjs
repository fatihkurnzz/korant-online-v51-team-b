// Köz katkı sistemi ölçümü (Dünya Baskını). Her savaş gerçek dispatch'ten geçer (ortak.mjs savas: battle.start → autoPlay →
// battle.finish); katkı sunucu tarafındaki tekrarın olay akışından (game.js → katki.js) gelir. Satır başına ham katkı türleri,
// eski kural (boss hasarı ≥ %50 → 1 Köz) ve yeni Köz payı (binde) yazılır. Ham satırlar ayar betiğinin (koz_ayar.py) girdisidir.
//   node --experimental-default-type=module test/pve/koz_olc.mjs <oyun-son> <çıktı.jsonl>
//   ortam: N (hücre başına), OFF (tohum ofseti; ayar 7700000, doğrulama 9700000+), LEVELS, GEAR, PATHS
import { writeFileSync, appendFileSync, existsSync, readFileSync } from 'node:fs';
import { yukle, oyuncu, savas, PATHS8, HAFTASONU, arg, list } from './ortak.mjs';

const [root, outPath] = process.argv.slice(2);
if (!root || !outPath) { console.error('kullanım: koz_olc.mjs <oyun-son> <çıktı.jsonl>'); process.exit(2); }
const M = await yukle(root);
const N = +arg('N', 32), OFF = +arg('OFF', 7700000), paths = list('PATHS', PATHS8.join(','));
const levels = list('LEVELS', '30,50,65').map(Number), gears = list('GEAR', 'standard4,rare5,rare7');
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
// Devam ettirilebilir: var olan satırların hücreleri atlanır
const done = new Set();
if (existsSync(outPath)) for (const l of readFileSync(outPath, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); done.add([r.L, r.gear, r.path, r.k].join(':')); }
let n = 0; const t0 = Date.now();
for (const L of levels) for (const gear of gears) for (const path of paths) {
  const lines = [];
  for (let k = 0; k < N; k++) {
    if (done.has([L, gear, path, k].join(':'))) continue;
    const fac = k % 2 ? 'ocak' : 'sancak', seed = hash('baskin', L, gear, path, '', k);
    const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, fac);
    const r = savas(M, p, { mode: 'baskin' }, HAFTASONU, seed, { kontrolReplay: k === 0 });
    const kt = r.res.katki || null, ember = (r.res.loot || []).filter(x => x.t === 'ember').reduce((a, x) => a + x.n, 0);
    lines.push(JSON.stringify({ L, gear, path, k, bd: +r.sum.bossDamage.toFixed(5), old: r.sum.bossDamage >= 0.5 ? 1 : 0, ember, turns: r.sum.turns, deaths: r.sum.deaths,
      ...(kt ? { D: kt.D, H: kt.H, A: kt.A, M: kt.M, C: kt.C, Cn: kt.Cn, acts: kt.acts, eff: kt.eff, bHp: kt.bHp, ok: kt.ok ? 1 : 0, why: kt.why, sc: kt.sc, pay: kt.pay, ...(kt.payUnits === undefined ? {} : { payUnits: kt.payUnits }) } : {}) }));
    n++;
  }
  if (lines.length) appendFileSync(outPath, lines.join('\n') + '\n');
}
console.error(`koz_olc: ${n} savaş, ${Math.round((Date.now() - t0) / 1000)} sn`);
