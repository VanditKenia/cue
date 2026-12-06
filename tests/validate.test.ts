import { describe, expect, it } from 'vitest';
import type { AiState } from '../src/ai/payload';
import { extractNumbers, validate, validateNarration } from '../src/ai/validate';

const state: AiState = {
  innings: 'second', battingTeam: 'CSK', bowlingTeam: 'MI', score: 141, wickets: 5, overs: '19.0',
  ballsLeft: 6, oversLeft: '1.0', target: 150, runsNeeded: 9, crr: '7.42', rrr: '9.00',
  batters: [{ name: 'SR Watson', runs: 80, balls: 59 }, { name: 'SN Thakur', runs: 0, balls: 0 }],
  bowler: { name: 'SL Malinga', overs: '0.0', wkts: 0, runs: 0 },
};
const facts = ['Over 20 of 20 is about to start', '9 needed off 6 balls'];
const ok = (t: string) => validate(t, state, facts).ok;

describe('extractNumbers', () => {
  it('finds digits, fractions, percentages and words', () => {
    expect(extractNumbers('148/7 after 19.4 overs, 78%')).toEqual([148, 7, 19.4, 78]);
    expect(extractNumbers('nineteenth over, twenty-two runs, half-century')).toEqual([19, 22, 50]);
  });
  it('ignores "one" as a pronoun and "six" as a cricket noun', () => {
    expect(extractNumbers('No one expected a six, or another four')).toEqual([]);
    expect(extractNumbers('needs one run, just six more')).toEqual([1, 6]);
  });
});

describe('validate', () => {
  it('passes text whose numbers are all in the state', () => {
    expect(ok('CSK need nine off six balls. A six changes everything.')).toBe(true);
    expect(ok('Watson is on 80 and CSK need 9 off 6.')).toBe(true);
    expect(ok('Required rate is 9.0 an over.')).toBe(true);
    expect(ok('Final over, and the target is 150.')).toBe(true);
  });
  it('rejects numbers that are not in the state', () => {
    expect(ok('CSK need 12 off 6.')).toBe(false);
    expect(ok('Watson is on seventy-nine.')).toBe(false);
    expect(ok('They need eleven from the last over.')).toBe(false);
    expect(ok('Needs 1.5 a ball.')).toBe(false);
    expect(ok('It is 148/7 already.')).toBe(false);
  });
  it('rejects betting language', () => {
    expect(ok('Place a bet on CSK, they need 9.')).toBe(false);
  });
});

describe('validateNarration limits', () => {
  it('enforces per-task length and emoji rules', () => {
    expect(validateNarration('alert', 'x'.repeat(91), state, facts).ok).toBe(false);
    expect(validateNarration('alert', 'Look up in ~1 min ⚡ CSK need 9 off 6.', state, [...facts, 'lead time ~1 min']).ok).toBe(true);
    expect(validateNarration('stakes', 'CSK need 9 off 6 ⚡', state, facts).ok).toBe(false);
    const long = Array(23).fill('big').join(' ');
    expect(validateNarration('stakes', long, state, facts).ok).toBe(false);
    expect(validateNarration('catchup', 'Wickets fell. Runs flowed. Tension rose.', state, facts).ok).toBe(false);
  });
});

describe('fact consistency', () => {
  const byeFacts = ['Ball 19.0: JJ Bumrah to RA Jadeja, 4 byes, nothing off the bat', '9 needed off 6 balls'];
  const wideFacts = ['Ball 2.3: DL Chahar to Q de Kock, wide', '9 needed off 6 balls'];
  it('rejects text that credits the batter on byes or wides', () => {
    expect(validate('Jadeja hits four off Bumrah. CSK need 9 off 6.', state, byeFacts).ok).toBe(false);
    expect(validate('A wide, smashed away by de Kock. CSK need 9 off 6.', state, wideFacts).ok).toBe(false);
  });
  it('accepts honest wording, and shot verbs on normal balls', () => {
    expect(validate('Four byes off Bumrah, nothing off the bat. CSK need 9 off 6.', state, byeFacts).ok).toBe(true);
    expect(validate('Jadeja hits four off Bumrah.', state, ['Ball 19.0: JJ Bumrah to RA Jadeja, FOUR, 4 runs']).ok).toBe(true);
  });
});
