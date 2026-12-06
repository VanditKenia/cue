import { RPO, winProb, type Snap } from './winprob';

export const OUTCOMES: { runs: number; wicket?: boolean; p: number }[] = [
  { runs: 0, p: 0.35 },
  { runs: 1, p: 0.35 },
  { runs: 2, p: 0.08 },
  { runs: 4, p: 0.12 },
  { runs: 6, p: 0.05 },
  { runs: 0, wicket: true, p: 0.05 },
];
export const BIG_SWING = 0.06; // expected |ΔWP| that counts as leverage 1
export const TENSION_ALPHA = 0.3;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** How much the NEXT ball can swing the win probability, 0..1. */
export function leverage(s: Snap): number {
  if (s.ballsLeft <= 0 || s.wickets >= 10) return 0;
  if (s.inning === 2 && s.target !== undefined && s.score >= s.target) return 0;
  const now = winProb(s);
  let swing = 0;
  for (const o of OUTCOMES) {
    const after = winProb({
      ...s,
      score: s.score + o.runs,
      wickets: s.wickets + (o.wicket ? 1 : 0),
      ballsLeft: s.ballsLeft - 1,
    });
    swing += o.p * Math.abs(after - now);
  }
  return clamp01(swing / BIG_SWING);
}

/** Average leverage over the next `window` balls, assuming par scoring. Used for "next over" heat. */
export function projectedLeverage(s: Snap, window = 6): number {
  const n = Math.min(window, s.ballsLeft);
  if (n <= 0) return 0;
  let sum = 0;
  for (let j = 0; j < n; j++) {
    sum += leverage({ ...s, score: s.score + (j * RPO) / 6, ballsLeft: s.ballsLeft - j });
  }
  return sum / n;
}

export const nextTension = (prev: number, lev: number) => TENSION_ALPHA * lev + (1 - TENSION_ALPHA) * prev;
