import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMatch, type Reel } from '../store/useMatch';
import { partialText, summaryText } from '../ai/templates';
import { catchupReq } from '../ai/payload';
import { useNarration } from '../ai/useNarration';
import { snapCatchupWindow } from '../engine/catchup';
import { EASE } from '../lib/ui';
import { ReelStage } from '../three/ReelStage';
import { hasWebGL } from '../three/support';
import { AiText } from './AiText';
import { ReelBallCard } from './ReelBallCard';
import { Sparkline } from './Sparkline';

export const MS_PER_CARD = 1500;

// `reel` is a prop so the exiting reel keeps its data after the store clears it.
export function CatchupReel({ reel }: { reel: Reel }) {
  const { data, states, closeReel } = useMatch();
  const balls = data!.balls;
  const [step, setStep] = useState(0);
  const total = reel.picks.length; // step === total → summary card
  const stage = hasWebGL();

  // Summarise whole overs so the text hits the cache; any partial over gets a template line.
  const snap = useMemo(() => snapCatchupWindow(balls, reel.from, reel.to), [balls, reel]);
  const win = snap ?? { from: reel.from, to: reel.to, partial: null };
  const summary = useMemo(() => summaryText(balls, states, win.from, win.to, data!.meta), [balls, states, win.from, win.to, data]);
  const tail = snap?.partial ? partialText(balls, states, snap.partial.from, snap.partial.to, data!.meta) : null;
  const req = useMemo(() => (win.to >= 0 ? catchupReq(data!, states, win.from, win.to) : null), [data, states, win.from, win.to]);
  const narrated = useNarration(req, summary.text);
  const away = useMemo(() => states.slice(Math.max(reel.from + 1, 0), reel.to + 1).map((s) => s.tension), [states, reel]);

  useEffect(() => {
    if (step >= total) return;
    const t = setTimeout(() => setStep((s) => s + 1), MS_PER_CARD);
    return () => clearTimeout(t);
  }, [step, total]);

  const idx = reel.picks[step];
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-bg-0" onClick={() => setStep((s) => Math.min(s + 1, total))}
    >
      <div className="mx-auto flex min-h-full max-w-md flex-col px-5 pb-8 pt-6">
        <div className="flex gap-1.5" aria-hidden>
          {Array.from({ length: total + 1 }, (_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-bg-2">
              <motion.span
                className="block h-full bg-text-0" initial={{ width: i < step ? '100%' : '0%' }}
                animate={{ width: i <= step ? '100%' : '0%' }}
                transition={{ duration: i === step && i < total ? MS_PER_CARD / 1000 : 0.2, ease: 'linear' }}
              />
            </span>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-xs text-text-2">
          <span>Catch-up · replay of a real match</span>
          <button onClick={(e) => { e.stopPropagation(); closeReel(); }} className="min-h-11 px-2 text-text-1 underline">Skip</button>
        </div>

        <div className="relative flex flex-1 flex-col justify-center gap-3 py-4">
          {stage && idx !== undefined && <ReelStage idx={idx} step={step} />}
          <AnimatePresence mode="wait">
            {idx !== undefined ? (
              <ReelBallCard key={idx} idx={idx} compact={stage} />
            ) : (
              <motion.div
                key="summary" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }} className="card w-full"
              >
                <p className="text-sm text-text-1">While you were away</p>
                <AiText text={narrated.text} ai={narrated.ai} className="mt-2 font-display text-[28px] leading-tight tracking-tight" />
                {narrated.offline && <p className="mt-2 text-xs text-text-2">offline summary</p>}
                {tail && <p className="mt-3 text-sm text-text-1">{tail}</p>}
                {reel.message && <p className="mt-3 text-sm text-text-2">{reel.message}</p>}
                <div className="mt-6"><Sparkline values={away} /></div>
                <p className="mt-1 text-xs text-text-2">Tension while you were away</p>
                <button
                  onClick={(e) => { e.stopPropagation(); closeReel(); }}
                  className="mt-6 w-full rounded-full bg-flood py-3.5 font-medium text-bg-0"
                >
                  Back to the match
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
