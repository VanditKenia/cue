import { memo } from 'react';
import { motion } from 'framer-motion';

type Opt<T> = { value: T; label: string };

/** Pill segmented control with a shared-layout sliding highlight. Used for knowledge, speed and sensitivity. */
function SegmentedImpl<T extends string | number>(props: {
  id: string; label: string; options: Opt<T>[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={props.label} className="inline-flex rounded-full border border-line bg-bg-1 p-1">
      {props.options.map((o) => {
        const active = o.value === props.value;
        return (
          <button
            key={o.value} role="radio" aria-checked={active} onClick={() => props.onChange(o.value)}
            className={`relative min-h-10 min-w-10 rounded-full px-3 py-1.5 text-sm transition-colors ${active ? 'text-text-0' : 'text-text-2 hover:text-text-1'}`}
          >
            {active && (
              <motion.span
                layoutId={props.id} className="absolute inset-0 rounded-full border border-line bg-bg-2"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export const Segmented = memo(SegmentedImpl) as typeof SegmentedImpl;
