import { useEffect, useState } from 'react';

/** Tension 0..1 → CSS colour: cyan → amber → red (lime is reserved for Radar). */
export const tensionColor = (t: number) =>
  t < 0.5
    ? `color-mix(in srgb, var(--amber) ${Math.round(t * 200)}%, var(--four))`
    : `color-mix(in srgb, var(--wicket) ${Math.round((t - 0.5) * 200)}%, var(--amber))`;

export const EASE = [0.22, 1, 0.36, 1] as const;
export const rise = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: EASE },
};

export function useMediaQuery(query: string): boolean {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}
