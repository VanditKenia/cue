import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Ball, MatchData } from '../src/engine/types';

// usage: npx tsx scripts/convert-cricsheet.ts data/raw/1181768.json public/matches/ipl2019-final.json
const [inPath, outPath] = process.argv.slice(2);
if (!inPath || !outPath) throw new Error('usage: convert-cricsheet.ts <in> <out>');

/* eslint-disable @typescript-eslint/no-explicit-any -- raw third-party JSON, shape documented in Cricsheet README */
const raw: any = JSON.parse(readFileSync(inPath, 'utf8'));
const EXTRA: Record<string, Ball['extraType']> = { wides: 'wd', noballs: 'nb', legbyes: 'lb', byes: 'b' };

const balls: Ball[] = [];
raw.innings.forEach((inn: any, idx: number) => {
  for (const over of inn.overs) {
    let legal = 0;
    for (const d of over.deliveries) {
      const ex = d.extras ?? {};
      const kind = Object.keys(ex).find((k) => k in EXTRA);
      const isLegal = !('wides' in ex) && !('noballs' in ex);
      if (isLegal) legal++;
      const w = d.wickets?.[0];
      const ball: Ball = {
        inning: (idx + 1) as 1 | 2,
        over: over.over,
        ballInOver: legal,
        batter: d.batter,
        bowler: d.bowler,
        nonStriker: d.non_striker,
        runsBat: d.runs.batter,
        extras: d.runs.extras,
        isLegal,
      };
      if (kind) ball.extraType = EXTRA[kind];
      if (w) ball.wicket = { kind: w.kind, playerOut: w.player_out, ...(w.fielders?.[0]?.name && { fielder: w.fielders[0].name }) };
      balls.push(ball);
    }
  }
});

const o = raw.info.outcome;
const out: MatchData = {
  meta: {
    teams: [raw.innings[0].team, raw.innings[1].team],
    venue: `${raw.info.venue}, ${raw.info.city}`,
    date: raw.info.dates[0],
    target: raw.innings[1].target.runs,
    outcome: `${o.winner} won by ${o.by.runs ? o.by.runs + ' run' + (o.by.runs > 1 ? 's' : '') : o.by.wickets + ' wickets'}`,
  },
  balls,
};
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(out));

for (const n of [1, 2]) {
  const b = balls.filter((x) => x.inning === n);
  const runs = b.reduce((s, x) => s + x.runsBat + x.extras, 0);
  console.log(`Innings ${n} (${out.meta.teams[n - 1]}): ${runs}/${b.filter((x) => x.wicket).length} off ${b.filter((x) => x.isLegal).length} legal balls`);
}
console.log(out.meta);
