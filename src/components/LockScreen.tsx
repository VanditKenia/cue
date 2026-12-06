import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { alertReason, alertTitle, etaLabel } from '../ai/templates';
import { alertReq } from '../ai/payload';
import { useNarration } from '../ai/useNarration';
import { AiText } from './AiText';
import { EASE } from '../lib/ui';
import type { Alert } from '../engine/cueScore';

function Notification({ a }: { a: Alert }) {
  const data = useMatch((s) => s.data!);
  const states = useMatch((s) => s.states);
  const req = useMemo(() => alertReq(data, states, a), [data, states, a]);
  const { text, ai } = useNarration(req, alertTitle(a));
  return (
    <motion.li
      layout initial={{ opacity: 0, y: -40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="rounded-3xl border border-line bg-text-0/10 p-4 backdrop-blur-xl"
    >
      <div className="flex items-center gap-2 text-xs text-text-1">
        <span className="grid h-5 w-5 place-items-center rounded-md bg-cue font-display text-[10px] font-semibold text-bg-0">C</span>
        <span className="tracking-wide">CUE</span>
        <span className="ml-auto">now</span>
      </div>
      <AiText text={text} ai={ai} className="mt-2 text-[15px] font-medium" />
      <p className="mt-0.5 text-sm text-text-1">{alertReason(a)}</p>
      <p className="mt-1 text-xs text-text-2">{etaLabel(a.etaSec)}</p>
    </motion.li>
  );
}

// `from` is a prop (not read from the store) so the exiting screen keeps its data after pocket is cleared.
export function LockScreen({ from }: { from: number }) {
  const alerts = useMatch((s) => s.alerts);
  const index = useMatch((s) => s.index);
  const speed = useMatch((s) => s.speed);
  const goBack = useMatch((s) => s.goBack);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 10_000); return () => clearInterval(t); }, []);

  const received = useMemo(
    () => alerts.filter((a) => a.atIndex > from && a.atIndex <= index).reverse(),
    [alerts, from, index],
  );

  return (
    <motion.div
      layoutId="pocket" style={{ borderRadius: 0 }} transition={{ duration: 0.6, ease: EASE }}
      className="wallpaper fixed inset-0 z-50 overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.3, duration: 0.4 }}
        className="mx-auto flex h-full max-w-md flex-col px-5 pb-8 pt-16"
      >
        <div className="text-center">
          <div className="text-lg text-text-1">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          <div className="num text-[88px] font-medium leading-none tracking-tight">
            {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}
          </div>
        </div>
        <ul className="mt-10 flex flex-col gap-3 overflow-y-auto" aria-live="polite">
          <AnimatePresence initial={false}>
            {received.map((a) => <Notification key={`${a.atIndex}-${a.type}`} a={a} />)}
          </AnimatePresence>
        </ul>
        <div className="mt-auto space-y-4 pt-6 text-center">
          <p className="text-xs text-text-2">
            {received.length ? '' : 'CUE is watching for you. '}Replay running at {speed}×
          </p>
          <button onClick={goBack} className="w-full rounded-full bg-flood py-3.5 font-medium text-bg-0">
            I'm back
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
