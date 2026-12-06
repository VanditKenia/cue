// Template text built only from engine state. The AI layer will replace these later; they stay as the fallback.
import type { Alert } from '../engine/cueScore';
import type { Ball, MatchMeta, MatchState } from '../engine/types';

export type Level = 'casual' | 'regular' | 'nerd';

export const teamShort = (name: string) => name.split(' ').map((w) => w[0]).join('').toUpperCase();
export const oversText = (legal: number) => `${Math.floor(legal / 6)}.${legal % 6}`;

function heat(lev: number): string {
  if (lev > 0.6) return 'Every ball matters now.';
  if (lev > 0.3) return 'The pressure is building.';
  return 'Plenty of time still.';
}

export function stakesText(s: MatchState, level: Level, meta: MatchMeta, last?: Ball, final = false): string {
  if (final) return `Match over. ${meta.outcome}.`;
  const bat = teamShort(meta.teams[s.inning - 1]);
  const lead = last?.wicket ? 'Wicket. ' : last?.runsBat === 6 ? 'Six. ' : last?.runsBat === 4 ? 'Four. ' : '';
  const wp = Math.round(s.winProbBatting * 100);
  if (s.ballsLeft === 0 || s.wickets >= 10) return `${lead}${bat} innings is over on ${s.score}/${s.wickets}.`;

  if (s.runsNeeded !== undefined) {
    const rrr = (s.rrr ?? 0).toFixed(2);
    if (level === 'casual') return `${lead}${bat} need ${s.runsNeeded} more from ${s.ballsLeft} balls. ${heat(s.leverage)}`;
    if (level === 'regular') return `${lead}${bat} need ${s.runsNeeded} off ${s.ballsLeft}. Required rate ${rrr}, ${s.wickets} down.`;
    return `${lead}RRR ${rrr} vs CRR ${s.crr.toFixed(2)}, ${s.wickets} down. Leverage ${s.leverage.toFixed(2)}. ${bat} win prob ${wp}%.`;
  }
  if (level === 'casual') return `${lead}${bat} are ${s.score} for ${s.wickets} after ${oversText(s.legalBalls)} overs. ${heat(s.leverage)}`;
  if (level === 'regular') return `${lead}${bat} ${s.score}/${s.wickets}, scoring at ${s.crr.toFixed(2)} an over with ${s.ballsLeft} balls left.`;
  return `${lead}CRR ${s.crr.toFixed(2)}, ${s.wickets} down, ${s.ballsLeft} balls left. Leverage ${s.leverage.toFixed(2)}. ${bat} win prob ${wp}%.`;
}

const TITLES: Record<Alert['type'], string> = {
  FINAL_OVER: 'Final over about to start',
  CLUTCH_OVER: 'A high-stakes over is coming',
  MILESTONE: 'A milestone is near',
  HATTRICK: 'Hat-trick ball next',
  COLLAPSE_RISK: 'Wickets are tumbling',
};

export const alertTitle = (a: Alert) => TITLES[a.type];
export const alertReason = (a: Alert) => a.reasonFacts.slice(1).join(' · ') || a.reasonFacts[0];
export const etaShort = (sec: number) => (sec < 50 ? `~${sec} sec` : `~${Math.max(1, Math.round(sec / 60))} min`);
// Replay runs faster than real time, so every ETA says what it would be live.
export const etaLabel = (sec: number) => `${etaShort(sec)} in a live match`;

export function ballText(b: Ball): string {
  if (b.wicket) {
    const how = b.wicket.fielder ? `${b.wicket.kind}, ${b.wicket.fielder}` : b.wicket.kind;
    return `${b.wicket.playerOut} is out (${how}) off ${b.bowler}.`;
  }
  if (b.runsBat === 6) return `${b.batter} sends ${b.bowler} over the rope.`;
  if (b.runsBat === 4) return `${b.batter} finds the boundary off ${b.bowler}.`;
  return `A dot from ${b.bowler}. The pressure holds.`;
}

export function summaryText(
  balls: Ball[], states: MatchState[], from: number, to: number, meta: MatchMeta,
): { text: string; wickets: number; boundaries: number; legal: number } {
  const win = balls.slice(Math.max(from + 1, 0), to + 1);
  const wickets = win.filter((b) => b.wicket).length;
  const boundaries = win.filter((b) => b.runsBat === 4 || b.runsBat === 6).length;
  const legal = win.filter((b) => b.isLegal).length;
  const s = states[Math.max(to, 0)];
  const bat = teamShort(meta.teams[s.inning - 1]);
  const over = s.ballsLeft === 0 || s.wickets >= 10;
  const now = over ? `${meta.outcome}.` : s.runsNeeded !== undefined ? `${bat} need ${s.runsNeeded} off ${s.ballsLeft}.` : `${bat} are ${s.score}/${s.wickets}.`;
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (!win.length) return { text: `You missed nothing. ${now}`, wickets, boundaries, legal };
  return {
    text: `You missed ${plural(legal, 'ball')}: ${plural(wickets, 'wicket')} and ${plural(boundaries, 'boundary').replace('boundarys', 'boundaries')}. ${now}`,
    wickets, boundaries, legal,
  };
}

/** Template line for the balls after the last completed over (the AI cache covers whole overs only). */
export function partialText(balls: Ball[], states: MatchState[], from: number, to: number, meta: MatchMeta): string {
  const win = balls.slice(from + 1, to + 1);
  const legal = win.filter((b) => b.isLegal).length;
  const runs = win.reduce((t, b) => t + b.runsBat + b.extras, 0);
  const w = win.filter((b) => b.wicket).length;
  const s = states[to];
  const bat = teamShort(meta.teams[s.inning - 1]);
  const over = s.ballsLeft === 0 || s.wickets >= 10;
  const now = over ? '' : s.runsNeeded !== undefined ? ` ${bat} need ${s.runsNeeded} off ${s.ballsLeft}.` : ` ${bat} are ${s.score}/${s.wickets}.`;
  return `Since then: ${legal} ball${legal === 1 ? '' : 's'}, ${runs} run${runs === 1 ? '' : 's'}${w ? `, ${w} wicket${w === 1 ? '' : 's'}` : ''}.${now}`;
}
