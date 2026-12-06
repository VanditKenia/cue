// Vercel serverless function. The Gemini key lives only here (process.env.GEMINI_API_KEY).
// Self-contained on purpose: no relative imports, so Vercel's ESM bundling can't trip on extensions.
import { GoogleGenAI } from '@google/genai';

type Req = { method?: string; body?: unknown; headers?: Record<string, string | string[] | undefined> };
type Res = { status(code: number): Res; json(body: unknown): void; setHeader(k: string, v: string): void };

const DEFAULT_MODEL = 'gemini-3.5-flash-lite'; // stable Flash-Lite with a free tier (checked Dec 2026)
const MAX_BODY = 8000;
const MAX_FACTS = 12;
const MAX_FACT_LEN = 300;
const RATE_MAX = 20; // requests per IP per minute, per warm serverless instance (best effort, not a global limit)
const RATE_WINDOW_MS = 60_000;
const TASKS = ['stakes', 'alert', 'catchup'] as const;
type Task = (typeof TASKS)[number];

// Prompts from docs/03_ARCHITECTURE.md §9
const SYSTEM = `You are CUE, a cricket match companion for fans who cannot watch every ball.
Write ONLY from the JSON state provided. Never invent numbers, names or events.
Every number you write must appear in the state. Be vivid but brief.
Indian English, cricket-native tone. No emojis unless the task allows one.
Never use betting language and never tell the fan what to bet on or pick.
Reply with the finished text only: no quotes, no preamble.`;

const TASK_PROMPT: Record<Task, (level: string) => string> = {
  stakes: (level) =>
    `In at most 22 words, say why this ball/moment matters. Level=${level}. Casual: no jargon. Nerd: may use RRR, leverage, matchup.`,
  alert: () =>
    "Write a push notification of at most 90 characters from these facts. Start with the action ('Look up in ~2 min'). One emoji allowed.",
  catchup: () => 'In at most 2 sentences, say what changed while the fan was away. Lead with the biggest swing.',
};

// --- per-IP rate limit (in memory) ---
const hits = new Map<string, number[]>();
function rateLimited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const k of hits.keys()) { hits.delete(k); if (hits.size <= 2500) break; } // cap memory
  return recent.length > RATE_MAX;
}
function clientIp(req: Req): string {
  const h = req.headers?.['x-forwarded-for'] ?? req.headers?.['x-real-ip'];
  const v = Array.isArray(h) ? h[0] : h;
  return v?.split(',')[0].trim() || 'unknown';
}

const fail = (res: Res, code: number, error: string, extra: object = {}) => res.status(code).json({ error, ...extra });

class TimeoutError extends Error {}
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const t = new Promise<never>((_, rej) => { timer = setTimeout(() => rej(new TimeoutError('timeout')), ms); });
  return Promise.race([p, t]).finally(() => clearTimeout(timer));
}

/** Returns an error code, or null when the body is acceptable. */
function validateBody(raw: unknown): { error: string; code: number } | { ok: { task: Task; level: string; state: object; facts: string[] } } {
  let body = raw;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return { error: 'bad_request', code: 400 }; } }
  if (!body || typeof body !== 'object') return { error: 'bad_request', code: 400 };
  if (JSON.stringify(body).length > MAX_BODY) return { error: 'too_large', code: 413 };
  const b = body as { task?: unknown; level?: unknown; state?: unknown; facts?: unknown };
  if (!TASKS.includes(b.task as Task)) return { error: 'bad_request', code: 400 };
  if (!b.state || typeof b.state !== 'object' || Array.isArray(b.state)) return { error: 'bad_request', code: 400 };
  if (!Array.isArray(b.facts) || b.facts.length > MAX_FACTS || b.facts.some((f) => typeof f !== 'string' || f.length > MAX_FACT_LEN)) {
    return { error: 'bad_request', code: 400 };
  }
  const level = ['casual', 'regular', 'nerd'].includes(String(b.level)) ? String(b.level) : 'regular';
  return { ok: { task: b.task as Task, level, state: b.state, facts: b.facts as string[] } };
}

export default async function handler(req: Req, res: Res): Promise<void> {
  try {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
    const key = process.env.GEMINI_API_KEY;
    if (!key) return fail(res, 503, 'no_key');
    if (rateLimited(clientIp(req), Date.now())) {
      res.setHeader('Retry-After', '60');
      return fail(res, 429, 'rate_limited', { retryAfter: 60 });
    }
    const v = validateBody(req.body);
    if ('error' in v) return fail(res, v.code, v.error);
    const { task, level, state, facts } = v.ok;

    const input = `${TASK_PROMPT[task](level)}\n\nSTATE:\n${JSON.stringify({ state, facts })}`;
    const ai = new GoogleGenAI({ apiKey: key });
    const out = await withTimeout(
      ai.interactions.create({
        model: process.env.GEMINI_MODEL || DEFAULT_MODEL, system_instruction: SYSTEM, input,
        generation_config: { max_output_tokens: 200 },
      }),
      Number(process.env.NARRATE_TIMEOUT_MS) || 8000,
    );
    const text = (out.output_text ?? '').replace(/\s+/g, ' ').replace(/^["'\s]+|["'\s]+$/g, '');
    if (!text) return fail(res, 502, 'empty');
    res.status(200).json({ text });
  } catch (e) {
    // Never echo the raw error: it can contain request details. Log only a short, key-free tag.
    const status = (e as { status?: number }).status;
    const msg = e instanceof Error ? e.message : '';
    console.error('narrate failed:', e instanceof TimeoutError ? 'timeout' : status ?? 'upstream');
    if (e instanceof TimeoutError) return fail(res, 504, 'timeout');
    if (status === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(msg)) return fail(res, 429, 'rate_limited', { retryAfter: 60 });
    return fail(res, 502, 'upstream_error');
  }
}
