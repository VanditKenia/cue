import { mkdirSync, writeFileSync } from 'node:fs';
import { buildEntries } from './lib/entries';

// usage: npx tsx scripts/export-states.ts   → scripts/_export/entries.json + entries.txt (for writing the cache by hand)
const { reqs } = buildEntries();
mkdirSync('scripts/_export', { recursive: true });
writeFileSync('scripts/_export/entries.json', JSON.stringify(reqs));

const line = (r: (typeof reqs)[number]) => {
  const s = r.state;
  const chase = s.runsNeeded !== undefined ? ` need ${s.runsNeeded} off ${s.ballsLeft} rrr ${s.rrr}` : ` ${s.ballsLeft} left`;
  const bat = s.batters.map((b) => `${b.name} ${b.runs}(${b.balls})`).join(', ');
  const nerd = r.level === 'nerd' ? ` | lev ${s.leverage} wp ${s.winProbPct}%` : '';
  return `${s.battingTeam} ${s.score}/${s.wickets} (${s.overs} ov)${chase} crr ${s.crr} | ${bat} | ${s.bowler.name} ${s.bowler.overs}-${s.bowler.wkts}-${s.bowler.runs}${nerd} | ${r.facts.join(' ; ')}`;
};
const out: string[] = [];
const stakes = reqs.filter((r) => r.task === 'stakes');
for (const r of stakes.filter((x) => x.level === 'regular')) {
  const i = r.key.split(':')[2];
  const nerd = stakes.find((x) => x.key === `stakes:nerd:${i}`)!;
  out.push(`S ${i} | ${line(r)} | NERD lev ${nerd.state.leverage} wp ${nerd.state.winProbPct}%`);
}
for (const r of reqs.filter((x) => x.task === 'alert')) out.push(`A ${r.key} | ${line(r)}`);
for (const r of reqs.filter((x) => x.task === 'catchup')) out.push(`C ${r.key} | ${line(r)}`);
writeFileSync('scripts/_export/entries.txt', out.join('\n'));
const n = (t: string) => reqs.filter((r) => r.task === t).length;
console.log(`stakes ${n('stakes')} (${n('stakes') / 3} balls x 3 levels), alert ${n('alert')}, catchup ${n('catchup')}, total ${reqs.length}`);
