# 06 — Submission Pack

## 1. The 200-word note (draft, about 180 words; put in your real survey numbers)

> **CUE — know exactly when to look up.**
>
> **The problem:** Most fans can't watch a full 3.5-hour match. They're in lectures, at work or commuting, so they "follow" it by refreshing a score every few minutes. Every app tells them about the big moment *after* it happens, and a scorecard like "142/4 (16.2)" doesn't tell you whether this is the over that decides the game. In my survey, [X of Y] fans said they'd missed a moment they cared about while checking scores.
>
> **The solution:** CUE predicts *attention*, not results. Cue Radar scores every upcoming over for leverage (adapted from baseball's Leverage Index), milestones and match phase, and pings you *before* the moment: "Look up in ~2 min, final over, 9 needed." Pocket Mode watches while you're busy; "I'm back" plays a 10-second 3D catch-up of only what mattered. A Stakes Line explains why each ball matters at your knowledge level.
>
> **AI:** Claude (Anthropic API) writes the stakes lines, alerts and catch-ups. A validator rejects any number not in the match state, because the math decides and the AI narrates. Built with Claude Code; React Three Fiber for the 3D; deployed on Vercel. The demo replays a real IPL final from Cricsheet.

(Run a word count before submitting. It must be ≤ 200.)

## 2. Demo script (60–90 s video, or for the interview)
1. **0–10 s** Landing: "Most fans can't watch every ball. CUE tells you when to look up."
2. **10–25 s** Match Room: point at the Pulse, the Stakes Line, and toggle Casual → Nerd.
3. **25–45 s** Tap "I'm busy" → lock screen → an alert arrives: "Look up in ~2 min…"
4. **45–65 s** Tap "I'm back" → the 3D catch-up reel → the summary.
5. **65–80 s** Show the Tension Graph: "the alerts land *before* the spikes. That's the whole idea."
6. **80–90 s** "Math decides, AI narrates, so it never makes up a score."

## 3. Final QA checklist
- [ ] The deployed link opens in an incognito window, on mobile data, on a phone
- [ ] The demo works with the API key **removed** (cache plus fallback)
- [ ] No console errors; no API key visible in the Network tab or in the JS bundle (search the bundle for "sk-ant")
- [ ] Full replay at 16×: no AI text contradicts the scorecard
- [ ] The final-over alert appears before the final over starts
- [ ] Lighthouse desktop ≥ 80; 3D ≥ 55 fps; reduced-motion works
- [ ] 390 px layout is clean; the bottom sheet works with touch
- [ ] Favicon, page title, OG image (a link preview for WhatsApp)
- [ ] The note is ≤ 200 words, names the AI tools, and has real survey numbers
- [ ] Form submitted, screenshot saved, link not changed after submitting

## 4. Interview prep: likely questions
| Question | Your angle |
|---|---|
| Why this problem? | Personal: following matches in lectures. Plus the survey data. |
| How is it different from Cricbuzz notifications? | They report events after; CUE predicts attention-worthy moments before. |
| How does the AI avoid hallucinating? | Deterministic engine plus number validation plus a fallback. |
| How accurate is your win probability? | Simplified and explainable; I'd calibrate on Cricsheet's full history (regression on balls left, wickets, runs needed). |
| How does it scale to live? | Swap the replay source for a live ball-by-ball feed; the engine is source-agnostic; alerts become real push notifications via FCM/APNs. |
| How would Dream11 use it? | Retention during live matches; alerts that fire right before high-swing moments; a "look-up" moment could tie into contests. Keep it fan-first, not pushy. |
| What would you measure? | Alert open rate, % of alerts followed by a spike (precision), mutes per user, catch-up completion. |
| What would you do next? | Personalise thresholds from what each user opens; football version (set pieces, VAR); a smartwatch haptic tap. |
