import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { alertReason, alertTitle, etaLabel } from '../ai/templates';
import { alertReq } from '../ai/payload';
import { useNarration } from '../ai/useNarration';
import { AiText } from './AiText';
import { AlertPrefs } from './AlertPrefs';
import { EASE } from '../lib/ui';
import type { Alert, Sensitivity } from '../engine/cueScore';
import { Segmented } from './Segmented';

const SENS: { value: Sensitivity; label: string }[] = [
  { value: 'big', label: 'Only big' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'everything', label: 'Everything' },
];

/** Alerts that have fired so far, newest first. */
export function useFiredAlerts(limit = 8): Alert[] {
  const alerts = useMatch((s) => s.alerts);
  // A number selector: the component re-renders only when an alert fires, not on every ball.
  // (alerts are sorted by atIndex, so the first `fired` of them are the ones that have fired.)
  const fired = useMatch((s) => { let n = 0; while (n < s.alerts.length && s.alerts[n].atIndex <= s.index) n++; return n; });
  return useMemo(() => alerts.slice(0, fired).reverse().slice(0, limit), [alerts, fired, limit]);
}

export function RadarCard({ a }: { a: Alert }) {
  const data = useMatch((s) => s.data!);
  const states = useMatch((s) => s.states);
  const req = useMemo(() => alertReq(data, states, a), [data, states, a]);
  const { text, ai } = useNarration(req, alertTitle(a));
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.6, ease: EASE }}
      className="radar-glow rounded-[20px] border border-cue/40 bg-bg-2 p-4"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="rounded-full bg-cue/15 px-2 py-0.5 tracking-wide text-cue">{a.type.replace('_', ' ')}</span>
        <span className="num text-text-1">{etaLabel(a.etaSec)}</span>
      </div>
      <AiText text={text} ai={ai} className="mt-3 font-display text-xl leading-snug tracking-normal" />
      <p className="mt-1 text-sm text-text-1"><span className="text-text-2">Why this cue: </span>{alertReason(a)}</p>
    </motion.li>
  );
}

export function RadarFeed({ hideTitle = false }: { hideTitle?: boolean }) {
  const fired = useFiredAlerts();
  const sensitivity = useMatch((s) => s.sensitivity);
  const setSensitivity = useMatch((s) => s.setSensitivity);

  return (
    <section aria-label="Cue Radar" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {!hideTitle && <h2 className="font-display text-xl tracking-normal">Cue Radar</h2>}
        <Segmented id="sens" label="Alert sensitivity" options={SENS} value={sensitivity} onChange={setSensitivity} />
      </div>
      <AlertPrefs />
      {fired.length === 0 ? (
        <div className="card text-sm text-text-2">
          <div className="mb-3 h-2 w-2/3 animate-pulse rounded-full bg-bg-2" />
          Radar is watching. Nothing worth your attention yet.
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {fired.map((a) => <RadarCard key={`${a.atIndex}-${a.type}`} a={a} />)}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
