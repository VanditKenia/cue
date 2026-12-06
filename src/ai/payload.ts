// Pure builders for the compact state + facts handed to the AI (and used to validate its answer).
// Shared by the app and by scripts/, so cache keys and validation inputs are identical everywhere.
import type { Alert } from '../engine/cueScore';
import type { Ball, MatchData, MatchState } from '../engine/types';
import { selectCatchup } from '../engine/catchup';
import { etaShort, oversText, teamShort, type Level } from './templates';

export type AiTask = 'stakes' | 'alert' | 'catchup';

export type AiState = {
  innings: 'first' | 'second';
  battingTeam: string;
  bowlingTeam: string;
  score: number;
  wickets: number;
  overs: string; // cricket notation, e.g. "17.3"
  ballsLeft: number;
  oversLeft: string;
  target?: number;
  runsNeeded?: number;
  crr: string;
  rrr?: string;
  batters: { name: string; runs: number; balls: number }[];
  bowler: { name: string; overs: string; wkts: number; runs: number };
  leverage?: string; // nerd only
  winProbPct?: number; // nerd only
};

export type NarrateReq = { key: string; task: AiTask; level: Level; state: AiState; facts: string[] };

export function buildState(data: MatchData, states: MatchState[], i: number, level: Level): AiState {
  const s = states[i];
  const teams = data.meta.teams;
  const bi = s.inning - 1;
  const st: AiState = {
    innings: s.inning === 1 ? 'first' : 'second',
    battingTeam: teamShort(teams[bi]),
    bowlingTeam: teamShort(teams[1 - bi]),
    score: s.score,
    wickets: s.wickets,
    overs: oversText(s.legalBalls),
    ballsLeft: s.ballsLeft,
    oversLeft: oversText(s.ballsLeft),
    crr: s.crr.toFixed(2),
    batters: s.batters.map((b) => ({ name: b.name, runs: b.runs, balls: b.balls })),
    bowler: { ...s.bowler },
  };
  if (s.target !== undefined) { st.target = s.target; st.runsNeeded = s.runsNeeded; st.rrr = s.rrr?.toFixed(2); }
  if (level === 'nerd') { st.leverage = s.leverage.toFixed(2); st.winProbPct = Math.round(s.winProbBatting * 100); }
  return st;
}

function ballFact(b: Ball): string {
  const at = `${b.over}.${b.isLegal ? b.ballInOver : b.ballInOver + 1}`;
  let what: string;
  if (b.wicket) what = `WICKET, ${b.wicket.playerOut} out ${b.wicket.kind}${b.wicket.fielder ? ` (${b.wicket.fielder})` : ''}`;
  else if (b.extraType === 'wd') what = 'wide';
  else if (b.extraType === 'nb') what = `no-ball, ${b.runsBat + b.extras} runs`;
  else if (b.extraType === 'b' || b.extraType === 'lb') {
    // extras are not the batter's runs; say so, or the AI will credit them to the batter
    what = `${b.extras} ${b.extraType === 'b' ? 'bye' : 'leg bye'}${b.extras === 1 ? '' : 's'}, nothing off the bat`;
  }
  else if (b.runsBat === 6) what = 'SIX, 6 runs';
  else if (b.runsBat === 4) what = 'FOUR, 4 runs';
  else if (b.runsBat + b.extras === 0) what = 'no run';
  else what = `${b.runsBat + b.extras} run${b.runsBat + b.extras === 1 ? '' : 's'}`;
  return `Ball ${at}: ${b.bowler} to ${b.batter}, ${what}`;
}

export function stakesReq(data: MatchData, states: MatchState[], i: number, level: Level): NarrateReq {
  const s = states[i];
  const w = s.last12.filter((b) => b.wicket).length;
  const r = s.last12.reduce((t, b) => t + b.runsBat + b.extras, 0);
  return {
    key: `stakes:${level}:${i}`, task: 'stakes', level,
    state: buildState(data, states, i, level),
    facts: [ballFact(data.balls[i]), `Last 12 balls: ${r} runs, ${w} wickets`],
  };
}

export function alertReq(data: MatchData, states: MatchState[], a: Alert): NarrateReq {
  return {
    key: `alert:${a.atIndex}:${a.type}`, task: 'alert', level: 'regular',
    state: buildState(data, states, a.atIndex, 'regular'),
    facts: [`Alert type ${a.type.replace('_', ' ')}`, ...a.reasonFacts, `Heads-up lead time ${etaShort(a.etaSec)}`],
  };
}

/** Catch-up for balls in (from, to]. */
export function catchupReq(data: MatchData, states: MatchState[], from: number, to: number): NarrateReq {
  const win = data.balls.slice(Math.max(from + 1, 0), to + 1);
  const runs = win.reduce((t, b) => t + b.runsBat + b.extras, 0);
  const wk = win.filter((b) => b.wicket);
  const bounds = win.filter((b) => b.runsBat === 4 || b.runsBat === 6).length;
  const legal = win.filter((b) => b.isLegal).length;
  const picks = selectCatchup(data.balls, states, from, to).picks;
  const wp0 = states[Math.max(from, 0)].winProbBatting;
  const wp1 = states[to].winProbBatting;
  const same = states[Math.max(from, 0)].inning === states[to].inning;
  const bat = teamShort(data.meta.teams[states[to].inning - 1]);
  const bowl = teamShort(data.meta.teams[2 - states[to].inning]);
  const swing = !same || Math.abs(wp1 - wp0) < 0.08 ? 'Momentum roughly even' : `Momentum moved towards ${wp1 > wp0 ? bat : bowl}`;
  const facts = [
    `Missed ${legal} balls`, `${runs} runs, ${wk.length} wickets, ${bounds} boundaries while away`, swing,
    ...picks.slice(0, 3).map((i) => ballFact(data.balls[i])),
  ];
  return {
    key: `catchup:${from}:${to}`, task: 'catchup', level: 'regular',
    state: buildState(data, states, to, 'regular'), facts,
  };
}
