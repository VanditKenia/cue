import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '../lib/ui';

/** Cross-fades between template and AI text. Only AI-written text carries the ✦ AI marker. */
export function AiText({ text, ai, className = '' }: { text: string; ai: boolean; className?: string }) {
  // Old and new text share one grid cell, so they cross-fade without waiting: text stays readable
  // even when the replay changes it every few hundred ms.
  return (
    <div className="grid">
      <AnimatePresence initial={false}>
      <motion.p
        key={text} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: EASE }} className={className} style={{ gridArea: '1 / 1' }}
      >
        {text}
        {ai && (
          <span
            title="Written by AI, checked against the match data"
            className="ml-2 inline-block rounded-full border border-line px-1.5 py-0.5 align-middle font-sans text-[10px] font-normal tracking-normal text-text-2"
          >
            ✦ AI
          </span>
        )}
      </motion.p>
      </AnimatePresence>
    </div>
  );
}
