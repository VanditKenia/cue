import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useHint } from '../lib/hint';
import { useMatch } from '../store/useMatch';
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
    <div className="relative min-w-[96px] flex-1">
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
  const starting = useMatch((s) => s.starting);
  const toggle = useMatch((s) => s.toggle);
  // While the replay waits for idle it already shows the pause icon (the state it is about to be in), so nothing flickers.
  return (
    <button
      onClick={toggle} aria-label={starting ? 'Starting replay' : playing ? 'Pause replay' : 'Play replay'}
      aria-busy={starting} disabled={starting}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-bg-1 text-text-0 disabled:cursor-progress"
    >
      {playing || starting ? '❚❚' : '▶'}
    </button>
  );
}

export function BusyButton() {
  const goBusy = useMatch((s) => s.goBusy);
  const hintActive = useHint((s) => s.active);
  const hintDone = useHint((s) => s.done);
  const reduce = useReducedMotion();
  const [pulse, setPulse] = useState(false);
  // First visit: after 6 s, a gentle lime pulse nudges the fan towards Pocket Mode (a Radar moment).
  useEffect(() => {
    if (!hintActive) { setPulse(false); return; }
    const t = setTimeout(() => setPulse(true), 6000);
    return () => clearTimeout(t);
  }, [hintActive]);

  return (
    <motion.button
      layoutId="pocket" style={{ borderRadius: 999 }} data-coach="busy"
      onClick={() => { hintDone(); goBusy(); }}
      className="relative min-h-11 border border-line bg-bg-2 px-5 py-2.5 text-sm font-medium text-text-0"
    >
      {pulse && (
        <motion.span
          aria-hidden className="pointer-events-none absolute inset-0 rounded-full"
          animate={reduce ? { boxShadow: '0 0 0 3px color-mix(in srgb, var(--cue) 50%, transparent)' } : {
            boxShadow: [
              '0 0 0 0 color-mix(in srgb, var(--cue) 55%, transparent)',
              '0 0 0 10px color-mix(in srgb, var(--cue) 0%, transparent)',
            ],
          }}
          transition={{ duration: 1.8, repeat: reduce ? 0 : Infinity, ease: 'easeOut' }}
        />
      )}
      I'm busy 📚
    </motion.button>
  );
}

export function Controls() {
  const pocket = useMatch((s) => s.pocket);
  return (
    <section className="rise-in card flex flex-wrap items-center gap-3" aria-label="Replay controls">
      <PlayButton />
      <SpeedControl />
      <Scrubber />
      <AnimatePresence initial={false}>{!pocket && <BusyButton key="busy" />}</AnimatePresence>
    </section>
  );
}
