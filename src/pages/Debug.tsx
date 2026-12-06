import { useEffect, useMemo, useState } from 'react';
import type { Ball, MatchData } from '../engine/types';
import { deriveAll } from '../engine/state';
import { computeAlerts, type Sensitivity } from '../engine/cueScore';

const SENS: Sensitivity[] = ['big', 'balanced', 'everything'];

function event(b: Ball): string {
  if (b.wicket) return 'W';
  if (b.extraType === 'wd') return b.extras > 1 ? `wd+${b.extras - 1}` : 'wd';
  if (b.extraType === 'nb') return `nb${b.runsBat ? '+' + b.runsBat : ''}`;
  const r = b.runsBat + b.extras;
  return r === 0 ? '•' : b.extraType ? `${r}${b.extraType}` : String(r);
}

const bar = (v: number) => (
  <span className="inline-block h-1.5 bg-text-2 align-middle" style={{ width: `${Math.round(v * 40)}px` }} />
);

export function Debug() {
  const [data, setData] = useState<MatchData>();
  const [error, setError] = useState(false);
  const [sens, setSens] = useState<Sensitivity>('balanced');

  useEffect(() => {
    fetch('/matches/ipl2019-final.json').then((r) => r.json()).then(setData).catch(() => setError(true));
  }, []);

  const rows = useMemo(() => {
    if (!data) return [];
    const states = deriveAll(data.balls);
    const alerts = computeAlerts(data.balls, states, { sensitivity: sens });
    return data.balls.map((b, i) => ({ b, s: states[i], a: alerts.find((x) => x.atIndex === i) }));
  }, [data, sens]);

  if (error) return <main className="p-4 text-wicket">Could not load /matches/ipl2019-final.json</main>;
  if (!data) return <main className="p-4"><div className="h-6 w-64 animate-pulse rounded bg-bg-2" /></main>;

  return (
    <main className="p-3 text-xs">
      <header className="mb-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-xl">/debug</h1>
        <span className="text-text-1">{data.meta.teams.join(' v ')} · {data.meta.date} · {data.meta.outcome} · replay of a real match</span>
        <span className="flex gap-1">
          {SENS.map((k) => (
            <button key={k} onClick={() => setSens(k)}
              className={`rounded-full border border-line px-3 py-1 ${sens === k ? 'bg-bg-2 text-text-0' : 'text-text-2'}`}>{k}</button>
          ))}
        </span>
        <span className="text-text-1">alerts: {rows.filter((r) => r.a).length}</span>
      </header>
      <div className="overflow-x-auto">
        <table className="num w-full min-w-[820px] border-collapse text-right">
          <thead className="sticky top-0 bg-bg-1 text-text-2">
            <tr>
              {['inn', 'ov.b', 'bowler → batter', 'event', 'score', 'win % (bat)', 'leverage', 'tension', 'cue', 'alert'].map((h, i) => (
                <th key={h} className={`px-2 py-1 font-normal ${i === 2 || i === 9 ? 'text-left' : ''}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ b, s, a }, i) => (
              <tr key={i} className={`border-b border-line ${a ? 'bg-cue/20 text-cue' : b.wicket ? 'text-wicket' : 'text-text-1'}`}>
                <td className="px-2">{b.inning}</td>
                <td className="px-2">{b.over}.{b.isLegal ? b.ballInOver : b.ballInOver + 1}</td>
                <td className="px-2 text-left">{b.bowler} → {b.batter}</td>
                <td className="px-2">{event(b)}</td>
                <td className="px-2">{s.score}/{s.wickets}</td>
                <td className="px-2">{(s.winProbBatting * 100).toFixed(0)}%</td>
                <td className="px-2">{s.leverage.toFixed(2)} {bar(s.leverage)}</td>
                <td className="px-2">{s.tension.toFixed(2)} {bar(s.tension)}</td>
                <td className="px-2">{a ? a.cue.toFixed(2) : ''}</td>
                <td className="px-2 text-left">{a ? `${a.type} · ~${a.etaSec}s · ${a.reasonFacts.join(' · ')}` : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
