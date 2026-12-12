// SAV denetimi: Math.exp / Math.log sonucunu 1 ULP oynatıp (başka bir JS motorunun/libm'in verebileceği fark) savaş akışının değişip değişmediğini ölçer.
// Kullanım: node ulp_pertub.mjs <exp|log|both> <oyun-son> <kurulumlar.json> <cikti.txt>
const kip = process.argv[2];
const f64 = new Float64Array(1), u64 = new BigUint64Array(f64.buffer);
const up = x => { if (!Number.isFinite(x) || x === 0) return x; f64[0] = x; u64[0] += (process.env.ULP_DOWN ? -1n : 1n); return f64[0]; };
let nExp = 0, nLog = 0;
const E0 = Math.exp, L0 = Math.log;
if (kip === 'exp' || kip === 'both') Math.exp = x => { nExp++; return up(E0(x)); };
if (kip === 'log' || kip === 'both') Math.log = x => { nLog++; return up(L0(x)); };
process.on('exit', () => console.error(JSON.stringify({ kip, exp_cagri: nExp, log_cagri: nLog })));
process.argv.splice(2, 1);
await import('./determinizm.mjs');
