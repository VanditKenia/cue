import { useEffect, useState } from 'react';
import type { NarrateReq } from './payload';
import { fetchLive, loadCache, peek } from './client';

const LIVE_DELAY_MS = 500; // let fast replays move on before spending a live call

/** Template text immediately; swaps to validated AI text when the cache or API has it. */
export function useNarration(req: NarrateReq | null, fallback: string): { text: string; ai: boolean; offline: boolean } {
  const [, rerender] = useState(0);
  const [failedKey, setFailedKey] = useState<string>();
  const key = req?.key;

  useEffect(() => {
    if (!req) return;
    let dead = false;
    void (async () => {
      await loadCache();
      if (dead) return;
      if (peek(req)) { rerender((n) => n + 1); return; }
      await new Promise((r) => setTimeout(r, LIVE_DELAY_MS));
      if (dead) return;
      const got = await fetchLive(req);
      if (dead) return;
      if (got) rerender((n) => n + 1); else setFailedKey(req.key); // failed, timed out or no key: keep the template
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key identifies the request
  }, [key]);

  const ai = req ? peek(req) : null;
  return { text: ai ?? fallback, ai: ai !== null, offline: ai === null && !!key && failedKey === key };
}
