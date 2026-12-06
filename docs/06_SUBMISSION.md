# 06 — Submission Pack

## 1. The 200-word note (≤ 200 words; fill the [SURVEY: …] placeholder with real numbers)

> **CUE: know exactly when to look up.**
>
> **The problem:** Most fans can't watch a 3.5-hour match, so they refresh scores in lectures and meetings. Apps report the big moment after it happens, and "142/4 (16.2)" never says whether this is the over that decides the game. [SURVEY: X of Y fans I asked missed a moment they cared about.]
>
> **The solution:** CUE predicts *attention*, not results. Cue Radar scores each upcoming over for leverage (from baseball's Leverage Index), milestones and match phase, then alerts you first: "Look up in ~1 min, final over, 9 needed." In Pocket Mode, "I'm back" replays only the key balls on a 3D pitch, with a short summary. A Stakes Line explains why each ball matters, at three knowledge levels.
>
> **AI:** Math decides, AI narrates. Live text comes from Google Gemini (`gemini-3.5-flash-lite`) through a serverless route, key server-side. 377 cached texts were written offline with Claude Code. A validator rejects any number not in the match state; templates are the fallback. 34 tests pass, and a replay check of 4,598 texts found 0 contradictions. Built with Claude Code, React Three Fiber and Vercel; the demo replays a real IPL final.

(Currently about 195 words including the placeholder sentence, so it is tight: re-count after you fill it in, see §6.)

## 2. Demo script (60–90 s video, or for the interview)
1. **0–10 s** Header and Match Room: "Most fans can't watch every ball. CUE tells you when to look up."
2. **10–25 s** Point at the Pulse, the 3D pitch and the Stakes Line, and toggle Casual → Nerd.
3. **25–45 s** Tap "I'm busy" → lock screen → an alert arrives: "Look up in ~1 min…" (the replay runs faster than real time, so the label says "in a live match").
4. **45–65 s** Tap "I'm back" → the 3D catch-up reel → the summary.
5. **65–80 s** Show the Radar ticks on the scrubber: "the alerts land *before* the spikes. That's the whole idea."
6. **80–90 s** "Math decides, AI narrates, so it never makes up a score."

## 3. Final QA checklist
- [ ] The deployed link opens in an incognito window, on mobile data, on a phone
- [ ] The demo works with the API key **removed** (cache plus fallback)
- [ ] No console errors; no API key visible in the Network tab or in the JS bundle (search the bundle for "sk-ant" and "AIza")
- [ ] `npx tsx scripts/qa-replay.ts`: 0 contradictions (last run: 4,598 texts, 0 contradictions)
- [ ] The final-over alert appears before the final over starts (checked by `qa-replay.ts` at all three sensitivities)
- [ ] Lighthouse desktop ≥ 80; 3D ≥ 55 fps; reduced-motion works
- [ ] 360 px and 390 px layouts are clean; the bottom sheet works with touch
- [ ] Favicon, page title, OG image (a link preview for WhatsApp)
- [ ] The note is ≤ 200 words, names the AI tools correctly, and has real survey numbers
- [ ] Form submitted, screenshot saved, link not changed after submitting

## 4. Interview prep: likely questions
| Question | Your angle |
|---|---|
| Why this problem? | Personal: following matches in lectures. Plus [SURVEY: your headline survey finding]. |
| How is it different from Cricbuzz notifications? | Their notifications report events as they happen; CUE alerts before. [VERIFY: check the current apps again before you say "they only notify after"; the idea doc asks you to do this honestly.] |
| How does the AI avoid hallucinating? | Deterministic engine, a validator that rejects any number not in the state, a check that text doesn't credit the batter on byes/wides, and template fallbacks. |
| What model do you use, and who wrote what? | Live: Gemini `gemini-3.5-flash-lite` via a serverless route (free tier). The 377 cached texts were written offline with Claude Code and pass the same validator. |
| How accurate is your win probability? | Empirical: a table built from about 1,200 IPL matches (chase, first innings, and an exact end-game grid), with the demo match excluded from training. I have not measured calibration out of sample, so I'd run a Brier-score check next. |
| How does it scale to live? | Swap the replay source for a live ball-by-ball feed; the engine is source-agnostic; alerts would become real push notifications (not built). |
| How would Dream11 use it? | Retention during live matches; alerts right before high-swing moments. Keep it fan-first, not pushy. No betting or fantasy advice. |
| What would you measure? | Alert open rate, % of alerts followed by a spike (precision), mutes per user, catch-up completion. (Not instrumented yet.) |
| What would you do next? | Personalise thresholds from what each user opens; a second sport; a smartwatch haptic tap. |

## 5. What is and isn't in the build (so the note never over-claims)
- **Built:** Match Room, keyboard shortcuts, share, background-tab alerts, installable manifest, Cue Radar (5 alert types: milestone, hat-trick, clutch over, collapse risk, final over; "matchup" is not built), Pocket Mode with lock screen, 3D catch-up reel, Stakes Line (3 levels), 3D pitch with illustrative shot map, Gemini route with cache and template fallbacks.
- **Not built:** landing page, Tension Graph, Ask CUE, real push notifications, a second match, Hindi. Shot positions are illustrative (seeded), not real data.
- **Replay, not live:** the UI says so.
- **Limitations to state plainly:** it replays one historic match; alerts are heuristic (hand-tuned on this match, not validated elsewhere); AI text can still contain errors after validation (the validator checks numbers and some wording, not meaning); settings are stored only in the browser; Android gets a tab-title flash, not notifications (no service worker); win probability has not been calibrated out of sample.

## 6. Word count
Run on the note body before submitting (PowerShell): paste the note into a file and use `(Get-Content note.txt -Raw).Split(" ").Count`.
