import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import type { Ball } from '../engine/types';

export function chipOf(b: Ball): { label: string; cls: string } {
  if (b.wicket) return { label: 'W', cls: 'bg-wicket/20 text-wicket border-wicket/40' };
  if (b.extraType === 'wd') return { label: 'wd', cls: 'text-text-1 border-line' };
  if (b.extraType === 'nb') return { label: 'nb', cls: 'text-text-1 border-line' };
  const r = b.runsBat + b.extras;
  if (b.runsBat === 6) return { label: '6', cls: 'bg-six/20 text-six border-six/40' };
  if (b.runsBat === 4) return { label: '4', cls: 'bg-four/20 text-four border-four/40' };
  if (r === 0) return { label: '•', cls: 'text-text-2 border-line' };
  return { label: String(r), cls: 'text-text-0 border-line' };
}

export function BallTimeline() {
  const index = useMatch((s) => s.index);
  const last12 = useMatch((s) => s.states[Math.max(s.index, 0)].last12);
  const start = index - last12.length + 1;
  const first = useRef(true); // chips present at first paint just appear; only balls bowled afterwards pop in
  useEffect(() => { first.current = false; }, []);

  return (
    <section className="rise-in card" aria-label="Last 12 balls">
      <h2 className="mb-3 text-sm text-text-1">This over and before</h2>
      <div className="flex min-h-10 flex-wrap gap-2">
        {last12.map((b, k) => {
          const c = chipOf(b);
          return (
            <motion.span
              key={start + k}
              initial={first.current ? false : { scale: 0.6, y: 12, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className={`num grid h-10 w-10 place-items-center rounded-full border text-sm ${c.cls}`}
            >
              {c.label}
            </motion.span>
          );
        })}
      </div>
    </section>
  );
}
