import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import handler from '../api/health';

type Out = { code: number; body: Record<string, unknown>; headers: Record<string, string> };
const call = (method = 'GET'): Out => {
  const out: Out = { code: 0, body: {}, headers: {} };
  const res = {
    status(c: number) { out.code = c; return res; },
    json(b: Record<string, unknown>) { out.body = b; },
    setHeader(k: string, v: string) { out.headers[k] = v; },
  };
  handler({ method }, res);
  return out;
};

const KEY = 'secret-key-that-must-never-appear';
afterEach(() => { delete process.env.GEMINI_API_KEY; delete process.env.GEMINI_MODEL; });

describe('api/health', () => {
  it('reports liveAI false and the default model when no key is set', () => {
    const r = call();
    expect(r.code).toBe(200);
    expect(r.body).toEqual({ status: 'ok', liveAI: false, model: 'gemini-3.5-flash-lite' });
    expect(r.headers['Cache-Control']).toBe('no-store');
  });

  it('reports liveAI true when a key is set, and never includes the key', () => {
    process.env.GEMINI_API_KEY = KEY;
    const r = call();
    expect(r.body.liveAI).toBe(true);
    expect(JSON.stringify(r)).not.toContain(KEY);
  });

  it('reports a model override', () => {
    process.env.GEMINI_MODEL = 'gemini-test-model';
    expect(call().body.model).toBe('gemini-test-model');
  });

  it('only allows GET and HEAD', () => {
    expect(call('POST').code).toBe(405);
    expect(call('HEAD').code).toBe(200);
  });

  it('uses the same default model as api/narrate.ts', () => {
    const pick = (f: string) => /DEFAULT_MODEL = '([^']+)'/.exec(readFileSync(f, 'utf8'))?.[1];
    expect(pick('api/health.ts')).toBeTruthy();
    expect(pick('api/health.ts')).toBe(pick('api/narrate.ts'));
  });
});
