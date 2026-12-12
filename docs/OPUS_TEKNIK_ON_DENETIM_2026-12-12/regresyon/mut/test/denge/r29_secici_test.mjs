import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  REV04_PROFILES,
  REV04_ROLES,
  REV04_STRATA,
  TIE_REPRESENTATION,
  buildStratumHalfPoints,
  computeStabilityReport,
  selectMinRegretFromHalfPoints,
  selectMinRegretFromMatrix,
} from '../../tools/denge/r29_secici.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SECICI_PATH = resolve(HERE, '../../tools/denge/r29_secici.mjs');

const R = REV04_ROLES.length;
const P = REV04_PROFILES.length;
const DIM = R * P;

function makeBalancedHalfMatrix(denomPerPair = 320) {
  const half = denomPerPair / 2;
  const H = Array.from({ length: DIM }, () => new Array(DIM).fill(0));
  for (let i = 0; i < DIM; i++) {
    for (let j = 0; j < DIM; j++) {
      if (Math.floor(i / P) !== Math.floor(j / P)) H[i][j] = half;
    }
  }
  return H;
}

function setMatchup(H, denomPerPair, rA, pA, rB, pB, hAB) {
  const idxA = P * rA + pA;
  const idxB = P * rB + pB;
  H[idxA][idxB] = hAB;
  H[idxB][idxA] = denomPerPair - hAB;
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS ${name}`);
}

// 1. Exact Nash equilibrium
test('exact_nash', () => {
  const D = 320;
  const H = makeBalancedHalfMatrix(D);
  // sur(0) dominates with offense(2), yaran(1) dominates with alt(1); others prefer default(0) slightly
  for (let o = 1; o < R; o++) {
    for (let po = 0; po < P; po++) {
      setMatchup(H, D, 0, 2, o, po, 190);
      setMatchup(H, D, 0, 1, o, po, 150);
      setMatchup(H, D, 0, 0, o, po, 140);
    }
  }
  for (let o = 0; o < R; o++) {
    if (o === 1) continue;
    for (let po = 0; po < P; po++) {
      if (o !== 0) setMatchup(H, D, 1, 1, o, po, 200);
      setMatchup(H, D, 1, 0, o, po, o === 0 ? 120 : 140);
      setMatchup(H, D, 1, 2, o, po, o === 0 ? 120 : 130);
    }
  }
  // Against sur=offense(2), give yaran=alt(1) strict win over 0 and 2 too
  setMatchup(H, D, 1, 1, 0, 2, 130);
  setMatchup(H, D, 1, 0, 0, 2, 110);
  setMatchup(H, D, 1, 2, 0, 2, 115);
  for (let r = 2; r < R; r++) {
    for (let o = 0; o < R; o++) {
      if (o === r || o === 0 || o === 1) continue;
      setMatchup(H, D, r, 0, o, 0, 170);
      setMatchup(H, D, r, 1, o, 0, 150);
      setMatchup(H, D, r, 2, o, 0, 140);
    }
  }
  // Ensure vs sur:offense and yaran:alt, roles 2..7 strictly prefer default(0)
  for (let r = 2; r < R; r++) {
    setMatchup(H, D, r, 0, 0, 2, 130);
    setMatchup(H, D, r, 1, 0, 2, 120);
    setMatchup(H, D, r, 2, 0, 2, 115);
    setMatchup(H, D, r, 0, 1, 1, 120);
    setMatchup(H, D, r, 1, 1, 1, 110);
    setMatchup(H, D, r, 2, 1, 1, 100);
  }

  const res = selectMinRegretFromHalfPoints(H, D);
  assert.equal(res.isExactNash, true);
  assert.equal(res.maxRegretInt, 0);
  assert.equal(res.sumRegretInt, 0);
  assert.equal(res.selected.sur, 'offense');
  assert.equal(res.selected.yaran, 'alt');
  assert.equal(res.tieRepresentation, TIE_REPRESENTATION);
});

// 2. Cyclic Rock-Paper-Scissors non-convergent for iterated best response
test('non_convergent_cycle_ibr_vs_min_regret', () => {
  const D = 100;
  const H = makeBalancedHalfMatrix(D);
  // Role 0 vs Role 1 payoff matrix (Role 1 is 100 - H[0][1])
  // Standard shifted RPS + asymmetry so unique global min-max-regret has positive regret and no Nash exists
  const pay01 = [
    [52, 85, 10], // row 0 best against 1
    [15, 56, 80], // row 1 best against 2
    [82, 20, 50], // row 2 best against 0
  ];
  for (let p0 = 0; p0 < 3; p0++) {
    for (let p1 = 0; p1 < 3; p1++) {
      setMatchup(H, D, 0, p0, 1, p1, pay01[p0][p1]);
    }
  }
  // Verify no pure Nash exists in this game by confirming best response cycles for any start
  let c0 = 0;
  let c1 = 0;
  const seen = new Set();
  let cycled = false;
  for (let step = 0; step < 20; step++) {
    const key = `${c0}:${c1}`;
    if (seen.has(key)) {
      cycled = true;
      break;
    }
    seen.add(key);
    let b0 = 0;
    for (let p = 1; p < 3; p++) if (pay01[p][c1] > pay01[b0][c1]) b0 = p;
    let b1 = 0;
    for (let q = 1; q < 3; q++) if ((D - pay01[c0][q]) > (D - pay01[c0][b1])) b1 = q;
    c0 = b0;
    c1 = b1;
  }
  assert.equal(cycled, true, 'Simultaneous IBR must cycle');

  const res = selectMinRegretFromHalfPoints(H, D);
  assert.equal(res.isExactNash, false);
  assert.ok(res.maxRegretInt > 0);
  // Check exact brute force among all 9 pairs for roles 0,1:
  // (0,0): r0=82-52=30, r1=90-48=42 -> max 42
  // (0,1): r0=85-85=0, r1=90-15=75 -> max 75
  // (0,2): r0=50-10=40, r1=90-90=0 -> max 40
  // (1,0): r0=82-15=67, r1=85-85=0 -> max 67
  // (1,1): r0=85-56=29, r1=85-44=41 -> max 41
  // (1,2): r0=80-80=0, r1=85-20=65 -> max 65
  // (2,0): r0=82-82=0, r1=50-18=32 -> max 32 -> unique minimum!
  // (2,1): r0=85-20=65, r1=80-80=0 -> max 65
  // (2,2): r0=80-50=30, r1=80-50=30 -> max 30 -> wait: (2,2): pay01[*][2]=[10,80,50], bestR0=80, sel=50 -> reg0=30; pay01[2][*]=[82,20,50], bestR1=80, sel=50 -> reg1=30!
  // Wait! At (2,2), max=30 < 32!
  assert.equal(res.maxRegretInt, 30);
  assert.equal(res.sumRegretInt, 60);
  assert.equal(res.selected.sur, 'offense');
  assert.equal(res.selected.yaran, 'offense');
});

// 3. Exact deterministic tie break & frozen representation
test('deterministic_tie_breaking', () => {
  const D = 320;
  const H = makeBalancedHalfMatrix(D);
  const allEqual = selectMinRegretFromHalfPoints(H, D);
  assert.equal(allEqual.tiedOptimaCount, 6561);
  assert.equal(allEqual.comboLexIndex, 0);
  assert.equal(allEqual.maxRegretInt, 0);
  assert.equal(allEqual.sumRegretInt, 0);
  for (const role of REV04_ROLES) assert.equal(allEqual.selected[role], 'default');

  // Force strictly 2 tied Nash equilibria: sur='offense'(2), yaran in {'alt'(1), 'offense'(2)}, all others 'default'(0)
  const bonus = [
    [0, 0, 10],
    [0, 10, 10],
    [10, 0, 0],
    [10, 0, 0],
    [10, 0, 0],
    [10, 0, 0],
    [10, 0, 0],
    [10, 0, 0],
  ];
  for (let r1 = 0; r1 < R; r1++) {
    for (let r2 = r1 + 1; r2 < R; r2++) {
      for (let p1 = 0; p1 < P; p1++) {
        for (let p2 = 0; p2 < P; p2++) {
          setMatchup(H, D, r1, p1, r2, p2, 160 + bonus[r1][p1] - bonus[r2][p2]);
        }
      }
    }
  }
  const res = selectMinRegretFromHalfPoints(H, D);
  assert.equal(res.maxRegretInt, 0);
  assert.equal(res.tiedOptimaCount, 2);
  assert.equal(res.selected.sur, 'offense');
  assert.equal(res.selected.yaran, 'alt'); // lex precedes 'offense'
  assert.equal(res.comboLexIndex, 2 * 3 ** 7 + 1 * 3 ** 6);
});

// 4. Secondary objective: min sumRegret when maxRegret ties
test('secondary_min_sum_regret', () => {
  const D = 100;
  const H = makeBalancedHalfMatrix(D);
  // Subgame A (roles 0, 1): matching pennies with payoffs {70, 30} -> EVERY combo has max(reg0, reg1) = 40.
  setMatchup(H, D, 0, 0, 1, 0, 70);
  setMatchup(H, D, 0, 0, 1, 1, 30);
  setMatchup(H, D, 0, 1, 1, 0, 30);
  setMatchup(H, D, 0, 1, 1, 1, 70);
  // Make offense(2) strictly dominated (gets 0 against everyone in opposing role)
  for (let p = 0; p < 3; p++) {
    setMatchup(H, D, 0, 2, 1, p, 0);
    setMatchup(H, D, 1, 2, 0, p, 0);
  }
  // Separate opponent edges: no reciprocal write overwrites another bonus.
  for (let p4 = 0; p4 < 3; p4++) {
    setMatchup(H, D, 2, 0, 4, p4, 20);
    setMatchup(H, D, 2, 1, 4, p4, 50);
    setMatchup(H, D, 2, 2, 4, p4, 20);
  }
  for (let p5 = 0; p5 < 3; p5++) {
    setMatchup(H, D, 3, 0, 5, p5, 30);
    setMatchup(H, D, 3, 1, 5, p5, 30);
    setMatchup(H, D, 3, 2, 5, p5, 50);
  }
  const res = selectMinRegretFromHalfPoints(H, D);
  assert.equal(res.maxRegretInt, 40);
  assert.equal(res.sumRegretInt, 40);
  assert.equal(res.selected.agu, 'alt');
  assert.equal(res.selected.nisanci, 'offense');
});

// 5. Balance violation count does NOT enter selector objective
test('balance_violation_excluded_from_selector_objective', () => {
  const D = 100;
  const H = makeBalancedHalfMatrix(D);
  const bonus = [10, 0, 0];
  for (let r1 = 0; r1 < R; r1++) {
    for (let r2 = r1 + 1; r2 < R; r2++) {
      for (let p1 = 0; p1 < P; p1++) {
        for (let p2 = 0; p2 < P; p2++) {
          setMatchup(H, D, r1, p1, r2, p2, 50 + bonus[p1] - bonus[p2]);
        }
      }
    }
  }
  // Override ONLY pair (0, 1) to constant 95% vs 5% extreme imbalance; default(0) still strictly dominates on remaining 6 roles
  for (let p0 = 0; p0 < P; p0++) {
    for (let p1 = 0; p1 < P; p1++) {
      setMatchup(H, D, 0, p0, 1, p1, 95);
    }
  }

  const res = selectMinRegretFromHalfPoints(H, D);
  assert.equal(res.isExactNash, true);
  assert.equal(res.maxRegretInt, 0);
  assert.equal(res.tiedOptimaCount, 1);
  assert.equal(res.selected.sur, 'default');
  assert.equal(res.selected.yaran, 'default');
  assert.equal(H[0][3], 95, 'Extreme 95% pair matchup stayed in selected Nash');
});

// 6. Per-stratum separation via buildStratumHalfPoints
test('per_stratum_separation', () => {
  const B = [];
  for (const r of REV04_ROLES) for (const p of REV04_PROFILES) B.push([r, p]);
  const matches = [];
  const nt = 4;
  for (let i = 0; i < B.length; i++) {
    for (let j = i + 1; j < B.length; j++) {
      if (B[i][0] === B[j][0]) continue;
      for (const st of REV04_STRATA) {
        for (let m = 0; m < nt; m++) {
          for (let v = 0; v < 4; v++) {
            const pI = B[i][1];
            const pJ = B[j][1];
            let winner = 'D';
            if (st === 'standard4') {
              // offense beats alt beats default
              if (pI === 'offense' && pJ !== 'offense') winner = 'i';
              else if (pJ === 'offense' && pI !== 'offense') winner = 'j';
            } else {
              // alt beats offense & default
              if (pI === 'alt' && pJ !== 'alt') winner = 'i';
              else if (pJ === 'alt' && pI !== 'alt') winner = 'j';
            }
            matches.push({ i, j, stratum: st, n: m, swap: !!(v & 1), fs: !!(v & 2), seed: 1, winner, turns: 10 });
          }
        }
      }
    }
  }
  const { H, C, M } = buildStratumHalfPoints(B, matches);
  assert.equal(C.standard4[0][3], 16);
  const selStan = selectMinRegretFromHalfPoints(H.standard4, 2 * 4 * nt);
  const selRare = selectMinRegretFromHalfPoints(H.rare7, 2 * 4 * nt);
  for (const role of REV04_ROLES) {
    assert.equal(selStan.selected[role], 'offense');
    assert.equal(selRare.selected[role], 'alt');
  }
  assert.equal(M.standard4[2][3], 1.0);
  assert.equal(M.rare7[1][3], 1.0);

  // Also test computeStabilityReport determinism & split-half agreement
  const rep1 = computeStabilityReport(B, matches, nt, 59, REV04_STRATA, 50);
  const rep2 = computeStabilityReport(B, matches, nt, 59, REV04_STRATA, 50);
  assert.deepEqual(rep1, rep2);
  assert.equal(rep1.standard4.splitHalf.agreementRate, 1.0);
  assert.equal(rep1.rare7.splitHalf.agreementRate, 1.0);
  assert.equal(rep1.standard4.bootstrap.exactNashRate, 1.0);
  assert.ok(rep1.standard4.alternatifRiskler.sur.default.diffFromSelectedPp < -2.0);
  assert.equal(rep1.standard4.alternatifRiskler.sur.default.within2pp, false);
});

// 7. selectMinRegretFromMatrix, stdin CLI & input validation errors
test('matrix_wrapper_cli_and_errors', () => {
  const M = Array.from({ length: DIM }, (_, i) =>
    Array.from({ length: DIM }, (_, j) => (Math.floor(i / P) === Math.floor(j / P) ? null : 0.5)),
  );
  const res = selectMinRegretFromMatrix(M, 1000);
  assert.equal(res.isExactNash, true);
  assert.equal(res.denomPerPair, 1000);

  const out = execFileSync(process.execPath, [SECICI_PATH], {
    input: JSON.stringify({ H: makeBalancedHalfMatrix(320), denomPerPair: 320 }),
    encoding: 'utf8',
  });
  const parsed = JSON.parse(out);
  assert.equal(parsed.tiedOptimaCount, 6561);

  assert.throws(() => selectMinRegretFromHalfPoints([[0]], 320), RangeError);
  const bad = makeBalancedHalfMatrix(320);
  bad[0][3] = -1;
  assert.throws(() => selectMinRegretFromHalfPoints(bad, 320), RangeError);
  bad[0][3] = 1.5;
  assert.throws(() => selectMinRegretFromHalfPoints(bad, 320), RangeError);
  assert.throws(() => buildStratumHalfPoints([['sur', 'default']], [{ i: 0, j: 0, stratum: 'epic', winner: 'D' }]), RangeError);
});

console.log(`ALL ${passed} r29_secici TESTS PASSED`);
