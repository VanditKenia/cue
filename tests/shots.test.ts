import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { MatchData } from '../src/engine/types';
import { snapCatchupWindow } from '../src/engine/catchup';
import { FIELD, STRIKER, ropeDistance, shotFor } from '../src/three/shots';
import { CACHE_PATH } from '../scripts/lib/entries';

const { balls }: MatchData = JSON.parse(readFileSync('public/matches/ipl2019-final.json', 'utf8'));
const cache: { entries: Record<string, string> } = JSON.parse(readFileSync(CACHE_PATH, 'utf8'));

describe('shot zones', () => {
  it('are stable for the same ball and differ between balls', () => {
    expect(shotFor(balls[122], 122)).toEqual(shotFor(balls[122], 122));
    expect(shotFor(balls[122], 122).end).not.toEqual(shotFor(balls[121], 121).end);
  });
  it('put a four on the rope and a six beyond it', () => {
    const four = balls.findIndex((b) => b.runsBat === 4), six = balls.findIndex((b) => b.runsBat === 6);
    for (const [i, beyond] of [[four, false], [six, true]] as const) {
      const [x, z] = shotFor(balls[i], i).end;
      const e = (x / (FIELD.rx * FIELD.rope)) ** 2 + (z / (FIELD.rz * FIELD.rope)) ** 2;
      expect(beyond ? e > 1.02 : Math.abs(e - 1) < 0.02).toBe(true);
    }
    expect(ropeDistance(0, -1)).toBeGreaterThan(STRIKER[1]);
  });
});

describe('catch-up window snapping', () => {
  it('lands on cached windows for innings 2 wherever the fan leaves and returns', () => {
    const first2 = balls.findIndex((b) => b.inning === 2);
    let checked = 0;
    for (let from = first2 - 1; from < balls.length; from += 5) {
      for (let to = from + 1; to < balls.length; to += 7) {
        const s = snapCatchupWindow(balls, from, to);
        if (!s) continue;
        expect(s.to).toBeLessThanOrEqual(to);
        expect(s.from).toBeGreaterThanOrEqual(from);
        expect(`catchup:${s.from}:${s.to}` in cache.entries).toBe(true);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
  it('returns null when no over completed, and reports the partial over', () => {
    const first2 = balls.findIndex((b) => b.inning === 2);
    expect(snapCatchupWindow(balls, first2 + 1, first2 + 3)).toBeNull();
    const s = snapCatchupWindow(balls, first2 - 1, first2 + 9)!;
    expect(s.partial).not.toBeNull();
    expect(s.partial!.to).toBe(first2 + 9);
  });
});
