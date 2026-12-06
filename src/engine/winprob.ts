// Win probability for the batting side. Primary: empirical table built from IPL history
// (scripts/build-wp-table.ts). Fallback: a simplified resource formula (DLS-inspired, not DLS).
import table from './wp-table.json';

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

const END_BALLS = 12;
const END_RUNS = 60;
const END_BLEND_TO = 18;

type Grid = { bStep: number; rStep: number; cells: number[][][] };

/** Bilinear lookup over (ballsLeft, x). Returns undefined if any corner has no data. */
function lookup(g: Grid, wickets: number, ballsLeft: number, x: number): number | undefined {
  const rows = g.cells[wickets];
  if (!rows) return undefined;
  const bf = Math.min(Math.max(ballsLeft, 0) / g.bStep, rows.length - 1);
  const rf = Math.min(Math.max(x, 0) / g.rStep, rows[0].length - 1);
  const b0 = Math.floor(bf), r0 = Math.floor(rf);
  const b1 = Math.min(b0 + 1, rows.length - 1), r1 = Math.min(r0 + 1, rows[0].length - 1);
  const fb = bf - b0, fr = rf - r0;
  const c = [rows[b0][r0], rows[b0][r1], rows[b1][r0], rows[b1][r1]];
  if (c.some((v) => v < 0)) return undefined;
  return ((c[0] * (1 - fr) + c[1] * fr) * (1 - fb) + (c[2] * (1 - fr) + c[3] * fr) * fb) / 1000;
}

/** Probability the BATTING side wins, 0..1. */
export function winProb(s: Snap): number {
  if (s.inning === 2 && s.target !== undefined) {
    const needed = s.target - s.score;
    if (needed <= 0) return 1;
    if (s.ballsLeft <= 0 || s.wickets >= 10) return 0;
    const main = lookup(table.chase, s.wickets, s.ballsLeft, needed);
    if (needed > END_RUNS || s.ballsLeft >= END_BLEND_TO) return main ?? formulaWinProb(s);
    // Last two overs: exact grid, blended into the coarse grid over the next 6 balls.
    const exact = lookup(table.end, s.wickets, Math.min(s.ballsLeft, END_BALLS), needed);
    if (exact === undefined) return main ?? formulaWinProb(s);
    if (s.ballsLeft <= END_BALLS || main === undefined) return exact;
    const t = (s.ballsLeft - END_BALLS) / (END_BLEND_TO - END_BALLS);
    return exact * (1 - t) + main * t;
  }
  if (s.ballsLeft <= 0 || s.wickets >= 10) return formulaWinProb(s);
  return lookup(table.first, s.wickets, s.ballsLeft, s.score) ?? formulaWinProb(s);
}

export function formulaWinProb(s: Snap): number {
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
