import type { Ball, MatchState } from './types';
import { projectedLeverage } from './leverage';

export type Sensitivity = 'big' | 'balanced' | 'everything';
export type AlertType = 'MILESTONE' | 'HATTRICK' | 'CLUTCH_OVER' | 'COLLAPSE_RISK' | 'FINAL_OVER';
// MATCHUP (death specialist vs set batter) is not implemented: needs bowler-role data we don't have.

export const THRESHOLDS: Record<Sensitivity, number> = { big: 0.55, balanced: 0.35, everything: 0.2 }; // tuned down from the doc's .75/.6/.45: leverage+phase tops out at .6 without bonuses
export const WEIGHTS = { leverage: 0.45, milestone: 0.2, phase: 0.15, special: 0.1, team: 0.1 };
export const COOLDOWN_OVERS = 2;
export const COOLDOWN_OVERRIDE_CUE = 0.85;
export const HATTRICK_CUE = 0.9;
export const SECONDS_PER_BALL = 40; // live pace
export const BREAK_BALLS = 2; // an over break ≈ 2 balls of lead time
export const SPECIAL = { fourWickets: 0.7, collapse: 0.6 };
export const COLLAPSE_WICKETS = 2; // wickets within the last 12 balls
export const TEAM_CLOSE_BAND = 0.25; // |WP-0.5| below this = "key spot" for the user's team

export type Alert = {
  type: AlertType;
  cue: number;
  etaSec: number;
  reasonFacts: string[];
  atIndex: number; // fires right after balls[atIndex]
  over: number; // 0-indexed over the alert is about
  inning: 1 | 2;
};

export type CueOptions = { sensitivity: Sensitivity; team?: string };

const NOT_BOWLER_WICKET = new Set(['run out', 'retired hurt', 'retired out', 'obstructing the field']);

type Milestone = { score: number; who?: string; need?: number; goal?: number };

function milestone(st: MatchState): Milestone {
  let best: Milestone = { score: 0 };
  for (const b of st.batters) {
    const goal = b.runs < 50 ? 50 : b.runs < 100 ? 100 : 0;
    if (!goal) continue;
    const need = goal - b.runs;
    const score = need <= 6 ? 1 : need <= 12 ? 0.5 : 0;
    if (score > best.score) best = { score, who: b.name, need, goal };
  }
  return best;
}

export function computeAlerts(balls: Ball[], states: MatchState[], opts: CueOptions): Alert[] {
  const alerts: Alert[] = [];
  const streak = new Map<string, number>();
  let lastOver = -99;
  let lastInning = 0;

  balls.forEach((b, i) => {
    const st = states[i];
    if (b.inning !== lastInning) { lastInning = b.inning; lastOver = -99; streak.clear(); }
    if (b.isLegal) {
      const credited = !!b.wicket && !NOT_BOWLER_WICKET.has(b.wicket.kind);
      streak.set(b.bowler, credited ? (streak.get(b.bowler) ?? 0) + 1 : 0);
    }
    if (st.ballsLeft <= 0 || st.wickets >= 10) return;

    const isBreak = b.isLegal && b.ballInOver === 6;
    const over = isBreak ? b.over + 1 : b.over;
    const hatTrick = !isBreak && (streak.get(b.bowler) ?? 0) === 2;
    const fourWkts = !isBreak && st.bowler.wkts === 4;
    const recentWkts = st.last12.filter((x) => x.wicket).length;
    const collapse = recentWkts >= COLLAPSE_WICKETS;
    const ms = milestone(st);
    // Mid-over we only look at in-over triggers; the full check runs at over breaks.
    if (!isBreak && !(ms.score === 1 || hatTrick || fourWkts || collapse)) return;

    const phase = (isBreak && over === 6) || over >= 16 ? 1 : 0;
    const special = hatTrick ? 1 : Math.max(fourWkts ? SPECIAL.fourWickets : 0, collapse ? SPECIAL.collapse : 0);
    const team = opts.team && Math.abs(st.winProbBatting - 0.5) < TEAM_CLOSE_BAND ? 1 : 0;
    const lev = projectedLeverage({
      inning: st.inning, score: st.score, wickets: st.wickets, ballsLeft: st.ballsLeft, target: st.target,
    });
    let cue =
      WEIGHTS.leverage * lev + WEIGHTS.milestone * ms.score + WEIGHTS.phase * phase +
      WEIGHTS.special * special + WEIGHTS.team * team;
    if (hatTrick) cue = Math.max(cue, HATTRICK_CUE);

    if (cue < THRESHOLDS[opts.sensitivity]) return;
    const finalOver = isBreak && over === 19;
    if (!hatTrick && !finalOver && over - lastOver < COOLDOWN_OVERS && cue < COOLDOWN_OVERRIDE_CUE) return;

    const type: AlertType = hatTrick ? 'HATTRICK'
      : finalOver ? 'FINAL_OVER'
      : ms.score === 1 ? 'MILESTONE'
      : collapse ? 'COLLAPSE_RISK'
      : 'CLUTCH_OVER';

    const facts = [
      `Over ${over + 1} of 20 ${isBreak ? 'is about to start' : 'is underway'}`,
      `${st.score}/${st.wickets} after ${Math.floor(st.legalBalls / 6)}.${st.legalBalls % 6} overs`,
    ];
    if (st.runsNeeded !== undefined) facts.push(`${st.runsNeeded} needed off ${st.ballsLeft} balls`);
    if (type === 'MILESTONE') facts.push(`${ms.who} needs ${ms.need} for ${ms.goal}`);
    if (type === 'HATTRICK') facts.push(`${b.bowler} has wickets off the last 2 balls`);
    if (type === 'COLLAPSE_RISK') facts.push(`${recentWkts} wickets in the last 12 balls`);

    alerts.push({
      type, cue, etaSec: (isBreak ? BREAK_BALLS : 1) * SECONDS_PER_BALL,
      reasonFacts: facts, atIndex: i, over, inning: b.inning,
    });
    lastOver = over;
  });
  return alerts;
}
