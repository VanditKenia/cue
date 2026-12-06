import { motion } from 'framer-motion';
import { EASE } from '../lib/ui';

/**
 * Instant stand-ins while a lazy panel's code is still downloading (slow phone, first tap).
 * They are tiny and live in the main bundle, so pressing "I'm busy" or opening the reel never shows a blank or a freeze.
 */

/** Same layoutId as the busy button and the real lock screen, so the morph starts immediately. */
export function LockFallback() {
  return (
    <motion.div
      layoutId="pocket" style={{ borderRadius: 0 }} transition={{ duration: 0.6, ease: EASE }}
      className="wallpaper fixed inset-0 z-50 grid place-items-center" role="status" aria-label="Opening lock screen"
    >
      <span className="h-1.5 w-24 animate-pulse rounded-full bg-text-2/40" aria-hidden />
    </motion.div>
  );
}

export function ReelFallback() {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-bg-0" role="status" aria-label="Loading catch-up">
      <div className="mx-auto flex h-full max-w-md flex-col px-5 pb-8 pt-6">
        <div className="flex gap-1.5" aria-hidden>
          {Array.from({ length: 4 }, (_, i) => <span key={i} className="h-1 flex-1 rounded-full bg-bg-2" />)}
        </div>
        <div className="flex flex-1 flex-col justify-center gap-3">
          <div className="h-56 w-full animate-pulse rounded-[20px] border border-line bg-bg-1" aria-hidden />
          <div className="card h-40 w-full animate-pulse" aria-hidden />
        </div>
      </div>
    </div>
  );
}

export function SheetFallback() {
  return <div className="fixed inset-0 z-[60] bg-bg-0/70 backdrop-blur-sm" aria-hidden />;
}
