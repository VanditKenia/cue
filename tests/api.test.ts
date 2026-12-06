import { beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.fn();
vi.mock('@google/genai', () => ({ GoogleGenAI: class { interactions = { create }; } }));

const KEY = 'test-key-must-never-leak';
type Out = { code: number; body: Record<string, unknown>; headers: Record<string, string> };
const good = { task: 'stakes', level: 'casual', state: { score: 141 }, facts: ['9 needed off 6 balls'] };

const call = async (over: { method?: string; body?: unknown; ip?: string } = {}): Promise<Out> => {
  const { default: handler } = await import('../api/narrate');
  const out: Out = { code: 0, body: {}, headers: {} };
  const res = {
    status(c: number) { out.code = c; return res; },
    json(b: Record<string, unknown>) { out.body = b; },
    setHeader(k: string, v: string) { out.headers[k] = v; },
  };
  await handler({ method: over.method ?? 'POST', body: over.body ?? good, headers: { 'x-forwarded-for': over.ip ?? '1.1.1.1' } }, res);
  return out;
};

beforeEach(() => {
  create.mockReset();
  process.env.GEMINI_API_KEY = KEY;
  delete process.env.NARRATE_TIMEOUT_MS;
});

describe('api/narrate', () => {
  it('returns no_key (503) without a key, and nothing else', async () => {
    delete process.env.GEMINI_API_KEY;
    const r = await call({ ip: '2.2.2.2' });
    expect(r.code).toBe(503);
    expect(r.body).toEqual({ error: 'no_key' });
  });

  it('rejects bad methods and bad input with clean JSON', async () => {
    expect((await call({ method: 'GET', ip: '3.3.3.3' })).code).toBe(405);
    expect((await call({ body: { ...good, task: 'hack' }, ip: '3.3.3.3' })).code).toBe(400);
    expect((await call({ body: { ...good, facts: 'nope' }, ip: '3.3.3.3' })).code).toBe(400);
    expect((await call({ body: { ...good, facts: Array(13).fill('x') }, ip: '3.3.3.3' })).code).toBe(400);
    expect((await call({ body: { ...good, state: [1] }, ip: '3.3.3.3' })).code).toBe(400);
    expect((await call({ body: '{not json', ip: '3.3.3.3' })).code).toBe(400);
    expect((await call({ body: { ...good, facts: ['x'.repeat(9000)] }, ip: '3.3.3.3' })).code).toBe(413);
    expect(create).not.toHaveBeenCalled();
  });

  it('returns the cleaned text on success', async () => {
    create.mockResolvedValue({ output_text: '  "CSK need 9 off 6."\n' });
    const r = await call({ ip: '4.4.4.4' });
    expect(r.code).toBe(200);
    expect(r.body).toEqual({ text: 'CSK need 9 off 6.' });
  });

  it('maps upstream 429 to rate_limited and never leaks the key or the raw error', async () => {
    create.mockRejectedValue(Object.assign(new Error(`RESOURCE_EXHAUSTED key=${KEY}`), { status: 429 }));
    const r = await call({ ip: '5.5.5.5' });
    expect(r.code).toBe(429);
    expect(JSON.stringify(r)).not.toContain(KEY);
    expect(JSON.stringify(r)).not.toContain('RESOURCE_EXHAUSTED');
  });

  it('maps other upstream failures to upstream_error', async () => {
    create.mockRejectedValue(new Error(`boom ${KEY}`));
    const r = await call({ ip: '6.6.6.6' });
    expect(r.code).toBe(502);
    expect(JSON.stringify(r)).not.toContain(KEY);
  });

  it('times out instead of hanging', async () => {
    process.env.NARRATE_TIMEOUT_MS = '30';
    create.mockReturnValue(new Promise(() => {}));
    const r = await call({ ip: '7.7.7.7' });
    expect(r.code).toBe(504);
    expect(r.body).toEqual({ error: 'timeout' });
  });

  it('rate-limits a single IP but not others', async () => {
    create.mockResolvedValue({ output_text: 'ok' });
    let last = 0;
    for (let i = 0; i < 25; i++) last = (await call({ ip: '9.9.9.9' })).code;
    expect(last).toBe(429);
    expect((await call({ ip: '8.8.8.8' })).code).toBe(200);
  });
});
