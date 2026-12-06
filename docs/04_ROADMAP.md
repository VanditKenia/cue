# 04 — Roadmap (5 days)

Email received: **Thu 3 Dec 2026** → hard deadline about **Tue 8 Dec**. Plan to submit on **Mon 7 Dec night**.

Each day has an **exit criterion**. Don't start the next day's work until it's met; cut scope instead.

---

## Day 0: Thu 3 Dec (evening, about 2 h) · Set up and validate
- [ ] Read `00_IDEA.md` and `01_PRD.md`. Decide the name (CUE recommended).
- [ ] Send the fan survey (`00_IDEA.md` §6) to 2–3 WhatsApp groups; book 3 short voice-note chats for tomorrow.
- [ ] Create the GitHub repo `cue`, then copy `CLAUDE.md`, `.claude/` and `docs/` into it.
- [ ] Create Vercel and Anthropic Console accounts; add a small amount of API credit.
- [ ] Download the Cricsheet IPL JSON zip and find the demo-match file.

**Exit:** repo pushed; survey sent; match file located.

---

## Day 1: Fri 4 Dec · Engine (the brain), no UI yet
- [ ] Prompt 1: scaffold (Vite, TS, Tailwind, tokens, folders, Vitest).
- [ ] Prompt 2: `convert-cricsheet.ts` → `public/matches/ipl2019-final.json`.
- [ ] Prompt 3: `state.ts`, `replay.ts` plus tests (the end-of-innings scorecard must match).
- [ ] Prompt 4: `winprob.ts`, `leverage.ts`, `cueScore.ts`, `catchup.ts` plus tests.
- [ ] A debug page `/debug`: a plain table of every ball with WP / leverage / cue. Eyeball whether the alerts make sense.
- [ ] Collect the survey answers.

**Exit:** `npm test` passes; on /debug, the alerts fire before the big moments in the demo match.

---

## Day 2: Sat 5 Dec · Match Room UI plus AI
- [ ] Prompt 5: the UI kit components (ScoreTicker, BallChip, StakesLine, RadarCard, Toggle, SpeedControl).
- [ ] Prompt 6: the Match Room layout wired to the Zustand store and replay engine.
- [ ] Prompt 7: `/api/narrate`, `ai/client.ts`, `validate.ts`; Stakes Line live with the knowledge toggle.
- [ ] Prompt 8: `precompute-ai.ts`, then generate the cache for the demo match.
- [ ] Deploy to Vercel (yes, already; deploy early).

**Exit:** the deployed URL plays the match with Stakes Lines and Radar alerts in a feed.

---

## Day 3: Sun 6 Dec · 3D and the "wow"
- [ ] Prompt 9: Scene B, the 3D Pitch with trajectory arcs.
- [ ] Prompt 10: Pocket Mode (lock screen plus notification toasts plus vibrate) and the Catch-up Reel (Scene C).
- [ ] Prompt 11: Tension Pulse ring plus Tension Graph with alert markers.
- [ ] Prompt 12: Scene A, the landing-page Night Stadium plus scroll camera.

**Exit:** the full demo flow works end to end: landing → match → I'm busy → alerts → I'm back → reel.

---

## Day 4: Mon 7 Dec · Polish, onboarding, QA, submit
- [ ] Prompt 13: onboarding overlay (3 steps) plus a "Start demo" auto-run that jumps to an interesting point (e.g. innings 2, over 16).
- [ ] `/polish` command: motion, empty states, reduced motion, mobile 390 px.
- [ ] `/qa` command: Lighthouse, fps, console errors, a full replay checking for AI contradictions.
- [ ] Test on 2 real phones (Android and iPhone if possible) and a friend's laptop.
- [ ] Add real survey stats to the landing page.
- [ ] Finalise the submission note (`06_SUBMISSION.md`), record a 60–90 s demo video (optional but strong), and **submit the form**.

**Exit:** form submitted, with a confirmation screenshot saved.

---

## Day 5: Tue 8 Dec · Buffer
For fixes only, if Day 4 ran over. Otherwise: prepare for the interview (`06_SUBMISSION.md` §4).

---

## Scope-cut order (if behind)
Cut from the bottom first:
1. F8 could-haves
2. F6 Ask CUE
3. Landing 3D stadium → replace with a 2D animated hero (keep the 3D pitch!)
4. F7 Tension Graph

**Never cut:** Radar alerts firing *before* moments, Pocket Mode → Catch-up, deployment.
