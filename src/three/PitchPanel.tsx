import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useWhenIdle } from '../lib/idle';
import { PITCH_3D_IDLE_TIMEOUT_MS } from '../lib/uiConfig';
import { useInView } from '../lib/useVisibility';
import { useMatch } from '../store/useMatch';
import { PitchFallback } from './PitchFallback';
import type { SceneArc } from './PitchScene';
import { arcPoints, shotFor } from './shots';
import { hasWebGL, SceneBoundary } from './support';

const PitchScene = lazy(() => import('./PitchScene'));
const KEEP = 6; // arcs on the pitch at once; older ones fade

/** Last six balls as arcs. A freshly bowled ball draws on; seeking shows everything already drawn. */
function useLiveArcs(): { arcs: SceneArc[]; shakeKey: number } {
  const balls = useMatch((s) => s.data!.balls);
  const index = useMatch((s) => s.index);
  const born = useRef(new Map<number, number>());
  const prev = useRef(index);
  const [shakeKey, setShake] = useState(0);

  const tick = index === prev.current + 1;
  for (let i = Math.max(0, index - KEEP + 1); i <= index; i++) {
    if (!born.current.has(i)) born.current.set(i, performance.now() - (i === index && tick ? 0 : 10_000));
  }
  useEffect(() => {
    if (tick && balls[index]?.wicket) setShake((k) => k + 1);
    prev.current = index;
  }, [index, tick, balls]);

  const arcs = useMemo(() => {
    const out: SceneArc[] = [];
    for (let i = Math.max(0, index - KEEP + 1); i <= index; i++) {
      const shot = shotFor(balls[i], i);
      out.push({ id: i, shot, points: arcPoints(shot), born: born.current.get(i)!, rank: index - i });
    }
    return out;
  }, [balls, index]);
  return { arcs, shakeKey };
}

export function PitchPanel() {
  const { arcs, shakeKey } = useLiveArcs();
  const overlay = useMatch((s) => !!s.pocket || !!s.reel); // an overlay covers the pitch: stop rendering it
  const idle = useWhenIdle({ timeout: PITCH_3D_IDLE_TIMEOUT_MS }); // first paint stays light: no WebGL context or three.js until idle
  const [ready, setReady] = useState(false); // first 3D frame drawn: cross-fade from the poster
  const [failed, setFailed] = useState(false);
  const webgl = idle && hasWebGL();
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap);
  const paused = overlay || !inView;
  const fallback = <PitchFallback arcs={arcs} />;

  return (
    <section className="rise-in relative overflow-hidden rounded-[20px] border border-line bg-bg-1" aria-label="Pitch view">
      <div ref={wrap} className="relative aspect-[4/3] w-full bg-bg-0">
        {/* Static poster in the same look as the 3D scene: it is there from first paint, and the canvas fades in over it. */}
        <div className="pitch-poster" aria-hidden />
        {idle && (!webgl || failed) ? (
          fallback
        ) : idle ? (
          <div className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <SceneBoundary fallback={fallback} onFail={() => setFailed(true)}>
              <Suspense fallback={null}>
                <PitchScene arcs={arcs} shakeKey={shakeKey} paused={paused} onReady={() => setReady(true)} />
              </Suspense>
            </SceneBoundary>
          </div>
        ) : null}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between text-xs">
          <span className="rounded-full bg-bg-0/70 px-2.5 py-1 text-text-1 backdrop-blur">Illustrative shot map</span>
          <span className="flex gap-2 rounded-full bg-bg-0/70 px-2.5 py-1 backdrop-blur">
            <span className="text-four">● four</span><span className="text-six">● six</span><span className="text-wicket">● wicket</span>
          </span>
        </div>
      </div>
    </section>
  );
}
