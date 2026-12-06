import { motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { ballText } from '../ai/templates';
import { EASE, tensionColor } from '../lib/ui';
import { chipOf } from './BallTimeline';

/** One key ball in the reel. With the 3D stage showing, the big glyph is dropped. */
export function ReelBallCard({ idx, compact }: { idx: number; compact: boolean }) {
  const data = useMatch((s) => s.data!);
  const states = useMatch((s) => s.states);
  const b = data.balls[idx];
  const s = states[idx];
  const c = chipOf(b);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: EASE }} className="card w-full text-center"
    >
      <div className="num flex items-center justify-center gap-3 text-sm text-text-2">
        <span>Over {b.over}.{b.isLegal ? b.ballInOver : b.ballInOver + 1}</span>
        {compact && <span className={`num grid h-8 w-8 place-items-center rounded-full border text-base ${c.cls}`}>{c.label}</span>}
      </div>
      {!compact && (
        <div className={`num mx-auto my-5 grid h-28 w-28 place-items-center rounded-full border text-[56px] ${c.cls}`}>{c.label}</div>
      )}
      <p className="mt-3 font-display text-xl leading-snug tracking-normal">{ballText(b)}</p>
      <div className="num mt-3 text-text-1">{s.score}/{s.wickets}</div>
      <div className="mx-auto mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-bg-2">
        <div className="h-full" style={{ width: `${s.tension * 100}%`, background: tensionColor(s.tension) }} />
      </div>
      <div className="mt-1 text-xs text-text-2">tension</div>
    </motion.div>
  );
}
