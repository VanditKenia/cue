import { motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { rise, tensionColor } from '../lib/ui';

/** 2D placeholder for the 3D Tension Pulse: breathing speed (BPM) and glow scale with tension. */
export function PulseRing() {
  const t = useMatch((s) => s.states[Math.max(s.index, 0)].tension);
  const color = tensionColor(t);
  const bpm = 50 + 90 * t;

  return (
    <motion.section {...rise} className="card grid place-items-center py-8" aria-label="Tension pulse">
      <div className="relative grid h-44 w-44 place-items-center">
        <motion.div
          className="absolute inset-0 rounded-full border-2"
          style={{ borderColor: color }}
          animate={{ scale: [1, 1 + 0.05 + 0.1 * t, 1], boxShadow: `0 0 ${16 + 64 * t}px ${color}` }}
          transition={{
            scale: { duration: 60 / bpm, repeat: Infinity, ease: 'easeInOut' },
            boxShadow: { duration: 0.6 },
          }}
        />
        <motion.div
          className="absolute inset-6 rounded-full border border-line" style={{ background: color }}
          animate={{ opacity: 0.06 + 0.2 * t }} transition={{ duration: 0.6 }}
        />
        <div className="relative text-center">
          <div className="num text-[44px] leading-none">{Math.round(t * 100)}</div>
          <div className="mt-1 text-xs tracking-widest text-text-2">TENSION</div>
        </div>
      </div>
      <p className="mt-4 text-xs text-text-2">{Math.round(bpm)} bpm · calm when quiet, louder when it matters</p>
    </motion.section>
  );
}
