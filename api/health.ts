// GET /api/health: is the function deployed, and is live AI configured?
// `liveAI` is only whether GEMINI_API_KEY is set (a boolean). The key itself is never read into the response.
// Self-contained like narrate.ts (no relative imports); a test keeps DEFAULT_MODEL in sync with narrate.ts.
type Req = { method?: string };
type Res = { status(code: number): Res; json(body: unknown): void; setHeader(k: string, v: string): void };

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export default function handler(req: Req, res: Res): void {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }
  res.status(200).json({
    status: 'ok',
    liveAI: Boolean(process.env.GEMINI_API_KEY),
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
  });
}
