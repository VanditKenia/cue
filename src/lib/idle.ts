import { useEffect, useState } from 'react';

type Opts = { timeout?: number; delay?: number };

/**
 * Runs `cb` once the page has finished loading and the main thread is idle
 * (requestIdleCallback, with a setTimeout fallback for browsers without it, e.g. Safari).
 * `delay` adds a wait after load so several deferred jobs don't start on the same task.
 * Returns a cancel function.
 */
export function whenIdle(cb: () => void, { timeout = 2000, delay = 0 }: Opts = {}): () => void {
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let idleId: number | undefined;
  const go = () => { if (!cancelled) cb(); };
  const start = () => {
    if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(go, { timeout });
    else timer = setTimeout(go, 50);
  };
  const run = () => { if (delay) timer = setTimeout(start, delay); else start(); };
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
  return () => {
    cancelled = true;
    clearTimeout(timer);
    if (idleId !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
    window.removeEventListener('load', run);
  };
}

/** True once the page is loaded and idle (see whenIdle). */
export function useWhenIdle(opts?: Opts): boolean {
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- options are constants at the call sites
  useEffect(() => whenIdle(() => setReady(true), opts), []);
  return ready;
}
