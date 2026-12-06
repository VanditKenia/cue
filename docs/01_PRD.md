# 01 — Product Requirements (PRD)

## 1. Goal
A **working, deployed web prototype** that a Dream11 evaluator can open on a laptop or phone and, **within 60 seconds and with no instructions**, see:
1. a live-feeling match,
2. a predictive heads-up alert fire *before* a big moment,
3. a 3D catch-up of the balls they "missed".

## 2. Scope decision: replayed matches, not a live API
Live cricket APIs are paid, rate-limited and unreliable, and there may be no match on while the evaluator reviews your work. So:

- **Data source:** real historic ball-by-ball data from **Cricsheet** (free, open JSON).
- **"Live" simulation:** a replay engine plays the real match ball by ball at an adjustable speed (1×, 4×, 16×), with a scrubber.
- **Demo match:** a famous last-over thriller (recommended: **IPL 2019 Final, MI vs CSK**, won by 1 run). Confirm it's in the Cricsheet IPL download and note the file ID.
- Say this openly in the UI: *"Replaying a real match ball by ball. Plugs into a live feed in production."* Being upfront here counts as good judgement.

## 3. Users (personas)
| Persona | Context | Main need |
|---|---|---|
| **Arjun, 20, lecture fan** | Phone under the desk, 3 PM match | Look up only when it matters |
| **Priya, 26, office fan** | Back-to-back meetings | Catch up in seconds between meetings |
| **Dad, 54, dinner-table fan** | Knows cricket but not the stats jargon | Understand why this moment matters |

## 4. Features and user stories

### F1. Match Room (core screen) — MUST
- As a fan, I see the score, current batters/bowler, balls left, required rate and a **Tension Pulse**, so I understand the state in 2 seconds.
- Ball-by-ball timeline chips (•, 4, 6, W) animate in.
- **Stakes Line** under the latest ball (F4).
- Acceptance: the state updates within 300 ms of each simulated ball; no layout shift.

### F2. Cue Radar — MUST (the hero feature)
- As a fan who isn't watching, I get a **heads-up before** a high-stakes ball or over, with an ETA ("~2 min") and a reason.
- Alert types: `MILESTONE` (batter within 6 of 50/100), `HATTRICK`, `CLUTCH_OVER` (high-leverage over starting), `MATCHUP` (death specialist vs set batter), `COLLAPSE_RISK` (2+ wickets in 12 balls), `FINAL_OVER`.
- The fan sets a sensitivity: **Only the big ones / Balanced / Tell me everything**.
- The fan picks their team, so alerts favouring that team rank higher.
- Acceptance: in the demo match, the final-over alert fires **before** the 20th over's first ball; no more than ~8 alerts per innings on "Balanced".

### F3. Pocket Mode + 10-sec Catch-up — MUST
- The fan taps **"I'm busy 📚"**. The screen turns into a fake phone lock screen; the match keeps simulating, and Radar alerts appear as iOS-style notifications (with `navigator.vibrate` on Android).
- The fan taps **"I'm back"** and gets a **Catch-up Reel**: a 3D pitch replays only the key balls (wickets, boundaries, high-leverage dots), 1.5 s each, plus an AI summary of at most 2 sentences and a "Tension while you were away" mini-graph.
- Acceptance: the reel takes ≤ 12 s; it skips dull balls; the summary never contradicts the scorecard.

### F4. Stakes Line — MUST
- One sentence of at most 22 words explaining why the current moment matters.
- Knowledge toggle: **Casual** (no jargon) / **Regular** / **Nerd** (matchups, rates, leverage numbers).
- Acceptance: every number in the sentence matches the engine state (validated in code).

### F5. Landing page — MUST
- A 3D night-stadium hero with a scroll-driven camera, the problem in one line, a "Try the live demo" CTA, and a "How it works" section with the 3 features and the fan-survey stats.

### F6. Ask CUE — SHOULD
- A tiny chat drawer: "Why is everyone saying this over is huge?" Answers are grounded in the engine state (state passed as context).

### F7. Match Pulse Graph — SHOULD
- A tension/leverage curve for the whole match with alert markers. It shows the Radar's alerts landing *ahead* of the spikes (good proof for evaluators).

### F8. Could-haves (only if Day 4 is free)
- A second demo match (an India vs Pakistan T20I).
- A share card: "I looked up at the right time: CUE" image.
- Hindi option for the Stakes Line.

## 5. Non-goals (say no to these)
- No login or accounts. No real push notifications or service workers.
- No betting, fantasy picks or win predictions shown as advice.
- No live-API integration.
- No native app.

## 6. Success metrics (for the prototype)
- Time to "aha" (first Radar alert seen) **< 45 s** on default speed.
- Lighthouse performance **≥ 80** on desktop; 3D scenes hold **55+ fps** on a mid-range laptop.
- Zero factual contradictions between the AI text and the scorecard in a full replay.
- Works on a 390 px-wide phone.

## 7. Risks and mitigations
| Risk | Mitigation |
|---|---|
| The AI API fails or the key runs out during evaluation | **Pre-generated cache** of all AI text for the demo match, with a live call only when the cache misses |
| 3D is slow on the evaluator's laptop | `drei` `<PerformanceMonitor>` drops quality; a "Lite mode" toggle; a static fallback if WebGL is off |
| The API key leaks | The key lives only in a Vercel serverless function; never put it in client code |
| The idea isn't obvious | A 3-step onboarding overlay plus an auto-play demo |
