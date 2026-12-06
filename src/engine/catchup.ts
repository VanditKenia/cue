import type { Ball, MatchState } from './types';

export const MAX_PICKS = 6;
export const FOUR_MIN_LEVERAGE = 0.3;
export const DOT_MIN_LEVERAGE = 0.6;
export const QUIET_MESSAGE = 'Quiet spell. Nothing you would regret missing.';

export type Catchup = { picks: number[]; quiet: boolean; message?: string };

/** Pick key balls from the window (from, to] of ball indices the fan missed. */
export function selectCatchup(balls: Ball[], states: MatchState[], from: number, to: number): Catchup {
  const lev = (i: number) => (i > 0 ? states[i - 1].leverage : 0); // leverage going INTO ball i
  const cands: number[] = [];
  const all: number[] = [];
  for (let i = Math.max(from + 1, 0); i <= Math.min(to, balls.length - 1); i++) {
    all.push(i);
    const b = balls[i];
    const keep =
      !!b.wicket || b.runsBat === 6 ||
      (b.runsBat === 4 && lev(i) > FOUR_MIN_LEVERAGE) ||
      (b.runsBat + b.extras === 0 && lev(i) > DOT_MIN_LEVERAGE);
    if (keep) cands.push(i);
  }
  if (!cands.length) {
    if (!all.length) return { picks: [], quiet: true, message: QUIET_MESSAGE };
    const top = all.reduce((a, c) => (lev(c) > lev(a) ? c : a));
    return { picks: [top], quiet: true, message: QUIET_MESSAGE };
  }
  const picks = [...cands].sort((a, c) => lev(c) - lev(a)).slice(0, MAX_PICKS).sort((a, c) => a - c);
  return { picks, quiet: false };
}
