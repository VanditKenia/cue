import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUi } from '../lib/useUi';
import { EASE } from '../lib/ui';

const ROWS = [
  ['B', "Toggle I'm busy / I'm back"],
  ['Space', 'Play or pause the replay'],
  ['?', 'Show or hide this sheet'],
  ['Esc', 'Close'],
];

export function ShortcutsSheet() {
  const open = useUi((s) => s.shortcuts);
  const set = useUi((s) => s.setShortcuts);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) close.current?.focus(); }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] grid place-items-center bg-bg-0/70 p-4 backdrop-blur-sm" onClick={() => set(false)}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.3, ease: EASE }}
            className="w-full max-w-sm rounded-[20px] border border-line bg-bg-2 p-5 shadow-2xl"
          >
            <h2 className="font-display text-xl">Keyboard shortcuts</h2>
            <dl className="mt-4 space-y-3">
              {ROWS.map(([k, d]) => (
                <div key={k} className="flex items-center justify-between gap-4 text-sm">
                  <dt><kbd className="num rounded-md border border-line bg-bg-1 px-2 py-1 text-text-0">{k}</kbd></dt>
                  <dd className="text-text-1">{d}</dd>
                </div>
              ))}
            </dl>
            <button ref={close} onClick={() => set(false)} className="mt-5 min-h-11 w-full rounded-full bg-flood text-sm font-medium text-bg-0">Close</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
