import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { validateNarration } from '../src/ai/validate';
import { buildEntries, CACHE_PATH } from './lib/entries';

// usage: npx tsx scripts/check-cache.ts
// Merges the hand-written batches in scripts/ai-cache-src/*.json, runs validate.ts on every entry,
// drops failures, and writes public/ai-cache/ipl2019-final.json.
const SRC = 'scripts/ai-cache-src';
const merged: Record<string, string> = {};
for (const f of readdirSync(SRC).filter((x) => x.endsWith('.json')).sort()) {
  Object.assign(merged, JSON.parse(readFileSync(`${SRC}/${f}`, 'utf8')));
}

const { reqs } = buildEntries();
const byKey = new Map(reqs.map((r) => [r.key, r]));
const entries: Record<string, string> = {};
const failed: string[] = [];
let unknown = 0;

for (const [key, text] of Object.entries(merged)) {
  const r = byKey.get(key);
  if (!r) { unknown++; console.log(`UNKNOWN KEY ${key}`); continue; }
  const v = validateNarration(r.task, text, r.state, r.facts);
  if (v.ok) entries[key] = text;
  else { failed.push(key); console.log(`FAIL ${key}: ${v.reasons.join(', ')}\n     "${text}"`); }
}
const missing = reqs.filter((r) => !(r.key in entries) && !failed.includes(r.key)).map((r) => r.key);

writeFileSync(CACHE_PATH, JSON.stringify({ note: 'Written by Claude (Anthropic) offline from engine state; every entry passes src/ai/validate.ts.', entries }, null, 0));
console.log(`\npassed ${Object.keys(entries).length}, failed ${failed.length} (removed), unknown keys ${unknown}, not written yet ${missing.length} of ${reqs.length}`);
if (missing.length && process.argv[2] === '--missing') console.log(missing.join('\n'));
if (!existsSync(CACHE_PATH)) process.exit(1);
