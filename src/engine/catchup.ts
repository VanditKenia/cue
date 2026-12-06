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

export type Snapped = { from: number; to: number; partial: { from: number; to: number } | null } | null;
export const MAX_SNAP_OVERS = 4;

/**
 * Snap an away window (from, to] to completed overs: from the first over break after `from` to the last
 * completed over break at or before `to`, at most 4 overs. Anything after the last break is `partial`.
 * Returns null when no over completed in `to`'s innings. Break indices match the AI cache keys.
 */
export function snapCatchupWindow(balls: Ball[], from: number, to: number): Snapped {
  if (to < 0 || to >= balls.length) return null;
  const inn = balls[to].inning;
  const start = inn === 1 ? -1 : balls.map((b) => b.inning).lastIndexOf(1);
  const marks = [start];
  balls.forEach((b, i) => { if (b.inning === inn && b.isLegal && b.ballInOver === 6) marks.push(i); });
  const hi = marks.filter((m) => m <= to).length - 1; // index in marks of the last break at or before `to`
  if (hi < 1) return null;
  let lo = marks.findIndex((m) => m >= from);
  if (lo < 0 || lo >= hi) return null;
  lo = Math.max(lo, hi - MAX_SNAP_OVERS);
  return { from: marks[lo], to: marks[hi], partial: to > marks[hi] ? { from: marks[hi], to } : null };
}
