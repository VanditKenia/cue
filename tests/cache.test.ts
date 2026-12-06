import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateNarration } from '../src/ai/validate';
import { buildEntries, CACHE_PATH } from '../scripts/lib/entries';

describe('ai cache', () => {
  const { reqs } = buildEntries();
  const cache: { entries: Record<string, string> } = JSON.parse(readFileSync(CACHE_PATH, 'utf8'));

  it('covers every request and every entry passes validate.ts', () => {
    const bad = reqs.filter((r) => {
      const t = cache.entries[r.key];
      return !t || !validateNarration(r.task, t, r.state, r.facts).ok;
    });
    expect(bad.map((r) => r.key)).toEqual([]);
  });
});
