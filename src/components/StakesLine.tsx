import { useMemo } from 'react';
import { useMatch } from '../store/useMatch';
import { stakesText, type Level } from '../ai/templates';
import { stakesReq } from '../ai/payload';
import { useNarration } from '../ai/useNarration';
import { AiText } from './AiText';
import { Segmented } from './Segmented';

const LEVELS: { value: Level; label: string }[] = [
  { value: 'casual', label: 'Casual' },
  { value: 'regular', label: 'Regular' },
  { value: 'nerd', label: 'Nerd' },
];

export function KnowledgeToggle() {
  const level = useMatch((s) => s.level);
  const setLevel = useMatch((s) => s.setLevel);
  return <Segmented id="level" label="Knowledge level" options={LEVELS} value={level} onChange={setLevel} />;
}

export function StakesLine() {
  const data = useMatch((s) => s.data);
  const states = useMatch((s) => s.states);
  const index = useMatch((s) => s.index);
  const level = useMatch((s) => s.level);
  const final = index === data!.balls.length - 1;
  const template = stakesText(states[Math.max(index, 0)], level, data!.meta, data!.balls[index], final);
  // The final ball is a result, not a moment to narrate: keep the template.
  const req = useMemo(() => (index >= 0 && !final ? stakesReq(data!, states, index, level) : null), [data, states, index, level, final]);
  const { text, ai } = useNarration(req, template);
  return (
    <section className="rise-in card" aria-label="Why this moment matters">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm text-text-1">Why it matters</h2>
        <KnowledgeToggle />
      </div>
      <div className="min-h-[3.5rem]">
        <AiText text={text} ai={ai} className="font-display text-xl leading-snug tracking-normal" />
      </div>
    </section>
  );
}
