# CUE: know exactly when to look up

**Know exactly when to look up.**

**Live demo: https://cue-seven-eta.vercel.app**

CUE is a cricket companion for fans who can't watch every ball, and score apps only tell them about the big moment after it happened. CUE watches for you: it rates every upcoming over by how much it could swing the match, sends a heads-up *before* it, and replays only what mattered when you come back. The math (win probability, leverage, alert timing) is tested code; AI only writes the words, and a validator rejects any number that isn't in the match state.

The demo **replays a real match ball by ball** (IPL 2019 Final, from [Cricsheet](https://cricsheet.org), ODC-By). It is a replay, not a live feed, and the UI says so. Shot positions are **illustrative** (seeded, not real data).

<p>
  <img src="docs/screenshots/desktop-match-room.png" alt="CUE match room on desktop: score, 3D pitch with shot arcs, stakes line and Cue Radar alerts" width="760"><br>
  <img src="docs/screenshots/mobile-match-room.png" alt="CUE on a phone" width="180">
  <img src="docs/screenshots/mobile-cue-radar.png" alt="Cue Radar alerts in the phone bottom sheet" width="180">
  <img src="docs/screenshots/mobile-pocket-mode.png" alt="Pocket Mode lock screen with a Look up alert" width="180">
</p>

## Try it in 60 seconds

| Do this | Notice this |
|---|---|
| Open the demo and wait about 5 seconds. | The replay starts in the chase, at 15 overs. The score rolls, ball chips pop in, and the 3D pitch fades in with an arc per ball. |
| Press **16×**. | The match races on. Lime ticks on the scrubber are Cue Radar alerts, and they land *before* the big overs. |
| Switch the radar to **Everything**, then **Only big**. | The number of alerts changes. Each card says "~1 min in a live match" and **why this cue** fired. |
| Switch **Casual** to **Nerd**. | The stakes line changes level. Win probability and leverage appear only in Nerd. Text written by AI carries a **✦ AI** tag. |
| Press **I'm busy** (or `B`) and wait about 10 seconds. | A phone lock screen. Alerts arrive as notifications, ahead of the big moments. |
| Press **I'm back**. | A short 3D catch-up reel of only the key balls, then a summary and a tension line. |
| Drag the scrubber to the final over. | The final-over alert fires before over 20 starts. |

Keyboard (desktop): `B` busy / back, `Space` play / pause, `?` shortcuts sheet.

## Features

- **Match Room:** score ticker with rolling digits, batters and bowler, required rate, ball chips, a Tension Pulse that gets louder as the match gets tenser.
- **Cue Radar:** alerts *before* big moments (milestone, hat-trick, clutch over, collapse risk, final over) with a heads-up time shown as "in a live match". Three sensitivities. Each alert says **why this cue** fired.
- **Pocket Mode and catch-up:** "I'm busy" turns the screen into a phone lock screen where alerts arrive as notifications. "I'm back" plays a short 3D reel of only the key balls, then a summary and a tension line for the time you were away.
- **Stakes Line:** one line on why this moment matters, at Casual, Regular or Nerd level (win probability only in Nerd).
- **3D pitch:** React Three Fiber field with a trajectory arc per ball (four, six, dot, wicket burst), floodlight bloom, idle camera sway, 2D fallback without WebGL.
- **AI text, safely:** cache first (377 texts written offline with Claude Code), then live Google Gemini through a serverless route, then templates. Every text passes the validator. Works with no key.
- **Background-tab alerts:** the tab title flashes when an alert fires in a hidden tab; an optional browser notification if you opt in.
- **Saved settings:** sensitivity, knowledge level, haptics, notifications and busy state are remembered (localStorage).
- **Accessibility:** alerts announced to screen readers (polite; assertive for the final over), labelled buttons, keyboard shortcuts, reduced-motion support, 40 px minimum tap targets.
- **Keyboard shortcuts (desktop):** `B` busy/back, `Space` play/pause, `?` shortcuts sheet.
- **Share:** Web Share API with copy-link fallback; link previews use the Open Graph image.
- **Installable (PWA manifest):** add to home screen on phones. There is deliberately no service worker and no offline caching.
- **First-visit hint:** a 3-step tour and a gentle nudge on "I'm busy". Skip it with `?nohint=1`.

## Run it

Requires Node 20+.

```bash
npm install
npm run dev          # http://localhost:5173  (no /api route locally: cache and templates are used)
npm run typecheck
npm test             # Vitest: engine, validator, API route, client fallback, cache, settings
npm run build
npm run test:e2e      # Playwright smoke test of the production build at 390 px and 1280 px (needs Google Chrome)
```

Useful scripts:

```bash
npx tsx scripts/qa-replay.ts          # replays the match through the validator (4,598 texts, 0 contradictions)
npx tsx scripts/check-cache.ts        # re-validates the hand-written AI cache
npx tsx scripts/build-wp-table.ts     # rebuilds the win-probability table (needs data/raw/, not committed)
npx tsx scripts/convert-cricsheet.ts data/raw/1181768.json public/matches/ipl2019-final.json
```

To run the real `/api/narrate` function locally: `vercel env pull .env.local && vercel dev`.

## Deploy (Vercel)

Short version: import the repo in Vercel (Vite is detected), add the environment variables below for **Production and Preview**, deploy. Step-by-step with checks for the live call: **[docs/07_DEPLOY.md](docs/07_DEPLOY.md)**. After deploying, `GET /api/health` returns `{"status":"ok","liveAI":true|false,"model":"…"}` (whether a key is set, never the key).

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Only for live AI text | Server-side only (`api/narrate.ts`). Never use a `VITE_` prefix. Without it the app uses cached text and templates. |
| `SITE_URL` | Recommended | Absolute URL used in the `og:image` tag so link previews work, e.g. `https://your-app.vercel.app`. |
| `GEMINI_MODEL` | No | Overrides the default model, `gemini-3.5-flash-lite`. |
| `NARRATE_TIMEOUT_MS` | No | Server timeout for the Gemini call (default 8000). |

`.env*` files are git-ignored. `data/raw/` (the full Cricsheet dump) is git-ignored too.

## How it is built

```
src/engine/    pure TypeScript: state, win probability (empirical IPL table), leverage, cue score, catch-up, replay clock
src/ai/        payload builders, validator, cache-first client, templates
src/three/     the 3D pitch, arcs, camera rig, hero ball (lazy-loaded)
src/components, src/pages, src/store (Zustand), src/lib
api/narrate.ts serverless route (validation, 8 s timeout, per-IP rate limit, clean JSON errors)
scripts/       data conversion, win-probability table, AI cache export/check, QA replay
docs/          idea, PRD, design system, architecture, roadmap, submission note, deploy guide
```

Stack: Vite, React 18, TypeScript (strict), Tailwind, Framer Motion, GSAP, Zustand, three / React Three Fiber / drei / postprocessing, Vitest, Google Gemini (`@google/genai`).

## Performance notes

- The 3D scene (three.js, about 214 KB gzipped) and the hero ball load only after the page has loaded and gone idle; until then a skeleton holds the space. The replay clock also starts at idle.
- 3D runs at a capped 30 fps (24 for the hero), pauses when the tab is hidden, the canvas is off screen or an overlay covers it, and uses DPR up to 1.5. A static poster stands in until the first frame; bloom switches on shortly after it.
- Entrance animations, the tension pulse and the background glow are CSS (no per-frame JavaScript). Framer Motion `layout` is used only where it is needed, so replay ticks don't re-measure the page.
- Fonts are declared in `src/styles/tokens.css` and preloaded from `index.html` (no render-blocking font stylesheet requests). Fontshare's CSS API returns the wrong family when two families are requested together, which is why the files are declared directly.
- Panels not needed for the first screen (lock screen, catch-up reel, tour, shortcuts sheet, debug page) are separate chunks.

## Data and credits

Ball-by-ball data: **[Cricsheet](https://cricsheet.org)** (IPL 2019 Final, match 1181768, plus about 1,200 other IPL matches for the win-probability table).

> Contains information from Cricsheet (https://cricsheet.org), which is made available under the [ODC Attribution License](https://opendatacommons.org/licenses/by/1-0/).

Details of what is derived from the data, and the licence copies that travel with it, are in [`docs/DATA.md`](docs/DATA.md). Cricsheet, the IPL and the teams do not endorse this project; there are no team or league logos.

## Licence

The source code is released under the [MIT licence](LICENSE). The match data is a separate work under ODC-By (see above). Fonts are loaded from Fontshare and Google Fonts and keep their own licences.

## Limitations

- **One historic match, replayed.** It is not connected to a live feed, and alert timing ("~1 min") is what it would be in a live match.
- **Alerts are heuristic.** The cue score is a weighted mix of leverage, milestones and match phase. Its thresholds were tuned by hand on this match and have not been validated on others. The `MATCHUP` alert type is not built.
- **Win probability is not calibrated.** It comes from a table built on about 1,200 IPL matches, with no out-of-sample check.
- **AI text can still be wrong.** The validator checks numbers, length, betting language and byes/wides wording. It cannot check that a name, a claim or the meaning is right. The cached texts were written offline and all pass the validator; live Gemini text is only validated.
- **Settings live only in your browser** (localStorage): sensitivity, level, haptics, notifications and the busy state are not synced between devices.
- **Android gets a title flash, not notifications.** Browser notifications work on desktop only; there is no service worker, so nothing arrives when the tab is closed.
- **Shot positions are illustrative.** The data has no shot coordinates.
- The per-IP rate limit in `/api/narrate` is in memory per serverless instance (best effort).
