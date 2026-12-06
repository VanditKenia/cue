// Simplified resource-based win probability (inspired by DLS's idea, not DLS).
export const RESOURCES = [1.0, 0.97, 0.93, 0.87, 0.79, 0.69, 0.57, 0.43, 0.29, 0.15];
export const RPO = 8.6; // modern T20 runs per over
export const SIGMA_BASE = 4;
export const SIGMA_K = 1.15;
export const PAR_FIRST_INNINGS = 165; // 2019 ≈ 165
export const FIRST_INNINGS_SIGMA = 22;

export type Snap = { inning: 1 | 2; score: number; wickets: number; ballsLeft: number; target?: number };

// Standard normal CDF via Abramowitz–Stegun erf approximation.
export function phi(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-(x * x) / 2);
  return 0.5 * (1 + (x >= 0 ? erf : -erf));
}

export function expectedRuns(ballsLeft: number, wickets: number): number {
  if (ballsLeft <= 0 || wickets >= 10) return 0;
  return (ballsLeft / 6) * RPO * RESOURCES[wickets];
}

/** Probability the BATTING side wins, 0..1. */
export function winProb(s: Snap): number {
  const exp = expectedRuns(s.ballsLeft, s.wickets);
  if (s.inning === 1 || s.target === undefined) {
    return phi((s.score + exp - PAR_FIRST_INNINGS) / FIRST_INNINGS_SIGMA);
  }
  const needed = s.target - s.score;
  if (needed <= 0) return 1;
  if (s.ballsLeft <= 0 || s.wickets >= 10) return 0;
  const sigma = SIGMA_BASE + SIGMA_K * Math.sqrt(s.ballsLeft);
  return phi((exp - needed + 0.5) / sigma);
}
