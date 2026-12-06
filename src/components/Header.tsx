import { lazy, Suspense, useRef, useState } from 'react';
import { hasWebGL, SceneBoundary } from '../three/support';
import { useWhenIdle } from '../lib/idle';
import { useInView, usePageVisible } from '../lib/useVisibility';
import { useUi } from '../lib/useUi';
import { HERO_3D_START_DELAY_MS } from '../lib/uiConfig';
import { ShareButton } from './ShareButton';

const HeroBall = lazy(() => import('../three/HeroBall'));

export function Header() {
  // Decorative 3D starts well after first paint (and after the pitch scene), and stops when off screen or hidden.
  const idle = useWhenIdle({ delay: HERO_3D_START_DELAY_MS, timeout: 6000 });
  const [ready, setReady] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap);
  const pageVisible = usePageVisible();
  return (
    <header className="rise-in relative mb-6">
      <div ref={wrap} className={`pointer-events-none absolute -top-6 left-0 h-36 w-72 transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-80' : 'opacity-0'}`} aria-hidden>
        {idle && hasWebGL() && (
          <SceneBoundary fallback={null}><Suspense fallback={null}><HeroBall active={inView && pageVisible} onReady={() => setReady(true)} /></Suspense></SceneBoundary>
        )}
      </div>
      <div className="absolute right-0 top-0 z-10 flex items-center gap-2">
        <button
          onClick={() => useUi.getState().setShortcuts(true)} aria-label="Keyboard shortcuts"
          className="hidden min-h-10 min-w-10 items-center justify-center rounded-full border border-line bg-bg-1/80 text-sm text-text-1 backdrop-blur lg:inline-flex"
        >
          ?
        </button>
        <ShareButton />
      </div>
      <div className="relative flex flex-wrap items-end gap-x-4 gap-y-1">
        <h1 className="font-display text-[44px] font-semibold leading-none tracking-[-0.02em]">CUE</h1>
        <p className="font-display text-xl text-text-1">Know exactly when to look up.</p>
      </div>
      <p className="relative mt-3 max-w-xl text-text-1">
        Most fans can't watch every ball. CUE taps you before the moment, not after.
      </p>
      <p className="relative mt-3 inline-block rounded-full border border-line px-3 py-1 text-xs text-text-2">
        Replaying the IPL 2019 Final ball by ball. Plugs into a live feed in production.
      </p>
    </header>
  );
}
