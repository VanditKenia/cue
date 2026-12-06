import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { tensionColor, useMediaQuery } from '../lib/ui';
import { Header } from '../components/Header';
import { ScoreTicker } from '../components/ScoreTicker';
import { StakesLine } from '../components/StakesLine';
import { BallTimeline } from '../components/BallTimeline';
import { PulseRing } from '../components/PulseRing';
import { PitchPanel } from '../three/PitchPanel';
import { RadarFeed } from '../components/RadarFeed';
import { Controls } from '../components/Controls';
import { BottomSheet } from '../components/BottomSheet';
import { useStagedMount, whenIdle } from '../lib/idle';
import { PREFETCH_PANELS_DELAY_MS, PREFETCH_REEL_DELAY_MS } from '../lib/uiConfig';
import { LockFallback, ReelFallback, SheetFallback } from '../components/LazyFallbacks';
import { useHint } from '../lib/hint';
import { useUi } from '../lib/useUi';
import { LiveAnnouncer } from '../components/LiveAnnouncer';
import { Toast } from '../components/Toast';
import { useShortcuts } from '../lib/useShortcuts';

// Not needed for the first screen: loaded on demand (and fetched quietly once the page is idle).
const LockScreen = lazy(() => import('../components/LockScreen').then((m) => ({ default: m.LockScreen })));
const CatchupReel = lazy(() => import('../components/CatchupReel').then((m) => ({ default: m.CatchupReel })));
const CoachMark = lazy(() => import('../components/CoachMark').then((m) => ({ default: m.CoachMark })));
const ShortcutsSheet = lazy(() => import('../components/ShortcutsSheet').then((m) => ({ default: m.ShortcutsSheet })));

function Glow() {
  const t = useMatch((s) => s.states[Math.max(s.index, 0)]?.tension ?? 0);
  return (
    <div
      aria-hidden className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 motion-reduce:transition-none"
      style={{ background: `radial-gradient(70% 55% at 50% -5%, ${tensionColor(t)}, transparent 70%)`, opacity: 0.08 + 0.4 * t }}
    />
  );
}

function Skeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-3" aria-busy>
      {[0, 1, 2].map((i) => <div key={i} className="card h-64 animate-pulse" />)}
    </div>
  );
}

function Room({ desktop, stage }: { desktop: boolean; stage: number }) {
  // Stage 1: controls, scoreboard, stakes (first screen). Stage 2: pitch, pulse, timeline. Stage 3: radar.
  return (
    <div className="flex flex-col gap-4">
      <Controls />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr_1fr]">
        <div className="order-2 flex flex-col gap-4 lg:order-1">{stage >= 2 && <><PitchPanel /><PulseRing /><BallTimeline /></>}</div>
        <div className="order-1 flex flex-col gap-4 lg:order-2"><ScoreTicker /><StakesLine /></div>
        {desktop && stage >= 3 && <div className="order-3" data-coach="radar"><RadarFeed /></div>}
      </div>
    </div>
  );
}

export function Home() {
  const status = useMatch((s) => s.status);
  const load = useMatch((s) => s.load);
  const pocket = useMatch((s) => s.pocket);
  const reel = useMatch((s) => s.reel);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const stage = useStagedMount(3);
  useEffect(() => { void load(); }, [load]);
  useShortcuts(desktop);
  const hintActive = useHint((s) => s.active);
  const sheetOpen = useUi((s) => s.shortcuts);
  const [sheetMounted, setSheetMounted] = useState(false);
  useEffect(() => { if (sheetOpen) setSheetMounted(true); }, [sheetOpen]);
  // Main actions first: the lock screen is what "I'm busy" opens, so it is fetched as soon as the page is idle.
  useEffect(() => whenIdle(() => {
    void import('../components/LockScreen');
    void import('../components/CatchupReel');
    void import('../components/ShortcutsSheet');
    void import('../components/CoachMark');
  }, { delay: PREFETCH_PANELS_DELAY_MS, timeout: 6000 }), []);
  useEffect(() => whenIdle(() => { void import('gsap'); void import('../three/ReelStage'); }, { delay: PREFETCH_REEL_DELAY_MS, timeout: 10000 }), []);

  return (
    <MotionConfig reducedMotion="user">
      <Glow />
      <LiveAnnouncer />
      <Toast />
      {sheetMounted && <Suspense fallback={<SheetFallback />}><ShortcutsSheet /></Suspense>}
      <main className="relative z-10 mx-auto max-w-[1280px] px-4 pb-28 pt-8 lg:px-8">
        <Header />
        {status === 'error' ? (
          <div className="card text-text-1">
            Couldn't load the match file.{' '}
            <button className="underline" onClick={() => { useMatch.setState({ status: 'idle' }); void load(); }}>Try again</button>
          </div>
        ) : status === 'ready' ? <Room desktop={desktop} stage={stage} /> : <Skeleton />}
      </main>
      {status === 'ready' && stage >= 3 && !desktop && !pocket && !reel && <BottomSheet />}
      {status === 'ready' && hintActive && !pocket && !reel && <Suspense fallback={null}><CoachMark /></Suspense>}
      <AnimatePresence>{pocket && <Suspense key="lock" fallback={<LockFallback />}><LockScreen from={pocket.from} /></Suspense>}</AnimatePresence>
      <AnimatePresence>{reel && <Suspense key="reel" fallback={<ReelFallback />}><CatchupReel reel={reel} /></Suspense>}</AnimatePresence>
    </MotionConfig>
  );
}
