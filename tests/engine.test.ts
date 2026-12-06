import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { MatchData } from '../src/engine/types';
import { deriveAll } from '../src/engine/state';
import { winProb } from '../src/engine/winprob';
import { computeAlerts } from '../src/engine/cueScore';
import { selectCatchup } from '../src/engine/catchup';

const match: MatchData = JSON.parse(readFileSync('public/matches/ipl2019-final.json', 'utf8'));
const { balls, meta } = match;
const states = deriveAll(balls);
const lastOf = (inn: 1 | 2) => states[balls.map((b) => b.inning).lastIndexOf(inn)];

describe('engine', () => {
  it('a) innings totals and wickets match the scorecard', () => {
    expect(lastOf(1)).toMatchObject({ score: 149, wickets: 8 });
    expect(lastOf(2)).toMatchObject({ score: 148, wickets: 7 });
    expect(lastOf(1).score + 1).toBe(meta.target);
    expect(lastOf(2).runsNeeded).toBe(2);
  });

  it('b) win probability stays within 0..1', () => {
    for (const s of states) {
      expect(s.winProbBatting).toBeGreaterThanOrEqual(0);
      expect(s.winProbBatting).toBeLessThanOrEqual(1);
    }
    for (const w of [0, 5, 9, 10]) for (const bl of [0, 1, 60, 120]) for (const sc of [0, 100, 300]) {
      const p = winProb({ inning: 2, score: sc, wickets: w, ballsLeft: bl, target: 150 });
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    }
  });

  it('c) a FINAL_OVER or CLUTCH_OVER alert fires before over 20 of innings 2', () => {
    const alerts = computeAlerts(balls, states, { sensitivity: 'balanced' });
    const firstOver20 = balls.findIndex((b) => b.inning === 2 && b.over === 19);
    expect(
      alerts.some(
        (a) => a.inning === 2 && (a.type === 'FINAL_OVER' || a.type === 'CLUTCH_OVER') && a.atIndex < firstOver20,
      ),
    ).toBe(true);
  });

  it('d) Balanced gives <= 8 alerts per innings', () => {
    const alerts = computeAlerts(balls, states, { sensitivity: 'balanced' });
    for (const inn of [1, 2]) expect(alerts.filter((a) => a.inning === inn).length).toBeLessThanOrEqual(8);
  });

  it('e) catchup returns <= 6 balls in time order', () => {
    for (const [from, to] of [[-1, 239], [119, 239], [180, 239], [20, 26]]) {
      const { picks } = selectCatchup(balls, states, from, to);
      expect(picks.length).toBeGreaterThan(0);
      expect(picks.length).toBeLessThanOrEqual(6);
      expect([...picks].sort((a, b) => a - b)).toEqual(picks);
    }
  });
});
