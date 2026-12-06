import { motion } from 'framer-motion';
import { rise } from '../lib/ui';

export function Header() {
  return (
    <motion.header {...rise} className="mb-6">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
        <h1 className="font-display text-[44px] font-semibold leading-none tracking-[-0.02em]">CUE</h1>
        <p className="font-display text-xl text-text-1">Know exactly when to look up.</p>
      </div>
      <p className="mt-3 max-w-xl text-text-1">
        Most fans can't watch every ball. CUE taps you before the moment, not after.
      </p>
      <p className="mt-3 inline-block rounded-full border border-line px-3 py-1 text-xs text-text-2">
        Replaying the IPL 2019 Final ball by ball. Plugs into a live feed in production.
      </p>
    </motion.header>
  );
}
