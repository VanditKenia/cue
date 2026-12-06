import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { rise } from '../lib/ui';
import { hasWebGL, SceneBoundary } from '../three/support';

const HeroBall = lazy(() => import('../three/HeroBall'));

export function Header() {
  return (
    <motion.header {...rise} className="relative mb-6">
      {hasWebGL() && (
        <div className="pointer-events-none absolute -top-6 left-0 h-36 w-72 opacity-80" aria-hidden>
          <SceneBoundary fallback={null}><Suspense fallback={null}><HeroBall /></Suspense></SceneBoundary>
        </div>
      )}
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
    </motion.header>
  );
}
