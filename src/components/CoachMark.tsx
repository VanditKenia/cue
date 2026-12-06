import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useHint } from '../lib/hint';
import { useUi } from '../lib/useUi';
import { EASE } from '../lib/ui';

const STEPS = [
  { target: '[aria-label="Scoreboard"]', title: 'Pulse and score', body: 'The ring shows how tense the match is. Calm means you can relax; the score and the line below say why it matters.' },
  { target: '[data-coach="radar"]', title: 'Cue Radar', body: 'Alerts arrive before a big moment, with a heads-up time. Choose Only big, Balanced or Everything.' },
  { target: '[data-coach="busy"]', title: "I'm busy", body: "Tap it when you can't watch. CUE keeps watching, pings you before big moments, and \"I'm back\" replays only what mattered." },
];

type Box = { top: number; left: number; width: number; height: number };

/** Dismissible 3-step tour. Highlights the real element for each step; neutral ring (lime stays for Radar). */
export function CoachMark() {
  const active = useHint((s) => s.active);
  const done = useHint((s) => s.done);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [box, setBox] = useState<Box | null>(null);
  const sheetOpen = useUi((s) => s.shortcuts);

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, [active]);

  useEffect(() => {
    if (!active || !ready) return;
    const el = document.querySelector(STEPS[step].target);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const measure = () => {
      const r = el?.getBoundingClientRect();
      setBox(r && r.width > 0 ? { top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 } : null);
    };
    measure();
    const t = setInterval(measure, 150); // follows smooth scroll, resize and the moving replay
    return () => clearInterval(t);
  }, [active, ready, step]);

  if (!active || !ready || sheetOpen) return null; // never sit on top of the shortcuts sheet
  const last = step === STEPS.length - 1;
  // On phones, keep the card out of the way of the thing it points at.
  const atTop = !!box && box.top + box.height / 2 > window.innerHeight * 0.5;
  const s = STEPS[step];

  return (
    <>
      {box && (
        <motion.div
          aria-hidden className="pointer-events-none fixed z-40 rounded-[22px] border-2 border-flood/80"
          initial={{ opacity: 0 }} animate={{ opacity: 1, ...box }} transition={{ duration: 0.4, ease: EASE }}
          style={{ boxShadow: '0 0 0 9999px color-mix(in srgb, var(--bg-0) 45%, transparent)' }}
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
