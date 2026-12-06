// Cache first, then /api/narrate (4 s timeout), else the caller keeps its template. Never throws, never blocks.
import type { NarrateReq } from './payload';
import { validateNarration } from './validate';

const CACHE_URL = '/ai-cache/ipl2019-final.json';
const TIMEOUT_MS = 4000;
const MAX_LIVE_PER_MIN = 8; // stay well inside free-tier limits

let cache: Record<string, string> = {};
let cacheLoad: Promise<void> | undefined;
const checked = new Map<string, string | null>(); // key → validated text (or null = rejected)
let pausedUntil = 0;
let liveCheck: Promise<boolean> | undefined;
const recent: number[] = [];

export function loadCache(): Promise<void> {
  cacheLoad ??= fetch(CACHE_URL)
    .then((r) => r.json())
    .then((j: { entries?: Record<string, string> }) => { cache = j.entries ?? {}; })
    .catch(() => { cache = {}; }); // missing file, or the dev server returned HTML: fine, templates cover it
  return cacheLoad;
}

function accept(req: NarrateReq, text: string | undefined): string | null {
  const t = text?.trim();
  const ok = !!t && validateNarration(req.task, t, req.state, req.facts).ok;
  checked.set(req.key, ok ? t! : null);
  return ok ? t! : null;
}

/** Validated AI text we already have (cache or earlier live answer), else null. Synchronous. */
export function peek(req: NarrateReq): string | null {
  if (checked.has(req.key)) return checked.get(req.key)!;
  return cache[req.key] ? accept(req, cache[req.key]) : null;
}

/**
 * Asks /api/health once (it always answers 200) whether live AI is configured. Without a key, live calls are skipped,
 * so the browser console never fills with failed /api/narrate requests.
 */
function liveAvailable(): Promise<boolean> {
  liveCheck ??= fetch('/api/health')
    .then((r) => r.json())
    .then((j: { liveAI?: boolean }) => j.liveAI === true)
    .catch(() => false);
  return liveCheck;
}

/** One live call. Returns validated text or null; opens a circuit breaker on rate limits and failures. */
export async function fetchLive(req: NarrateReq): Promise<string | null> {
  const now = Date.now();
  if (now < pausedUntil) return null;
  if (!(await liveAvailable())) { pausedUntil = now + 10 * 60_000; return null; }
  while (recent.length && now - recent[0] > 60_000) recent.shift();
  if (recent.length >= MAX_LIVE_PER_MIN) return null;
  recent.push(now);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch('/api/narrate', {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ task: req.task, level: req.level, state: req.state, facts: req.facts }),
    });
    if (r.status === 429 || r.status === 503) { pausedUntil = Date.now() + 60_000; return null; }
    if (r.status === 404) { pausedUntil = Date.now() + 10 * 60_000; return null; } // no API (local dev)
    const j = (await r.json()) as { text?: string };
    return accept(req, j.text);
  } catch {
    pausedUntil = Date.now() + 30_000;
    return null;
  } finally {
    clearTimeout(timer);
  }
}
