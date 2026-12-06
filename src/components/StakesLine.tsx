import { AnimatePresence, motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { stakesText, type Level } from '../ai/templates';
import { EASE, rise } from '../lib/ui';
import { Segmented } from './Segmented';

const LEVELS: { value: Level; label: string }[] = [
  { value: 'casual', label: 'Casual' },
  { value: 'regular', label: 'Regular' },
  { value: 'nerd', label: 'Nerd' },
];

export function KnowledgeToggle() {
  const level = useMatch((s) => s.level);
  const setLevel = useMatch((s) => s.setLevel);
  return <Segmented id="level" label="Knowledge level" options={LEVELS} value={level} onChange={setLevel} />;
}

export function StakesLine() {
  const { data, states, index, level } = useMatch();
  const text = stakesText(
    states[Math.max(index, 0)], level, data!.meta, data!.balls[index], index === data!.balls.length - 1,
  );
  return (
    <motion.section {...rise} className="card" aria-label="Why this moment matters">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm text-text-1">Why it matters</h2>
        <KnowledgeToggle />
      </div>
      <div className="min-h-[3.5rem]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={text} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }} className="font-display text-xl leading-snug tracking-tight"
          >
            {text}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
