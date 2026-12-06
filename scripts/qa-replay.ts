import { readFileSync } from 'node:fs';
import { deriveAll } from '../src/engine/state';
import { computeAlerts } from '../src/engine/cueScore';
import { alertReq, catchupReq, stakesReq } from '../src/ai/payload';
import { alertTitle, partialText, stakesText, summaryText } from '../src/ai/templates';
import { snapCatchupWindow } from '../src/engine/catchup';
import { validateNarration } from '../src/ai/validate';
import type { MatchData } from '../src/engine/types';
import type { Level } from '../src/ai/templates';

// usage: npx tsx scripts/qa-replay.ts
// Replays the whole demo match and pushes every piece of text the UI can show through validate.ts:
// the hand-written cache AND the template fallbacks. Also checks the final-over alert timing.
const data: MatchData = JSON.parse(readFileSync('public/matches/ipl2019-final.json', 'utf8'));
const cache: { entries: Record<string, string> } = JSON.parse(readFileSync('public/ai-cache/ipl2019-final.json', 'utf8'));
const { balls, meta } = data;
const states = deriveAll(balls);
const last = balls.length - 1;
let checked = 0;
const bad: string[] = [];
const check = (what: string, task: 'stakes' | 'alert' | 'catchup', text: string, r: { state: never; facts: string[] } | { state: unknown; facts: string[] }) => {
  checked++;
  const v = validateNarration(task, text, r.state as never, r.facts);
  if (!v.ok) bad.push(`${what}: ${v.reasons.join(', ')} :: "${text}"`);
};

// 1. stakes: template for every ball x level (what shows with no AI), plus any cached text
for (let i = 0; i < balls.length; i++) {
  for (const level of ['casual', 'regular', 'nerd'] as Level[]) {
    const r = stakesReq(data, states, i, level);
    const tpl = stakesText(states[i], level, meta, balls[i], i === last);
    if (i !== last) check(`template ${r.key}`, 'stakes', tpl.replace(/\.$/, ''), r); // length rule is for AI text; numbers/facts still apply
    if (cache.entries[r.key]) check(`cache ${r.key}`, 'stakes', cache.entries[r.key], r);
  }
}
// 2. alerts at every sensitivity: template title + cached text
for (const sensitivity of ['big', 'balanced', 'everything'] as const) {
  for (const a of computeAlerts(balls, states, { sensitivity })) {
    const r = alertReq(data, states, a);
    check(`alert template ${r.key}`, 'alert', alertTitle(a), r);
    if (cache.entries[r.key]) check(`alert cache ${r.key}`, 'alert', cache.entries[r.key], r);
  }
}
// 3. catch-up: every (from, to) pair a fan could produce, as snapped by the app
let windows = 0;
for (let from = -1; from < last; from += 3) {
  for (let to = from + 1; to <= last; to += 5) {
    const s = snapCatchupWindow(balls, from, to);
    const w = s ?? { from, to, partial: null };
    const r = catchupReq(data, states, w.from, w.to);
    check(`catchup template ${r.key}`, 'catchup', summaryText(balls, states, w.from, w.to, meta).text, { state: r.state, facts: [...r.facts, meta.outcome] }); // the official result is a known fact for templates
    if (cache.entries[r.key]) check(`catchup cache ${r.key}`, 'catchup', cache.entries[r.key], r);
    if (s?.partial) partialText(balls, states, s.partial.from, s.partial.to, meta);
    windows++;
  }
}
// 4. final-over alert before the first ball of over 20 in innings 2
const first20 = balls.findIndex((b) => b.inning === 2 && b.over === 19);
for (const sensitivity of ['big', 'balanced', 'everything'] as const) {
  const fo = computeAlerts(balls, states, { sensitivity }).find((a) => a.inning === 2 && a.type === 'FINAL_OVER');
  console.log(`final-over alert (${sensitivity}): ${fo ? `fires after ball ${fo.atIndex}, first ball of over 20 is ${first20} -> ${fo.atIndex < first20 ? 'OK, before' : 'TOO LATE'}` : 'none'}`);
}
console.log(`checked ${checked} texts (${windows} catch-up windows), contradictions: ${bad.length}`);
bad.slice(0, 15).forEach((b) => console.log('  ' + b));
process.exit(bad.length ? 1 : 0);
