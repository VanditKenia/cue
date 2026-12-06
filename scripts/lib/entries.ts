// Every request the cache must cover. Shared by export-states.ts and check-cache.ts so keys and
// validation inputs are exactly what the app builds at runtime.
import { readFileSync } from 'node:fs';
import { deriveAll } from '../../src/engine/state';
import { computeAlerts, type Sensitivity } from '../../src/engine/cueScore';
import { alertReq, catchupReq, stakesReq, type NarrateReq } from '../../src/ai/payload';
import type { MatchData } from '../../src/engine/types';
import type { Level } from '../../src/ai/templates';

export const MATCH_PATH = 'public/matches/ipl2019-final.json';
export const CACHE_PATH = 'public/ai-cache/ipl2019-final.json';

export function buildEntries(): { data: MatchData; reqs: NarrateReq[] } {
  const data: MatchData = JSON.parse(readFileSync(MATCH_PATH, 'utf8'));
  const { balls } = data;
  const states = deriveAll(balls);
  const last = balls.length - 1;
  const reqs: NarrateReq[] = [];

  // (a) stakes: every legal ball from innings 2 over 10 on, plus every wicket/boundary in the match. All 3 levels.
  const idx = balls
    .map((b, i) => ({ b, i }))
    .filter(({ b, i }) => i !== last && ((b.inning === 2 && b.over >= 10 && b.isLegal) || b.wicket || b.runsBat === 4 || b.runsBat === 6))
    .map(({ i }) => i);
  for (const i of idx) for (const level of ['casual', 'regular', 'nerd'] as Level[]) reqs.push(stakesReq(data, states, i, level));

  // (b) alerts at every sensitivity, de-duplicated by key
  const seen = new Set<string>();
  for (const sensitivity of ['big', 'balanced', 'everything'] as Sensitivity[]) {
    for (const a of computeAlerts(balls, states, { sensitivity })) {
      const r = alertReq(data, states, a);
      if (!seen.has(r.key)) { seen.add(r.key); reqs.push(r); }
    }
  }

  // (c) catch-up windows of 1-4 overs ending at an over break in innings 2
  const breaks = new Map<number, number>(); // over → index of its last legal ball (innings 2)
  const lastInn1 = balls.map((b) => b.inning).lastIndexOf(1);
  balls.forEach((b, i) => { if (b.inning === 2 && b.isLegal && b.ballInOver === 6) breaks.set(b.over, i); });
  for (const [over, to] of breaks) {
    for (let n = 1; n <= 4 && over - n >= -1; n++) {
      const from = over - n >= 0 ? breaks.get(over - n)! : lastInn1;
      reqs.push(catchupReq(data, states, from, to));
    }
  }
  return { data, reqs };
}
