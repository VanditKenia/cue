import { lazy, Suspense, useMemo } from 'react';
import { useMatch } from '../store/useMatch';
import type { SceneArc } from './PitchScene';
import { arcPoints, shotFor } from './shots';
import { SceneBoundary } from './support';

const PitchScene = lazy(() => import('./PitchScene'));

// A different angle per key ball; GSAP cuts to it and dollies in.
const PRESETS = [
  { theta: 0.0, radius: 40, height: 22 },
  { theta: 1.1, radius: 34, height: 14 },
  { theta: -1.0, radius: 38, height: 20 },
  { theta: 2.4, radius: 32, height: 12 },
  { theta: 0.5, radius: 26, height: 9 },
  { theta: -2.0, radius: 40, height: 26 },
];

/** The same pitch scene as the Match Room, replaying one key ball per reel card. */
export function ReelStage({ idx, step }: { idx: number; step: number }) {
  const balls = useMatch((s) => s.data!.balls);
  const arc = useMemo<SceneArc>(() => {
    const shot = shotFor(balls[idx], idx);
    return { id: idx, shot, points: arcPoints(shot), born: performance.now() + 350, rank: 0 };
    // `step` restarts the draw-on when the card changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [balls, idx, step]);
  const preset = useMemo(() => ({ key: step + 1, ...PRESETS[step % PRESETS.length] }), [step]);

  return (
    <div className="relative h-56 w-full overflow-hidden rounded-[20px] border border-line bg-bg-0" aria-hidden>
      <SceneBoundary fallback={null}>
        <Suspense fallback={<div className="absolute inset-0 animate-pulse bg-bg-2" />}>
          <PitchScene arcs={[arc]} shakeKey={balls[idx].wicket ? step + 1 : 0} preset={preset} />
        </Suspense>
      </SceneBoundary>
      <span className="absolute left-3 top-3 rounded-full bg-bg-0/70 px-2.5 py-1 text-xs text-text-1 backdrop-blur">Illustrative shot map</span>
    </div>
  );
}
