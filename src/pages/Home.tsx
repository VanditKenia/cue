import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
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
import { LockScreen } from '../components/LockScreen';
import { CatchupReel } from '../components/CatchupReel';
import { CoachMark } from '../components/CoachMark';
import { LiveAnnouncer } from '../components/LiveAnnouncer';
import { ShortcutsSheet } from '../components/ShortcutsSheet';
import { Toast } from '../components/Toast';
import { useShortcuts } from '../lib/useShortcuts';

function Glow() {
  const t = useMatch((s) => s.states[Math.max(s.index, 0)]?.tension ?? 0);
  return (
    <motion.div
      aria-hidden className="pointer-events-none fixed inset-0 z-0"
      style={{ background: `radial-gradient(70% 55% at 50% -5%, ${tensionColor(t)}, transparent 70%)` }}
      animate={{ opacity: 0.08 + 0.4 * t }} transition={{ duration: 0.8 }}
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

function Room({ desktop }: { desktop: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <Controls />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr_1fr]">
        <div className="order-2 flex flex-col gap-4 lg:order-1"><PitchPanel /><PulseRing /><BallTimeline /></div>
        <div className="order-1 flex flex-col gap-4 lg:order-2"><ScoreTicker /><StakesLine /></div>
        {desktop && <div className="order-3" data-coach="radar"><RadarFeed /></div>}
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
  useEffect(() => { void load(); }, [load]);
  useShortcuts(desktop);

  return (
    <MotionConfig reducedMotion="user">
      <Glow />
      <LiveAnnouncer />
      <Toast />
      <ShortcutsSheet />
      <main className="relative z-10 mx-auto max-w-[1280px] px-4 pb-28 pt-8 lg:px-8">
        <Header />
        {status === 'error' ? (
          <div className="card text-text-1">
            Couldn't load the match file.{' '}
            <button className="underline" onClick={() => { useMatch.setState({ status: 'idle' }); void load(); }}>Try again</button>
          </div>
        ) : status === 'ready' ? <Room desktop={desktop} /> : <Skeleton />}
      </main>
      {status === 'ready' && !desktop && !pocket && !reel && <BottomSheet />}
      {status === 'ready' && !pocket && !reel && <CoachMark />}
      <AnimatePresence>{pocket && <LockScreen key="lock" from={pocket.from} />}</AnimatePresence>
      <AnimatePresence>{reel && <CatchupReel key="reel" reel={reel} />}</AnimatePresence>
    </MotionConfig>
  );
}
