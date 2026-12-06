import { motion } from 'framer-motion';
import { EASE } from '../lib/ui';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function Digit({ d }: { d: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.6em] overflow-hidden align-baseline leading-none">
      <motion.span
        className="absolute left-0 top-0 flex flex-col" initial={false}
        animate={{ y: `${-d}em` }} transition={{ duration: 0.5, ease: EASE }}
      >
        {DIGITS.map((n) => <span key={n} className="block h-[1em] leading-none">{n}</span>)}
      </motion.span>
    </span>
  );
}

/** Tabular, per-digit rolling integer. Digits are keyed from the right so units stay put. */
export function RollingNumber({ value }: { value: number }) {
  const s = String(Math.max(0, Math.round(value)));
  return (
    <span className="num inline-flex" aria-label={String(value)}>
      {s.split('').map((c, i) => <Digit key={s.length - i} d={Number(c)} />)}
    </span>
  );
}
