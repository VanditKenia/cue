import { motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { rise, tensionColor } from '../lib/ui';

/** Tension Pulse: breathing speed (BPM) and glow scale with tension. Compact, beside the pitch view. */
export function PulseRing() {
  const t = useMatch((s) => s.states[Math.max(s.index, 0)].tension);
  const color = tensionColor(t);
  const bpm = 50 + 90 * t;

  return (
    <motion.section {...rise} className="card flex items-center gap-5 py-4" aria-label="Tension pulse">
      <div className="relative grid h-24 w-24 shrink-0 place-items-center">
        <motion.div
          className="absolute inset-0 rounded-full border-2" style={{ borderColor: color }}
          animate={{ scale: [1, 1 + 0.04 + 0.08 * t, 1], boxShadow: `0 0 ${10 + 40 * t}px ${color}` }}
          transition={{ scale: { duration: 60 / bpm, repeat: Infinity, ease: 'easeInOut' }, boxShadow: { duration: 0.6 } }}
        />
        <motion.div
          className="absolute inset-4 rounded-full" style={{ background: color }}
          animate={{ opacity: 0.06 + 0.2 * t }} transition={{ duration: 0.6 }}
        />
        <div className="num relative text-[28px] leading-none">{Math.round(t * 100)}</div>
      </div>
      <div>
        <div className="text-xs tracking-widest text-text-2">TENSION PULSE</div>
        <p className="mt-1 text-sm text-text-1">{Math.round(bpm)} bpm. Calm when quiet, louder when it matters.</p>
      </div>
    </motion.section>
  );
}
