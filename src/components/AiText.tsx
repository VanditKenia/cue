import { AnimatePresence, motion } from 'framer-motion';
import { EASE } from '../lib/ui';

/** Cross-fades between template and AI text. Only AI-written text carries the ✦ AI marker. */
export function AiText({ text, ai, className = '' }: { text: string; ai: boolean; className?: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p
        key={text} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: EASE }} className={className}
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
  );
}
