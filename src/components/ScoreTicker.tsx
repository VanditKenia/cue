import { motion } from 'framer-motion';
import { useMatch } from '../store/useMatch';
import { oversText, teamShort } from '../ai/templates';
import { rise } from '../lib/ui';
import { RollingNumber } from './RollingNumber';

const Stat = ({ k, v }: { k: string; v: string | number }) => (
  <div>
    <div className="text-xs text-text-2">{k}</div>
    <div className="num text-xl">{v}</div>
  </div>
);

export function ScoreTicker() {
  const meta = useMatch((s) => s.data!.meta);
  const st = useMatch((s) => s.states[Math.max(s.index, 0)]);
  const bat = teamShort(meta.teams[st.inning - 1]);
  const chase = st.runsNeeded !== undefined;

  return (
    <motion.section {...rise} className="card" aria-label="Scoreboard">
      <div className="flex items-baseline justify-between text-sm text-text-1">
        <span>{bat} · {chase ? `chasing ${st.target}` : '1st innings'}</span>
        <span className="num">{oversText(st.legalBalls)} ov</span>
      </div>
      <div className="mt-2 flex items-baseline gap-1 text-[56px] font-medium leading-none md:text-[72px]">
        <RollingNumber value={st.score} />
        <span className="text-text-2">/</span>
        <RollingNumber value={st.wickets} />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <Stat k="Balls left" v={st.ballsLeft} />
        <Stat k={chase ? 'Need' : 'Run rate'} v={chase ? st.runsNeeded! : st.crr.toFixed(2)} />
        <Stat k={chase ? 'Req. rate' : 'Wickets'} v={chase ? (st.rrr ?? 0).toFixed(2) : st.wickets} />
      </div>
      <div className="mt-5 space-y-1 border-t border-line pt-4 text-sm">
        {st.batters.map((b) => (
          <div key={b.name} className="flex justify-between">
            <span className="text-text-0">{b.name}</span>
            <span className="num text-text-1">{b.runs} ({b.balls})</span>
          </div>
        ))}
        <div className="flex justify-between text-text-1">
          <span>{st.bowler.name}</span>
          <span className="num">{st.bowler.overs}-{st.bowler.wkts}-{st.bowler.runs}</span>
        </div>
      </div>
    </motion.section>
  );
}
