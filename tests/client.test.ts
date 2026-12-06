import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deriveAll } from '../src/engine/state';
import { stakesReq } from '../src/ai/payload';
import type { MatchData } from '../src/engine/types';

const data: MatchData = JSON.parse(readFileSync('public/matches/ipl2019-final.json', 'utf8'));
const states = deriveAll(data.balls);
const cache: { entries: Record<string, string> } = JSON.parse(readFileSync('public/ai-cache/ipl2019-final.json', 'utf8'));
const req = stakesReq(data, states, 245, 'regular');
const goodText = cache.entries[req.key]; // a text we know passes the validator

const json = (status: number, body: unknown) => ({ status, json: async () => body }) as Response;
const badJson = () => ({ status: 200, json: async () => { throw new SyntaxError('<html>'); } }) as unknown as Response;
let fetchMock: ReturnType<typeof vi.fn>;
const fresh = async () => { vi.resetModules(); return import('../src/ai/client'); };

beforeEach(() => { fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock); });
afterEach(() => vi.unstubAllGlobals());

describe('client fallback when /api/narrate fails', () => {
  it('returns null (so the UI keeps its template) on 502, 429, 503, 404 and non-JSON', async () => {
    for (const make of [() => json(502, { error: 'upstream_error' }), () => json(429, { error: 'rate_limited' }), () => json(503, { error: 'no_key' }), () => json(404, {}), badJson]) {
      const c = await fresh();
      fetchMock.mockReset();
      fetchMock.mockResolvedValue(make());
      await expect(c.fetchLive(req)).resolves.toBeNull();
      expect(c.peek(req)).toBeNull();
    }
  });

  it('returns null on a network error', async () => {
    const c = await fresh();
    fetchMock.mockRejectedValue(new TypeError('network down'));
    await expect(c.fetchLive(req)).resolves.toBeNull();
  });

  it('stops calling the API for a while after a failure (circuit breaker)', async () => {
    const c = await fresh();
    fetchMock.mockResolvedValue(json(429, { error: 'rate_limited' }));
    await c.fetchLive(req);
    await c.fetchLive(req);
    await c.fetchLive(req);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects live text whose numbers are not in the state', async () => {
    const c = await fresh();
    fetchMock.mockResolvedValue(json(200, { text: 'CSK need 77 off 3.' }));
    await expect(c.fetchLive(req)).resolves.toBeNull();
  });

  it('accepts valid live text', async () => {
    const c = await fresh();
    fetchMock.mockResolvedValue(json(200, { text: goodText }));
    await expect(c.fetchLive(req)).resolves.toBe(goodText);
    expect(c.peek(req)).toBe(goodText);
  });

  it('survives a missing cache file', async () => {
    const c = await fresh();
    fetchMock.mockResolvedValue(badJson());
    await expect(c.loadCache()).resolves.toBeUndefined();
    expect(c.peek(req)).toBeNull();
  });
});
