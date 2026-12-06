# 00 — The Idea: CUE

> **Know exactly when to look up.**

## 1. The fan problem (in one line)

**Most fans can't watch the whole match, and every score app tells them about the big moment *after* it has happened.**

## 2. Who this fan is

A T20 match runs about 3.5 hours, usually 7:30–11 PM IST, and day games and overseas matches land in college or office hours. Most fans "follow" a match without watching it:

- **The lecture fan:** a phone under the desk, checking the score every 4 minutes and missing the hat-trick ball anyway.
- **The office fan:** a Cricbuzz tab hidden behind a spreadsheet.
- **The commuter:** in a Mumbai local with patchy network and one earphone.
- **The dinner-table fan:** the family is eating, so they can't keep staring at the TV.

What they do today is **check constantly**: unlock, refresh, lock, repeat. It's tiring, and it still fails, because:

1. **Notifications come after the event.** "WICKET! Dhoni c Kishan b Malinga" arrives when the moment is already over. You read about it; you didn't *feel* it.
2. **Scorecards strip out the drama.** "142/4 (16.2)" means nothing emotionally. Is it tense? Is this the over that decides the game? The number can't tell you.
3. **Catching up is painful.** If you come back after 3 overs, you have to scroll through 18 balls of commentary text to work out what changed.

## 3. The insight

> Big moments in cricket are often **predictable a few minutes ahead**. A batter on 94, a bowler on a hat-trick, the last over of a close chase, a death-overs specialist coming on with 30 needed off 12. A hardcore fan watching live *senses* these coming. The fan in a lecture can't.

**CUE gives the half-watching fan the instinct of the fully-watching fan.**

## 4. The solution: three features

| # | Feature | What it does | Fan feeling |
|---|---|---|---|
| 1 | **Cue Radar** | Scores every upcoming ball or over for "look-up-worthiness" and sends a heads-up *before* it happens: *"⚡ Look up in ~2 min. Bumrah's final over, 18 needed off 6."* | "I didn't miss it." |
| 2 | **Pocket Mode + 10-sec Catch-up** | You tap *"I'm busy"* and CUE watches for you. When you're back, a 3D reel replays only what mattered, plus a one-line story: *"You missed 3 overs: 1 wicket, and momentum swung to CSK."* | "I'm back in the game in 10 seconds." |
| 3 | **Stakes Line** | One sentence under every ball explaining *why this moment matters*, written for your knowledge level (Casual / Regular / Nerd). | "Now I get why everyone's tense." |

And under all three sits the **Tension Pulse**: a live, glowing 3D "heartbeat" of the match that shows how tense it is at a glance.

## 5. Why this is original (what to say in the interview)

- Most cricket apps are **reactive**: the event happens, then you get told. CUE is **predictive about attention**. It doesn't predict *who wins*; it predicts *when it's worth your attention*.
- It is built for the **partial-attention fan**, the majority whom most fan products ignore, since those products assume you're watching.
- The AI does **not** guess scores. It makes sense of the moment. (Rule: *"Math decides, AI narrates."* See `03_ARCHITECTURE.md`.)
- It borrows a proven idea from another sport: baseball's **Leverage Index**, which measures how much one play can swing the win probability. It is adapted to cricket and turned into a *notification decision*.

> ⚠️ Before the interview, spend 15 minutes checking whether any current app does "predictive heads-up" alerts, so you can answer honestly if they ask. Don't claim "nothing like this exists". Say "the apps I checked notify after the event".

## 6. Fan validation (do this on Day 1, it takes 30 minutes)

This is your strongest evidence for **"Understanding of Sports Fans"**. Ask 10–15 friends or classmates (a WhatsApp poll plus 3 short voice-note interviews):

1. During the last IPL, how many full matches did you actually *watch* end-to-end?
2. When you can't watch, how do you follow it? (Cricbuzz / Hotstar notifications / WhatsApp group / friends)
3. Roughly how often do you check the score during a match you can't watch?
4. Tell me about a moment you missed and were annoyed about.
5. If an app pinged you **2 minutes before** a big moment, would you look up? (Yes / Maybe / No)

Put the real numbers into your submission note and onto the landing page ("11 of 14 fans we asked…"). **Use only real answers. Don't invent stats.**

## 7. Ideas considered and rejected (shows your thinking)

| Idea | Why I rejected it |
|---|---|
| AI fantasy-team picker | It's exactly what the email warns against: the obvious Dream11 answer |
| Live commentary chatbot | Generic; it would look the same for any sport or app |
| Spoiler shield for streaming delay | A real problem, but hard to demo convincingly in a browser |
| NRR / qualification calculator | Useful, but only for ~5 days a season |
| AI watch-party companion | Crowded idea, and it assumes the fan is already watching |

## 8. Name and tagline options

- **CUE** — *Know exactly when to look up.* ← recommended
- PEEK — *Watch the moments, not the match.*
- HEADS-UP — *The match taps you on the shoulder.*

(Avoid "Glance": that's an existing Indian lock-screen brand.)
