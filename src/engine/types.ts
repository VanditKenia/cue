export type Ball = {
  inning: 1 | 2;
  over: number; // 0-indexed
  ballInOver: number; // legal balls completed in the over after this delivery (0 for a leading wide/no-ball)
  batter: string;
  bowler: string;
  nonStriker: string;
  runsBat: number;
  extras: number;
  extraType?: 'wd' | 'nb' | 'lb' | 'b';
  wicket?: { kind: string; playerOut: string; fielder?: string };
  isLegal: boolean;
};

export type MatchMeta = {
  teams: [string, string]; // batting order: teams[0] bat first
  venue: string;
  date: string;
  target: number;
  outcome: string;
};

export type MatchData = { meta: MatchMeta; balls: Ball[] };

export type MatchState = {
  inning: 1 | 2;
  score: number;
  wickets: number;
  legalBalls: number;
  target?: number;
  ballsLeft: number;
  runsNeeded?: number;
  crr: number;
  rrr?: number;
  batters: { name: string; runs: number; balls: number }[];
  bowler: { name: string; overs: string; wkts: number; runs: number };
  last12: Ball[];
  winProbBatting: number; // 0..1
  leverage: number; // 0..1 normalised
  tension: number; // 0..1 smoothed
};
