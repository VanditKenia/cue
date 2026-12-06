// Guard rail: AI text may only contain numbers that exist in the state/facts we gave it.
import type { AiState, AiTask } from './payload';

const UNITS: Record<string, number> = {
  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const ORDINALS: Record<string, number> = {
  third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12,
  thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20,
};
const OTHER: Record<string, number> = { zero: 0, hundred: 100, twice: 2, thrice: 3, century: 100, fifty: 50 };
// "a six" / "the four" are cricket nouns, not numbers.
const NOUN_BEFORE = new Set(['a', 'an', 'the', 'another', 'his', 'her', 'their', 'that', 'this', 'first', 'second', 'huge', 'massive', 'big', 'monster', 'maximum', 'consecutive', 'one']);
const ONE_NEXT = new Set(['run', 'runs', 'ball', 'balls', 'wicket', 'wickets', 'over', 'overs', 'boundary', 'more', 'short', 'needed', 'off', 'away']);
const ONE_PREV = new Set(['by', 'just', 'needing', 'need', 'needs', 'of', 'only']);
const ALWAYS = [0, 6, 10, 20]; // balls per over, wickets in an innings, overs per innings
const BANNED = /\b(bet|bets|betting|wager|gamble|gambling|odds|fantasy|dream11|you should (pick|back|bet))\b/i;

/** Every number the text claims: digits, decimals, "148/7", percentages, and number words. */
export function extractNumbers(text: string): number[] {
  const toks = text.toLowerCase().match(/\d+(?:\.\d+)?|[a-z]+/g) ?? [];
  const out: number[] = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], prev = toks[i - 1] ?? '', next = toks[i + 1] ?? '';
    if (/^\d/.test(t)) out.push(parseFloat(t));
    else if (t in TENS) {
      if (next in UNITS && UNITS[next] < 10) { out.push(TENS[t] + UNITS[next]); i++; } else out.push(TENS[t]);
    } else if (t === 'one') { if (ONE_NEXT.has(next) || ONE_PREV.has(prev)) out.push(1); }
    else if (t === 'fours' || t === 'sixes') continue; // always the noun
    else if (t === 'four' || t === 'six') { if (!NOUN_BEFORE.has(prev)) out.push(UNITS[t]); }
    else if (t === 'century' && prev === 'half') out.push(50);
    else if (t in UNITS) out.push(UNITS[t]);
    else if (t in ORDINALS) out.push(ORDINALS[t]);
    else if (t in OTHER) out.push(OTHER[t]);
  }
  return out;
}

export function allowedNumbers(state: AiState, facts: string[]): number[] {
  const blob = `${JSON.stringify(state)} ${facts.join(' ')}`;
  return [...ALWAYS, ...(blob.match(/\d+(?:\.\d+)?/g) ?? []).map(parseFloat)];
}

// A ball whose facts say bye / leg bye / wide scored nothing off the bat: don't let the text credit a shot.
const NOT_OFF_BAT = /^Ball .*\b(byes?|leg byes?|wide)\b/i;
const SHOT = /\b(hit|hits|hitting|smash(?:ed|es)?|drove|drives?|driven|cracks?|cracked|slogs?|slogged|launch(?:es|ed)?|pull(?:s|ed)?|sweeps?|swept|clips?|clipped|flicks?|flicked|blasts?|blasted|whacks?|whacked|lofts?|lofted|smacks?|smacked|punch(?:es|ed)?|off the bat)\b/i;

export function creditsBatterOnExtras(text: string, facts: string[]): boolean {
  if (!facts.some((f) => NOT_OFF_BAT.test(f))) return false;
  const cleaned = text.replace(/\b(nothing|none|not|no runs?)\b[^.!?]{0,20}off the bat/gi, '');
  return SHOT.test(cleaned);
}

const decimals = (s: string) => s.split('.')[1]?.length ?? 0;

/** A claimed number is fine if it matches an allowed one at the precision it was written (so 12.7 ≈ 12.67). */
function isAllowed(x: number, allowed: number[], written: string): boolean {
  const tol = 0.5 * 10 ** -decimals(written) + 1e-9;
  return allowed.some((a) => Math.abs(a - x) <= tol);
}

const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const sentences = (t: string) => t.replace(/\d\.\d/g, '0').split(/[.!?]+(?:\s|$)/).filter((s) => s.trim()).length;
const emojis = (t: string) => (t.match(/\p{Extended_Pictographic}/gu) ?? []).length;

export type Verdict = { ok: boolean; reasons: string[] };

/** Numbers + banned words only. */
export function validate(text: string, state: AiState, facts: string[]): Verdict {
  const reasons: string[] = [];
  const allowed = allowedNumbers(state, facts);
  const raw = text.toLowerCase().match(/\d+(?:\.\d+)?/g) ?? [];
  const nums = extractNumbers(text);
  nums.forEach((n) => {
    // use the written form for digits so 12.7 is judged at one decimal; words are integers
    const written = raw.find((r) => parseFloat(r) === n) ?? String(n);
    if (!isAllowed(n, allowed, written)) reasons.push(`number ${n} is not in the state`);
  });
  if (BANNED.test(text)) reasons.push('betting language');
  if (creditsBatterOnExtras(text, facts)) reasons.push('credits the batter on a bye, leg bye or wide');
  return { ok: reasons.length === 0, reasons };
}

/** Full gate used by the client and the cache checker: numbers, banned words and per-task length. */
export function validateNarration(task: AiTask, text: string, state: AiState, facts: string[]): Verdict {
  const v = validate(text, state, facts);
  if (!text.trim()) v.reasons.push('empty');
  if (task === 'stakes' && words(text) > 22) v.reasons.push('over 22 words');
  if (task === 'alert' && text.length > 90) v.reasons.push('over 90 characters');
  if (task === 'catchup' && (sentences(text) > 2 || words(text) > 45)) v.reasons.push('over 2 sentences');
  if (emojis(text) > (task === 'alert' ? 1 : 0)) v.reasons.push('too many emojis');
  return { ok: v.reasons.length === 0, reasons: v.reasons };
}
