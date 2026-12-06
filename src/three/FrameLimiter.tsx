import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

/**
 * Drives a `frameloop="never"` canvas at a capped frame rate, and stops completely while `active` is false
 * (tab hidden, scene offscreen, an overlay on top). One frame is always drawn right after mount so the canvas
 * is never blank, and `onFirstFrame` lets the page cross-fade from the poster.
 * (three's compileAsync was tried here and removed: it can throw from its own timer on some scenes.)
 */
export function FrameLimiter({ active, fps = 30, onFirstFrame }: { active: boolean; fps?: number; onFirstFrame?: () => void }) {
  const advance = useThree((s) => s.advance);

  useEffect(() => {
    const t = setTimeout(() => { advance(performance.now() / 1000); onFirstFrame?.(); }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onFirstFrame is called once, from this mount
  }, [advance]);

  useEffect(() => {
    if (!active) return;
    const step = 1000 / fps;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < step - 2) return;
      last = t;
      advance(t / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, advance, fps]);
  return null;
}
