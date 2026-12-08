// R29-meta-v2/REV04 deterministik, katman bazli, saf strateji min-regret secicisi (Node 22+ ES modulu).
// Baglayici tanim: test/denge/R29_META_OLCUTU_v2.json
// Sayisal temsil: iki katman ayri ayri (standard4, rare7), tam sayi yarim-puan matrisi H[24][24]
// (zafer=2, beraberlik=1, yenilgi=0; tohum basina 4 taraf/halk varyanti -> cift basina payda = 2*4*NT,
// 7 rakip ortalamasi icin toplam payda = 7*2*4*NT). Hicbir yuvarlama yapilmadan tam sayi karsilastirmasiyla
// esitlik duyarliligi dondurulmustur. Denge ihlal sayisi amac fonksiyonuna GIRMEZ.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const REV04_ROLES = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran'];
export const REV04_PROFILES = ['default', 'alt', 'offense'];
export const REV04_STRATA = ['standard4', 'rare7'];
export const TIE_REPRESENTATION = 'exact_int_half_points_2W_plus_D_denom_7x2x4NT';

function validateHalfPointMatrix(H, dim) {
  if (!Array.isArray(H) || H.length !== dim) {
    throw new RangeError(`H matrisi ${dim}x${dim} olmalı (gelen=${Array.isArray(H) ? H.length : typeof H})`);
  }
  for (let i = 0; i < dim; i++) {
    const row = H[i];
    if (!Array.isArray(row) || row.length !== dim) {
      throw new RangeError(`H[${i}] uzunluğu ${dim} olmalı`);
    }
    for (let j = 0; j < dim; j++) {
      const v = row[j];
      if (!Number.isSafeInteger(v) || v < 0) {
        throw new RangeError(`H[${i}][${j}] negatif olmayan tam sayı olmalı (gelen=${v})`);
      }
    }
  }
}

export function selectMinRegretFromHalfPoints(
  H,
  denomPerPair,
  roles = REV04_ROLES,
  profiles = REV04_PROFILES,
) {
  const R = roles.length;
  const P = profiles.length;
  const dim = R * P;
  if (!Number.isSafeInteger(denomPerPair) || denomPerPair <= 0) {
    throw new RangeError(`denomPerPair pozitif tam sayı olmalı (gelen=${denomPerPair})`);
  }
  validateHalfPointMatrix(H, dim);

  const totalCombos = P ** R;
  const pows = new Array(R);
  for (let r = 0; r < R; r++) pows[r] = P ** (R - 1 - r);

  let bestMax = Infinity;
  let bestSum = Infinity;
  let bestIdx = 0;
  let bestCombo = null;
  let bestRegs = null;
  let tiedOptimaCount = 0;

  const combo = new Array(R);
  const regs = new Array(R);

  for (let idx = 0; idx < totalCombos; idx++) {
    for (let r = 0; r < R; r++) {
      combo[r] = Math.floor(idx / pows[r]) % P;
    }
    let maxReg = 0;
    let sumReg = 0;
    for (let r = 0; r < R; r++) {
      const baseR = P * r;
      let bestS = -Infinity;
      let selS = 0;
      for (let p = 0; p < P; p++) {
        const row = H[baseR + p];
        let s = 0;
        for (let o = 0; o < R; o++) {
          if (o === r) continue;
          s += row[P * o + combo[o]];
        }
        if (s > bestS) bestS = s;
        if (p === combo[r]) selS = s;
      }
      const reg = bestS - selS;
      regs[r] = reg;
      if (reg > maxReg) maxReg = reg;
      sumReg += reg;
    }

    if (maxReg < bestMax || (maxReg === bestMax && sumReg < bestSum)) {
      bestMax = maxReg;
      bestSum = sumReg;
      bestIdx = idx;
      bestCombo = combo.slice();
      bestRegs = regs.slice();
      tiedOptimaCount = 1;
    } else if (maxReg === bestMax && sumReg === bestSum) {
      tiedOptimaCount++;
    }
  }

  const denom = (R - 1) * denomPerPair;
  const selected = {};
  const regretByRole = {};
  const unilateralScores = {};
  for (let r = 0; r < R; r++) {
    const role = roles[r];
    selected[role] = profiles[bestCombo[r]];
    regretByRole[role] = (100 * bestRegs[r]) / denom;
    unilateralScores[role] = {};
    for (let p = 0; p < P; p++) {
      const row = H[P * r + p];
      let s = 0;
      for (let o = 0; o < R; o++) {
        if (o === r) continue;
        s += row[P * o + bestCombo[o]];
      }
      unilateralScores[role][profiles[p]] = (100 * s) / denom;
    }
  }

  return {
    selected,
    comboIndices: bestCombo,
    comboLexIndex: bestIdx,
    maxRegretInt: bestMax,
    sumRegretInt: bestSum,
    denom,
    denomPerPair,
    maxRegretPct: (100 * bestMax) / denom,
    sumRegretPct: (100 * bestSum) / denom,
    regretByRole,
    unilateralScores,
    isExactNash: bestMax === 0,
    tiedOptimaCount,
    tieRepresentation: TIE_REPRESENTATION,
  };
}

export function selectMinRegretFromMatrix(
  M,
  scale = 1_000_000_000,
  roles = REV04_ROLES,
  profiles = REV04_PROFILES,
) {
  const dim = roles.length * profiles.length;
  if (!Array.isArray(M) || M.length !== dim) {
    throw new RangeError(`M matrisi ${dim}x${dim} olmalı`);
  }
  if (!Number.isSafeInteger(scale) || scale <= 0) {
    throw new RangeError(`scale pozitif güvenli tam sayı olmalı`);
  }
  const H = Array.from({ length: dim }, (_, i) => {
    if (!Array.isArray(M[i]) || M[i].length !== dim) throw new RangeError(`M[${i}] uzunluğu ${dim} olmalı`);
    return Array.from({ length: dim }, (_, j) => {
      const v = M[i][j];
      if (v === null) return 0;
      if (typeof v !== 'number' || !Number.isFinite(v) || v < -1e-12 || v > 1 + 1e-12) {
        throw new RangeError(`M[${i}][${j}] geçersiz skor: ${v}`);
      }
      return Math.round(Math.max(0, Math.min(1, v)) * scale);
    });
  });
  return selectMinRegretFromHalfPoints(H, scale, roles, profiles);
}

export function buildStratumHalfPoints(B, matches, strata = REV04_STRATA) {
  const dim = B.length;
  const H = {};
  const C = {};
  const M = {};
  for (const st of strata) {
    H[st] = Array.from({ length: dim }, () => new Array(dim).fill(0));
    C[st] = Array.from({ length: dim }, () => new Array(dim).fill(0));
  }
  for (const row of matches) {
    const { i, j, stratum, winner } = row;
    if (!(stratum in H)) throw new RangeError(`Bilinmeyen katman: ${stratum}`);
    if (winner !== 'i' && winner !== 'j' && winner !== 'D') {
      throw new RangeError(`Geçersiz turnuva galibi: ${winner}`);
    }
    const pts = winner === 'D' ? 1 : winner === 'i' ? 2 : 0;
    H[stratum][i][j] += pts;
    H[stratum][j][i] += 2 - pts;
    C[stratum][i][j] += 1;
    C[stratum][j][i] += 1;
  }
  for (const st of strata) {
    M[st] = Array.from({ length: dim }, (_, i) =>
      Array.from({ length: dim }, (_, j) => (C[st][i][j] ? H[st][i][j] / (2 * C[st][i][j]) : null)),
    );
  }
  return { H, C, M };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeStabilityReport(
  B,
  matches,
  nt,
  level = 0,
  strata = REV04_STRATA,
  bootReps = 100,
) {
  const roles = [];
  for (const [role] of B) if (!roles.includes(role)) roles.push(role);
  const profiles = [];
  for (const [, prof] of B) if (!profiles.includes(prof)) profiles.push(prof);
  const dim = B.length;
  const R = roles.length;
  const P = profiles.length;
  const report = {};

  for (const st of strata) {
    const perSeedH = Array.from({ length: nt }, () =>
      Array.from({ length: dim }, () => new Array(dim).fill(0)),
    );
    const fullH = Array.from({ length: dim }, () => new Array(dim).fill(0));
    const fullC = Array.from({ length: dim }, () => new Array(dim).fill(0));
    for (const row of matches) {
      if (row.stratum !== st) continue;
      if (!(0 <= row.n && row.n < nt)) throw new RangeError(`Geçersiz turnuva n=${row.n} (NT=${nt})`);
      const pts = row.winner === 'D' ? 1 : row.winner === 'i' ? 2 : 0;
      perSeedH[row.n][row.i][row.j] += pts;
      perSeedH[row.n][row.j][row.i] += 2 - pts;
      fullH[row.i][row.j] += pts;
      fullH[row.j][row.i] += 2 - pts;
      fullC[row.i][row.j] += 1;
      fullC[row.j][row.i] += 1;
    }

    const perSeedNonZeroPairs = Array.from({ length: nt }, (_, m) => {
      const cells = [];
      for (let i = 0; i < dim; i++) {
        for (let j = i + 1; j < dim; j++) {
          if (perSeedH[m][i][j] || perSeedH[m][j][i]) {
            cells.push([i, j, perSeedH[m][i][j], perSeedH[m][j][i]]);
          }
        }
      }
      return cells;
    });

    const full = selectMinRegretFromHalfPoints(fullH, 2 * 4 * nt, roles, profiles);

    // Split-half stability
    let splitHalf = null;
    if (nt >= 2) {
      const mid = Math.floor(nt / 2);
      const halfAH = Array.from({ length: dim }, () => new Array(dim).fill(0));
      const halfBH = Array.from({ length: dim }, () => new Array(dim).fill(0));
      for (let m = 0; m < nt; m++) {
        const target = m < mid ? halfAH : halfBH;
        for (const [i, j, hij, hji] of perSeedNonZeroPairs[m]) {
          target[i][j] += hij;
          target[j][i] += hji;
        }
      }
      const resA = selectMinRegretFromHalfPoints(halfAH, 2 * 4 * mid, roles, profiles);
      const resB = selectMinRegretFromHalfPoints(halfBH, 2 * 4 * (nt - mid), roles, profiles);
      const agreeCount = roles.filter(r => resA.selected[r] === resB.selected[r]).length;
      splitHalf = {
        ntA: mid,
        ntB: nt - mid,
        agreementCount: agreeCount,
        agreementRate: agreeCount / R,
        halfA: resA.selected,
        halfB: resB.selected,
        halfAMaxRegretPct: resA.maxRegretPct,
        halfBMaxRegretPct: resB.maxRegretPct,
      };
    }

    // Seed-cluster bootstrap
    const stOffset = strata.indexOf(st) * 0x9e3779b1;
    const rand = mulberry32((0x51a70001 ^ Math.imul(level + 1, 2654435761) ^ stOffset) >>> 0);
    const counts = Object.fromEntries(roles.map(r => [r, Object.fromEntries(profiles.map(p => [p, 0]))]));
    let nashCount = 0;
    let sumMaxRegPct = 0;
    for (let rep = 0; rep < bootReps; rep++) {
      const bootH = Array.from({ length: dim }, () => new Array(dim).fill(0));
      for (let k = 0; k < nt; k++) {
        const m = Math.floor(rand() * nt);
        for (const [i, j, hij, hji] of perSeedNonZeroPairs[m]) {
          bootH[i][j] += hij;
          bootH[j][i] += hji;
        }
      }
      const res = selectMinRegretFromHalfPoints(bootH, 2 * 4 * nt, roles, profiles);
      if (res.isExactNash) nashCount++;
      sumMaxRegPct += res.maxRegretPct;
      for (const r of roles) counts[r][res.selected[r]] += 1;
    }

    const bootstrapByRole = {};
    for (const r of roles) {
      let modalProfile = profiles[0];
      let modalCount = -1;
      const dist = {};
      for (const p of profiles) {
        dist[p] = counts[r][p] / bootReps;
        if (counts[r][p] > modalCount) {
          modalCount = counts[r][p];
          modalProfile = p;
        }
      }
      bootstrapByRole[r] = {
        selected: full.selected[r],
        modalProfile,
        modalShare: modalCount / bootReps,
        matchFullShare: counts[r][full.selected[r]] / bootReps,
        distribution: dist,
      };
    }

    // Unilateral alternative extreme risks against fixed 7 selected opponent builds
    const alternatifRiskler = {};
    for (let r = 0; r < R; r++) {
      const role = roles[r];
      const selScore = full.unilateralScores[role][full.selected[role]];
      const profInfo = {};
      for (let p = 0; p < P; p++) {
        const prof = profiles[p];
        const rowIdx = P * r + p;
        const pairScores = [];
        for (let o = 0; o < R; o++) {
          if (o === r) continue;
          const colIdx = P * o + full.comboIndices[o];
          const c = fullC[rowIdx][colIdx];
          if (c > 0) pairScores.push({ opponent: roles[o], scorePct: (100 * fullH[rowIdx][colIdx]) / (2 * c) });
        }
        const meanScore = full.unilateralScores[role][prof];
        const worst = pairScores.reduce((acc, x) => (!acc || x.scorePct < acc.scorePct ? x : acc), null);
        const best = pairScores.reduce((acc, x) => (!acc || x.scorePct > acc.scorePct ? x : acc), null);
        profInfo[prof] = {
          meanScorePct: meanScore,
          diffFromSelectedPp: meanScore - selScore,
          within2pp: meanScore >= selScore - 2.0 - 1e-12,
          minPair: worst,
          maxPair: best,
        };
      }
      alternatifRiskler[role] = profInfo;
    }

    report[st] = {
      splitHalf,
      bootstrap: {
        reps: bootReps,
        exactNashRate: nashCount / bootReps,
        meanMaxRegretPct: sumMaxRegPct / bootReps,
        roles: bootstrapByRole,
      },
      alternatifRiskler,
    };
  }

  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const roles = input.roles || REV04_ROLES;
  const profiles = input.profiles || REV04_PROFILES;
  const result = input.H
    ? selectMinRegretFromHalfPoints(input.H, input.denomPerPair, roles, profiles)
    : selectMinRegretFromMatrix(input.M, input.scale ?? 1_000_000_000, roles, profiles);
  process.stdout.write(JSON.stringify(result) + '\n');
}
