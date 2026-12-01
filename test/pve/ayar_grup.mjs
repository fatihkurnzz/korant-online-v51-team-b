// pve3 C: Sancak/Anıt çift tablosu eğim ölçümü. Her (mod, Sv, çift) hücresinde mevcut tablo (s=1) ve P×S, O÷S (s=S)
// ile q0,3 ve q0,8 rol skoru ölçülür; çıktı satırı başına bir JSON (devam ettirilebilir: dosyada olan hücre atlanır).
//   node --experimental-default-type=module test/pve/ayar_grup.mjs <oyun-son> <çıktı.jsonl>
//   ortam: N (çift), OFF (ayar tohumu), S (eğim çarpanı, 1.1), CELLS="anit:35:sur:yaran;…" (yoksa tam matris)
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { M, runCell, PAIRS } from './grup_rol.mjs';

const out = process.argv[3];
const N = +(process.env.N || 120), OFF = +(process.env.OFF || 7600000), S = +(process.env.S || 1.1);
const cells = process.env.CELLS ? process.env.CELLS.split(';').map(c => { const [m, L, p, o] = c.split(':'); return [m, +L, p, o]; })
  : [...[20, 35, 50, 65].flatMap(L => PAIRS.map(([p, o]) => ['anit', L, p, o])), ...[40, 50, 65].flatMap(L => PAIRS.map(([p, o]) => ['banner', L, p, o]))];
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return [r.mode, r.L, r.p, r.s].join(':'); }) : []);
let idx = 0;
for (const [mode, L, p, o] of cells) {
  idx++;
  for (const s of [1, S]) {
    const key = [mode, L, p, s].join(':'); if (done.has(key)) continue;
    const T = M.GRUP[mode], saveP = T[p], saveO = T[o];
    const fp = M.grupFactor(mode, p, L), fo = M.grupFactor(mode, o, L);
    T[p] = [[L, fp * s]]; T[o] = [[L, fo / s]];
    const res = {};
    for (const q of [0.3, 0.8]) { const r = runCell(mode, L, p, o, q, 'equal', N, OFF + idx * 2000 + (q > 0.5 ? 1000 : 0)); res[q] = [r.role_pct, r.role_ci_lo, r.role_ci_hi, r.side_pct]; }
    T[p] = saveP; T[o] = saveO; if (saveP === undefined) delete T[p]; if (saveO === undefined) delete T[o];
    appendFileSync(out, JSON.stringify({ mode, L, p, o, s, fp, fo, N, OFF, q03: res[0.3], q08: res[0.8] }) + '\n');
    console.error(mode, L, p, o, s, res[0.3][0], res[0.8][0]);
  }
}
