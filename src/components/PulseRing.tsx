import type { CSSProperties } from 'react';
import { useMatch } from '../store/useMatch';
import { tensionColor } from '../lib/ui';

/**
 * Tension Pulse: breathing speed (BPM) and glow scale with tension.
 * The breathing is a CSS animation (compositor transform), not a JS one, so it costs the main thread nothing per frame.
 */
export function PulseRing() {
  const t = useMatch((s) => s.states[Math.max(s.index, 0)].tension);
  const color = tensionColor(t);
  const bpm = 50 + 90 * t;

  return (
    <section className="rise-in card flex items-center gap-5 py-4" aria-label="Tension pulse">
      <div className="relative grid h-24 w-24 shrink-0 place-items-center">
        <div
          className="pulse-ring absolute inset-0 rounded-full border-2"
          style={{ borderColor: color, boxShadow: `0 0 ${10 + 40 * t}px ${color}`, animationDuration: `${60 / bpm}s`, '--amp': 1 + 0.04 + 0.08 * t } as CSSProperties}
        />
        <div className="absolute inset-4 rounded-full" style={{ background: color, opacity: 0.06 + 0.2 * t }} />
        <div className="num relative text-[28px] leading-none">{Math.round(t * 100)}</div>
      </div>
      <div>
        <div className="text-xs tracking-widest text-text-2">TENSION PULSE</div>
        <p className="mt-1 text-sm text-text-1">{Math.round(bpm)} bpm. Calm when quiet, louder when it matters.</p>
      </div>
    </section>
  );
}
