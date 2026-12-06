# 03 — Architecture

## 1. Stack
| Layer | Choice | Why |
|---|---|---|
| Framework | **Vite + React 18 + TypeScript** | Fast, simple, deploys anywhere |
| Styling | **Tailwind CSS** + CSS variables from the design system | Speed plus consistency |
| Motion | **Framer Motion** (UI), **GSAP** (camera timelines), **Lenis** (smooth scroll) | |
| 3D | **three**, **@react-three/fiber**, **@react-three/drei**, **@react-three/postprocessing** | Declarative 3D in React |
| State | **Zustand** | A tiny, simple store for the replay engine |
| Charts | Custom SVG (tension graph) | Lighter and more on-brand than a chart library |
| AI | **Claude API** (Anthropic), called from a **Vercel serverless function** | Keeps the key off the client |
| Hosting | **Vercel** (free tier) | One-click deploys and a shareable link |
| Build assistant | **Claude Code** | Builds the whole project |

## 2. Folder structure
```
cue/
├─ CLAUDE.md
├─ docs/                      # this kit
├─ api/
│  └─ narrate.ts              # Vercel function → Claude API
├─ scripts/
│  ├─ convert-cricsheet.ts    # raw Cricsheet JSON → our Ball[] format
│  └─ precompute-ai.ts        # pre-generates the AI text cache for demo matches
├─ public/
│  └─ matches/ipl2019-final.json
│  └─ ai-cache/ipl2019-final.json
├─ src/
│  ├─ engine/                 # PURE TS, no React. Unit-tested
│  │  ├─ types.ts
│  │  ├─ replay.ts            # clock, speed, seek
│  │  ├─ state.ts             # derives MatchState from balls[0..i]
│  │  ├─ winprob.ts
│  │  ├─ leverage.ts
│  │  ├─ cueScore.ts          # Radar logic
│  │  └─ catchup.ts           # picks key balls for the reel
│  ├─ ai/
│  │  ├─ client.ts            # cache-first, then /api/narrate
│  │  ├─ prompts.ts
│  │  └─ validate.ts          # checks numbers in AI text against state
│  ├─ store/useMatch.ts
│  ├─ three/                  # Stadium, Pitch, Trajectory, Crowd, PulseRing
│  ├─ components/             # UI kit
│  ├─ pages/Landing.tsx, MatchRoom.tsx
│  └─ styles/tokens.css
└─ tests/engine.test.ts       # Vitest
```

## 3. Data model
```ts
type Ball = {
  inning: 1 | 2; over: number; ballInOver: number;   // over is 0-indexed
  batter: string; bowler: string; nonStriker: string;
  runsBat: number; extras: number; extraType?: 'wd'|'nb'|'lb'|'b';
  wicket?: { kind: string; playerOut: string; fielder?: string };
  isLegal: boolean;
};

type MatchState = {
  inning: 1|2; score: number; wickets: number; legalBalls: number;
  target?: number; ballsLeft: number; runsNeeded?: number;
  crr: number; rrr?: number;
  batters: { name: string; runs: number; balls: number }[];
  bowler: { name: string; overs: string; wkts: number; runs: number };
  last12: Ball[];
  winProbBatting: number;     // 0..1
  leverage: number;           // 0..1 normalised
  tension: number;            // 0..1 smoothed, drives UI
};
```
`convert-cricsheet.ts` flattens Cricsheet's `innings[].overs[].deliveries[]` into `Ball[]`. Cricsheet's own README describes the JSON format; have Claude Code read a sample file before writing the converter.

## 4. The core rule: **Math decides, AI narrates**
- All numbers, alerts and timing come from deterministic, unit-tested code in `src/engine/`.
- The LLM only writes **words** about a state object we hand it.
- `validate.ts` pulls out every number in the AI's reply and checks that it appears in the state. If not, we fall back to a template sentence. This is how we guarantee "no hallucinated scores", and it's a great point to make in the interview.

## 5. Win probability (simple, explainable model)
**2nd innings (chase):**
```
resources(w) = [1.00,0.97,0.93,0.87,0.79,0.69,0.57,0.43,0.29,0.15][wicketsFallen]
expectedRuns = (ballsLeft / 6) * 8.6 * resources(w)     // 8.6 ≈ modern T20 RPO; tune
sigma        = 4 + 1.15 * sqrt(ballsLeft)
WP_chasing   = Φ((expectedRuns - runsNeeded + 0.5) / sigma)
```
**1st innings:** project the final total = score + expectedRuns (same formula), then WP_batting = Φ((projected − par) / 22) with par = 175 (tune per venue/era; 2019 ≈ 165).

Φ = the standard normal CDF (use an erf approximation). It's a simplified model inspired by the resource idea behind DLS, not DLS itself. Say that honestly. Calibrate by checking the curve looks sensible across the demo match.

## 6. Leverage (borrowed from baseball's Leverage Index)
For the *next* ball, simulate the main outcomes:
```
outcomes = { dot:0.35, single:0.35, two:0.08, four:0.12, six:0.05, wicket:0.05 }
swing    = Σ p(o) * |WP(after o) − WP(now)|
leverage = clamp(swing / 0.06, 0, 1)     // 0.06 ≈ a "big" swing; tune
tension  = EMA(leverage, α = 0.3)         // smoothed for UI
```

## 7. Cue Score (Radar): when to tap the fan on the shoulder
Evaluate at **every over break** (and after each ball, for in-over triggers):
```
cue = 0.45 * nextOverLeverage          // avg leverage expected next over
    + 0.20 * milestone                 // batter needs ≤6 for 50/100 → 1; ≤12 → 0.5
    + 0.15 * phase                     // over 6 end, overs 17-20, final over → 1
    + 0.10 * special                   // hat-trick ball=1, bowler on 4 wkts=0.7
    + 0.10 * teamBias                  // user's team batting/bowling in a key spot
threshold: Only big = 0.75, Balanced = 0.6, Everything = 0.45
cooldown: no 2 alerts within 2 overs unless cue ≥ 0.85 or it's a hat-trick
ETA: (balls until trigger) × avgSecondsPerBall (≈ 40 s live; scaled in replay)
```
Each alert = `{ type, cue, eta, reasonFacts: string[] }`. The AI turns `reasonFacts` into a short notification.

## 8. Catch-up selection
From the balls missed while in Pocket Mode, keep: all wickets, all 6s, 4s where leverage > 0.3, and dots where leverage > 0.6. Cap at 6 (sorted by leverage, shown in time order). If none qualify, show the single highest-leverage ball plus "Quiet spell. Nothing you'd regret missing."

## 9. AI layer
**Model:** a fast Claude model for live text (e.g. `claude-haiku-4-5` or the current Haiku), and optionally a stronger Sonnet model for `precompute-ai.ts`. Check the current model names on docs.claude.com before coding.

**Endpoint:** `POST /api/narrate` with body `{ task: 'stakes'|'alert'|'catchup'|'ask', level, state, facts }`.

**Prompt (system), shared:**
```
You are CUE, a cricket match companion for fans who cannot watch every ball.
Write ONLY from the JSON state provided. Never invent numbers, names or events.
Every number you write must appear in the state. Be vivid but brief.
Indian English, cricket-native tone. No emojis unless the task allows one.
```
**Task prompts:**
- `stakes`: "In ≤22 words, say why this ball/moment matters. Level={casual|regular|nerd}. Casual: no jargon. Nerd: may use RRR, leverage, matchup."
- `alert`: "Write a push notification ≤ 90 chars from these facts. Start with the action ('Look up in ~2 min'). One emoji allowed."
- `catchup`: "≤2 sentences: what changed while the fan was away. Lead with the biggest swing."
- `ask`: "Answer the fan's question in ≤60 words using only the state."

**Cache:** `precompute-ai.ts` runs the whole demo match through the AI once and saves `{ballIndex+level+task → text}` to `public/ai-cache/…`. The client reads the cache first and calls the API only on a miss (e.g. "Ask CUE"). So the demo **works even with zero API credit**.

## 10. Environment
```
ANTHROPIC_API_KEY=...   # Vercel env var only. Never commit
```
Add `.env*` to `.gitignore` on Day 1.

## 11. Testing
Vitest unit tests for the `engine/` functions: state derivation matches the real scorecard at the end of each innings; WP is in [0, 1] and monotonic in runsNeeded; the final-over alert fires before ball 19.1 of innings 2 in the demo match; catch-up never returns more than 6 balls.
