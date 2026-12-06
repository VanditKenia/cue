import type { Ball, MatchState } from './types';
import { leverage, nextTension } from './leverage';
import { winProb } from './winprob';

export const BALLS_PER_INNINGS = 120;
const NOT_BOWLER_WICKET = new Set(['run out', 'retired hurt', 'retired out', 'obstructing the field']);

type Stat = { runs: number; balls: number };
type BowlStat = { legal: number; wkts: number; runs: number };

const overs = (legal: number) => `${Math.floor(legal / 6)}.${legal % 6}`;

function emptyState(): MatchState {
  return {
    inning: 1, score: 0, wickets: 0, legalBalls: 0, ballsLeft: BALLS_PER_INNINGS, crr: 0,
    batters: [], bowler: { name: '', overs: '0.0', wkts: 0, runs: 0 }, last12: [],
    winProbBatting: winProb({ inning: 1, score: 0, wickets: 0, ballsLeft: BALLS_PER_INNINGS }),
    leverage: 0, tension: 0,
  };
}

/** State after each ball: result[i] = state once balls[i] has been bowled. */
export function deriveAll(balls: Ball[]): MatchState[] {
  const inn1Total = balls.filter((b) => b.inning === 1).reduce((s, b) => s + b.runsBat + b.extras, 0);
  const target = balls.some((b) => b.inning === 2) ? inn1Total + 1 : undefined;

  const out: MatchState[] = [];
  let inning: 1 | 2 = 1;
  let score = 0, wickets = 0, legal = 0, tension = 0;
  let bats = new Map<string, Stat>();
  let bowls = new Map<string, BowlStat>();
  let recent: Ball[] = [];

  for (const b of balls) {
    if (b.inning !== inning) {
      inning = b.inning; score = 0; wickets = 0; legal = 0;
      bats = new Map(); bowls = new Map(); recent = [];
    }
    score += b.runsBat + b.extras;
    if (b.isLegal) legal++;
    if (b.wicket) wickets++;
    recent = [...recent.slice(-11), b];

    const bs = bats.get(b.batter) ?? { runs: 0, balls: 0 };
    bs.runs += b.runsBat;
    if (b.extraType !== 'wd') bs.balls++;
    bats.set(b.batter, bs);

    const bw = bowls.get(b.bowler) ?? { legal: 0, wkts: 0, runs: 0 };
    if (b.isLegal) bw.legal++;
    bw.runs += b.extraType === 'wd' || b.extraType === 'nb' ? b.runsBat + b.extras : b.runsBat;
    if (b.wicket && !NOT_BOWLER_WICKET.has(b.wicket.kind)) bw.wkts++;
    bowls.set(b.bowler, bw);

    const ballsLeft = BALLS_PER_INNINGS - legal;
    const snap = { inning, score, wickets, ballsLeft, target: inning === 2 ? target : undefined };
    const lev = leverage(snap);
    tension = nextTension(tension, lev);

    const needed = snap.target === undefined ? undefined : Math.max(snap.target - score, 0);
    out.push({
      inning, score, wickets, legalBalls: legal, target: snap.target, ballsLeft,
      runsNeeded: needed,
      crr: legal ? (score * 6) / legal : 0,
      rrr: needed !== undefined && ballsLeft > 0 ? (needed * 6) / ballsLeft : undefined,
      batters: [b.batter, b.nonStriker]
        .filter((n) => n !== b.wicket?.playerOut)
        .map((name) => ({ name, ...(bats.get(name) ?? { runs: 0, balls: 0 }) })),
      bowler: { name: b.bowler, overs: overs(bw.legal), wkts: bw.wkts, runs: bw.runs },
      last12: recent,
      winProbBatting: winProb(snap),
      leverage: lev,
      tension,
    });
  }
  return out;
}

/** State after balls[index] has been bowled; index -1 = before the first ball. */
export function deriveState(balls: Ball[], index: number): MatchState {
  if (index < 0) return emptyState();
  return deriveAll(balls.slice(0, index + 1)).at(-1)!;
}
