# 05 — Claude Code Prompts (copy and paste in order)

Tips:
- Run one prompt at a time. Read the plan Claude proposes before saying "go".
- After each prompt: `npm run dev`, look at it yourself, then commit.
- If it drifts, say: *"Re-read CLAUDE.md and docs/0X. You broke rule N. Fix it."*
- Use `/clear` between phases to keep the context sharp; CLAUDE.md reloads automatically.

---

### Prompt 0: Orientation
```
Read CLAUDE.md and everything in docs/. Then summarise in 10 bullets: the product, the
3 core features, the "math decides, AI narrates" rule, and the build order. List any
contradictions or open questions you see in the docs. Don't write code yet.
```

### Prompt 1: Scaffold
```
Scaffold the project as described in docs/03_ARCHITECTURE.md §1–2: Vite + React + TS (strict),
Tailwind wired to CSS variables in src/styles/tokens.css (copy the tokens from
docs/02_DESIGN_SYSTEM.md §2), fonts (Clash Display + General Sans from Fontshare, JetBrains Mono),
Framer Motion, Zustand, Vitest, React Router with routes "/", "/match", "/debug".
Create the folder structure with placeholder files. Add npm scripts: dev, test, typecheck, build.
Add a .gitignore that includes .env*. Run typecheck and build, then commit.
```

### Prompt 2: Cricsheet converter
```
I've put a raw Cricsheet match JSON at data/raw/<file>.json. First read it and explain its
structure to me. Then write scripts/convert-cricsheet.ts that converts it to Ball[]
(types in docs/03_ARCHITECTURE.md §3) and writes public/matches/ipl2019-final.json with
{ meta: {teams, venue, date, target}, balls: Ball[] }. Handle wides/no-balls (not legal),
leg-byes/byes, and all wicket kinds. Print the final score of each innings so I can check
it against the real scorecard.
```

### Prompt 3: State and replay
```
Implement src/engine/state.ts (deriveState(balls, index) → MatchState) and
src/engine/replay.ts (play/pause, speed 1×/4×/16×, seek, onBall callback; seconds per ball
configurable). Pure TS. Write Vitest tests: the end-of-innings totals and wickets match
the meta in the match file; batter runs/balls are correct; ballsLeft and runsNeeded are
correct in innings 2. Run tests and fix until green.
```

### Prompt 4: Win probability, leverage, Cue Score, catch-up
```
Implement winprob.ts, leverage.ts, cueScore.ts and catchup.ts exactly as specified in
docs/03_ARCHITECTURE.md §5–8, with constants exported at the top so I can tune them.
Tests: WP is in [0,1]; WP goes down as runsNeeded goes up; a FINAL_OVER/CLUTCH alert fires
before the first ball of over 20 in innings 2 of the demo match; "Balanced" gives ≤8
alerts per innings; catchup returns ≤6 balls in time order.
Then build /debug: a dense table of every ball (over.ball, event, score, WP, leverage,
tension, cue, alert type). Highlight alerts in lime.
```

### Prompt 5: UI kit
```
Build the UI components listed in docs/02_DESIGN_SYSTEM.md §7 that the Match Room needs:
ScoreTicker (rolling tabular digits), BallChip (spring enter; colours per outcome),
StakesLine (word-by-word reveal), RadarCard, RadarFeed, KnowledgeToggle (Casual/Regular/Nerd),
SpeedControl, Scrubber, BottomSheet. Follow the motion specs in §5 and support
prefers-reduced-motion. Make a /kit route showing all components in every state.
```

### Prompt 6: Match Room
```
Build /match: a desktop bento [3D pitch placeholder + pulse | scoreboard + stakes line |
radar feed] and a stacked mobile layout with radar in a BottomSheet (390px). Wire it to a
Zustand store (src/store/useMatch.ts) that runs the replay engine. Add team-picker and
radar-sensitivity settings. Add a small honest label: "Replaying a real match ball by ball."
The background glow intensity must scale with state.tension.
```

### Prompt 7: AI layer
```
Implement the AI layer per docs/03_ARCHITECTURE.md §9: api/narrate.ts as a Vercel serverless
function using the official Anthropic SDK (check current docs for model names and the
messages API; use a fast Haiku model), src/ai/prompts.ts, src/ai/client.ts (cache →
API → template fallback, with a 4s timeout), and src/ai/validate.ts (pull out the numbers
in the text; reject if any isn't in the state). Wire the StakesLine and RadarCard text to it.
Add tests for validate.ts. Never expose the key client-side.
```

### Prompt 8: Precompute cache
```
Write scripts/precompute-ai.ts: for the demo match, generate stakes lines (3 levels) for
every ball, alert text for every alert, and catch-up summaries for every 1–4-over window
that ends at an over break. Run with concurrency 4 and retries. Validate each output with
validate.ts and store only passing outputs in public/ai-cache/ipl2019-final.json.
Print the count of passed / failed / fallback.
```

### Prompt 9: 3D Pitch (Scene B)
```
Build Scene B from docs/02_DESIGN_SYSTEM.md §6 with React Three Fiber + drei: a stylised
field, pitch strip, stumps, soft floodlight lighting, and trajectory arcs per ball
(tube along a CatmullRom curve, animated draw-on, colour by outcome, higher arc for 6s,
red particle burst on wicket). Shot zones are seeded random from (runs, ball index) and
labelled "Illustrative shot map". Slow idle camera orbit. Lazy load, DPR [1,1.75],
PerformanceMonitor, dispose on unmount, plus a non-WebGL fallback.
```

### Prompt 10: Pocket Mode and Catch-up Reel
```
Build Pocket Mode: an "I'm busy 📚" button morphs (layoutId) into a full-screen fake phone
lock screen (time, date, blurred wallpaper). The replay keeps running at 4×; Radar alerts
appear as iOS-style notification toasts with vibrate([30,40,30]) when supported.
"I'm back" opens the Catch-up Reel: catchup.ts picks the balls; Scene B camera cuts between
them with a GSAP timeline (1.5s each); story-style segment progress; caption per ball;
tap to skip; the AI catch-up summary at the end plus a mini tension graph of the away
period. Total ≤ 12s.
```

### Prompt 11: Tension Pulse and Graph
```
Build PulseRing (a shader plane: glow ring breathing at BPM = 50 + 90*tension, colour along
the tension gradient) and TensionGraph (SVG curve for the whole match, alert markers as lime
pins, current-ball cursor, hover tooltip). The graph should show alerts landing before
the spikes.
```

### Prompt 12: Landing page (Scene A)
```
Build the landing page "/": Scene A Night Stadium (docs/02 §6): low-poly stadium, 4 floodlight
cones, instanced twinkling crowd, looping ball arc, Bloom; a scroll-driven camera (sky →
pitch level) with Lenis. Sections: hero ("Know exactly when to look up."), problem (with
real survey stats I'll give you: <PASTE STATS>), 3 features with small animated previews,
"How the AI works" (Math decides, AI narrates), CTA "Try the live demo" → /match?demo=1.
Hold 55+ fps on a mid-range laptop; reduced-motion fallback.
```

### Prompt 13: Onboarding and demo mode
```
Add onboarding for first-time visitors on /match: 3 short steps with spotlight cutouts
(Score & Pulse → Radar → "I'm busy"). With ?demo=1, auto-seek to innings 2 over 15.0 at 4×
speed, and after 5s show a hint pulse on the "I'm busy" button. Remember "seen onboarding"
in localStorage (wrapped in try/catch).
```

---

## Slash commands (in `.claude/commands/`)
- `/phase N`: re-reads the docs and runs the roadmap tasks for day N with a plan first
- `/polish`: a design-quality pass against the docs/02 checklist
- `/qa`: the full QA checklist from docs/06
