import { motion } from 'framer-motion';
import { EASE } from '../lib/ui';

/** Tiny tension line (values 0..1). */
export function Sparkline({ values }: { values: number[] }) {
  const w = 280, h = 56;
  if (!values.length) return null;
  const pts = values.length === 1 ? [values[0], values[0]] : values;
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * w).toFixed(1)},${(h - 4 - v * (h - 8)).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full text-amber" role="img" aria-label="Tension while you were away">
      <motion.path
        d={d} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE }}
      />
    </svg>
  );
}
