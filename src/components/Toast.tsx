import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUi } from '../lib/useUi';
import { EASE } from '../lib/ui';

/** One transient message at the top of the screen. Sits above the coach mark, which keeps clear of it. */
export function Toast() {
  const toast = useUi((s) => s.toast);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => useUi.setState({ toast: null }), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[70] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id} role="status"
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}
            className="rounded-full border border-line bg-bg-2 px-4 py-2.5 text-sm text-text-0 shadow-2xl"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
