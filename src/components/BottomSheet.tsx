import { useState } from 'react';
import { motion } from 'framer-motion';
import { EASE } from '../lib/ui';
import { alertTitle } from '../ai/templates';
import { RadarFeed, useFiredAlerts } from './RadarFeed';

/** Mobile-only: Radar lives in a bottom sheet, collapsed to the latest alert. */
export function BottomSheet() {
  const [open, setOpen] = useState(false);
  const latest = useFiredAlerts(1)[0];

  return (
    <motion.div
      data-coach="radar" initial={{ y: 80 }} animate={{ y: 0, height: open ? '75vh' : 76 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="fixed inset-x-0 bottom-0 z-30 overflow-hidden rounded-t-[20px] border-t border-line bg-bg-1/95 backdrop-blur"
    >
      <button
        onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="flex w-full flex-col items-center gap-2 px-5 pb-2 pt-3 text-left"
      >
        <span className="h-1 w-10 rounded-full bg-text-2" />
        <span className="flex w-full items-center justify-between text-sm">
          <span className="font-display text-base">Cue Radar</span>
          <span className={`truncate pl-3 ${latest ? 'text-cue' : 'text-text-2'}`}>
            {latest ? alertTitle(latest) : 'Watching…'}
          </span>
        </span>
      </button>
      <div className={`h-[calc(75vh-76px)] overflow-y-auto px-5 pb-8 ${open ? '' : 'invisible'}`}><RadarFeed hideTitle /></div>
    </motion.div>
  );
}
