import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useHint } from '../lib/hint';
import { useWhenIdle } from '../lib/idle';
import { TOUR_START_DELAY_MS } from '../lib/uiConfig';
import { useUi } from '../lib/useUi';
import { EASE } from '../lib/ui';

const STEPS = [
  { target: '[aria-label="Scoreboard"]', title: 'Pulse and score', body: 'The ring shows how tense the match is. Calm means you can relax; the score and the line below say why it matters.' },
  { target: '[data-coach="radar"]', title: 'Cue Radar', body: 'Alerts arrive before a big moment, with a heads-up time. Choose Only big, Balanced or Everything.' },
  { target: '[data-coach="busy"]', title: "I'm busy", body: "Tap it when you can't watch. CUE keeps watching, pings you before big moments, and \"I'm back\" replays only what mattered." },
];

type Box = { x: number; y: number; w: number; h: number };
const same = (a: Box | null, b: Box | null) => !!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

/**
 * Dismissible 3-step tour. Highlights the real element for each step; neutral ring (lime stays for Radar).
 * The ring moves with `transform` and is measured only on scroll, resize and element resize
 * (no polling, and no animated top/left/width/height, which caused forced reflows and layout shifts).
 */
export function CoachMark() {
  const active = useHint((s) => s.active);
  const done = useHint((s) => s.done);
  const [step, setStep] = useState(0);
  const idle = useWhenIdle({ delay: TOUR_START_DELAY_MS, timeout: 4000 }); // the tour never competes with first paint
  const [box, setBox] = useState<Box | null>(null);
  const sheetOpen = useUi((s) => s.shortcuts);
  const ready = idle && active;

  useEffect(() => {
    if (!ready) return;
    const el = document.querySelector(STEPS[step].target);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    let raf = 0;
    const measure = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const next = r.width > 0 ? { x: Math.round(r.left - 6), y: Math.round(r.top - 6), w: Math.round(r.width + 12), h: Math.round(r.height + 12) } : null;
      setBox((prev) => (same(prev, next) ? prev : next));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(measure); };
    schedule();
    const settle = setTimeout(schedule, 700); // after the smooth scroll has finished
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    ro.observe(document.body);
    return () => {
      clearTimeout(settle);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, [ready, step]);

  if (!ready || sheetOpen) return null; // never sit on top of the shortcuts sheet
  const last = step === STEPS.length - 1;
  // On phones, keep the card out of the way of the thing it points at.
  const atTop = !!box && box.y + box.h / 2 > window.innerHeight * 0.5;
  const s = STEPS[step];

  return (
    <>
      {box && (
        <div
          aria-hidden className="coach-ring pointer-events-none fixed left-0 top-0 z-40 rounded-[22px] border-2 border-flood/80"
          style={{ width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }}
        />
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={step} role="dialog" aria-label="Quick tour"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.35, ease: EASE }}
          className={`fixed inset-x-4 z-[45] mx-auto max-w-sm rounded-[20px] border border-line bg-bg-2 p-5 shadow-2xl lg:bottom-8 lg:left-auto lg:right-8 lg:top-auto lg:mx-0 lg:w-96 ${atTop ? 'top-16' : 'bottom-24'}`}
        >
          <div className="flex items-center justify-between text-xs text-text-2">
            <span className="num">{step + 1} of {STEPS.length}</span>
            <button onClick={done} className="min-h-8 px-1 text-text-1 underline">Skip</button>
          </div>
          <h2 className="mt-2 font-display text-xl">{s.title}</h2>
          <p className="mt-1 text-sm text-text-1">{s.body}</p>
          <button
            onClick={() => (last ? done() : setStep(step + 1))}
            className="mt-4 w-full rounded-full bg-flood py-3 text-sm font-medium text-bg-0"
          >
            {last ? 'Got it' : 'Next'}
          </button>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
