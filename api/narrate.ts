// Vercel serverless function. The Gemini key lives only here (process.env.GEMINI_API_KEY).
// Self-contained on purpose: no relative imports, so Vercel's ESM bundling can't trip on extensions.
import { GoogleGenAI } from '@google/genai';

type Req = { method?: string; body?: unknown };
type Res = { status(code: number): Res; json(body: unknown): void; setHeader(k: string, v: string): void };

const MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite'; // stable Flash-Lite with a free tier (checked Dec 2026)
const MAX_BODY = 8000;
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

const fail = (res: Res, code: number, error: string, extra: object = {}) => res.status(code).json({ error, ...extra });

export default async function handler(req: Req, res: Res): Promise<void> {
  try {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
    const key = process.env.GEMINI_API_KEY;
    if (!key) return fail(res, 503, 'no_key');

    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as
      { task?: string; level?: string; state?: unknown; facts?: unknown } | undefined;
    if (!body || !TASKS.includes(body.task as Task) || typeof body.state !== 'object' || !body.state || !Array.isArray(body.facts)) {
      return fail(res, 400, 'bad_request');
    }
    if (JSON.stringify(body).length > MAX_BODY) return fail(res, 413, 'too_large');

    const level = ['casual', 'regular', 'nerd'].includes(String(body.level)) ? String(body.level) : 'regular';
    const input = `${TASK_PROMPT[body.task as Task](level)}\n\nSTATE:\n${JSON.stringify({ state: body.state, facts: body.facts })}`;

    const ai = new GoogleGenAI({ apiKey: key });
    const out = await ai.interactions.create({
      model: MODEL, system_instruction: SYSTEM, input, generation_config: { max_output_tokens: 200 },
    });
    const text = (out.output_text ?? '').replace(/\s+/g, ' ').replace(/^["'\s]+|["'\s]+$/g, '');
    if (!text) return fail(res, 502, 'empty');
    res.status(200).json({ text });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status = (e as { status?: number }).status;
    if (status === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(msg)) return fail(res, 429, 'rate_limited', { retryAfter: 60 });
    return fail(res, 502, 'upstream_error');
  }
}
