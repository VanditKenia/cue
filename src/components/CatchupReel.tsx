import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMatch, type Reel } from '../store/useMatch';
import { ballText, summaryText } from '../ai/templates';
import { EASE, tensionColor } from '../lib/ui';
import { chipOf } from './BallTimeline';
import { Sparkline } from './Sparkline';
import { AiText } from './AiText';
import { catchupReq } from '../ai/payload';
import { useNarration } from '../ai/useNarration';

export const MS_PER_CARD = 1500;

// `reel` is a prop so the exiting reel keeps its data after the store clears it.
export function CatchupReel({ reel }: { reel: Reel }) {
  const { data, states, closeReel } = useMatch();
  const balls = data!.balls;
  const [step, setStep] = useState(0);
  const total = reel.picks.length; // step === total → summary card
  const summary = useMemo(() => summaryText(balls, states, reel.from, reel.to, data!.meta), [balls, states, reel, data]);
  const away = useMemo(() => states.slice(Math.max(reel.from + 1, 0), reel.to + 1).map((s) => s.tension), [states, reel]);

  const req = useMemo(() => (reel.to >= 0 ? catchupReq(data!, states, reel.from, reel.to) : null), [data, states, reel]);
  const narrated = useNarration(req, reel.message ?? summary.text);

  useEffect(() => {
    if (step >= total) return;
    const t = setTimeout(() => setStep((s) => s + 1), MS_PER_CARD);
    return () => clearTimeout(t);
  }, [step, total]);

  const next = () => setStep((s) => Math.min(s + 1, total));
  const idx = reel.picks[step];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-bg-0" onClick={next}
    >
      <div className="mx-auto flex h-full max-w-md flex-col px-5 pb-8 pt-6">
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
          <button onClick={(e) => { e.stopPropagation(); closeReel(); }} className="text-text-1 underline">Skip</button>
        </div>

        <div className="relative flex flex-1 items-center">
          <AnimatePresence mode="wait">
            {idx !== undefined ? (
              <BallCard key={idx} idx={idx} />
            ) : (
              <motion.div
                key="summary" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }} className="card w-full"
              >
                <p className="text-sm text-text-1">While you were away</p>
                <AiText text={narrated.text} ai={narrated.ai} className="mt-2 font-display text-[28px] leading-tight tracking-tight" />
                {reel.message && <p className="mt-3 text-sm text-text-1">{summary.text}</p>}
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

function BallCard({ idx }: { idx: number }) {
  const { data, states } = useMatch();
  const b = data!.balls[idx];
  const s = states[idx];
  const c = chipOf(b);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: EASE }} className="card w-full text-center"
    >
      <div className="num text-sm text-text-2">Over {b.over}.{b.isLegal ? b.ballInOver : b.ballInOver + 1}</div>
      <div className={`num mx-auto my-5 grid h-28 w-28 place-items-center rounded-full border text-[56px] ${c.cls}`}>{c.label}</div>
      <p className="font-display text-xl leading-snug tracking-normal">{ballText(b)}</p>
      <div className="num mt-4 text-text-1">{s.score}/{s.wickets}</div>
      <div className="mx-auto mt-4 h-1.5 w-40 overflow-hidden rounded-full bg-bg-2">
        <div className="h-full" style={{ width: `${s.tension * 100}%`, background: tensionColor(s.tension) }} />
      </div>
      <div className="mt-1 text-xs text-text-2">tension</div>
    </motion.div>
  );
}
