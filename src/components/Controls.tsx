import { AnimatePresence, motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { rise } from '../lib/ui';
import type { Speed } from '../engine/replay';
import { Segmented } from './Segmented';

const SPEEDS: { value: Speed; label: string }[] = [
  { value: 1, label: '1×' },
  { value: 4, label: '4×' },
  { value: 16, label: '16×' },
];

export function SpeedControl() {
  const speed = useMatch((s) => s.speed);
  const setSpeed = useMatch((s) => s.setSpeed);
  return <Segmented id="speed" label="Replay speed" options={SPEEDS} value={speed} onChange={setSpeed} />;
}

export function Scrubber() {
  const n = useMatch((s) => s.data!.balls.length);
  const index = useMatch((s) => s.index);
  const alerts = useMatch((s) => s.alerts);
  const seek = useMatch((s) => s.seek);
  return (
    <div className="relative flex-1 py-3">
      {/* Radar moments are the only lime on the track */}
      {alerts.map((a) => (
        <span
          key={`${a.atIndex}-${a.type}`} aria-hidden
          className="pointer-events-none absolute top-1/2 h-3 w-0.5 -translate-y-1/2 rounded bg-cue/70"
          style={{ left: `${((a.atIndex + 1) / n) * 100}%` }}
        />
      ))}
      <input
        type="range" min={0} max={n} value={index + 1} onChange={(e) => seek(Number(e.target.value) - 1)}
        aria-label="Scrub through the match" className="scrub relative w-full"
      />
    </div>
  );
}

export function PlayButton() {
  const playing = useMatch((s) => s.playing);
  const toggle = useMatch((s) => s.toggle);
  return (
    <button
      onClick={toggle} aria-label={playing ? 'Pause replay' : 'Play replay'}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-bg-1 text-text-0"
    >
      {playing ? '❚❚' : '▶'}
    </button>
  );
}

export function BusyButton() {
  const goBusy = useMatch((s) => s.goBusy);
  return (
    <motion.button
      layoutId="pocket" style={{ borderRadius: 999 }} onClick={goBusy}
      className="border border-line bg-bg-2 px-5 py-2.5 text-sm font-medium text-text-0"
    >
      I'm busy 📚
    </motion.button>
  );
}

export function Controls() {
  const pocket = useMatch((s) => s.pocket);
  return (
    <motion.section {...rise} className="card flex flex-wrap items-center gap-3" aria-label="Replay controls">
      <PlayButton />
      <SpeedControl />
      <Scrubber />
      <AnimatePresence initial={false}>{!pocket && <BusyButton key="busy" />}</AnimatePresence>
    </motion.section>
  );
}
