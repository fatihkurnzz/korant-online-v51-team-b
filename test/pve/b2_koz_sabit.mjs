// Developer prototype. Settlement remains in the owned production path.
export const UNITS_PER_MILLI = 1024;
export const UNITS_PER_EMBER = 1000 * UNITS_PER_MILLI;

export function creditFixed(legacyMilli, fraction, paymentUnits) {
  const parsed = Math.floor(Number(legacyMilli) || 0);
  const milli = Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
  const remainder = Number.isInteger(fraction) && fraction >= 0 && fraction < UNITS_PER_MILLI ? fraction : 0;
  if (!Number.isSafeInteger(paymentUnits) || paymentUnits < 0) {
    throw new RangeError('Geçersiz sabit noktalı Köz payı');
  }
  const total = BigInt(milli) * BigInt(UNITS_PER_MILLI) + BigInt(remainder) + BigInt(paymentUnits);
  const remaining = Number(total % BigInt(UNITS_PER_EMBER));
  return {
    ember: Number(total / BigInt(UNITS_PER_EMBER)),
    kozp: Math.floor(remaining / UNITS_PER_MILLI),
    fraction: remaining % UNITS_PER_MILLI,
  };
}

export function scoreFixed(summary, productionScore, rules, curve) {
  const decision = productionScore(summary, rules);
  if (!decision.ok) return { ...decision, baseUnits:0, bonusUnits:0, units:0 };
  const hp = Math.max(1, summary.bHp || 1);
  const score = Math.max(0, summary.D || 0) / hp
    + Math.min(rules.cap.sup, Object.values(decision.parts).reduce((a,b) => a+b,0));
  const excess = Math.max(0, score-curve.onset);
  const portion = curve.shape === 'exponential'
    ? -Math.expm1(-excess/curve.width)
    : excess / (excess + curve.width);
  const baseUnits = curve.baseUnits;
  const bonusUnits = Math.round(curve.capUnits*portion);
  return { ...decision, baseUnits, bonusUnits, units:baseUnits+bonusUnits };
}
